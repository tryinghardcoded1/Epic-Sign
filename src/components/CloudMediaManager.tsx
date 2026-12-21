import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Search,
  Upload,
} from 'lucide-react';
import {
  getActiveCloudHeroVideo,
  getSyncedPortfolioMediaMap,
  loadPublicCloudMedia,
  subscribeMediaUpdates,
  uploadLocalHeroVideo,
  uploadLocalPortfolioImage,
  type CloudHeroMediaRecord,
  type CloudPortfolioMediaRecord,
} from '../lib/mediaStorage';
import { PORTFOLIO_PROJECTS } from '../data/portfolioData';
import { resolveAsset } from '../data/assets';

export function CloudMediaManager() {
  const [heroVideo, setHeroVideo] = useState<CloudHeroMediaRecord | null>(() =>
    getActiveCloudHeroVideo(),
  );
  const [syncedMap, setSyncedMap] = useState<Record<string, CloudPortfolioMediaRecord>>(() =>
    getSyncedPortfolioMediaMap(),
  );

  const [syncMessage, setSyncMessage] = useState('');
  const [syncError, setSyncError] = useState('');

  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoPct, setVideoPct] = useState(0);
  const [videoMessage, setVideoMessage] = useState('');
  const [videoError, setVideoError] = useState('');
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const [filterQuery, setFilterQuery] = useState('');
  const [replacingId, setReplacingId] = useState<string | null>(null);

  useEffect(() => {
    const unsubMedia = subscribeMediaUpdates(() => {
      setHeroVideo(getActiveCloudHeroVideo());
      setSyncedMap({ ...getSyncedPortfolioMediaMap() });
    });
    void loadPublicCloudMedia();
    return unsubMedia;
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

  async function handleReplaceProjectImage(projectId: string, title: string, refSrc: string, file: File) {
    setReplacingId(projectId);
    setSyncError('');
    setSyncMessage('');
    try {
      await uploadLocalPortfolioImage({
        referenceSrc: refSrc,
        projectId,
        title,
        file,
      });
      setSyncMessage(`Updated "${title}".`);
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
      await uploadLocalHeroVideo(file, (pct) => setVideoPct(pct));
      setVideoMessage('Hero video uploaded and live on the homepage.');
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setUploadingVideo(false);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DCE5EE] rounded-[4px] p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5]">
          SITE MEDIA
        </p>
        <h2 className="text-[20px] font-bold text-[#071D3D] mt-1">
          Media &amp; Hero Video
        </h2>
        <p className="text-[13px] text-[#52677B] mt-1">
          {updatedProjectCount} of {PORTFOLIO_PROJECTS.length} projects using custom uploads · Hero
          video: {heroVideo ? heroVideo.fileName : 'Using photo slideshow fallback'}
        </p>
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
              Upload an MP4 or WebM showcase video (max 100 MB). Once saved, the homepage hero
              automatically loops it full-bleed with play/pause controls.
            </p>
          </div>

          <div className="shrink-0">
            <input
              ref={videoInputRef}
              id="hero-video-upload-input"
              type="file"
              accept="video/mp4,video/webm"
              className="sr-only"
              disabled={uploadingVideo}
              onChange={(e) => handleHeroVideoChange(e.target.files?.[0])}
            />
            <label
              htmlFor="hero-video-upload-input"
              className={`inline-flex items-center gap-2 h-[42px] px-5 rounded-[4px] text-[13px] font-bold whitespace-nowrap ${
                !uploadingVideo
                  ? 'bg-[#071D3D] hover:bg-[#0C65B5] text-white cursor-pointer'
                  : 'bg-[#EEF5F9] text-[#52677B] border border-[#DCE5EE] cursor-not-allowed'
              }`}
            >
              <Upload size={14} aria-hidden="true" />
              {uploadingVideo ? `Uploading (${videoPct}%)…` : heroVideo ? 'Replace hero video' : 'Upload hero video'}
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

        {heroVideo && (
          <div className="aspect-[16/9] max-w-[460px] rounded-[4px] overflow-hidden border border-[#DCE5EE] bg-[#071D3D]">
            <video
              src={heroVideo.downloadUrl}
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
            Replace any project image directly. No account or sign-in required.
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
                      {project.categoryLabel} · {mediaRecord ? 'Custom upload' : 'Default asset'}
                    </p>
                  </div>
                  <div className="pt-1">
                    <input
                      id={inputId}
                      type="file"
                      accept="image/webp,image/jpeg,image/png"
                      className="sr-only"
                      disabled={replacingId === project.id}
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
                        replacingId !== project.id
                          ? 'border-[#CBD5E1] text-[#071D3D] hover:border-[#0C65B5] hover:text-[#0C65B5] cursor-pointer'
                          : 'border-[#DCE5EE] text-[#94A3B8] cursor-not-allowed'
                      }`}
                    >
                      <Upload size={12} aria-hidden="true" />
                      {replacingId === project.id ? 'Uploading…' : 'Replace image'}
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
