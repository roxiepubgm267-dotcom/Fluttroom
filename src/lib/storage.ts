import type { AppConfig, CustomPreset, PhotoRecord, TonePresetData } from '../types/editor';
import { SYSTEM_LANG_CODE } from './languages';

export const LS = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota / private browsing errors
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  },
};

export function loadAppConfig(): AppConfig {
  return Object.assign(
    { snow: true, fmt: 'jpeg' as const, q: 92, lang: SYSTEM_LANG_CODE },
    LS.get<Partial<AppConfig>>('kar.cfg', {}),
  );
}

export function saveAppConfig(cfg: AppConfig): void {
  LS.set('kar.cfg', cfg);
}

export function loadCustomPresets(): CustomPreset[] {
  return LS.get<CustomPreset[]>('kar.pre', []);
}

export function saveCustomPresets(presets: CustomPreset[]): void {
  LS.set('kar.pre', presets);
}

export function loadCopiedTone(): TonePresetData | null {
  return LS.get<TonePresetData | null>('kar.clip', null);
}

export function saveCopiedTone(tone: TonePresetData): void {
  LS.set('kar.clip', tone);
}

export function clearAppLocalData(): void {
  LS.remove('kar.pre');
  LS.remove('kar.clip');
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open('karisigi', 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains('p')) {
            req.result.createObjectStore('p', { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  return dbPromise;
}

async function runTx<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('p', mode);
      const req = fn(tx.objectStore('p'));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function getAllPhotos(): Promise<PhotoRecord[]> {
  const res = await runTx<PhotoRecord[]>('readonly', (s) => s.getAll());
  return Array.isArray(res) ? res : [];
}

export async function putPhoto(photo: PhotoRecord): Promise<void> {
  await runTx('readwrite', (s) => s.put(photo));
}

export async function deletePhoto(id: string): Promise<void> {
  await runTx('readwrite', (s) => s.delete(id));
}

export async function clearAllPhotos(): Promise<void> {
  await runTx('readwrite', (s) => s.clear());
}
