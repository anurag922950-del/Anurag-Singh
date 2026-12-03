import { motion } from 'motion/react';

interface LoadingScreenProps {
  herName: string;
}

export function LoadingScreen({ herName }: LoadingScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#FFF8F5] via-[#FCEEF2] to-[#FAE2EA] px-6 text-center"
      role="status"
      aria-live="polite"
      aria-label="Preparing your personalized surprise"
    >
      <div className="relative flex h-32 w-32 items-center justify-center">
        {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
          <motion.span
            key={deg}
            initial={{ scale: 0.3, opacity: 0.2, rotate: deg }}
            animate={{ scale: [0.65, 1.05, 0.92], opacity: [0.55, 1, 0.85], rotate: deg + 15 }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              repeatType: 'reverse',
              delay: idx * 0.1,
              ease: 'easeInOut',
            }}
            style={{ transformOrigin: '50% 85%' }}
            className="absolute h-16 w-9 -translate-y-5 rounded-full bg-gradient-to-t from-[#F4A7B9] to-[#FFDCE5] opacity-85 shadow-sm"
          />
        ))}
        <span className="relative z-10 h-7 w-7 rounded-full bg-[#F5CC7B] shadow-md ring-4 ring-[#FFF8F5]" />
      </div>

      <h1 className="font-display mt-8 text-3xl font-semibold tracking-tight text-[#4A2535] sm:text-4xl">
        Growing {herName}&apos;s Little World
      </h1>
      <p className="mt-2 text-sm text-[#7D5666]">
        Gathering pastel petals, butterflies, and favorite memories...
      </p>

      <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-[#F2D5DF]">
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: '0%' }}
          transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
          className="h-full w-full rounded-full bg-gradient-to-r from-[#F4A7B9] to-[#C85A7C]"
        />
      </div>
    </motion.div>
  );
}
