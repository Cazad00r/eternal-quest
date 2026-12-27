// Asterra ile Vaelmoor arasındaki gemi, limanın tezgâhı, "eski gün" aynaları, rüzgâr akıntıları, çan sesinin izi ve yalnız kimi zaman görünen köylüler.
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as QS from './quest.js';
import * as BN from './binek.js';
import * as BM from './bolum2.js';
import { V, AD, gec, gecer } from './yer.js';
import { RUZGAR, GUVERTE, ADA } from './kita.js';
import { SHOP } from './koy.js';
import { gemi } from './kiyi.js';
import * as QL from './quill.js';
import * as GK from './gok.js';
import { G, yerDegis, travelTo, save, slotNow, free, figur, figurAdim } from './game.js';
import { H, solid, glowSprite, collide } from './world.js';
import { merge } from './geo.js';
import { propMat } from './models.js';

const { sin, cos, hypot, atan2, min, max, random, PI } = Math, rnd = (a, b) => a + random() * (b - a), near = (x, z) => hypot(x - G.P.x, z - G.P.z);
const BIN = V ? BM.LIMAN : BM.ISKELE, IN = V ? [4, 47] : [-104.2, 45.4]; let scene;
export const acik = () => V === 1 || QS.mainDone('s_sefer');
// Görev bu haritada mı? Başka ülkenin görevi gemiye yönlendirir; her yerde yapılabilen işler ayrıdır
export const burada = (q) => !!q.kita === !!V || ['feat', 'upgrade'].includes(q.t);
export const gemiYeri = () => BIN;

// ---------- Gemi ----------
let tekne = null, boy = -1;
// Asterra iskelesindeki gemi görev ilerledikçe kurulur: önce omurga, sonra gövde, en son yelken
function tekneKur() {
  if (V) return; const q = G.S.q, i = (id) => D.QUESTS.findIndex((o) => o.id === id), b = q <= i('s_mektup') ? 0 : q <= i('s_omurga') ? 1 : q <= i('s_can') ? 2 : 3; if (b === boy) return; boy = b; if (tekne) { scene.remove(tekne); tekne.geometry.dispose(); tekne = null; } if (!b) return;
  const L = b === 1 ? [['box', [0.4, 0.5, 13], '#5a3a24', [0, 0.1, 0]], ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((k) => [-1, 1].map((s) => ['tor', [1.75 - Math.abs(k - 3.5) * 0.15, 0.09, 14], '#8b6239', [s * 0.8, 1.1, -5.2 + k * 1.45], [0, 0, s * 0.5], [0.8, 1.05, 1]]))] : gemi(b === 2 ? null : '#e8dfc6');
  tekne = new T.Mesh(merge(L), propMat); tekne.castShadow = true; tekne.position.set(-116.4, -0.5, 45.4); scene.add(tekne);
}
const tahta = () => { const m = new T.Mesh(merge([['box', [1.6, 0.1, 1.1], '#8b6239', [0, 0, 0]], ...[-0.5, 0, 0.5].map((x) => ['box', [0.08, 0.06, 1.1], '#5f3f26', [x, 0.07, 0]])]), propMat); m.position.set(-112.9, 0.35, 45.4); m.rotation.z = -0.22; m.castShadow = true; return m; };

function bin() {
  if (G.run || G.ev) return UI.toast('Önce süren görevi bitir'); if (G.enemies.some((e) => (e.st === 'chase' || e.st === 'wind' || e.st === 'act') && !e.duel && e.k !== 'dummy')) return UI.toast('Savaştayken yelken açılmaz');
  if (!gecer()) return UI.toast('Bu tarayıcı kaydı saklamıyor, gemi kalkamıyor. Oyunu kendi adresinden aç', 5000); if (G.P.at) BN.off();
  UI.dialog([], (v) => { if (v === 0) git(V ? 0 : 1); }, { kim: V ? 'Otto' : 'Marlin', soru: V ? 'Asterra\'ya dönmek için yelken açalım mı?' : 'Vaelmoor\'a yelken açalım mı? Üç gece sürer, sen bir nefeste sayarsın.', a: 'Yelken aç', b: 'Kal' });
}
export function git(y) {
  if (!yerDegis(y, y ? [4, 47] : [-104.2, 45.4])) { G.tur = 0; UI.toast('Kayıt yazılamadı, gemi kalkamadı'); return false; } A.play('page'); G.paused = true;
  const M = document.getElementById('muhur'); M.className = 'sefer'; M.hidden = false; document.getElementById('load').textContent = y ? 'Yelkenler doldu' : 'Eve dönüş'; document.getElementById('tip').textContent = ''; document.getElementById('bas').hidden = true; M.style.setProperty('--p', 0);
  return new Promise((r) => setTimeout(() => r(gec(slotNow(), y, 1, { sefer: 1 })), G.manual ? 0 : 900));
}

