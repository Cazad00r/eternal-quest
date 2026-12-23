// Dünya devleri: arada bir haritada dev bir yaratık belirir. Üç gezgin savaşçı da oraya gelir ve oyuncunun yanında dövüşür.
import * as D from './data.js';
import { H, blocked, collide, terrain, zoneAt } from './world.js';
import { makeHero, initRig, pose } from './models.js';
import { heroGait } from './anim.js';
import { mint, roll } from './esya.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as QS from './quest.js';
import { G, guardian, spill, save, keys, SWING, GUARD } from './game.js';

const { hypot, sin, cos, atan2, random, max, min, exp, PI } = Math, rnd = (a, b) => a + random() * (b - a), turn = (a, b) => atan2(sin(a - b), cos(a - b));
// tür | ad | en az seviye | can çarpanı | hasar | boy | arandığı yer | yardımcısı | ışığı | ikinci faz | saldırılar
const KIND = [
  ['boar', 'Koca Azı', 6, 62, 1.8, 2.5, [30, 62], 'wolf', '#ff9a5a', 'Koca Azı kudurdu', { far: ['charge', 'ram', 'charge'], near: ['gore', 'cslam', 'csweep'], p2: ['nova', 'charge'] }],
  ['crab', 'Kaya Sırtlı', 9, 42, 1.95, 2.35, [-128, 40], 'crab', '#8fe6ff', 'Kaya Sırtlı kabuğunu çatırdatıyor', { far: ['charge', 'rain'], near: ['csweep', 'cslam', 'pinch'], p2: ['nova', 'rain'] }],
  ['golem', 'Taş Ata', 13, 22, 1.45, 1.75, [12, -134], 'guard', '#ffd98a', 'Taş Ata dağı uyandırıyor', { far: ['rain', 'charge'], near: ['slam', 'sweep', 'cslam'], p2: ['roots', 'nova'] }],
  ['shadow', 'Gece Yutan', 18, 38, 1.5, 2.1, [128, 150], 'imp', '#b98aff', 'Gece Yutan karanlığı topluyor', { far: ['blinkbig', 'spit3', 'charge'], near: ['csweep', 'cslam', 'blinkbig'], p2: ['nova', 'rain'] }],
];
// Dev, kendi türünden daha iyi yaratıkların ganimetini de bırakır
const LOOT = { boar: ['wolf', 'bandit', 'alpha'], crab: ['guard', 'shroom', 'chief'], golem: ['skel', 'golem', 'queen'], shadow: ['shadow', 'frostw', 'lord'] };
const LIFE = 480, CREW = [
  ['Kerem', 'genc', { weapon: 'demir_kilic', shield: 'demir_kalkan', chest: 'avci_zirhi', boots: 'avci_botu' }],
  ['Baran', 'savasci', { weapon: 'savas_baltasi', shield: 'yengec_kalkan', head: 'demir_migfer', chest: 'demir_zirh', boots: 'sovalye_botu' }],
  ['Tuna', 'genc', { weapon: 'goblin_satiri', shield: 'kabuk_kalkan', head: 'goblin_migferi', chest: 'zincir_zirh', boots: 'yol_botu' }],
];
// s: 0 yok, 1 bekliyor, 2 dövüş, 3 bitti
export const dv = { s: 0, t: 0, x: 0, z: 0, e: null, k: null }; let scene, next = 260, crew = [], hid = true;
export const init = (sc) => { G.dev = dv; scene = sc; };
export function reset() { dv.s = 0; dv.e = null; next = 260; hide(); }
const hide = () => { hid = true; for (const h of crew) h.r.root.visible = false; };
const busy = () => G.run || G.bk?.s || G.gt?.s || G.ev || G.big || G.S.lvl < KIND[0][2] || G.P.state === 'dead' || G.P.fish || G.tut;

