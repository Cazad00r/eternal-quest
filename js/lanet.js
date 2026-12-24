// Lanetler: seçkin yaratıkların ve boss avındaki bossların taşıdığı ek güçler. Her birinin yerde ya da bedende görünen bir uyarısı vardır.
// Yaratığın üstünde e.ln = [[lanet, kalan süre], ...] olarak durur.
import * as A from './audio.js';
import * as HU from './huy.js';
import { G, blink, tehlike } from './game.js';

const { sin, cos, atan2, hypot, random, min, PI } = Math, rnd = (a, b) => a + random() * (b - a);
/** ad, simge, renk, ne yapar ve nasıl karşılanır, kaç saniyede bir */
export const LANET = {
  kor: ['Kor İzi', 'fire', '#ff8a3a', 'Yürüdüğü yer tutuşur. Arkasından koşma, yanından dolaş.', 1.7],
  buz: ['Buz Küresi', 'ice', '#9fe4ff', 'Ayağının altına buz indirir, vurursa yavaşlarsın. Halkadan çık.', 6.5],
  hapis: ['Hapseden', 'lock', '#e0cc9a', 'Ağ atar. Tutulursan saldırıya basıp ağı kes.', 9],
  girdap: ['Girdap', 'compass', '#b98aff', 'Seni kendine çeker. Mor halkadan çıkarsan tutamaz.', 8],
  cark: ['Işık Çarkı', 'sun', '#e07aff', 'Yerden dönerek ilerleyen ışınlar çıkar. Işınlarla aynı yöne dön.', 11],
  havan: ['Havan', 'up', '#ffb45a', 'Uzaktayken üstüne ateş yağdırır. Yakınına gir.', 6],
  kalkan: ['Taş Kalkan', 'shield', '#8fc4ff', 'Arada kalkan açar, hasarın beşte biri geçer. Ağır saldırı ya da darbe kırar.', 13],
  cevik: ['Çevik', 'haste', '#ffe06a', 'Hızlı koşar ve sık vurur.', 0],
  isin: ['Işınlanan', 'rift', '#a08aff', 'Duman olup arkanda belirir. Duman görünce yer değiştir.', 8],
  patlar: ['Patlayan', 'skull', '#ff6a4a', 'Ölünce olduğu yer patlar. Son vuruştan sonra uzaklaş.', 0],
};
const ANAH = Object.keys(LANET);
export const adlar = (e) => (e.ln || []).map(([k]) => LANET[k][0]).join(', ');
/** n ayrı lanet seçer; boss ışınlanmaz ve patlamaz */
export function sec(n, boss = false, tohum = random) {
  const L = ANAH.filter((k) => !boss || (k !== 'isin' && k !== 'patlar')), o = []; while (o.length < n && L.length) o.push(L.splice((tohum() * L.length) | 0, 1)[0]); return o;
}
export function ekle(e, L) { if (!L.length) return; e.ln = L.map((k) => [k, rnd(0.35, 0.8) * LANET[k][4]]); if (L.includes('cevik')) e.lnS = e.spM = (e.spM || 1) * 1.28; }
export function kaldir(e) { if (e.lnS) { e.spM /= 1.28; e.lnS = 0; } e.ln = null; e.kalk = 0; }
/** Seçkinin seviyesine göre lanet sayısı */
export const kac = (l) => (l < 6 ? 0 : l < 15 ? 1 : l < 35 ? 2 : 3);

