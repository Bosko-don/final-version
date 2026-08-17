import { Book, Category, Shelf } from '../types';

const DB_NAME = 'rlms_offline_db';
const DB_VERSION = 1;

const STORES = {
  BOOKS: 'books',
  CATEGORIES: 'categories',
  SHELVES: 'shelves',
  METADATA: 'metadata',
} as const;

/**
 * Initialize or upgrade the IndexedDB database for offline catalog caching.
 */
export function openOfflineDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this environment.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Books Object Store
      if (!db.objectStoreNames.contains(STORES.BOOKS)) {
        const bookStore = db.createObjectStore(STORES.BOOKS, { keyPath: 'id' });
        bookStore.createIndex('isbn', 'isbn', { unique: false });
        bookStore.createIndex('barcode', 'barcode', { unique: false });
        bookStore.createIndex('category', 'category', { unique: false });
        bookStore.createIndex('author', 'author', { unique: false });
        bookStore.createIndex('title', 'title', { unique: false });
      }

      // Categories Object Store
      if (!db.objectStoreNames.contains(STORES.CATEGORIES)) {
        db.createObjectStore(STORES.CATEGORIES, { keyPath: 'id' });
      }

      // Shelves Object Store
      if (!db.objectStoreNames.contains(STORES.SHELVES)) {
        db.createObjectStore(STORES.SHELVES, { keyPath: 'id' });
      }

      // Metadata Object Store (timestamps, counts)
      if (!db.objectStoreNames.contains(STORES.METADATA)) {
        db.createObjectStore(STORES.METADATA, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      console.error('[IndexedDB] Failed to open offline database:', request.error);
      reject(request.error);
    };
  });
}

/**
 * Cache entire book catalog, categories, and shelves to IndexedDB.
 */
export async function cacheCatalogToIndexedDB(
  books: Book[],
  categories?: Category[],
  shelves?: Shelf[]
): Promise<void> {
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(
      [STORES.BOOKS, STORES.CATEGORIES, STORES.SHELVES, STORES.METADATA],
      'readwrite'
    );

    const bookStore = tx.objectStore(STORES.BOOKS);
    const categoryStore = tx.objectStore(STORES.CATEGORIES);
    const shelfStore = tx.objectStore(STORES.SHELVES);
    const metaStore = tx.objectStore(STORES.METADATA);

    // Clear existing book records and write new snapshot
    bookStore.clear();
    books.forEach((book) => {
      if (book && book.id) {
        bookStore.put(book);
      }
    });

    // Update categories if provided
    if (categories && Array.isArray(categories)) {
      categoryStore.clear();
      categories.forEach((cat) => {
        if (cat && cat.id) {
          categoryStore.put(cat);
        }
      });
    }

    // Update shelves if provided
    if (shelves && Array.isArray(shelves)) {
      shelfStore.clear();
      shelves.forEach((shelf) => {
        if (shelf && shelf.id) {
          shelfStore.put(shelf);
        }
      });
    }

    // Store sync metadata
    const nowIso = new Date().toISOString();
    metaStore.put({
      key: 'catalog_sync_info',
      lastSync: nowIso,
      booksCount: books.length,
      categoriesCount: categories?.length || 0,
      shelvesCount: shelves?.length || 0,
    });

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => {
        console.log(`[IndexedDB] Cached ${books.length} catalog books for offline viewing.`);
        resolve();
      };
      tx.onerror = () => {
        console.warn('[IndexedDB] Transaction error while caching catalog:', tx.error);
        reject(tx.error);
      };
    });
  } catch (err) {
    console.warn('[IndexedDB] Failed to cache catalog to IndexedDB:', err);
  }
}

/**
 * Retrieve cached books from IndexedDB.
 */
export async function getCachedBooksFromIndexedDB(): Promise<Book[]> {
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(STORES.BOOKS, 'readonly');
    const store = tx.objectStore(STORES.BOOKS);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        resolve((request.result as Book[]) || []);
      };
      request.onerror = () => {
        console.error('[IndexedDB] Error fetching cached books:', request.error);
        reject(request.error);
      };
    });
  } catch (err) {
    console.warn('[IndexedDB] Error reading offline books from IndexedDB:', err);
    return [];
  }
}

/**
 * Retrieve cached categories from IndexedDB.
 */
export async function getCachedCategoriesFromIndexedDB(): Promise<Category[]> {
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(STORES.CATEGORIES, 'readonly');
    const store = tx.objectStore(STORES.CATEGORIES);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        resolve((request.result as Category[]) || []);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (err) {
    console.warn('[IndexedDB] Error reading cached categories:', err);
    return [];
  }
}

/**
 * Retrieve cached shelves from IndexedDB.
 */
export async function getCachedShelvesFromIndexedDB(): Promise<Shelf[]> {
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(STORES.SHELVES, 'readonly');
    const store = tx.objectStore(STORES.SHELVES);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        resolve((request.result as Shelf[]) || []);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (err) {
    console.warn('[IndexedDB] Error reading cached shelves:', err);
    return [];
  }
}

/**
 * Retrieve catalog sync metadata (last cached timestamp, count).
 */
export async function getOfflineCatalogMetadata(): Promise<{
  lastSync: string | null;
  booksCount: number;
} | null> {
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(STORES.METADATA, 'readonly');
    const store = tx.objectStore(STORES.METADATA);
    const request = store.get('catalog_sync_info');

    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        if (request.result) {
          resolve({
            lastSync: request.result.lastSync || null,
            booksCount: request.result.booksCount || 0,
          });
        } else {
          resolve(null);
        }
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  } catch (err) {
    return null;
  }
}
