import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AdminEvent,
  PrintOrderLine,
  QuoteContactFields,
  QuoteProjectFields,
  RequestStatus,
  StoredAttachment,
  StoredQuoteRequest,
} from '../src/types/site';
import { resolveSafeStoragePath, sanitizeDisplayName } from './security';

interface NotificationEvent {
  id: string;
  requestRef: string;
  adapter: 'disabled_preview';
  status: 'skipped_preview';
  createdAt: string;
}

export interface LocalPortfolioMediaRecord {
  mediaId: string;
  referenceSrc: string;
  projectId: string;
  title: string;
  objectKey: string;
  downloadUrl: string;
  contentType: 'image/webp' | 'image/jpeg' | 'image/png';
  sizeBytes: number;
  updatedAt: string;
}

export interface LocalHeroMediaRecord {
  slotId: 'primary-reel';
  objectKey: string;
  downloadUrl: string;
  mimeType: 'video/mp4' | 'video/webm';
  fileName: string;
  sizeBytes: number;
  updatedAt: string;
}

interface DatabaseSchema {
  version: number;
  adminPasswordHash: string | null;
  adminClaimedAt: string | null;
  requests: StoredQuoteRequest[];
  notificationEvents: NotificationEvent[];
  heroVideo: LocalHeroMediaRecord | null;
  portfolioMedia: Record<string, LocalPortfolioMediaRecord>;
}

const DEFAULT_DB: DatabaseSchema = {
  version: 1,
  adminPasswordHash: null,
  adminClaimedAt: null,
  requests: [],
  notificationEvents: [],
  heroVideo: null,
  portfolioMedia: {},
};

export interface VerifiedUpload {
  displayName: string;
  verifiedMime: string;
  byteCount: number;
  extension: string;
  buffer: Buffer;
}

export class LocalIsolatedStore {
  public readonly dataDir: string;
  public readonly uploadsDir: string;
  public readonly mediaDir: string;
  private readonly dbPath: string;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(customDataDir?: string) {
    this.dataDir = path.resolve(
      customDataDir || process.env.PRIVATE_DATA_DIR || path.join(process.cwd(), 'private_data'),
    );
    this.uploadsDir = path.join(this.dataDir, 'uploads');
    this.mediaDir = path.join(this.dataDir, 'media');
    this.dbPath = path.join(this.dataDir, 'db.json');
    this.ensureDirs();
  }

  private ensureDirs(): void {
    fs.mkdirSync(this.uploadsDir, { recursive: true, mode: 0o700 });
    fs.mkdirSync(this.mediaDir, { recursive: true, mode: 0o700 });
    if (!fs.existsSync(this.dbPath)) {
      this.writeAtomicSync(DEFAULT_DB);
    }
  }

  private readDbSync(): DatabaseSchema {
    try {
      const raw = fs.readFileSync(this.dbPath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
      return {
        version: 1,
        adminPasswordHash: parsed.adminPasswordHash ?? null,
        adminClaimedAt: parsed.adminClaimedAt ?? null,
        requests: Array.isArray(parsed.requests) ? parsed.requests : [],
        notificationEvents: Array.isArray(parsed.notificationEvents)
          ? parsed.notificationEvents
          : [],
        heroVideo: parsed.heroVideo ?? null,
        portfolioMedia:
          parsed.portfolioMedia && typeof parsed.portfolioMedia === 'object'
            ? parsed.portfolioMedia
            : {},
      };
    } catch {
      return { ...DEFAULT_DB, requests: [], notificationEvents: [], heroVideo: null, portfolioMedia: {} };
    }
  }

  private writeAtomicSync(data: DatabaseSchema): void {
    const tmpPath = path.join(this.dataDir, `.db.tmp.${process.pid}.${crypto.randomBytes(6).toString('hex')}`);
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpPath, this.dbPath);
  }

