'use strict';
/* Kleine In-Memory-IndexedDB für Tests (jsdom hat keine). Nur das, was die App nutzt: open, transaction, objectStore.get/put/delete.
   store = Map {schlüssel: json-text} – wiederverwendbar, um einen „Neustart“ mit denselben Daten zu simulieren.
   fail = true → open() schlägt fehl. Werte werden wie in echt kopiert (hier per JSON), Antworten kommen asynchron. */
function fakeIdb(store = new Map(), { fail = false } = {}) {
  const later = fn => setTimeout(fn, 0);
  const req = run => { const r = {}; later(() => { try { r.result = run(); r.onsuccess && r.onsuccess({ target: r }); } catch (e) { r.error = e; r.onerror && r.onerror({ target: r }); } }); return r; };
  const db = {
    objectStoreNames: { contains: () => true }, createObjectStore() {},
    transaction() {
      const tx = {}; let pending = 0, done = false;
      const fin = () => { if (!done && pending === 0) { done = true; later(() => tx.oncomplete && tx.oncomplete({})); } };
      const write = run => { pending++; const r = req(run); later(() => later(() => { pending--; fin(); })); return r; };
      tx.objectStore = () => ({
        get: k => req(() => store.has(k) ? JSON.parse(store.get(k)) : undefined),
        put: (v, k) => write(() => { store.set(k, JSON.stringify(v)); return k; }),
        delete: k => write(() => { store.delete(k); }),
      });
      return tx;
    },
  };
  return {
    store,
    open() {
      const r = {};
      later(() => {
        if (fail) { r.error = new Error('fake: open fehlgeschlagen'); r.onerror && r.onerror({ target: r }); return; }
        r.result = db; r.onupgradeneeded && r.onupgradeneeded({});
        later(() => r.onsuccess && r.onsuccess({ target: r }));
      });
      return r;
    },
  };
}
module.exports = { fakeIdb };
