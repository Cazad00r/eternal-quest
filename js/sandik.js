// Sandıklar: dünyada aynı anda birkaç tane, her seferinde başka yerde durur. Her birini adı olan bir muhafız bekler.
// Anahtar yalnız o muhafızdan düşer ve yalnız o sandığı açar. Açılan sandık kaybolur, bir süre sonra başka yerde yenisi belirir.
import { V } from './yer.js';
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import { merge } from './geo.js';
import { propMat } from './models.js';
import { H, blocked, collide, glowSprite, roadDist, terrain, zoneAt } from './world.js';
import { mint, roll } from './esya.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as QS from './quest.js';
import * as HZ from './hazine.js';
import { G, guardian, spill, itemMesh, save } from './game.js';
import { kese } from './denge.js';

const { hypot, sin, cos, random, min, max, abs } = Math, rnd = (a, b) => a + random() * (b - a), pick = (a) => a[random() * a.length | 0];
export const MAX = 7; const S = () => G.S, live = new Map(); let scene, geo = [], ringG, ringM, t0 = 0;
// Sandığın türü, yaratığın seviyesinden gelir: [ad, anahtar, tahta, koyu tahta, kuşak, kilit, ışık]
export const KIND = [['Tahta Sandık', 'Paslı Anahtar', '#8a5a2e', '#6d4522', '#7a828c', '#c9a052', '#ffd98a'], ['Demirli Sandık', 'Demir Anahtar', '#5b3a24', '#452a19', '#aeb8c2', '#e0a93a', '#8fd0ff'], ['Kadim Sandık', 'Kadim Anahtar', '#2f2a44', '#221d35', '#d9a13a', '#7be0ff', '#c08aff']];
const NAMES = { boar: 'Kırıkdiş', wolf: 'Gripençe', crab: 'Kayakıskaç', scout: 'Sinsi Gork', guard: 'Demirkafa Urz', shaman: 'Kara Tılsım Zog', shroom: 'Çürükşapka', skel: 'Yeminli Yüzbaşı', skelm: 'Sönmüş Göz', spider: 'Ağören', golem: 'Eski Nöbet', frostw: 'Buzdiş', iceg: 'Donmuş Nöbet', imp: 'Külboynuz', bandit: 'Kasap Turgal', archer: 'Tek Göz Selim', leech: 'Kanemen', toad: 'Çamurbaba', drowned: 'Batık Kaptan', witch: 'Yosunlu Nene', root: 'Bin Yıllık Kök', wisp: 'Ayaz Ağıtı', bat: 'Külkanat', shadow: 'Suskun Gölge', sazpusu: 'Kızıl Çizgi', fenerci: 'Yalancı Işık', tuzheykel: 'Dönüp Bakan', cancrab: 'Kaptan Çanı', korsan: 'Üç Kanca', karga: 'Gümüş Gaga', cinlayan: 'Baş Tayfa', suskunkal: 'Son Emir', ksuluk: 'Kızıl Göbek', camkarinca: 'Kor Taşıyan', aynapence: 'Dördüncü Yansıma', zincirmaymun: 'Şişe Kıran', yildirimkeci: 'Eski Fırtına', boszirh: 'Yemin Artığı', camruh: 'Kırık Yankı', camyengec: 'Fırın Artığı', gokgez: 'Kopan Halka', bkarga: 'Bulut Gölgesi', ruzgar: 'Son Nefes', fbekci: 'Eğri Fener', dfener: 'Mavi Davet', hkorsan: 'Boş Pelerin', tuzlu: 'Kara Bakış' };
/** Sandık ya da gömü bu haritanın bir kampına mı bağlı? */
export const burada = (c) => D.CAMPS.some((q) => q[0] === c.k && hypot(q[4] - c.x, q[5] - c.z) < q[6] + 21);
const tier = (l) => (l < 7 ? 0 : l < 14 ? 1 : 2);
export const nameOf = (c) => `Muhafız ${NAMES[c.k] || D.ENEMIES[c.k].name}`, keyName = (c) => KIND[c.t][1], where = (c) => zoneAt(c.x, c.z).name;
export const keys = () => S().sc.L.filter((c) => c.s === 1);

