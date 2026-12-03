import type { CSSProperties } from 'react';
import { Gift, Heart, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface SurpriseScreenProps {
  herName: string;
  surpriseMessage: string;
  isOpened: boolean;
  onOpenSurpriseBox: () => void;
  onRestart: () => void;
}

const BURST_PARTICLES = [
  { x: '-110px', dur: '2.6s', delay: '0s', kind: 'heart', color: '#E87A9A' },
  { x: '-65px', dur: '2.9s', delay: '0.12s', kind: 'petal', color: '#F7B7C8' },
  { x: '-20px', dur: '2.4s', delay: '0.05s', kind: 'heart', color: '#C85A7C' },
  { x: '25px', dur: '2.7s', delay: '0.18s', kind: 'petal', color: '#FFD5C2' },
  { x: '75px', dur: '2.5s', delay: '0.08s', kind: 'heart', color: '#F4A7B9' },
  { x: '115px', dur: '3.0s', delay: '0.15s', kind: 'petal', color: '#FAD2DF' },
  { x: '-85px', dur: '3.1s', delay: '0.28s', kind: 'petal', color: '#FFE4D6' },
  { x: '55px', dur: '2.8s', delay: '0.24s', kind: 'heart', color: '#E87A9A' },
];

export function SurpriseScreen({
  herName,
  surpriseMessage,
  isOpened,
  onOpenSurpriseBox,
  onRestart,
}: SurpriseScreenProps) {
  return (
    <section
      aria-label="Secret Surprise"
      className="relative z-10 flex min-h-[calc(100dvh-7.5rem)] flex-col items-center justify-center px-4 py-8 pb-24 text-center sm:px-8 sm:pb-12"
    >
      <div className="mb-4">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#9E5D74]">
          ONE LAST GIFT FOR {herName.toUpperCase()}
        </p>
        <h2 className="font-display mt-1 text-3xl font-semibold text-[#4A2535] sm:text-4xl">
          Secret Surprise
        </h2>
      </div>

      <div className="relative mt-4 flex w-full max-w-lg flex-col items-center">
        {/* Bursting Hearts & Petals when opened */}
        {isOpened && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-16 left-1/2 z-30 -translate-x-1/2"
          >
            {BURST_PARTICLES.map((p, idx) => {
              const style: CSSProperties = {
                ['--drift-x' as string]: p.x,
                ['--duration' as string]: p.dur,
                animationDelay: p.delay,
              };
              return (
                <span key={idx} style={style} className="animate-float-heart absolute left-0 top-0">
                  {p.kind === 'heart' ? (
                    <Heart
                      className="h-6 w-6"
                      style={{ color: p.color, fill: p.color }}
                    />
                  ) : (
                    <svg viewBox="0 0 24 28" width="16" height="20">
                      <path
                        d="M12 2 C18 7, 22 15, 16 23 C13 26, 11 26, 8 23 C2 15, 6 7, 12 2 Z"
                        fill={p.color}
                      />
                    </svg>
                  )}
                </span>
              );
            })}
          </div>
        )}

        {/* Interactive Gift Box */}
        <div className="relative flex flex-col items-center pt-10">
          <button
            type="button"
            onClick={onOpenSurpriseBox}
            aria-label={isOpened ? 'Secret surprise gift opened' : 'Tap to open glowing gift box'}
            disabled={isOpened}
            className={`group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C85A7C] ${
              isOpened ? 'cursor-default' : 'cursor-pointer'
            }`}
          >
            {/* Glowing Aura */}
            <div
              aria-hidden="true"
              className={`absolute -inset-6 rounded-full bg-gradient-to-tr from-[#F7B7C8]/45 via-[#FFE4D6]/45 to-[#FCE7EC]/55 blur-2xl transition-opacity duration-500 ${
                isOpened ? 'opacity-90' : 'opacity-65 group-hover:opacity-95'
              }`}
            />

            {/* Gift Lid + Bow */}
            <motion.div
              initial={false}
              animate={
                isOpened
                  ? { y: -56, rotate: -14, x: -18, opacity: 0.92 }
                  : { y: 0, rotate: 0, x: 0, opacity: 1 }
              }
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-20 flex flex-col items-center"
            >
              {/* Satin Bow */}
              <div className="relative -mb-2 flex items-center justify-center">
                <span className="h-7 w-10 -rotate-18 rounded-full border-4 border-[#C85A7C] bg-[#FAD2DF]" />
                <span className="z-10 -mx-2 h-5 w-5 rounded-full bg-[#C85A7C] shadow-sm" />
                <span className="h-7 w-10 rotate-18 rounded-full border-4 border-[#C85A7C] bg-[#FAD2DF]" />
              </div>

              {/* Box Lid */}
              <div className="relative h-10 w-52 rounded-2xl border border-[#ECC0CD] bg-gradient-to-b from-[#FFF3F6] to-[#FAD8E3] shadow-md sm:w-56">
                <span className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 bg-gradient-to-b from-[#D96B8C] to-[#C85A7C]" />
              </div>
            </motion.div>

            {/* Box Base */}
            <div className="animate-soft-glow relative z-10 -mt-1 flex h-40 w-48 items-center justify-center rounded-b-3xl border border-[#ECC0CD] bg-gradient-to-b from-[#FCE7EC] to-[#F7CAD7] shadow-xl sm:w-52">
              <span className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 bg-gradient-to-b from-[#D96B8C] to-[#BA4D70]" />
              <span className="absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 bg-gradient-to-r from-[#D96B8C]/90 via-[#E87A9A] to-[#D96B8C]/90" />
              <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[#C85A7C] shadow-sm">
                <Gift className="h-6 w-6" aria-hidden="true" />
              </span>
            </div>
          </button>

          {!isOpened && (
            <button
              type="button"
              onClick={onOpenSurpriseBox}
              className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-[#E47897] to-[#C85A7C] px-7 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              <span>Tap to Open Gift Box 🎁</span>
            </button>
          )}
        </div>

        {/* Revealed Final Message */}
        <AnimatePresence>
          {isOpened && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="glass-surface mt-8 w-full rounded-[2rem] p-6 sm:p-8"
              role="status"
              aria-live="polite"
            >
              <p
                className="font-display text-2xl leading-relaxed font-semibold text-[#4A2535] sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                {surpriseMessage}
              </p>

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={onRestart}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#4A2535] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#613347] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A2535]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Experience the Surprise Again</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
