// Yontulmuş modellerin cihazdaki saklama alanı (IndexedDB). İlk açılışta hesaplanır, sonrakilerde okunur.
// Saklama alanı yoksa ya da silinmişse oyun modelleri baştan hesaplar; ilerleme kaydı burada durmaz.
const VER = 3; // geo.js içindeki yontma yöntemi değişirse artırılır
const DB = 'eternal-quest-model'; let old = new Map(), used = new Map(), miss = 0, live = true;

// 53 bitlik metin özeti
const hash = (s) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return `${(b >>> 0).toString(36)}${(a >>> 0).toString(36)}${s.length}`; };

export function memo(key, make, blank) {
  if (!live) return make(); const h = hash(key), q = old.get(h);
  if (q) { used.set(h, q); const b = blank(); b.p = Array.from(q.p); b.n = Array.from(q.n, (v) => v / 32767); b.c = Array.from(q.c, (v) => v / 32000); b.k = Array.from(q.k); b.i = Array.from(q.i); if (q.w) b.w = Array.from(q.w, (v) => v / 255); return b; }
  const b = make(); miss++; used.set(h, { w: b.w && Uint8Array.from({ length: b.p.length }, (_, i) => Math.round((b.w[i] || 0) * 255)), p: Float32Array.from(b.p), n: Int16Array.from(b.n, (v) => Math.round(v * 32767)), c: Uint16Array.from(b.c, (v) => Math.round(v * 32000)), k: Uint8Array.from(b.k), i: b.p.length / 3 > 65535 ? Uint32Array.from(b.i) : Uint16Array.from(b.i) }); return b;
}
const openDB = () => new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error); });
const tx = async (mode, fn) => { const db = await openDB(); try { return await new Promise((ok, no) => { const t = db.transaction('m', mode), r = fn(t.objectStore('m')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } };

export async function loadModels() {
  try { const d = await Promise.race([tx('readonly', (s) => s.get('all')), new Promise((r) => setTimeout(r, 2500))]); if (d?.v === VER) old = d.m; } catch {}
}
// Küçük ek kayıtlar (WebGPU çizim tarifleri): yoksa ya da okunamazsa oyun onlarsız sürer
export const ekOku = (k) => Promise.race([tx('readonly', (s) => s.get(k)), new Promise((r) => setTimeout(r, 2500))]).catch(() => null), ekYaz = (k, v) => tx('readwrite', (s) => s.put(v, k)).catch(() => {});
// Açılıştan sonra çağrılır: yeni hesaplanan varsa saklar, belleği boşaltır
export async function keepModels() {
  live = false; const m = used, n = miss; old = new Map(); used = new Map(); if (!n) return;
  try { await tx('readwrite', (s) => s.put({ v: VER, m }, 'all')); } catch {}
}
