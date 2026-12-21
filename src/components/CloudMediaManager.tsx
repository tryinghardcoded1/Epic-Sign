import { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  Film,
  Image as ImageIcon,
  LogIn,
  LogOut,
  Search,
  Upload,
} from 'lucide-react';
import {
  getActiveCloudHeroVideo,
  getSyncedPortfolioMediaMap,
  loadPublicCloudMedia,
  signInMediaAdmin,
  signOutMediaAdmin,
  subscribeMediaAuth,
  subscribeMediaUpdates,
  syncAllBundledMediaToFirebase,
  uploadHeroVideoToFirebase,
  uploadPortfolioImageToFirebase,
  type CloudHeroMediaRecord,
  type CloudPortfolioMediaRecord,
} from '../lib/mediaStorage';
import { HERO_MEDIA_CONFIG } from '../data/heroMedia';
import { PORTFOLIO_PROJECTS } from '../data/portfolioData';
import { resolveAsset } from '../data/assets';

export function CloudMediaManager() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');

  const [heroVideo, setHeroVideo] = useState<CloudHeroMediaRecord | null>(() =>
    getActiveCloudHeroVideo(),
  );
  const [syncedMap, setSyncedMap] = useState<Record<string, CloudPortfolioMediaRecord>>(() =>
    getSyncedPortfolioMediaMap(),
  );

  const [syncMessage, setSyncMessage] = useState('');
  const [syncError, setSyncError] = useState('');
  const [bulkSyncing, setBulkSyncing] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{
    completed: number;
    total: number;
    label: string;
  } | null>(null);

  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoPct, setVideoPct] = useState(0);
  const [videoMessage, setVideoMessage] = useState('');
  const [videoError, setVideoError] = useState('');
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const [filterQuery, setFilterQuery] = useState('');
  const [replacingId, setReplacingId] = useState<string | null>(null);

  useEffect(() => {
    const unsubAuth = subscribeMediaAuth((state) => {
      setAuthReady(state.ready);
      setUser(state.user);
      setIsAdmin(state.isAdmin);
    });
    const unsubMedia = subscribeMediaUpdates(() => {
      setHeroVideo(getActiveCloudHeroVideo());
      setSyncedMap({ ...getSyncedPortfolioMediaMap() });
    });
    void loadPublicCloudMedia(true);
    return () => {
      unsubAuth();
      unsubMedia();
    };
  }, []);

  const updatedProjectCount = useMemo(() => {
    return PORTFOLIO_PROJECTS.filter((p) => Boolean(syncedMap[p.thumb])).length;
  }, [syncedMap]);

  const filteredProjects = useMemo(() => {
    const needle = filterQuery.trim().toLowerCase();
    if (!needle) return PORTFOLIO_PROJECTS;
    return PORTFOLIO_PROJECTS.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        p.categoryLabel.toLowerCase().includes(needle) ||
        p.id.toLowerCase().includes(needle),
    );
  }, [filterQuery]);

  async function handleSignIn() {
    setAuthError('');
    try {
      await signInMediaAdmin();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.');
    }
  }

  async function handleSignOut() {
    setAuthError('');
    await signOutMediaAdmin();
  }

  async function handleSyncAllToFirebase() {
    if (bulkSyncing) return;
    setBulkSyncing(true);
    setSyncError('');
    setSyncMessage('');
    setBulkProgress(null);
    try {
      const result = await syncAllBundledMediaToFirebase((info) => setBulkProgress(info));
      if (!result.uploadedHero && result.uploadedImages === 0) {
        setSyncMessage('All hero video and portfolio images are already saved in Firebase.');
      } else {
        setSyncMessage(
          `Saved ${result.uploadedHero ? 'hero video and ' : ''}${result.uploadedImages} portfolio image${result.uploadedImages === 1 ? '' : 's'} to Firebase Storage & Firestore.`,
        );
      }
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Could not sync media to Firebase.');
    } finally {
      setBulkSyncing(false);
    }
  }

  async function handleReplaceProjectImage(
    projectId: string,
    title: string,
    refSrc: string,
    file: File,
  ) {
    setReplacingId(projectId);
    setSyncError('');
    setSyncMessage('');
    try {
      await uploadPortfolioImageToFirebase({
        referenceSrc: refSrc,
        projectId,
        title,
        file,
      });
      setSyncMessage(`Saved "${title}" to Firebase Storage & Firestore.`);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : `Could not upload image for ${title}.`);
    } finally {
      setReplacingId(null);
    }
  }

  async function handleHeroVideoChange(file: File | undefined) {
    if (!file) return;
    setUploadingVideo(true);
    setVideoPct(0);
    setVideoError('');
    setVideoMessage('');
    try {
      await uploadHeroVideoToFirebase(file, (pct) => setVideoPct(pct));
      setVideoMessage('Hero video saved to Firebase Storage and live on the homepage.');
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setUploadingVideo(false);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  }

  const activePreviewVideoSrc = heroVideo?.downloadUrl || HERO_MEDIA_CONFIG.videoSources[0]?.src || '';

  return (
    <div className="space-y-6">
      {/* Firebase Auth & Sync Summary */}
      <div className="bg-white border border-[#DCE5EE] rounded-[4px] p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5]">
              FIREBASE STORAGE &amp; FIRESTORE MEDIA
            </p>
            <h2 className="text-[20px] font-bold text-[#071D3D] mt-1">
              Media &amp; Hero Video
            </h2>
            <p className="text-[13px] text-[#52677B] mt-1">
              {updatedProjectCount} of {PORTFOLIO_PROJECTS.length} portfolio projects saved in Firebase ·
              Hero video: {heroVideo ? `${heroVideo.fileName} (Firebase Storage)` : 'Bundled MP4 reel'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!authReady ? (
              <span className="text-[13px] text-[#52677B]">Checking Firebase auth…</span>
            ) : !user ? (
              <button
                type="button"
                onClick={handleSignIn}
                className="h-[42px] px-5 bg-[#0C65B5] hover:bg-[#095294] text-white text-[13px] font-bold rounded-[4px] inline-flex items-center gap-2 cursor-pointer"
              >
                <LogIn size={15} aria-hidden="true" />
                Sign in with Google to manage Firebase media
              </button>
            ) : (
              <>
                {isAdmin && (
                  <button
                    type="button"
                    disabled={bulkSyncing}
                    onClick={handleSyncAllToFirebase}
                    className="h-[42px] px-4 bg-[#071D3D] hover:bg-[#0C65B5] disabled:bg-[#52677B] text-white text-[13px] font-bold rounded-[4px] inline-flex items-center gap-2 cursor-pointer"
                  >
                    <CloudUpload size={15} aria-hidden="true" />
                    {bulkSyncing ? 'Syncing to Firebase…' : 'Sync all site media to Firebase'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="h-[42px] px-4 border border-[#CBD5E1] bg-white hover:bg-[#EEF5F9] text-[#071D3D] text-[13px] font-bold rounded-[4px] inline-flex items-center gap-2 cursor-pointer"
                >
                  <LogOut size={14} aria-hidden="true" />
                  Sign out ({user.email})
                </button>
              </>
            )}
          </div>
        </div>

        {authError && (
          <p role="alert" className="text-[13px] font-bold text-[#991B1B] inline-flex items-center gap-1.5">
            <AlertCircle size={15} aria-hidden="true" />
            {authError}
          </p>
        )}

        {user && !isAdmin && (
          <p role="alert" className="text-[13px] font-bold text-[#991B1B] inline-flex items-center gap-1.5">
            <AlertCircle size={15} aria-hidden="true" />
            Signed in as {user.email}. Sign in with the authorized admin Google account to upload or sync media in Firebase.
          </p>
        )}

        {bulkSyncing && bulkProgress && bulkProgress.total > 0 && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-[12px] text-[#52677B]">
              <span>Uploading to Firebase: {bulkProgress.label}</span>
              <span className="font-bold text-[#071D3D] tabular-nums">
                {bulkProgress.completed} / {bulkProgress.total}
              </span>
            </div>
            <div className="w-full h-2 bg-[#EEF5F9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0C65B5] transition-all duration-150"
                style={{
                  width: `${Math.round((bulkProgress.completed / bulkProgress.total) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Hero Video Upload Panel */}
      <section className="bg-white border border-[#DCE5EE] rounded-[4px] p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1 max-w-[640px]">
            <div className="inline-flex items-center gap-2 text-[12px] font-bold text-[#071D3D]">
              <Film size={16} className="text-[#0C65B5]" aria-hidden="true" />
              Homepage Cinematic Hero Video
            </div>
            <p className="text-[13px] leading-[1.6] text-[#52677B]">
              Upload an MP4 or WebM showcase video (max 100 MB). Videos are saved permanently in
              Firebase Storage and Firestore so they play on Vercel and every device.
            </p>
          </div>

          <div className="shrink-0">
            <input
              ref={videoInputRef}
              id="hero-video-upload-input"
              type="file"
              accept="video/mp4,video/webm"
              className="sr-only"
              disabled={!isAdmin || uploadingVideo}
              onChange={(e) => handleHeroVideoChange(e.target.files?.[0])}
            />
            <label
              htmlFor="hero-video-upload-input"
              className={`inline-flex items-center gap-2 h-[42px] px-5 rounded-[4px] text-[13px] font-bold whitespace-nowrap ${
                isAdmin && !uploadingVideo
                  ? 'bg-[#071D3D] hover:bg-[#0C65B5] text-white cursor-pointer'
                  : 'bg-[#EEF5F9] text-[#52677B] border border-[#DCE5EE] cursor-not-allowed'
              }`}
            >
              <Upload size={14} aria-hidden="true" />
              {uploadingVideo
                ? `Uploading (${videoPct}%)…`
                : heroVideo
                  ? 'Replace hero video in Firebase'
                  : 'Upload hero video to Firebase'}
            </label>
          </div>
        </div>

        {uploadingVideo && (
          <div className="w-full h-2 bg-[#EEF5F9] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0C65B5] transition-all duration-150"
              style={{ width: `${videoPct}%` }}
            />
          </div>
        )}

        {videoError && (
          <p role="alert" className="text-[13px] font-bold text-[#991B1B]">
            {videoError}
          </p>
        )}
        {videoMessage && (
          <p role="status" className="text-[13px] font-bold text-[#0C65B5] inline-flex items-center gap-1.5">
            <CheckCircle2 size={15} aria-hidden="true" />
            {videoMessage}
          </p>
        )}

        {activePreviewVideoSrc && (
          <div className="aspect-[16/9] max-w-[460px] rounded-[4px] overflow-hidden border border-[#DCE5EE] bg-[#071D3D]">
            <video
              key={activePreviewVideoSrc}
              src={activePreviewVideoSrc}
              poster={HERO_MEDIA_CONFIG.videoPoster}
              controls
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </section>

      {/* Portfolio Per-Project Manager */}
      <section className="bg-white border border-[#DCE5EE] rounded-[4px] p-6 space-y-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[12px] font-bold text-[#071D3D]">
            <ImageIcon size={16} className="text-[#0C65B5]" aria-hidden="true" />
            Our Work Portfolio Images ({PORTFOLIO_PROJECTS.length} Projects)
          </div>
          <p className="text-[13px] text-[#52677B]">
            Replace any project image to store it in Firebase Storage &amp; Firestore across deployments.
          </p>
        </div>

        {syncError && (
          <p role="alert" className="text-[13px] font-bold text-[#991B1B]">
            {syncError}
          </p>
        )}
        {syncMessage && (
          <p role="status" className="text-[13px] font-bold text-[#0C65B5] inline-flex items-center gap-1.5">
            <CheckCircle2 size={15} aria-hidden="true" />
            {syncMessage}
          </p>
        )}

        <div className="relative max-w-[360px]">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#52677B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter projects by name or category"
            aria-label="Filter portfolio images"
            className="w-full h-[38px] pl-9 pr-3 border border-[#CBD5E1] rounded-[4px] text-[13px] text-[#071D3D]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const mediaRecord = syncedMap[project.thumb];
            const inputId = `replace-img-${project.id}`;
            const canUpload = isAdmin && replacingId !== project.id && !bulkSyncing;
            return (
              <div
                key={project.id}
                className="border border-[#DCE5EE] rounded-[4px] overflow-hidden flex flex-col bg-white"
              >
                <div className="aspect-[4/3] bg-[#EEF5F9] overflow-hidden">
                  <img
                    src={resolveAsset(project.thumb)}
                    alt={project.thumbAlt}
                    loading="lazy"
                    className={`w-full h-full ${
                      ['plaque', 'foamflex', 'print-suite', 'bricktech'].includes(project.id)
                        ? 'object-contain bg-white p-1.5'
                        : 'object-cover'
                    }`}
                  />
                </div>
                <div className="p-3.5 flex flex-col gap-2 flex-1 justify-between">
                  <div>
                    <p className="text-[13px] font-bold text-[#071D3D] leading-snug">
                      {project.title}
                    </p>
                    <p className="text-[11px] text-[#52677B]">
                      {project.categoryLabel} · {mediaRecord ? 'Saved in Firebase' : 'Bundled asset'}
                    </p>
                  </div>
                  <div className="pt-1">
                    <input
                      id={inputId}
                      type="file"
                      accept="image/webp,image/jpeg,image/png"
                      className="sr-only"
                      disabled={!canUpload}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleReplaceProjectImage(project.id, project.title, project.thumb, file);
                        }
                        e.target.value = '';
                      }}
                    />
                    <label
                      htmlFor={inputId}
                      className={`w-full h-[34px] inline-flex items-center justify-center gap-1.5 text-[12px] font-bold rounded-[3px] border ${
                        canUpload
                          ? 'border-[#CBD5E1] text-[#071D3D] hover:border-[#0C65B5] hover:text-[#0C65B5] cursor-pointer'
                          : 'border-[#DCE5EE] text-[#94A3B8] cursor-not-allowed'
                      }`}
                    >
                      <Upload size={12} aria-hidden="true" />
                      {replacingId === project.id ? 'Saving to Firebase…' : 'Replace image'}
                    </label>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
