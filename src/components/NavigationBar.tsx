import { Flower2, Gift, Home, Images, Mail, Music, Pause, SlidersHorizontal } from 'lucide-react';
import type { ScreenId } from '../types/gift';
import { formatPossessiveTitle, SCREEN_LABELS, SCREEN_ORDER } from '../utils/giftState';

interface NavigationBarProps {
  herName: string;
  activeScreen: ScreenId;
  musicPlaying: boolean;
  onNavigate: (screen: ScreenId) => void;
  onToggleMusic: () => void;
  onOpenPersonalize: () => void;
}

const SCREEN_ICONS: Record<ScreenId, typeof Home> = {
  welcome: Home,
  garden: Flower2,
  letter: Mail,
  memories: Images,
  surprise: Gift,
};

export function NavigationBar({
  herName,
  activeScreen,
  musicPlaying,
  onNavigate,
  onToggleMusic,
  onOpenPersonalize,
}: NavigationBarProps) {
  const brandTitle = formatPossessiveTitle(herName);

  return (
    <>
      {/* Top Bar: Clean 3-zone contract on desktop, compact 52px bar on mobile */}
      <header className="sticky top-0 z-30 border-b border-[#F2DAE1] bg-[#FFF8F5]/92 px-4 py-2.5 sm:px-8 sm:py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => onNavigate('welcome')}
            className="font-display truncate text-xl font-semibold tracking-tight text-[#4A2535] whitespace-nowrap shrink-0 sm:text-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A7C]"
          >
            {brandTitle}
          </button>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {SCREEN_ORDER.map((screen) => {
              const isActive = activeScreen === screen;
              return (
                <button
                  key={screen}
                  type="button"
                  onClick={() => onNavigate(screen)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[40px] border-b-2 px-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A7C] ${
                    isActive
                      ? 'border-[#C85A7C] text-[#4A2535]'
                      : 'border-transparent text-[#7D5666] hover:text-[#4A2535]'
                  }`}
                >
                  {SCREEN_LABELS[screen]}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action on Desktop + Compact Audio/Personalize on Mobile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicPlaying ? 'Pause background music' : 'Play background music'}
              aria-pressed={musicPlaying}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 md:hidden ${
                musicPlaying
                  ? 'border-[#C85A7C] bg-[#FCE7EC] text-[#4A2535]'
                  : 'border-[#EBCAD4] bg-white text-[#7D5666]'
              }`}
            >
              {musicPlaying ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Music className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{musicPlaying ? 'Pause' : 'Music'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenPersonalize}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#4A2535] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#613347] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2535]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Personalize</span>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Discreet Music Control (Bottom-Right Corner) */}
      <div className="fixed right-6 bottom-6 z-30 hidden md:block">
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicPlaying ? 'Pause background music' : 'Play background music'}
          aria-pressed={musicPlaying}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-lg transition-colors whitespace-nowrap ${
            musicPlaying
              ? 'border-[#C85A7C] bg-[#FCE7EC] text-[#4A2535]'
              : 'border-[#EBCAD4] bg-[#FFF8F5]/95 text-[#6E4757] hover:bg-[#FCE7EC]'
          }`}
        >
          {musicPlaying ? (
            <Pause className="h-4 w-4 text-[#C85A7C]" aria-hidden="true" />
          ) : (
            <Music className="h-4 w-4 text-[#C85A7C]" aria-hidden="true" />
          )}
          <span>{musicPlaying ? 'Pause Music' : 'Play Music'}</span>
        </button>
      </div>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone, compact height <= 64px) */}
      <nav
        aria-label="Mobile screen navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#F2DAE1] bg-[#FFF8F5]/95 pb-safe md:hidden"
      >
        <div className="grid h-15 grid-cols-5 items-center">
          {SCREEN_ORDER.map((screen) => {
            const Icon = SCREEN_ICONS[screen];
            const isActive = activeScreen === screen;
            return (
              <button
                key={screen}
                type="button"
                onClick={() => onNavigate(screen)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold tracking-tight transition-colors ${
                  isActive ? 'text-[#C85A7C]' : 'text-[#7D5666]'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${isActive ? 'fill-[#FCE7EC] text-[#C85A7C]' : ''}`}
                  aria-hidden="true"
                />
                <span className="truncate">{SCREEN_LABELS[screen]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
