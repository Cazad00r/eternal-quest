// Canlılar: yaratıklar, boss'lar, köylüler ve evcil hayvanlar. Her türün ağı, kaplaması ve hareket kayıtları tek dosyadadır (insan/*.k).
// Kemik duruşu "dinlenme duruşundan sapma" olarak saklanır: kareler doğrudan karıştırılır, yerler zincir boyunca hesaplanır.
// Kaynaklar ve lisanslar LISANS-MODELLER.md içinde; dosyaları üreten araçlar araclar/canli altındadır.
import * as UF from './ufalt.js';
import * as T from '../vendor/three.module.min.js';
import { ac, get, kapla, M as MODEL, CANLI } from './model.js';
import { acHaller } from './paket.js';
import { ISIK, temel, bag, ekDoku } from './kumas.js';
const { sin, cos, min, max, abs, exp, sqrt, hypot, floor, random, PI, atan2 } = Math, TAU = PI * 2;
const yum = (v, a = 0, b = 1) => { v = max(0, min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, angD = (a, b) => ((a - b + PI) % TAU + TAU) % TAU - PI;
// Ortak hareket dosyası: insan biçimli bütün canlılar aynı kayıtları kullanır
let HAL = null, bek = null; const QK = 1 / 16000;
const halYukle = () => (bek ??= Promise.all([get('insan/haller.k').then(acHaller).then((h) => { HAL = h; dongu(HAL.klip, 22); sil(HAL.klip.gard_ok, 22, 10, 4, 12); }), ekDoku()]).catch((e) => { bek = null; throw e; }));
// Dönen kayıtlarda son kare ilkine tam oturmuyorsa aradaki fark bütün döngüye yayılır: her adımda görülen sekme kalkar
const DONGU = /^(yur|kos|dur|gard)/;
function dongu(K, n) {
  for (const ad in K) { const c = K[ad], N = c.n - 1; if (!DONGU.test(ad) || N < 3 || c.dn) continue; c.dn = true; const W = n * 4, Q = c.q, R = c.r, w = R.length / c.n, f = new Float32Array(4);
    for (let b = 0; b < W; b += 4) { let s = 0; for (let j = 0; j < 4; j++) s += Q[b + j] * Q[N * W + b + j]; s = s < 0 ? -1 : 1; for (let j = 0; j < 4; j++) f[j] = Q[b + j] * s - Q[N * W + b + j]; for (let i = 1; i <= N; i++) { const a = i * W + b; let u = 0; for (let j = 0; j < 4; j++) u += (Q[a + j] + f[j] * i / N) ** 2; u = 16000 / (sqrt(u) || 1); for (let j = 0; j < 4; j++) Q[a + j] = (Q[a + j] + f[j] * i / N) * u; } }
    for (let j = 0; j < w; j++) { const k = R[j] - R[N * w + j]; for (let i = 1; i <= N; i++) R[i * w + j] += k * i / N; } }
}
// Yarasanın uçuş kaydında kanatlar donuktu: çırpış burada kurulur. Omuz başlatır, dirsek ve parmak uçları gecikerek izler, gövde ters yönde yaylanır
function cirp(D, ad, g) {
  const c = D.klip[ad], n = D.n, N = 16, W = n * 4, w = c.r.length / c.n, Q = new Int16Array((N + 1) * W), R = new Float32Array((N + 1) * w), KOK = [[4, 20, 1, 0, 0.1], [6, 22, 0.55, 0.9, 0], [7, 23, 0.5, 1.6, 0]];
  for (let i = 0; i <= N; i++) {
    const t = i / N * TAU, f = t - 0.35 * sin(t); for (let j = 0; j < W; j++) Q[i * W + j] = c.q[j]; for (let j = 0; j < w; j++) R[i * w + j] = c.r[j]; R[i * w + 1] -= 0.07 * Math.cos(f - 0.5) * g;
    for (const [sag, sol, k, ge, u] of KOK) for (const [b0, y] of [[sag, -1], [sol, 1]]) { const h = (u + k * Math.cos(f - ge)) * g * y / 2, s = sin(h), co = cos(h); for (const b of D.alt[b0]) { const a = i * W + b * 4, x = Q[a], yy = Q[a + 1], z = Q[a + 2], v = Q[a + 3]; Q[a] = co * x - s * yy; Q[a + 1] = co * yy + s * x; Q[a + 2] = co * z + s * v; Q[a + 3] = co * v - s * z; } }
  }
  c.q = Q; c.r = R; c.n = N + 1;
}
// Kayıttaki tek kemiklik bozuk aralık (a ile b kareleri arası) iki ucundan doldurulur
function sil(c, n, k, a, b) { if (!c) return; for (let i = a + 1; i < b; i++) for (let j = 0; j < 4; j++) { const q = (i - a) / (b - a), o = k * 4 + j; c.q[i * n * 4 + o] = c.q[a * n * 4 + o] * (1 - q) + c.q[b * n * 4 + o] * q; } }
export const DOSYA = new Set('aynapence boszirh bulutvatoz camkarinca yildirimkeci zincirmaymun zirhbas zirhkol ada alpha archer ari bandit bat boar borin boss camyuru can cancrab cantas cehennem chief corvin crab deniz drowned echo efsuncu elara fenerci frostw golem greta guard horoz hugo iceg imp inek isolde kangal karga kaz keci kel1 kel2 kel3 kel4 kel5 king korsan koyun leech leviathan lord maeve mira nell ordek ordekd otto queen root sarp sazpusu scout serce seyis shadow shaman shroom silahci skel skelm spider stag tavsan tavuk tavukb toad tuzheykel warden wisp witch wolf yusuf zirhci'.split(' '));
export async function loadCanli(k) {
  if (MODEL[k]) return MODEL[k]; const [D] = await Promise.all([ac(k, false, 'c'), halYukle()]); if (MODEL[k]) return MODEL[k]; const { h } = D, [, w0, h0] = h.tex, n = h.kemik.length;
  const tex = (D.tex = new T.CompressedTexture([], w0, h0)); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; tex.wrapS = tex.wrapT = T.RepeatWrapping; kapla(tex, D.mips, w0, h0); delete D.mips;
  D.k = k; D.n = n; D.canli = true; D.p0 = Float32Array.from(h.p0.flat()); D.par = h.par; D.kay = h.kay || []; if (h.insan) { D.klip = HAL.klip; D.kat = h.kat || 1; } else D.kat = 1; D.al = h.al || {}; if (D.al.dur === 'dur_sin') D.al.dur = 'gard_sin'; /* eski kayıtta ayaklar bir karede 75 derece sıçrıyordu */
  D.alt = Array.from({ length: n }, (_, i) => { const L = [i]; for (let j = i + 1; j < n; j++) if (L.includes(h.par[j])) L.push(j); return L; }); if (!h.insan) { if (k === 'bat') for (const [ad, g] of [['dur', 0.72], ['yur', 0.86]]) cirp(D, ad, g); dongu(D.klip, n); } D.ofs = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) D.ofs[i] = D.p0[i] - (h.par[i / 3 | 0] < 0 ? 0 : D.p0[h.par[i / 3 | 0] * 3 + i % 3]);
  D.boy = 0; for (let i = 1; i < D.p.length; i += 3) D.boy = max(D.boy, D.p[i]); D.uR = { value: tex };
  const g = (D.g = new T.BufferGeometry()), A = (ad, a, s, z) => g.setAttribute(ad, new T.BufferAttribute(a, s, z)); A('position', D.p, 3); A('normal', D.nr, 4, true); A('auv', D.u, 2); A('ax', D.x, 4, true); A('skinIndex', D.b, 4); A('skinWeight', D.w, 4, true); g.setIndex(new T.BufferAttribute(D.i, 1)); g.userData.lod = h.lod; g.userData.shared = true; g.computeBoundingSphere();
  D.eski = { hip: 0, J: { head: [0, D.boy * 0.8, 0] }, headbox: [[0, 0, 0], [0, 0, 0]] }; for (const q of ['p', 'nr', 'u', 'x', 'b', 'w', 'i']) D[q] = null; return (MODEL[k] = D);
}
// Yakından bakılan türlerin ince kaplaması (insan/ince/*.d) oyun sürerken arkada, sırayla iner; yüksek kalitede ve tür göründükçe
const ISTE = [], EN = 16; let ineT = 0, iniyor = false, say = 0; export const INCE = { ac: () => true };
export function ince(k) { const D = MODEL[k]; if (!D?.canli || !D.h.ince || D.inc || say >= EN) return; say++; D.inc = 1; ISTE.push(k); }
export function inceAk(dt, bos) {
  if (iniyor || !ISTE.length || !bos || (ineT -= dt) > 0 || !INCE.ac()) return; iniyor = true; ineT = 0.7; const k = ISTE.shift(), D = MODEL[k];
  ac(k, 2, 'c').then(({ h, mips }) => { D.tex.dispose(); kapla(D.tex, mips, h.tex[1], h.tex[2]); D.inc = 2; }).catch(() => { D.inc = 0; say--; }).finally(() => { iniyor = false; });
}
CANLI.f = (k) => (DOSYA.has(k) ? loadCanli(k) : null); CANLI.kur = canliKur;

// ---------- Yüzey ----------
// ax: ortam gölgesi, parlaklık, ışıma, madde (100'e kadar metal payı, 200 üstü kıl). Kabartma, kaplamanın kendi aydınlığından çıkar
export function canliMat(r, D) {
  const m = temel(r), h = D.h; m.side = h.cift ? T.DoubleSide : T.FrontSide; const uK = { value: new T.Vector4(h.kb ?? 0.012, h.isi ?? 1, h.pr ?? 0, h.uq) };
  m.onBeforeCompile = (s) => {
    bag(s); s.uniforms.uR = D.uR; s.uniforms.uK = uK; if (h.sac) s.uniforms.uSac = { value: new T.Vector2(...h.sac) };
    s.vertexShader = 'attribute vec2 auv;attribute vec4 ax;varying vec2 vU;varying vec4 vX;varying vec3 vBp;uniform vec4 uK;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=auv/uK.w;vX=ax;vBp=position;');
    s.fragmentShader = (h.sac ? 'uniform vec2 uSac;' : '') + 'uniform sampler2D uR;uniform vec4 uK;varying vec2 vU;varying vec4 vX;varying vec3 vBp;\n' + s.fragmentShader.replace('void main() {', `${ISIK}
      vec3 kabar(vec3 n,float hx,float hy){ vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),a=cross(Y,n),b=cross(n,X);float d=dot(X,a);return normalize(abs(d)*n-sign(d)*(hx*a+hy*b)); }
      float isl(vec3 c){ return sqrt(dot(c,vec3(.3,.59,.11))); }
      void main() {`)
      .replace('#include <color_fragment>', `vec3 al=texture2D(uR,vU).rgb;float ao=vX.x,mt=vX.w<.45?min(vX.w*2.55,1.):0.,tuy=step(.7,vX.w),uz=length(vViewPosition);
        float l0=isl(al),yk=uK.x*(1.-smoothstep(9.,20.,uz));vec2 dl=vec2(0.);if(yk>.0001){ dl=vec2(isl(texture2D(uR,vU+dFdx(vU)).rgb)-l0,isl(texture2D(uR,vU+dFdy(vU)).rgb)-l0)*yk; }
        ${h.sac ? 'float sa=texture2D(uR,vU+uSac).g;if(vX.w>.55&&vX.w<.7&&sa<.42-min(.22,uz*.012)) discard;' : ''}al*=diffuseColor.rgb;diffuseColor.rgb=vec3(1.);float ro=clamp(.92-vX.y*.75+(.5-l0)*.25,.12,.97);ao=ao*ao*(1.5-.5*ao);`)
      .replace('#include <normal_fragment_maps>', (h.sac ? 'if(vX.w>.55&&vX.w<.7) { normal=normalize(vNormal);normal*=dot(normal,vViewPosition)<0.?-1.:1.; }' : '') + 'normal=kabar(normal,dl.x,dl.y);')
      .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition),Ld=reflectedLight.directDiffuse,Li=reflectedLight.indirectDiffuse;float nv=max(dot(normal,V),0.),kn=pow(1.-nv,3.);
        outgoingLight=al*(1.-mt*.85)*(Ld*mix(1.,ao,.4)+Li*ao)+parla(mix(vec3(.035),al*1.25+.05,mt),ro,normal,V,Ld,ao)*mix(1.,.45,tuy)+dolgu(al,normal,V)*ao;
        outgoingLight+=al*(Ld+Li)*kn*tuy*.55*ao;
        float is=vX.z;if(is>.01){ float a=.82+.18*sin(uT*2.3+vBp.y*5.);outgoingLight+=al*is*is*uK.y*3.2*a; }
        if(uK.z>0.)outgoingLight+=mix(al,vec3(.6,.85,1.),.5)*pow(1.-nv,1.6)*uK.z;
        outgoingLight+=totalEmissiveRadiance*(.26+1.7*pow(1.-nv,1.6)); } // vuruş ve büyü rengi gövdeyi boğmaz, hattını yakar
        #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'canli29' + (h.sac ? 's' : ''); return m;
}

