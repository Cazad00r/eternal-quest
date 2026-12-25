// Hazır kaplamalı modeller: dosyadan okunur, oyunun iskeletine bağlanır.
// Kuşanılan zırh, başlık ve çizme parçaları modelin yüzeyine göre yeniden ölçülüp üstüne oturtulur.
import * as T from '../vendor/three.module.min.js';
import { modelShader, dyeShader } from './skin.js';
import { indir } from './indir.js';
import { ac as cozucu, acy, acCanli } from './paket.js';
const { sin, cos, atan2, min, max, abs, hypot, PI, floor, round } = Math, TAU = PI * 2;
export const M = {};

// ---------- Dosya ----------
// Model ve kaplaması tek sıkıştırılmış dosyada durur (araclar/paket/paket.mjs). Kaplama ekran kartının doğrudan okuduğu biçimdedir:
// açılmış resmin sekizde biri kadar yer tutar. Bu yüzden bütün yaratıklar açılışta yüklenir ve oyun boyunca bellekte kalır
export const get = (url) => indir(url);
// Dosyayı işçi açar (en çok iki çekirdek); işçi kurulamazsa aynı hesap burada yapılır
const IS = []; let isN = 0, sira = 0; const bek = new Map();
let isT = 0; const isBirak = () => { if (bek.size) { isT = setTimeout(isBirak, 20000); return; } for (const w of IS) w.terminate(); IS.length = 0; };
function isci() {
  clearTimeout(isT); const AC = window.__ac; if (AC?.yalin) { if (!AC.bitti) return; isT = setTimeout(isBirak, 20000); } if (IS.length || isN < 0) return; // iPhone açılışta işçisiz, denenmiş yoldan gider. Oyun açıldıktan sonra inen kaplamaları tek işçi açar ki oyun beklemesin; yirmi saniye boş kalınca kapanır
  try { for (let i = 0; i < (AC?.yalin ? 1 : min(2, max(1, (navigator.hardwareConcurrency || 2) - 1))); i++) { const w = new Worker(new URL('./isci.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data: [id, D, e] }) => { const q = bek.get(id); bek.delete(id); if (e) q?.no(new Error(e)); else q?.ok(D); }; w.onerror = (e) => { e.preventDefault?.(); isN = -1; for (const q of bek.values()) q.no(new Error('işçi')); bek.clear(); }; IS.push(w); } } catch { isN = -1; }
}
export const isciler = () => (isN < 0 ? 0 : IS.length);
export async function ac(k, yalniz, yeni) {
  const z = await get(yalniz === 2 ? `insan/ince/${k}.d` : `insan/${k}.${yeni ? 'k' : 'm'}`); if (!AK.kind) { const x = AK.ren.extensions; AK.kind = x.has('WEBGL_compressed_texture_etc') ? 'etc' : x.has('WEBGL_compressed_texture_s3tc') && x.has('WEBGL_compressed_texture_s3tc_srgb') ? 'bc' : 'duz'; }
  isci(); if (isN >= 0 && IS.length) try { return await new Promise((ok, no) => { const id = ++sira, t = setTimeout(() => { if (bek.delete(id)) no(new Error('işçi yavaş')); }, 15000); bek.set(id, { ok: (D) => { clearTimeout(t); ok(D); }, no }); IS[id % IS.length].postMessage([id, z, AK.kind, yalniz, yeni]); }); } catch { isN = -1; }
  return (yeni === 'c' ? acCanli : yeni ? acy : cozucu)(z, AK.kind, yalniz);
}
export const YENI = { f: null }, CANLI = { f: null }; // seçilebilir savaşçılar beden.js ile gelir
export async function loadModel(k) {
  if (M[k]) return M[k]; if (YENI.f?.(k)) { await YENI.f(k); return M[k]; } const c0 = CANLI.f?.(k); if (c0) return c0; const D = await ac(k); if (M[k]) return M[k]; const { h } = D, [, w0, h0] = h.tex, tex = new T.CompressedTexture([], w0, h0); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping; kapla(tex, D.mips, w0, h0); delete D.mips;
  D.k = k; D.tex = tex; for (const f in D.F) D.F[f] = field(D.F[f]); return (M[k] = D);
}
export const AK = { ren: null, kind: '' };
// Karta geçince ana bellekteki kopya bırakılır
export function kapla(tex, mips, w0, h0) {
  const K = AK.kind;
  tex.mipmaps = mips; tex.format = K === 'etc' ? T.RGB_ETC2_Format : K === 'bc' ? T.RGB_S3TC_DXT1_Format : T.RGBAFormat; if (K === 'duz') tex.isCompressedTexture = false, tex.isDataTexture = true, tex.image = mips[0];
  tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true; tex.onUpdate = () => { if (window.__ac?.gpu) return; tex.mipmaps = []; if (tex.isDataTexture) tex.image = { width: w0, height: h0, data: null }; };
}
// Yüzey tablosunun okunması: açı ve yükseklikten uzaklık
function field({ G, NA, y0, y1, ny }) {
  const at = (g, i, j) => g[max(0, min(ny - 1, j)) * NA + (i + NA) % NA];
  return (a, y) => { const u = ((a / TAU) % 1 + 1) % 1 * NA, v = max(0, min(ny - 1, (y - y0) / (y1 - y0) * (ny - 1))), i = floor(u), j = floor(v), p = u - i, q = v - j; return (at(G, i, j) * (1 - p) + at(G, i + 1, j) * p) * (1 - q) + (at(G, i, j + 1) * (1 - p) + at(G, i + 1, j + 1) * p) * q; };
}
// Ekran kartı belleği silinip geri geldiğinde kaplamalar dosyadan yeniden okunur
export async function tazele() { for (const k in M) if (!M[k].yeni) { const { h, mips } = await ac(k, M[k].inc === 2 ? 2 : true, M[k].canli && 'c'); kapla(M[k].tex, mips, h.tex[1], h.tex[2]); } }
// Yaratık ve köylülerin ağı ekran kartındadır ve hepsi onu paylaşır; dosyadan açılan diziler bırakılır.
// Savaşçılarınki kalır: kuşanılan zırhın altı her giyinişte yeniden ölçülür
export function modelBirak(tut) { for (const k in M) { const D = M[k]; if (tut(k) || !D.g || D.bos || D.canli) continue; D.bos = true; for (const n of ['p', 'nr', 'u', 'b', 'w', 'i', 'm', 'z']) D[n] &&= n === 'm' ? true : null; } }
// Hepsini altışar altışar yükler; on(pay) ilerlemeyi bildirir
export async function loadAll(L, on) { let i = 0, d = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < L.length) { await loadModel(L[i++]); on?.(++d / L.length); } })); }

