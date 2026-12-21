import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { registerRemoteAssetMap } from '../data/assets';

export interface CloudPortfolioMediaRecord {
  mediaId: string;
  referenceSrc: string;
  projectId: string;
  title: string;
  storagePath: string;
  downloadUrl: string;
  contentType: 'image/webp' | 'image/jpeg' | 'image/png';
  sizeBytes: number;
  isPublic: boolean;
  uploadedBy: string;
}

export interface CloudHeroMediaRecord {
  slotId: 'primary-reel';
  storagePath: string;
  downloadUrl: string;
  mimeType: 'video/mp4' | 'video/webm';
  fileName: string;
  sizeBytes: number;
  isPublic: boolean;
  uploadedBy: string;
}

export type MediaChangeListener = () => void;

const listeners = new Set<MediaChangeListener>();
let activeHeroVideo: CloudHeroMediaRecord | null = null;
let loadedOnce = false;
let syncedMediaMap: Record<string, CloudPortfolioMediaRecord> = {};

function notifyListeners(): void {
  listeners.forEach((fn) => fn());
}

export function subscribeMediaUpdates(fn: MediaChangeListener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getActiveCloudHeroVideo(): CloudHeroMediaRecord | null {
  return activeHeroVideo;
}

export function getSyncedPortfolioMediaMap(): Record<string, CloudPortfolioMediaRecord> {
  return syncedMediaMap;
}

function normalizeImageMime(raw: string): 'image/webp' | 'image/jpeg' | 'image/png' {
  if (raw === 'image/png') return 'image/png';
  if (raw === 'image/jpeg' || raw === 'image/jpg') return 'image/jpeg';
  return 'image/webp';
}

function isSafeMediaUrl(url: unknown): url is string {
  return (
    typeof url === 'string' &&
    (url.startsWith('https://') || url.startsWith('/api/media/files/'))
  );
}

/**
 * Loads locally uploaded media first (no login required), then falls back to any
 * already-published public Firebase catalog records.
 */
export async function loadPublicCloudMedia(force = false): Promise<void> {
  if (loadedOnce && !force) return;
  loadedOnce = true;

  const urlOverrides: Record<string, string> = {};
  const recordMap: Record<string, CloudPortfolioMediaRecord> = {};

  // 1. Read-only fallback from existing public Firestore catalog if present
  try {
    const heroSnap = await getDoc(doc(db, 'heroMedia', 'primary-reel'));
    if (heroSnap.exists()) {
      const data = heroSnap.data() as Partial<CloudHeroMediaRecord>;
      if (data.isPublic && isSafeMediaUrl(data.downloadUrl)) {
        activeHeroVideo = {
          slotId: 'primary-reel',
          storagePath: String(data.storagePath || ''),
          downloadUrl: data.downloadUrl,
          mimeType: data.mimeType === 'video/webm' ? 'video/webm' : 'video/mp4',
          fileName: String(data.fileName || 'hero-reel.mp4'),
          sizeBytes: Number(data.sizeBytes || 0),
          isPublic: true,
          uploadedBy: String(data.uploadedBy || ''),
        };
      }
    }
  } catch {
    // Slideshow fallback remains active
  }

  try {
    const q = query(
      collection(db, 'portfolioMedia'),
      where('isPublic', '==', true),
      limit(120),
    );
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Partial<CloudPortfolioMediaRecord>;
      if (typeof d.referenceSrc === 'string' && isSafeMediaUrl(d.downloadUrl)) {
        urlOverrides[d.referenceSrc] = d.downloadUrl;
        recordMap[d.referenceSrc] = {
          mediaId: String(d.mediaId || docSnap.id),
          referenceSrc: d.referenceSrc,
          projectId: String(d.projectId || ''),
          title: String(d.title || ''),
          storagePath: String(d.storagePath || ''),
          downloadUrl: d.downloadUrl,
          contentType: normalizeImageMime(String(d.contentType || 'image/webp')),
          sizeBytes: Number(d.sizeBytes || 0),
          isPublic: true,
          uploadedBy: String(d.uploadedBy || ''),
        };
      }
    });
  } catch {
    // Local bundled images stay visible cleanly
  }

  // 2. Local server uploads override remote/bundled assets without needing login
  try {
    const res = await fetch('/api/media');
    if (res.ok) {
      const local = (await res.json()) as {
        heroVideo?: {
          slotId: 'primary-reel';
          objectKey: string;
          downloadUrl: string;
          mimeType: 'video/mp4' | 'video/webm';
          fileName: string;
          sizeBytes: number;
        } | null;
        portfolioMedia?: Record<
          string,
          {
            mediaId: string;
            referenceSrc: string;
            projectId: string;
            title: string;
            objectKey: string;
            downloadUrl: string;
            contentType: 'image/webp' | 'image/jpeg' | 'image/png';
            sizeBytes: number;
          }
        >;
      };

      if (local.heroVideo && isSafeMediaUrl(local.heroVideo.downloadUrl)) {
        activeHeroVideo = {
          slotId: 'primary-reel',
          storagePath: local.heroVideo.objectKey,
          downloadUrl: local.heroVideo.downloadUrl,
          mimeType: local.heroVideo.mimeType === 'video/webm' ? 'video/webm' : 'video/mp4',
          fileName: local.heroVideo.fileName,
          sizeBytes: local.heroVideo.sizeBytes,
          isPublic: true,
          uploadedBy: 'local',
        };
      }

      if (local.portfolioMedia && typeof local.portfolioMedia === 'object') {
        for (const item of Object.values(local.portfolioMedia)) {
          if (item && typeof item.referenceSrc === 'string' && isSafeMediaUrl(item.downloadUrl)) {
            urlOverrides[item.referenceSrc] = item.downloadUrl;
            recordMap[item.referenceSrc] = {
              mediaId: item.mediaId,
              referenceSrc: item.referenceSrc,
              projectId: item.projectId,
              title: item.title,
              storagePath: item.objectKey,
              downloadUrl: item.downloadUrl,
              contentType: normalizeImageMime(item.contentType),
              sizeBytes: item.sizeBytes,
              isPublic: true,
              uploadedBy: 'local',
            };
          }
        }
      }
    }
  } catch {
    // Keep existing fallback media
  }

  if (Object.keys(urlOverrides).length > 0) {
    registerRemoteAssetMap(urlOverrides);
    syncedMediaMap = recordMap;
  }

  notifyListeners();
}