// ---------- Köylüler: kimi görevle görünür ----------
const GIZ = { maeve: 'l_iz', isolde: 'c_yuru' }, saklanan = {};
// Bağışlanan Aldric mührün kapısında nöbet tutar
let aldric = null; const NOBET = [122.4, -165.6];
const aldricAdim = (dt) => { const on = G.mode === 'play' && !G.run && !G.ev && G.S.sec?.aldric === 'af' && QS.mainDone('x_nharos') && near(...NOBET) < 40; if (on && !aldric) aldric = figur('aldric', ...NOBET, 0.2); if (!aldric) return; aldric.rig.root.visible = on; if (on) { if (near(...NOBET) < 9) aldric.dir = atan2(G.P.x - NOBET[0], G.P.z - NOBET[1]); figurAdim(aldric, dt); } };
let iskelede = null;
export function npcler() {
  tekneKur(); if (!V) { const g = QS.mainQ()?.id; if (g !== iskelede && (g === 's_sefer' || iskelede === 's_sefer')) QL.yerles(); iskelede = g; } if (V) for (const k in GIZ) { const on = QS.mainDone(GIZ[k]) && (k !== 'isolde' || GK.isoldeEvde()), i = G.npcs.findIndex((n) => n.k === k); if (!on && i >= 0) { saklanan[k] = G.npcs[i]; saklanan[k].r.root.visible = false; G.npcs.splice(i, 1); } else if (on && i < 0 && saklanan[k]) { G.npcs.push(saklanan[k]); saklanan[k].r.root.visible = true; } }
}

