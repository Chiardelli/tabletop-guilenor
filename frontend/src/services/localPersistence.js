const DB_NAME = 'guilenor-vtt-db';
const STORE_NAME = 'sessions';
const DB_VERSION = 1;
const LS_PREFIX = 'guilenor-session:';

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponível'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function runStoreTx(mode, operation) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode);
    const req = operation(tx.objectStore(STORE_NAME));
    if (mode === 'readonly') {
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    } else {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    }
  });
}

export const localPersistence = {
  async load(sessionId) {
    try {
      return await runStoreTx('readonly', (store) => store.get(sessionId));
    } catch {
      try {
        const raw = localStorage.getItem(`${LS_PREFIX}${sessionId}`);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }
  },

  async save(sessionId, state) {
    try {
      await runStoreTx('readwrite', (store) => store.put(state, sessionId));
    } catch {
      try {
        localStorage.setItem(`${LS_PREFIX}${sessionId}`, JSON.stringify(state));
      } catch {
        // Ignora caso exceda quota do localStorage
      }
    }
  },

  async remove(sessionId) {
    try {
      await runStoreTx('readwrite', (store) => store.delete(sessionId));
    } catch {
      // fallback abaixo
    }
    try {
      localStorage.removeItem(`${LS_PREFIX}${sessionId}`);
    } catch {
      // ignora
    }
  }
};
