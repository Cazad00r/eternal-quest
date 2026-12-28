// Karakter ve yaratık modelleri. Her uzuv yontulmuş tek bir geometri; dirsek ve diz ayrı bükülür.
import { V } from './yer.js';
import * as T from '../vendor/three.module.min.js';
import './look.js';
import { tex, nor, kab, GLSL } from './doku.js';
import { sculpt } from './geo.js';
import { skinShader, linkSkin } from './skin.js';
import { limbBuf } from './gear.js';
import { BOWTIP } from './silahlik.js';
import { ITEMS } from './data.js';
import { skeleton, move, kure, M as MODEL } from './model.js';
import { Vucut } from './beden.js';

// Karakter ve yapı malzemesi: yumuşak ışık, kenar parıltısı, metal yansıması, ışıyan parçalar
const shade = (s, rim, fade, U) => {
  s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
    { vec3 V = normalize(vViewPosition); float mt = clamp(vColor.a, 0., 1.);
      #if NUM_DIR_LIGHTS > 0
      vec3 Ls = directionalLights[0].direction; float sp = pow(max(dot(normal, normalize(Ls + V)), 0.), 22.);
      outgoingLight += (vec3(1.,.92,.75) * sp * 1.1 + diffuseColor.rgb * smoothstep(.1,.9,reflect(-V, normal).y) * .55) * mt;
      #endif
      float rk = pow(1. - max(0., dot(V, normal)), 3.) * smoothstep(-.3, .6, normal.y);
      outgoingLight += vec3(1., .86, .6) * rk * ${rim.toFixed(2)};
      if (vColor.a > 1.5) outgoingLight = vColor.rgb * ISIK; }
    #include <opaque_fragment>`);
  if (fade) fadeShader(s, U);
};
export const uni = { t: { value: 0 }, f1: { value: new T.Vector4() }, f2: { value: new T.Vector4() }, fc: { value: new T.Color('#ff8a35') }, hc: { value: new T.Color() }, cut: { value: 0 }, pl: { value: new T.Vector3(0, 0, -20) }, up: { value: new T.Vector3(0, 1, 0) }, sky: { value: new T.Color() }, hero: { value: new T.Vector3() }, detail: { value: null }, nt: { value: 0 }, wet: { value: 0 }, lmap: { value: null }, hm: { value: null }, hk: { value: new T.Vector2(240, 480) }, gun: { value: new T.Color(1, 1, 1) }, yg: { value: null }, sn: { value: new T.Vector3(-14, 12, -7.5) }, mv: { value: new T.Vector4() } };
// Mevsim: x kar örtüsü, y rüzgâr, z güz, w bahar. Kül Vadisi ile Gölge Yarığı kar tutmaz
export const KARG = `uniform vec4 uMv;float karAt(vec2 p){return uMv.x*smoothstep(46.,66.,distance(p,vec2(${V ? '900.,900.' : '142.,150.'})))*smoothstep(38.,56.,distance(p,vec2(${V ? '900.,900.' : '196.,-200.'})));}\n`;
linkSkin(uni);
// Kamera ile oyuncu arasına giren yüksek parçaları (ağaç tepesi, çatı) yarı saydamlaştırır.
// Yalnızca oyuncuyu gerçekten kapatan dar silindir etkilenir; çalı, çit, taş gibi alçak nesneler hiç silinmez.
export function fadeShader(s) {
  s.uniforms.uP = uni.pl; s.uniforms.uUp = uni.up; s.uniforms.uCut = uni.cut;
  s.fragmentShader = 'uniform float uCut;uniform vec3 uP,uUp;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
    { vec3 v = -vViewPosition; float t = dot(v, uP) / dot(uP, uP), yk = 1. - smoothstep(2.4, 4.2, length(v)); if (t < .97) { float q = (1. - smoothstep(.7 + uCut * .5, 1.75 + uCut * .5, length(v - uP * t))) * mix(smoothstep(.1, .9, dot(v - uP, uUp)), smoothstep(-.9, -.3, dot(v - uP, uUp)) * 1.3, uCut) * smoothstep(.97, .9, t); q = max(q, yk * 1.3); // kameranın dibindeki dal ve duvar tamamen silinir
      if (q > .01 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) < q * .88) discard; } }`);
}
export const charMat = () => { const m = new T.MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = (s) => skinShader(s, uni); m.customProgramCacheKey = () => 'char'; return m; };
// Ayaz Zirvesi'nde yukarı bakan yüzeylere kar oturur, Kül Vadisi'nde yosunun yerini is alır. P dünya konumu, n görüş uzayında normal.
export const SNOW = (P) => `{ float ks = 1. - smoothstep(44., 60., distance(${P}.xz, vec2(${V ? '900., 900.' : '-108., -178.'}))); if (uMv.x > .02) ks = max(ks, smoothstep(.06, .8, karAt(${P}.xz) + sin(${P}.x * 1.7) * sin(${P}.z * 1.9) * .12)); ks *= step(vColor.a, 1.5); if (ks > .01) { float ku = dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz); float sm = ks * smoothstep(.34, .62, ku + sin(${P}.x * 5.1 + ${P}.z * 3.3) * .07 + sin(${P}.z * 7.7 - ${P}.y * 4.) * .07); diffuseColor.rgb = mix(diffuseColor.rgb * mix(1., .8, ks * smoothstep(.12, .4, ku)), mix(vec3(.42, .53, .74), vec3(.74, .75, .75), smoothstep(.45, .95, ku + sin(${P}.x * 2.3 + ${P}.y * 3.1) * sin(${P}.z * 2.7) * .14)), sm); }
  float kk = (1. - smoothstep(46., 66., distance(${P}.xz, vec2(${V ? '-112., -130.' : '142., 150.'})))) * step(vColor.a, 1.5) * smoothstep(-.01, .03, diffuseColor.g - diffuseColor.r); if (kk > .01) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2, .17, .16) * (.35 + dot(diffuseColor.rgb, vec3(1.1))), kk); }`;
const esya = (ic, el) => {
  const m = new T.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    shade(s, 0.12, !el); Object.assign(s.uniforms, { uN: uni.nt, uWt: uni.wet, uL: uni.lmap, uMv: uni.mv, uHm: uni.hm, uHk: uni.hk }); s.fragmentShader = '#define ISIK (1.25 + uN * .75)\nuniform float uN,uWt;uniform sampler2D uL,uHm;uniform vec2 uHk;\n' + KARG + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${ic ? '' : 'vec3 dk0 = diffuseColor.rgb;' + SNOW('vWp')}
// Kabartma: parçanın kaplama yönleri ekrandaki değişimden bulunur
float prl = 0.; if (uKb > .5 && vT.z > .5 && vColor.a < 1.5) { float ly = floor(vT.z - .5); vec2 rn = rel(ly, vT.xy); vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition), n0 = normal; vec2 s0 = dFdx(vT.xy), s1 = dFdy(vT.xy); vec3 q1p = cross(q1, n0), q0p = cross(n0, q0), Tt = q1p * s0.x + q0p * s1.x, Bb = q1p * s0.y + q0p * s1.y; float dd = max(dot(Tt, Tt), dot(Bb, Bb)); float kz = ${ic ? '1.' : '1. - .75 * clamp(length(diffuseColor.rgb - dk0) * 3., 0., 1.)'}; if (dd > 0.) normal = normalize(n0 + (Tt * rn.x + Bb * rn.y) * inversesqrt(dd) * kz * 1.25); prl = kz; }`).replace('#include <opaque_fragment>', '\n#if NUM_DIR_LIGHTS > 0\nif (prl > 0.) { vec3 V3 = normalize(vViewPosition), H3 = normalize(directionalLights[0].direction + V3); float f5 = pow(1. - max(dot(V3, normal), 0.), 4.); outgoingLight += directionalLights[0].color * step(.02, dot(reflectedLight.directDiffuse, vec3(1.))) * pow(max(dot(normal, H3), 0.), 26.) * (.09 + uWt * .25) + f5 * reflectedLight.indirectDiffuse * .35; }\n#endif\nif (uN > .01) { vec3 lm = texture2D(uL, (vWp.xz + 240.) / 480.).rgb; outgoingLight += diffuseColor.rgb * lm * lm * uN * 1.7; }\n#include <opaque_fragment>'); s.uniforms.uD = uni.detail; s.uniforms.uA = tex; s.uniforms.uB = nor; s.uniforms.uKb = kab;
    s.vertexShader = 'attribute vec3 tuv;varying vec3 vT;varying vec3 vWp;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvT = tuv;\n{ vec4 w = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nw = instanceMatrix * w;\n#endif\nvWp = (modelMatrix * w).xyz; }');
    s.fragmentShader = 'uniform sampler2D uD;varying vec3 vWp;varying vec3 vT;\n' + GLSL + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nif(vColor.a<1.5){ float g = texture2D(uD, vec2(vWp.x + vWp.y * .7, vWp.z - vWp.y * .6) * .3).b; if (vT.z > .5) { vec4 yy = lay(floor(vT.z - .5), vT.xy); diffuseColor.rgb *= yy.rgb * (.84 + .32 * g) * (uKb > .5 ? mix(.66, 1.12, smoothstep(.05, .6, yy.a)) : 1.); } else diffuseColor.rgb *= .62 + .72 * g; ${ic ? '' : `diffuseColor.rgb *= 1. - uWt * .24;
      // Yere değen kısım toprağa bulanır ve koyulaşır, taşın üstü ve kuytusu yosun tutar
      if (uKb > .5) { float hy = vWp.y - texture2D(uHm, (vWp.xz + uHk.x) / uHk.y).r, mx = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), gri = 1. - smoothstep(.12, .3, (mx - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))) / (mx + .001)), kir = smoothstep(1.1, .0, hy + (g - .5) * .9) * step(-.5, hy);
        { float up = dot(normalize(vNormal), (viewMatrix * vec4(0., 1., 0., 0.)).xyz) * .5 + .5; diffuseColor.rgb *= mix(vec3(.62, .66, .78), vec3(1.14, 1.1, 1.02), smoothstep(-.1, 2.3, hy) * .75 + .25 * step(4., hy)) * mix(vec3(.76, .8, .92), vec3(1.16, 1.12, 1.04), smoothstep(.15, .9, up)); }
        float yos = smoothstep(.44, .62, g + kir * .16) * gri * smoothstep(.02, .1, mx) * (1. - uMv.x); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.74, .92, .34) + vec3(.004, .011, .0), yos * .62); diffuseColor.rgb *= mix(vec3(1.), vec3(.66, .56, .44), kir * .6) * (1. - .45 * smoothstep(.22, .0, hy) * step(-.3, hy)); }`} }`);
  };
  m.customProgramCacheKey = () => (ic ? 'propic' : el ? 'propel' : 'prop'); return m;
};
// Çoğaltılan nesneler (ağaç, kaya, kuş) ayrı malzeme kullanır: aynı malzeme iki türde kullanılınca three.js her geçişte
// gölgelendiriciyi yeniden arar, köyde bu kare başına yüz kırk aramaydı
export const propMat = esya(), instMat = esya();
// Oyuncunun evinin içi: kar ve yağmur değmez
export const icMat = esya(true);
// Oyuncunun elindeki aletler: kamera yaklaşınca silinmez
export const elMat = esya(false, true);

const cache = new Map();
export const geo = (key, fn) => { let g = cache.get(key); if (!g) cache.set(key, g = fn()); return g; };
export const limb = (parent, mat, key, fn, x, y, z) => {
  const g = new T.Group(), m = new T.Mesh(geo(key, fn), mat); g.position.set(x, y, z); m.castShadow = true; m.receiveShadow = false; g.add(m); parent.add(g); return g;
};
export const base = () => { const root = new T.Group(), body = new T.Group(); root.add(body); return { root, body, mat: charMat() }; };
export const make = (prims, cell, extra = []) => () => sculpt(prims, cell).parts(extra).geo();
export const mir = (L) => L.map((q) => { const m = (v) => [-v[0], v[1], v[2]]; if (q[0] === '-') return ['-', mir([q[1]])[0]]; if (q[0] === 'c') return ['c', m(q[1]), m(q[2]), ...q.slice(3)]; const r = [...q]; r[1] = m(q[1]); const i = q[0] === 's' ? 5 : 6; if (r[i]) r[i] = [r[i][0], -r[i][1], -r[i][2]]; return r; });
const mirP = (L) => L.map((q) => { const r = [...q]; r[3] = [-q[3][0], q[3][1], q[3][2]]; if (q[4]) r[4] = [q[4][0], -q[4][1], -q[4][2]]; return r; });

// Etek ve cübbelerin altını düz keser
export const hem = (y, w = 0.6) => [['-', ['b', [0, y - 0.35, 0], [w, 0.35, w], 0.01, '#000000', 0.02]]];
// İki kollu, iki bacaklı iskelet. d: { hip, sh:[x,y], up, th, neck:[y,z] }, p: parça listeleri
export function biped(kind, d, p, cell) {
  const r = base(), { body, mat } = r; r.hip = d.hip; body.position.y = d.hip;
  r.torso = limb(body, mat, kind + 't', make(p.torso, cell, p.torsoX), 0, 0, 0);
  r.head = limb(r.torso, mat, kind + 'h', make(p.head, cell * 0.85, p.headX), 0, d.neck[0], d.neck[1]);
  for (const [s, S] of [[-1, 'R'], [1, 'L']]) {
    const L = s > 0;
    r['arm' + S] = limb(r.torso, mat, kind + 'a' + S, make(L ? p.arm : mir(p.arm), cell, p.armX && (L ? p.armX : mirP(p.armX))), s * d.sh[0], d.sh[1], d.sh[2] || 0);
    r['fore' + S] = limb(r['arm' + S], mat, kind + 'f' + S, make(L ? p.fore : mir(p.fore), cell, p.foreX && (L ? p.foreX : mirP(p.foreX))), 0, -d.up, 0);
    r['leg' + S] = limb(body, mat, kind + 'l' + S, make(L ? p.leg : mir(p.leg), cell), s * d.lx, 0, 0);
    r['shin' + S] = limb(r['leg' + S], mat, kind + 's' + S, make(L ? p.shin : mir(p.shin), cell), 0, -d.th, 0);
  }
  r.weapon = new T.Group(); r.weapon.position.y = -d.hand; r.foreR.add(r.weapon);
  r.shield = new T.Group(); r.shield.position.set(0.09, -d.hand * 0.6, 0); r.foreL.add(r.shield);
  return r;
}

// Uzuvları tek bir iskeletli ağda birleştirir: karakter başına tek çizim çağrısı
const M4 = new T.Matrix4();
// Gölge geçişi için kaba üçgen listesi: aynı kemikteki yakın köşeler tek köşede toplanır, ek köşe verisi gerekmez
function coarse(P, S, I, c = 0.075) {
  const M = new Map(), R = new Uint32Array(P.length / 3); for (let i = 0; i < R.length; i++) { const k = `${S[i * 4]},${Math.round(P[i * 3] / c)},${Math.round(P[i * 3 + 1] / c)},${Math.round(P[i * 3 + 2] / c)}`; let v = M.get(k); if (v === undefined) M.set(k, v = i); R[i] = v; }
  const o = [], seen = new Set(); for (let i = 0; i < I.length; i += 3) { const a = R[I[i]], b = R[I[i + 1]], d = R[I[i + 2]]; if (a === b || b === d || a === d) continue; const k = [a, b, d].sort((x, y) => x - y).join(); if (!seen.has(k)) { seen.add(k); o.push(a, b, d); } } return o;
}
function weld(r, list, geoKey) {
  const XB = [r.torso, r.legL, r.legR].map((o) => Math.max(0, list.findIndex((q) => q[0] === o)));
  const ex = list.map((q) => q[0]); for (const [o] of list) if (o.ankle) ex.push(o.ankle); // çizmenin ayak bölümü bileğe bağlanır
  r.root.updateMatrixWorld(true); const inv = r.root.matrixWorld.clone().invert(); let g = geoKey && cache.get(geoKey);
  if (!g) {
    const P = [], N = [], C = [], I = [], S = [], D = [], W = {}, Z = {}; const v = new T.Vector3(), nm = new T.Matrix3();
    list.forEach(([o, b], k) => { M4.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(M4); const base = P.length / 3; for (let i = 0; i < b.p.length; i += 3) { v.set(b.p[i], b.p[i + 1], b.p[i + 2]).applyMatrix4(M4); P.push(v.x, v.y, v.z); v.set(b.n[i], b.n[i + 1], b.n[i + 2]).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); if (o.ankle) { const q = Math.max(0, Math.min(1, (o.ankle.position.y + 0.035 - b.p[i + 1]) / 0.06)); if (q > 0) Z[S.length] = [ex.indexOf(o.ankle), q * q * (3 - 2 * q)]; } S.push(k, 0, 0, 0); } if (b.w) { const q = S.length / 4 - b.p.length / 3; b.w.forEach((v, i) => { if (v) (W[q + (i / 3 | 0)] ??= [0, 0, 0])[i % 3] = v; }); } for (const x of b.c) C.push(x); if (b.k) for (const x of b.k) D.push(x); else for (let i = 3; i < b.c.length; i += 4) D.push(b.c[i] > 0.3 && b.c[i] < 1.5 ? 3 : 2, 128, 0, 0); for (const x of b.i) I.push(base + x); });
    g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); g.setAttribute('kd', new T.Uint8BufferAttribute(D, 4)); g.setAttribute('skinIndex', new T.Uint8BufferAttribute(S, 4)); const w = new Float32Array(S.length); for (let i = 0; i < w.length; i += 4) w[i] = 1;
    for (const i in W) { const q = W[i], a = i * 4; w[a] = 1 - q[0] - q[1] - q[2]; for (let j = 0; j < 3; j++) { g.attributes.skinIndex.array[a + 1 + j] = XB[j]; w[a + 1 + j] = q[j]; } } for (const a in Z) { const [b, q] = Z[a]; w[+a] = 1 - q; w[+a + 1] = q; g.attributes.skinIndex.array[+a + 1] = b; } g.setAttribute('skinWeight', new T.BufferAttribute(w, 4));
    const lite = coarse(P, S, I), mid = coarse(P, S, I, 0.042); g.userData = { full: I.length, lite: lite.length, mid: mid.length }; for (const i of lite) I.push(i); for (const i of mid) I.push(i); g.setDrawRange(0, g.userData.full);
    g.setIndex(P.length / 3 > 65535 ? new T.Uint32BufferAttribute(I, 1) : new T.Uint16BufferAttribute(I, 1)); if (geoKey) cache.set(geoKey, g);
  }
  const m = new T.SkinnedMesh(g, r.mat); m.castShadow = true; kure(m, r); r.root.add(m); m.updateMatrixWorld(true);
  const u = g.userData; m.onBeforeShadow = () => g.setDrawRange(u.full, u.lite); m.onAfterShadow = () => g.setDrawRange(0, u.full);
  m.onBeforeRender = () => (r.far ? g.setDrawRange(u.full + u.lite, u.mid) : g.setDrawRange(0, u.full)); // uzaktaki yaratık daha az üçgenle çizilir
  m.bind(new T.Skeleton(ex, ex.map((o) => o.matrixWorld.clone().invert())), m.matrixWorld.clone()); r.skin = m;
  return m;
}
// Kurulmuş iskeletteki ayrı parçaları toplayıp kaynaştırır; aynı türün geometrisi paylaşılır
export function fuse(r, key) {
  const L = [], out = []; r.root.traverse((o) => { if (o.isMesh && o.material === r.mat) { const g = o.geometry; L.push([o.parent, { p: g.attributes.position.array, n: g.attributes.normal.array, c: g.attributes.color.array, k: g.attributes.kd?.array, i: g.index.array }]); out.push(o); } });
  for (const o of out) o.parent.remove(o); const s = r.root.scale.clone(); r.root.scale.setScalar(1); weld(r, L, 'F' + key); r.root.scale.copy(s); return r;
}

// Savaşçı: hazır modelin iskeleti ve üstündeki eşyalar. eq: { weapon, shield, head, chest, boots } eşya anahtarları
// Okluk sırtta sağ omza doğru eğik durur, kitap sol kalçada kemere asılır. Yerleri yeni bedenin duruş konumundadır
const QB = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(-0.42, 0.9, -0.06).normalize()), QK = new T.Quaternion().setFromEuler(new T.Euler(0.12, -0.12, 0.1));
function carried(eq, r) {
  const y = r.hip + MODEL[r.look].h.J.armL[1], q = limbBuf('okluk', eq), k = limbBuf('kitap', eq);
  return [['weapon', 0], ['off', 1], ['shield', 2]].map(([n, i]) => [i, limbBuf(n, eq)]).concat([[3, move(q, 1, [-0.05, y - 0.1, -0.2], QB)], [4, move(k, 0.92, [0.2, r.hip - 0.06, 0.03], QK)]]).filter((q) => q[1]);
}
// Silahın eldeki uzanışı [dip, uç]: taşıyış duruşları ucu ve dibi yere buna göre getirir
function boyu(b) { if (!b?.p) return null; let a = 9, u = -9; for (let i = 2; i < b.p.length; i += 3) { if (b.p[i] < a) a = b.p[i]; if (b.p[i] > u) u = b.p[i]; } return [a, u]; }
export function makeHero(look) {
  const r = base(); r.look = look; r.dye = { value: new T.Vector4(0, 0, 0, 0) }; skeleton(r, look); r.off = new T.Group(); r.off.position.set(0, -r.len.foreL, 0); r.foreL.add(r.off);
  r.beden = new Vucut(r, look); r.shield.rotation.order = 'XYZ';
  r.dress = (eq, zorla) => { const k = JSON.stringify(eq); if (k === r.worn && !zorla) return; r.worn = k; r.kalkan = !!eq.shield; r.boy = boyu(limbBuf('weapon', eq)); const w = ITEMS[eq.weapon]?.w; r.beden.silG = w === 'asa' || w === 'mizrak' ? 'sap' : 'kilic'; r.beden.solG = BOWTIP[eq.weapon] ? 'yay' : 'kilic'; r.beden.giy(eq, carried(eq, r)); };
  return r;
}

// Yumuşak poz geçişi. Dirsek ve diz verilmezse doğal bir bükülme uygulanır.
export function pose(r, t, k) {
  if (r.foreR && !t.foreR) t.foreR = [r.quad ? 0.12 : -0.32]; if (r.foreL && !t.foreL) t.foreL = [r.quad ? 0.12 : -0.32]; if (r.shinR && !t.shinR) t.shinR = [r.quad ? -0.15 : 0.06]; if (r.shinL && !t.shinL) t.shinL = [r.quad ? -0.15 : 0.06]; if (r.off && !t.off) t.off = [0.2];
  for (const n in t) { const o = r[n]; if (!o || !o.rotation) continue; const a = t[n]; o.rotation.x += (a[0] - o.rotation.x) * k; o.rotation.y += ((a[1] || 0) - o.rotation.y) * k; o.rotation.z += ((a[2] || 0) - o.rotation.z) * k; }
  if (r.footR && t.legR) ankle(r, t.phi);
}
// Balık tutarken ve toprak kazarken kalkan sırta asılır, iki el boş kalır
export function sheathe(r, on) { const s = r.shield; r.sheathed = on; (on ? r.torso : r.foreL).add(s); if (on) s.position.set(0, 0.32, -0.27); else s.position.set(0.09, -r.len.foreL * 0.6, 0); s.rotation.set(0, on ? 1.571 : 0, on ? 0.2 : 0); }
// Ayak bileği: taban, bacak ne yaparsa yapsın yere paralel durur. phi yere göre istenen eğimdir (artı: topuk kalkık, eksi: burun kalkık)
export function ankle(r, phi) {
  for (const S of ['R', 'L']) { const l = r['leg' + S].rotation, f = r['foot' + S].rotation, s = l.x + r['shin' + S].rotation.x, w = phi ? phi[S === 'R' ? 0 : 1] : Math.max(0, Math.min(0.75, (s - 0.4) * 0.7)), k = (r['phi' + S] = (r['phi' + S] || 0) + (w - (r['phi' + S] || 0)) * 0.6); f.x = Math.max(-0.7, Math.min(0.95, k - s)); f.z = -l.z * 0.8; f.y = -l.y * 0.5; }
}
// Yuvarlanırken ve yere düşerken: baş, sırt, kalça, diz ve tabanlardan en alçak olanı yere değdiren gövde yüksekliği
const PT = [['head', 0, 0.2, 0], ['head', 0, 0.1, -0.1], ['torso', 0, 0.44, -0.17], ['torso', 0, 0.44, 0.15], ['torso', 0, 0, -0.17], ['torso', 0, 0, 0.13], ['shinR', 0, 0, 0.07], ['shinL', 0, 0, 0.07]], PV = new T.Vector3();
export function rest(r) {
  const b = r.body, y0 = b.position.y; b.position.y = 0; b.updateMatrix(); let m = 9; const at = (o, x, y, z) => { PV.set(x, y, z); for (let q = o; q !== r.root; q = q.parent) { q.updateMatrix(); PV.applyMatrix4(q.matrix); } m = Math.min(m, PV.y); };
  for (const [n, x, y, z] of PT) at(r[n], x, y, z); for (const S of ['R', 'L']) { at(r['foot' + S], 0, -r.sole.up, r.sole.toe); at(r['foot' + S], 0, -r.sole.up, -r.sole.heel); } b.position.y = y0; return 0.02 - m - r.hip;
}
// Gövdeyi tabanlar yere değecek yüksekliğe getirir
export const settle = (r, k = 1) => { r.body.position.y += (r.hip + ground(r) - r.body.position.y) * k; };
// Gerçek eklem açılarına göre en alçak tabanı yere bastıran gövde yüksekliği
export function ground(r) {
  const { up, toe, heel } = r.sole, { cos, sin } = Math; let m = -9;
  for (const S of ['R', 'L']) { const l = r['leg' + S].rotation, n = r['shin' + S]; m = Math.max(m, (n.position.z * sin(l.x) - n.position.y * cos(l.x)) * cos(l.z) + 0.05); const a = l.x, b = a + n.rotation.x, p = b + r['foot' + S].rotation.x, k = n.position, f = n.ankle.position; m = Math.max(m, (-(k.y * cos(a) - k.z * sin(a)) - (f.y * cos(b) - f.z * sin(b))) * cos(l.z) + up * cos(p) + (p > 0 ? toe * sin(p) : heel * sin(-p))); }
  return m - r.hip;
}
export function initRig(r) { for (const n of ['armL', 'armR']) if (r[n]) r[n].rotation.order = 'YXZ'; r.root.rotation.order = 'YXZ'; return r; }
