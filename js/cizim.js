// Çizim düzeni: dünya küçük bir yüzeye çizilir, kenarları izleyen bir süzgeçle büyütülüp keskinleştirilir. Yazı ve düğmeler tam çözünürlükte kalır.
// Gölge haritası iki kattır: duran nesnelerin (ev, ağaç, kaya) gölgesi saklanır, her karede yalnız kıpırdayanlarınki üstüne eklenir.
import * as T from '../vendor/three.module.min.js';
import * as SM from './sinema.js';
import { C as CIHAZ } from './cihaz.js';
const { sqrt, abs, round, max, min, floor } = Math;
let ren, rt = null, r2 = null, genis = false, hdr = false, quad, qs, qc, k = 1, W = 1, H = 1;

// ---------- Küçük çiz, keskinleştirerek büyüt ----------
// Süzgeç: Catmull-Rom eğrisi, ekran kartının iki yönlü karışımıyla 16 yerine 5 okumada (köşe payları atılır), ardından keskinlik.
// Kenarlar zaten dört örnekle yumuşatılmış geldiği için kenar yönünü arayan pahalı süzgece gerek kalmaz
const FS = `precision highp float; precision highp sampler2D; uniform sampler2D t; uniform vec2 rs, os; uniform float ks; out vec4 o;
#define X(x,y) textureLod(t, vec2(x,y) / rs, 0.).rgb
void main(){
  if (ks < 0.) { o = vec4(texelFetch(t, ivec2(gl_FragCoord.xy), 0).rgb, 1.); return; }
  vec2 p = gl_FragCoord.xy * rs / os, c = floor(p - .5) + .5, f = p - c, f2 = f * f, f3 = f2 * f;
  vec2 w0 = f2 - .5 * (f3 + f), w1 = 1.5 * f3 - 2.5 * f2 + 1., w3 = .5 * (f3 - f2), w2 = 1. - w0 - w1 - w3, wm = w1 + w2, m = c + w2 / wm, a = c - 1., b = c + 2.;
  vec3 o0 = X(m.x, m.y), u = X(m.x, a.y), d = X(m.x, b.y), l = X(a.x, m.y), r = X(b.x, m.y); float ku = wm.x * w0.y, kd = wm.x * w3.y, kl = w0.x * wm.y, kr = w3.x * wm.y, km = wm.x * wm.y;
  vec3 s = (o0 * km + u * ku + d * kd + l * kl + r * kr) / (km + ku + kd + kl + kr), mn = min(o0, min(min(u, d), min(l, r))), mk = max(o0, max(max(u, d), max(l, r))), kf = mk - mn;
  // Keskinlik: çevre ortalamasından uzaklaştır, çok karşıt yerde az; komşuların aralığını pek aşmaz ki kenarda hale oluşmasın
  s += (s - (u + d + l + r) * .25) * ks * (1. - smoothstep(.25, .7, max(kf.r, max(kf.g, kf.b)))); vec3 pay = kf * .06 + .006; o = vec4(clamp(s, mn - pay, mk + pay), 1.);
}`;
export function kur(r) {
  ren = r; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  quad = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'in vec3 position; void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FS, uniforms: { t: { value: null }, rs: { value: new T.Vector2() }, os: { value: new T.Vector2() }, ks: { value: 0.3 } } }));
  { const gl = ren.getContext(), x = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); genis = !!x && !window.__ac?.az; SM.kur(ren);
    // Dört örnekli yüzey tek örneğe indirildikten sonra içeriği ve derinliği bir daha okunmaz: karta "saklama" denir. Karolu telefon kartında her karede onlarca megabaytlık boş yazma kalkar
    if (gl.invalidateFramebuffer) { const b = gl.blitFramebuffer.bind(gl); gl.blitFramebuffer = (...a) => { if (!cozul || a[8] !== gl.COLOR_BUFFER_BIT) return b(...a); /* gölge haritasının kopyası değil, yalnız örnek indirme */ gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]); b(...a); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]); }; }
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
  ren.setRenderTarget(rt); cozul = rt.samples > 0; ren.render(scene, cam); cozul = false; if (hdr) { SM.isle(rt, r2, cam, gunesI, r2 ? r2.width : W, r2 ? r2.height : H); if (!r2) { ren.getContext().gonder?.(); return; } } ren.setRenderTarget(null); const a = ren.autoClear; ren.autoClear = false; ren.render(qs, qc); ren.autoClear = a; ren.getContext().gonder?.();
}

// ---------- Duran gölgeler ----------
// Güneşin baktığı alan oyuncuyla her karede değil, üç metrede bir kayar; kayma gölge haritasının nokta aralığına oturtulur ki kenarlar titremesin
const YARI = 21, PAY = 3, hold = { x: 1e9, y: 0, z: 0, h: 0, sx: 0, sv: -1 }, cs = new T.Camera(), Z = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), C = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
let ST = null, kirli = true, asil, cozul = false; export const olc = { duran: 0, canli: 0 }; export const DURAN = 3;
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
