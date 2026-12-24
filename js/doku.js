// Gerçek yüzey dokuları (Poly Haven, CC0; araclar/doku/paketle.py). On altı katman tek doku dizisinde durur:
// renk kendi ortalamasına bölünmüştür, oyun onu bölge ya da parça rengiyle boyar. Alfa yüksekliktir.
import * as T from '../vendor/three.module.min.js';
export const L = { cim: 0, orman: 1, toprak: 2, kaya: 3, kum: 4, kar: 5, kul: 6, arnavut: 7, yaprak: 8, ahsap: 9, kabuk: 10, siva: 11, tas: 12, kiremit: 13, saz: 14, kumas: 15 };
// Bir metreye düşen tekrar sayısı
export const SCALE = [0.42, 0.34, 0.36, 0.34, 0.3, 0.2, 0.32, 0.4, 0.42, 0.85, 0.8, 0.36, 0.42, 0.44, 0.6, 2.2];
export const tex = { value: null }, img = {};
// Kabartma: yükseklikten çıkarılan yüzey eğimi, iki kanal. kab: 0 kapalı, 1 kabartma, 2 parlaklık da, 3 taş döşemede derinlik de
export const nor = { value: null }, kab = { value: 1 }, KAB = [7, 9, 7, 13, 5, 4, 6, 17, 9, 9, 12, 6, 13, 15, 10, 3];
export const GLSL = `uniform sampler2DArray uA,uB;uniform float uKb;\nvec2 rel(float l, vec2 u){ return texture(uB, vec3(u, l)).rg * 2. - 1.; }\nvec2 relG(float l, vec2 u, vec2 gx, vec2 gy){ return textureGrad(uB, vec3(u, l), gx, gy).rg * 2. - 1.; }\nvec4 lay(float l, vec2 u){ vec4 t = texture(uA, vec3(u, l)); return vec4(t.rgb * t.rgb * 4.16, t.a); }\nvec4 layG(float l, vec2 u, vec2 gx, vec2 gy){ vec4 t = textureGrad(uA, vec3(u, l), gx, gy); return vec4(t.rgb * t.rgb * 4.16, t.a); }\n`;
const load = async (f) => { for (let i = 0; ; i++) try { const r = await fetch(f); if (!r.ok) throw new Error(f + ' ' + r.status); const u = URL.createObjectURL(await r.blob()), m = new Image(); m.src = u; await new Promise((ok, no) => { m.onload = ok; m.onerror = no; }); URL.revokeObjectURL(u); return m; } catch (e) { if (i > 1) throw e; await new Promise((q) => setTimeout(q, 600 * (i + 1))); } };
async function oku() {
  const [a, b] = await Promise.all(['doku/yuzey.webp', 'doku/yukseklik.webp'].map(load)), S = 512, D = new Uint8Array(S * S * 64), E = new Uint8Array(S * S * 32), F = new Float32Array(S * S), c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true });
  for (let i = 0; i < 16; i++) {
    const u = (i % 4) * S, v = (i >> 2) * S; x.drawImage(a, u, v, S, S, 0, 0, S, S); const p = x.getImageData(0, 0, S, S).data; x.drawImage(b, u / 2, v / 2, S / 2, S / 2, 0, 0, S, S); const h = x.getImageData(0, 0, S, S).data, o = i * S * S * 4;
    for (let k = 0; k < p.length; k += 4) { D[o + k] = p[k]; D[o + k + 1] = p[k + 1]; D[o + k + 2] = p[k + 2]; D[o + k + 3] = h[k]; }
    // Kaba biçim yükseklikten, ince pürüz rengin açıklığından gelir
    const e = o / 2, m9 = S - 1, kk = KAB[i]; for (let k = 0; k < F.length; k++) F[k] = h[k * 4] / 255 + (p[k * 4] + p[k * 4 + 1] + p[k * 4 + 2]) / 765 * 0.42;
    // Döşeme kenarları birbirine yedirilir: tekrar yerinde ışık çizgisi kalmaz
    const dogal = ![7, 9, 12, 13].includes(i), J = 28; for (const [s, w] of [[S, 1], [1, S]]) for (let y = 0; y < S; y++) { const r = y * s; if (dogal) { let mf = 0; for (let j = 0; j < J; j++) mf += F[r + j * w] + F[r + (m9 - j) * w] - F[r + (S / 2 + j) * w] - F[r + (S / 2 - 1 - j) * w]; mf /= J * 2; for (let j = 0; j < J; j++) { const t = 1 - (j + 0.5) / J, z = t * t * (3 - 2 * t), H = S / 2, A = r + j * w, B = r + (m9 - j) * w; F[A] += (F[r + (H + j) * w] + mf - F[A]) * z; F[B] += (F[r + (H - 1 - j) * w] + mf - F[B]) * z; } continue; } const d = (F[r + m9 * w] - F[r]) / 2; for (let j = 0; j < 14; j++) { const t = d * (1 - (j + 0.5) / 14); F[r + j * w] += t; F[r + (m9 - j) * w] -= t; } }
    for (let y = 0, k = 0; y < S; y++) { const y0 = ((y - 1) & m9) * S, y1 = ((y + 1) & m9) * S, yy = y * S; for (let q = 0; q < S; q++, k++) { const x0 = (q - 1) & m9, x1 = (q + 1) & m9, a = ((F[yy + x0] - F[yy + x1]) * 2 + F[y0 + x0] - F[y0 + x1] + F[y1 + x0] - F[y1 + x1]) * kk * 0.25, b2 = ((F[y0 + q] - F[y1 + q]) * 2 + F[y0 + x0] - F[y1 + x0] + F[y0 + x1] - F[y1 + x1]) * kk * 0.25, l = 127.5 / Math.sqrt(1 + a * a + b2 * b2); E[e + k * 2] = 127.5 + a * l; E[e + k * 2 + 1] = 127.5 + b2 * l; } }
    if (i === L.kabuk) { const q = (img.bark = document.createElement('canvas')); q.width = q.height = 256; const y = q.getContext('2d'), m = x.createImageData(S, S); for (let k = 0; k < p.length; k += 4) { const g = Math.min(255, (p[k] + p[k + 1] + p[k + 2]) / 3 * 1.62); m.data[k] = m.data[k + 1] = m.data[k + 2] = g; m.data[k + 3] = 255; } x.putImageData(m, 0, 0); y.drawImage(c, 0, 0, 256, 256); }
    if (i % 2 === 1) await new Promise((q) => setTimeout(q));
  }
  return [D, E];
}
// Ekran kartına geçince ana bellekteki kopya bırakılır; kart belleği silinirse tazeleDoku dosyadan yeniden okur
const birak = (t) => { t.onUpdate = () => { if (window.__ac?.gpu) return; t.image.data = null; t.onUpdate = null; }; };
export async function loadTex() {
  const [D, E] = await oku(), n = new T.DataArrayTexture(E, 512, 512, 16); n.format = T.RGFormat; n.type = T.UnsignedByteType; n.wrapS = n.wrapT = T.RepeatWrapping; n.magFilter = T.LinearFilter; n.minFilter = T.LinearMipmapLinearFilter; n.generateMipmaps = true; n.anisotropy = 2; n.needsUpdate = true; birak(n); nor.value = n;
  const t = new T.DataArrayTexture(D, 512, 512, 16); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; birak(t); tex.value = t;
}
export async function tazeleDoku() { const t = tex.value; if (!t) return; const n = nor.value; [t.image.data, n.image.data] = await oku(); birak(t); birak(n); t.needsUpdate = n.needsUpdate = true; }