// ---------- İskelet ----------
class Kemik extends T.Skeleton { constructor(y, n) { super([], []); this.y = y; this.boneMatrices = new Float32Array(n * 16); this.bones = { length: n }; } calculateInverses() {} pose() {} update() { if (this.boneTexture && this.y.yeni) { this.boneTexture.needsUpdate = true; this.y.yeni = false; } } }
function bir(A, B, i, w) { const sg = A[i] * B[i] + A[i + 1] * B[i + 1] + A[i + 2] * B[i + 2] + A[i + 3] * B[i + 3], c = min(1, abs(sg)); let s = w, u = 1 - w; if (c < 0.8) { const a = Math.acos(c), n = 1 / sin(a); s = sin(a * w) * n; u = sin(a * u) * n; } /* büyük açıda eşit hızla döner */ if (sg < 0) s = -s; const x = A[i] * u + B[i] * s, y = A[i + 1] * u + B[i + 1] * s, z = A[i + 2] * u + B[i + 2] * s, v = A[i + 3] * u + B[i + 3] * s, d = 1 / (sqrt(x * x + y * y + z * z + v * v) || 1); A[i] = x * d; A[i + 1] = y * d; A[i + 2] = z * d; A[i + 3] = v * d; }
class Durus {
  constructor(n, k) { this.q = new Float32Array(n * 4); for (let i = 3; i < n * 4; i += 4) this.q[i] = 1; this.p = new Float32Array(3 + k * 3); }
  al(o) { this.q.set(o.q); this.p.set(o.p); }
  // b duruşuna w kadar yaklaşır; L yalnız o kemikler
  kar(b, w, L) {
    if (w <= 0.002) return; const A = this.q, B = b.q; if (L) { for (const k of L) bir(A, B, k * 4, w); return; } for (let i = 0; i < A.length; i += 4) bir(A, B, i, w); for (let i = 0; i < this.p.length; i++) this.p[i] += (b.p[i] - this.p[i]) * w;
  }
}
const HB = new Map(), havuz = (n, k) => { const a = n * 100 + k; let h = HB.get(a); if (!h) HB.set(a, (h = [new Durus(n, k), new Durus(n, k)])); return h; };
// Bağlanma duruşundaki kolu aşağı sarkıtan dönüşler (sol, sağ): üst kol, ön kol
const _f = new T.Vector3(), _t = new T.Vector3(), _w = new T.Vector3(), _m = new T.Matrix4(), _g = new T.Quaternion(), _q = new T.Quaternion(), _r = new T.Quaternion(), _e = new T.Quaternion(), _E = new T.Euler(), KOLLAR = [['L', 7, 8, 0], ['R', 11, 12, 1]];
const SARK = [1, -1].map((k) => [[0.72 * k, -0.694, 0.022], [0.633 * k, -0.68, 0.369]].map((d) => new T.Quaternion().setFromUnitVectors(new T.Vector3(...d).normalize(), new T.Vector3(0, -1, 0))));
const yaz = (q, b, r, w) => { const i = b * 4, s = q[i] * r.x + q[i + 1] * r.y + q[i + 2] * r.z + q[i + 3] * r.w < 0 ? -w : w, u = 1 - w, x = q[i] * u + r.x * s, y = q[i + 1] * u + r.y * s, z = q[i + 2] * u + r.z * s, v = q[i + 3] * u + r.w * s, l = 1 / hypot(x, y, z, v); q[i] = x * l; q[i + 1] = y * l; q[i + 2] = z * l; q[i + 3] = v * l; };
export class Canli {
  constructor(k, r, sc = 1) {
    const D = (this.D = MODEL[k]), n = (this.n = D.n); this.r = r; this.X = new Durus(n, D.kay.length); this.E = new Durus(n, D.kay.length); this.Sn = new Durus(n, D.kay.length); this.yon = 0; this.hx = this.hz = 0; this.gT = 1; this.gS = 0.2; this.isk = new Kemik(this, n); this.yeni = true; this.faz = random(); this.v = 0; this.bt = random() * 9; this.sc = sc; this.by = 0; this.kos = 0; this.m = 0; this.bir = 0; this.sars = [0, 0]; this.G = new Float32Array(n * 3);
    const m = (this.ag = new T.SkinnedMesh(D.g, (r.mmat ??= canliMat(r, D)))), [n0, n1, n2] = D.h.lod, g = D.g; m.bindMode = 'detached'; m.skeleton = this.isk; m.castShadow = true; m.canli = this; const R = max(g.boundingSphere.radius, D.boy * 0.6); m.boundingSphere = new T.Sphere(new T.Vector3(0, D.boy * 0.5, 0), R * 1.5 + 0.4); m.frustumCulled = true;
    m.onBeforeShadow = () => g.setDrawRange(n0 + n1, n2); m.onAfterShadow = () => g.setDrawRange(0, n0); m.onBeforeRender = () => { const o = g.userData.orta; r.far ? g.setDrawRange(n0, n1) : o && UF.orta() ? g.setDrawRange(o[0], o[1]) : g.setDrawRange(0, n0); }; r.body.add(m);
    this.poz('dur', 0, this.X); this.Sn.al(this.X); this.isle();
  }
  ad(a) { return this.D.al[a] || a; }
  var(a) { return !!this.D.klip[this.ad(a)]; }
  sn(a) { return this.D.klip[this.ad(a)]?.sn || 1; }
  // Kaydın u (0-1) anı. Kareler arası geçiş dört komşu kareden geçen eğriyle bulunur: seyrek kayıtlar da akar
  poz(a, u, X) {
    if (X === this.X) this.ekli = false;
    const D = this.D, c = D.klip[this.ad(a)] || D.klip[this.ad('dur')]; if (!c) return X; const W = this.n * 4, N = c.n - 1, f = max(0, min(N - 1e-4, u * N)), i = f | 0, k = f - i, dn = c.dn, A = i * W, B = A + W, Z = (i ? i - 1 : dn ? N - 1 : 0) * W, V = (i + 2 <= N ? i + 2 : dn ? 1 : N) * W, k2 = k * k, k3 = k2 * k, kz = (-0.5 * k3 + k2 - 0.5 * k) * QK, k0 = (1.5 * k3 - 2.5 * k2 + 1) * QK, k1 = (-1.5 * k3 + 2 * k2 + 0.5 * k) * QK, kv = (0.5 * k3 - 0.5 * k2) * QK, q = X.q, Q = c.q, Y = c.r, w = X.p.length, a0 = i * w, b0 = a0 + w, kt = D.kat;
    for (let j = 0; j < W; j++) q[j] = Q[Z + j] * kz + Q[A + j] * k0 + Q[B + j] * k1 + Q[V + j] * kv; for (let j = 0; j < w; j++) X.p[j] = (Y[a0 + j] * (1 - k) + Y[b0 + j] * k) * kt; return X;
  }
  // Döngüdeki kayıt: t saniye
  don(a, t, X) { const s = this.sn(a); return this.poz(a, (t / s) % 1, X); }
  gecis(sn) { this.E.al(this.Sn); this.gT = 0; this.gS = sn; }
  // Bedene özgü sabit duruş farkı (iri kollar gövdeye girmesin, kambur dursun)
  ekle(y) { const L = this.D.h.ek; if (!L || (y < 0) !== !!this.ekli) return; this.ekli = y > 0; for (let i = 0; i < L.length; i++) { const [b, x, yy, z, a] = L[y > 0 ? i : L.length - 1 - i]; this.cevir(this.D.alt[b], x, yy, z, a * y); } }
  // Listedeki kemikleri dünya ekseni çevresinde döndürür
  cevir(L, x, y, z, a) { if (abs(a) < 0.001 || !L) return; const h = a / 2, s = sin(h), w1 = cos(h), x1 = x * s, y1 = y * s, z1 = z * s, q = this.X.q; for (const k of L) { const i = k * 4, x2 = q[i], y2 = q[i + 1], z2 = q[i + 2], w2 = q[i + 3]; q[i] = w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2; q[i + 1] = w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2; q[i + 2] = w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2; q[i + 3] = w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2; } }
  // Zincir boyunca paylaşılan dönüş (boyun, gövde, kuyruk)
  zincir(ad, x, y, z, a) { const Z = this.D.h.uz?.[ad]; if (!Z || abs(a) < 0.002) return; for (const k of Z) this.cevir(this.D.alt[k], x, y, z, a / Z.length); }
  isle() {
    this.ekle(1); const D = this.D, { par, ofs, p0, kay } = D, q = this.X.q, P = this.X.p, B = this.isk.boneMatrices, G = this.G; let kk = 0;
    for (let b = 0, j = 0; b < this.n; b++, j += 4) {
      const x = q[j], y = q[j + 1], z = q[j + 2], w = q[j + 3], l = 2 / (x * x + y * y + z * z + w * w), a = b * 16, x2 = x * l, y2 = y * l, z2 = z * l, xx = x * x2, yy = y * y2, zz = z * z2, xy = x * y2, xz = x * z2, yz = y * z2, wx = w * x2, wy = w * y2, wz = w * z2, c = b * 3, u = par[b];
      B[a] = 1 - yy - zz; B[a + 1] = xy + wz; B[a + 2] = xz - wy; B[a + 4] = xy - wz; B[a + 5] = 1 - xx - zz; B[a + 6] = yz + wx; B[a + 8] = xz + wy; B[a + 9] = yz - wx; B[a + 10] = 1 - xx - yy; B[a + 15] = 1;
      let ox = ofs[c], oy = ofs[c + 1], oz = ofs[c + 2]; if (kay[kk] === b) { const e = 3 + kk++ * 3; ox += P[e]; oy += P[e + 1]; oz += P[e + 2]; }
      if (u < 0) { G[c] = P[0] + ox; G[c + 1] = P[1] + oy; G[c + 2] = P[2] + oz; } else { const e = u * 16, f = u * 3; for (let i = 0; i < 3; i++) G[c + i] = G[f + i] + B[e + i] * ox + B[e + 4 + i] * oy + B[e + 8 + i] * oz; }
      const px = p0[c], py = p0[c + 1], pz = p0[c + 2]; for (let i = 0; i < 3; i++) B[a + 12 + i] = G[c + i] - B[a + i] * px - B[a + 4 + i] * py - B[a + 8 + i] * pz;
    } this.yeni = true; if (this.TK) for (const [o, b, M] of this.TK) o.matrix.fromArray(B, b * 16).multiply(M);
  }
  // Bedene takılan parça (alet, şapka, yük): kemikle birlikte gider. M: parçanın dinlenme duruşundaki yeri
  tak(o, b, M) { this.sok(o); (this.TK ??= []).push([o, b, M]); o.matrixAutoUpdate = false; this.r.body.add(o); return o; }
  sok(o) { if (this.TK) this.TK = this.TK.filter((t) => t[0] !== o); o.removeFromParent(); }
  // Avuç çerçevesi: y ekseni kavranan sapın yönü. egim: sapı parmak yönüne yatırır
  avuc(y = 'R', egim = 0, don = 0) {
    const b = y === 'R' ? 13 : 9, p = this.D.p0, k = y === 'R' ? -1 : 1, s = 0.085; _f.set(0.615 * k, -0.722, 0.317); _t.set(-0.152 * k, 0.286, 0.946); _w.crossVectors(_f, _t).normalize(); _t.crossVectors(_w, _f);
    const M = new T.Matrix4().makeBasis(_f, _t, _w); M.setPosition(p[b * 3] + _f.x * s, p[b * 3 + 1] + _f.y * s, p[b * 3 + 2] + _f.z * s); if (egim) M.multiply(_m.makeRotationZ(-egim)); if (don) M.multiply(_m.makeRotationY(don)); return M;
  }
  // Bir kemiğin dünyadaki yeri (o: kemiğin dinlenme çerçevesinde kayma)
  yer(b, v, o) { const B = this.isk.boneMatrices, a = b * 16, p = this.D.p0, x = p[b * 3] + (o?.[0] || 0), y = p[b * 3 + 1] + (o?.[1] || 0), z = p[b * 3 + 2] + (o?.[2] || 0); v.set(B[a] * x + B[a + 4] * y + B[a + 8] * z + B[a + 12], B[a + 1] * x + B[a + 5] * y + B[a + 9] * z + B[a + 13], B[a + 2] * x + B[a + 6] * y + B[a + 10] * z + B[a + 14]); return this.ag.localToWorld(v); }
  basYeri(v) { const b = this.D.h.bas ?? 0; return this.yer(b, v, this.D.h.yuz); }
  // Yer değiştirme: gerçek hıza göre yürüyüş ve koşu; adım uzunluğu kayıttakiyle eşlenir, ayak kaymaz
  yuru(dt, v, X, Y) {
    const D = this.D, y = D.klip[this.ad('yur')], k = D.klip[this.ad('kos')], s = this.sc * D.kat; this.v += (v - this.v) * (1 - exp(-10 * dt)); v = this.v; const m = (this.m += ((v > 0.12 ? 1 : 0) - this.m) * (1 - exp(-9 * dt))); if (m < 0.01 || !y) return 0;
    const vy = (y.v || 1) * s, vk = k ? (k.v || 3) * s : 0, w = k ? yum(v, vy * 1.25, max(vy * 1.5, vk * 0.72)) : 0, L = (vy * y.sn) * (1 - w) + (k ? vk * k.sn * w : 0), f = max(D.h.uc && this.ad('yur') === 'yur' && y.sn < 1 ? 0.8 / y.sn : 0, min(3.4 / sqrt(this.sc), v / max(0.05, L))); /* uçan, yavaşlarken de kanat çırpar */ const f0 = this.faz; this.faz += dt * f * (this.geri ? -1 : 1); const n = D.h.ayakSay || 2; if (floor(f0 * n) !== floor(this.faz * n)) this.adim = true; this.faz -= floor(this.faz); this.kos = w;
    this.poz(w > 0.5 ? 'kos' : 'yur', this.faz, Y); if (w > 0.02 && w < 0.98) { const Z = this.Z ??= new Durus(this.n, D.kay.length); this.poz(w > 0.5 ? 'yur' : 'kos', this.faz, Z); Y.kar(Z, w > 0.5 ? 1 - w : w); } X.kar(Y, m); return m;
  }
  // Bekleyiş: arada bir başka bir oyalanma kaydı girer
  bekle(dt, X, Y, sakin, gard) {
    this.bt += dt; const a = gard && this.var('gard') ? 'gard' : 'dur'; if (a !== this.ba) { if (this.ba) this.gecis(0.3); this.ba = a; } this.don(a, this.bt, X); const O = this.D.h.oyala; if (!O) return;
    if (this.oy) { this.ot += dt; const s = this.sn(this.oy); if (!sakin) this.ot = max(this.ot, s - 0.3); if (this.ot >= s) { this.oy = null; this.ob = 3 + random() * 7; } else { this.poz(this.oy, this.ot / s, Y); X.kar(Y, yum(this.ot, 0, 0.4) * yum(s - this.ot, 0, 0.4)); } }
    else if (sakin && (this.ob = (this.ob ?? random() * 6) - dt) <= 0) { this.oy = O[random() * O.length | 0]; this.ot = 0; }
  }
  // Karışım bitince: yumuşak geçişin kalanı
  son(dt) { if (this.gT < this.gS) { this.gT += dt; this.X.kar(this.E, 1 - yum(this.gT / this.gS)); } this.Sn.al(this.X); }
  // Vuruşun hızı değdiği anda kesilmez, kaydın kendi hızına sönerek iner
  sav(dt, hiz) { this.vh = hiz + (max(hiz, this.vh || 0) - hiz) * exp(-16 * dt); }
  // Düşman: oyunun durumundan duruş. o: { t oyun saati, hx,hz bakılacak yer }
  dusman(e, dt, o) {
    const r = this.r;
    const D = this.D, h = D.h, X = this.X, Y = havuz(this.n, D.kay.length)[0], st = e.st, pre = st === 'wind', act = st === 'act', roar = e.roar > 0 && st === 'rec', ph = e.at?.p || 'stab', dx = e.x - (this.ox ?? e.x), dz = e.z - (this.oz ?? e.z); this.ox = e.x; this.oz = e.z; const L = hypot(dx, dz), yer = st === 'chase' || st === 'idle' || st === 'back', v = dt > 0 && L < 2.5 && yer ? min(12, L / dt) : 0;
    const b = r.body; let sq = 1;
    if (st !== this.st) { if (st === 'dead') { this.gecis(0.12); this.ok = null; } else if (st === 'wind' || st === 'stun' || (st === 'rec' && roar)) this.gecis(st === 'wind' ? 0.16 : 0.1); else if (!act && st !== 'rec' && this.st) this.gecis(0.24); this.st = st; if (st === 'wind') { const K = h.vur?.[ph] || h.vur?.x; this.ok = K && (Array.isArray(K[0]) ? K[random() * K.length | 0] : K); this.vt = 0; } if (st === 'dead') this.ol = this.var('olum2') && random() < 0.5 ? 'olum2' : 'olum'; }
    if (st === 'dead') { if (h.uc) b.position.y = h.uc * (1 - min(1, e.t * 1.7) ** 2); if (this.var(this.ol)) { const s = this.sn(this.ol); this.poz(this.ol, min(1, e.t * max(h.olHiz || 1.15, s / 1.4) / s), X); } else { const f = min(1, e.t * 2.6); b.rotation.z = f * f * (h.yat ?? 1.5) * (e.spin > 0 ? 1 : -1); b.position.y = (h.yatY || 0) * f; } this.son(dt); this.isle(); return; }
    // Yana dolanırken gövde gittiği yöne döner, baş avında kalır; geri çekilirken adımlar tersine işler
    { const q = 1 - exp(-9 * dt); this.hx += (v && dt ? dx / dt - this.hx : -this.hx) * q; this.hz += (v && dt ? dz / dt - this.hz : -this.hz) * q; let a = 0; if (v && hypot(this.hx, this.hz) > 0.3 && !D.k.includes('crab')) { a = angD(atan2(this.hx, this.hz), e.yaw ?? e.dir); if (abs(a) > (this.geri ? 1.7 : 2.1)) { this.geri = true; a -= PI * Math.sign(a); } else this.geri = false; a = max(-1.2, min(1.2, a)); } else if (!v) this.geri = false; this.yon += (a - this.yon) * (1 - exp(-(yer ? 6 : 14) * dt)); }
    b.rotation.set(0, abs(this.yon) > 0.004 ? this.yon : 0, 0); this.bekle(dt, X, Y, st === 'idle' && !(v > 0.1), st !== 'idle' && st !== 'back'); const m = this.yuru(dt, v, X, Y);
    if (e.hop > 0 && this.var('sic')) { if (!(this.hopQ > 0)) this.gecis(0.09); this.poz('sic', 0.1 + e.hopQ * 0.8, Y); X.kar(Y, 1); } else if (h.hop && !(e.hop > 0) && this.hopQ > 0) this.gecis(0.12); this.hopQ = e.hop;
    // Saldırı: gerilir, bekler, vurur. Kaydın vuruş anı, oyunun hasar anıyla aynı kareye düşer
    const K = this.ok; if (K && (pre || act || (st === 'rec' && !roar && !e.down))) {
      const [ad, ger, an, bit = 1] = K, sn = this.sn(ad); let u, w = 1; if (pre) { const q = min(1, e.t / e.dur); u = q < 0.52 ? ger * yum(q / 0.52) : q < 0.73 ? ger + (an - ger) * 0.06 * yum((q - 0.52) / 0.21) : ger + (an - ger) * (0.06 + 0.94 * ((q - 0.73) / 0.27) ** 1.6); w = yum(e.t, 0, min(0.16, e.dur * 0.4)); if (dt > 0) this.vh = max(0, (u - this.vt) / dt); this.vt = u; } else if (act) { const son = an + (bit - an) * 0.35; this.sav(dt, min(1 / sn, max(0, son - this.vt) / max(0.03, (e.at?.lunge || 0.3) - e.t))); u = this.vt = min(son, this.vt + this.vh * dt); } else { this.sav(dt, (h.vurHiz || 1) / sn); u = this.vt = min(bit, this.vt + this.vh * dt); w = 1 - yum((u - an) / max(0.02, bit - an), 0.55, 1); if (u >= bit) { this.ok = null; w = 0; } }
      if (this.var(ad)) { this.poz(ad, u, Y); X.kar(Y, w); } if (pre && e.dur > 0.5) { const q = e.t / e.dur; if (q > 0.45 && q < 0.8) this.zincir('govde', 1, 0, 0, sin(e.t * 52) * 0.02); }
    } else if (roar && this.var('kukre')) { this.kt = (this.kt || 0) + dt; this.poz('kukre', min(1, e.t / max(0.5, e.dur || 1.2)), Y); X.kar(Y, yum(e.t, 0, 0.15) * yum((e.dur || 1.2) - e.t, 0, 0.25)); }
    if (st === 'stun') { if (e.down && this.var('yere')) { this.poz('yere', min(1, e.t / this.sn('yere')), Y); X.kar(Y, yum(e.t, 0, 0.08) * yum(e.dur - e.t, 0, 0.28)); } else if (e.down) { const f = yum(e.t, 0, 0.16) * yum(e.dur - e.t, 0, 0.28); b.rotation.z = f * (h.yat ?? 1.4) * (e.spin > 0 ? 1 : -1); b.position.y = (h.yatY || 0) * f; } else { this.zincir('govde', 0, 0, 1, sin(e.t * 5.5) * 0.14); this.zincir('boyun', 1, 0, 0, 0.45); this.zincir('boyun', 0, 0, 1, sin(e.t * 7) * 0.3); } }
    this.son(dt);
    // Bakış: baş ve boyun oyuncuya döner, gövde gitmeye devam eder
    { const bak = o.bx != null && st !== 'stun' && !roar ? angD(atan2(o.bx - e.x, o.bz - e.z), (e.yaw ?? e.dir) + this.yon) : 0, y = abs(bak) < 1.9 && (st !== 'idle' || o.d < 9) ? max(-0.75, min(0.75, bak)) : 0; this.by += (y - this.by) * (1 - exp(-7 * dt)); this.zincir('boyun', 0, 1, 0, this.by * (h.bakis ?? 0.8)); }
    // Yediği darbe: gövde vuruşun geldiği yöne savrulur, sönerek döner
    if (e.fl > 0.01 && !e.down) { const f = e.fl * (e.c.big ? 0.16 : 0.5), a = (e.hitD || 0); this.zincir('govde', cos(a), 0, -sin(a), f); this.zincir('boyun', cos(a), 0, -sin(a), -f * 0.7); if (!pre) b.rotation.x += -cos(a) * f * 0.12; }
    if (h.kuyruk && m < 0.5) this.zincir('kuyruk', 0, 1, 0, sin(o.t * 2.1 + e.hx) * 0.25);
    if (h.uc) { this.hv = (this.hv || 0) + dt; const y = (pre ? 0.22 * yum(e.t / e.dur) : act || (st === 'rec' && e.t < 0.35) ? -0.4 : 0) - (st === 'stun' ? 0.45 : 0); this.uy = (this.uy || 0) + (y - (this.uy || 0)) * (1 - exp(-(act ? 16 : 8) * dt)); b.position.y = h.uc + sin(this.hv * 2.2 + e.hx) * 0.09 + this.uy; } else b.position.y = (e.hop || 0) / (r.root.scale.y || 1);
    if (h.hop && e.hop > 0) sq = 1.05; else if (h.hop && pre) sq = 1 - 0.1 * yum(e.t / e.dur); this.sq = (this.sq || 1) + (sq - (this.sq || 1)) * (1 - exp(-18 * dt)); b.scale.set(2 - this.sq, this.sq, 2 - this.sq); this.isle();
  }
  // Oyunun eklem açılarıyla verilen iş duruşu (kollar aşağı sarkarken sıfır): gövde ve baş kaydın üstüne eklenir, kollar bu açılara w kadar gider
  pozla(P, w) {
    const X = this.X, q = X.q, k2 = [1, 0, 0, 0, 1, 0, 0, 0, 1]; for (const [ad, z] of [['torso', 'govde'], ['head', 'boyun']]) if (P[ad]) for (let i = 0; i < 3; i++) if (P[ad][i]) this.zincir(z, k2[i * 3], k2[i * 3 + 1], k2[i * 3 + 2], P[ad][i] * w);
    _g.fromArray(q, 12);
    for (const [y, u, b, k] of KOLLAR) {
      const a = P['arm' + y], c = P['fore' + y]; if (!a && !c) continue; const e = P['el' + y];
      _q.copy(_g); if (a) _q.multiply(_e.setFromEuler(_E.set(a[0], a[1] || 0, a[2] || 0))); yaz(q, u, _r.copy(_q).multiply(SARK[k][0]), w); if (c) _q.multiply(_e.setFromEuler(_E.set(c[0], c[1] || 0, c[2] || 0)));
      yaz(q, b, _r.copy(_q).multiply(SARK[k][1]), w); if (e) _q.multiply(_e.setFromEuler(_E.set(e[0], e[1] || 0, e[2] || 0))); yaz(q, b + 1, _r.copy(_q).multiply(SARK[k][1]), w);
    }
  }
  // Köylü: bekler, yürür, konuşur, işini yapar. o: { v hız, klip kayıt adı, u kaydın anı, poz iş duruşu, hizli duruş çabukluğu, bak başın döneceği açı }
  koylu(dt, o) { if (!this.D.g.userData.ost) this.orta(); this.koylu2(dt, o); }
  koylu2(dt, { v = 0, klip, u, poz, hizli = 9, bak = 0, sakin = true }) {
    const X = this.X, Y = havuz(this.n, this.D.kay.length)[0], k = klip || ''; if (k !== this.kip) { if (this.kip != null) this.gecis(0.4); this.kip = k; this.kt = 0; this.ba = null; } this.kt += dt; dt = min(dt, 0.1);
    if (k) u != null ? this.poz(k, u, X) : this.don(k, this.kt, X); else { this.bekle(dt, X, Y, sakin && !poz && v < 0.1 && this.D.al.dur !== 'dur_asa', false); } this.yuru(dt, v, X, Y);
    const w = (this.pw = (this.pw || 0) + ((poz ? 1 : 0) - (this.pw || 0)) * min(1, dt * 7)); if (poz) { const Q = (this.PP ??= {}), f = min(1, dt * hizli); for (const a in poz) if (Array.isArray(poz[a])) { const t = poz[a], c = (Q[a] ??= w < 0.1 ? [t[0], t[1] || 0, t[2] || 0] : [0, 0, 0]); for (let i = 0; i < 3; i++) c[i] += ((t[i] || 0) - c[i]) * f; } for (const a in Q) if (!poz[a]) for (let i = 0; i < 3; i++) Q[a][i] *= 1 - f; }
    if (w > 0.01) this.pozla(this.PP, w * w * (3 - 2 * w)); else this.PP = null; this.son(dt); this.by += (max(-1, min(1, bak)) - this.by) * (1 - exp(-5 * dt)); if (abs(this.by) > 0.01) { this.zincir('govde', 0, 1, 0, this.by * 0.3); this.zincir('boyun', 0, 1, 0, this.by * 0.7); } this.isle();
  }
  // İlk kez görünen türün orta ayrıntısı arkada hazırlanır
  orta() { const u = this.D.g.userData; if (u.ost) return; u.ost = 1; UF.iste(this.D.g, 0, this.D.h.lod[0], 0.005 * max(1, min(2, this.D.boy)), (a, n) => { u.orta = [a, n]; }); }
  // Havuzdan yeniden çıkan yaratık: önceki ölümünden iz kalmaz
  sifir() { this.orta(); this.st = this.ba = this.oy = this.ok = this.ox = null; this.gT = this.gS; this.v = this.m = this.kos = this.by = this.bir = 0; this.hopQ = 0; const b = this.r.body; b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); b.scale.setScalar(1); this.yon = this.hx = this.hz = this.uy = 0; this.sq = 1; this.poz('dur', random(), this.X); this.Sn.al(this.X); this.isle(); }
  birak() { this.ag.removeFromParent(); this.isk.boneTexture?.dispose(); this.isk.boneTexture = null; }
}
// Oyunun yaratık kurucusu: eski modellerle aynı alanları taşıyan gövde
function canliKur(r, k, sc = 1, o = {}) { Object.assign(r, o); r.look = k; r.hip = 0; r.boyu = MODEL[k].boy * sc; r.canli = new Canli(k, r, sc); r.root.scale.setScalar(sc); r.head = true; return r; }
