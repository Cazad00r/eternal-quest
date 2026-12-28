// Ağaçlar, çalılar, kayalar, çimen: yaprak dokusu atlası ve örneklenen geometriler.
import { V } from './yer.js';
import * as T from '../vendor/three.module.min.js';
import { Buf } from './geo.js';
import { uni, fadeShader, KARG } from './models.js';
import { img } from './doku.js';
import { CLOUD, noPoint, KOSE_ISIK, KOSE_NOKTA } from './look.js';

let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + rnd() * (b - a);
const { sin, cos, PI, hypot } = Math;

// 2x2 atlas: yaprak kümesi | iğne yaprak dalı / kabuk (dolu) | eğrelti
function atlas() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.scale(2, 2); seed = 5;
  const leaf = (px, py, a, l, w, v) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(w, l * 0.4, 0, l); x.quadraticCurveTo(-w, l * 0.4, 0, 0); x.fill(); x.strokeStyle = `rgba(255,255,255,.25)`; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 2); x.lineTo(0, l * 0.85); x.stroke(); x.restore(); };
  // Yaprak kümesi: içten dışa uzanan ince dallar, arkada koyu önde açık katmanlar. Her yaprağın bir yarısı ışık alır
  const yap = (px, py, a, l, w, v) => { x.save(); x.translate(px, py); x.rotate(a); for (const s of [-1, 1]) { const q = v * (s > 0 ? 1.12 : 0.86) | 0; x.fillStyle = `rgb(${q},${q},${q})`; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(w * s * 1.1, l * 0.22, w * s * 0.9, l * 0.7, 0, l); x.closePath(); x.fill(); } x.restore(); };
  const dallar = Array.from({ length: 15 }, (_, i) => [i * 2.39996 + rr(-0.25, 0.25), rr(70, 112)]); x.strokeStyle = '#4a4540'; for (const [a, r] of dallar) { x.lineWidth = 1.6; x.beginPath(); x.moveTo(128, 128); x.quadraticCurveTo(128 + cos(a + 0.2) * r * 0.5, 128 + sin(a + 0.2) * r * 0.5, 128 + cos(a) * r, 128 + sin(a) * r); x.stroke(); }
  for (let k = 0; k < 3; k++) for (const [a, r] of dallar) for (let i = 0; i < 15 - k * 2; i++) { const t = (i + rnd()) / (15 - k * 2), d = r * (0.12 + 0.9 * t), y = rr(-1, 1) * (4 + 13 * sin(t * 2.6)), px = 128 + cos(a) * d - sin(a) * y, py = 128 + sin(a) * d + cos(a) * y; yap(px, py, a - PI / 2 + rr(-1, 1) + y * 0.03, rr(11, 17), rr(3.4, 5.2), 104 + k * 46 + t * 26 + rr(-14, 14)); }
  x.strokeStyle = '#777'; x.lineWidth = 5; x.beginPath(); x.moveTo(384, 8); x.lineTo(384, 236); x.stroke();
  // Çam dalı: orta sap, yan sürgünler ve üzerlerinde ince iğneler
  const igne = (px, py, a, l, v) => { x.strokeStyle = `rgb(${v},${v},${v})`; x.lineWidth = rr(1.7, 2.6); x.beginPath(); x.moveTo(px, py); x.lineTo(px + sin(a) * l, py + cos(a) * l); x.stroke(); };
  const surgun = (px, py, a, l, k) => { for (let d = 0; d < l; d += 2.6) { const X = px + sin(a) * d, Y = py + cos(a) * d, q = k * (1 - 0.45 * d / l); for (const s of [-1, 1]) igne(X, Y, a + s * rr(0.55, 1.05), q * rr(0.8, 1.15), 95 + d / l * 70 + rnd() * 75 | 0); } x.strokeStyle = '#6b655c'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + sin(a) * l * 0.9, py + cos(a) * l * 0.9); x.stroke(); };
  for (let i = 0; i < 12; i++) { const y = 10 + i * 17, l = 112 * (1 - i / 14.5) + 8; for (const s of [-1, 1]) surgun(384, y + s * 3, s * rr(0.95, 1.2), l * rr(0.86, 1), 17); } surgun(384, 8, 0, 226, 20);
  x.fillStyle = '#d8d8d8'; x.fillRect(0, 256, 256, 256); for (let i = 0; i < 90; i++) { const v = 150 + rnd() * 105 | 0; x.strokeStyle = `rgba(${v},${v},${v},.6)`; x.lineWidth = rr(2, 7); const px = rnd() * 256; x.beginPath(); x.moveTo(px, 256); x.bezierCurveTo(px + rr(-14, 14), 340, px + rr(-14, 14), 430, px, 512); x.stroke(); }
  x.clearRect(256, 256, 256, 256); for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; x.save(); x.translate(384, 506); x.rotate(a); for (let j = 0; j < 20; j++) for (const s of [-1, 1]) { x.save(); x.translate(0, -30 - j * 9.5); x.rotate(s * 1.15); const v = 140 + j * 5; x.fillStyle = `rgb(${v},${v},${v})`; const l = 34 * sin((j + 3) / 23 * PI); x.beginPath(); x.ellipse(0, -l / 2, 5, l / 2, 0, 0, 7); x.fill(); x.restore(); } x.restore(); }
  // Saydam piksellerin rengini doldur (kenarda koyu hale olmasın)
  const d = x.getImageData(0, 0, 1024, 1024); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] < 8) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 190; d.data[i + 3] = 1; } x.putImageData(d, 0, 0);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const tex = atlas();
