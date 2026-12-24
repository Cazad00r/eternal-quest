// Gerçek yüzey dokuları (Poly Haven, CC0; araclar/doku/paketle.py). On altı katman tek doku dizisinde durur:
// renk kendi ortalamasına bölünmüştür, oyun onu bölge ya da parça rengiyle boyar. Alfa yüksekliktir.
import * as T from '../vendor/three.module.min.js';
export const L = { cim: 0, orman: 1, toprak: 2, kaya: 3, kum: 4, kar: 5, kul: 6, arnavut: 7, yaprak: 8, ahsap: 9, kabuk: 10, siva: 11, tas: 12, kiremit: 13, saz: 14, kumas: 15 };
// Bir metreye düşen tekrar sayısı
export const SCALE = [0.42, 0.34, 0.36, 0.34, 0.3, 0.2, 0.32, 0.4, 0.42, 0.85, 0.8, 0.36, 0.42, 0.44, 0.6, 2.2];
export const tex = { value: null }, img = {};
export const GLSL = `uniform sampler2DArray uA;\nvec4 lay(float l, vec2 u){ vec4 t = texture(uA, vec3(u, l)); return vec4(t.rgb * t.rgb * 4.16, t.a); }\nvec4 layG(float l, vec2 u, vec2 gx, vec2 gy){ vec4 t = textureGrad(uA, vec3(u, l), gx, gy); return vec4(t.rgb * t.rgb * 4.16, t.a); }\n`;
const load = async (f) => { for (let i = 0; ; i++) try { const r = await fetch(f); if (!r.ok) throw new Error(f + ' ' + r.status); const u = URL.createObjectURL(await r.blob()), m = new Image(); m.src = u; await new Promise((ok, no) => { m.onload = ok; m.onerror = no; }); URL.revokeObjectURL(u); return m; } catch (e) { if (i > 1) throw e; await new Promise((q) => setTimeout(q, 600 * (i + 1))); } };
async function oku() {
  const [a, b] = await Promise.all(['doku/yuzey.webp', 'doku/yukseklik.webp'].map(load)), S = 512, D = new Uint8Array(S * S * 64), c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true });
  for (let i = 0; i < 16; i++) {
    const u = (i % 4) * S, v = (i >> 2) * S; x.drawImage(a, u, v, S, S, 0, 0, S, S); const p = x.getImageData(0, 0, S, S).data; x.drawImage(b, u / 2, v / 2, S / 2, S / 2, 0, 0, S, S); const h = x.getImageData(0, 0, S, S).data, o = i * S * S * 4;
    for (let k = 0; k < p.length; k += 4) { D[o + k] = p[k]; D[o + k + 1] = p[k + 1]; D[o + k + 2] = p[k + 2]; D[o + k + 3] = h[k]; }
    if (i === L.kabuk) { const q = (img.bark = document.createElement('canvas')); q.width = q.height = 256; const y = q.getContext('2d'), m = x.createImageData(S, S); for (let k = 0; k < p.length; k += 4) { const g = Math.min(255, (p[k] + p[k + 1] + p[k + 2]) / 3 * 1.62); m.data[k] = m.data[k + 1] = m.data[k + 2] = g; m.data[k + 3] = 255; } x.putImageData(m, 0, 0); y.drawImage(c, 0, 0, 256, 256); }
    if (i % 4 === 3) await new Promise((q) => setTimeout(q));
  }
  return D;
}
// Ekran kartına geçince ana bellekteki kopya bırakılır; kart belleği silinirse tazeleDoku dosyadan yeniden okur
const birak = (t) => { t.onUpdate = () => { if (window.__ac?.gpu) return; t.image.data = null; t.onUpdate = null; }; };
export async function loadTex() {
  const t = new T.DataArrayTexture(await oku(), 512, 512, 16); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; birak(t); tex.value = t;
}
export async function tazeleDoku() { const t = tex.value; if (!t) return; t.image.data = await oku(); birak(t); t.needsUpdate = true; }
