import { Heart, Sparkles, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { formatPossessiveHeader, sanitizeName } from '../utils/giftState';

interface WelcomeScreenProps {
  herName: string;
  welcomeSubtitle: string;
  onOpenSurprise: () => void;
  onOpenPersonalize: () => void;
}

export function WelcomeScreen({
  herName,
  welcomeSubtitle,
  onOpenSurprise,
  onOpenPersonalize,
}: WelcomeScreenProps) {
  const cleanName = sanitizeName(herName);

  return (
    <section
      aria-label="Welcome screen"
      className="relative z-10 flex min-h-[calc(100dvh-7.5rem)] flex-col items-center justify-center px-4 py-8 sm:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="glass-surface relative w-full max-w-2xl overflow-hidden rounded-[2rem] p-7 text-center sm:p-12"
      >
        {/* Subtle botanical corner accent */}
        <svg
          aria-hidden="true"
          viewBox="0 0 140 140"
          className="pointer-events-none absolute -top-6 -right-6 h-36 w-36 text-[#F4A7B9]/35"
        >
          <circle cx="85" cy="52" r="26" fill="currentColor" />
          <circle cx="62" cy="64" r="20" fill="#FAD2DF" fillOpacity="0.65" />
          <circle cx="96" cy="76" r="18" fill="#FFE4D6" fillOpacity="0.7" />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 140 140"
          className="pointer-events-none absolute -bottom-8 -left-6 h-36 w-36 text-[#F4A7B9]/30"
        >
          <circle cx="52" cy="84" r="24" fill="currentColor" />
          <circle cx="76" cy="74" r="19" fill="#FFE4D6" fillOpacity="0.7" />
        </svg>

        <div className="relative z-10 flex flex-col items-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#9E5D74]">
            {formatPossessiveHeader(cleanName)}
          </p>

          {/* Botanical rose emblem */}
          <div className="animate-gentle-bob my-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#FFF8F5] to-[#FCE2EA] shadow-inner ring-1 ring-[#F4C2D0]">
            <svg viewBox="0 0 80 80" className="h-16 w-16" aria-hidden="true">
              <path
                d="M40 66 C40 50, 40 42, 40 34"
                stroke="#6C9A66"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M40 54 C30 52, 26 44, 30 39 C35 41, 39 47, 40 54 Z"
                fill="#7EA678"
              />
              <path
                d="M40 50 C50 48, 54 40, 50 35 C45 37, 41 43, 40 50 Z"
                fill="#7EA678"
              />
              <path
                d="M40 15 C50 15, 57 23, 55 33 C53 41, 46 45, 40 45 C34 45, 27 41, 25 33 C23 23, 30 15, 40 15 Z"
                fill="#F4A7B9"
              />
              <path
                d="M40 19 C47 19, 51 25, 49 32 C47 38, 43 41, 40 41 C37 41, 33 38, 31 32 C29 25, 33 19, 40 19 Z"
                fill="#E87A9A"
              />
              <path
                d="M40 24 C43 24, 45 27, 44 31 C43 34, 41 35, 40 35 C39 35, 37 34, 36 31 C35 27, 37 24, 40 24 Z"
                fill="#FCE3EA"
              />
            </svg>
          </div>

          <h1
            className="font-display text-4xl leading-tight font-semibold text-[#4A2535] sm:text-6xl"
            style={{ textWrap: 'balance' }}
          >
            Hey {cleanName} 🌸
          </h1>

          <p className="mt-4 max-w-md text-base leading-relaxed text-[#6E4757] sm:text-lg">
            {welcomeSubtitle}
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onOpenSurprise}
              className="animate-soft-glow inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#E47897] to-[#C85A7C] px-8 py-3.5 text-base font-semibold text-white transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C85A7C] whitespace-nowrap"
            >
              <span>Open Your Surprise ❤️</span>
            </button>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4 text-xs text-[#7D5666]">
            <span>3D Flower Garden</span>
            <span aria-hidden="true">·</span>
            <span>Friendship Letter</span>
            <span aria-hidden="true">·</span>
            <span>Memory Wall</span>
            <span aria-hidden="true">·</span>
            <span>Secret Gift</span>
          </div>

          <button
            type="button"
            onClick={onOpenPersonalize}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-[#7D5666] transition-colors hover:bg-[#FCE7EC] hover:text-[#4A2535] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A7C]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Personalize Name &amp; Messages</span>
            <Sparkles className="h-3.5 w-3.5 text-[#C85A7C]" aria-hidden="true" />
          </button>
        </div>

        {/* Subtle decorative hearts at bottom */}
        <div className="sr-only">
          <Heart />
        </div>
      </motion.div>
    </section>
  );
}
