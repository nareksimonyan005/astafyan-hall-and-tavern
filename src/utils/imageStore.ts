import { type ImageAssetKey } from '../config/ImageManifest';

const DB_NAME = 'astafyan-hall-local-media';
const DB_VERSION = 1;
const STORE_NAME = 'images';

interface StoredImageRecord {
  key: ImageAssetKey;
  filename: string;
  mimeType: string;
  blob: Blob;
  updatedAt: number;
}

function openMediaDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveLocalImage(
  key: ImageAssetKey,
  file: File,
): Promise<void> {
  const db = await openMediaDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const record: StoredImageRecord = {
      key,
      filename: file.name,
      mimeType: file.type,
      blob: file,
      updatedAt: Date.now(),
    };

    const request = store.put(record);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to save image'));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Transaction failed'));
    };
  });
}

export async function loadAllLocalImages(): Promise<
  Partial<Record<ImageAssetKey, { blob: Blob; filename: string }>>
> {
  try {
    const db = await openMediaDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const result: Partial<
          Record<ImageAssetKey, { blob: Blob; filename: string }>
        > = {};
        const records = (request.result ?? []) as StoredImageRecord[];
        for (const rec of records) {
          result[rec.key] = { blob: rec.blob, filename: rec.filename };
        }
        db.close();
        resolve(result);
      };

      request.onerror = () => {
        db.close();
        reject(request.error ?? new Error('Failed to read local images'));
      };
    });
  } catch {
    return {};
  }
}

export async function clearAllLocalImages(): Promise<void> {
  try {
    const db = await openMediaDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.clear();
      request.onerror = () =>
        reject(request.error ?? new Error('Failed to clear local images'));
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error ?? new Error('Transaction failed'));
      };
    });
  } catch {
    // Ignore when IndexedDB is blocked or unavailable
  }
}