// Gövde kabuğu: gerçek doku yüklenince çizimin yerini alır
export function barkIn() { if (!img.bark) return; tex.image.getContext('2d').drawImage(img.bark, 0, 256, 256, 256); tex.needsUpdate = true; }

// Güzde yaprak döken ağaçlar sararır ve kızarır; çam, yeşilindeki mavi payından tanınıp yeşil kalır
const MEVSIM = `if (uMv.z + uMv.w > .02) { float gy = smoothstep(.0, .03, diffuseColor.g - diffuseColor.r * .92) * smoothstep(.225, .175, diffuseColor.b / max(.001, diffuseColor.g)); if (gy > 0.) { float l = dot(diffuseColor.rgb, vec3(.3, .6, .1)); diffuseColor.rgb = mix(diffuseColor.rgb, l * (vGz < .34 ? vec3(2.1, 1.12, .16) : vGz < .68 ? vec3(2.2, .72, .13) : vec3(1.7, 1.28, .3)), gy * uMv.z * .9); diffuseColor.rgb = mix(diffuseColor.rgb, l * vec3(1.05, 1.32, .5), gy * uMv.w * .5); } }\n`;
export const leafMat = new T.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: 0.42, side: T.DoubleSide, shadowSide: T.DoubleSide });
leafMat.onBeforeCompile = (s) => {
  s.uniforms.uT = uni.t; s.uniforms.uMv = uni.mv; s.uniforms.uGun = uni.gun; fadeShader(s);
  s.vertexShader = 'uniform float uT;varying vec4 vKs;varying float vGz;\n' + KARG + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vKs = vec4(0.); vGz = 0.;
    #ifdef USE_INSTANCING
    vKs = vec4(position, max(1. - smoothstep(42., 58., distance(instanceMatrix[3].xz, vec2(${V ? '900., 900.' : '-108., -178.'}))), karAt(instanceMatrix[3].xz)));
    vGz = fract(instanceMatrix[3].x * .137 + instanceMatrix[3].z * .211);
    { float ph = instanceMatrix[3].x * .35 + instanceMatrix[3].z * .27, h = max(0., position.y); transformed.x += (sin(uT * 1.3 + ph) * .018 + sin(uT * 3.1 + ph * 3. + position.z * 2.) * .008) * h; transformed.z += cos(uT * 1.1 + ph) * .012 * h;
    // Fırtınada ağaç rüzgârın yönüne yatar, dalları titrer
    if (uMv.y > .01) { float g = uMv.y * (.6 + .4 * sin(uT * .9 + ph * .5)); transformed.x += g * h * (.035 + h * .017) + uMv.y * sin(uT * 7.3 + ph * 3. + position.y * 2.1) * .016 * h; transformed.z += uMv.y * sin(uT * 5.9 + ph * 2. + position.x * 2.3) * .012 * h; transformed.y -= g * h * h * .006; } }
    #endif`);
  // Uzaktaki yapraklar küçülen dokuda seyrelmesin: saydamlık doku basamağına göre geri kazanılır
  s.fragmentShader = '#define SHADOW_FAST\nuniform vec4 uMv;uniform vec3 uGun;varying vec4 vKs;varying float vGz;\n' + noPoint(s.fragmentShader).replace('#include <alphatest_fragment>', '{ vec2 du = dFdx(vMapUv) * 1024., dv = dFdy(vMapUv) * 1024.; diffuseColor.a *= 1.12 + clamp(.5 * log2(max(dot(du, du), dot(dv, dv))), 0., 5.) * .17; }\n#include <alphatest_fragment>').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + MEVSIM + '{ float ut = dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz) * .5 + .5; diffuseColor.rgb *= mix(vec3(.5, .64, .76), vec3(1.18, 1.12, .88), smoothstep(.1, .95, ut)) * mix(vec3(.88, 1., .9), vec3(1.14, 1.03, .82), vGz); }\n' + `if (vKs.w > .01) { float ny = dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz), tl = sampledDiffuseColor.g, sn = vKs.w * smoothstep(.12, .86, ny * .9 + sin(vKs.x * 3.1 + vKs.y * 2.3) * sin(vKs.z * 2.9 - vKs.y * 1.7) * .16 + (tl - .3) * .35); diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(.13, .20, .26) * (.35 + tl * 1.2), vKs.w * .45), mix(vec3(.34, .45, .68), vec3(.70, .72, .74), smoothstep(.35, .95, ny)) * (.62 + tl * .7) * mix(.72, 1., smoothstep(.42, .8, sampledDiffuseColor.a)), sn * .94); }`).replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
    .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * (vec3(1.,.95,.5) * pow(max(0., dot(normalize(vViewPosition), -normal) * .5 + .5), 2.) * .2 + vec3(.075, .09, .12)) * uGun;\n#if NUM_DIR_LIGHTS > 0\n{ vec3 Lg = directionalLights[0].direction; float ar = pow(max(0., dot(normalize(vViewPosition), -Lg) * .5 + .62), 3.) * (.35 + .65 * max(0., dot(normal, Lg) + .35)); outgoingLight += directionalLights[0].color * diffuseColor.rgb * mix(vec3(.9, 1.1, .3), vec3(.7, .75, .9), vKs.w) * ar * .16; }\n#endif\n#include <opaque_fragment>');
};
leafMat.customProgramCacheKey = () => 'leaf';

