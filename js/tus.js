// Düğme hissi: basınca çöken ve yaylanarak kalkan düğme, dışa açılan halka, "şimdi olmaz" titremesi, dolunca parlama,
// düğmenin az dışına gelen dokunuşu kurtarma. Yalnız dönüşüm ve saydamlık oynar, ekran kartını yormaz.
import { settings } from './game.js';
const B = {}, { hypot, min } = Math, sade = matchMedia('(prefers-reduced-motion:reduce)');
const oyna = (e, k, o) => { try { return e.animate(k, { easing: 'cubic-bezier(.2,.8,.3,1)', ...o }); } catch { return null; } };
function halka(b, renk, buyuk) { const s = b.hal; if (!s || sade.matches) return; s.style.setProperty('--hr', renk); s.an?.cancel(); s.an = oyna(s, [{ transform: 'scale(.86)', opacity: 0.95 }, { transform: `scale(${buyuk})`, opacity: 0 }], { duration: 340 }); }
export function bas(b) {
  b.classList.add('down'); b.an?.cancel(); halka(b, '#ffe9b9', b.dataset.act === 'atk' ? 1.34 : 1.5);
  if (settings.vib && !settings.tik) try { navigator.vibrate?.(8); } catch { /* desteklenmiyor */ }
}
export function birak(b) { if (!b.classList.contains('down')) return; b.classList.remove('down'); if (!sade.matches && b.id !== 'use') b.an = oyna(b, [{ transform: 'scale(.88)' }, { transform: 'scale(1.07)', offset: 0.45 }, { transform: 'scale(.985)', offset: 0.75 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
// Dolmamış yetenek ya da yetmeyen enerji: düğme hayır der gibi sallanır
let redT = 0; export function olmaz(a) { const b = B[a], t = performance.now(); if (!b || t - redT < 180) return; redT = t; halka(b, '#ff6a4a', 1.25); if (sade.matches) return; b.an?.cancel(); b.an = oyna(b, [0, -5, 5, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 240, easing: 'linear' }); }
// Bekleme bitti: tek bir parlama
export function hazir(a) { const b = B[a]; if (!b || b.classList.contains('locked')) return; halka(b, '#ffffff', 1.42); if (!sade.matches) { b.an?.cancel(); b.an = oyna(b, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.75)', transform: 'scale(1.07)', offset: 0.3 }, { filter: 'brightness(1)', transform: 'none' }], { duration: 380 }); } }
// iPhone'da titreşim komutu yoktur; sistemin kendi anahtarına parmak değince küçük bir tık verir. Ayarlardan açılır
export function tik() {
  const on = !!settings.tik && 'switch' in HTMLInputElement.prototype;
  for (const b of Object.values(B)) { let e = b.querySelector('.tik'); if (on === !!e) continue; if (!on) { e.remove(); continue; } e = document.createElement('input'); e.type = 'checkbox'; e.setAttribute('switch', ''); e.className = 'tik'; e.tabIndex = -1; e.setAttribute('aria-hidden', 'true'); b.append(e); }
}
export const tikVar = () => 'switch' in HTMLInputElement.prototype && !navigator.vibrate;
// yakin: boşluğa gelen dokunuş bir düğmenin kenarına çok yakınsa o düğmeye sayılır
const PAY = 20;
export function init(basla, bitir) {
  for (const b of document.querySelectorAll('[data-act]')) { B[b.dataset.act] = b; const s = document.createElement('s'); s.className = 'hal'; b.append(s); b.hal = s; }
  const tut = new Map(); tik();
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || document.body.classList.contains('desk') || document.body.classList.contains('duz')) return; const t = e.target; if (!(t.tagName === 'CANVAS' && !t.closest('button') || t.id === 'pad' || t.id === 'hud')) return;
    let en = null, d0 = PAY; for (const b of Object.values(B)) { if (b.hidden || b.id === 'use') continue; const r = b.getBoundingClientRect(); if (!r.width || getComputedStyle(b).visibility === 'hidden') continue; const d = hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) - min(r.width, r.height) / 2; if (d < d0) { d0 = d; en = b; } }
    if (!en) return; e.preventDefault(); e.stopImmediatePropagation(); tut.set(e.pointerId, en); basla(en);
  }, true);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { const b = tut.get(e.pointerId); if (b) { tut.delete(e.pointerId); bitir(b); } }, true);
}
