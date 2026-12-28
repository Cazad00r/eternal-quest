// Kare sonrası ışık: dünya geniş parlaklık aralığında çizilir (cizim.js), burada son görüntüye çevrilir.
// Alfa kanalında noktanın kameraya uzaklığı durur (look.js yazar), eksi işaret ıslak ya da cam gibi yansıtan zemini anlatır.
// Sıra: köşe ve temas gölgesi (yarım boy) > yumuşatma > ışık parlaması (çeyrekten küçüğe, sonra geri) > yansıma, sis, renk ve film eğrisi
import * as T from '../vendor/three.module.min.js';
import { V } from './yer.js';
import { A as AT, sokAdim } from './atmosfer.js';
const { max, ceil, min, round } = Math;
export const duzey = { v: 0 }; // 0 kapalı, 1 az, 2 yüksek, 3 en yüksek
let ren, qs, qc, mesh, M = null, MK = {}, W = 0, H = 0, ta, tb, B = [], hz = 0, S = null;
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

const VS = 'in vec3 position; void main(){ gl_Position = vec4(position.xy, 0., 1.); }';
const BAS = `precision highp float; precision highp sampler2D; out vec4 o;
float gurul(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float uz(float a){ a = abs(a); return a < 1.002 ? 400. : a; }\n`;

// Köşe gölgesi: noktanın çevresindeki yüzeyler onu ne kadar kapatıyor. Dar yarıçap temas gölgesini, geniş yarıçap köşeleri verir
const AO = (n) => BAS + `uniform sampler2D t; uniform vec2 os, pj; uniform float ya;
vec3 yer(vec2 u){ return vec3((u * 2. - 1.) * pj, -1.) * uz(textureLod(t, u, 0.).a); }
void main(){
  vec2 u = gl_FragCoord.xy / os, e = 1. / os; vec3 p = yer(u); float z = -p.z; if (z > 90.) { o = vec4(1., z, 1., 1.); return; }
  vec2 e2 = e * 1.5; vec3 r = yer(u + vec2(e2.x, 0.)) - p, l = p - yer(u - vec2(e2.x, 0.)), a = yer(u + vec2(0., e2.y)) - p, b = p - yer(u - vec2(0., e2.y));
  vec3 dx = abs(r.z) < abs(l.z) ? r : l, dy = abs(a.z) < abs(b.z) ? a : b, n = normalize(cross(dx, dy));
  float g = gurul(gl_FragCoord.xy), k = 0., R = ya, ek = R / (z * pj.y) * .5; ek = min(ek, .16);
  for (int i = 0; i < ${n}; i++) {
    float f = (float(i) + .35 + g * .65) / ${n}., w = (float(i) + g) * 2.39996, s = f * f; vec2 d = vec2(cos(w) * pj.y / pj.x, sin(w)) * (s * ek + e.y * 1.5);
    vec3 v = yer(u + d) - p; float vv = dot(v, v), vn = dot(v, n) - .012 * z * .12; k += max(0., vn - .004 * z) / (vv + .02) * max(0., 1. - vv / (R * R * 1.4)) * (.35 + f);
  }
  k = max(0., 1. - k * ${(2.2 / n).toFixed(4)}); o = vec4(k * k * (3. - 2. * k) * .5 + k * .5, z, 1., 1.);
}`;
// Güneş huzmesi: bakış doğrusu boyunca gölge haritasına bakılır, güneş alan havanın payı toplanır
const PAKET = T.ShaderChunk.packing.replace('#include <common>', '').replace(/float (viewZ|perspective|orthographic)[^{]*\{[^}]*\}/g, '');
const HUZ = `uniform sampler2D gh; uniform mat4 gm; uniform vec3 km, gz; uniform mat3 kd; uniform float hk;
${PAKET}
float huzme(vec3 pv, float z, float g){ vec3 d = kd * pv, a = km; float t = 0.; for (int i = 0; i < ADIM; i++) { vec3 q = a + d * ((float(i) + g) / float(ADIM)); vec4 s = gm * vec4(q, 1.); vec3 c = s.xyz / s.w; float ic = step(max(abs(c.x - .5), abs(c.y - .5)), .5); float h = exp(-max(0., q.y - 1.) * .32) ; t += mix(.55, step(c.z - .002, unpackRGBAToDepth(textureLod(gh, c.xy, 0.))), ic) * h; } return t / float(ADIM); }\n`;
const YUM = BAS + `uniform sampler2D t; uniform vec2 os;
void main(){ vec2 u = gl_FragCoord.xy / os, e = 1. / os; vec4 m = textureLod(t, u, 0.); vec3 s = vec3(m.r, m.b, 1.);
  for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + .4, r = i % 2 == 0 ? 1.25 : 2.4; vec4 q = textureLod(t, u + vec2(cos(a), sin(a)) * r * e, 0.); float w = max(0., 1. - abs(q.g - m.g) / (.05 * m.g + .02)); s += vec3(q.r, q.b, 1.) * w; }
  o = vec4(s.x / s.z, m.g, s.y / s.z, 1.); }`;