function model(t) {
  const [, , w, w2, m, l] = KIND[t], B = (x, m1 = 1) => ['box', [0.13, 0.56, 0.86], m, [x, 0.29, 0], [0, 0, 0], 1, m1], n = t === 2 ? 1.6 : 1;
  const box = [['box', [1.16, 0.5, 0.78], w2, [0, 0.27, 0]], ...[0, 1, 2].flatMap((i) => [1, -1].map((s) => ['box', [1.18, 0.15, 0.05], i % 2 ? w2 : w, [0, 0.11 + i * 0.165, s * 0.395]])), ...[-0.42, 0, 0.42].map((x) => B(x)), ['box', [1.24, 0.09, 0.88], m, [0, 0.05, 0], [0, 0, 0], 1, 1], ['box', [1.24, 0.07, 0.88], m, [0, 0.53, 0], [0, 0, 0], 1, 1], ...[-0.55, 0.55].flatMap((x) => [-0.38, 0.38].map((z) => ['ball', [0.075, 9], l, [x, 0.1, z], [0, 0, 0], 1, 1])), ...[-0.61, 0.61].map((x) => ['tor', [0.1, 0.022, 14], m, [x, 0.33, 0], [0, 1.571, 0], 1, 1]), ['box', [1.02, 0.03, 0.64], '#ffcf5a', [0, 0.5, 0], [0, 0, 0], 1, 1.4], ...[[-0.3, 0.1], [0.05, -0.15], [0.32, 0.12], [0.1, 0.18]].map(([x, z], i) => ['ball', [0.1, 9], i === 1 ? '#7be0ff' : '#ffd86a', [x, 0.53, z], [0, 0, 0], [1, 0.6, 1], 1.4])];
  const lid = [['cyl', [0.4, 0.4, 1.12, 20], w, [0, 0, 0.39], [0, 0, 1.571], [0.82, 1, 1]], ...[-0.42, 0, 0.42].map((x) => ['cyl', [0.425, 0.425, 0.13, 20], m, [x, 0, 0.39], [0, 0, 1.571], [0.84, 1, 1], 1]), ['box', [1.22, 0.08, 0.86], m, [0, 0.02, 0.39], [0, 0, 0], 1, 1], ['box', [0.26, 0.3, 0.08], l, [0, -0.02, 0.83], [0, 0, 0], 1, n], ['cyl', [0.035, 0.035, 0.05, 10], '#14100c', [0, -0.01, 0.87], [1.571, 0, 0]], ['box', [0.03, 0.09, 0.05], '#14100c', [0, -0.06, 0.87]]];
  return [merge(box), merge(lid)];
}
export const KEYGEO = (t) => { const [, , , , m, l] = KIND[t], a = t ? l : '#b08a5a'; return [['tor', [0.17, 0.045, 18], a, [0, 0.36, 0], [0, 0, 0], 1, 1.2], ['tor', [0.075, 0.025, 12], m, [0, 0.36, 0], [0, 0, 0], 1, 1.2], ['cyl', [0.042, 0.042, 0.62, 10], a, [0, -0.1, 0], [0, 0, 0], 1, 1.2], ['cyl', [0.07, 0.07, 0.06, 10], m, [0, 0.16, 0], [0, 0, 0], 1, 1.2], ['box', [0.2, 0.07, 0.05], a, [0.11, -0.34, 0], [0, 0, 0], 1, 1.2], ['box', [0.14, 0.06, 0.05], a, [0.08, -0.22, 0], [0, 0, 0], 1, 1.2]]; };