export async function uploadLocalPortfolioImage(params: {
  referenceSrc: string;
  projectId: string;
  title: string;
  file: File;
}): Promise<CloudPortfolioMediaRecord> {
  const formData = new FormData();
  formData.append('referenceSrc', params.referenceSrc);
  formData.append('projectId', params.projectId);
  formData.append('title', params.title);
  formData.append('file', params.file);

  const res = await fetch('/api/media/portfolio', {
    method: 'POST',
    body: formData,
  });

  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    mediaId?: string;
    referenceSrc?: string;
    projectId?: string;
    title?: string;
    objectKey?: string;
    downloadUrl?: string;
    contentType?: 'image/webp' | 'image/jpeg' | 'image/png';
    sizeBytes?: number;
  };

  if (!res.ok || !data.downloadUrl || !data.referenceSrc) {
    throw new Error(data.error || 'Could not upload image.');
  }

  const saved: CloudPortfolioMediaRecord = {
    mediaId: data.mediaId || params.projectId,
    referenceSrc: data.referenceSrc,
    projectId: data.projectId || params.projectId,
    title: data.title || params.title,
    storagePath: data.objectKey || '',
    downloadUrl: data.downloadUrl,
    contentType: normalizeImageMime(data.contentType || params.file.type),
    sizeBytes: data.sizeBytes || params.file.size,
    isPublic: true,
    uploadedBy: 'local',
  };

  syncedMediaMap = { ...syncedMediaMap, [saved.referenceSrc]: saved };
  registerRemoteAssetMap({ [saved.referenceSrc]: saved.downloadUrl });
  notifyListeners();
  return saved;
}

export function uploadLocalHeroVideo(
  file: File,
  onProgress?: (pct: number) => void,
): Promise<CloudHeroMediaRecord> {
  return new Promise((resolve, reject) => {
    if (file.size > 100 * 1024 * 1024) {
      reject(new Error('Video must be 100 MB or smaller.'));
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/media/hero');

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0 && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading video.'));
    };

    xhr.onload = () => {
      let data: {
        error?: string;
        objectKey?: string;
        downloadUrl?: string;
        mimeType?: 'video/mp4' | 'video/webm';
        fileName?: string;
        sizeBytes?: number;
      } = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch {
        // ignore parse error
      }

      if (xhr.status < 200 || xhr.status >= 300 || !data.downloadUrl) {
        reject(new Error(data.error || 'Video upload failed.'));
        return;
      }

      const saved: CloudHeroMediaRecord = {
        slotId: 'primary-reel',
        storagePath: data.objectKey || '',
        downloadUrl: data.downloadUrl,
        mimeType: data.mimeType === 'video/webm' ? 'video/webm' : 'video/mp4',
        fileName: data.fileName || file.name,
        sizeBytes: data.sizeBytes || file.size,
        isPublic: true,
        uploadedBy: 'local',
      };
      activeHeroVideo = saved;
      notifyListeners();
      resolve(saved);
    };

    xhr.send(formData);
  });
}