class Flora {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; }
  v(p, n, c, u) { this.p.push(...p); this.n.push(...n); this.c.push(c.r, c.g, c.b); this.u.push(...u); return this.p.length / 3 - 1; }
  // Tek saz yaprağı: tabandan uca incelen, d yönüne e kadar eğilen şerit
  yaprak(o, h, w, d, e, a, b) { const S = [], c = new T.Color(), n = [d[0] * 0.5, 0.75, d[1] * 0.5]; for (let k = 0; k <= 3; k++) { const t = k / 3, q = e * t * t, r = w * (1 - t * 0.92), x = o[0] + d[0] * q, z = o[2] + d[1] * q, y = h * t; c.lerpColors(a, b, t); S.push([this.v([x - d[1] * r, y, z + d[0] * r], n, c, [0.2, 0.2 + t * 0.1]), this.v([x + d[1] * r, y, z - d[0] * r], n, c, [0.24, 0.2 + t * 0.1])]); } for (let k = 0; k < 3; k++) this.i.push(S[k][0], S[k][1], S[k + 1][0], S[k][1], S[k + 1][1], S[k + 1][0]); return this; }
  // Gövde: eğri boyunca daralan boru
  tube(pts, rad, col, seg = 7) {
    const c = new T.Color(col), rows = pts.map((q, k) => { const row = []; for (let j = 0; j <= seg; j++) { const a = j / seg * 2 * PI, n = [cos(a), 0.1, sin(a)], f = 1 + (k === 0 ? 0.35 * Math.abs(sin(a * 2.5)) : 0); const cc = c.clone().multiplyScalar(0.95 + 0.4 * k / pts.length + 0.12 * n[2]); row.push(this.v([q[0] + n[0] * rad[k] * f, q[1], q[2] + n[2] * rad[k] * f], n, cc, [0.02 + (j / seg) * 0.46, 0.02 + (k / (pts.length - 1)) * 0.46])); } return row; });
    for (let k = 0; k < rows.length - 1; k++) for (let j = 0; j < seg; j++) { const a = rows[k][j], b = rows[k][j + 1], d = rows[k + 1][j], e = rows[k + 1][j + 1]; this.i.push(a, d, b, b, d, e); } return this;
  }
  card(cx, cy, cz, w, h, dir, up, n, c0, c1, uv) { // dir: genişlik ekseni, up: yükseklik ekseni
    const P = (a, b) => [cx + dir[0] * a * w + up[0] * b * h, cy + dir[1] * a * w + up[1] * b * h, cz + dir[2] * a * w + up[2] * b * h], [U, V] = uv, e = 0.49, m = this.mk, N = m ? (p) => { const x = p[0] - m[0], y = (p[1] - m[1]) / m[3] + m[4] * 0.42, z = p[2] - m[2], l = hypot(x, y, z) || 1; return [x / l, y / l, z / l]; } : () => n; this.cs ??= this.i.length; // taçta her köşe kendi yönünü alır: yapraklar düz kâğıt gibi değil, yuvarlak bir kütle gibi ışıklanır
   
    const a = this.v(P(-0.5, -0.5), N(P(-0.5, -0.5)), c0, [U + 0.005, V + 0.005]), b = this.v(P(0.5, -0.5), N(P(0.5, -0.5)), c0, [U + e, V + 0.005]), c = this.v(P(0.5, 0.5), N(P(0.5, 0.5)), c1, [U + e, V + e]), d = this.v(P(-0.5, 0.5), N(P(-0.5, 0.5)), c1, [U + 0.005, V + e]); this.i.push(a, b, c, a, c, d); return this;
  }
  // Küre yüzeyine dağılmış yaprak kartları
  crown(x, y, z, r, n, lo, hi, sy = 0.8, size = 0.95) {
    const A = new T.Color(lo), B = new T.Color(hi); this.mk = [x, y, z, sy, r];
    for (let i = 0; i < n; i++) {
      const t = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + rnd() * 0.5, q = Math.sqrt(1 - t * t), N = [q * cos(a), t, q * sin(a)], k = r * rr(0.5, 0.95), s = r * size * rr(0.95, 1.3), sp = rnd() * 6.28;
      let T1 = Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [-N[2], 0, N[0]]; const l = hypot(...T1); T1 = T1.map((v) => v / l); const T2 = [N[1] * T1[2] - N[2] * T1[1], N[2] * T1[0] - N[0] * T1[2], N[0] * T1[1] - N[1] * T1[0]];
      const D = T1.map((v, j) => v * cos(sp) + T2[j] * sin(sp)), U = T1.map((v, j) => -v * sin(sp) + T2[j] * cos(sp) + N[j] * rr(-0.75, 0.75)), h = t * 0.5 + 0.5, c = A.clone().lerp(B, Math.min(1, h * 0.9 + rnd() * 0.25)), m = [N[0] * 0.8, N[1] * 0.8 + 0.35, N[2] * 0.8], ml = hypot(...m);
      this.card(x + N[0] * k, y + N[1] * k * sy, z + N[2] * k, s, s, D, U, m.map((v) => v / ml), c.clone().multiplyScalar(0.92 * (0.42 + 0.58 * h) * (0.55 + 0.45 * k / r)), c.multiplyScalar(1.16 * (0.5 + 0.5 * h) * (0.62 + 0.38 * k / r)), [0, 0.5]);
    }
    this.mk = null; return this;
  }
  // Dizinin sonuna gölge geçişi için seyreltilmiş bir kopya eklenir (gövde + her iki yapraktan biri)
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); const n = this.i.length, lite = this.i.slice(0, this.cs ?? n); for (let k = this.cs ?? n, c = 0; k < n; k += 6, c++) if (c % 5 < 3) lite.push(...this.i.slice(k, k + 6)); g.setIndex([...this.i, ...lite]); g.setDrawRange(0, n); g.userData = { full: n, lite: lite.length }; return g; }
}
export const leafCluster = (n, a, b) => { seed = 77; return new Flora().crown(0, 0, 0, 0.8, n, a, b).geo(); };

