// Balık tutma: su kenarında olta atılır, vurunca çekilir, ip ortadaki altın bölgede tutularak kıyıya alınır.
// Hangi balığın çıkacağı suya, saate ve havaya bağlıdır. Tutulanlar balık defterine yazılır.
import { V } from './yer.js';
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import { merge } from './geo.js';
import { elMat, propMat } from './models.js';
import { H, depth, riverDist } from './world.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as QS from './quest.js';
import { I } from './input.js';
import { G, gainXp, save } from './game.js';

const { hypot, sin, cos, random, min, max, atan2, PI } = Math, rnd = (a, b) => a + random() * (b - a);
const sky = () => G.gok || { n: 0, rain: 0 }, where = (x, z) => (hypot(x - D.LAKE[0], z - D.LAKE[1]) < 42 ? 'gol' : G.zone?.id === 'bog' ? 'bog' : riverDist(x, z) < 14 ? 'nehir' : 'su');
// ad, nadirlik, en küçük ve en büyük boy (cm), renk, altın, ipucu, ağırlık (yer, hava)
export const FISH = {
  sazan: ['Göl Sazanı', 0, 25, 60, '#a8894a', 9, 'Her suda çıkar.', () => 10], alabalik: ['Dere Alası', 0, 20, 45, '#b7a070', 11, 'Akan suyu sever, nehirde ara.', (w) => (w === 'nehir' ? 10 : 0)], levrek: ['Gümüş Levrek', 1, 30, 75, '#c8d4de', 20, 'Gümüş Göl\'ün derin yerlerinde gezer.', (w) => (w === 'gol' ? 6 : 1)],
  yayin: ['Bataklık Yayını', 1, 50, 140, '#5a5f46', 26, 'Sisli Bataklık\'ın gölcüklerinde dibe yatar.', (w) => (w === 'bog' ? 11 : 0)], yilan: ['Ay Yılanbalığı', 2, 40, 110, '#6f86c9', 42, 'Yalnız gece vurur.', (w, k) => (k.n > 0.6 ? 6 : 0)], turna: ['Yağmur Turnası', 2, 45, 120, '#6fae7a', 46, 'Yağmur yağarken yüzeye çıkar.', (w, k) => (k.rain > 0.25 ? 8 : 0)],
  kristal: ['Kristal Sazan', 3, 30, 55, '#9fe0ff', 120, 'Kristal ışığı yutmuş. Her suda, çok ender.', () => 0.5], hayalet: ['Gümüş Hayalet', 4, 120, 190, '#eef6ff', 400, 'Gümüş Göl\'de, yalnız gece. Marlin onu kırk yıldır bekliyor.', (w, k) => (w === 'gol' && k.n > 0.6 ? 1.3 : 0)],
};
const NEED = [2.4, 3, 3.8, 4.8, 6.2], HARD = [0.8, 0.95, 1.12, 1.3, 1.5]; // çekme süresi ve direnç, nadirliğe göre
let scene, rod, bob, line, fishM = {}, fly = null, spot = null, spotT = 0; const P = () => G.P, tip = new T.Vector3(), v = new T.Vector3();
export const has = () => !!G.S.fish?.own, give = () => { (G.S.fish ??= { c: {}, b: {} }).own = 1; }, kinds = () => Object.keys(G.S.fish?.c || {}).length;