// ---------- İskelet ----------
// Kumaşı boyanabilen modellerin ana kumaş rengi: renk seçimi yalnız bu tonu değiştirir. Listede olmayanlarda yeşil tonlar boyanır
const BOYA = { kristal: '#3a4394', run: '#31423f', kor: '#6e1a18', bozkirok: '#8e2420', keskin: '#4a4a48' };
const V = (a) => new T.Vector3(...a), DN = new T.Vector3(0, -1, 0), turnTo = (d) => new T.Quaternion().setFromUnitVectors(DN, d.clone().normalize());
export const modelMat = (r, k) => { const m = new T.MeshLambertMaterial({ map: M[k].tex, side: T.DoubleSide }); m.emissive = r.mat.emissive; Object.defineProperty(m, 'emissiveIntensity', { get: () => r.mat.emissiveIntensity, set() {} }); const own = !!M[k].m, lava = k === 'cehennem', key = r.dye && BOYA[k], kind = `${+own}${+lava}${r.dye ? (key ? 2 : 1) : 0}`; m.onBeforeCompile = (s) => { modelShader(s, lava, own); if (r.dye) dyeShader(s, r.dye, new T.Vector2(key ? 9 : M[k].h.hip + M[k].h.J.head[1], k === 'savasci' ? 0.85 : 0), key && new T.Color(key)); }; m.customProgramCacheKey = () => 'model' + kind; return m; };
// Boş iskelet: uzuvlar aşağı sarkarken eklem yerleri. bind, modelin kendi duruşundaki dönüşlerdir
export function skeleton(r, k) {
  const { h } = M[k], J = {}, g = (p, v) => { const o = new T.Group(); o.position.copy(v); p.add(o); return o; }, B = (r.bind = {}); for (const n in h.J) J[n] = V(h.J[n]);
  r.hip = h.hip; r.body.position.y = h.hip; r.torso = g(r.body, new T.Vector3()); r.head = g(r.torso, J.head); r.cape = g(r.torso, J.cape || new T.Vector3(0, J.armL.y - 0.02, M[k].F.torso ? -M[k].F.torso(PI, J.armL.y - 0.05) - 0.02 : -0.12));
  for (const S of ['R', 'L']) {
    const up = J['fore' + S].clone().sub(J['arm' + S]), lo = J['hand' + S].clone().sub(J['fore' + S]), Qa = turnTo(up), Qf = turnTo(lo);
    r['arm' + S] = g(r.torso, J['arm' + S]); r['fore' + S] = g(r['arm' + S], new T.Vector3(0, -up.length(), 0)); B['arm' + S] = Qa; B['fore' + S] = Qa.clone().invert().multiply(Qf);
    // Bacakta yalnızca yana açıklığın bir bölümü alınır; taban yere düz basmayı sürdürür
    const th = J['shin' + S].clone().sub(J['leg' + S]), sh = J['foot' + S].clone().sub(J['shin' + S]), roll = (d, q) => new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), atan2(d.x, -d.y) * q), Qt = roll(th, 0.72), Qs = roll(sh, 0.5);
    r['leg' + S] = g(r.body, J['leg' + S]); r['shin' + S] = g(r['leg' + S], th.clone().applyQuaternion(Qt.clone().invert())); B['leg' + S] = Qt; B['shin' + S] = Qt.clone().invert().multiply(Qs);
    if (h.toe) { const f = (r['foot' + S] = g(r['shin' + S], sh.clone().applyQuaternion(Qs.clone().invert()))); B['foot' + S] = Qs.clone().invert(); r['shin' + S].ankle = f; r.sole = { up: h.hip + J['foot' + S].y, toe: h.toe * 0.8, heel: h.heel * 0.8 }; }
    // Yüzey tablolarının eksenleri tam aşağı bakar; zırh parçası oradan dinlenme duruşuna çevrilir
    r.fit ??= {}; r.fit['leg' + S] = Qt.clone().invert().multiply(turnTo(th)); r.fit['shin' + S] = Qs.clone().invert().multiply(turnTo(sh)); r.len ??= {}; r.len['arm' + S] = up.length(); r.len['fore' + S] = lo.length(); r.len['shin' + S] = sh.length();
  }
  r.weapon = g(r.foreR, new T.Vector3(0, -r.len.foreR, 0)); r.shield = g(r.foreL, new T.Vector3(0.09, -r.len.foreL * 0.6, 0));
  // Asa: elde z ekseni boyunca uzanır (kılıçlarla aynı), böylece vuruş duruşları ortaktır
  if (J.weapon) { const d = new T.Vector3(-0.08, 1.45, 0.3).normalize(), y = new T.Vector3(0, 0, -1).addScaledVector(d, d.z).normalize(), W = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(d), y, d)); B.weapon = turnTo(J.handR.clone().sub(J.foreR)).invert().multiply(W); }
}
// Hayvan iskeleti: eklem yerleri ve hangi parçaya bağlı oldukları dosyadan gelir. Çok bacaklılarda her bacak kendi yönünde açılır
function critter(r, k) {
  const { h } = M[k], P = h.P, w = { body: new T.Vector3() }; r.hip = h.hip; r.body.position.y = h.hip; r.bind = {};
  for (const n of h.bones) {
    const at = V(h.J[n] || [0, 0, 0]), p = P[n] || 'body', g = (r[n] = new T.Group()); w[n] = at; const yaw = h.yaw?.[n];
    if (yaw != null) { const b = new T.Group(); b.position.copy(at).sub(w[p]); b.rotation.y = yaw; r[p].add(b); b.add(g); }
    else { g.position.copy(at).sub(w[p]); const q = p[0] === 'u' && h.yaw?.[p]; if (q) g.position.applyAxisAngle(new T.Vector3(0, 1, 0), -q); r[p].add(g); }
  }
  if (h.yaw) r.legs = Object.keys(h.yaw).map((n, i) => [r[n], r['d' + n.slice(1)], i]);
}
// Yontulmuş köylü ve düşmanlar (araclar/yontu): iskeleti dosyadan gelen hazır model
export function sculpted(r, k, sc = 1, o = {}) { if (M[k].canli) return CANLI.kur(r, k, sc, o); r.look = k; (M[k].h.P ? critter : skeleton)(r, k); r.bones = M[k].h.bones.slice(); Object.assign(r, o); attach(r, k); r.root.scale.setScalar(sc); return r; }
// Ekranın dışında kalan gövde çizilmesin diye hareketleri de kapsayan geniş bir küre verilir
export function kure(m, r) { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); m.frustumCulled = true; m.boundingSphere = new T.Sphere(new T.Vector3(0, r.hip || 0.8, 0), g.boundingSphere.radius * 1.6 + 0.6); }
// Modelin ağını iskelete bağlar. press: kuşanılan parçanın altında kalan yerler içeri bastırılır
export function attach(r, k, press, gizle = 0) {
  const D = M[k], { h } = D, root = r.root, keep = r.bones.map((n) => r[n].quaternion.clone()), bp = r.body.position.clone(), bq = r.body.quaternion.clone(), rp = root.position.clone(), rq = root.quaternion.clone(), rs = root.scale.clone();
  let p = D.p, g = !press && !gizle && D.g; if (press) { p = D.p.slice(); for (let i = 0; i < p.length; i += 3) { const v = i / 3 * 4; if (D.w[v] > 120) press(p, i, h.bones[D.b[v]]); } }
  if (!g) { g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(D.nr, 3, true)); g.setAttribute('uv', new T.BufferAttribute(D.u, 2, true)); g.setAttribute('skinIndex', new T.BufferAttribute(D.b, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(D.w, 4, true)); const cut = sakla(D, gizle); g.setIndex(new T.BufferAttribute(cut.i, 1)); g.userData.lod = cut.lod; if (D.m) g.setAttribute('aM', new T.BufferAttribute(D.m, 2, true)); if (!press && !gizle) (D.g = g).userData.shared = true; }
  root.position.set(0, 0, 0); root.quaternion.identity(); root.scale.setScalar(1); r.body.position.set(0, r.hip, 0); r.body.quaternion.identity(); r.bones.forEach((n) => r[n].quaternion.copy(r.bind[n] || new T.Quaternion())); root.updateMatrixWorld(true);
  const [n0, n1, n2] = g.userData.lod || h.lod, up = new T.Matrix4().makeTranslation(0, r.hip, 0), m = new T.SkinnedMesh(g, (r.mmat ??= modelMat(r, k))), L = h.bones.map((n) => r[n]); m.castShadow = true; kure(m, r); g.setDrawRange(0, n0);
  m.onBeforeShadow = () => g.setDrawRange(n0 + n1, n2); m.onAfterShadow = () => g.setDrawRange(0, n0); m.onBeforeRender = () => { r.far ? g.setDrawRange(n0, n1) : g.setDrawRange(0, n0); };
  root.add(m); m.bind(new T.Skeleton(L, L.map((o) => o.matrixWorld.clone().invert().multiply(up))), new T.Matrix4());
  r.bones.forEach((n, i) => r[n].quaternion.copy(keep[i])); r.body.position.copy(bp); r.body.quaternion.copy(bq); root.position.copy(rp); root.quaternion.copy(rq); root.scale.copy(rs); return m;
}
// Zırh (1) ya da başlık (2) kuşanınca onun altında kalacak katlar (yaka, omuzluk, pelerin, kukuleta) çizilmez
function sakla(D, bit) {
  if (!bit || !D.z) return { i: D.i, lod: D.h.lod }; const c = (D.cut ??= {}); if (c[bit]) return c[bit]; const o = new Uint16Array(D.i.length), lod = []; let q = 0, a = 0;
  for (const n of D.h.lod) { const s = q; for (let t = a; t < a + n; t += 3) if (!(D.z[D.i[t]] & bit)) { o[q++] = D.i[t]; o[q++] = D.i[t + 1]; o[q++] = D.i[t + 2]; } a += n; lod.push(q - s); }
  return (c[bit] = { i: o.slice(0, q), lod });
}
export const drop = (r, m) => { if (!m) return; r.root.remove(m); if (!m.geometry.userData.shared) m.geometry.dispose(); m.skeleton.dispose(); };

