/**
 * Projects live in the browser: the small fields in localStorage, the audio in IndexedDB
 * (a recording does not fit in localStorage). Everything survives a reload.
 */
const KEY = 'fream-projects';

function db() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('fream', 1);
    req.onupgradeneeded = () => { req.result.createObjectStore('audio'); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function putAudio(id, blob) {
  const conn = await db();
  return new Promise((resolve, reject) => {
    const tx = conn.transaction('audio', 'readwrite');
    tx.objectStore('audio').put(blob, id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAudio(id) {
  const conn = await db();
  return new Promise((resolve) => {
    const tx = conn.transaction('audio', 'readonly');
    const r = tx.objectStore('audio').get(id);
    r.onsuccess = () => resolve(r.result || null);
    r.onerror = () => resolve(null);
  });
}

export async function dropAudio(id) {
  const conn = await db();
  return new Promise((resolve) => {
    const tx = conn.transaction('audio', 'readwrite');
    tx.objectStore('audio').delete(id);
    tx.oncomplete = () => resolve(true);
  });
}

export function listProjects() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

function writeAll(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

export function saveProject(p) {
  const list = listProjects();
  const id = p.id || 'p' + Date.now().toString(36);
  const rec = { ...p, id, updatedAt: new Date().toISOString() };
  const i = list.findIndex(x => x.id === id);
  if (i >= 0) list[i] = rec; else list.unshift(rec);
  writeAll(list.slice(0, 50));
  return rec;
}

export function deleteProject(id) {
  writeAll(listProjects().filter(x => x.id !== id));
  dropAudio(id).catch(() => {});
}

export function getProject(id) { return listProjects().find(x => x.id === id) || null; }
