// Yetenek rünleri: her yetenek belli bir seviyede iki yoldan birini seçer. Seçim bedelsiz değiştirilebilir.
import * as A from './audio.js';
import { G } from './game.js';

const { sin, cos, random, hypot, min } = Math;
// yetenek > [açılma seviyesi, a: [ad, açıklama], b: [ad, açıklama]]
export const RUNES = {
  bash: [8, { a: ['Deprem', 'Darbe yere iner: çevrendeki herkes hasar alır ve sersemler.'], b: ['Demir Siper', 'Darbeden sonra 5 saniye %35 daha az hasar alırsın.'] }],
  spin: [11, { a: ['Girdap', 'İki dönüş daha atar ve yaratıkları kendine çeker.'], b: ['Kan Çemberi', 'Vurduğun her yaratık canının %1,2\'sini geri verir.'] }],
  ult: [14, { a: ['Ayaz', 'Patlama çevreyi dondurur: yaratıklar 3 saniye kıpırdayamaz.'], b: ['Yıldız Yağmuru', 'Patlamadan sonra 4 saniye boyunca kristaller yağar.'] }],
};
export const has = (k, v) => G.S.lvl >= RUNES[k][0] && G.S.yr?.[k] === v, open = (k) => G.S.lvl >= RUNES[k][0];
export const pick = (k, v) => { if (!open(k)) return false; (G.S.yr ??= {})[k] = v; return true; };
export const waiting = () => Object.keys(RUNES).some((k) => open(k) && !G.S.yr?.[k]);
let rain = 0, drop = 0;
const near = (r) => G.enemies.filter((e) => e.st !== 'dead' && hypot(e.x - G.P.x, e.z - G.P.z) - e.c.r < r);
// Kalkan Darbesi değince
export function bash(strike, stun) {
  const P = G.P, fx = G.fx;
  if (has('bash', 'a')) { strike({ mul: 1.15, r: 3.4, ang: 7, heavy: true, noen: true }); for (const e of near(3.4)) if (!e.c.big && !e.th) stun(e, 1.6); fx.ring(P.x, P.z, 5, '#e0b070', 0.6); fx.scar(P.x, P.z, 3, 4); fx.puff(P.x, 0.2, P.z, '#a8946c', 9, 1.4, 3, 0.5, 0.9); A.play('slam', P.x, P.z); }
  if (has('bash', 'b')) { P.sip = 5; fx.ring(P.x, P.z, 2.4, '#8fd6ff', 0.7); }
}
export const turns = () => (has('spin', 'a') ? 6 : 4);
// Kristal Dönüşü'nün her turunda; n vurulan sayısı
export function spin(n, heal) {
  const P = G.P; if (has('spin', 'b') && n) heal(P.max * 0.012 * min(5, n));
  if (has('spin', 'a')) for (const e of near(6)) if (!e.c.big && !e.c.still && !e.th) { const dx = P.x - e.x, dz = P.z - e.z, d = hypot(dx, dz) || 1; if (d > 1.7) { e.kx += dx / d * 5; e.kz += dz / d * 5; } }
}
export function ult(stun) {
  const P = G.P, fx = G.fx;
  if (has('ult', 'a')) { for (const e of near(6.4)) { if (e.th) continue; if (e.c.big) { e.poise += 25; continue; } stun(e, 3); fx.shards(e.x, e.z, 0.8, 6, '#6fc4ff', 2.6, 1); } fx.ring(P.x, P.z, 8, '#c8f0ff', 1); A.play('iceslam', P.x, P.z); }
  if (has('ult', 'b')) { rain = 4; drop = 0.3; }
}
export function update(dt, strike) {
  const P = G.P, fx = G.fx; if (P.sip > 0) { P.sip -= dt; if (random() < dt * 16) { const a = random() * 6.283; fx.spark(P.x + cos(a) * 0.7, 0.3 + random() * 1.4, P.z + sin(a) * 0.7, '#8fd6ff', 1, 0.2, 0.15, 0.7, 0.6, -0.4); } }
  if (rain <= 0 || P.state === 'dead') { rain = 0; return; } rain -= dt; if ((drop -= dt) > 0) return; drop = 0.33;
  const L = near(8.5), e = L.length && random() < 0.75 ? L[(random() * L.length) | 0] : null, a = random() * 6.283, r = 2 + random() * 4, x = e ? e.x : P.x + cos(a) * r, z = e ? e.z : P.z + sin(a) * r;
  fx.shards(x, z, 0.9, 7, '#9a5bff', 0.8, 1.5); fx.flash(x, 0.8, z, '#c9a4ff', 2.6); fx.ring(x, z, 2.2, '#9fd8ff', 0.4); fx.spark(x, 2.4, z, '#c9e8ff', 10, 1.6, 0.16, -3, 0.5, 3); A.play('cast', x, z); strike({ mul: 0.75, r: 2, ang: 7, noen: true, noult: true }, x, z);
}
export const guard = () => (G.P.sip > 0 ? 0.65 : 1);
