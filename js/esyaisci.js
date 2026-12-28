// Eşya modelini ayrı çekirdekte yontar: yere ilk kez düşen bir zırh takılmadan görünsün. Bu dosya hem oyunun hem o çekirdeğin dosyasıdır.
import * as T from '../vendor/three.module.min.js';
import { itemBuf } from './gear.js';
import { gloveBuf, neckBuf } from './outfit.js';
import { ITEMS } from './data.js';

export const esyaBuf = (id) => { const s = ITEMS[id].slot; return s === 'glove' ? gloveBuf(id) : s === 'neck' ? neckBuf(id) : itemBuf(id, s); };
// [ağ, duruş, ölçek]
export function yont(id) { const [b, p] = esyaBuf(id), g = (b.sk = true, b.geo()); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3()), s = g.boundingBox.getSize(new T.Vector3()).length(); g.translate(-c.x, -c.y, -c.z); g.computeBoundingSphere(); return [g, p, 1 / s]; }

if (typeof document === 'undefined') onmessage = ({ data: id }) => {
  try { const [g, p, s] = yont(id), A = {}, L = new Set([g.index.array.buffer]); for (const k in g.attributes) { const a = g.attributes[k]; A[k] = [a.array, a.itemSize, a.normalized]; L.add(a.array.buffer); } postMessage([id, A, g.index.array, p, s, g.boundingSphere.center.toArray(), g.boundingSphere.radius], [...L]); } catch (e) { postMessage([id, null, String(e)]); }
};

// Oyun tarafı: iş bitince hazir(id, [ağ, duruş, ölçek]) çağrılır. İşçi yirmi saniye boş kalınca kapanır; kurulamazsa hesap burada, boş bir anda yapılır
let is = null, tm = 0; const bek = new Map();
const bitir = (id, r) => { const L = bek.get(id); bek.delete(id); for (const f of L || []) f(r); };
const burada = (id) => (window.requestIdleCallback || ((f) => setTimeout(f, 60)))(() => { if (bek.has(id)) bitir(id, yont(id)); });
const kapat = () => { clearTimeout(tm); tm = setTimeout(() => { if (bek.size) return kapat(); is?.terminate?.(); is = null; }, 20000); };
export function sonra(id, hazir) {
  if (bek.has(id)) return void bek.get(id).push(hazir); bek.set(id, [hazir]); if (is === null) try {
    is = new Worker(new URL('./esyaisci.js', import.meta.url), { type: 'module' }); is.onerror = (e) => { e.preventDefault?.(); is = false; for (const k of bek.keys()) burada(k); };
    is.onmessage = ({ data: [id, A, i, p, s, c, r] }) => { kapat(); if (!A) return burada(id); const g = new T.BufferGeometry(); for (const k in A) g.setAttribute(k, new T.BufferAttribute(...A[k])); g.setIndex(new T.BufferAttribute(i, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(...c), r); g.computeBoundingBox(); bitir(id, [g, p, s]); };
  } catch { is = false; }
  if (is) { is.postMessage(id); kapat(); } else burada(id);
}
