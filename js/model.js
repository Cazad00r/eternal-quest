// Hazır kaplamalı modeller (iki savaşçı ve Cehennem Şövalyesi): dosyadan okunur, oyunun iskeletine bağlanır.
// Kuşanılan zırh, başlık ve çizme parçaları modelin yüzeyine göre yeniden ölçülüp üstüne oturtulur.
import * as T from '../vendor/three.module.min.js';
import { modelShader, dyeShader } from './skin.js';
const { sin, cos, atan2, min, max, abs, hypot, PI, floor, round } = Math, TAU = PI * 2;
export const M = {};

// ---------- Dosya ----------
const KINDS = { h: Int16Array, H: Uint16Array, b: Int8Array, B: Uint8Array, f: Float32Array };
async function get(url, how) { for (let i = 0; ; i++) try { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return await r[how](); } catch (e) { if (i > 1) throw e; await new Promise((q) => setTimeout(q, 600 * (i + 1))); } }
export async function loadModel(k) {
  if (M[k]) return M[k];
  const [buf, blob] = await Promise.all([get(`insan/${k}.bin`, 'arrayBuffer'), get(`insan/${k}.webp`, 'blob')]);
  const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), arr = ([o, c, t]) => new KINDS[t](buf, 4 + n + o, c);
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(blob); }).catch(() => createImageBitmap(blob)); await img.decode?.().catch(() => {});
  const tex = new T.Texture(img); tex.colorSpace = T.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4; tex.needsUpdate = true;
  const p = Float32Array.from(arr(h.p), (v) => v / 10000), F = {}; for (const f in h.F || {}) F[f] = field(arr(h.F[f].r), h.F[f].y);
  const D = { k, h, tex, p, nr: arr(h.nr), u: arr(h.u), b: arr(h.b), w: arr(h.w), i: arr(h.i), m: h.m && arr(h.m), F }; if (h.J?.footR && !h.P) feet(D); return (M[k] = D);
}
// Dosyalarda ayak baldıra bağlıdır. Burada ayak bileği eklemi eklenir: bileğin altındaki köşeler yumuşak geçişle ayağa bağlanır
function feet(D) {
  const { h, p } = D, b = (D.b = Uint8Array.from(D.b)), w = (D.w = Uint8Array.from(D.w)); if (h.bones.includes('footR')) return; let toe = 0, heel = 0;
  for (const S of ['R', 'L']) {
    const s = h.bones.indexOf('shin' + S), f = h.bones.push('foot' + S) - 1, [, y0, z0] = h.J['foot' + S];
    for (let v = 0; v < w.length; v += 4) for (let j = 0; j < 4; j++) if (b[v + j] === s && w[v + j]) {
      const y = p[v / 4 * 3 + 1], z = p[v / 4 * 3 + 2] - z0, q = max(0, min(1, (y0 + 0.035 - y) / 0.06)), t = q * q * (3 - 2 * q); if (t <= 0) break; if (y < y0 - 0.02) { toe = max(toe, z); heel = max(heel, -z); }
      if (t > 0.97) { b[v + j] = f; break; } let o = 0; for (let i = 1; i < 4; i++) if (w[v + i] < w[v + o]) o = i; if (o === j) break; const g = round(w[v + j] * t); w[v + j] -= g + (w[v + o] ? -w[v + o] : 0); b[v + o] = f; w[v + o] = g; break;
    }
  }
  h.toe = min(0.24, toe); h.heel = min(0.14, heel);
}
// Hepsini altışar altışar yükler; on(pay) ilerlemeyi bildirir
export async function loadAll(L, on) { let i = 0, d = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < L.length) { await loadModel(L[i++]); on?.(++d / L.length); } })); }
// Yüzey tablosu: (açı, yükseklik) yönünde eksenden yüzeye uzaklık. Zırh pürüze takılmasın diye biraz şişirilip yumuşatılır
function field(r, [y0, y1, ny]) {
  const NA = r.length / ny; let G = Float32Array.from(r, (v) => v / 10000); const at = (g, i, j) => g[max(0, min(ny - 1, j)) * NA + (i + NA) % NA];
  G = G.map((_, q) => { const i = q % NA, j = (q / NA) | 0; return max(at(G, i, j), at(G, i - 1, j) * 0.99, at(G, i + 1, j) * 0.99, at(G, i, j - 1) * 0.985, at(G, i, j + 1) * 0.985); });
  for (let t = 0; t < 2; t++) G = G.map((_, q) => { const i = q % NA, j = (q / NA) | 0; return (at(G, i, j) * 2 + at(G, i - 1, j) + at(G, i + 1, j) + at(G, i, j - 1) + at(G, i, j + 1)) / 6; });
  return (a, y) => { const u = ((a / TAU) % 1 + 1) % 1 * NA, v = max(0, min(ny - 1, (y - y0) / (y1 - y0) * (ny - 1))), i = floor(u), j = floor(v), p = u - i, q = v - j; return (at(G, i, j) * (1 - p) + at(G, i + 1, j) * p) * (1 - q) + (at(G, i, j + 1) * (1 - p) + at(G, i + 1, j + 1) * p) * q; };
}