function place([ax, az]) {
  for (let n = 0; n < 240; n++) {
    const a = rnd(0, 6.283), r = Math.sqrt(random()) * 44, x = ax + cos(a) * r, z = az + sin(a) * r;
    if (blocked(x, z, 3) || terrain(x, z) < -0.2 || hypot(x, z) < 42 || Math.abs(x) > 200 || Math.abs(z) > 200 || D.CAMPS.some((c) => hypot(c[4] - x, c[5] - z) < 11 - n * 0.02) || D.STONES.some((q) => hypot(q[1] - x, q[2] - z) < 14) || D.ELITES.some((q) => hypot(q[2] - x, q[3] - z) < 24) || hypot(x - D.ARENA[0], z - D.ARENA[1]) < 30) continue;
    let free = 0; for (let i = 0; i < 12; i++) { const c = cos(i * 0.5236), s = sin(i * 0.5236); if (!blocked(x + c * 6, z + s * 6, 0.9)) free++; if (terrain(x + c * 5, z + s * 5) < -0.35) free -= 2; } if (free > 9) return [x, z];
  } return null;
}
export function open(kind, p) {
  const l = G.S.lvl, L = KIND.filter((q) => q[2] <= l + 1), q = kind ? KIND.find((o) => o[0] === kind) : random() < 0.6 ? L.at(-1) : L[(random() * L.length) | 0]; if (!q) return false; p ??= place(q[6]); if (!p) return false;
  const [k, name, lv, hpM, dmgM, sc, , call, shot, faz, pat] = q, b = D.ENEMIES[k], lvl = max(lv, min(l + 1, lv + 8)), c = { ...b, name, big: true, boss: true, elite: true, still: false, solid: false, h: b.h * sc, r: b.r * (1 + (sc - 1) * 0.62), sight: 9, range: 5.4, cool: 1.25, speed: min(4.4, b.speed), pat, call, shot, faz };
  const e = guardian(k, lvl, p[0], p[1], { c, sc, dev: 1, dir: rnd(0, 6), hpM, dmgM, xpM: 14 }); Object.assign(dv, { s: 1, t: 0, x: p[0], z: p[1], e, k: q }); team();
  UI.banner(name + ' uyandı', `${zoneAt(...p).name}. Gezginler toplanıyor, sen de yetiş`); UI.toast('Haritadaki kırmızı işarete git'); A.play('bigwarn'); return true;
}
// Gezginler ilk devde hazırlanır, sonra saklanır
function team() {
  CREW.forEach(([name, look, eq], i) => { const h = crew[i] ??= { name, i, r: null, eq, look }; Object.assign(h, { x: dv.x, z: dv.z, t: 0, s: 'idle', cd: rnd(0.5, 1.6), n: 0, walk: i, m: 0, dir: 0, on: 0, say: rnd(2, 9), kx: 0, kz: 0 }); });
}
function ready(h) {
  h.r = initRig(makeHero(h.look)); h.r.dress(h.eq); h.r.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(h.r.root); h.r.root.visible = false;
}
const LINES = [['Dikkat et, sağa sola savuruyor!', 'Hep birlikte!', 'Yere bak, kızardığı yerden çekil!'], ['Bunu hana anlatacağız!', 'Dayan, az kaldı!', 'Zırhı kalın ama açığı var!'], ['Arkasına geçin!', 'Bir daha vur!', 'Kaçma, dev azman!']];
const WAIT = ['Tam zamanında. Birlikte girelim!', 'Sen başla, arkandayız.', 'Üçümüz yetmeyiz, iyi ki geldin.'];
const speak = (h, a) => G.fx.text(h.x, 2.5, h.z, a, '#ffe9b0', 14);