const COZ = `vec3 dog(vec3 c){ c = max(c, vec3(0.)); return c * c * (c * .30530 + .68217) + c * .01252; }\n`;
const ILK = BAS + COZ + `uniform sampler2D t; uniform vec2 os, e; uniform float es;
vec3 al(vec2 u){ vec3 c = dog(textureLod(t, u, 0.).rgb); float l = max(c.r, max(c.g, c.b)); return min(c * smoothstep(es, es + 1.1, l), vec3(5.)) / (1. + l * .12); }
void main(){ vec2 u = gl_FragCoord.xy / os; o = vec4((al(u + e * vec2(-1., -1.)) + al(u + e * vec2(1., -1.)) + al(u + e * vec2(-1., 1.)) + al(u + e)) * .25, 1.); }`;
const IN = BAS + `uniform sampler2D t; uniform vec2 os, e;
void main(){ vec2 u = gl_FragCoord.xy / os; vec3 c = textureLod(t, u, 0.).rgb * 4.; c += textureLod(t, u + e, 0.).rgb + textureLod(t, u - e, 0.).rgb + textureLod(t, u + vec2(e.x, -e.y), 0.).rgb + textureLod(t, u + vec2(-e.x, e.y), 0.).rgb; o = vec4(c / 8., 1.); }`;
const CIK = BAS + `uniform sampler2D t; uniform vec2 os, e; uniform float g;
void main(){ vec2 u = gl_FragCoord.xy / os; vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 s = vec2(i < 2 ? -1. : 1., i % 2 == 0 ? -1. : 1.); c += textureLod(t, u + e * s, 0.).rgb * 2. + textureLod(t, u + e * s * (i % 3 == 0 ? vec2(2., 0.) : vec2(0., 2.)), 0.).rgb; } o = vec4(c / 12. * g, 1.); }`;