const oak = (lo, hi, bark, h = 1, big = 1) => {
  const f = new Flora(), b = rr(-0.25, 0.25); f.tube([[0, -0.3, 0], [0.03, 0.5, 0], [b * 0.6, 1.3 * h, 0.05], [b, 2.2 * h, 0]], [0.34 * big, 0.23 * big, 0.18 * big, 0.12 * big], bark, 8);
  for (const s of [1, -1]) f.tube([[b * 0.6, 1.35 * h, 0.05], [b + s * 0.45, 1.95 * h, s * 0.18], [b + s * 0.8, 2.4 * h, s * 0.3]], [0.11 * big, 0.08, 0.04], bark, 5);
  return f.crown(b, 3.1 * h, 0, 1.08 * big, 34, lo, hi, 0.78, 0.7).crown(b + 0.98 * big, 2.5 * h, 0.4, 0.8 * big, 22, lo, hi, 0.76, 0.74).crown(b - 1.0 * big, 2.62 * h, -0.15, 0.84 * big, 22, lo, hi, 0.76, 0.74).crown(b + 0.05, 2.3 * h, 1.0 * big, 0.74 * big, 19, lo, hi, 0.74, 0.76).crown(b - 0.1, 2.6 * h, -0.95 * big, 0.72 * big, 12, lo, hi, 0.76, 0.84).geo();
};
const pine = (lo, hi, H = 1) => {
  const f = new Flora(), A = new T.Color(lo), B = new T.Color(hi); f.tube([[0, -0.3, 0], [0.02, 1.2, 0], [0, 4.6 * H, 0]], [0.26, 0.17, 0.03], '#6f5a49', 7);
  // Her kat iki sıra daldan oluşur: altta uzun ve sarkık, üstte aralarını dolduran kısa dallar. Dipteki dallar koyudur
  for (let L = 0; L < 9; L++) { const y = 0.82 + L * 0.46 * H, r = 1.72 * (1 - L / 9.9) ** 0.92, n = 9 - (L >> 1); for (let q = 0; q < 2; q++) for (let i = 0; i < n; i++) { const a = (i + q * 0.5) / n * 2 * PI + L * 0.9 + rnd() * 0.34, R = r * (q ? 0.72 : 1) * rr(0.88, 1.1), dr = -0.5 + q * 0.2 + rnd() * 0.1, d = [cos(a), sin(a)], c = A.clone().lerp(B, L / 9 * 0.55 + rnd() * 0.3 + q * 0.12).multiplyScalar(0.62 + 0.42 * L / 9 + q * 0.1);
    f.card(d[0] * R * 0.5, y + q * 0.13 + dr * R * 0.4, d[1] * R * 0.5, R * 0.8, R * 1.12, [-d[1], rr(-0.12, 0.12), d[0]], [-d[0] * 0.9, 0.44 - q * 0.1, -d[1] * 0.9], [d[0] * 0.62, 0.72, d[1] * 0.62], c, c.clone().multiplyScalar(0.42), [0.5, 0.5]); } }
  return f.crown(0, 4.9 * H, 0, 0.22, 4, lo, hi).geo();
};
const dead = () => { const f = new Flora(); f.tube([[0, -0.3, 0], [0.1, 0.8, 0], [-0.1, 1.7, 0.1], [0.2, 2.7, 0]], [0.3, 0.2, 0.14, 0.05], '#8a7a6a', 7); for (const [a, y, l] of [[0.4, 1.4, 1], [2.6, 1.7, 0.9], [4.4, 1.1, 0.7], [5.4, 2, 0.6]]) f.tube([[0, y, 0], [cos(a) * l * 0.6, y + 0.45, sin(a) * l * 0.6], [cos(a) * l * 1.1, y + 1.1, sin(a) * l]], [0.1, 0.06, 0.015], '#8a7a6a', 5); return f.geo(); };
const bush = (lo, hi) => new Flora().crown(0, 0.42, 0, 0.55, 14, lo, hi, 0.75, 1.05).crown(0.5, 0.3, 0.2, 0.38, 8, lo, hi, 0.75, 1.05).crown(-0.42, 0.28, -0.1, 0.36, 8, lo, hi, 0.75, 1.05).geo();
const fern = () => { const f = new Flora(), a = new T.Color('#3f7a35'), b = new T.Color('#8cc257'); for (let i = 0; i < 5; i++) { const t = i * 1.257, d = [cos(t), sin(t)]; f.card(d[0] * 0.25, 0.27, d[1] * 0.25, 0.75, 0.75, [-d[1], 0, d[0]], [d[0] * 0.75, 0.66, d[1] * 0.75], [d[0] * 0.3, 0.9, d[1] * 0.3], a, b, [0.5, 0]); } return f.geo(); };
const stone = (list) => { const b = new Buf(); for (const [r, s, c, p, sc, d] of list) b.parts([['rock', [r, s, d ?? 2], c, p, [0, s, 0], sc]]); // üstte yosun
  for (let i = 0; i < b.p.length / 3; i++) { const u = b.n[i * 3 + 1] + Math.sin(b.p[i * 3] * 6) * 0.15; if (u > 0.72) { const k = Math.min(1, (u - 0.72) * 5); [0.16, 0.27, 0.08].forEach((v, j) => (b.c[i * 4 + j] += (v - b.c[i * 4 + j]) * k * 0.8)); } } return b.geo(); };