// ---------- İskelet ----------
const V = (a) => new T.Vector3(...a), DN = new T.Vector3(0, -1, 0), turnTo = (d) => new T.Quaternion().setFromUnitVectors(DN, d.clone().normalize());
export const modelMat = (r, k) => { const m = new T.MeshLambertMaterial({ map: M[k].tex, side: T.DoubleSide }); m.emissive = r.mat.emissive; Object.defineProperty(m, 'emissiveIntensity', { get: () => r.mat.emissiveIntensity, set() {} }); const kind = M[k].m ? 2 : k === 'cehennem' ? 1 : r.dye ? 3 : 0; m.onBeforeCompile = (s) => { modelShader(s, kind === 1, kind === 2); if (kind === 3) dyeShader(s, r.dye, new T.Vector2(M[k].h.hip + M[k].h.J.head[1], k === 'savasci' ? 0.85 : 0)); }; m.customProgramCacheKey = () => 'model' + kind; return m; };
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
export function sculpted(r, k, sc = 1, o = {}) { r.look = k; (M[k].h.P ? critter : skeleton)(r, k); r.bones = M[k].h.bones.slice(); Object.assign(r, o); attach(r, k); r.root.scale.setScalar(sc); return r; }
// Modelin ağını iskelete bağlar. press: kuşanılan parçanın altında kalan yerler içeri bastırılır
export function attach(r, k, press) {
  const D = M[k], { h } = D, root = r.root, keep = r.bones.map((n) => r[n].quaternion.clone()), bp = r.body.position.clone(), bq = r.body.quaternion.clone(), rp = root.position.clone(), rq = root.quaternion.clone(), rs = root.scale.clone();
  let p = D.p, g = !press && D.g; if (press) { p = D.p.slice(); for (let i = 0; i < p.length; i += 3) { const v = i / 3 * 4; if (D.w[v] > 120) press(p, i, h.bones[D.b[v]]); } }
  if (!g) { g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(D.nr, 3, true)); g.setAttribute('uv', new T.BufferAttribute(D.u, 2, true)); g.setAttribute('skinIndex', new T.BufferAttribute(D.b, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(D.w, 4, true)); g.setIndex(new T.BufferAttribute(D.i, 1)); if (D.m) g.setAttribute('aM', new T.BufferAttribute(D.m, 2, true)); if (!press) (D.g = g).userData.shared = true; }
  root.position.set(0, 0, 0); root.quaternion.identity(); root.scale.setScalar(1); r.body.position.set(0, r.hip, 0); r.body.quaternion.identity(); r.bones.forEach((n) => r[n].quaternion.copy(r.bind[n] || new T.Quaternion())); root.updateMatrixWorld(true);
  const [n0, n1, n2] = h.lod, up = new T.Matrix4().makeTranslation(0, r.hip, 0), m = new T.SkinnedMesh(g, (r.mmat ??= modelMat(r, k))), L = h.bones.map((n) => r[n]); m.castShadow = true; m.frustumCulled = false; g.setDrawRange(0, n0);
  m.onBeforeShadow = () => g.setDrawRange(n0 + n1, n2); m.onAfterShadow = () => g.setDrawRange(0, n0); m.onBeforeRender = () => (r.far ? g.setDrawRange(n0, n1) : g.setDrawRange(0, n0));
  root.add(m); m.bind(new T.Skeleton(L, L.map((o) => o.matrixWorld.clone().invert().multiply(up))), new T.Matrix4());
  r.bones.forEach((n, i) => r[n].quaternion.copy(keep[i])); r.body.position.copy(bp); r.body.quaternion.copy(bq); root.position.copy(rp); root.quaternion.copy(rq); root.scale.copy(rs); return m;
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