export function init(sc) {
  scene = sc; rod = new T.Group(); rod.add(new T.Mesh(merge([['cyl', [0.028, 0.042, 0.75, 8], '#6a4426', [0, 0, 0.15], [1.571, 0, 0]], ['cyl', [0.012, 0.027, 1.9, 7], '#a97c46', [0, 0, 1.45], [1.571, 0, 0]], ['tor', [0.05, 0.014, 12], '#c9a052', [0, -0.05, 0.3], [0, 1.571, 0], [1, 1, 1], 1], ['cyl', [0.05, 0.05, 0.05, 12], '#3b2a1c', [0, -0.05, 0.3], [0, 0, 1.571]]]), elMat)); rod.visible = false;
  bob = new T.Mesh(merge([['ball', [0.085, 12], '#d8402c', [0, 0.04, 0]], ['ball', [0.083, 12], '#f4ead2', [0, 0.005, 0]], ['cyl', [0.012, 0.012, 0.16, 6], '#3b2a1c', [0, 0.14, 0]]]), propMat); bob.visible = false; scene.add(bob);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(13 * 3), 3)); line = new T.Line(g, new T.LineBasicMaterial({ color: '#e8eef2', transparent: true, opacity: 0.6 })); line.frustumCulled = false; line.visible = false; scene.add(line);
}
const fishMesh = (id) => (fishM[id] ??= new T.Mesh(merge([['ball', [0.2, 14], FISH[id][4], [0, 0, 0], [0, 0, 0], [0.5, 0.8, 1.8], 0.6], ['cone', [0.16, 0.26, 4], FISH[id][4], [0, 0, -0.44], [1.571, 0, 0], [0.25, 1, 1], 0.5], ['cone', [0.1, 0.18, 4], FISH[id][4], [0, 0.17, 0], [-0.5, 0, 0], [0.2, 1, 1], 0.5], ['ball', [0.02, 6], '#14100c', [0.075, 0.04, 0.24]], ['ball', [0.02, 6], '#14100c', [-0.075, 0.04, 0.24]]]), propMat));
// Oyuncunun önünde ya da çevresinde yeterince derin su arar
function water() {
  const p = P(); if (depth(p.x, p.z) > 0.3) return null; let b = null, bs = 1e9; for (let i = 0; i < 16; i++) { const a = p.dir + (i % 2 ? 1 : -1) * (i + 1 >> 1) * 0.39, near = depth(p.x + sin(a) * 2.3, p.z + cos(a) * 2.3) > 0.12; if (!near) continue; for (const r of [4.2, 3.4]) { const x = p.x + sin(a) * r, z = p.z + cos(a) * r; if (depth(x, z) > 0.45 && i < bs) { bs = i; b = [x, z, a]; break; } } }
  return b;
}
export function spots(t) { const p = P(); if (!has() || G.run || p.at || p.state !== 'idle' || G.calm < 2) return; if (G.time > spotT || G.time < spotT - 1) { spotT = G.time + 0.3; spot = water(); } if (spot) t(p.x + sin(spot[2]) * 1.9, p.z + cos(spot[2]) * 1.9, 'Olta at', cast, 0, QS.active().some((a) => a.q.t === 'fish' && !a.s.ok) ? 3.5 : 0); } // balık görevi sürerken yanındaki köylünün "Konuş"u öne geçmesin
function cast() {
  const p = P(), w = water(); if (!w) return; G.auto = null; p.fish = { s: 'cast', t: 0, x: w[0], z: w[1], wait: rnd(2.6, 6.5) * (sky().rain > 0.25 ? 0.7 : 1), nib: rnd(0.8, 1.8) }; p.dir = w[2]; p.mx = p.mz = 0; A.play('dodge'); if (p.rig.weapon !== rod.parent) p.rig.weapon.add(rod); rod.visible = true; p.rig.weapon.scale.setScalar(0.001);
}
export function stop(msg) { const p = P(); if (!p.fish) return; p.fish = null; rod.visible = bob.visible = line.visible = false; p.rig.weapon.scale.setScalar(1); UI.olta(null); if (msg) UI.toast(msg); }
export const label = () => ({ cast: 'Bekle', wait: 'Oltayı topla', bite: 'Vur!', reel: 'Çek' })[P().fish.s];
export function pull() {
  const f = P().fish; if (f.s === 'wait') { if (f.t > 0.4) stop(); return; }
  if (f.s === 'bite') { const w = where(f.x, f.z), k = sky(), L = Object.entries(FISH).map(([id, q]) => [id, q[7](w, k)]); let r = random() * L.reduce((a, q) => a + q[1], 0), id = 'sazan'; for (const [i, q] of L) if ((r -= q) <= 0) { id = i; break; } Object.assign(f, { s: 'reel', t: 0, id, b: -0.15, v: 0, p: 0, out: 0, r: FISH[id][1], pullT: 0 }); G.fx.splash(f.x, f.z, 1.2); A.play('dodge'); return; }
  if (f.s === 'reel') { f.v += 1.15; f.pullT = 0.25; }
}
function caught(f) {
  const p = P(), S = G.S, q = FISH[f.id], u = (random() + random()) / 2, cm = Math.round(q[2] + (q[3] - q[2]) * u), B = S.fish, first = !B.c[f.id], rec = !first && cm > (B.b[f.id] || 0), gold = Math.max(1, Math.round(q[5] * (1 + S.lvl * 0.14) * (0.7 + u * 0.8) * 0.3)); B.c[f.id] = (B.c[f.id] || 0) + 1; B.b[f.id] = max(cm, B.b[f.id] || 0); (B.k ??= {})[f.id] = (B.k[f.id] || 0) + 1; S.stat.balik = kinds(); S.gold += gold;
  const m = fishMesh(f.id); m.scale.setScalar(0.9 + cm / 110); scene.add(m); fly = { m, t: 0, x: f.x, z: f.z }; G.fx.splash(f.x, f.z, 1.6); A.play(q[1] > 2 ? 'rare' : 'coin'); G.fx.text(p.x, 2.2, p.z, `${q[0]}, ${cm} cm`, D.RARITY[q[1]].color, 18); G.fx.text(p.x, 1.7, p.z, `+${gold} altın`, '#ffd76a', 15);
  gainXp(Math.round(D.mobXp('boar', S.lvl) * [0.6, 1, 1.8, 4, 12][q[1]] * (first ? 2 : 1))); if (first) UI.banner(q[0], `Balık defterine eklendi, ${kinds()}/${Object.keys(FISH).length}`); else if (rec) UI.toast(`Yeni rekor: ${q[0]}, ${cm} cm`);
  if (random() < 0.14) { const g = random(); if (g < 0.4) { S.iron += 2; UI.toast('Oltaya eski bir demir takıldı: +2 demir'); } else if (g < 0.75) { S.rune++; UI.toast('Balığın midesinden bir efsun taşı çıktı'); } else { S.dust++; UI.toast('Yosunların arasında parlak bir toz: +1 toz'); } }
  stop(); QS.fished(f.id); UI.sync(); save();
}
export function update(dt) {
  if (fly) { fly.t += dt; const k = min(1, fly.t / 0.75), p = P(); fly.m.position.set(fly.x + (p.x - fly.x) * k, -0.4 + (H(p.x, p.z) + 1.4) * k + sin(k * PI) * 1.8, fly.z + (p.z - fly.z) * k); fly.m.rotation.set(fly.t * 9, fly.t * 4, sin(fly.t * 30) * 0.4); if (k >= 1) { scene.remove(fly.m); fly = null; } }
  const p = P(), f = p.fish; if (!f) return; f.t += dt; if (p.state !== 'idle' || p.at || hypot(I.x, I.z) > 0.35 || G.run) return stop();
  if (f.s === 'cast' && f.t > 0.55) { f.s = 'wait'; f.t = 0; bob.visible = line.visible = true; G.fx.splash(f.x, f.z, 0.8); A.play('step'); }
  else if (f.s === 'wait') { if ((f.nib -= dt) <= 0) { f.nib = rnd(0.9, 2); f.dip = 0.18; G.fx.splash(f.x, f.z, 0.35); } if (f.t > f.wait) { f.s = 'bite'; f.t = 0; f.dip = 1.2; G.fx.splash(f.x, f.z, 1.1); G.fx.text(f.x, 1.4, f.z, '!', '#ffcf3c', 34); A.play('coin'); G.vib?.(30); } }
  else if (f.s === 'bite' && f.t > 1.25) { stop('Balık yemi kapıp kaçtı'); return; }
  else if (f.s === 'reel') {
    // Balık ipi geri çeker, her dokunuş ipi gerer. Altın bölgede kaldıkça balık yaklaşır
    const h = HARD[f.r]; f.v += (-2.1 * h + sin(f.t * 2.3 + f.x) * 0.9 * h + sin(f.t * 5.1) * 0.5 * h) * dt; f.v *= Math.exp(-2.2 * dt); f.b += f.v * dt; if (f.b < -1) { f.b = -1; f.v = max(0, f.v); } const ok = Math.abs(f.b) < 0.42; f.p = max(0, f.p + (ok ? dt : -dt * 0.45) / NEED[f.r]); f.out = Math.abs(f.b) > 0.93 ? f.out + dt : max(0, f.out - dt); if (random() < dt * 5) G.fx.splash(f.x + rnd(-0.4, 0.4), f.z + rnd(-0.4, 0.4), 0.5);
    UI.olta({ b: max(-1, min(1, f.b)), p: min(1, f.p), bad: !ok, n: 'İpi ortada tut, "Çek" düğmesine dokun' }); if (f.b > 1.06) return stop('İp koptu'); if (f.out > 1.7) return stop('Balık oltadan kurtuldu'); if (f.p >= 1) return caught(f);
  }
  f.dip = max(0, (f.dip || 0) - dt); f.pullT = max(0, (f.pullT || 0) - dt);
}
// Kol duruşu ve ipin çizimi; oyuncunun iskeleti yerleştikten sonra çağrılır
export function pose(p) { const f = P().fish; if (!f) return; const c = f.s === 'cast' ? min(1, f.t / 0.5) : 1, back = f.s === 'cast' ? sin(c * PI) * 1.5 : f.pullT > 0 ? 0.45 : f.s === 'reel' ? 0.12 : 0; Object.assign(p, { armR: [-0.95 - back, 0.25, 0], foreR: [-0.55], weapon: [1.45], armL: f.s === 'reel' ? [-1.05 - back * 0.6 + sin(f.t * 9) * 0.08, -0.55, 0] : [-0.15, 0, 0.1], foreL: f.s === 'reel' ? [-0.95] : [-0.3], torso: [0.08 - back * 0.22], legR: [0.18], legL: [-0.22], shinL: [0.12] }); }
export function draw() {
  const f = P().fish; if (!f) return; rod.rotation.set(f.s === 'cast' ? 0.2 : -0.35 - (f.pullT > 0 ? 0.35 : 0), 0, 0); rod.updateWorldMatrix(true, true); if (!bob.visible) return; rod.localToWorld(tip.set(0, 0, 2.38));
  const k = f.s === 'reel' ? min(1, f.p) * 0.45 : 0, x = f.x + (P().x - f.x) * k + (f.s === 'reel' ? sin(f.t * 3) * 0.25 : 0), z = f.z + (P().z - f.z) * k, y = -0.47 + sin(G.time * 2.2) * 0.025 - (f.dip > 0 ? 0.13 : 0); bob.position.set(x, y, z); bob.rotation.z = sin(G.time * 1.7) * 0.15;
  const L = line.geometry.attributes.position, sag = f.s === 'reel' ? 0.04 : 0.5; for (let i = 0; i < 13; i++) { const q = i / 12; v.set(tip.x + (x - tip.x) * q, tip.y + (y + 0.2 - tip.y) * q - sin(q * PI) * sag, tip.z + (z - tip.z) * q); L.setXYZ(i, v.x, v.y, v.z); } L.needsUpdate = true;
}
