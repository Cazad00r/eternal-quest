// Seçilmiş yaratıklar: sıradan bir yaratık arada bir güçlenmiş doğar. Adı ve ışığı farklıdır, zor ölür, iyi ganimet bırakır.
import * as D from './data.js';
import * as UI from './ui.js';
import { G } from './game.js';
import * as LN from './lanet.js';

const { random, hypot, sin, cos } = Math;
// ad, renk, can, hasar, boy, hız
export const KIND = [['Azgın', '#ff6a3c', 2.6, 1.4, 1.18, 1.18], ['Kadim', '#ffd24a', 4.2, 1.12, 1.32, 0.94], ['Lanetli', '#b98aff', 3.2, 1.25, 1.24, 1.05]];
export const RATE = 0.045;
// Doğuşta çağrılır: önceki hâli geri alır, zar tutarsa yeni bir tür verir
export function roll(e, k = random() < RATE ? (random() * KIND.length) | 0 : -1) {
  const b = D.ENEMIES[e.k]; if (!b || b.big || b.still || b.elite || e.minion || e.th || e.chest || e.gok || e.k === 'dummy') return;
  if (e.az) { e.max = e.az.hp; e.dmg = e.az.dmg; e.hp = e.max; e.c = b; e.sc = 1; e.xpM = 1; e.az = null; LN.kaldir(e); }
  if (k < 0 || e.lvl < 2) return; const [n, col, hp, dm, sc, sp] = KIND[k];
  e.az = { hp: e.max, dmg: e.dmg, c: col, n: 0 }; e.max = e.hp = Math.round(e.max * hp); e.dmg *= dm; e.sc = sc; e.xpM = hp + 0.8; e.c = { ...b, name: `${n} ${b.name}`, h: b.h * sc, r: b.r * (1 + (sc - 1) * 0.7), speed: b.speed * sp, sight: b.sight + 1 }; LN.ekle(e, LN.sec(LN.kac(e.lvl))); e.xpM += 0.6 * (e.ln?.length || 0);
}
export function update(dt) {
  for (const e of G.enemies) if (e.az && e.rig && e.st !== 'dead') {
    if (random() < dt * 12) { const a = random() * 6.283, r = e.c.r * (0.6 + random() * 0.6); G.fx.spark(e.x + cos(a) * r, 0.2 + random() * e.c.h * 0.7, e.z + sin(a) * r, e.az.c, 1, 0.3, 0.17, 1, 0.9, -0.9); }
    if (!e.az.n && hypot(e.x - G.P.x, e.z - G.P.z) < 11) { e.az.n = 1; G.fx.ring(e.x, e.z, 2.6, e.az.c, 0.8); UI.toast(e.ln ? `${e.c.name}: ${LN.adlar(e)}` : `${e.c.name} yakında. Ganimeti buna değer.`, 3400); }
  }
}