const SON = (d, su) => BAS + COZ + `uniform sampler2D t, ta, tp, uH, uD; uniform vec2 os, as, pj; uniform float ug, uT, uN, uy; uniform vec3 km, gz, gr, fc; uniform mat3 kd; uniform mat4 vp; uniform vec4 rk; uniform vec3 uGl, uIs, uPu, uGu; uniform vec4 uTo, uSi, uSo;
${su ? `float dal(vec2 q){ return textureLod(uD, q * .055 + vec2(uT * .011, uT * .018), 0.).r + textureLod(uD, q * .13 - vec2(uT * .021, -uT * .012), 0.).r * .55 + textureLod(uD, q * .41 + vec2(uT * .05, -uT * .03), 0.).r * .16; }
// Yansıma: yüzeyden seken ışın ekranda izlenir, çarptığı noktanın rengi alınır
vec4 seken(vec3 p, vec3 r, float g){
  float s = .16, t0 = .1 + g * .16; for (int i = 0; i < ${d > 2 ? 26 : 12}; i++) {
    vec3 q = p + r * t0; vec4 c = vp * vec4(q, 1.); if (c.w < .5) return vec4(0.); vec2 u = c.xy / c.w * .5 + .5; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return vec4(0.);
    float z = uz(textureLod(t, u, 0.).a), f = c.w - z; if (f > 0. && f < s * 1.8 + .25) { float a = t0 - s, b = t0; for (int j = 0; j < 4; j++) { float mt = (a + b) * .5; vec4 c2 = vp * vec4(p + r * mt, 1.); vec2 u2 = c2.xy / c2.w * .5 + .5; if (c2.w > uz(textureLod(t, u2, 0.).a)) { b = mt; u = u2; } else a = mt; }
      vec2 px = 1.3 / os, k = smoothstep(vec2(0.), vec2(.1), u) * smoothstep(vec2(1.), vec2(.9), u); return vec4(dog((textureLod(t, u + px, 0.).rgb + textureLod(t, u - px, 0.).rgb + textureLod(t, u + vec2(px.x, -px.y), 0.).rgb + textureLod(t, u + vec2(-px.x, px.y), 0.).rgb) * .25), k.x * k.y * smoothstep(14., 8., t0)); }
    s *= ${d > 2 ? '1.13' : '1.33'}; t0 += s;
  } return vec4(0.);
}` : ''}
void main(){
  vec2 u = gl_FragCoord.xy / os;
  // Şok dalgası: halkanın üstündeki noktalar dışa kayar
  if (uSo.w > .0005) { vec2 f = (u - uSo.xy) * vec2(pj.x / pj.y, 1.); float r = length(f), h = 1. - smoothstep(0., .075, abs(r - uSo.z)); u = clamp(u - f / max(r, 1e-3) * h * uSo.w * vec2(pj.y / pj.x, 1.), vec2(.001), vec2(.999)); }
  vec4 m = textureLod(t, u, 0.); vec3 c = dog(m.rgb); float z = uz(m.a); vec3 d = kd * vec3((u * 2. - 1.) * pj, -1.), w = km + d * z; float g = gurul(gl_FragCoord.xy), sx = 1.;
  ${su ? `// Su düzlemi ya da yansıtan zemin
  float su = 0.; vec3 yp = w, yn = vec3(0., 1., 0.); if (d.y < 0. && w.y < -.5) { float q = (-.5 - km.y) / d.y; yp = km + d * q; float h = textureLod(uH, (yp.xz + 240.5) / 480., 0.).r; su = smoothstep(.02, .22, -.5 - h) * (1. - smoothstep(rk.z, rk.z - 8., length(yp.xz - rk.xy)) * rk.w); }
  bool isl = su <= .01 && m.a < -1.; if (isl) su = .85;
  if (su > .01) { vec2 dq = isl ? yp.xz * 3. : yp.xz; float a = dal(dq), dk = isl ? .06 : .38; yn = normalize(vec3((a - dal(dq + vec2(.22, 0.))) * dk, 1., (a - dal(dq + vec2(0., .22))) * dk)); vec3 bk = normalize(d), r = reflect(bk, yn); r.y = max(r.y, .03); float fr = .06 + .94 * pow(1. - max(dot(-bk, yn), 0.), 3.2); vec4 y = seken(yp + yn * .04, r, g); c = mix(c, y.rgb * vec3(.88, .95, 1.), y.a * su * clamp(fr * 1.9 + .16, 0., .86)); }` : ''}
  // Yarım boy gölge ekrana, aynı uzaklıktaki komşularından seçilerek büyütülür
  vec4 a0 = textureLod(ta, u, 0.); vec3 at = vec3(a0.r, a0.b, 1.); // düz yerde tek okuma yeter; uzaklık kopuyorsa dört komşudan seçilir
  if (abs(a0.g - z) > .025 * z + .02) { vec2 ap = u * as - .5, ai = floor(ap), af = ap - ai; at = vec3(0., 0., 1e-4); for (int i = 0; i < 4; i++) { vec2 k = vec2(float(i % 2), float(i / 2)); vec4 q = texelFetch(ta, clamp(ivec2(ai + k), ivec2(0), ivec2(as) - 1), 0); float y = mix(1. - af.x, af.x, k.x) * mix(1. - af.y, af.y, k.y) * (.02 + max(0., 1. - abs(q.g - z) / (.06 * z + .02))); at += vec3(q.r, q.b, 1.) * y; } }
  float ao = at.x / at.z, l = dot(c, vec3(.2126, .7152, .0722)); ao = mix(ao, 1., smoothstep(.75, 1.8, l) * .8); c *= mix(vec3(ao), vec3(1.), vec3(.02, .05, .12) * (1. - ao));
  // Yere yakın ince sis ve güneş huzmeleri
  // Hava: uzaklıkla koyulaşan ince pus, yere yakın yoğunlaşan sis; güneşe bakan yön ısınır
  { vec3 nd = normalize(d); float gy = max(dot(nd, gz), 0.), dn = z * length(d), hz2 = uSi.y * nd.y, yo = uSi.x * exp(-max(km.y - uSi.w * 0. - .2, 0.) * uSi.y) * (abs(hz2) > 1e-3 ? (1. - exp(-min(dn, 60.) * hz2)) / hz2 : min(dn, 60.)); float gok_ = step(300., z); yo = mix(yo, 0., gok_);
    float f = 1. - exp(-max(yo, 0.) * .16 - max(dn - 9., 0.) * uSi.z * (1. - gok_)); vec3 hv = uPu + uGu * (pow(gy, 5.) * .85 + pow(gy, 40.) * .6) * uSi.w; c = mix(c, hv, clamp(f, 0., .82)); c += uGu * uSi.w * gok_ * (pow(gy, 6.) * .16 + pow(gy, 60.) * .25); }
  ${d > 1 ? 'c += gr * (at.y / at.z) * uy * min(z, 34.) / 34.;' : ''}
  c += textureLod(tp, u, 0.).rgb * ug;
  c *= uTo.z;
  // Film eğrisi: parlak yerler rengini koruyarak yumuşar
  float pk = max(c.r, max(c.g, c.b)); vec3 e = c / max(pk, 1e-4); float h = max(pk - .6, 0.), y = min(pk, .6) + .4 * (1. - exp(-h / .52)); vec3 ck = min(c, vec3(.6)) + .4 * (1. - exp(-max(c - .6, 0.) / .5)); c = mix(e * y, ck, .7); c = mix(c, vec3(y), smoothstep(1.5, 6., pk) * .5);
  l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uTo.y);
  // Sıcak ışık, serin gölge: ton, parlaklığa göre iki renk arasında kayar
  c *= mix(uGl, uIs, smoothstep(.015, .42, l)); c = max(c, vec3(0.)); c = mix(c, min(c, 1.) * min(c, 1.) * (3. - 2. * min(c, 1.)), uTo.x);
  c = mix(1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, c * 12.92, step(c, vec3(.0031308))); o = vec4(c + (g - .5) / 255., 1.);
}`;

