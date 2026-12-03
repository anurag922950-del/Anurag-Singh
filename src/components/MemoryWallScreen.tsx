import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  LayoutGrid,
  Pause,
  Play,
  Presentation,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { MemoryItem } from '../types/gift';
import { readFileAsCompressedDataUrl } from '../utils/storage';

interface MemoryWallScreenProps {
  herName: string;
  memories: MemoryItem[];
  onAddMemories: (newItems: MemoryItem[]) => void;
  onDeleteMemory: (id: string) => void;
  onContinueToSurprise: () => void;
}

export function MemoryWallScreen({
  herName,
  memories,
  onAddMemories,
  onDeleteMemory,
  onContinueToSurprise,
}: MemoryWallScreenProps) {
  const [viewMode, setViewMode] = useState<'slideshow' | 'grid'>('slideshow');
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [draftCaption, setDraftCaption] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const safeIndex = memories.length > 0 ? activeIndex % memories.length : 0;
  const activeMemory = memories[safeIndex] ?? null;

  useEffect(() => {
    if (viewMode !== 'slideshow' || !autoplay || memories.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % memories.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [viewMode, autoplay, memories.length]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setUploading(true);
    setUploadError(null);
    try {
      const added: MemoryItem[] = [];
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        const dataUrl = await readFileAsCompressedDataUrl(file);
        const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        added.push({
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: baseName || 'Cherished Moment',
          caption:
            draftCaption.trim() || 'A favorite moment captured and saved in our memory wall.',
          dateLabel: 'Uploaded Memory',
          imageUrl: dataUrl,
          isCustom: true,
        });
      }
      if (added.length === 0) {
        setUploadError('Please select valid image files (JPG, PNG, or WebP).');
      } else {
        onAddMemories(added);
        setDraftCaption('');
        setActiveIndex(memories.length); // Jump to first newly added photo
      }
    } catch {
      setUploadError('Could not process one of the selected images. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handlePrev = () => {
    if (memories.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + memories.length) % memories.length);
  };

  const handleNext = () => {
    if (memories.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % memories.length);
  };

  return (
    <section
      aria-label="Memory Wall"
      className="relative z-10 mx-auto w-full max-w-6xl px-4 py-6 pb-24 sm:px-8 sm:py-8 sm:pb-12"
    >
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#9E5D74]">
            FRAMED MOMENTS
          </p>
          <h2 className="font-display mt-1 text-3xl font-semibold text-[#4A2535] sm:text-4xl">
            {herName}&apos;s Memory Wall
          </h2>
          <p className="mt-1 text-sm text-[#7D5666]">
            {memories.length} cherished {memories.length === 1 ? 'photo' : 'photos'} · Upload your own friendship pictures anytime
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented View Mode Switch */}
          <div className="flex items-center gap-1 rounded-xl bg-[#FCE7EC] p-1">
            <button
              type="button"
              onClick={() => setViewMode('slideshow')}
              aria-pressed={viewMode === 'slideshow'}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'slideshow'
                  ? 'bg-white text-[#4A2535] shadow-sm'
                  : 'text-[#7D5666] hover:text-[#4A2535]'
              }`}
            >
              <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Slideshow</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-white text-[#4A2535] shadow-sm'
                  : 'text-[#7D5666] hover:text-[#4A2535]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Gallery</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onContinueToSurprise}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C85A7C] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B24869] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A7C] whitespace-nowrap"
          >
            <span>Secret Surprise</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Upload Bar */}
      <div className="glass-surface mt-5 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <label htmlFor="memory-caption-input" className="sr-only">
            Optional caption for uploaded photo
          </label>
          <input
            id="memory-caption-input"
            type="text"
            value={draftCaption}
            onChange={(e) => setDraftCaption(e.target.value)}
            placeholder="Write a sweet caption before uploading a photo (optional)..."
            className="min-h-[44px] w-full rounded-xl border border-[#ECCBD5] bg-white/85 px-3.5 py-2 text-sm text-[#4A2535] placeholder:text-[#9C7685] focus:border-[#C85A7C] focus:outline-none"
          />
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="sr-only"
          id="memory-photo-upload"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#4A2535] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#613347] disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          <span>{uploading ? 'Adding Photos...' : 'Upload Friendship Photos'}</span>
        </button>
      </div>

      {uploadError && (
        <p role="alert" className="mt-2 text-xs font-medium text-[#B91C1C]">
          {uploadError}
        </p>
      )}

      {/* Empty State */}
      {memories.length === 0 ? (
        <div className="glass-surface mt-8 flex flex-col items-center justify-center rounded-3xl p-12 text-center">
          <p className="font-display text-2xl font-semibold text-[#4A2535]">
            Your Memory Wall is Waiting
          </p>
          <p className="mt-2 max-w-md text-sm text-[#7D5666]">
            Upload your favorite snapshots together to build a framed friendship slideshow.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C85A7C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#B24869]"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span>Add First Memory</span>
          </button>
        </div>
      ) : viewMode === 'slideshow' && activeMemory ? (
        /* Animated Slideshow View */
        <div className="mt-6">
          <div className="glass-surface relative overflow-hidden rounded-[2rem] p-4 sm:p-6">
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              {/* Framed Photo */}
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border-8 border-[#FFFDFB] bg-[#FCEEF2] shadow-md lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeMemory.id}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full"
                  >
                    {failedImages[activeMemory.id] ? (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FCE7EC] to-[#FFF2EA] p-6 text-center">
                        <span className="font-display text-2xl font-semibold text-[#4A2535]">
                          {activeMemory.title}
                        </span>
                        <span className="mt-1 text-xs text-[#7D5666]">{activeMemory.dateLabel}</span>
                      </div>
                    ) : (
                      <img
                        src={activeMemory.imageUrl}
                        alt={activeMemory.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [activeMemory.id]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Caption & Slideshow Controls */}
              <div className="flex flex-col justify-between py-2 lg:col-span-5">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#7D5666]">
                    <span className="tabular-nums">
                      Memory {safeIndex + 1} of {memories.length}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeMemory.dateLabel}</span>
                  </div>
                  <h3 className="font-display mt-3 text-3xl font-semibold text-[#4A2535]">
                    {activeMemory.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[#5E3A49]">
                    {activeMemory.caption}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F2DAE1] pt-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous memory"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#ECCBD5] bg-white text-[#4A2535] transition-colors hover:bg-[#FCE7EC]"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoplay((prev) => !prev)}
                      aria-label={autoplay ? 'Pause slideshow' : 'Play slideshow'}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#ECCBD5] bg-white px-4 text-xs font-semibold text-[#4A2535] transition-colors hover:bg-[#FCE7EC]"
                    >
                      {autoplay ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Autoplay</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next memory"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#ECCBD5] bg-white text-[#4A2535] transition-colors hover:bg-[#FCE7EC]"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteMemory(activeMemory.id)}
                    aria-label={`Remove memory ${activeMemory.title}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[#9E5D74] hover:bg-[#FCE7EC] hover:text-[#4A2535]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Thumbnail Strip */}
          <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-2">
            {memories.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View memory ${item.title}`}
                aria-current={idx === safeIndex ? 'true' : undefined}
                className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                  idx === safeIndex
                    ? 'scale-105 border-[#C85A7C] shadow-md'
                    : 'border-white/80 opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Framed Polaroid Gallery Grid */
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {memories.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
              className="glass-surface flex flex-col justify-between rounded-3xl p-3.5"
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border-4 border-[#FFFDFB] bg-[#FCEEF2] shadow-sm">
                  {failedImages[item.id] ? (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FCE7EC] to-[#FFF2EA] p-4 text-center font-display text-lg font-semibold text-[#4A2535]">
                      {item.title}
                    </div>
                  ) : (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="mt-3 px-1">
                  <p className="text-[11px] font-medium text-[#9E5D74]">{item.dateLabel}</p>
                  <h3 className="font-display mt-0.5 text-xl font-semibold text-[#4A2535]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E4757]">{item.caption}</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#F3DCE3] px-1 pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setViewMode('slideshow');
                  }}
                  className="min-h-[36px] text-xs font-semibold text-[#C85A7C] hover:underline"
                >
                  Open Frame
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteMemory(item.id)}
                  aria-label={`Delete memory ${item.title}`}
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full text-[#9E5D74] hover:bg-[#FCE7EC] hover:text-[#4A2535]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}
