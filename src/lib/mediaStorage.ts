import { useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from './firebase';
import { PORTFOLIO_ASSET_ENTRIES, registerRemoteAssetMap, resolveAsset } from '../data/assets';
import { HERO_MEDIA_CONFIG } from '../data/heroMedia';
import { PORTFOLIO_PROJECTS } from '../data/portfolioData';

const ADMIN_EMAIL = 'cerezvincent24@gmail.com';
const MAX_HERO_VIDEO_BYTES = 100 * 1024 * 1024;
const MAX_PORTFOLIO_IMAGE_BYTES = 20 * 1024 * 1024;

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

export function useMediaVersion(): number {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    return subscribeMediaUpdates(() => setVersion((v) => v + 1));
  }, []);
  return version;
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

function normalizeVideoMime(raw: string, fileName = ''): 'video/mp4' | 'video/webm' {
  if (raw === 'video/webm' || fileName.toLowerCase().endsWith('.webm')) {
    return 'video/webm';
  }
  return 'video/mp4';
}

function isSafeHttpsUrl(url: unknown): url is string {
  return typeof url === 'string' && url.length >= 8 && url.length <= 1000 && url.startsWith('https://');
}

function sanitizeId(raw: string, fallback = 'asset'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/^-+|-+$/g, '').slice(0, 128);
  return cleaned || fallback;
}

function buildMediaIdFromRef(referenceSrc: string, projectId: string): string {
  const stripped = referenceSrc
    .replace(/^\/images\//, '')
    .replace(/^\/assets\/aistudio\//, '')
    .replace(/\.[^.]+$/, '');
  return sanitizeId(stripped, sanitizeId(projectId));
}

function isPermissionDeniedError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return msg.includes('permission') || msg.includes('insufficient');
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === ADMIN_EMAIL) return true;
  const adminPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.active === true;
  } catch (err) {
    if (isPermissionDeniedError(err)) return false;
    return false;
  }
}

export function subscribeMediaAuth(
  callback: (state: { ready: boolean; user: User | null; isAdmin: boolean }) => void,
): () => void {
  return onAuthStateChanged(auth, async (user) => {
    const isAdmin = await checkIsAdminUser(user);
    callback({ ready: true, user, isAdmin });
  });
}

export async function signInMediaAdmin(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutMediaAdmin(): Promise<void> {
  await signOut(auth);
}

async function requireVerifiedAdmin(): Promise<User> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in with Google first to save images and video to Firebase.');
  }
  const ok = await checkIsAdminUser(user);
  if (!ok) {
    throw new Error(
      `Signed in as ${user.email || 'unknown account'}. Only the authorized admin account (${ADMIN_EMAIL}) can save media to Firebase.`,
    );
  }
  return user;
}

/**
 * Loads public hero video and portfolio image records from Firestore.
 * Safe on static Vercel deployments and offline/unseeded states.
 */
export async function loadPublicCloudMedia(force = false): Promise<void> {
  if (loadedOnce && !force) return;
  loadedOnce = true;

  const urlOverrides: Record<string, string> = {};
  const recordMap: Record<string, CloudPortfolioMediaRecord> = {};

  try {
    const heroQ = query(
      collection(db, 'heroMedia'),
      where('isPublic', '==', true),
      limit(5),
    );
    const heroSnap = await getDocs(heroQ);
    heroSnap.forEach((docSnap) => {
      if (docSnap.id !== 'primary-reel') return;
      const data = docSnap.data() as Partial<CloudHeroMediaRecord>;
      if (data.isPublic && isSafeHttpsUrl(data.downloadUrl)) {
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
    });
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'heroMedia');
      } catch {
        // Keep bundled fallback MP4 active cleanly on public views
      }
    }
  }

  try {
    const portfolioQ = query(
      collection(db, 'portfolioMedia'),
      where('isPublic', '==', true),
      limit(120),
    );
    const snap = await getDocs(portfolioQ);
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Partial<CloudPortfolioMediaRecord>;
      if (typeof d.referenceSrc === 'string' && isSafeHttpsUrl(d.downloadUrl)) {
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
  } catch (err) {
    if (isPermissionDeniedError(err)) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'portfolioMedia');
      } catch {
        // Keep bundled static assets visible cleanly on public views
      }
    }
  }

  if (Object.keys(urlOverrides).length > 0) {
    registerRemoteAssetMap(urlOverrides);
    syncedMediaMap = recordMap;
  }

  notifyListeners();
}

