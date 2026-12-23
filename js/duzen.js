// Arayüz düzeni: her göstergenin yeri, boyu ve saydamlığı. Yatay ve dikey ekran ayrı saklanır.
// Konum, stil dosyasındaki varsayılan yere göre ekranın oranı olarak tutulur; bu yüzden başka boyda ekranda da yerini korur.
import { G, settings, saveSettings } from './game.js';
const $ = (i) => document.getElementById(i), { min, max, round, abs } = Math;
// anahtar: [seçici, ad, büyürken sabit kalan köşe]
export const PARTS = {
  tl: ['#tl', 'Can ve seviye', '0 0'], quest: ['#quest', 'Görev paneli', '0 0'], map: ['#map', 'Harita', '100% 0'], mb: ['#mb', 'Menü düğmeleri', '100% 0'], boss: ['#boss', 'Patron çubuğu', '50% 0'], joy: ['#joy', 'Yürüme çubuğu', '50% 50%'],
  atk: ['#pad [data-act=atk]', 'Saldırı'], heavy: ['#pad [data-act=heavy]', 'Ağır saldırı'], dodge: ['#pad [data-act=dodge]', 'Kaçınma'], block: ['#pad [data-act=block]', 'Blok'], bash: ['#pad [data-act=bash]', 'Kalkan Darbesi'], spin: ['#pad [data-act=spin]', 'Kristal Dönüşü'], ult: ['#pad [data-act=ult]', 'Kristal Patlaması'],
  potion: ['#pad [data-act=potion]', 'Can iksiri'], haste: ['#pad [data-act=haste]', 'Hız iksiri'], mount: ['#pad [data-act=mount]', 'Binek'], use: ['#use', 'Etkileşim düğmesi'], loot: ['#loot', 'Ganimet bildirimi', '0 0'],
};
const PAD = ['atk', 'heavy', 'dodge', 'block', 'bash', 'spin', 'ult', 'potion', 'haste', 'mount'], el = (k) => document.querySelector(PARTS[k][0]);
const side = () => (innerHeight > innerWidth ? 'p' : 'l'), book = () => ((settings.hud ??= {})[side()] ??= {});
let cur = null; // düzenlenirken çalışılan kopya
const get = () => cur || settings.hud?.[side()] || {};

// Ölçü alınırken düzen geçici olarak kaldırılır; sonuç varsayılan yerlerdir
function put(k, q) {
  const e = el(k); if (!e) return; const s = q?.s || 1; e.style.setProperty('--hx', `${(q?.x || 0) * innerWidth}px`); e.style.setProperty('--hy', `${(q?.y || 0) * innerHeight}px`); e.style.setProperty('--hs', s); if (PARTS[k][2] || PAD.includes(k) || k === 'use') e.style.setProperty('--ho', PARTS[k][2] || '50% 50%'); e.style.setProperty('--ha', q?.a ?? 1);
  e.classList.toggle('ha', q?.a != null && q.a < 1);
}
// Ekran dışında kalan parça geri çekilir
function inside(k, q) {
  const e = el(k), r = e?.getBoundingClientRect(); if (!r?.width) return; const dx = r.left < 0 ? -r.left : r.right > innerWidth ? innerWidth - r.right : 0, dy = r.top < 0 ? -r.top : r.bottom > innerHeight ? innerHeight - r.bottom : 0;
  if (dx || dy) { q.x = (q.x || 0) + dx / innerWidth; q.y = (q.y || 0) + dy / innerHeight; put(k, q); }
}
export function apply() {
  const b = get(); for (const k in PARTS) put(k, b[k]); if (document.body.classList.contains('title')) return; for (const k in b) if (b[k] && k !== 'loot') inside(k, b[k]); zone();
}
// Yürüme alanı çubuğun olduğu yana ve yüksekliğe uyar
function zone() {
  const z = $('joyzone'), j = $('joy').getBoundingClientRect(); z.style.height = ''; z.classList.toggle('sag', !!get().joy && j.width > 0 && j.left + j.width / 2 > innerWidth / 2);
  if (get().joy && j.width) { const r = z.getBoundingClientRect(); if (j.top - 14 < r.top) z.style.height = `${r.bottom - max(0, j.top - 14)}px`; }
}