// ---------- Eski gün: aynaya dokununca kıyı yüz yıl öncesine döner ----------
export const AYNA = [[112, 46], [129, 56], [144, 68], [136, 92], [116, 84]], SURE = 45; let eskiG = null, yuruyen = [], aynalar = [];
const insan = (r = '#ffd98a') => [['cone', [0.34, 1.25, 12], r, [0, 0.62, 0], [0, 0, 0], 1, 1.2], ['ball', [0.17, 12], '#fff0c8', [0, 1.45, 0], [0, 0, 0], 1, 1.5], ['cap', [0.07, 0.5], r, [-0.27, 0.95, 0.05], [0.2, 0, -0.3], 1, 1.2], ['cap', [0.07, 0.5], r, [0.27, 0.95, 0.05], [-0.2, 0, 0.3], 1, 1.2]];
export const golgeci = () => [...insan('#ffcf6a'), ['tor', [0.62, 0.03, 26], '#fff0b0', [0, 0.05, 0], [1.571, 0, 0], 1, 2]];
export const aynaMesh = () => [['box', [1.15, 0.24, 0.7], '#6c7a80', [0, 0.12, 0]], ['tor', [0.78, 0.09, 30], '#b8a06a', [0, 1.45, 0], [0, 0, 0], [0.82, 1.3, 1], 0.7], ['ball', [0.72, 20], '#cfeef4', [0, 1.45, 0], [0, 0, 0], [0.82, 1.3, 0.06], 0.9], ['gem', [0.13], '#8fe0ff', [0, 2.6, 0], [0, 0, 0], [0.8, 1.6, 0.8], 1.8]];
const aynaAcik = () => V && QS.mainDone('c_haber');
function aynaKur() {
  const g = merge(aynaMesh()); aynalar = AYNA.map(([x, z], i) => { const o = free(x, z, 1), m = new T.Mesh(g, propMat), s = glowSprite('#9fe8f0', 2.6); m.castShadow = true; m.position.set(o.x, H(o.x, o.z), o.z); m.rotation.y = i * 1.3 - 0.6; s.position.set(o.x, m.position.y + 1.5, o.z); scene.add(m, s); solid(o.x, o.z, 0.5); return { x: o.x, z: o.z, s }; });
  eskiG = new T.Group(); eskiG.visible = false; scene.add(eskiG);
  const ev = (d, c) => [['box', [4.2, 2.6, 3.4], d, [0, 1.3, 0]], ['cone', [3.5, 1.9, 4], c, [0, 3.5, 0], [0, 0.785, 0], [1.05, 1, 0.9]], ['box', [0.8, 1.7, 0.1], '#6a4528', [0, 0.85, 1.73]], ...[-1.25, 1.25].map((x) => ['box', [0.6, 0.7, 0.1], '#ffd98a', [x, 1.6, 1.73], [0, 0, 0], 1, 1.8])], tez = (c) => [['box', [2.4, 0.9, 0.9], '#8b6239', [0, 0.45, 0]], ...[-1.1, 1.1].map((x) => ['cyl', [0.05, 0.06, 2.4, 6], '#5f3f26', [x, 1.2, -0.3]]), ['box', [2.8, 0.1, 1.7], c, [0, 2.4, 0.2], [0.2, 0, 0]], ...[-0.7, 0, 0.7].map((x) => ['ball', [0.2, 9], '#ffcf6a', [x, 1.02, 0], [0, 0, 0], 1, 0.6])];
  const koy = (L, x, z, a) => { const o = free(x, z, 2.2), m = new T.Mesh(merge(L), propMat); m.position.set(o.x, H(o.x, o.z) - 0.1, o.z); m.rotation.y = a; m.castShadow = true; eskiG.add(m); };
  koy(ev('#efe0c0', '#b8543a'), 118, 52, 0.5); koy(ev('#e8d8bc', '#3f8f8a'), 150, 60, -0.7); koy(ev('#f0e4c8', '#c88a3a'), 130, 96, 0.2); koy(ev('#efe0c0', '#a8483c'), 152, 84, -1.1); koy(tez('#c84a3a'), 126, 64, 0.4); koy(tez('#3f8f8a'), 136, 80, -0.6); koy(tez('#d8a83a'), 122, 76, 1.2);
  const im = new T.InstancedMesh(merge(insan()), propMat, 16); im.frustumCulled = false; eskiG.add(im); eskiG.userData.im = im; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 8 + (i * 7 % 26); yuruyen.push({ x: 131 + cos(a) * r, z: 72 + sin(a) * r, a: i, w: rnd(0, 6), v: rnd(0.7, 1.3) }); }
}
export function eskiAc() { if (G.eski > 0) return; G.eski = SURE; G.fx.ring(G.P.x, G.P.z, 9, '#ffe0a0', 1.2); G.fx.spark(G.P.x, 1, G.P.z, '#ffe6b0', 70, 7, 0.2, 5, 1.1, 1); A.play('rare'); UI.banner('Eski gün', `Kıyı ${SURE} saniye yüz yıl önceye döndü`); QS.sync(); }
function eskiKapat() { G.eski = 0; G.fx.ring(G.P.x, G.P.z, 7, '#9fe8f0', 0.9); A.play('page'); UI.toast('Eski gün kapandı. Yeniden görmek için bir aynaya dokun'); QS.sync(); }
export const enYakinAyna = () => { let b = null, bd = 1e9; for (const o of aynalar) { const d = near(o.x, o.z); if (d < bd) { bd = d; b = [o.x, o.z]; } } return b; };
const SICAK = new T.Color('#f0c48a'), SUN = new T.Color('#ffc070'), M4 = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), PV = new T.Vector3(), SV = new T.Vector3(1, 1, 1); let ek = 0;
export const gok = (c) => { if (ek > 0.01) c.lerp(SICAK, ek * 0.85); };
export const isik = (sun, hemi) => { if (ek > 0.01) { sun.color.lerp(SUN, ek * 0.7); hemi.color.lerp(SICAK, ek * 0.6); sun.intensity = max(sun.intensity, 2.2 * ek); hemi.intensity = max(hemi.intensity, 1.3 * ek); } };
function eskiAdim(dt) {
  if (G.eski > 0) { const o = G.eski; G.eski -= dt; if (o > 8 && G.eski <= 8) UI.toast('Eski gün kapanıyor, 8 saniye'); if (Math.ceil(o) !== Math.ceil(G.eski)) UI.quest(); if (G.eski <= 0 || G.P.state === 'dead' || near(131, 72) > 75) eskiKapat(); }
  ek += ((G.eski > 0 ? 1 : 0) - ek) * min(1, dt * 2.5); if (!eskiG) return; const on = G.eski > 0; eskiG.visible = on; const K = G.W().kiyi; if (K?.cam) for (const m of K.cam) m.visible = !on; if (!on) return; const im = eskiG.userData.im;
  yuruyen.forEach((y, i) => { y.a += sin(G.time * 0.3 + i) * dt * 0.6; if (hypot(y.x - 131, y.z - 72) > 34) y.a = atan2(131 - y.x, 72 - y.z) + sin(i) * 0.4; y.x += sin(y.a) * y.v * dt; y.z += cos(y.a) * y.v * dt; y.w += dt * y.v * 5; im.setMatrixAt(i, M4.compose(PV.set(y.x, H(y.x, y.z) + Math.abs(sin(y.w)) * 0.05, y.z), Q.setFromAxisAngle(UP, y.a), SV)); }); im.instanceMatrix.needsUpdate = true;
}

