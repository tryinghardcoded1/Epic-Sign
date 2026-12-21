import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Request, type Response, type NextFunction } from 'express';
import {
  ROUTE_MAP,
  VALID_INDUSTRY_SLUGS,
  VALID_PRODUCT_SLUGS,
  VALID_SERVICE_SLUGS,
  VISITOR_ROUTES,
} from './src/data/routes';
import { PRINT_SHOP_PRODUCTS } from './src/data/printShopData';
import type { PrintOrderLine, QuoteContactFields, QuoteProjectFields, RequestStatus } from './src/types/site';
import { parseMultipartRequest } from './server/multipart';
import {
  SlidingWindowRateLimiter,
  escapeHtml,
  isSameOriginAllowed,
  sanitizeDisplayName,
  verifyMagicBytes,
  verifyVideoMagicBytes,
} from './server/security';
import { LocalIsolatedStore, type VerifiedUpload } from './server/store';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const PREVIEW_MODE = process.env.PREVIEW_MODE !== 'false';
const ENABLE_PRODUCTION_SEO = process.env.ENABLE_PRODUCTION_SEO === 'true';
const CANONICAL_DOMAIN = (process.env.CANONICAL_DOMAIN || '').replace(/\/+$/, '');
const MAX_ATTACHMENTS = 3;
const MAX_ATTACHMENT_MB = Math.min(Math.max(Number(process.env.MAX_ATTACHMENT_MB) || 10, 1), 25);
const MAX_ATTACHMENT_BYTES = MAX_ATTACHMENT_MB * 1024 * 1024;
const MAX_REQUEST_BYTES = MAX_ATTACHMENT_BYTES * MAX_ATTACHMENTS + 2 * 1024 * 1024;
const MAX_HERO_VIDEO_BYTES = 100 * 1024 * 1024;
const MAX_PORTFOLIO_IMAGE_BYTES = 20 * 1024 * 1024;

const store = new LocalIsolatedStore();
const quoteRateLimiter = new SlidingWindowRateLimiter(30, 10 * 60 * 1000);

function checkOrigin(req: Request, res: Response, next: NextFunction): void {
  const ok = isSameOriginAllowed(
    req.headers.origin as string | undefined,
    req.headers.host,
    req.headers['x-forwarded-host'] as string | undefined,
  );
  if (!ok) {
    res.status(403).json({ error: 'Cross-origin request rejected.' });
    return;
  }
  next();
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function validatePrintItems(rawItems: unknown): { items: PrintOrderLine[]; error?: string } {
  if (!Array.isArray(rawItems)) return { items: [] };
  if (rawItems.length > 50) return { items: [], error: 'Too many print items in one request.' };

  const validItems: PrintOrderLine[] = [];
  for (const item of rawItems) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const def = PRINT_SHOP_PRODUCTS.find((p) => p.id === obj.productId);
    if (!def) return { items: [], error: 'Invalid Print Shop product in order.' };

    const qty = Number(obj.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10000) {
      return { items: [], error: `Quantity for ${def.name} must be a whole number of 1 or more.` };
    }

    const sizeMode = obj.sizeMode === 'custom' ? 'custom' : 'preset';
    if (sizeMode === 'custom') {
      if (!def.allowsCustomSize) {
        return { items: [], error: `${def.name} does not support custom sizes.` };
      }
      const w = Number(obj.width);
      const h = Number(obj.height);
      if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(h) || h <= 0) {
        return { items: [], error: `Enter positive width and height for ${def.name}.` };
      }
    }

    const rawOptions = (obj.options && typeof obj.options === 'object' ? obj.options : {}) as Record<string, unknown>;
    const sanitizedOptions: Record<string, string> = {};
    for (const field of def.selectFields) {
      const val = String(rawOptions[field.key] ?? field.defaultValue);
      sanitizedOptions[field.key] = field.options.includes(val) ? val : field.defaultValue;
    }

    const presetSize =
      typeof obj.presetSize === 'string' && def.sizeOptions.includes(obj.presetSize)
        ? obj.presetSize
        : def.defaultSize;

    validItems.push({
      id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim().slice(0, 64) : `line_${crypto.randomBytes(6).toString('hex')}`,
      productId: def.id,
      productName: def.name,
      sizeMode,
      presetSize,
      width: sizeMode === 'custom' ? Number(obj.width) : undefined,
      height: sizeMode === 'custom' ? Number(obj.height) : undefined,
      unit: def.unit,
      options: sanitizedOptions,
      quantity: qty,
      notes: typeof obj.notes === 'string' ? obj.notes.trim().slice(0, 1000) : '',
    });
  }

  return { items: validItems };
}