// ---------- Zırhı modele oturtma ----------
// Takım gövdesinin yarıçapı K(a, y); modelinki F(a, y). Parçanın gövdeden yüksekliği korunur, yarıçap ve boy modele uyar
export function wrap(b, K, F, Y, q = 1, rot, out = null) {
  if (!b) return null; const o = { p: b.p.slice(), n: b.n.slice(), c: b.c, k: b.k, i: b.i, w: b.w }, v = new T.Vector3();
  for (let i = 0; i < o.p.length; i += 3) { const [x, y, z] = b.p.slice(i, i + 3), a = atan2(x, z), r = hypot(x, z), rk = K(a, y), Yy = Y(y), rm = F(a, Yy), R = r >= rk ? rm + (r - rk) * q * (out ? out(y) : 1) : r * rm / rk; v.set(sin(a) * R, Yy, cos(a) * R); if (rot) v.applyQuaternion(rot); o.p[i] = v.x; o.p[i + 1] = v.y; o.p[i + 2] = v.z; if (rot) { v.fromArray(o.n, i).applyQuaternion(rot); v.toArray(o.n, i); } }
  return o;
}
export const move = (b, s, t = [0, 0, 0], q) => { if (!b) return null; const v = new T.Vector3(), o = { p: b.p.slice(), n: b.n.slice(), c: b.c, k: b.k, i: b.i, w: b.w }; for (let i = 0; i < o.p.length; i += 3) { v.fromArray(b.p, i).multiplyScalar(s); if (q) v.applyQuaternion(q); o.p[i] = v.x + t[0]; o.p[i + 1] = v.y + t[1]; o.p[i + 2] = v.z + t[2]; if (q) v.fromArray(b.n, i).applyQuaternion(q).toArray(o.n, i); } return o; };