  private withWriteLock<T>(fn: (db: DatabaseSchema) => Promise<T> | T): Promise<T> {
    const run = async (): Promise<T> => {
      const db = this.readDbSync();
      const result = await fn(db);
      this.writeAtomicSync(db);
      return result;
    };
    const next = this.writeQueue.then(run, run);
    this.writeQueue = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  public getAdminAuthState(): { hasClaimedHash: boolean; claimedAt: string | null } {
    const db = this.readDbSync();
    return {
      hasClaimedHash: Boolean(db.adminPasswordHash),
      claimedAt: db.adminClaimedAt,
    };
  }

  public verifyAgainstClaimedHash(verifyFn: (hash: string) => boolean): boolean {
    const db = this.readDbSync();
    if (!db.adminPasswordHash) return false;
    return verifyFn(db.adminPasswordHash);
  }

  public async claimAdminPassword(passwordHash: string): Promise<boolean> {
    return this.withWriteLock((db) => {
      if (db.adminPasswordHash) return false;
      db.adminPasswordHash = passwordHash;
      db.adminClaimedAt = new Date().toISOString();
      return true;
    });
  }

  public async createQuoteRequest(input: {
    idempotencyKey: string;
    service: string;
    product: string;
    industry: string;
    sourcePath: string;
    projectFields: Partial<QuoteProjectFields>;
    contactFields: QuoteContactFields;
    printItems: PrintOrderLine[];
    uploads: VerifiedUpload[];
  }): Promise<{ request: StoredQuoteRequest; duplicate: boolean }> {
    const writtenPaths: string[] = [];
    try {
      return await this.withWriteLock((db) => {
        const existing = db.requests.find((r) => r.idempotencyKey === input.idempotencyKey);
        if (existing) {
          return { request: existing, duplicate: true };
        }

        const now = new Date().toISOString();
        const requestId = `req_${crypto.randomBytes(12).toString('hex')}`;
        const reference = `EP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

        const storedAttachments: StoredAttachment[] = [];
        for (const upload of input.uploads) {
          const attId = `att_${crypto.randomBytes(8).toString('hex')}`;
          const objectKey = `${crypto.randomUUID()}${upload.extension}`;
          const safeTarget = resolveSafeStoragePath(this.uploadsDir, objectKey);
          fs.writeFileSync(safeTarget, upload.buffer, { mode: 0o600 });
          writtenPaths.push(safeTarget);

          storedAttachments.push({
            id: attId,
            requestId,
            objectKey,
            displayName: sanitizeDisplayName(upload.displayName),
            verifiedMime: upload.verifiedMime,
            byteCount: upload.byteCount,
            processingStatus: 'stored',
            createdAt: now,
          });
        }

        const record: StoredQuoteRequest = {
          id: requestId,
          reference,
          idempotencyKey: input.idempotencyKey,
          status: 'New',
          service: input.service,
          product: input.product,
          industry: input.industry,
          sourcePath: input.sourcePath,
          projectFields: input.projectFields,
          contactFields: input.contactFields,
          printItems: input.printItems,
          attachments: storedAttachments,
          adminEvents: [],
          createdAt: now,
          updatedAt: now,
        };

        db.requests.unshift(record);

        // Disabled notification adapter writes ONLY non-PII audit event
        db.notificationEvents.unshift({
          id: `ntf_${crypto.randomBytes(6).toString('hex')}`,
          requestRef: reference,
          adapter: 'disabled_preview',
          status: 'skipped_preview',
          createdAt: now,
        });

        return { request: record, duplicate: false };
      });
    } catch (err) {
      // Clean up any written temp/upload files if transaction fails
      for (const filePath of writtenPaths) {
        try {
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch {
          // ignore cleanup errors
        }
      }
      throw err;
    }
  }

  public listRequests(params: {
    search?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }): {
    items: Array<{
      id: string;
      reference: string;
      createdAt: string;
      updatedAt: string;
      status: RequestStatus;
      service: string;
      product: string;
      industry: string;
      contactName: string;
      businessName: string;
      printItemCount: number;
      attachmentCount: number;
    }>;
    total: number;
    page: number;
    pageSize: number;
  } {
    const db = this.readDbSync();
    const search = (params.search || '').trim().toLowerCase();
    const statusFilter = (params.status || '').trim();
    const pageSize = Math.min(Math.max(Number(params.pageSize) || 20, 1), 100);
    const page = Math.max(Number(params.page) || 1, 1);

    let filtered = db.requests;
    if (statusFilter && ['New', 'Reviewing', 'Quoted', 'Closed'].includes(statusFilter)) {
      filtered = filtered.filter((r) => r.status === statusFilter);
    }
    if (search) {
      filtered = filtered.filter((r) => {
        const hay = [
          r.reference,
          r.contactFields.name,
          r.contactFields.businessName,
          r.contactFields.email,
          r.service,
          r.product,
          r.industry,
          r.projectFields.description,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(search);
      });
    }

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const pageItems = filtered.slice(start, start + pageSize).map((r) => ({
      id: r.id,
      reference: r.reference,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      status: r.status,
      service: r.service,
      product: r.product,
      industry: r.industry,
      contactName: r.contactFields.name,
      businessName: r.contactFields.businessName,
      printItemCount: r.printItems.length,
      attachmentCount: r.attachments.length,
    }));

    return { items: pageItems, total, page, pageSize };
  }

  public getRequestById(id: string): StoredQuoteRequest | undefined {
    const db = this.readDbSync();
    return db.requests.find((r) => r.id === id);
  }

  public async updateRequest(
    id: string,
    updates: {
      status?: RequestStatus;
      note?: string;
      administratorId: string;
    },
  ): Promise<StoredQuoteRequest | undefined> {
    return this.withWriteLock((db) => {
      const target = db.requests.find((r) => r.id === id);
      if (!target) return undefined;
      const now = new Date().toISOString();
      const events: AdminEvent[] = [];

      if (updates.status && updates.status !== target.status) {
        const prevStatus = target.status;
        target.status = updates.status;
        events.push({
          id: `evt_${crypto.randomBytes(6).toString('hex')}`,
          requestId: target.id,
          administratorId: updates.administratorId,
          action: `Status changed from ${prevStatus} to ${updates.status}`,
          createdAt: now,
        });
      }

      if (updates.note && updates.note.trim()) {
        events.push({
          id: `evt_${crypto.randomBytes(6).toString('hex')}`,
          requestId: target.id,
          administratorId: updates.administratorId,
          action: 'Private note added',
          note: updates.note.trim().slice(0, 2000),
          createdAt: now,
        });
      }

      if (events.length > 0) {
        target.adminEvents.unshift(...events);
        target.updatedAt = now;
      }

      return target;
    });
  }

  public getAttachmentFile(
    requestId: string,
    attachmentId: string,
  ): { meta: StoredAttachment; filePath: string } | undefined {
    const req = this.getRequestById(requestId);
    if (!req) return undefined;
    const meta = req.attachments.find((a) => a.id === attachmentId);
    if (!meta) return undefined;
    const filePath = resolveSafeStoragePath(this.uploadsDir, meta.objectKey);
    if (!fs.existsSync(filePath)) return undefined;
    return { meta, filePath };
  }

  public getNotificationEventCount(): number {
    return this.readDbSync().notificationEvents.length;
  }

  public getMediaState(): {
    heroVideo: LocalHeroMediaRecord | null;
    portfolioMedia: Record<string, LocalPortfolioMediaRecord>;
  } {
    const db = this.readDbSync();
    return {
      heroVideo: db.heroVideo,
      portfolioMedia: db.portfolioMedia,
    };
  }

  public async saveHeroMedia(params: {
    fileName: string;
    mimeType: 'video/mp4' | 'video/webm';
    extension: '.mp4' | '.webm';
    buffer: Buffer;
  }): Promise<LocalHeroMediaRecord> {
    const objectKey = `hero_${crypto.randomUUID()}${params.extension}`;
    const safeTarget = resolveSafeStoragePath(this.mediaDir, objectKey);
    fs.writeFileSync(safeTarget, params.buffer, { mode: 0o600 });

    const record: LocalHeroMediaRecord = {
      slotId: 'primary-reel',
      objectKey,
      downloadUrl: `/api/media/files/${encodeURIComponent(objectKey)}`,
      mimeType: params.mimeType,
      fileName: sanitizeDisplayName(params.fileName),
      sizeBytes: params.buffer.length,
      updatedAt: new Date().toISOString(),
    };

    try {
      return await this.withWriteLock((db) => {
        const previousKey = db.heroVideo?.objectKey;
        db.heroVideo = record;
        if (previousKey && previousKey !== objectKey) {
          try {
            const prevPath = resolveSafeStoragePath(this.mediaDir, previousKey);
            if (fs.existsSync(prevPath)) fs.unlinkSync(prevPath);
          } catch {
            // ignore cleanup errors
          }
        }
        return record;
      });
    } catch (err) {
      try {
        if (fs.existsSync(safeTarget)) fs.unlinkSync(safeTarget);
      } catch {
        // ignore cleanup errors
      }
      throw err;
    }
  }

  public async savePortfolioMedia(params: {
    mediaId: string;
    referenceSrc: string;
    projectId: string;
    title: string;
    contentType: 'image/webp' | 'image/jpeg' | 'image/png';
    extension: '.webp' | '.jpg' | '.png';
    buffer: Buffer;
  }): Promise<LocalPortfolioMediaRecord> {
    const objectKey = `img_${crypto.randomUUID()}${params.extension}`;
    const safeTarget = resolveSafeStoragePath(this.mediaDir, objectKey);
    fs.writeFileSync(safeTarget, params.buffer, { mode: 0o600 });

    const record: LocalPortfolioMediaRecord = {
      mediaId: params.mediaId.slice(0, 128),
      referenceSrc: params.referenceSrc.slice(0, 240),
      projectId: params.projectId.slice(0, 128),
      title: params.title.slice(0, 160),
      objectKey,
      downloadUrl: `/api/media/files/${encodeURIComponent(objectKey)}`,
      contentType: params.contentType,
      sizeBytes: params.buffer.length,
      updatedAt: new Date().toISOString(),
    };

    try {
      return await this.withWriteLock((db) => {
        const previousKey = db.portfolioMedia[record.referenceSrc]?.objectKey;
        db.portfolioMedia[record.referenceSrc] = record;
        if (previousKey && previousKey !== objectKey) {
          try {
            const prevPath = resolveSafeStoragePath(this.mediaDir, previousKey);
            if (fs.existsSync(prevPath)) fs.unlinkSync(prevPath);
          } catch {
            // ignore cleanup errors
          }
        }
        return record;
      });
    } catch (err) {
      try {
        if (fs.existsSync(safeTarget)) fs.unlinkSync(safeTarget);
      } catch {
        // ignore cleanup errors
      }
      throw err;
    }
  }

  public getMediaFile(objectKey: string): { filePath: string; contentType: string } | undefined {
    let safePath: string;
    try {
      safePath = resolveSafeStoragePath(this.mediaDir, objectKey);
    } catch {
      return undefined;
    }
    if (!fs.existsSync(safePath)) return undefined;
    const ext = path.extname(objectKey).toLowerCase();
    const contentType =
      ext === '.mp4'
        ? 'video/mp4'
        : ext === '.webm'
          ? 'video/webm'
          : ext === '.png'
            ? 'image/png'
            : ext === '.jpg' || ext === '.jpeg'
              ? 'image/jpeg'
              : ext === '.webp'
                ? 'image/webp'
                : 'application/octet-stream';
    return { filePath: safePath, contentType };
  }
}