export function init(sc) {
  scene = sc; geo = KIND.map((_, i) => model(i)); ringG = new T.RingGeometry(0.82, 1, 40).rotateX(-Math.PI / 2);
  ringM = new T.MeshBasicMaterial({ color: '#ffc24a', transparent: true, opacity: 0.55, depthWrite: false });
}
// Açılıştaki ön çizim için: halka ve anahtar malzemeleri yolda derlenmesin
export const warm = () => { const g = new T.Group(); g.add(new T.Mesh(ringG, ringM), new T.Mesh(geo[0][0], propMat), new T.Mesh(geo[1][0], propMat)); g.children[1].castShadow = g.children[1].receiveShadow = true; return g; }; // sonuncusu gölge almayan eşyaların hattı
function show(c) {
  const g = new T.Group(), b = new T.Mesh(geo[c.t][0], propMat), l = new T.Mesh(geo[c.t][1], propMat), w = glowSprite(KIND[c.t][6], 2.6); l.position.set(0, 0.55, -0.39); w.position.y = 0.6; w.material.opacity = 0.35; b.castShadow = l.castShadow = b.receiveShadow = true; g.add(b, l, w);
  g.position.set(c.x, H(c.x, c.z), c.z); const nx = terrain(c.x - 0.6, c.z) - terrain(c.x + 0.6, c.z), nz = terrain(c.x, c.z - 0.6) - terrain(c.x, c.z + 0.6); g.rotation.set(nz * -0.8, c.d, nx * 0.8, 'YXZ'); g.scale.setScalar(1.12 + c.t * 0.08); scene.add(g);
  live.set(c.i, { g, lid: l, w, o: c.s === 2 ? 1 : 0, t: 0 });
}
function hide(i) { const v = live.get(i); if (v) scene.remove(v.g); live.delete(i); }
function guard(c) {
  const e = guardian(c.k, c.l, c.gx, c.gz, { chest: c.i, hpM: 3.1, dmgM: 1.2, xpM: 5, sc: 1.3, dir: c.d }); const o = D.ENEMIES[c.k]; e.c = { ...o, name: nameOf(c), r: o.r * 1.25, h: o.h * 1.3, big: true, elite: true, sight: o.sight + 1, speed: o.speed * 0.95 }; return e;
}
// Yeni sandık: seviyeye uygun bir kampın yakınında, yoldan biraz içeride, boş ve düz bir yer
function place(far) {
  const s = S(), sc = s.sc, near = sc.L.filter((c) => abs(c.l - s.lvl) < 5).length < 4, C = D.CAMPS.filter((c) => c[1] <= s.lvl + 9 && (!near || abs(c[1] - s.lvl) < 4)), P = G.P;
  for (let n = 0; n < 160; n++) {
    const q = pick(C.length ? C : D.CAMPS), a = rnd(0, 6.283), r = q[6] + rnd(5, 15), x = q[4] + cos(a) * r, z = q[5] + sin(a) * r;
    if (blocked(x, z, 1.7) || hypot(x, z) < 34 || roadDist(x, z) < 4.5 || (far && hypot(x - P.x, z - P.z) < 45) || sc.L.some((c) => hypot(c.x - x, c.z - z) < 42) || D.SHRINES.some((e) => hypot(x - e[0], z - e[1]) < 9) || D.ELITES.some((e) => hypot(x - e[2], z - e[3]) < 17) || hypot(x - D.ARENA[0], z - D.ARENA[1]) < 26 || hypot(x - D.CHIEF[1], z - D.CHIEF[2]) < 17 || D.PONDS.some((e) => hypot(x - e[0], z - e[1]) < e[2] + 3)) continue;
    if (hypot(terrain(x + 1, z) - terrain(x - 1, z), terrain(x, z + 1) - terrain(x, z - 1)) > 0.8) continue;
    const g = { x: x + sin(a + 3.14) * 2.6, z: z + cos(a + 3.14) * 2.6 }; collide(g, 1); const l = min(24, q[2] + 1), c = { i: ++sc.n, x: +x.toFixed(1), z: +z.toFixed(1), gx: +g.x.toFixed(1), gz: +g.z.toFixed(1), d: +rnd(-0.6, 0.6).toFixed(2), k: q[0], l, t: tier(l), s: 0, h: 0, e: 0 };
    sc.L.push(c); return c;
  }
  return null;
}
// Oyun açılırken: kayıttaki sandıklar yerine konur, eksikler tamamlanır
export function start() {
  for (const i of [...live.keys()]) hide(i); const sc = S().sc;
  // Her haritanın sandıkları ayrı durur: öteki haritanınkiler dönüşe kadar sc.D içinde bekler
  const hepsi = [...sc.L, ...(sc.D || [])]; sc.D = hepsi.filter((c) => !burada(c)); sc.L = hepsi.filter((c) => burada(c) && c.s !== 2); while (sc.L.length < MAX && place(false)); refill();
}
export function refill() { for (const c of S().sc.L) { if (!live.has(c.i)) show(c); if (c.s === 0 && !G.mobs.some((e) => e.chest === c.i)) guard(c); } }
export function dropKey(e) {
  const c = S().sc.L.find((q) => q.i === e.chest); if (!c || c.s) return; const g = itemMesh('anahtar' + c.t, KIND[c.t][6]); scene.add(g);
  G.loot.push({ key: c.i, g, x: e.x, z: e.z, vx: rnd(-1.5, 1.5), vz: rnd(-1.5, 1.5), y: 0.6, vy: 7, t: 0 }); A.play('key'); G.fx.ring(e.x, e.z, 3, KIND[c.t][6], 0.8);
}
export function takeKey(i) { const c = S().sc.L.find((q) => q.i === i); if (!c) return; c.s = 1; c.h = 1; A.play('key'); UI.toast(`${keyName(c)} sende. Yalnız ${where(c)} bölgesindeki ${KIND[c.t][0].toLocaleLowerCase('tr')} açılır.`, 3800); UI.sync(); save(); }
function open(c) {
  const s = S(), P = G.P; P.grab = 0.55; P.dir = Math.atan2(c.x - P.x, c.z - P.z); c.s = 2; c.e = s.time; A.play('unlock'); const l = c.l, fx = G.fx;
  const gold = kese(l, 14 * rnd(0.85, 1.25) * (1 + c.t * 0.25)), it = [mint(roll(c.k, 1.9 + c.t * 0.35), l, 2)]; if (c.t && random() < 0.55) it.push(mint(roll(c.k, 1.6), l, 1)); if (random() < 0.12 + c.t * 0.1) it.push(mint(roll(c.k, 2.4), l, 2));
  const iron = 2 + (l >> 2), dust = c.t + (random() < 0.4), rune = 1 + c.t + (random() < 0.35); s.iron += iron; s.dust += dust; s.rune += rune;
  setTimeout(() => { A.play('rare'); fx.spark(c.x, 0.9, c.z, '#ffd76a', 46, 2.6, 0.18, 6.5, 1, 7); fx.ring(c.x, c.z, 3.6, KIND[c.t][6], 0.8); fx.flash(c.x, 1, c.z, KIND[c.t][6], 3); spill(c.x, c.z, it, gold); [[`+${iron} demir`, '#c8d2dc'], [`+${rune} efsun taşı`, '#7fe8d8'], dust && [`+${dust} toz`, '#d9b8ff']].filter(Boolean).forEach(([a, k], i) => fx.text(c.x, 1.6 + i * 0.5, c.z, a, k, 16)); }, 380);
  if (random() < 0.3) setTimeout(() => HZ.give(c.x, c.z), 900); s.sc.t = max(s.sc.t, s.time + rnd(150, 330)); UI.sync(); QS.stat('chest'); save();
}
export function spots(t) {
  if (G.run) return; for (const c of S().sc.L) if (c.s === 1) t(c.x, c.z, 'Sandığı aç', () => open(c), 0.4); else if (c.s === 0) t(c.x, c.z, 'Sandık kilitli', () => { A.play('locked'); const v = live.get(c.i); if (v) v.sh = 0.4; UI.toast(`Kilitli. Anahtarı ${nameOf(c)} taşıyor.`); });
}
export function update(dt) {
  const s = S(), sc = s.sc, P = G.P; t0 -= dt;
  for (const c of sc.L) { const v = live.get(c.i); if (!v) continue; const d = max(abs(c.x - G.cx), abs(c.z - G.cz)); v.g.visible = d < 38 && !G.run; if (!v.g.visible) continue; v.t += dt; if (!c.h && hypot(c.x - P.x, c.z - P.z) < 17) { c.h = 1; if (c.s === 0) UI.toast(`${KIND[c.t][0]} bulundu. ${nameOf(c)} başında bekliyor.`, 3200); }
    if (c.s === 2) v.o = min(1, v.o + dt * 2.2); const q = v.o; v.lid.rotation.x = -1.95 * (1 - (1 - q) ** 3) + (v.sh > 0 ? sin(v.sh * 60) * 0.03 : 0); if (v.sh > 0) { v.sh -= dt; v.g.position.x = c.x + sin(v.sh * 70) * 0.025; }
    v.w.material.opacity = c.s === 2 ? max(0, 0.5 - (s.time - c.e) * 0.03) : 0.26 + 0.12 * sin(v.t * 2.1); if (c.s < 2 && random() < dt * 1.6) G.fx.spark(c.x + rnd(-0.6, 0.6), rnd(0.4, 1.1), c.z + rnd(-0.4, 0.4), KIND[c.t][6], 1, 0.15, 0.12, 0.7, 0.8, -0.5);
    if (c.s === 2 && s.time - c.e > 14) { v.g.scale.multiplyScalar(max(0, 1 - dt * 5)); } }
  // Muhafızın ayağının dibindeki altın halka
  for (const e of G.enemies) if (e.chest) { if (!e.ring) { e.ring = new T.Mesh(ringG, ringM); e.ring.renderOrder = 1; } if (e.st === 'dead') scene.remove(e.ring); else { if (!e.ring.parent) scene.add(e.ring); e.ring.position.set(e.x, H(e.x, e.z) + 0.07, e.z); e.ring.scale.setScalar(e.c.r + 0.55 + sin(G.time * 3) * 0.05); e.ring.visible = e.rig?.root.visible !== false; } }
  if (t0 > 0) return; t0 = 1; for (let i = sc.L.length - 1; i >= 0; i--) { const c = sc.L[i]; if (c.s === 2 && s.time - c.e > 15) { hide(c.i); sc.L.splice(i, 1); } }
  if (sc.L.length < MAX && s.time > sc.t && !G.run) { sc.t = s.time + rnd(120, 260); if (place(true)) refill(); }
  // Muhafız ölmüş ama anahtar alınmadan kaybolmuşsa nöbet yeniden başlar
  for (const c of sc.L) if (c.s === 0 && !G.mobs.some((e) => e.chest === c.i) && !G.loot.some((l) => l.key === c.i)) guard(c);
}
export const gone = (e) => { if (e.ring) { scene.remove(e.ring); e.ring = null; } };
