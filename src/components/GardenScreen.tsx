import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Flower2 } from 'lucide-react';
import type { FlowerConfig } from '../types/gift';
import { GardenCanvas } from './GardenCanvas';

interface GardenScreenProps {
  flowers: FlowerConfig[];
  flowerMessages: Record<string, string>;
  bloomedIds: string[];
  onBloomFlower: (flowerId: string) => void;
  onContinueToLetter: () => void;
}

export function GardenScreen({
  flowers,
  flowerMessages,
  bloomedIds,
  onBloomFlower,
  onContinueToLetter,
}: GardenScreenProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const handleSelectFlower = (flowerId: string) => {
    setSelectedId(flowerId);
    onBloomFlower(flowerId);
  };

  const activeFlower = flowers.find((f) => f.id === selectedId) ?? null;
  const activeMessage = activeFlower
    ? flowerMessages[activeFlower.id] || activeFlower.message
    : '';
  const bloomedCount = flowers.filter((f) => bloomedIds.includes(f.id)).length;

  return (
    <section
      aria-label="3D Flower Garden"
      className="relative h-[calc(100dvh-7.5rem)] min-h-[500px] w-full overflow-hidden sm:h-[calc(100dvh-4.5rem)]"
    >
      {/* Full-viewport 3D WebGL scene */}
      <GardenCanvas
        flowers={flowers}
        bloomedIds={bloomedIds}
        selectedFlowerId={selectedId}
        onSelectFlower={handleSelectFlower}
      />

      {/* Minimal Top HUD (No backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex items-center justify-between gap-2 sm:top-5 sm:right-6 sm:left-6 sm:gap-3">
        <div className="webgl-hud-surface pointer-events-auto min-w-0 rounded-2xl px-3.5 py-2 sm:px-4 sm:py-2.5">
          <h2 className="font-display truncate text-base leading-tight font-semibold text-[#4A2535] sm:text-xl">
            Pastel Flower Garden
          </h2>
          <p className="hidden text-xs text-[#7D5666] sm:block">
            Tap any 3D flower or select below to bloom · Drag to orbit
          </p>
          <p className="text-[11px] text-[#7D5666] sm:hidden">
            Tap a flower to bloom
          </p>
        </div>

        <div className="webgl-hud-surface pointer-events-auto flex shrink-0 items-center gap-2 rounded-2xl px-3 py-2 sm:gap-3 sm:px-3.5 sm:py-2.5">
          <span
            className="text-xs font-semibold tabular-nums whitespace-nowrap text-[#4A2535]"
            data-testid="bloom-progress-text"
          >
            {bloomedCount} / {flowers.length}
            <span className="hidden sm:inline"> bloomed</span>
          </span>
          <button
            type="button"
            onClick={onContinueToLetter}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#C85A7C] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#B24869] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A7C] whitespace-nowrap shrink-0 sm:px-3.5"
          >
            <span>Letter</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Bloomed Flower Friendship Message Card */}
      {activeFlower && (
        <div className="pointer-events-none absolute right-3 bottom-24 left-3 z-20 flex justify-center sm:bottom-28">
          <div
            role="status"
            aria-live="polite"
            className="webgl-hud-surface pointer-events-auto w-full max-w-lg rounded-3xl p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full ring-2 ring-white"
                  style={{ backgroundColor: activeFlower.colorHex }}
                />
                <h3 className="font-display text-xl font-semibold text-[#4A2535]">
                  {activeFlower.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close flower message"
                className="min-h-[32px] rounded-full px-2.5 text-xs font-medium text-[#7D5666] hover:bg-[#FCE7EC] hover:text-[#4A2535]"
              >
                Close
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#5E3A49] sm:text-base">
              &ldquo;{activeMessage}&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Flower Dock (Zero Center Occlusion) */}
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-20 flex flex-col items-center sm:bottom-5">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          aria-expanded={!dockCollapsed}
          className="webgl-hud-surface pointer-events-auto mb-1.5 inline-flex min-h-[32px] items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium text-[#7D5666] hover:text-[#4A2535]"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show Flowers</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Flowers</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="webgl-hud-surface pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl p-1.5">
            {flowers.map((flower) => {
              const isBloomed = bloomedIds.includes(flower.id);
              const isSelected = selectedId === flower.id;
              return (
                <button
                  key={flower.id}
                  type="button"
                  onClick={() => handleSelectFlower(flower.id)}
                  aria-pressed={isSelected}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A7C] ${
                    isSelected
                      ? 'bg-[#C85A7C] text-white shadow-sm'
                      : isBloomed
                        ? 'bg-[#FCE7EC] text-[#4A2535] hover:bg-[#F8D3DD]'
                        : 'bg-white/80 text-[#6E4757] hover:bg-[#FCE7EC]'
                  }`}
                >
                  <Flower2
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: isSelected ? '#FFFFFF' : '#C85A7C' }}
                    aria-hidden="true"
                  />
                  <span>{flower.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