function uploadFileToFirebaseStorage(
  storagePath: string,
  file: Blob,
  contentType: string,
  onProgress?: (pct: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, storagePath);
    const task = uploadBytesResumable(storageRef, file, {
      contentType,
      cacheControl: 'public, max-age=31536000',
    });

    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (err) => {
        reject(new Error(err?.message || 'Firebase Storage upload failed.'));
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Could not resolve download URL.'));
        }
      },
    );
  });
}

export async function uploadHeroVideoToFirebase(
  file: File,
  onProgress?: (pct: number) => void,
): Promise<CloudHeroMediaRecord> {
  const user = await requireVerifiedAdmin();
  if (file.size <= 0 || file.size > MAX_HERO_VIDEO_BYTES) {
    throw new Error('Hero video must be between 1 byte and 100 MB.');
  }

  const mimeType = normalizeVideoMime(file.type, file.name);
  if (
    file.type &&
    file.type !== 'video/mp4' &&
    file.type !== 'video/webm' &&
    !file.name.toLowerCase().endsWith('.mp4') &&
    !file.name.toLowerCase().endsWith('.webm')
  ) {
    throw new Error('Only MP4 or WebM videos are supported.');
  }

  const ext = mimeType === 'video/webm' ? '.webm' : '.mp4';
  const safeName = (file.name || `hero-reel${ext}`).replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 200);
  const storagePath = `hero/primary-reel-${Date.now()}${ext}`.slice(0, 300);

  const downloadUrl = await uploadFileToFirebaseStorage(storagePath, file, mimeType, onProgress);

  const docPath = 'heroMedia/primary-reel';
  const docRef = doc(db, 'heroMedia', 'primary-reel');

  let exists = false;
  try {
    const snap = await getDoc(docRef);
    exists = snap.exists();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, docPath);
  }

  if (exists) {
    try {
      await updateDoc(docRef, {
        storagePath,
        downloadUrl,
        mimeType,
        fileName: safeName,
        sizeBytes: file.size,
        isPublic: true,
        uploadedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  } else {
    try {
      await setDoc(docRef, {
        slotId: 'primary-reel',
        storagePath,
        downloadUrl,
        mimeType,
        fileName: safeName,
        sizeBytes: file.size,
        isPublic: true,
        uploadedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, docPath);
    }
  }

  const saved: CloudHeroMediaRecord = {
    slotId: 'primary-reel',
    storagePath,
    downloadUrl,
    mimeType,
    fileName: safeName,
    sizeBytes: file.size,
    isPublic: true,
    uploadedBy: user.uid,
  };
  activeHeroVideo = saved;
  notifyListeners();
  return saved;
}

export async function uploadPortfolioImageToFirebase(params: {
  referenceSrc: string;
  projectId: string;
  title: string;
  file: File;
  onProgress?: (pct: number) => void;
}): Promise<CloudPortfolioMediaRecord> {
  const user = await requireVerifiedAdmin();
  if (params.file.size <= 0 || params.file.size > MAX_PORTFOLIO_IMAGE_BYTES) {
    throw new Error('Portfolio image must be between 1 byte and 20 MB.');
  }

  const contentType = normalizeImageMime(params.file.type);
  const ext = contentType === 'image/png' ? '.png' : contentType === 'image/jpeg' ? '.jpg' : '.webp';
  const safeProjectId = sanitizeId(params.projectId, 'project');
  const mediaId = buildMediaIdFromRef(params.referenceSrc, safeProjectId);
  const safeRefSrc = params.referenceSrc.slice(0, 240);
  const safeTitle = (params.title || safeProjectId).trim().slice(0, 160) || safeProjectId;
  const storagePath = `portfolio/${safeProjectId}/${mediaId}-${Date.now()}${ext}`.slice(0, 300);

  const downloadUrl = await uploadFileToFirebaseStorage(
    storagePath,
    params.file,
    contentType,
    params.onProgress,
  );

  const docPath = `portfolioMedia/${mediaId}`;
  const docRef = doc(db, 'portfolioMedia', mediaId);

  let exists = false;
  try {
    const snap = await getDoc(docRef);
    exists = snap.exists();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, docPath);
  }

  if (exists) {
    try {
      await updateDoc(docRef, {
        storagePath,
        downloadUrl,
        contentType,
        sizeBytes: params.file.size,
        title: safeTitle,
        isPublic: true,
        uploadedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  } else {
    try {
      await setDoc(docRef, {
        mediaId,
        referenceSrc: safeRefSrc,
        projectId: safeProjectId,
        title: safeTitle,
        storagePath,
        downloadUrl,
        contentType,
        sizeBytes: params.file.size,
        isPublic: true,
        uploadedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, docPath);
    }
  }

  const saved: CloudPortfolioMediaRecord = {
    mediaId,
    referenceSrc: safeRefSrc,
    projectId: safeProjectId,
    title: safeTitle,
    storagePath,
    downloadUrl,
    contentType,
    sizeBytes: params.file.size,
    isPublic: true,
    uploadedBy: user.uid,
  };

  syncedMediaMap = { ...syncedMediaMap, [saved.referenceSrc]: saved };
  registerRemoteAssetMap({ [saved.referenceSrc]: saved.downloadUrl });
  notifyListeners();
  return saved;
}

export async function syncAllBundledMediaToFirebase(
  onProgress?: (info: { completed: number; total: number; label: string }) => void,
): Promise<{ uploadedHero: boolean; uploadedImages: number }> {
  await requireVerifiedAdmin();

  // Deduplicate portfolio entries covering all project thumbnails and gallery views
  const projectByRef = new Map<string, { projectId: string; title: string }>();
  for (const proj of PORTFOLIO_PROJECTS) {
    if (!projectByRef.has(proj.thumb)) {
      projectByRef.set(proj.thumb, { projectId: proj.id, title: proj.title });
    }
    for (const v of proj.views) {
      if (!projectByRef.has(v.src)) {
        projectByRef.set(v.src, { projectId: proj.id, title: proj.title });
      }
    }
  }

  const pendingImages = PORTFOLIO_ASSET_ENTRIES.filter(
    (entry) => !syncedMediaMap[entry.referenceSrc],
  );
  const needsHero = !activeHeroVideo;
  const total = pendingImages.length + (needsHero ? 1 : 0);
  let completed = 0;
  let uploadedHero = false;
  let uploadedImages = 0;

  if (needsHero) {
    const heroSource = HERO_MEDIA_CONFIG.videoSources[0];
    onProgress?.({ completed, total, label: 'Hero showcase video' });
    const res = await fetch(heroSource.src);
    if (!res.ok) {
      throw new Error(`Could not read bundled hero video (${res.status}).`);
    }
    const blob = await res.blob();
    const file = new File([blob], 'Epic-Signs-Cinematic.mp4', {
      type: heroSource.type,
    });
    await uploadHeroVideoToFirebase(file);
    uploadedHero = true;
    completed += 1;
    onProgress?.({ completed, total, label: 'Hero showcase video saved' });
  }

  for (const entry of pendingImages) {
    const meta = projectByRef.get(entry.referenceSrc);
    const projectId = meta?.projectId || buildMediaIdFromRef(entry.referenceSrc, 'portfolio');
    const title = meta?.title || projectId;
    onProgress?.({ completed, total, label: title });

    const assetUrl = resolveAsset(entry.referenceSrc);
    const res = await fetch(assetUrl);
    if (!res.ok) {
      throw new Error(`Could not read bundled image for ${title} (${res.status}).`);
    }
    const blob = await res.blob();
    const mime = normalizeImageMime(blob.type || (assetUrl.endsWith('.png') ? 'image/png' : 'image/webp'));
    const file = new File([blob], `${buildMediaIdFromRef(entry.referenceSrc, projectId)}.webp`, {
      type: mime,
    });
    await uploadPortfolioImageToFirebase({
      referenceSrc: entry.referenceSrc,
      projectId,
      title,
      file,
    });
    uploadedImages += 1;
    completed += 1;
    onProgress?.({ completed, total, label: title });
  }

  return { uploadedHero, uploadedImages };
}