function readRawBodyWithLimit(req: Request, maxBytes: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let aborted = false;

    req.on('data', (chunk: Buffer) => {
      if (aborted) return;
      total += chunk.length;
      if (total > maxBytes) {
        aborted = true;
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!aborted) resolve(Buffer.concat(chunks));
    });
    req.on('error', (err) => {
      if (!aborted) reject(err);
    });
  });
}

function sanitizeServiceProjectFields(
  service: string,
  raw: Record<string, unknown>,
): Partial<QuoteProjectFields> {
  const s = (k: string, max = 2000) => (typeof raw[k] === 'string' ? (raw[k] as string).trim().slice(0, max) : '');
  const base: Partial<QuoteProjectFields> = {
    description: s('description', 3000),
    location: s('location', 300),
    width: s('width', 60),
    height: s('height', 60),
    unit: s('unit', 20),
    quantity: s('quantity', 40),
    targetDate: s('targetDate', 40),
    designHelp: s('designHelp', 80),
    installationNeed: s('installationNeed', 80),
  };

  if (service === 'storefront-signs' || service === 'channel-letters' || service === 'awnings') {
    base.frontage = s('frontage', 160);
    base.existingStructure = s('existingStructure', 120);
    if (service !== 'awnings') {
      base.illumination = s('illumination', 120);
    }
  } else if (service === 'window-graphics') {
    base.paneCount = s('paneCount', 60);
    base.glassDimensions = s('glassDimensions', 400);
    base.privacyGoal = s('privacyGoal', 120);
    base.windowCoverage = s('windowCoverage', 120);
  } else if (service === 'vehicle-wraps') {
    base.vehicleCount = s('vehicleCount', 40);
    base.vehicleYear = s('vehicleYear', 20);
    base.vehicleMake = s('vehicleMake', 80);
    base.vehicleModel = s('vehicleModel', 80);
    base.vehicleCoverage = s('vehicleCoverage', 120);
  } else if (service === 'large-format-printing') {
    base.handoffPreference = s('handoffPreference', 80);
    base.artworkReadiness = s('artworkReadiness', 80);
  } else if (service === 'interior-signage') {
    base.interiorRoom = s('interiorRoom', 160);
    base.interiorSurface = s('interiorSurface', 160);
    base.mountingNeeds = s('mountingNeeds', 160);
  }

  return base;
}

