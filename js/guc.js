// Güç yönetimi: görünmeyen ya da durağan kareler çizilmez, savaşçı dinlenirken kare hızı yarıya iner.
// Telefon böylece menülerde ve beklerken soğur; dokunulduğu anda tam hıza dönülür.
import { G, settings } from './game.js';

const now = () => performance.now(), wide = matchMedia('(min-width:1000px) and (min-height:560px)'), $ = (i) => document.getElementById(i);
let touch = now(), size = 0, seen = -1, lock = null, want = false, rest = false;
export const idle = () => (now() - touch) / 1000, resting = () => rest;
const mark = () => { touch = now(); if (want && !lock) grab(); };
for (const n of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(n, mark, { passive: true, capture: true });

// 0: bu kareyi çizme, 1: tam hız, 2: yarı hız, 4: çeyrek hız (bir dakikadır dokunulmadı)
export function pace() {
  rest = false; if (G.frames !== seen) { seen = G.frames; size = 3; } // boyut ya da ayar değişti: tuval boş kalmasın
  if (size > 0) { size--; return 1; } if (G.peek || G.foto || G.tur || !settings.pil) return 1; const t = now() - touch;
  if (G.mode === 'title') return t < 3000 ? 1 : t < 60000 ? 2 : 4; // bırakılmış telefon iyice yavaşlar, dokununca açılır
  if (!$('panel').hidden && !wide.matches) return 0; if (G.paused || G.mode === 'dead') return t < 1500 ? 1 : G.odaL?.length ? 2 : 0; // odada başkaları varken pencere arkasında da yürürler
  rest = t > 9000 && !G.foe && !G.auto && !G.run && !G.big && !G.P.fish && G.P.state === 'idle' && !G.enemies.some((e) => e.st !== 'dead' && e.aggro > 0); return rest ? (t > 60000 ? 4 : 2) : 1;
}

// Ekran, oyuncu üç dakika boyunca dokunmazsa telefonun kendi ayarına göre kararabilir
async function grab() { try { if (!document.hidden && (!lock || lock.released)) { lock = await navigator.wakeLock?.request('screen') || null; lock?.addEventListener('release', () => { lock = null; }); } } catch { lock = null; } }
export function awake() { want = true; grab(); document.addEventListener('visibilitychange', grab); setInterval(() => { if (lock && settings.pil && idle() > 180 && !G.auto) { lock.release().catch(() => {}); lock = null; } }, 15000); }
