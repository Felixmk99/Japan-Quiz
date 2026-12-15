// Speichert den Spielstand im Browser (localStorage), damit man pausieren kann.
import { createState, sanitizeState } from './state.js';

export const STORAGE_KEY = 'japan-quiz/v1';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

function usableStorage(storage) {
  try {
    const probe = `${STORAGE_KEY}/probe`;
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    // z. B. privater Modus in alten Safari-Versionen: dann nur für diese Sitzung merken.
    return memoryStorage();
  }
}

/** key: Speicherplatz – der Testmodus nutzt einen eigenen, damit echte Spielstände unberührt bleiben. */
export function createStore(storage = globalThis.localStorage, key = STORAGE_KEY) {
  const target = storage ? usableStorage(storage) : memoryStorage();
  return {
    key,
    /** Der gespeicherte Text (oder null) – um Änderungen aus anderen Tabs zu erkennen. */
    read() {
      try {
        return target.getItem(key);
      } catch {
        return null;
      }
    },
    load(quiz) {
      try {
        const text = target.getItem(key);
        return text ? sanitizeState(JSON.parse(text), quiz) : createState(quiz);
      } catch {
        return createState(quiz);
      }
    },
    save(state) {
      try {
        target.setItem(key, JSON.stringify(state));
        return true;
      } catch {
        return false;
      }
    },
    clear() {
      target.removeItem(key);
    },
  };
}
