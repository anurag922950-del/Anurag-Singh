import type { GiftSettings, MemoryItem } from '../types/gift';
import { createDefaultSettings, DEFAULT_MEMORIES, validateGiftSettings } from './giftState';

const SETTINGS_KEY = 'hlw_gift_settings_v1';
const MEMORIES_KEY = 'hlw_gift_memories_v1';
const DB_NAME = 'her_little_world_db';
const STORE_NAME = 'memories_store';
const STORE_KEY = 'memories_list';

export function loadStoredSettings(): GiftSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return createDefaultSettings();
    const parsed = JSON.parse(raw) as Partial<GiftSettings>;
    return validateGiftSettings(parsed).normalized;
  } catch {
    return createDefaultSettings();
  }
}

export function saveStoredSettings(settings: GiftSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearStoredSettings(): void {
  try {
    window.localStorage.removeItem(SETTINGS_KEY);
  } catch {
    // Ignore
  }
}

function openMemoriesDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadMemories(): Promise<MemoryItem[]> {
  try {
    const db = await openMemoriesDb();
    const items = await new Promise<MemoryItem[] | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STORE_KEY);
      req.onsuccess = () => resolve(req.result as MemoryItem[] | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (Array.isArray(items)) {
      return items;
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    const raw = window.localStorage.getItem(MEMORIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MemoryItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore
  }

  return DEFAULT_MEMORIES;
}

export async function saveMemories(memories: MemoryItem[]): Promise<void> {
  try {
    const db = await openMemoriesDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(memories, STORE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    try {
      window.localStorage.setItem(MEMORIES_KEY, JSON.stringify(memories));
    } catch {
      // Ignore quota exceeded
    }
  }
}

export function readFileAsCompressedDataUrl(file: File, maxDimension = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty file'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
