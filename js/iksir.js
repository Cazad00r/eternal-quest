// Hız iksiri: Şifacı Mira'dan alınır, arada yaratıklardan da düşer. Bir süre daha hızlı yürütür; at sırtında süresi işlemez.
import * as D from './data.js';
import { G, save } from './game.js';
import * as BN from './binek.js';
import * as UI from './ui.js';
import * as A from './audio.js';

export const TIME = 180, MAX = 10, FULL = TIME * 3; let dust = 0;
export const count = () => G.S.hizn || 0, left = () => G.S.hiz || 0, price = (n = 1) => { const p = 20 + Math.min(40, G.S.lvl) * 5; return n > 1 ? Math.round(p * n * 0.85) : p; };
export function add(n = 1) { const v = Math.min(n, MAX - count()); if (v > 0) { G.S.hizn = count() + v; UI.sync(); } return v; }
export function buy(n) { const s = G.S, c = price(n); if (s.gold < c || count() + n > MAX) { A.play('no'); return false; } s.gold -= c; add(n); A.play('coin'); save(); return true; }
export function drink() {
  const s = G.S, P = G.P; if (P.state === 'dead' || P.cd.haste > 0 || left() > FULL - TIME) return A.play('no'); if (!count()) { UI.toast(`Hız iksirin yok. ${D.ustaAdi('mira')} satıyor`); return A.play('no'); }
  const more = left() > 0; s.hizn--; s.hiz = left() + TIME; P.cd.haste = 1; P.drink = 0.6; A.play('potion'); G.fx.ring(P.x, P.z, 2.4, '#8fe9ff', 0.6); G.fx.spark(P.x, 1, P.z, '#8fe9ff', 18, 1.6, 0.18, 3, 0.8, 1); UI.toast(more ? 'Etkisi uzadı' : 'Adımların hafifledi'); UI.sync(); save();
}
// Sıradan yaratıkta ender, güçlüsünde daha sık
export function chance(e) { if (e.minion || G.S.lvl < 2 || Math.random() > (e.c.big || e.th || e.az ? 0.3 : 0.03) || !add()) return; G.fx.text(e.x, 1.7, e.z, '+1 hız iksiri', '#8fe9ff', 16); }
export function update(dt) {
  const s = G.S, P = G.P; if (!(s.hiz > 0) || P.state === 'dead' || BN.riding() || G.paused) return; s.hiz -= dt; if (s.hiz <= 0) { s.hiz = 0; UI.toast('Hız iksirinin etkisi geçti'); UI.sync(); return; }
  if ((P.moving || 0) > 0.5 && (dust -= dt) <= 0) { dust = 0.22; G.fx.spark(P.x - Math.sin(P.dir) * 0.35, 0.25, P.z - Math.cos(P.dir) * 0.35, '#bff2ff', 1, 0.5, 0.13, 0.4, 0.5, 0); }
}