// ---------- Rüzgâr akıntıları: Asılı Adalar arasında uçarak geçiş ----------
let uc = null;
export const yuksek = () => GK.yuksek() + (uc ? (uc.abs !== undefined ? uc.abs - G.P.y : sin(min(1, uc.t / uc.s) * PI) * uc.y) : 0);
export const ucuyor = () => uc;
const yum = (v) => { v = max(0, min(1, v)); return v * v * (3 - 2 * v); }, OTUR = 0.2; // ayağın vatozun sırtına bastığı yükseklik
// Vatozla uçuş: önce sırtına çıkılır, varınca inilir. Kaçınma tuşu yarı yolda bırakır, oyuncu en yakın adaya süzülür
export function sefer(a, b, o) { if (G.P.at) BN.off(); if (uc || G.P.state !== 'idle') return false; G.auto = null; uc = { a: [G.P.x, G.P.z], b, t: 0, h0: H(...a), h1: H(...b), ust: H(...a) + 0.62, abs: H(G.P.x, G.P.z), ...o }; return true; }
function suzul() { const P = G.P; let b = null, bd = 1e9; for (const [x, z, r] of ADA) { const d = hypot(P.x - x, P.z - z) || 1, k = max(0, d - r + 2.6), q = [P.x + (x - P.x) / d * k, P.z + (z - P.z) / d * k]; if (k < bd) { bd = k; b = q; } } uc = { a: [P.x, P.z], b, t: 0, s: 1.1 + bd / 8, y: 0, suz: 1, h0: uc.abs, h1: H(...b), abs: uc.abs }; P.buf = null; A.play('dodge'); G.fx.ring(P.x, P.z, 2.4, '#d8f4ff', 0.5); }
export function ucus(dt) {
  if (GK.ucusAdim(dt)) return true; if (!uc) return false; const P = G.P; uc.t += dt; const k = min(1, uc.t / uc.s), e = k * k * (3 - 2 * k); P.x = uc.a[0] + (uc.b[0] - uc.a[0]) * e; P.z = uc.a[1] + (uc.b[1] - uc.a[1]) * e; P.dir = atan2(uc.b[0] - uc.a[0], uc.b[1] - uc.a[1]); P.inv = 0.3; P.mx = P.mz = 0;
  if (uc.vat) { const q = uc.h0 + (uc.h1 - uc.h0) * e + 0.62 + sin(k * PI) ** 0.8 * uc.y; uc.ust = q; uc.abs = uc.h0 + (q + OTUR - uc.h0) * yum(uc.t / 0.45); if (uc.t > uc.s - 0.4) uc.abs = uc.h1 + (uc.abs - uc.h1) * yum((uc.s - uc.t) / 0.4); if (P.buf === 'dodge' && uc.t > 0.7 && k < 0.92) { suzul(); return true; } } else if (uc.suz) uc.abs = uc.h0 + (uc.h1 - uc.h0) * e;
  for (let i = 0; i < 2; i++) G.fx.spark(P.x + rnd(-0.6, 0.6), yuksek() + rnd(0.1, 1.5), P.z + rnd(-0.6, 0.6), '#d8f4ff', 1, 0.3, 0.14, 0, 0.7, 0, -(uc.b[0] - uc.a[0]) * 0.1, -(uc.b[1] - uc.a[1]) * 0.1); if (k >= 1 || P.state === 'dead') { if (uc.vat || uc.suz) collide(P, 0.4); uc = null; G.fx.ring(P.x, P.z, 2.6, '#d8f4ff', 0.5); A.play('dodge'); save(); } return true;
}
function uc0(a, b) { if (G.P.at) BN.off(); if (G.P.state !== 'idle') return; G.auto = null; const d = hypot(b[0] - a[0], b[1] - a[1]); G.P.x = a[0]; G.P.z = a[1]; uc = { a, b, t: 0, s: 0.7 + d * 0.045, y: 3 + d * 0.12 }; A.play('dodge'); A.play('rare'); G.fx.ring(a[0], a[1], 3, '#d8f4ff', 0.6); }

