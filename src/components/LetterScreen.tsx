import { ArrowRight, Heart, MailOpen } from 'lucide-react';
import { motion } from 'motion/react';

interface LetterScreenProps {
  herName: string;
  senderName: string;
  letterMessage: string;
  isOpened: boolean;
  onOpenLetter: () => void;
  onContinueToMemories: () => void;
}

export function LetterScreen({
  herName,
  senderName,
  letterMessage,
  isOpened,
  onOpenLetter,
  onContinueToMemories,
}: LetterScreenProps) {
  return (
    <section
      aria-label="Friendship Letter"
      className="relative z-10 flex min-h-[calc(100dvh-7.5rem)] flex-col items-center justify-center px-4 py-8 sm:px-8"
    >
      <div className="mb-6 text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#9E5D74]">
          A NOTE FROM THE HEART
        </p>
        <h2 className="font-display mt-1 text-3xl font-semibold text-[#4A2535] sm:text-4xl">
          Friendship Letter for {herName}
        </h2>
      </div>

      {/* Interactive 3D Envelope + Rising Linen Letter */}
      <div className="relative flex w-full max-w-xl flex-col items-center">
        <div
          className="relative w-full max-w-[460px] pt-12 pb-6"
          style={{ perspective: '1200px' }}
        >
          {/* Rising Letter Paper */}
          <motion.article
            initial={false}
            animate={
              isOpened
                ? { y: -28, opacity: 1, scale: 1 }
                : { y: 42, opacity: 0, scale: 0.94 }
            }
            transition={{ duration: 0.75, delay: isOpened ? 0.25 : 0, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden={!isOpened}
            className={`relative z-20 mx-auto w-[92%] rounded-2xl border border-[#F0D8DF] bg-[#FFFDFB] p-6 shadow-xl sm:p-8 ${
              isOpened ? 'pointer-events-auto' : 'pointer-events-none absolute inset-x-0 top-12'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#F5E4E9] pb-3">
              <span className="font-display text-lg font-semibold italic text-[#9E5D74]">
                Dearest {herName},
              </span>
              <Heart className="h-4 w-4 fill-[#F4A7B9] text-[#C85A7C]" aria-hidden="true" />
            </div>

            <p className="font-display mt-5 text-xl leading-relaxed text-[#4A2535] sm:text-2xl">
              {letterMessage}
            </p>

            <div className="mt-6 flex items-end justify-between border-t border-[#F5E4E9] pt-4">
              <div>
                <p className="text-xs text-[#7D5666]">Always cheering for you,</p>
                <p className="font-display text-xl font-semibold italic text-[#4A2535]">
                  {senderName}
                </p>
              </div>
              <button
                type="button"
                onClick={onContinueToMemories}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C85A7C] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B24869] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A7C] whitespace-nowrap"
              >
                <span>Memory Wall</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.article>

          {/* Envelope Body (shown prominently before opening, or tucked beneath the letter) */}
          {!isOpened && (
            <button
              type="button"
              onClick={onOpenLetter}
              aria-label="Open friendship letter envelope"
              className="group relative mx-auto block h-64 w-full cursor-pointer rounded-3xl border border-[#ECCAD4] bg-gradient-to-br from-[#FDF0F4] to-[#F7DCE4] shadow-xl transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C85A7C] sm:h-72"
            >
              {/* Inner envelope pocket lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 400 240"
                className="absolute inset-0 h-full w-full rounded-3xl"
                preserveAspectRatio="none"
              >
                <polygon points="0,0 200,130 0,240" fill="#FCEEF2" opacity="0.7" />
                <polygon points="400,0 200,130 400,240" fill="#FBE6EC" opacity="0.85" />
                <polygon points="0,240 200,115 400,240" fill="#FFF7F9" />
              </svg>

              {/* Top Flap */}
              <motion.div
                initial={false}
                animate={{ rotateX: isOpened ? 175 : 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'top center' }}
                className="absolute inset-x-0 top-0 z-10 h-36"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 140"
                  className="h-full w-full drop-shadow-sm"
                  preserveAspectRatio="none"
                >
                  <polygon
                    points="0,0 400,0 200,135"
                    fill="#F9DDE5"
                    stroke="#EBC1CE"
                    strokeWidth="1.5"
                  />
                </svg>
              </motion.div>

              {/* Wax Seal */}
              <div className="relative z-20 flex h-full flex-col items-center justify-center pt-6">
                <span className="animate-soft-glow flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#D96B8C] to-[#AE3D60] text-white shadow-lg ring-4 ring-[#FFF8F5]/80 transition-transform duration-200 group-hover:scale-105">
                  <MailOpen className="h-7 w-7" aria-hidden="true" />
                </span>
                <span className="mt-4 rounded-full bg-white/85 px-4 py-1.5 text-xs font-semibold text-[#4A2535] shadow-sm">
                  Tap Envelope to Open 💌
                </span>
              </div>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
