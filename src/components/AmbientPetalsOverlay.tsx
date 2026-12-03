import type { CSSProperties } from 'react';

const PETAL_ITEMS = [
  { left: '6%', delay: '0s', duration: '11s', drift: '42px', spin: '220deg', color: '#F7B7C8', size: 15 },
  { left: '16%', delay: '2.4s', duration: '13s', drift: '-36px', spin: '-190deg', color: '#FFD9E2', size: 12 },
  { left: '28%', delay: '1.1s', duration: '10.5s', drift: '54px', spin: '260deg', color: '#F4A7B9', size: 16 },
  { left: '42%', delay: '4.2s', duration: '12.5s', drift: '-28px', spin: '180deg', color: '#FFE3D6', size: 13 },
  { left: '56%', delay: '0.7s', duration: '11.8s', drift: '38px', spin: '-240deg', color: '#F9C6D3', size: 14 },
  { left: '69%', delay: '3.1s', duration: '13.5s', drift: '-46px', spin: '210deg', color: '#F4A7B9', size: 15 },
  { left: '81%', delay: '1.8s', duration: '10.8s', drift: '30px', spin: '-200deg', color: '#FFE6EC', size: 12 },
  { left: '92%', delay: '5.0s', duration: '12.2s', drift: '-40px', spin: '250deg', color: '#F7B7C8', size: 16 },
];

export function AmbientPetalsOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {PETAL_ITEMS.map((petal, idx) => {
        const style: CSSProperties = {
          left: petal.left,
          animationDelay: petal.delay,
          ['--duration' as string]: petal.duration,
          ['--drift-x' as string]: petal.drift,
          ['--spin-deg' as string]: petal.spin,
        };
        return (
          <svg
            key={idx}
            viewBox="0 0 24 28"
            width={petal.size}
            height={petal.size * 1.15}
            style={style}
            className="animate-float-petal absolute -top-8 opacity-0"
          >
            <path
              d="M12 2 C18 7, 22 15, 16 23 C13 26, 11 26, 8 23 C2 15, 6 7, 12 2 Z"
              fill={petal.color}
              fillOpacity="0.72"
            />
          </svg>
        );
      })}
    </div>
  );
}