// ---------- Çanın sesi: yaklaştıkça sıklaşır ve yükselir ----------
let sesT = 0, ara = 0, adimN = -1;
const sesG = () => (V ? null : QS.active().find((a) => a.q.ses && !a.s.ok));
export function sesHedef(q, s) { const [x, z] = q.pts[min(s.n, q.pts.length - 1)], d = near(x, z); if (d > 24 || ara > 40) return [x, z]; const a = s.n * 2.1 + 0.7; return [x + sin(a) * 9, z + cos(a) * 9]; }
export const sesYazi = (q, s) => { const [x, z] = q.pts[min(s.n, q.pts.length - 1)], d = near(x, z); return d > 40 ? '' : d > 18 ? ', ses uzakta' : d > 8 ? ', ses yaklaşıyor' : ', tam buralarda'; };
function sesAdim(dt) {
  const a = sesG(); if (!a || G.ev || G.paused) return; if (adimN !== a.s.n) { adimN = a.s.n; ara = 0; } const [x, z] = a.q.pts[min(a.s.n, a.q.pts.length - 1)], d = near(x, z); if (d > 60) return; if (d < 24) ara += dt; if ((sesT -= dt) > 0) return;
  sesT = max(0.75, min(3.2, d / 9)); const k = min(d, 12) / (d || 1), px = G.P.x + (x - G.P.x) * k, pz = G.P.z + (z - G.P.z) * k; A.play(d < 9 ? 'can2' : 'can', px, pz); const r = min(d, 4.2) / (d || 1); G.fx.ring(G.P.x + (x - G.P.x) * r, G.P.z + (z - G.P.z) * r, d < 8 ? 2 : 1.1, d < 8 ? '#ffe08a' : '#8fe0e8', 0.8); UI.quest();
}

// ---------- Ortak ----------
export function init(sc) { scene = sc; GK.init(sc); if (V) aynaKur(); else { const t = tahta(); t.visible = false; scene.add(t); init.t = t; } }
export function basla() { G.eski = 0; ek = 0; uc = null; boy = -1; ara = 0; }
export function spots(t) {
  if (G.run || GK.sahnede()) return; GK.spots(t); if (acik() && !G.ev) t(BIN[0], BIN[1], `Gemiye bin: ${AD[1 - V]}`, bin, 1); if (!V) return;
  t(SHOP.silah[0], SHOP.silah[1] + 1.2, 'Sahipsiz tezgâh', () => { if (!G.S.seen.tzg) { G.S.seen.tzg = 1; UI.toast('Tezgâhta bir yazı: "Alanın adı sorulmaz. Parayı kutuya bırak."', 4200); } UI.open('shop', 'silah'); }, 0.5);
  if (aynaAcik() && !(G.eski > 0)) for (const o of aynalar) t(o.x, o.z, 'Aynaya dokun', eskiAc, 0.8);
  if (!uc && !G.ev) for (const [a, b, c, d] of RUZGAR) { t(a, b, 'Rüzgâra bin', () => uc0([a, b], [c, d]), 0.4); t(c, d, 'Rüzgâra bin', () => uc0([c, d], [a, b]), 0.4); }
}
// Üç adaya yürünmez, yalnız rüzgârla geçilir: hedef orada (ya da oyuncu oradaysa) önce en uygun rüzgâr gösterilir
const adaNo = (x, z) => [1, 4, 6].find((i) => hypot(x - ADA[i][0], z - ADA[i][1]) < ADA[i][2] + 2.5) || 0;
export function yonel(t) {
  if (!V || !t || G.ev || G.run) return t; const p = adaNo(G.P.x, G.P.z), h = adaNo(t[0], t[1]); if (p === h) return t; let b = t, bd = 1e9;
  for (const [x0, z0, x1, z1] of RUZGAR) for (const [a, c, u, w] of [[x0, z0, x1, z1], [x1, z1, x0, z0]]) if (p ? adaNo(a, c) === p : adaNo(u, w) === h && !adaNo(a, c)) { const d = near(a, c) + hypot(u - t[0], w - t[1]); if (d < bd) { bd = d; b = [a, c]; } } return b;
}
export function update(dt) { sesAdim(dt); GK.update(dt); if (!V) aldricAdim(dt); if (V) { eskiAdim(dt); for (const o of aynalar) { const y = near(o.x, o.z) < 40; o.s.visible = y; o.s.material.opacity = 0.4 + 0.25 * sin(G.time * 2 + o.x); } } else { if (init.t) init.t.visible = boy > 1 && near(-112, 45) < 60; if (tekne) { tekne.visible = near(-112, 45) < 75; tekne.position.y = -0.5 + sin(G.time * 0.9) * 0.06; tekne.rotation.z = sin(G.time * 0.7) * 0.02; } } }
// Leviathan için koya açılıp dönme
export const acil = () => travelTo(GUVERTE[0], GUVERTE[1] + 4), don = () => { if (V && hypot(G.P.x - GUVERTE[0], G.P.z - GUVERTE[1]) < 24) travelTo(4, 49); };
