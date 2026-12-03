import type { FlowerConfig, GiftProgress, GiftSettings, MemoryItem, ScreenId } from '../types/gift';

export const SCREEN_ORDER: ScreenId[] = ['welcome', 'garden', 'letter', 'memories', 'surprise'];

export const SCREEN_LABELS: Record<ScreenId, string> = {
  welcome: 'Welcome',
  garden: 'Garden',
  letter: 'Letter',
  memories: 'Memories',
  surprise: 'Surprise',
};

export const DEFAULT_LETTER_MESSAGE =
  "Some people make ordinary days feel special. You're one of those people. Never stop smiling, never stop being yourself, and always remember how special you are. 🌷";

export const DEFAULT_SURPRISE_MESSAGE =
  'Surprise! You deserve all the happiness, flowers and beautiful moments in the world! 💗';

export const DEFAULT_FLOWERS: FlowerConfig[] = [
  {
    id: 'rose-blush',
    name: 'Blush Garden Rose',
    kind: 'rose',
    colorHex: '#EC7C9B',
    accentHex: '#FFDCE6',
    position: [-2.1, 0.9],
    scale: 1.08,
    message: 'Your laugh is my favorite sound in the entire world. Thank you for always brightening dark days.',
  },
  {
    id: 'tulip-cream',
    name: 'Cream Apricot Tulip',
    kind: 'tulip',
    colorHex: '#FFBE9D',
    accentHex: '#FFF0E4',
    position: [0.0, -1.2],
    scale: 1.05,
    message: 'Every coffee chat and random late-night conversation with you turns into a memory I treasure.',
  },
  {
    id: 'peony-rose',
    name: 'Velvet Pink Peony',
    kind: 'peony',
    colorHex: '#DC5C83',
    accentHex: '#FBC7D7',
    position: [2.15, 0.75],
    scale: 1.1,
    message: 'You have the rarest kind of kindness—gentle, honest, and endlessly comforting to everyone around you.',
  },
  {
    id: 'tulip-coral',
    name: 'Rosy Dawn Tulip',
    kind: 'tulip',
    colorHex: '#EE6F91',
    accentHex: '#FFDCE6',
    position: [-1.45, -1.8],
    scale: 0.96,
    message: 'No matter how busy life gets, knowing you are in my corner makes everything feel lighter.',
  },
  {
    id: 'rose-ivory',
    name: 'Champagne Cream Rose',
    kind: 'rose',
    colorHex: '#FAD3C4',
    accentHex: '#FFF6F0',
    position: [1.55, -1.75],
    scale: 1.0,
    message: 'Here is to a hundred more spontaneous adventures, inside jokes, and sunset walks together.',
  },
  {
    id: 'peony-lavender',
    name: 'Pastel Petal Peony',
    kind: 'peony',
    colorHex: '#F097B4',
    accentHex: '#FFEAF1',
    position: [0.05, 1.85],
    scale: 1.02,
    message: 'Never forget how deeply appreciated and loved you are—today and every single day ahead.',
  },
];

export const DEFAULT_MEMORIES: MemoryItem[] = [
  {
    id: 'mem-1',
    title: 'Golden Hour Picnic',
    caption: 'Warm sunlight, strawberry sodas, and hours of effortless laughter in the meadow.',
    dateLabel: 'Spring Afternoon',
    imageUrl: '/src/assets/images/memory_sunset_picnic_1796304602818.jpg',
  },
  {
    id: 'mem-2',
    title: 'Morning Coffee & Macarons',
    caption: 'Our favorite corner table where every little life update feels like a celebration.',
    dateLabel: 'Sunday Ritual',
    imageUrl: '/src/assets/images/memory_coffee_laughs_1796304602801.jpg',
  },
  {
    id: 'mem-3',
    title: 'Roses & Cream Tulips',
    caption: 'Hand-tied pastel blooms to remind you that you deserve flowers on ordinary days too.',
    dateLabel: 'Just Because',
    imageUrl: '/src/assets/images/memory_flower_bouquet_1796304603903.jpg',
  },
  {
    id: 'mem-4',
    title: 'Fairy Lights at Dusk',
    caption: 'Wrapped in cozy blankets watching the twilight sky turn soft pink and gold.',
    dateLabel: 'Twilight Talks',
    imageUrl: '/src/assets/images/memory_evening_sparklers_1796304605164.jpg',
  },
];

