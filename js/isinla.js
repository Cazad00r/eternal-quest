// Işınlanma: savaşçı yerinde beş saniye durursa en yakın sunağa gider. Adım atmak, saldırmak ya da hasar almak keser.
import { G, git } from './game.js';
import { SHRINES } from './data.js';
import { I } from './input.js';
import * as OA from './otoav.js';
import * as BL from './balik.js';
import * as UI from './ui.js';
import * as A from './audio.js';

export const SURE = 5; let q = null;
// Hedef, bulunduğun yere en yakın sunaktır
const hedef = () => { let b = 0, d = 1e9; SHRINES.forEach((s, i) => { const m = Math.hypot(G.P.x - s[0], G.P.z - s[1]); if (m < d) { d = m; b = i; } }); return b; };
const $ = (i) => document.getElementById(i), yurur = () => Math.hypot(I.x, I.z) > 0.2, C = '#8fd6ff';
export const acik = () => !!q;
// Düğme sunağın yanında ve yarıkta görünmez
export const gorun = () => G.mode === 'play' && !G.run && !G.tut && Math.hypot(G.P.x - SHRINES[hedef()][0], G.P.z - SHRINES[hedef()][1]) > 16;
export function basla() {
  const P = G.P; A.initAudio(); if (G.mode !== 'play' || G.paused || G.tame || P.state === 'dead') return; if (q) return kes('Işınlanmadan vazgeçtin'); if (!gorun()) return;
  if (G.ev?.npc || G.ev?.ward || G.ev?.t === 'race') { A.play('no'); return UI.toast('Önce süren görevi bitir'); }
  if (G.auto) { G.auto = null; UI.auto(false); } if (OA.active()) OA.toggle(false); if (P.fish) BL.stop();
  if (yurur() || (P.state !== 'idle' && P.state !== 'hit')) { A.play('no'); return UI.toast('Işınlanmak için yerinde dur'); }
  q = { t: 0, x: P.x, z: P.z, hp: P.hp, n: 0, r: G.fx.rune(P.x, P.z, 2.6, C, SURE + 0.4), sn: 0 }; q.i = hedef(); $('isin').querySelector('span').textContent = `${SHRINES[q.i][2]} sunağına ışınlanıyorsun, kıpırdama`; A.charge('magic', P.x, P.z); $('isin').hidden = false; $('isinbtn').classList.add('on'); yaz();
}
export function kes(neden) { if (!q) return; G.fx.end(q.r); q = null; $('isin').hidden = true; $('isinbtn').classList.remove('on'); if (neden) { UI.toast(neden); A.play('no'); } }
function yaz() { const n = Math.ceil(SURE - q.t); if (n !== q.sn) { q.sn = n; $('isin').querySelector('b').textContent = n; } $('isin').style.setProperty('--p', Math.min(1, q.t / SURE).toFixed(3)); }
export function update(dt) {
  if (!q) return; const P = G.P; if (G.mode !== 'play' || P.state === 'dead') return kes();
  if (P.hp < q.hp - 0.5) return kes('Hasar aldın, ışınlanma kesildi'); q.hp = P.hp;
  if (yurur() || Math.hypot(P.x - q.x, P.z - q.z) > 0.45 || (P.state !== 'idle' && P.state !== 'hit')) return kes('Işınlanma yarıda kaldı');
  q.t += dt; yaz(); const k = q.t / SURE, a = G.time * 5;
  if ((q.n -= dt) <= 0) { q.n = 0.09 - 0.05 * k; const r = 1.5 - 0.7 * k; for (const s of [0, Math.PI]) G.fx.spark(P.x + Math.cos(a + s) * r, 0.15 + 1.9 * k * Math.random(), P.z + Math.sin(a + s) * r, C, 1, 0.2, 0.17, 1.6 + 2 * k, 0.8, -0.5); }
  if (q.t < SURE) return; const i = q.i; kes(); G.fx.ring(P.x, P.z, 4, C, 0.7); G.fx.spark(P.x, 0.4, P.z, C, 40, 1.6, 0.18, 6, 1, 3); const e = $('kara'); e.style.transition = 'opacity .16s'; e.classList.add('on');
  G.paused = true; setTimeout(() => { G.paused = false; git(i); e.style.transition = 'opacity .5s'; e.classList.remove('on'); setTimeout(() => { e.style.transition = ''; }, 520); }, 200);
}
