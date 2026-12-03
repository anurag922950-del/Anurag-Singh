export type ScreenId = 'welcome' | 'garden' | 'letter' | 'memories' | 'surprise';

export type FlowerKind = 'rose' | 'tulip' | 'peony';

export interface FlowerConfig {
  id: string;
  name: string;
  kind: FlowerKind;
  colorHex: string;
  accentHex: string;
  position: [number, number]; // [x, z] in garden coordinates
  scale: number;
  message: string;
}

export interface MemoryItem {
  id: string;
  title: string;
  caption: string;
  dateLabel: string;
  imageUrl: string;
  isCustom?: boolean;
}

export interface GiftSettings {
  herName: string;
  senderName: string;
  welcomeSubtitle: string;
  letterMessage: string;
  surpriseMessage: string;
  flowerMessages: Record<string, string>;
}

export interface GiftProgress {
  bloomedFlowerIds: string[];
  letterOpened: boolean;
  surpriseOpened: boolean;
}