function crewStep(h, e, dt) {
  const P = G.P, fight = dv.s === 2 && e.st !== 'dead', d = hypot(e.x - h.x, e.z - h.z); h.t += dt; h.cd -= dt;
  // Yer: savaşta devin çevresinde, değilken biraz uzağında. Ağır saldırı gelirken geri çekilirler
  const back = atan2(P.x - e.x, P.z - e.z), a = fight ? back + (h.i - 1) * 1.35 + PI : back + (h.i - 1) * 0.5 + 0.9, danger = fight && e.st === 'wind' && e.at?.big, R = fight ? e.c.r + (danger ? 5.4 : 1.7) : 10.5, tx = e.x + sin(a) * R, tz = e.z + cos(a) * R, dx = tx - h.x, dz = tz - h.z, l = hypot(dx, dz);
  let v = 0, want = atan2(e.x - h.x, e.z - h.z);
  if (dv.s === 3) { if (h.t > 5) { want = atan2(h.x - P.x, h.z - P.z); v = 4.4; } }
  else if (h.s === 'idle' && l > (h.go ? 0.35 : 1.3)) { h.go = 1; v = min(danger ? 6.4 : 5.2, l * 4); if (l > 1.6 || danger) want = atan2(dx, dz); } else h.go = 0;
  h.dir += turn(want, h.dir) * (1 - exp(-9 * dt)); const mx = v ? (dv.s === 3 ? sin(h.dir) : dx / (l || 1)) * v : 0, mz = v ? (dv.s === 3 ? cos(h.dir) : dz / (l || 1)) * v : 0; h.kx *= exp(-6 * dt); h.kz *= exp(-6 * dt);
  h.x += (mx + h.kx) * dt; h.z += (mz + h.kz) * dt; { const q = hypot(h.x - e.x, h.z - e.z), r = e.c.r + 0.5; if (e.st !== 'dead' && q < r && q > 0.01) { h.x = e.x + (h.x - e.x) / q * r; h.z = e.z + (h.z - e.z) / q * r; } } collide(h, 0.45);
  h.m += (min(1, v / 5) - h.m) * (1 - exp(-10 * dt)); h.walk += dt * v * 2.1;
  // Devin saldırısı savaşçılara da dokunur, ama onları yere sermez
  if (fight && h.was === 'wind' && e.st !== 'wind' && e.at?.big && d < e.c.r + 3 && random() < 0.6) { h.s = 'hit'; h.t = 0; const q = atan2(h.x - e.x, h.z - e.z); h.kx = sin(q) * 7; h.kz = cos(q) * 7; G.fx.spark(h.x, 1, h.z, '#ffe0a0', 8, 2.5, 0.18, 2, 0.4, 3); } h.was = e.st;
  if (h.s === 'hit' && h.t > 0.45) { h.s = 'idle'; h.t = 0; }
  if (h.s === 'idle' && fight && !danger && d < e.c.r + 2.4 && h.cd <= 0) { h.s = 'atk'; h.t = 0; h.hit = 0; h.n = (h.n + 1) % 4; }
  if (h.s === 'atk') { if (!h.hit && h.t > 0.26) { h.hit = 1; if (e.st !== 'dead' && !e.inv && d < e.c.r + 3) { const n = Math.round(e.max * rnd(0.0021, 0.0034) * (h.n === 3 ? 1.6 : 1)); e.hp = max(1, e.hp - n); const q = 1 - e.c.r * 0.8 / (d || 1), x = h.x + (e.x - h.x) * q, z = h.z + (e.z - h.z) * q; G.fx.spark(x, 1.1, z, e.c.blood, 5, 2.4, 0.15, 2, 0.35, 5); G.fx.text(x, 1.9, z, `${n}`, '#b9c6d2', 11); A.ally(e.c.mat, x, z); } } if (h.t > 0.62) { h.s = 'idle'; h.t = 0; h.cd = rnd(0.35, 1.25); } }
  if ((h.say -= dt) <= 0) { h.say = rnd(9, 17); if (hypot(P.x - h.x, P.z - h.z) < 14 && dv.s < 3) speak(h, fight ? LINES[h.i][(random() * 3) | 0] : WAIT[h.i]); }
}
function crewPose(h, dt) {
  const r = h.r, w = h.s === 'atk', still = 1 - h.m, k = 1 - exp(-(w ? 30 : 18) * dt), g = heroGait(r, h.walk, h.m, G.time + h.i * 1.7, still), p = { ...g.p, ...g.legs }; let by = g.by;
  if (dv.s === 3 && h.t < 5) Object.assign(p, { armR: [-2.9 + 0.12 * sin(G.time * 7 + h.i), 0, -0.25], foreR: [-0.2], weapon: [1.4], head: [-0.25], armL: [-0.4, 0, 0.4] });
  else if (h.m < 0.6 || w) for (const n in GUARD) p[n] = GUARD[n].slice();
  if (w) { const S = SWING[h.n], base = { ...p }; keys(p, h.t, [[0, base], [0.14, S.a], [0.2, S.a], [0.28, S.b], [0.42, S.c], [0.62, base]]); p.legR[0] += 0.3 * still; p.legL[0] -= 0.4 * still; p.shinL[0] += 0.3 * still; by -= 0.05; }
  if (h.s === 'hit') Object.assign(p, { torso: [-0.4, 0.3], head: [0.25, -0.2], armR: [-0.5, 0, -0.8], armL: [-0.4, 0, 0.8] });
  pose(r, p, k); r.body.position.y += (r.hip + by - r.body.position.y) * k; r.root.position.set(h.x, H(h.x, h.z), h.z); r.root.rotation.y = h.dir;
}
// Dev yıkıldı: ganimet, sevinç ve dağılma
export function fallen(e) {
  const S = G.S, l = e.lvl, first = !S.stat.dev, rune = 4, dust = 3 + (l > 12), T = LOOT[e.k], it = []; S.rune += rune; S.dust += dust; S.stat.dev = (S.stat.dev || 0) + 1; for (let i = 0; i < (first ? 4 : 3); i++) { let id, n = 0; do id = roll(T[i % T.length], i ? 2.4 : 3.2); while (it.some((q) => q.id === id) && n++ < 12); it.push(mint(id, l, i ? 2 : 3)); }
  for (const m of G.enemies) if (m.minion && m.st !== 'dead' && hypot(m.x - e.x, m.z - e.z) < 30) { G.fx.puff(m.x, 0.6, m.z, '#8a7a68', 5, 1.4, 0.7, 0.5, 0.9); m.st = 'dead'; m.t = 1; }
  spill(e.x, e.z, it, Math.round((60 + 34 * l) * rnd(0.9, 1.2))); [[`+${rune} efsun taşı`, '#7fe8d8'], [`+${dust} toz`, '#d9b8ff']].forEach(([a, c], i) => G.fx.text(e.x, 2.6 + i * 0.5, e.z, a, c, 16)); G.fx.ring(e.x, e.z, 11, dv.k[8], 1.1);
  dv.s = 3; dv.t = 0; next = rnd(840, 1200); for (const h of crew) { h.t = 0; h.s = 'idle'; } UI.banner(`${e.c.name} devrildi`, first ? 'Gezginler adını artık biliyor' : 'Gezginler kılıçlarını kaldırıyor'); A.play('quest'); QS.did('dev'); UI.sync(); save();
}
export function update(dt) {
  if (G.mode !== 'play' || G.paused) return; const P = G.P, e = dv.e;
  if (!dv.s) { if ((next -= dt) <= 0 && !busy() && !open()) next = 60; return; }
  dv.t += dt; const d = hypot(P.x - e.x, P.z - e.z);
  if (dv.s === 1 && e.st !== 'idle' && e.st !== 'dead') { dv.s = 2; for (const h of crew) speak(h, ['Saldırın!', 'Şimdi!', 'Haydi!'][h.i]); } else if (dv.s === 2 && (e.st === 'back' || e.st === 'idle')) dv.s = 1;
  if (dv.s < 3) { dv.x = e.x; dv.z = e.z; if (e.rig && e.st !== 'dead') { if (random() < dt * 16) { const a = random() * 6.283, r = e.c.r * rnd(0.7, 1.2); G.fx.spark(e.x + cos(a) * r, rnd(0.2, e.c.h * 0.8), e.z + sin(a) * r, dv.k[8], 1, 0.4, 0.22, 1.2, 1, -0.9); } if (!e.rig.heavy && e.mv && (e.stp = (e.stp || 0) - dt) <= 0) { e.stp = 0.42; A.stomp(e.x, e.z, 1); G.fx.puff(e.x, 0.05, e.z, '#a08a68', 3, 1.4, 1.2, 0.2, 0.7, 0.3); } } }
  if (dv.s === 1 && (dv.t > LIFE || G.run) && d > 26) { e.st = 'dead'; e.t = 9; e.dev = 2; dv.s = 0; next = rnd(420, 700); hide(); if (!G.run) UI.toast(`${e.c.name} yeniden uykuya daldı`); return; }
  // Gezginler yalnızca yakındayken canlandırılır. Hazırlıkları, oyuncu daha yoldayken saniyelere yayılır
  const raw = crew.find((h) => !h.r); if (raw && (dv.t > (raw.i + 1) * 1.3 || d < 14)) ready(raw);
  const near = d < 46 || dv.s === 3; if (!near) { if (!hid) hide(); if (dv.s === 1 && d > 60) return; } hid = !near;
  for (const h of crew) { if (!h.r) continue; h.r.root.visible = near && !(dv.s === 3 && h.t > 11); if (!h.on) { h.on = 1; const a = h.i * 0.6 + 2; h.x = e.x + sin(a) * 11; h.z = e.z + cos(a) * 11; } if (h.r.root.visible) { crewStep(h, e, dt); crewPose(h, dt); } }
  if (dv.s === 3 && dv.t > 13) { dv.s = 0; dv.e = null; hide(); }
}
