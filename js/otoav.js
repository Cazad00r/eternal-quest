// Oto av: oyuncu isterse savaşçı bulunduğu yerin çevresindeki sıradan yaratıkları kendiliğinden avlar.
// Yalnız yakın çevrede çalışır; seçkin ve patronlara kendisi gitmez, kırmızı alanlardan kaçmaz. Joystick'e dokununca oyuncu yönetir, bırakınca yeni yerde sürer.
import * as UI from './ui.js';
import * as QS from './quest.js';
import * as BN from './binek.js';
import * as A from './audio.js';
import { sinif } from './sinif.js';
import { G } from './game.js';

const { hypot, atan2, random, sin, cos, max } = Math, R = 15;
let on = false, ax = 0, az = 0, tgt = null, stuck = 0, lx = 0, lz = 0, idle = 0, skip = new Map();
export const active = () => on;
export function toggle(v = !on, why) {
  if (v && (G.mode !== 'play' || G.run || G.P.state === 'dead')) return; if (v === on) return; on = v; tgt = null; idle = stuck = 0; skip.clear(); ax = G.P.x; az = G.P.z; if (v) { G.auto = null; UI.auto(false); BN.off?.(); } A.play('ui'); UI.toast(why || (v ? 'Oto av açık. Yürürsen yönetim sende, durunca sürer.' : 'Oto av kapandı')); UI.oto(on);
}
const ok = (e) => e.st !== 'dead' && e.k !== 'dummy' && !e.c.still && !e.th && !e.chest && (!e.c.big || e.aggro > 0) && (e.lvl <= G.S.lvl + 3 || e.aggro > 0) && !((skip.get(e) || 0) > G.time);
function pick() {
  const P = G.P, want = QS.tracked()?.q?.kill; let b = null, bs = 1e9;
  for (const e of G.enemies) { if (!ok(e)) continue; const d = hypot(e.x - P.x, e.z - P.z); if (hypot(e.x - ax, e.z - az) > R || d > 18) continue; const s = d - (e.aggro > 0 && d < 7 ? 9 : 0) - (want?.includes?.(e.k) ? 4 : 0); if (s < bs) { bs = s; b = e; } } return b;
}
// Yönü ve vuruşu belirler. ml: oyuncunun joystick gücü. Dönen [x, z] yürüme yönüdür.
export function steer(ml, dt, free, press) {
  const P = G.P, S = G.S; if (!on) return null; if (G.run || G.auto) { toggle(false); return null; }
  if (ml > 0.2) { ax = P.x; az = P.z; tgt = null; return null; }
  if (P.hp < P.max * 0.45 && P.cd.potion <= 0) { if (S.potions > 0) press('potion'); else if (P.hp < P.max * 0.25) { toggle(false, 'İksirin bitti, oto av durdu'); return null; } }
  if (!tgt || !ok(tgt) || hypot(tgt.x - ax, tgt.z - az) > R + 4 || random() < dt * 0.7) tgt = pick();
  let x, z, near = 0;
  if (!tgt || tgt.aggro <= 0) { let b = 9; for (const l of G.loot) if (l.it && l.t > 0.8 && !((skip.get(l) || 0) > G.time)) { const d = hypot(l.x - P.x, l.z - P.z); if (d < b) { b = d; x = l.x; z = l.z; near = 0.5; } } }
  const e = near ? null : tgt;
  if (e) {
    idle = 0; const d = hypot(e.x - P.x, e.z - P.z) - e.c.r; x = e.x; z = e.z; const uz = P.W.uzak, er = uz ? P.W.erim - 2.5 : max(1.5, P.W.erim - 0.9); near = er;
    if (d < er + 0.4 && free) {
      const n = G.enemies.filter((o) => ok(o) && hypot(o.x - P.x, o.z - P.z) < 3.6).length; P.dir = atan2(e.x - P.x, e.z - P.z);
      const c = sinif(), yk = d < 3.4; press(c !== 'savasci' ? (P.ult >= 100 && S.lvl >= 5 && (n > 2 || G.enemies.filter((o) => ok(o) && o.aggro > 0 && hypot(o.x - P.x, o.z - P.z) < 9).length > 2) ? 'ult' : P.cd.bash <= 0 && P.en > 45 && S.lvl >= 2 && yk ? 'bash' : P.cd.spin <= 0 && P.en > 60 && S.lvl >= 3 && (c === 'okcu' || d < 5) ? 'spin' : 'atk') : n > 2 && P.ult >= 100 && S.lvl >= 5 ? 'ult' : n > 1 && P.cd.spin <= 0 && P.en > 45 && S.lvl >= 3 ? 'spin' : P.cd.bash <= 0 && P.en > 60 && S.lvl >= 2 && e.st === 'wind' ? 'bash' : 'atk');
    }
    if (d < near) return [0, 0];
  } else if (!near) { idle += dt; if (hypot(ax - P.x, az - P.z) < 2.5) return [0, 0]; x = ax; z = az; near = 1.5; }
  // Aynı yerde takılırsa hedefi bir süre bırakır
  stuck += dt; if (stuck > 1.1) { if (hypot(P.x - lx, P.z - lz) < 0.5 && P.state === 'idle') { if (e) skip.set(e, G.time + 9); for (const l of G.loot) if (l.it && hypot(l.x - x, l.z - z) < 0.1) skip.set(l, G.time + 30); tgt = null; if (!e) { ax = P.x; az = P.z; } } stuck = 0; lx = P.x; lz = P.z; }
  const a = atan2(x - P.x, z - P.z); return [sin(a), cos(a)];
}
