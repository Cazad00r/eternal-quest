// Bellek tasarrufu: ekran kartına geçen ağların ve dokuların ana bellekteki ikinci kopyası bırakılır.
// Kopya tarayıcının dosya deposuna (Blob) taşınır; kart belleği silinirse geriYukle() oradan okuyup yeniden verir.
// Sayfanın kendi belleği küçüldüğü için iPhone oyunu arka planda kapatmaya daha geç karar verir.
import * as T from '../vendor/three.module.min.js';
const L = new Map(), BOS = new Map(), bos = (C) => { let b = BOS.get(C); if (!b) BOS.set(C, b = new C(0)); return b; };
export const say = { bayt: 0, ag: 0 };

// Yalnız bir daha değişmeyecek veri bırakılır: her karede yazılan ağlar (iz, şerit, ot) yerinde kalır
function dizi(a) {
  if (!a?.array || !a.array.length || a.usage !== T.StaticDrawUsage || a.version > 1 || a.array.byteLength < 2048 || a.isInterleavedBufferAttribute || L.has(a)) return;
  const C = a.array.constructor; L.set(a, { b: new Blob([a.array]), C }); say.bayt += a.array.byteLength; a.array = bos(C);
}
const AC = window.__ac || {}, kapali = () => !!(AC.yalin || AC.gpu); // iPhone'da Blob kopyaları ağ sürecinin belleğini doldurur, orada kopya sayfada kalır. WebGPU'da simgeleri çizen ikinci bir motor aynı verileri kullanır
export function birak(g) {
  if (kapali() || !g || g.userData.tut || g.morphAttributes && Object.keys(g.morphAttributes).length) return; if (!g.boundingSphere) g.computeBoundingSphere();
  for (const k in g.attributes) dizi(g.attributes[k]); dizi(g.index); say.ag++; if (!g.userData.bz) { g.userData.bz = 1; g.addEventListener('dispose', () => { for (const k in g.attributes) L.delete(g.attributes[k]); if (g.index) L.delete(g.index); }); }
}
export function dokuBirak(t) { const d = t?.image?.data; if (kapali() || !d || L.has(t)) return; L.set(t, { b: new Blob([d]), C: d.constructor }); say.bayt += d.byteLength; t.image.data = null; }
// Sahnedeki ve havuzdaki her ağ. Çağrılmadan önce hepsi en az bir kez çizilmiş olmalı
export function topla(kok) { for (const o of kok) o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) birak(m.geometry); }); }
// Bırakılmış bir dizinin kopyası (yerine konmaz); hiç bırakılmadıysa kendisi
export const kopya = async (a) => { const q = L.get(a); return !a ? null : q ? new q.C(await q.b.arrayBuffer()) : a.array; };
export async function geriYukle() {
  await Promise.all([...L].map(async ([a, { b, C }]) => { const d = new C(await b.arrayBuffer()); if (a.isTexture) { a.image.data = d; a.needsUpdate = true; } else a.array = d; }));
}
