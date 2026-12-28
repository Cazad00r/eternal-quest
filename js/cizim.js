// Çizim düzeni: dünya küçük bir yüzeye çizilir, kenarları izleyen bir süzgeçle büyütülüp keskinleştirilir. Yazı ve düğmeler tam çözünürlükte kalır.
// Gölge haritası iki kattır: duran nesnelerin (ev, ağaç, kaya) gölgesi saklanır, her karede yalnız kıpırdayanlarınki üstüne eklenir.
import * as T from '../vendor/three.module.min.js';
import * as SM from './sinema.js';
import { C as CIHAZ } from './cihaz.js';
const { sqrt, abs, round, max, min, floor } = Math;
let ren, rt = null, r2 = null, genis = false, hdr = false, quad, qs, qc, k = 1, W = 1, H = 1;

// ---------- Küçük çiz, keskinleştirerek büyüt ----------
// Süzgeç AMD FidelityFX Super Resolution 1 (MIT) yönteminin kısaltılmış hâlidir: 12 komşudan kenarın yönü bulunur,
// örnekler kenar boyunca uzatılır, sonuç en yakın dört noktanın aralığına sıkıştırılır ki kenarda hale oluşmasın
const FS = `precision highp float; precision highp sampler2D; uniform sampler2D t; uniform vec2 rs, os; uniform float ks; out vec4 o;
#define X(i,j) texelFetch(t, clamp(p + ivec2(i,j), ivec2(0), mx), 0).rgb
float L(vec3 c){ return c.g + .5 * (c.r + c.b); }
void yon(inout vec2 d, inout float n, float w, float a, float b, float c, float e, float f){
  float x = max(abs(e - c), abs(c - b)), dx = e - b, y = max(abs(f - c), abs(c - a)), dy = f - a; d += vec2(dx, dy) * w;
  float lx = clamp(abs(dx) / max(x, 1e-4), 0., 1.), ly = clamp(abs(dy) / max(y, 1e-4), 0., 1.); n += (lx * lx + ly * ly) * w; }
void ekle(inout vec3 s, inout float ws, vec2 v, vec2 d, vec2 l, float lob, float clp, vec3 c){
  v = vec2(v.x * d.x + v.y * d.y, v.x * -d.y + v.y * d.x) * l; float q = min(dot(v, v), clp), b = .4 * q - 1., a = lob * q - 1.; b *= b; a *= a; b = 1.5625 * b - .5625; float w = b * a; s += c * w; ws += w; }
void main(){
  if (ks < 0.) { o = vec4(texelFetch(t, ivec2(gl_FragCoord.xy), 0).rgb, 1.); return; }
  vec2 pp = gl_FragCoord.xy * rs / os - .5, fp = floor(pp); pp -= fp; ivec2 p = ivec2(fp), mx = ivec2(rs) - 1;
  vec3 f = X(0,0), g = X(1,0), j = X(0,1), K = X(1,1); float lf = L(f), lg = L(g), lj = L(j), lk = L(K);
  vec3 mn = min(min(f, g), min(j, K)), mk = max(max(f, g), max(j, K)), or = mix(mix(f, g, pp.x), mix(j, K, pp.x), pp.y);
  { vec3 kd = mk - mn; if (max(kd.r, max(kd.g, kd.b)) < .012) { o = vec4(or, 1.); return; } } // düz renkte süzgeç gerekmez
  // Dıştaki sekiz komşu ikişer ikişer okunur: iki noktanın ortasından alınan tek örnek ortalamalarını verir (12 yerine 8 okuma)
  #define Y(x,y) textureLod(t, (fp + vec2(x,y)) / rs, 0.).rgb
  vec3 u = Y(1.,-.5), so = Y(-.5,1.), sa = Y(2.5,1.), al = Y(1.,2.5); float lu = L(u), ls = L(so), lr = L(sa), la = L(al); vec2 d = vec2(0.); float len = 0.;
  yon(d, len, (1.-pp.x)*(1.-pp.y), lu, ls, lf, lg, lj); yon(d, len, pp.x*(1.-pp.y), lu, lf, lg, lr, lk); yon(d, len, (1.-pp.x)*pp.y, lf, ls, lj, lk, la); yon(d, len, pp.x*pp.y, lg, lj, lk, lr, la);
  float r = dot(d, d); if (r < 1./32768.) { d = vec2(1., 0.); } else d *= inversesqrt(r); len *= .5; len *= len;
  float st = dot(d, d) / max(abs(d.x), abs(d.y)); vec2 l2 = vec2(1. + (st - 1.) * len, 1. - .5 * len); float lob = .5 + (.21 - .5) * len, clp = 1. / lob; vec3 s = vec3(0.); float w = 0.;
  ekle(s, w, vec2(.5,-1.) - pp, d, l2, lob, clp, u); ekle(s, w, vec2(-1.,.5) - pp, d, l2, lob, clp, so); ekle(s, w, vec2(2.,.5) - pp, d, l2, lob, clp, sa); ekle(s, w, vec2(.5,2.) - pp, d, l2, lob, clp, al);
  ekle(s, w, vec2(0.) - pp, d, l2, lob, clp, f); ekle(s, w, vec2(1.,0.) - pp, d, l2, lob, clp, g); ekle(s, w, vec2(0.,1.) - pp, d, l2, lob, clp, j); ekle(s, w, vec2(1.) - pp, d, l2, lob, clp, K);
  vec3 a = s / w; vec3 bl = (u + so + sa + al) * .25; // keskinlik: çevre ortalamasından uzaklaştır, çok karşıt yerde az
  vec3 kr = mk - mn; float az = 1. - smoothstep(.25, .7, max(kr.r, max(kr.g, kr.b))); a += (a - bl) * ks * az; vec3 pay = kr * .12 + .01; o = vec4(clamp(a, mn - pay, mk + pay), 1.);
}`;
export function kur(r) {
  ren = r; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  quad = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'in vec3 position; void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FS, uniforms: { t: { value: null }, rs: { value: new T.Vector2() }, os: { value: new T.Vector2() }, ks: { value: 0.3 } } }));
  { const gl = ren.getContext(), x = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); genis = !!x && !window.__ac?.az; SM.kur(ren);
    // Saydam çizimler alfadaki uzaklığı bozmasın
    const f = gl.blendFuncSeparate.bind(gl); gl.blendFuncSeparate = (a, b) => f(a, b, gl.ZERO, gl.ONE); gl.blendFunc = (a, b) => f(a, b, gl.ZERO, gl.ONE); }
  quad.frustumCulled = false; qs = new T.Scene(); qs.add(quad); qc = new T.Camera(); golgeKur();
}
// Ekran kartı yüzeyi: renkler tuvaldeki gibi hazır (eğri ve gama uygulanmış) yazılır. isXRRenderTarget bunu malzemeleri yeniden derlemeden sağlar
export const sinema = () => genis && !duz && SM.duzey.v > 0;
function yuzey(w, h) {
  const s = sinema(); if (rt && hdr !== s) { rt.dispose(); rt = null; } hdr = s; if (!s) { r2?.dispose(); r2 = null; SM.birak(); } else { SM.boyut(w, h); if (k > 0.995) { r2?.dispose(); r2 = null; } else if (!r2) r2 = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }); else r2.setSize(w, h); }
  if (rt && rt.width === w && rt.height === h) return; if (!rt) { rt = new T.WebGLRenderTarget(w, h, { samples: window.__ac?.az ? 0 : CIHAZ.guc < 1 ? 2 : 4, minFilter: T.NearestFilter, magFilter: T.NearestFilter, internalFormat: s ? 'RGBA16F' : 'RGBA8', type: s ? T.HalfFloatType : T.UnsignedByteType, colorSpace: T.SRGBColorSpace, resolveDepthBuffer: false }); rt.isXRRenderTarget = true; } else rt.setSize(w, h);
  quad.material.uniforms.t.value = (r2 || rt).texture; quad.material.uniforms.rs.value.set(w, h);
}
// w, h: tuvalin nokta sayısı; oran: dünyanın çizileceği oran (1: büyütme yok)
export function boyut(w, h, oran) { W = w; H = h; k = oran; yuzey(max(1, round(w * k)), max(1, round(h * k))); const u = quad.material.uniforms; u.os.value.set(w, h); u.ks.value = k > 0.995 ? -1 : 0.22 + (1 - k) * 0.5; }
export const oran = () => k;
// Derleme öncesi: malzemeler dünyanın çizildiği yüzeye göre derlensin
export function hedef() { if (hdr !== sinema()) boyut(W, H, k); ren.toneMappingExposure = abs(ren.toneMappingExposure) * (hdr ? -1 : 1); ren.setRenderTarget(duz ? null : rt); }
// Yedek yol: süzgeç ve ara yüzey olmadan doğrudan tuvale çizer. Nöbetçi (nobet.js) ekranı boş görürse açar
let duz = false; export const duzMu = () => duz, duzle = (v) => { duz = v; };
export function ciz(scene, cam) {
  if (ren.getContext().yeni?.()) kirli = true; // yeni hazırlanan çizimler duran gölgelere de eklensin
  if (hdr !== sinema()) boyut(W, H, k); ren.toneMappingExposure = abs(ren.toneMappingExposure) * (hdr ? -1 : 1);
  if (duz) { ren.setRenderTarget(null); ren.render(scene, cam); ren.getContext().gonder?.(); return; }
  ren.setRenderTarget(rt); ren.render(scene, cam); if (hdr) { SM.isle(rt, r2, cam, gunesI, r2 ? r2.width : W, r2 ? r2.height : H); if (!r2) { ren.getContext().gonder?.(); return; } } ren.setRenderTarget(null); const a = ren.autoClear; ren.autoClear = false; ren.render(qs, qc); ren.autoClear = a; ren.getContext().gonder?.();
}