const mal = (f, u) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: VS, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, v && typeof v === 'object' && 'value' in v ? v : { value: v }])) });
const hedef = (w, h) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });

export function kur(r) { ren = r; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); mesh = new T.Mesh(g); mesh.frustumCulled = false; qs = new T.Scene(); qs.add(mesh); qc = new T.Camera(); }
// Dünyanın verisi: su yüksekliği, gürültü dokusu, saat, gece payı
export function bagla(o) { S = o; }
let ilkKez = false; // yeni kurulan süzgecin iki hâli de o karede derlenir
// Su ya da ıslak zemin görünmüyorsa yansıma kodu hiç çalıştırılmayan kısa son geçiş kullanılır; ikisi aynı değerleri paylaşır
function sonlar(d, u) { const son = mal(SON(d, d > 1), u); if (d < 2) return { son }; const kuru = mal(SON(d, false), {}); kuru.uniforms = son.uniforms; return { son, kuru }; }
function malzeme() {
  const d = duzey.v, v2 = () => new T.Vector2(), ort = { os: v2(), pj: { value: v2() }, km: { value: V3() }, kd: { value: new T.Matrix3() }, gz: { value: V3() } };
  hz = d; if (MK[d]) { M = MK[d]; return; }
  const huz = d > 1 ? { gh: null, gm: new T.Matrix4(), hk: 1, km: ort.km, kd: ort.kd, gz: ort.gz } : {}, ao = AO(d > 2 ? 14 : d > 1 ? 8 : 5);
  M = MK[d] = { ao: mal(d > 1 ? ao.replace('void main(){', HUZ.replaceAll('ADIM', d > 2 ? '9' : '5') + 'void main(){').replaceAll('z, 1., 1.)', 'z, huzme(p, z, gurul(gl_FragCoord.xy + 7.)), 1.)') : ao, { t: null, os: v2(), pj: ort.pj, ya: 1.1, ...huz }), yum: mal(YUM, { t: null, os: v2() }), ilk: mal(ILK, { t: null, os: v2(), e: v2(), es: 0.85 }), in: mal(IN, { t: null, os: v2(), e: v2() }), cik: mal(CIK, { t: null, os: v2(), e: v2(), g: 1 }),
    ...sonlar(d, { t: null, ta: null, tp: null, uH: S.uH, uD: S.uD, uT: S.uT, uN: S.uN, os: v2(), as: v2(), pj: ort.pj, ug: 0.5, uy: 0, km: ort.km, kd: ort.kd, gz: ort.gz, gr: V3(), fc: V3(), uGl: { value: AT.golge }, uIs: { value: AT.isik }, uPu: { value: AT.pus }, uGu: { value: AT.gunes }, uTo: { value: AT.ton }, uSi: { value: AT.sis }, uSo: new T.Vector4(), vp: new T.Matrix4(), rk: new T.Vector4(V ? 108 : 900, V ? -122 : 900, 70, V ? 1 : 0) }) }; ilkKez = true;
  M.cik.blending = T.CustomBlending; M.cik.blendSrc = T.OneFactor; M.cik.blendDst = T.OneFactor; M.cik.transparent = true;
}
export function boyut(w, h) {
  if (w === W && h === H && ta) return; W = w; H = h; birak(); const y = (n) => [max(2, ceil(w / n)), max(2, ceil(h / n))]; ta = hedef(...y(2)); tb = hedef(...y(2)); for (let i = 0, n = 4; i < 5 && min(w, h) / n > 6; i++, n *= 2) B.push(hedef(...y(n)));
}
export function birak() { ta?.dispose(); tb?.dispose(); for (const b of B) b.dispose(); ta = tb = null; B = []; }
// Üstü bütünüyle yeniden çizilecek yüzeyin eski içeriği karta geri yüklenmez
const unut = () => { const gl = ren.getContext(); gl.invalidateFramebuffer?.(gl.FRAMEBUFFER, KOL ??= [gl.COLOR_ATTACHMENT0]); }; let KOL = null;
const gec = (m, h) => { m.uniforms.os.value.set(h ? h.width : W, h ? h.height : H); mesh.material = m; ren.setRenderTarget(h); if (!m.transparent) unut(); ren.render(qs, qc); };
const CB = V3();
// rt: dünyanın yüzeyi, son: sonucun yazılacağı yüzey (null tuval), sun: güneş ışığı
export function isle(rt, son, cam, sun, ew, eh) {
  if (!M || hz !== duzey.v) malzeme(); const d = duzey.v, ac = ren.autoClear; ren.autoClear = false; const P = cam.projectionMatrix.elements, s = M.son.uniforms, a = M.ao.uniforms;
  s.pj.value.set(1 / P[0], 1 / P[5]); s.km.value.setFromMatrixPosition(cam.matrixWorld); s.kd.value.setFromMatrix4(cam.matrixWorld); s.vp.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); if (sun) s.gz.value.copy(sun.position).sub(sun.target.position).normalize();
  a.t.value = rt.texture; if (d > 1 && sun?.shadow.map) { a.gh.value = sun.shadow.map.texture; a.gm.value.copy(sun.shadow.matrix); } gec(M.ao, ta); M.yum.uniforms.t.value = ta.texture; gec(M.yum, tb);
  const i0 = M.ilk.uniforms; i0.t.value = rt.texture; i0.e.value.set(1 / W, 1 / H); gec(M.ilk, B[0]); for (let i = 1; i < B.length; i++) { const u = M.in.uniforms, q = B[i - 1]; u.t.value = q.texture; u.e.value.set(1 / q.width, 1 / q.height); gec(M.in, B[i]); }
  for (let i = B.length - 1; i > 0; i--) { const u = M.cik.uniforms, q = B[i]; u.t.value = q.texture; u.e.value.set(0.5 / q.width, 0.5 / q.height); u.g.value = 0.85; gec(M.cik, B[i - 1]); }
  s.t.value = rt.texture; s.ta.value = tb.texture; s.tp.value = B[0].texture; s.as.value.set(tb.width, tb.height); const n = S.uN.value; s.ug.value = 0.16 + 0.12 * n; s.uy.value = S.sis?.() ?? 0; if (sun) CB.set(sun.color.r, sun.color.g, sun.color.b); s.gr.value.copy(CB);
  { const t = performance.now(); sokAdim(Math.min(0.05, (t - (isle.t || t)) / 1000), cam, s.uSo.value); isle.t = t; }
  s.os.value.set(ew, eh); ren.setRenderTarget(son); if (son) unut(); if (ilkKez && M.kuru) { mesh.material = M.kuru; ren.render(qs, qc); } ilkKez = false; mesh.material = M.kuru && !S.su?.() ? M.kuru : M.son; ren.render(qs, qc); ren.autoClear = ac;
}
export const kayboldu = () => { birak(); W = H = 0; for (const d in MK) for (const k in MK[d]) MK[d][k].dispose(); MK = {}; M = null; };
