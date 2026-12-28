// Oto av: oyuncu isterse savaşçı bulunduğu yerin çevresindeki sıradan yaratıkları kendiliğinden avlar.
// Seçkin ve patronlara kendisi gitmez, kırmızı alanlardan kaçmaz. Çevrede av kalmazsa en yakın sürüye yürür ama başladığı yerden GEZ metreden çok uzaklaşmaz.
// Joystick'e dokununca oyuncu yönetir, bırakınca yeni yerde sürer.
import * as UI from './ui.js';
import * as QS from './quest.js';
import * as BN from './binek.js';
import * as A from './audio.js';
import { sinif } from './sinif.js';
import { acikYol, route, yakinYol } from './world.js';
import { BAG, G, bagCount } from './game.js';

const { hypot, atan2, sin, cos, max, min } = Math, R = 16, GEZ = 48;
let on = false, bx = 0, bz = 0, tgt = null, esya = null, suru = null, sec = 0, bekle = 0, dur = false, dedi = 0; const skip = new Map();
// Yol: hedefe engel varsa dönüş noktaları. iyi: hedefe en çok ne kadar yaklaşıldı, tk: yaklaşamadan geçen süre
let yol = null, yi = 0, yt = 0, iyi = 1e9, tk = 0, dene = 0, can = 0, vt = 0;
export const active = () => on;
const yeni = () => { yol = null; yt = tk = dene = vt = 0; iyi = 1e9; dur = false; };
const birak = () => { tgt = esya = suru = null; sec = 0; yeni(); };
export function toggle(v = !on, why) {
  if (v && (G.mode !== 'play' || G.run || G.P.state === 'dead')) return; if (v === on) return; on = v; birak(); bekle = dedi = 0; skip.clear(); bx = G.P.x; bz = G.P.z; if (v) { G.auto = null; UI.auto(false); BN.off?.(); } A.play('ui'); UI.toast(why || (v ? 'Oto av açık. Yürürsen yönetim sende, durunca sürer.' : 'Oto av kapandı')); UI.oto(on);
}
const atla = (o) => (skip.get(o) || 0) > G.time, uz = (o) => hypot(o.x - G.P.x, o.z - G.P.z);
const uygun = (e) => e.st !== 'dead' && e.k !== 'dummy' && !e.c.still && !e.c.peace && !e.th && !e.chest && (!e.c.big || e.aggro > 0) && (e.lvl <= G.S.lvl + 3 || e.aggro > 0);
const ok = (e) => uygun(e) && !atla(e);
// Üstüne gelen yaratık önce, sonra görevde istenen, sonra en yakın. Elindeki ve yaralı hedef kayırılır ki iki yaratık arasında gidip gelmesin
function hedefSec() {
  const want = QS.tracked()?.q?.kill; let b = null, bs = 1e9;
  for (const e of G.enemies) { if (!ok(e)) continue; const d = uz(e); if (d > R + 4 || (hypot(e.x - bx, e.z - bz) > GEZ + R && !(e.aggro > 0))) continue; const s = d - (e.aggro > 0 && d < 7 ? 9 : 0) - (want?.includes?.(e.k) ? 4 : 0) - (e === tgt ? 5 : 0) - 5 * (1 - e.hp / e.max); if (s < bs) { bs = s; b = e; } } return b;
}
// Uyuyan sürüler de sayılır: yaratığın yuvasına yürünür, varınca uyanırlar
function suruSec() {
  const want = QS.tracked()?.q?.kill; let b = null, bs = 1e9;
  for (const e of G.mobs) { if (!uygun(e) || e.c.big || e.minion || atla(e) || hypot(e.hx - bx, e.hz - bz) > GEZ) continue; const s = hypot(e.hx - G.P.x, e.hz - G.P.z) - (want?.includes?.(e.k) ? 12 : 0); if (s < bs) { bs = s; b = e; } } return b;
}
function esyaSec() {
  if (bagCount() >= BAG) return null; let b = null, bd = 10; for (const l of G.loot) if (l.it && l.t > 0.8 && !l.dead && !((l.wait || 0) > l.t) && !atla(l)) { const d = uz(l); if (d < bd) { bd = d; b = l; } } return b;
}
// (x, z) noktasına giden yönü verir; yakın: orada durulacak uzaklık, o: ulaşılamazsa bir süre bırakılacak hedef
function git(x, z, yakin, dt, o) {
  const P = G.P, d = hypot(x - P.x, z - P.z); if (d < yakin) { yeni(); return [0, 0]; }
  if (d < iyi - 0.35) { iyi = d; tk = 0; } else if (P.state === 'idle' && (tk += dt) > (yol ? 2.2 : 0.7)) { tk = 0; iyi = d; yol = null; yt = 0; if (++dene > 3) { skip.set(o, G.time + 14); birak(); return [0, 0]; } }
  let X = x, Z = z; if ((yt -= dt) <= 0) {
    yt = 0.45; const acik = d < 22 && !dene && acikYol(P.x, P.z, x, z, 0.42);
    if (acik) yol = null; else if (d > 14) { yol = [route(x, z, P.x, P.z)]; yi = 0; yt = 0.25; } else { yol = yakinYol(x, z, P.x, P.z); yi = 1; if (yol && yol.length < 2) yol = null; }
  }
  if (yol) { while (yi < yol.length - 1 && (hypot(yol[yi][0] - P.x, yol[yi][1] - P.z) < 0.7 || acikYol(P.x, P.z, yol[yi + 1][0], yol[yi + 1][1], 0.45))) yi++; [X, Z] = yol[min(yi, yol.length - 1)]; if (hypot(X - P.x, Z - P.z) < 0.35) { yol = null; yt = 0; X = x; Z = z; } }
  const a = atan2(X - P.x, Z - P.z); return [sin(a), cos(a)];
}
// Yönü ve vuruşu belirler. ml: oyuncunun joystick gücü. Dönen [x, z] yürüme yönüdür.
export function steer(ml, dt, free, press) {
  const P = G.P, S = G.S; if (!on) return null; if (G.run || G.auto) { toggle(false); return null; }
  if (ml > 0.2) { bx = P.x; bz = P.z; bekle = 0; if (tgt || esya || suru) birak(); return null; }
  if (P.hp < P.max * 0.45 && P.cd.potion <= 0) { if (S.potions > 0) press('potion'); else if (P.hp < P.max * 0.25) { toggle(false, 'İksirin bitti, oto av durdu'); return null; } }
  if ((sec -= dt) <= 0 || (tgt && !ok(tgt))) { sec = 0.4; const t = hedefSec(); if (t !== tgt) { tgt = t; can = t ? t.hp : 0; yeni(); } if (skip.size > 40) for (const [o, t] of skip) if (t < G.time) skip.delete(o); }
  // Üstüne gelen yoksa yerdeki eşya önce toplanır
  if (esya && (esya.dead || atla(esya) || (esya.wait || 0) > esya.t || bagCount() >= BAG)) { esya = null; yeni(); }
  if (!(tgt && tgt.aggro > 0 && uz(tgt) < 9)) { if (!esya && (esya = esyaSec())) yeni(); if (esya) { suru = null; bekle = 0; return git(esya.x, esya.z, 0.8, dt, esya); } } else if (esya) { esya = null; yeni(); }
  const e = tgt; if (e) {
    suru = null; bekle = 0; const d = uz(e) - e.c.r, u = P.W.uzak, er = u ? P.W.erim - 2.5 : max(1.5, P.W.erim - 0.9), gor = !u || d < 3 || acikYol(P.x, P.z, e.x, e.z, 0.15);
    // Menzile girince durur, hedef belirgin uzaklaşmadan yeniden yürümez
    if (gor && d < er + (dur ? 0.7 : 0)) {
      if (!dur) { yeni(); dur = true; } if (e.hp < can - 0.5) { can = e.hp; vt = 0; } else if ((vt += dt) > 7) { skip.set(e, G.time + 14); birak(); return [0, 0]; } // vurduğu hâlde canı inmiyorsa ulaşamıyordur
      if (free) {
        const yan = G.enemies.filter((o) => ok(o) && uz(o) < 9), n = yan.filter((o) => uz(o) < 3.6).length, c = sinif(), yk = d < 3.4; P.dir = atan2(e.x - P.x, e.z - P.z);
        press(c !== 'savasci' ? (P.ult >= 100 && S.lvl >= 5 && (n > 2 || yan.filter((o) => o.aggro > 0).length > 2) ? 'ult' : P.cd.bash <= 0 && P.en > 45 && S.lvl >= 2 && yk ? 'bash' : P.cd.spin <= 0 && P.en > 60 && S.lvl >= 3 && (c === 'okcu' || d < 5) ? 'spin' : 'atk') : n > 2 && P.ult >= 100 && S.lvl >= 5 ? 'ult' : n > 1 && P.cd.spin <= 0 && P.en > 45 && S.lvl >= 3 ? 'spin' : P.cd.bash <= 0 && P.en > 60 && S.lvl >= 2 && e.st === 'wind' ? 'bash' : 'atk');
      } return [0, 0];
    }
    dur = false; if (e.hp < can) can = e.hp; return git(e.x, e.z, 0.3, dt, e);
  }
  // Çevre boşaldı: kısa bir soluktan sonra en yakın sürüye yürür, o da yoksa başladığı yere döner
  dur = false; if ((bekle += dt) < 0.8) return [0, 0];
  if (!suru || !ok(suru) || hypot(suru.hx - P.x, suru.hz - P.z) < 5) { const s = bekle > 1.6 || !suru ? suruSec() : suru; if (s !== suru) { suru = s; yeni(); } }
  // Neden durduğu bilinsin: çevredekiler çok güçlüyse ya da av kalmadıysa bir kez söyler
  if (!suru && bekle > 3 && G.time > dedi) { dedi = G.time + 60; UI.toast(G.mobs.some((e) => e.st !== 'dead' && !e.c.still && !e.c.peace && !e.c.big && e.lvl > S.lvl + 3 && hypot(e.hx - P.x, e.hz - P.z) < GEZ) ? 'Buradaki yaratıklar senden çok güçlü, oto av onlara gitmiyor' : 'Yakında av kalmadı, başka bir yere yürü'); }
  if (suru) return git(suru.hx, suru.hz, 4, dt, suru); return hypot(bx - P.x, bz - P.z) < 6 ? [0, 0] : git(bx, bz, 3, dt, bx);
}
// Denemeler için: o anki hedef ve yol
export const durum = () => ({ h: tgt ? 'av ' + tgt.k : esya ? 'eşya' : suru ? 'sürü ' + suru.k : '-', d: tgt ? +(uz(tgt) - tgt.c.r).toFixed(1) : 0, dur, dene, yol: yol ? yol.length - yi : 0, vt: +vt.toFixed(1) });