// ---------- Duran gölgeler ----------
// Güneşin baktığı alan oyuncuyla her karede değil, üç metrede bir kayar; kayma gölge haritasının nokta aralığına oturtulur ki kenarlar titremesin
const YARI = 21, PAY = 3, hold = { x: 1e9, y: 0, z: 0, h: 0, sx: 0, sv: -1 }, cs = new T.Camera(), Z = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), C = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
let ST = null, kirli = true, asil; export const olc = { duran: 0, canli: 0 }; export const DURAN = 3;
export const duran = (o) => o.layers.set(DURAN), yenile = () => { kirli = true; };
let gunesI = null;
export function gunes(sun, x, y, z, sp, sv) {
  gunesI = sun;
  const s = abs(sp[1] - hold.h) > 0.12 || sp[0] !== hold.sx; if (s || abs(x - hold.x) > PAY || abs(z - hold.z) > PAY || abs(y - hold.y) > 2.5) {
    hold.x = x; hold.y = y; hold.z = z; if (s) { hold.h = sp[1]; hold.sx = sp[0]; hold.sz = sp[2]; } kirli = true; const c = sun.shadow.camera; if (c.right !== YARI) { c.left = c.bottom = -YARI; c.right = c.top = YARI; c.updateProjectionMatrix(); }
    Z.set(hold.sx, hold.h, hold.sz).normalize(); X.crossVectors(UP, Z).normalize(); Y.crossVectors(Z, X); C.set(x, y, z - 2.5); const t = 2 * YARI / sun.shadow.mapSize.x, a = C.dot(X), b = C.dot(Y); C.addScaledVector(X, round(a / t) * t - a).addScaledVector(Y, round(b / t) * t - b);
    sun.target.position.copy(C); sun.position.set(C.x + hold.sx, C.y + hold.h, C.z + hold.sz);
  }
  if (sv !== hold.sv) { hold.sv = sv; kirli = true; }
}
function golgeKur() {
  const M = ren.shadowMap, gl = ren.getContext(); asil = M.render.bind(M); const sil = ren.clear;
  M.render = (L, scene, cam) => {
    if (!M.needsUpdate || !L.length || !M.enabled) return; const sh = L[0].shadow, n = sh.mapSize.x, fb = (r) => ren.properties.get(r).__webglFramebuffer; olc.canli++;
    if (!sh.map || !ST || ST.width !== n) { ST?.dispose(); ST = new T.WebGLRenderTarget(n, n, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); kirli = true; }
    const m = sh.map; cs.layers.set(DURAN);
    if (kirli || !fb(ST)) { kirli = false; olc.duran++; sh.map = ST; asil(L, scene, cs); sh.map = m; M.needsUpdate = true; }
    cs.layers.set(0); if (!m) { asil(L, scene, cs); kirli = true; return; } // harita ilk kez kuruldu; duranlar bir sonraki karede eklenir
    if (!fb(m)) ren.initRenderTarget(m);
    ren.clear = () => { const s = ren.state; s.bindFramebuffer(gl.READ_FRAMEBUFFER, fb(ST)); s.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb(m)); gl.blitFramebuffer(0, 0, n, n, 0, 0, n, n, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); s.bindFramebuffer(gl.READ_FRAMEBUFFER, fb(m)); };
    try { asil(L, scene, cs); } finally { ren.clear = sil; }
  };
}
export const kayboldu = () => { SM.kayboldu(); r2?.dispose(); r2 = null; rt?.dispose(); rt = null; ST = null; kirli = true; };