export function createDefaultSettings(): GiftSettings {
  const flowerMessages: Record<string, string> = {};
  for (const flower of DEFAULT_FLOWERS) {
    flowerMessages[flower.id] = flower.message;
  }
  return {
    herName: 'Habiba',
    senderName: 'Your Best Friend',
    welcomeSubtitle: 'Someone made a little world just for you!',
    letterMessage: DEFAULT_LETTER_MESSAGE,
    surpriseMessage: DEFAULT_SURPRISE_MESSAGE,
    flowerMessages,
  };
}

export function createInitialProgress(): GiftProgress {
  return {
    bloomedFlowerIds: [],
    letterOpened: false,
    surpriseOpened: false,
  };
}

export function sanitizeName(rawName: string): string {
  const trimmed = rawName.trim().replace(/\s+/g, ' ');
  return trimmed.length > 0 ? trimmed.slice(0, 32) : 'Habiba';
}

export function formatPossessiveTitle(herName: string): string {
  const clean = sanitizeName(herName);
  const endsWithS = /s$/i.test(clean);
  return `${clean}${endsWithS ? "'" : "'s"} Little World`;
}

export function formatPossessiveHeader(herName: string): string {
  return formatPossessiveTitle(herName).toUpperCase();
}

export function toggleFlowerBloomed(progress: GiftProgress, flowerId: string): GiftProgress {
  if (progress.bloomedFlowerIds.includes(flowerId)) {
    return progress;
  }
  return {
    ...progress,
    bloomedFlowerIds: [...progress.bloomedFlowerIds, flowerId],
  };
}

export function getBloomStats(progress: GiftProgress, flowers: FlowerConfig[] = DEFAULT_FLOWERS) {
  const total = flowers.length;
  const bloomedCount = flowers.filter((f) => progress.bloomedFlowerIds.includes(f.id)).length;
  const allBloomed = total > 0 && bloomedCount === total;
  return {
    bloomedCount,
    total,
    allBloomed,
    percent: total === 0 ? 0 : Math.round((bloomedCount / total) * 100),
  };
}

export function validateGiftSettings(candidate: Partial<GiftSettings>): {
  valid: boolean;
  errors: string[];
  normalized: GiftSettings;
} {
  const defaults = createDefaultSettings();
  const errors: string[] = [];

  const herName = (candidate.herName ?? '').trim();
  if (!herName) {
    errors.push('Please enter her name.');
  }

  const letterMessage = (candidate.letterMessage ?? '').trim();
  if (!letterMessage) {
    errors.push('Please enter a friendship letter message.');
  }

  const surpriseMessage = (candidate.surpriseMessage ?? '').trim();
  if (!surpriseMessage) {
    errors.push('Please enter a secret surprise message.');
  }

  const mergedFlowerMessages: Record<string, string> = { ...defaults.flowerMessages };
  if (candidate.flowerMessages) {
    for (const flower of DEFAULT_FLOWERS) {
      const msg = candidate.flowerMessages[flower.id];
      if (typeof msg === 'string' && msg.trim().length > 0) {
        mergedFlowerMessages[flower.id] = msg.trim();
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    normalized: {
      herName: herName || defaults.herName,
      senderName: (candidate.senderName ?? '').trim() || defaults.senderName,
      welcomeSubtitle: (candidate.welcomeSubtitle ?? '').trim() || defaults.welcomeSubtitle,
      letterMessage: letterMessage || defaults.letterMessage,
      surpriseMessage: surpriseMessage || defaults.surpriseMessage,
      flowerMessages: mergedFlowerMessages,
    },
  };
}

export function encodeSettingsToHash(settings: GiftSettings): string {
  const json = JSON.stringify(settings);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `#gift=${base64}`;
}

export function decodeSettingsFromHash(hash: string): GiftSettings | null {
  if (!hash || !hash.startsWith('#gift=')) return null;
  try {
    const raw = hash.slice('#gift='.length);
    const padded = raw.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((raw.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<GiftSettings>;
    const { normalized } = validateGiftSettings(parsed);
    return normalized;
  } catch {
    return null;
  }
}

export function getNextScreen(current: ScreenId): ScreenId | null {
  const idx = SCREEN_ORDER.indexOf(current);
  if (idx === -1 || idx >= SCREEN_ORDER.length - 1) return null;
  return SCREEN_ORDER[idx + 1];
}

export function getPrevScreen(current: ScreenId): ScreenId | null {
  const idx = SCREEN_ORDER.indexOf(current);
  if (idx <= 0) return null;
  return SCREEN_ORDER[idx - 1];
}