const FX = () => G.fx;
const YAP = {
  kor(e) { tehlike({ src: e, kind: 'circle', x: e.x, z: e.z, r: 1.5, dur: 1.15, dmg: e.dmg * 0.4, drop: true, fire: true, renk: '#ff8a3a' }); },
  buz(e, P) { tehlike({ src: e, kind: 'circle', x: P.x, z: P.z, r: 2.5, dur: 1.35, dmg: e.dmg * 0.55, drop: true, ice: true, renk: '#7fd4ff', vurunca: () => { P.sl = 1.8; FX().text(P.x, 2.3, P.z, 'DONDU', '#9fe4ff', 16); } }); A.play('warn', P.x, P.z); },
  hapis(e, P, d) { if (d < 2 || d > 13 || P.ag > 0) return 1; const dir = atan2(P.x - e.x, P.z - e.z); tehlike({ src: e, kind: 'rect', x: e.x, z: e.z, dir, len: d + 1.5, w: 1, dur: 0.95, dmg: e.dmg * 0.2, line: true, renk: '#e0cc9a', vurunca: () => { if (P.state !== 'block') HU.isabet({ tur: 'ag', src: e }); } }); A.play('throw', e.x, e.z); },
  girdap(e, P, d) { if (d < 4 || d > 15) return 1; tehlike({ src: e, kind: 'circle', x: P.x, z: P.z, r: 2.3, dur: 1.05, dmg: e.dmg * 0.25, drop: true, renk: '#b98aff', vurunca: () => { P.cek = { e, t: 0.45 }; A.play('blink', P.x, P.z); } }); },
  cark(e, P) { const x = (e.x + P.x) / 2, z = (e.z + P.z) / 2, a = random() * 6.28, y = random() < 0.5 ? 1 : -1; for (let i = 0; i < 9; i++) for (const o of [0, PI]) tehlike({ src: e, kind: 'rect', x, z, dir: a + o + y * i * 0.36, len: 7.5, w: 1, dur: 1 + i * 0.24, dmg: e.dmg * 0.5, line: true, renk: '#d06aff' }); FX().rune(x, z, 1.6, '#e07aff', 3); A.charge('magic', x, z); },
  havan(e, P, d) { if (d < 4) return 1; for (let i = 0; i < 3; i++) { const r = i ? rnd(1.4, 3) : 0, t = random() * 6.28; tehlike({ src: e, kind: 'circle', x: P.x + cos(t) * r, z: P.z + sin(t) * r, r: 1.7, dur: 1.15 + i * 0.25, dmg: e.dmg * 0.6, drop: true, fire: true, renk: '#ffa040' }); } A.play('throw', e.x, e.z); },
  kalkan(e) { e.kalk = 4; FX().ring(e.x, e.z, e.c.r + 1.6, '#8fc4ff', 0.6); FX().text(e.x, e.c.h + 0.8, e.z, 'TAŞ KALKAN', 'blok', 19); A.play('guard', e.x, e.z); },
  isin(e, P, d) { if (d < 3.5 || d > 15) return 1; blink(e); e.cd = Math.max(e.cd, 0.55); },
};
export function adim(e, dt, d) {
  if (e.kalk > 0) { e.kalk -= dt; if (random() < dt * 22) { const a = random() * 6.28, r = e.c.r + 0.4; FX().spark(e.x + sin(a) * r, 0.3 + random() * e.c.h * 0.8, e.z + cos(a) * r, '#9fd0ff', 1, 0.1, 0.16, 0.3, 0.4, 0); } }
  if (d > 17 || e.st === 'idle' || e.st === 'back' || e.st === 'stun' || e.st === 'dead' || e.don > 0 || G.P.state === 'dead') return;
  for (const q of e.ln) { const f = YAP[q[0]]; if (!f || (q[1] -= dt) > 0) continue; q[1] = f(e, G.P, d) ? 1.2 : LANET[q[0]][4] * rnd(0.85, 1.2); }
}
export function vur(e, a) {
  if (!(e.kalk > 0)) return 1; if (a.heavy || a.brk || a.fin) { e.kalk = 0; FX().shards(e.x, e.z, 1, 9, '#8fc4ff', 0.6, 0.8); FX().text(e.x, e.c.h + 0.8, e.z, 'KALKAN KIRILDI', 'son', 20); A.play('parry', e.x, e.z); return 1.2; }
  FX().spark(e.x, 1, e.z, '#9fd0ff', 5, 3, 0.1); return 0.2;
}
export function oldu(e) { if (e.ln?.some(([k]) => k === 'patlar')) { tehlike({ src: { ...e, st: 'x' }, kind: 'circle', x: e.x, z: e.z, r: 3.1, dur: 1.25, dmg: e.dmg * 1.1, drop: true, fire: true, renk: '#ff6a4a' }); A.play('bigwarn', e.x, e.z); } }
export const yakin = (e) => hypot(e.x - G.P.x, e.z - G.P.z) < 12 && min(1, e.ln.length);