function injectRouteHtml(
  templateHtml: string,
  meta: { title: string; description: string; robots: string; heading: string; canonical?: string },
): string {
  let html = templateHtml.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(meta.title)}</title>`,
  );
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
  );

  const extraHead = [
    `<meta name="robots" content="${escapeHtml(meta.robots)}" />`,
    meta.canonical ? `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />` : '',
  ]
    .filter(Boolean)
    .join('\n    ');
  html = html.replace('</head>', `    ${extraHead}\n  </head>`);

  // Replace empty #root with semantic fallback heading & copy for non-JS/SEO initial HTML
  const fallback = `<div id="root"><main id="main" style="max-width:1236px;margin:0 auto;padding:56px;font-family:Arial,Helvetica,sans-serif;color:#071D3D;"><h1>${escapeHtml(meta.heading)}</h1><p>${escapeHtml(meta.description)}</p></main></div>`;
  html = html.replace('<div id="root"></div>', fallback);
  return html;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');

  // Baseline security & private preview headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (PREVIEW_MODE || req.path === '/requests' || req.path.startsWith('/api/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    }
    next();
  });

  // JSON body parser for small API routes (NOT /api/quotes which handles multipart/JSON)
  app.use('/api/admin', express.json({ limit: '64kb' }));

  // Public non-sensitive runtime configuration
  app.get('/api/config', (_req, res) => {
    res.json({
      maxAttachments: MAX_ATTACHMENTS,
      maxAttachmentMb: MAX_ATTACHMENT_MB,
      maxAttachmentBytes: MAX_ATTACHMENT_BYTES,
      allowedFormats: ['JPG', 'JPEG', 'PNG', 'WebP', 'PDF'],
      previewMode: PREVIEW_MODE,
      notificationsEnabled: false,
      storageMode: 'isolated_local_storage',
    });
  });

  // Quote submission endpoint (supports multipart/form-data with up to 3 validated files)
  app.post('/api/quotes', checkOrigin, async (req, res) => {
    const ip = getClientIp(req);
    if (!quoteRateLimiter.allow(ip)) {
      res.status(429).json({ error: 'Too many quote submissions. Please wait a moment and try again.' });
      return;
    }

    try {
      const contentType = String(req.headers['content-type'] || '');
      let payloadRaw: Record<string, unknown> = {};
      const verifiedUploads: VerifiedUpload[] = [];

      if (contentType.toLowerCase().includes('multipart/form-data')) {
        const rawBuf = await readRawBodyWithLimit(req, MAX_REQUEST_BYTES);
        const parsed = parseMultipartRequest(rawBuf, contentType);
        if (!parsed.fields.payload) {
          res.status(400).json({ error: 'Missing quote details payload.' });
          return;
        }
        payloadRaw = JSON.parse(parsed.fields.payload) as Record<string, unknown>;

        if (parsed.files.length > MAX_ATTACHMENTS) {
          res.status(400).json({ error: `Attach up to ${MAX_ATTACHMENTS} files total.` });
          return;
        }

        for (const file of parsed.files) {
          if (file.buffer.length > MAX_ATTACHMENT_BYTES) {
            res.status(400).json({
              error: `Each file must be ${MAX_ATTACHMENT_MB} MiB or smaller.`,
            });
            return;
          }
          const check = verifyMagicBytes(file.buffer, file.filename, file.contentType);
          if (!check.valid || !check.verifiedMime) {
            res.status(400).json({
              error: `${sanitizeDisplayName(file.filename)}: ${check.reason || 'Unsupported file.'}`,
            });
            return;
          }
          const ext = path.extname(file.filename).toLowerCase() === '.jpeg'
            ? '.jpg'
            : path.extname(file.filename).toLowerCase();
          verifiedUploads.push({
            displayName: file.filename,
            verifiedMime: check.verifiedMime,
            byteCount: file.buffer.length,
            extension: ext,
            buffer: file.buffer,
          });
        }
      } else {
        const rawBuf = await readRawBodyWithLimit(req, 512 * 1024);
        payloadRaw = JSON.parse(rawBuf.toString('utf8') || '{}') as Record<string, unknown>;
      }

      const idempotencyKey = typeof payloadRaw.idempotencyKey === 'string' && payloadRaw.idempotencyKey.trim().length >= 8
        ? payloadRaw.idempotencyKey.trim().slice(0, 128)
        : '';
      if (!idempotencyKey) {
        res.status(400).json({ error: 'Missing submission key. Please refresh and try again.' });
        return;
      }

      const rawService = String(payloadRaw.service || '').trim();
      const allowedServices = new Set<string>([...VALID_SERVICE_SLUGS, 'not-sure']);
      if (!allowedServices.has(rawService)) {
        res.status(400).json({ error: 'Please select a valid service before submitting.' });
        return;
      }

      const rawProduct = String(payloadRaw.product || '').trim();
      const safeProduct = (VALID_PRODUCT_SLUGS as readonly string[]).includes(rawProduct) ? rawProduct : '';
      const rawIndustry = String(payloadRaw.industry || '').trim();
      const safeIndustry = (VALID_INDUSTRY_SLUGS as readonly string[]).includes(rawIndustry) ? rawIndustry : '';

      const projectRaw = (payloadRaw.project && typeof payloadRaw.project === 'object'
        ? payloadRaw.project
        : {}) as Record<string, unknown>;
      const projectFields = sanitizeServiceProjectFields(rawService, projectRaw);
      if (!projectFields.description || projectFields.description.trim().length < 5) {
        res.status(400).json({ error: 'Please share a brief description of your project.' });
        return;
      }

      const contactRaw = (payloadRaw.contact && typeof payloadRaw.contact === 'object'
        ? payloadRaw.contact
        : {}) as Record<string, unknown>;
      const contactFields: QuoteContactFields = {
        name: typeof contactRaw.name === 'string' ? contactRaw.name.trim().slice(0, 160) : '',
        businessName: typeof contactRaw.businessName === 'string' ? contactRaw.businessName.trim().slice(0, 160) : '',
        email: typeof contactRaw.email === 'string' ? contactRaw.email.trim().slice(0, 200) : '',
        phone: typeof contactRaw.phone === 'string' ? contactRaw.phone.trim().slice(0, 60) : '',
        preferredMethod: typeof contactRaw.preferredMethod === 'string' ? contactRaw.preferredMethod.trim().slice(0, 40) : '',
        notes: typeof contactRaw.notes === 'string' ? contactRaw.notes.trim().slice(0, 1500) : '',
      };

      if (!contactFields.name) {
        res.status(400).json({ error: 'Please enter your name.' });
        return;
      }
      const hasEmail = Boolean(contactFields.email);
      const hasPhone = Boolean(contactFields.phone);
      if (hasEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactFields.email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (hasPhone && contactFields.phone.replace(/\D/g, '').length < 7) {
        res.status(400).json({ error: 'Please enter a valid phone number.' });
        return;
      }

      const printValidation = validatePrintItems(
        rawService === 'large-format-printing' ? payloadRaw.printItems : [],
      );
      if (printValidation.error) {
        res.status(400).json({ error: printValidation.error });
        return;
      }

      const sourcePath =
        typeof payloadRaw.sourcePath === 'string' && payloadRaw.sourcePath.startsWith('/')
          ? payloadRaw.sourcePath.slice(0, 200)
          : '/quote';

      const { request: saved, duplicate } = await store.createQuoteRequest({
        idempotencyKey,
        service: rawService,
        product: safeProduct,
        industry: safeIndustry,
        sourcePath,
        projectFields,
        contactFields,
        printItems: printValidation.items,
        uploads: verifiedUploads,
      });

      // Return ONLY safe reference and confirmation (never PII dump or fake delivery promise)
      res.status(duplicate ? 200 : 201).json({
        reference: saved.reference,
        duplicate,
        storageMode: 'isolated_local_storage',
        notificationsEnabled: false,
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        res.status(413).json({
          error: `Upload exceeds the maximum allowed size (${MAX_ATTACHMENT_MB} MiB per file, up to ${MAX_ATTACHMENTS} files).`,
        });
        return;
      }
      console.error('Quote submission error (non-PII):', err instanceof Error ? err.message : 'unknown');
      res.status(400).json({ error: 'Could not save the quote request. Please check your inputs and try again.' });
    }
  });

  // Local media state (no login or email required)
  app.get('/api/media', (_req, res) => {
    res.json(store.getMediaState());
  });

  // Safe local media streaming with HTTP Range support for video playback
  app.get('/api/media/files/:objectKey', (req, res) => {
    const found = store.getMediaFile(req.params.objectKey);
    if (!found) {
      res.status(404).type('text/plain').send('Media file not found.');
      return;
    }
    const stat = fs.statSync(found.filePath);
    res.setHeader('Content-Type', found.contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=3600');

    const rangeHeader = req.headers.range;
    if (rangeHeader && /^bytes=\d*-\d*$/i.test(rangeHeader)) {
      const [startStr, endStr] = rangeHeader.replace(/bytes=/i, '').split('-');
      const start = startStr ? Math.max(0, parseInt(startStr, 10)) : 0;
      const end = endStr ? Math.min(stat.size - 1, parseInt(endStr, 10)) : stat.size - 1;
      if (start >= stat.size || start > end) {
        res.status(416).setHeader('Content-Range', `bytes */${stat.size}`).end();
        return;
      }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      res.setHeader('Content-Length', String(end - start + 1));
      fs.createReadStream(found.filePath, { start, end }).pipe(res);
      return;
    }

    res.setHeader('Content-Length', String(stat.size));
    fs.createReadStream(found.filePath).pipe(res);
  });

  // Upload homepage hero video locally (MP4 or WebM, max 100 MB, no login required)
  app.post('/api/media/hero', checkOrigin, async (req, res) => {
    try {
      const contentType = String(req.headers['content-type'] || '');
      if (!contentType.toLowerCase().includes('multipart/form-data')) {
        res.status(400).json({ error: 'Expected multipart video upload.' });
        return;
      }
      const rawBuf = await readRawBodyWithLimit(req, MAX_HERO_VIDEO_BYTES + 2 * 1024 * 1024);
      const parsed = parseMultipartRequest(rawBuf, contentType);
      const file = parsed.files[0];
      if (!file) {
        res.status(400).json({ error: 'Select an MP4 or WebM video file.' });
        return;
      }
      if (file.buffer.length > MAX_HERO_VIDEO_BYTES) {
        res.status(413).json({ error: 'Video must be 100 MB or smaller.' });
        return;
      }
      const check = verifyVideoMagicBytes(file.buffer, file.filename, file.contentType);
      if (!check.valid || !check.verifiedMime) {
        res.status(400).json({ error: check.reason || 'Unsupported video file.' });
        return;
      }
      const mimeType = check.verifiedMime === 'video/webm' ? 'video/webm' : 'video/mp4';
      const extension = mimeType === 'video/webm' ? '.webm' : '.mp4';
      const saved = await store.saveHeroMedia({
        fileName: file.filename,
        mimeType,
        extension,
        buffer: file.buffer,
      });
      res.status(201).json(saved);
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        res.status(413).json({ error: 'Video must be 100 MB or smaller.' });
        return;
      }
      res.status(400).json({ error: 'Could not save hero video.' });
    }
  });

  // Upload or replace portfolio image locally (JPG, PNG, or WebP, max 20 MB, no login required)
  app.post('/api/media/portfolio', checkOrigin, async (req, res) => {
    try {
      const contentType = String(req.headers['content-type'] || '');
      if (!contentType.toLowerCase().includes('multipart/form-data')) {
        res.status(400).json({ error: 'Expected multipart image upload.' });
        return;
      }
      const rawBuf = await readRawBodyWithLimit(req, MAX_PORTFOLIO_IMAGE_BYTES + 2 * 1024 * 1024);
      const parsed = parseMultipartRequest(rawBuf, contentType);
      const file = parsed.files[0];
      if (!file) {
        res.status(400).json({ error: 'Select a JPG, PNG, or WebP image file.' });
        return;
      }
      if (file.buffer.length > MAX_PORTFOLIO_IMAGE_BYTES) {
        res.status(413).json({ error: 'Image must be 20 MB or smaller.' });
        return;
      }
      const check = verifyMagicBytes(file.buffer, file.filename, file.contentType);
      if (!check.valid || !check.verifiedMime || check.verifiedMime === 'application/pdf') {
        res.status(400).json({ error: check.reason || 'Only JPG, PNG, or WebP images are allowed.' });
        return;
      }
      const referenceSrc = String(parsed.fields.referenceSrc || '').trim();
      const projectId = String(parsed.fields.projectId || '').trim();
      const title = String(parsed.fields.title || '').trim();
      if (!referenceSrc || !projectId) {
        res.status(400).json({ error: 'Missing project image metadata.' });
        return;
      }
      const verifiedMime = check.verifiedMime as 'image/webp' | 'image/jpeg' | 'image/png';
      const extension =
        verifiedMime === 'image/png' ? '.png' : verifiedMime === 'image/jpeg' ? '.jpg' : '.webp';
      const mediaId = referenceSrc
        .replace(/^\/images\//, '')
        .replace(/\.[^.]+$/, '')
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .toLowerCase()
        .slice(0, 128);
      const saved = await store.savePortfolioMedia({
        mediaId,
        referenceSrc,
        projectId: projectId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128),
        title: title || projectId,
        contentType: verifiedMime,
        extension,
        buffer: file.buffer,
      });
      res.status(201).json(saved);
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        res.status(413).json({ error: 'Image must be 20 MB or smaller.' });
        return;
      }
      res.status(400).json({ error: 'Could not save portfolio image.' });
    }
  });

  // Requests inbox list endpoint (open without login as requested)
  app.get('/api/admin/requests', (req, res) => {
    const result = store.listRequests({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      page: Number(req.query.page) || 1,
      pageSize: Number(req.query.pageSize) || 20,
    });
    res.json(result);
  });

  // Requests inbox detail endpoint
  app.get('/api/admin/requests/:id', (req, res) => {
    const found = store.getRequestById(req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Request not found.' });
      return;
    }
    res.json(found);
  });

  // Requests inbox status & note update endpoint
  app.patch('/api/admin/requests/:id', checkOrigin, async (req, res) => {
    const rawStatus = req.body?.status;
    const validStatuses = new Set<RequestStatus>(['New', 'Reviewing', 'Quoted', 'Closed']);
    let status: RequestStatus | undefined;
    if (rawStatus !== undefined) {
      if (typeof rawStatus !== 'string' || !validStatuses.has(rawStatus as RequestStatus)) {
        res.status(400).json({ error: 'Invalid status value.' });
        return;
      }
      status = rawStatus as RequestStatus;
    }
    const note = typeof req.body?.note === 'string' ? req.body.note : undefined;
    const updated = await store.updateRequest(req.params.id, { status, note, administratorId: 'owner' });
    if (!updated) {
      res.status(404).json({ error: 'Request not found.' });
      return;
    }
    res.json(updated);
  });

  // Attachment streaming endpoint
  app.get('/api/admin/requests/:id/attachments/:attId', (req, res) => {
    const found = store.getAttachmentFile(req.params.id, req.params.attId);
    if (!found) {
      res.status(404).json({ error: 'Attachment not found.' });
      return;
    }
    res.setHeader('Content-Type', found.meta.verifiedMime);
    res.setHeader('Content-Disposition', `attachment; filename="${sanitizeDisplayName(found.meta.displayName).replace(/"/g, '')}"`);
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    fs.createReadStream(found.filePath).pipe(res);
  });

  // Robots.txt (strict disallow in private preview)
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain');
    if (PREVIEW_MODE || !ENABLE_PRODUCTION_SEO) {
      res.send('User-agent: *\nDisallow: /\n');
      return;
    }
    const sitemapLine = CANONICAL_DOMAIN ? `\nSitemap: ${CANONICAL_DOMAIN}/sitemap.xml\n` : '\n';
    res.send(`User-agent: *\nAllow: /\nDisallow: /requests\nDisallow: /api/${sitemapLine}`);
  });

  // Separate production sitemap route (disabled during private preview)
  app.get('/sitemap.xml', (_req, res) => {
    if (PREVIEW_MODE || !ENABLE_PRODUCTION_SEO || !CANONICAL_DOMAIN) {
      res.status(404).type('text/plain').send('Sitemap disabled during private preview.');
      return;
    }
    const urls = VISITOR_ROUTES.filter((r) => !r.isPrivate)
      .map((r) => `  <url><loc>${escapeHtml(CANONICAL_DOMAIN + r.path)}</loc></url>`)
      .join('\n');
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
  });

  // Block unknown /api routes with genuine 404 JSON
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // Mount Vite middleware in dev or static dist/ in prod
  let viteServer: import('vite').ViteDevServer | null = null;
  if (!IS_PROD) {
    const { createServer } = await import('vite');
    viteServer = await createServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(viteServer.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
  }

  // Universal route handler delivering per-route HTML metadata & genuine HTTP 404s
  app.use(async (req, res) => {
    let rawPathname = '/';
    try {
      rawPathname = decodeURIComponent(req.originalUrl.split('?')[0] || '/');
    } catch {
      res.status(400).type('text/plain').send('Malformed URL');
      return;
    }
    const cleanPath = rawPathname !== '/' && rawPathname.endsWith('/')
      ? rawPathname.slice(0, -1)
      : rawPathname;

    // Static asset miss (e.g. missing .png/.svg) returns genuine 404
    if (/\.[a-z0-9]{2,6}$/i.test(cleanPath)) {
      res.status(404).type('text/plain').send('Not found');
      return;
    }

    let rawTemplate: string;
    try {
      if (!IS_PROD && viteServer) {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        rawTemplate = fs.readFileSync(indexPath, 'utf8');
        rawTemplate = await viteServer.transformIndexHtml(req.originalUrl, rawTemplate);
      } else {
        rawTemplate = fs.readFileSync(path.resolve(process.cwd(), 'dist', 'index.html'), 'utf8');
      }
    } catch {
      res.status(500).type('text/plain').send('Failed to load page template.');
      return;
    }

    const meta = ROUTE_MAP.get(cleanPath);
    if (!meta) {
      const notFoundHtml = injectRouteHtml(rawTemplate, {
        title: 'Page not found | Epic Signs & Graphics',
        description: 'The requested page could not be found.',
        robots: 'noindex, nofollow',
        heading: 'Page not found',
      });
      res.status(404).type('html').send(notFoundHtml);
      return;
    }

    const robots = PREVIEW_MODE || meta.isPrivate || !ENABLE_PRODUCTION_SEO
      ? 'noindex, nofollow'
      : 'index, follow';
    const canonical =
      !PREVIEW_MODE && ENABLE_PRODUCTION_SEO && !meta.isPrivate && CANONICAL_DOMAIN
        ? `${CANONICAL_DOMAIN}${meta.path}`
        : undefined;

    const finalHtml = injectRouteHtml(rawTemplate, {
      title: meta.title,
      description: meta.description,
      robots,
      heading: meta.title.split('|')[0].trim(),
      canonical,
    });
    res.status(200).type('html').send(finalHtml);
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Epic Signs & Graphics server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