const mush = (c, s) => new Buf().parts([['cyl', [0.1, 0.16, 0.9, 10], '#efe0c4', [0, 0.45, 0], [0.05, 0, 0.06]], ['ball', [0.62, 18], c, [0.03, 0.88, 0], [0.06, 0, 0.08], [1, 0.52, 1]], ['cyl', [0.58, 0.3, 0.1, 16], '#f6d9bb', [0.03, 0.8, 0]], ...[[0.25, 1.13, 0.2, 0.1], [-0.28, 1.1, 0.12, 0.12], [0.05, 1.18, -0.25, 0.09], [0.42, 0.98, -0.12, 0.08]].map(([x, y, z, r]) => ['ball', [r, 9], '#fff4e0', [x, y, z], [0, 0, 0], [1, 0.4, 1], s])]).geo();

// Kızıl saz öbeği: boyu savaşçıyı aşar, uçları kahverengi başaklıdır
const sazlik = () => { const f = new Flora(), a = new T.Color('#5a2a1c'), b = new T.Color('#d87a48'); for (let i = 0; i < 17; i++) { const t = i * 2.4, r = 0.12 + (i % 6) * 0.19, x = cos(t) * r, z = sin(t) * r, h = 1.9 + (i * 7 % 5) * 0.28, w = 0.035, e = 0.16 + (i % 3) * 0.1, d = [cos(t), sin(t)]; f.yaprak([x, 0, z], h, w, d, e, a, b); if (i % 3 === 0) f.tube([[x + d[0] * e * 0.8, h * 0.9, z + d[1] * e * 0.8], [x + d[0] * e * 1.05, h * 1.04, z + d[1] * e * 1.05]], [0.042, 0.036], '#4a2414', 5); } return f.geo(); };
const camdiken = () => new Buf().parts([['gem', [0.42], '#a8e4ea', [0, 0.75, 0], [0.1, 0, 0.12], [0.5, 2.1, 0.5], 0.55], ['gem', [0.28], '#e6c4e0', [0.36, 0.42, 0.1], [0, 0, -0.5], [0.5, 1.9, 0.5], 0.5], ['gem', [0.26], '#7fc8d8', [-0.3, 0.4, 0.14], [0.2, 0, 0.5], [0.5, 1.9, 0.5], 0.5], ['gem', [0.2], '#dff8ff', [0.05, 0.3, 0.38], [0.6, 0, 0], [0.5, 1.7, 0.5], 0.6], ['rock', [0.4, 3, 3], '#b8bcae', [0, 0.02, 0], [0, 0, 0], [1.5, 0.45, 1.3]]]).geo();
export function floraGeos() {
  seed = 21; const ek = V ? { saz: [sazlik(), 1], camk: [camdiken(), 0] } : {};
  return {
    ...ek,
    oak: [oak('#2f6a2c', '#8fc44a', '#7a6450'), 1], oak2: [oak('#3b7030', '#a9cf55', '#6e5a48', 0.9, 1.2), 1], birch: [oak('#5f8f35', '#d4dd62', '#dcd8cc', 1.25, 0.72), 1], autumn: [oak('#a8591f', '#f2b844', '#6d5747', 0.95, 0.95), 1], blossom: [oak('#c76a94', '#ffd3e4', '#6a564c', 0.85, 0.9), 1],
    pine: [pine('#1f5240', '#5fa56a'), 1], pine2: [pine('#2a5f3a', '#7dbb62', 0.8), 1], dark: [oak('#1f4a44', '#4f9a72', '#4f4048', 1.15, 1.1), 1], dead: [dead(), 1],
    bush: [bush('#2f6a2c', '#86bd48'), 1], bushD: [bush('#23564a', '#5fa57a'), 1], fern: [fern(), 1],
    rock: [stone([[0.75, 1, '#99a1aa', [0, 0.25, 0], [1.2, 0.8, 1]], [0.4, 4, '#a9b0b6', [0.85, 0.12, 0.3], [1, 0.8, 1]], [0.28, 7, '#8f98a2', [-0.75, 0.08, 0.42], [1.1, 0.8, 1]]]), 0], rock2: [stone([[1.35, 2, '#939ca6', [0, 0.7, 0], [1, 1.25, 0.9], 3], [0.8, 5, '#a3aab1', [1.05, 0.3, 0.4], [1, 0.9, 1]], [0.55, 9, '#8b949e', [-1.05, 0.2, 0.3], [1, 0.8, 1]]]), 0],
    mush: [mush('#cf4436', 0), 0], mushB: [mush('#3f8fc8', 2), 0],
    log: [new Buf().parts([['cyl', [0.3, 0.33, 2.3, 14], '#7a583a', [0, 0.26, 0], [1.571, 0, 0]], ['cyl', [0.24, 0.24, 2.34, 14], '#d9b98a', [0, 0.26, 0], [1.571, 0, 0]], ['ball', [0.3, 12], '#6f9a48', [0, 0.45, 0.3], [0, 0, 0], [0.8, 0.35, 1.8]]]).geo(), 0], stump: [new Buf().parts([['cyl', [0.36, 0.48, 0.5, 14], '#7a583a', [0, 0.2, 0]], ['cyl', [0.31, 0.31, 0.52, 14], '#dcbd8e', [0, 0.21, 0]], ['tor', [0.18, 0.015, 16], '#b08a5c', [0, 0.47, 0], [1.571, 0, 0]]]).geo(), 0],
  };
}