// ---------- Düzenleme ekranı ----------
let sel = null, drag = null, was = null, note = '', big = 100;
const grow = (v) => document.documentElement.style.setProperty('--btn', v / 100);
export const editing = () => !!cur, cancel = () => done(false);
export function edit() {
  if (cur) return; cur = JSON.parse(JSON.stringify(book())); was = side(); big = settings.size; G.paused = true; sel = null; note = 'Bir parçaya dokunup sürükle.'; document.body.classList.add('duz'); $('duzen').hidden = false; $('dzp').style.translate = ''; px = py = 0; apply(); draw();
}
function done(ok) {
  if (ok) { for (const k in cur) if (!cur[k] || (!cur[k].x && !cur[k].y && (cur[k].s || 1) === 1 && (cur[k].a ?? 1) === 1)) delete cur[k]; (settings.hud ??= {})[was] = cur; settings.size = big; } else grow(settings.size);
  cur = null; sel = null; document.body.classList.remove('duz'); $('duzen').hidden = true; G.paused = false; apply(); if (ok) saveSettings(); return ok;
}
const rect = (k) => { const r = el(k)?.getBoundingClientRect(); return r?.width ? r : null; };
function hit(x, y) { // üst üste binen yerde küçük olan seçilir
  let b = null, bs = 1e9; for (const k in PARTS) { const r = rect(k); if (!r) continue; const m = max(0, (40 - r.width) / 2), n = max(0, (40 - r.height) / 2); if (x < r.left - m || x > r.right + m || y < r.top - n || y > r.bottom + n) continue; const s = r.width * r.height * (k === sel ? 0.4 : 1); if (s < bs) { bs = s; b = k; } } return b;
}
function frame() { const f = $('dzf'), r = sel && rect(sel); f.hidden = !r; if (r) f.style.cssText = `left:${r.left - 5}px;top:${r.top - 5}px;width:${r.width + 10}px;height:${r.height + 10}px;border-radius:${PAD.includes(sel) || sel === 'joy' || sel === 'map' ? '50%' : '6px'}`; }
const slide = (k, n, a, b, v) => `<label class="rng"><span>${n}</span><input type="range" data-dz="${k}" min="${a}" max="${b}" value="${v}" style="--a:${a};--b:${b};--v:${v}"><b>%${v}</b></label>`;
function draw() {
  const q = sel && cur[sel], B = $('dzb');
  B.innerHTML = `<header id="dzh"><h2>${sel ? PARTS[sel][1] : 'Arayüzü düzenle'}</h2><small>${was === 'p' ? 'Dikey ekran' : 'Yatay ekran'}</small></header>${sel ? slide('s', 'Boyut', 50, 180, round((q?.s || 1) * 100)) + slide('a', 'Görünürlük', 20, 100, round((q?.a ?? 1) * 100)) + '<div class="acts"><button data-dd="one">Bu parçayı sıfırla</button><button data-dd="all">Tüm parçalara uygula</button></div>' : `<p>${note}</p>${slide('g', 'Genel boyut', 60, 160, big)}<div class="acts"><button data-dd="sol">Solak düzeni</button><button data-dd="reset">Varsayılana dön</button></div>`}<div class="acts son"><button data-dd="no">Vazgeç</button><button data-dd="ok" class="go">Kaydet</button></div>`; frame();
}
const DO = {
  ok: () => done(true), no: () => done(false), reset: () => { for (const k in cur) delete cur[k]; big = 100; grow(100); note = 'Varsayılan düzen geldi. Kalması için Kaydet.'; sel = null; },
  one: () => { delete cur[sel]; }, all: () => { const { s = 1, a = 1 } = cur[sel] || {}; for (const k in PARTS) { const q = (cur[k] ??= { x: 0, y: 0 }); q.s = s; q.a = a; } sel = null; note = 'Boyut ve görünürlük bütün parçalara uygulandı.'; },
  // Solak: çubuk sağa, savaş düğmeleri sola aynalanır
  sol: () => { for (const k of ['joy', ...PAD]) { delete cur[k]; put(k); } for (const k of ['joy', ...PAD]) { const r = rect(k); if (r) cur[k] = { x: (innerWidth - r.left * 2 - r.width) / innerWidth, y: 0 }; } sel = null; note = 'Yürüme çubuğu sağda, savaş düğmeleri solda.'; },
};
// Pencere seçili parçanın üstüne düşerse boş yana çekilir
let px = 0, py = 0;
function clear() {
  const r = sel && rect(sel), P = $('dzp'); if (!r) return; const w = P.offsetWidth, h = P.offsetHeight, X = (innerWidth - w) / 2, Y = (innerHeight - h) / 2, over = (x, y) => { const l = X + x, t = Y + y; return r.left < l + w + 8 && r.right > l - 8 && r.top < t + h + 8 && r.bottom > t - 8; };
  if (!over(px, py)) return; const a = X - 10, b = Y - 10, c = [[-a, 0], [a, 0], [0, -b], [0, b], [-a, -b], [a, -b], [-a, b], [a, b]].filter(([x, y]) => !over(x, y)).sort((m, n) => Math.hypot(m[0] - px, m[1] - py) - Math.hypot(n[0] - px, n[1] - py))[0]; if (c) { [px, py] = c; P.style.translate = `${px}px ${py}px`; }
}
export function init() {
  const D = $('duzen'), P = $('dzp'); let mv = null;
  D.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#dzh')) { mv = [e.clientX - px, e.clientY - py]; D.setPointerCapture(e.pointerId); return; } if (e.target.closest('#dzp')) return; e.preventDefault();
    const k = hit(e.clientX, e.clientY); if (k !== sel) { sel = k; draw(); } if (!k) return; const q = (cur[k] ??= { x: 0, y: 0 }); put(k, q); drag = { k, x: e.clientX, y: e.clientY, x0: q.x || 0, y0: q.y || 0 }; D.setPointerCapture(e.pointerId);
  });
  D.addEventListener('pointermove', (e) => {
    if (mv) { px = e.clientX - mv[0]; py = e.clientY - mv[1]; P.style.translate = `${px}px ${py}px`; return; } if (!drag) return; const q = cur[drag.k]; let dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (abs(dx) + abs(dy) < 5 && !drag.on) return; drag.on = 1; P.classList.add('sol');
    q.x = drag.x0 + dx / innerWidth; q.y = drag.y0 + dy / innerHeight; if (abs(q.x) * innerWidth < 6) q.x = 0; if (abs(q.y) * innerHeight < 6) q.y = 0; /* varsayılan yerine mıknatıs gibi oturur */ put(drag.k, q); inside(drag.k, q); frame();
  });
  for (const t of ['pointerup', 'pointercancel']) D.addEventListener(t, () => { const d = drag; drag = mv = null; P.classList.remove('sol'); if (d) clear(); });
  P.addEventListener('input', (e) => { const t = e.target, z = t.dataset.dz; if (!z) return; if (z === 'g') { big = +t.value; grow(big); t.nextElementSibling.textContent = '%' + big; t.style.setProperty('--v', big); return apply(); } if (!sel) return; const q = (cur[sel] ??= { x: 0, y: 0 }); q[z] = +t.value / 100; t.nextElementSibling.textContent = '%' + t.value; t.style.setProperty('--v', t.value); put(sel, q); inside(sel, q); frame(); });
  P.addEventListener('click', (e) => { const d = e.target.closest('[data-dd]')?.dataset.dd; if (!d) return; if (DO[d]() != null) return; apply(); draw(); });
  addEventListener('resize', () => { if (cur && side() !== was) { done(false); edit(); } else { apply(); if (cur) frame(); } });
}