// Oyuncunun çevresinde sonsuz dönen çimen halkası: tek çizim çağrısı, yükseklik dokudan okunur
export function grassField(maps, N, kind) {
  const g = new T.InstancedBufferGeometry(), p = [], u = [], idx = [], M = Math.ceil(N * 1.5), off = new Float32Array(M * 4);
  if (kind === 'grass') for (let b = 0; b < 10; b++) { const a = b * 2.4 + 0.3, h = b < 5 ? 0.31 + (b * 37 % 5) * 0.066 : 0.17 + (b * 3 % 5) * 0.03, r = 0.03 + (b % 5) * 0.052, x = cos(a) * r, z = sin(a) * r, w = b < 5 ? 0.034 : 0.026, dx = -sin(a * 1.7) * w, dz = cos(a * 1.7) * w, lx = cos(a) * h * 0.42, lz = sin(a) * h * 0.42, o = p.length / 3; if (b > 4) { p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + lx, h, z + lz); u.push(0, 0, 0, 0, 0.8, 0); idx.push(o, o + 1, o + 2); continue; } p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + lx * 0.35 - dx * 0.75, h * 0.55, z + lz * 0.35 - dz * 0.75, x + lx * 0.35 + dx * 0.75, h * 0.55, z + lz * 0.35 + dz * 0.75, x + lx, h, z + lz); u.push(0, 0, 0, 0, 0.55, 0, 0.55, 0, 1, 0); idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
  else { for (let b = 0; b < 5; b++) { const a = b * 2.4, d = b ? 0.13 + (b % 2) * 0.09 : 0, x = cos(a) * d, z = sin(a) * d, h = 0.2 + (b * 3 % 5) * 0.055, o = p.length / 3, k = 0.075 + (b % 3) * 0.018; p.push(x - 0.012, 0, z, x + 0.012, 0, z, x, h, z); u.push(0, 0, 0, 0, 0.5, 0); idx.push(o, o + 1, o + 2); // beş taç yaprağı ve göbek
      for (let q = 0; q < 5; q++) { const t = q / 5 * 2 * PI + b, e = p.length / 3; p.push(x, h + 0.01, z, x + cos(t - 0.42) * k, h + 0.035, z + sin(t - 0.42) * k, x + cos(t + 0.42) * k, h + 0.035, z + sin(t + 0.42) * k); u.push(1, 0.2, 1, 0.5, 1, 0.5); idx.push(e, e + 2, e + 1); } const e = p.length / 3; for (let q = 0; q < 3; q++) { p.push(x + cos(q * 2.1) * 0.03, h + 0.045, z + sin(q * 2.1) * 0.03); u.push(1, 1); } idx.push(e, e + 2, e + 1); } }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(idx); seed = 99;
  // İlk %12'lik dilim seyrek bölgelere yeten tutamları taşır; karda ve külde yalnızca o dilim çizilir
  // R2 dizisi: ilk k örnek her zaman alana eşit dağılır, böylece yoğunluk yalnızca sayıyla ayarlanır
  for (let i = 0; i < M; i++) off.set([(0.5 + i * 0.7548776662) % 1, (0.5 + i * 0.5698402910) % 1, i < N * 0.12 ? rnd() * 0.12 : 0.12 + rnd() * 0.88, rnd() * 6.28], i * 4);
  // Tutamın yeri, boyu ve zemin rengi işlemcide bir kez hesaplanır (pis); ekran kartı köşe başına dört doku okumaz. aP: x, yükseklik, z, boy; aR: dönüş ve açıklık, zemin rengi
  const act = new T.InstancedInterleavedBuffer(new Float32Array(M * 8), 8, 1); act.setUsage(T.DynamicDrawUsage); g.setAttribute('aP', new T.InterleavedBufferAttribute(act, 4, 0)); g.setAttribute('aR', new T.InterleavedBufferAttribute(act, 4, 4)); g.instanceCount = 0;
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide }), ctr = { value: new T.Vector2() }, dim = { value: new T.Vector2(34, 34) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uT: uni.t, uO: ctr, uS: dim, uF1: uni.f1, uF2: uni.f2, uFc: uni.fc, uHc: uni.hc, uHero: uni.hero, uN: uni.nt, uL: uni.lmap, uMv: uni.mv });
    s.vertexShader = `${KARG}uniform float uT,uN;uniform sampler2D uL;uniform vec4 uF1,uF2;uniform vec3 uFc,uHc;uniform vec2 uO,uS;uniform vec3 uHero;attribute vec4 aP,aR;varying vec3 vG;\n${CLOUD}\n` + s.vertexShader.replace('#include <begin_vertex>', `
      vec2 b = aP.xz, eb = abs(b - uO) / uS; float yg_ = floor(aR.x * .125), aw_ = aR.x - yg_ * 8.;
      float e = 1. - smoothstep(.45, .5, max(eb.x, eb.y));
      float cs = cos(aw_), sn = sin(aw_), sc = e * aP.w; vec3 q = vec3(position.x * cs - position.z * sn, position.y, position.x * sn + position.z * cs) * sc;
      float gu = smoothstep(.2, 1., sin(b.x * .16 + b.y * .1 - uT * 1.1 + sin(b.y * .21) * 1.4)), wv = sin(uT * 1.9 + b.x * .35 + b.y * .22) * .35 + sin(uT * 3.7 + b.x * 1.1) * .16 + gu * .75 + uMv.y * (1.1 + .5 * sin(uT * 5.3 + b.x * .8 + b.y * .4)), kk = karAt(b); q *= 1. - smoothstep(.1, .58, kk) * ${kind === 'grass' ? 'mix(.42, 1., step(.45, fract(aw_ * 3.7)))' : '1.'}; q.x += wv * .42 * q.y; q.z += wv * .16 * q.y; q.y *= 1. - gu * .1; vec2 aw = b - uHero.xz; float dl = length(aw); q.xz += aw / max(dl, .1) * smoothstep(1.1, .2, dl) * q.y * 1.1; q.y *= 1. - smoothstep(1., .2, dl) * .5;
      ${kind === 'grass' ? '// Ekranın uzak yarısında dipteki kısa yapraklar iki noktayı bulmaz: çizilmez\n      if (gl_VertexID > 24 && uO.y - b.y > -1.) q = vec3(0.);' : ''}
      vec3 transformed = vec3(b.x, aP.y, b.y) + q; vec3 gc = aR.yzw; float ck = fract(sin(dot(floor(b / 7. + sin(b.yx * .31) * .35), vec2(12.99, 78.23))) * 43758.5) * .86 + aw_ * .022; vec3 ya = mix(vec3(.34, .42, .52), vec3(1.), yg_ / 255.);
      vG = ${kind === 'grass' ? 'gc * mix(vec3(.4, .47, .42), vec3(1.5, 1.56, 1.04) * (.8 + .34 * fract(aw_ * 3.1)) + gu * vec3(.24, .24, .16), uv.x * (.35 + .65 * uv.x)) * (.84 + aw_ * .055) * mix(vec3(1.), vec3(1.38, 1.12, .55), step(.8, fract(aw_ * 7.3)) * uv.x)' : 'uv.x > .9 ? (uv.y > .8 ? vec3(1.,.62,.06) : mix(.55, 1., smoothstep(.2, .5, uv.y)) * (ck < .3 ? vec3(.95,.92,.86) : ck < .5 ? vec3(.95,.2,.3) : ck < .68 ? vec3(1.,.62,.07) : ck < .84 ? vec3(.36,.3,.95) : vec3(.9,.42,.75))) : gc * 1.2'};
      ${kind === 'grass' ? 'vG = mix(vG, dot(vG, vec3(.3, .6, .1)) * vec3(1.5, 1.06, .42), uMv.z * (.5 + .4 * fract(aw_ * 5.1))); vG = mix(vG, vec3(.62, .68, .74), smoothstep(.05, .7, kk) * (.3 + .6 * uv.x));' : ''}
      vG *= ya * mix(vec3(.62, .7, .84), vec3(1.1, 1.07, 1.), cloud(b, uT)); { // güneş yaprağın arkasındaysa ucu içinden aydınlanır
        vec3 gs = normalize(vec3(-.55, .5, -.6)), bk = normalize(transformed - cameraPosition); float sz = max(0., dot(bk, gs) * .5 + .5); sz *= sz * sz * (1. - uN); vG *= 1. + sz * uv.x * vec3(1.05, .95, .25); }
      if (uN > .01) { vec3 lm = texture2D(uL, (b - ${maps.O.toFixed(1)} + .5) / ${maps.N.toFixed(1)}).rgb; vG += gc * lm * lm * uN * 2.2; }
      vG += gc * (uF1.w * uFc / (1. + dot(transformed - uF1.xyz, transformed - uF1.xyz)) + uF2.w * uHc / (1. + dot(transformed - uF2.xyz, transformed - uF2.xyz)));`);
    s.vertexShader = s.vertexShader.replace('void main() {', KOSE_ISIK + 'void main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\nvG = koseRenk(vG, normalize(mat3(viewMatrix) * vec3(0., 1., 0.)));'); s.fragmentShader = KOSE_NOKTA;
  };
  m.customProgramCacheKey = () => kind; const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.userData = { cicek: kind !== 'grass', pis: new Float32Array(M * 8), yer: new Float32Array(M * 2).fill(1e9), ctr: ctr.value, dim: dim.value, N, off, act, den: density(maps, kind === 'grass' ? 1 : 2), l: [1e9, 0, 0, 0, 0, 0] }; return mesh;
}
// Her karedeki en yüksek çimen yoğunluğu (komşularıyla birlikte), 0-255
function density(maps, ch) {
  const n = maps.N, a = new Float32Array(n * n), o = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) a[i] = T.DataUtils.fromHalfFloat(maps.h16[i * 4 + ch]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let m = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) m = Math.max(m, a[Math.min(n - 1, Math.max(0, j + q)) * n + Math.min(n - 1, Math.max(0, i + p))]); o[j * n + i] = Math.min(255, Math.ceil(m * 255)); } return o;
}
// Bir tutamın değişmeyen verisi: zemin dokularının işlemcideki kopyasından, ekran kartının yapacağı gibi komşu dört nokta karıştırılarak okunur
let ZEM = null; const F16 = T.DataUtils.fromHalfFloat;
function zemin(maps) { const n = maps.N, y = uni.yg.value.image, c = new Uint8Array(n * n * 3), a = new Uint8Array(y.width * y.height); for (let i = 0; i < n * n; i++) { c[i * 3] = maps.col[i * 4]; c[i * 3 + 1] = maps.col[i * 4 + 1]; c[i * 3 + 2] = maps.col[i * 4 + 2]; } for (let i = 0; i < a.length; i++) a[i] = y.data[i * 4]; return { c, a, yn: y.width }; }
const oku4 = (D, n, x, y, k, d) => { x = Math.min(n - 1.001, Math.max(0, x)); y = Math.min(n - 1.001, Math.max(0, y)); const i = x | 0, j = y | 0, u = x - i, v = y - j, a = (j * n + i) * k + d, b = a + n * k; return D === null ? 0 : (D[a] * (1 - u) + D[a + k] * u) * (1 - v) + (D[b] * (1 - u) + D[b + k] * u) * v; };
function pisTutam(A, o, x, z, esik, don, maps, cicek) {
  const n = maps.N, h = maps.h16, px = Math.min(n - 1.001, Math.max(0, x - maps.O)), pz = Math.min(n - 1.001, Math.max(0, z - maps.O)), i = px | 0, j = pz | 0, u = px - i, v = pz - j, a = (j * n + i) * 4, b = a + n * 4, al = (d) => (F16(h[a + d]) * (1 - u) + F16(h[a + 4 + d]) * u) * (1 - v) + (F16(h[b + d]) * (1 - u) + F16(h[b + 4 + d]) * u) * v, yg = al(cicek ? 2 : 1);
  A[o] = x; A[o + 2] = z; if (yg < esik) { A[o + 3] = 0; return; } const sm = (p, q, t) => { t = Math.min(1, Math.max(0, (t - p) / (q - p))); return t * t * (3 - 2 * t); }, { c, a: Y, yn } = ZEM;
  A[o + 1] = al(0); A[o + 3] = cicek ? 1.25 : 0.62 + yg * 0.5 + esik * 0.28 + 0.62 * sm(0.1, 0.9, sin(x * 0.23 + sin(z * 0.19) * 1.7) * sin(z * 0.27 + sin(x * 0.13) * 2));
  const k = (yn / n), ya = oku4(Y, yn, (x - maps.O + 0.5) * k - 0.5, (z - maps.O + 0.5) * k - 0.5, 1, 0); A[o + 4] = Math.round(ya) * 8 + don; const t = cicek ? -1 : sm(-0.5, 0.7, sin(x * 0.11 + sin(z * 0.07) * 2) * sin(z * 0.13 + 1.7));
  for (let q = 0; q < 3; q++) { const g = oku4(c, n, px, pz, 3, q) / 255; A[o + 5 + q] = g * g * (t < 0 ? 1 : TON[q] + (TON[q + 3] - TON[q]) * t); }
}
const TON = [0.88, 1.04, 0.86, 1.14, 1.08, 0.8];
// Yalnız görünecek tutamlar ekran kartına gider: boş zemindekiler ve görüş alanının dışındakiler ayıklanır.
// F: { d, w, z } klasik kameranın yamuk görüş alanı; yoksa yalnız yoğunluğa bakılır
// kar: örtü kalınsa (0,58 üstü) karın altında kalan tutamlar ve çiçekler hiç gönderilmez
export function grassCull(mesh, maps, cnt, F, kar = 0) {
  const tam = kar > 0.58, u = mesh.userData, { off, act, den, l, cicek } = u, cx = u.ctr.x, cz = u.ctr.y, sx = u.dim.x, sz = u.dim.y; if (Math.abs(cx - l[0]) < 0.5 && Math.abs(cz - l[1]) < 0.5 && l[2] === sx && l[3] === sz && l[4] === cnt && l[5] === !!F && l[6] === tam) return;
  l[0] = cx; l[1] = cz; l[2] = sx; l[3] = sz; l[4] = cnt; l[5] = !!F; l[6] = tam; const A = act.array, { pis, yer } = u; ZEM ??= zemin(maps); const n = maps.N, O = maps.O, hx = sx / 2 - 0.7, hz = sz / 2 - 0.7; let k = 0;
  for (let i = 0; i < cnt; i++) {
    const q = i * 4; let x = (off[q] * sx - cx) % sx, z = (off[q + 1] * sz - cz) % sz; if (x < 0) x += sx; if (z < 0) z += sz; x -= sx / 2; z -= sz / 2;
    if (tam && (cicek || (off[q + 3] * 3.7) % 1 >= 0.45) && (x + cx - 142) ** 2 + (z + cz - 150) ** 2 > 4356 && (x + cx - 196) ** 2 + (z + cz + 200) ** 2 > 3136) continue;
    if (x < hx && x > -hx && z < hz && z > -hz) { const wx = x + cx, wz = z + cz, a = Math.min(n - 1, Math.max(0, Math.round(wx - O))), b = Math.min(n - 1, Math.max(0, Math.round(wz - O))); if (off[q + 2] * 255 > den[b * n + a]) continue; if (F) { const dz = F.z - wz; if (Math.abs(wx - F.x) > (F.d + Math.max(0, dz)) * F.w + 2) continue; } }
    const wx = x + cx, wz = z + cz, o = i * 8; if (Math.abs(yer[i * 2] - wx) > 0.01 || Math.abs(yer[i * 2 + 1] - wz) > 0.01) { yer[i * 2] = wx; yer[i * 2 + 1] = wz; pisTutam(pis, o, wx, wz, off[q + 2], off[q + 3], maps, cicek); }
    if (pis[o + 3] === 0) continue; for (let e = 0; e < 8; e++) A[k + e] = pis[o + e]; k += 8;
  }
  act.clearUpdateRanges(); act.addUpdateRange(0, k); act.needsUpdate = true; mesh.geometry.instanceCount = k / 8; mesh.visible = k > 0;
}
