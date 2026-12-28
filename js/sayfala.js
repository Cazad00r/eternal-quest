// Kaydırma yerine sayfa: sığmayan her alan kendiliğinden sayfalara bölünür. Hiçbir satır ortadan kesilmez.
// Altta sayfa düğmeleri çıkar; parmakla sağa, sola, yukarı, aşağı çekmek de sayfa çevirir.
const { min, max, abs, ceil } = Math, yer = new Map(); // alanın adı -> açık sayfa
const PAY = 40; // sayfa çubuğunun yüksekliği
const BAS = /^H[1-6]$/, TEK = 'button,canvas,svg,img,ul.fx,.krt,.cell,.es>li,.bk,.trf>li,.adm>li,.kn,.good,.q,.avu,.hzl,.gk,.tr,.sgr,.rng,.chk,.ktp,.ybas>div,.kls,.krd,.pay,.pay>div,.dug,.acts,.hakk,.prog'; // tek parça duranlar
let izle = null;
const gorunur = (e) => { const s = getComputedStyle(e); return s.display !== 'none' && s.position !== 'absolute' && s.position !== 'fixed'; };
// Bölünemeyen parçalar: satırlar, gözler, düğmeler. Yüksekliği sayfanın yarısını aşan kap içine girilir
function parcala(k, H, L) {
  for (const e of k.children) {
    if (e.classList.contains('syc') || !gorunur(e)) continue; const r = e.getBoundingClientRect(); if (r.height < 1) continue;
    if (e.children.length && r.height > H * (e.matches(TEK) ? 1 : 0.42)) parcala(e, H, L); else L.push({ e, a: r.top, b: r.bottom, h: BAS.test(e.tagName) });
  }
}
function bol(L, H) {
  const S = []; L.sort((p, q) => p.a - q.a || p.b - q.b); for (let i = 0; i < L.length; i++) if (L[i].h) { const n = L.slice(i + 1).find((q) => q.a >= L[i].b - 2); if (n) L[i].b2 = n.b; } // başlık, altındaki ilk satırla birlikte durur
  let i = 0; while (i < L.length) {
    const y0 = L[i].a; let j = i, kes = null; for (; j < L.length; j++) { const b = L[j].b2 && L[j].b2 - L[j].a < H * 0.8 ? L[j].b2 : L[j].b; if (b - y0 > H && j > i && L[j].a > y0 + 1) { kes = L[j].a; break; } }
    if (kes == null) { S.push([y0, L.slice(i)]); break; } // kesilen satırla aynı hizadakiler de sonraki sayfaya geçer
    const s = L.slice(i).filter((q) => q.a < kes - 1); S.push([y0, s]); i = L.indexOf(s[s.length - 1]) + 1; if (i <= 0) break;
  } return S;
}
/** kap: taşan alan, ev: sayfa çubuğunun içine konacağı konumlu üst öğe */
export function sayfala(kap, ev, ad = kap.dataset.sc || kap.id || kap.className) {
  for (const e of kap.querySelectorAll('.gzl')) e.classList.remove('gzl'); kap._cb?.remove(); kap._cb = null; kap.style.paddingBottom = ''; kap.classList.add('syf'); kap.scrollTop = 0; kap._ev = ev; kap._ad = ad;
  const H0 = kap.clientHeight; if (H0 < 60 || kap.scrollHeight <= H0 + 2) { kap._n = 1; return; }
  const cs = getComputedStyle(kap), pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom), H = H0 - pt - max(pb, 0) - PAY, L = []; parcala(kap, H, L); if (!L.length) return;
  const S = bol(L, H); if (S.length < 2) { kap._n = 1; return; } const ust = kap.getBoundingClientRect().top + kap.clientTop + pt; kap._S = S.map(([y, q]) => [y - ust, q]); kap._n = S.length; kap.style.paddingBottom = H0 - pt + 'px';
  const c = (kap._cb = document.createElement('nav')); c.className = 'syc'; c.setAttribute('aria-label', 'Sayfalar'); ev.append(c); c.onclick = (o) => { const b = o.target.closest('[data-sy]'); if (!b) return; o.stopPropagation(); cevir(kap, b.dataset.sy === '-' ? kap._p - 1 : b.dataset.sy === '+' ? kap._p + 1 : +b.dataset.sy); };
  const a = kap.getBoundingClientRect(), o = ev.getBoundingClientRect(), bx = parseFloat(cs.borderLeftWidth); Object.assign(c.style, { left: `${a.left - o.left + bx}px`, width: `${kap.clientWidth}px`, top: `${a.bottom - o.top - PAY - (parseFloat(cs.borderBottomWidth) || 0)}px`, height: PAY + 'px' });
  goster(kap, min(yer.get(ad) || 0, S.length - 1));
}
function goster(kap, p) {
  const S = kap._S; kap._p = p; yer.set(kap._ad, p); const ac = new Set(S[p][1].map((q) => q.e)); S.forEach(([, L]) => L.forEach(({ e }) => e.classList.toggle('gzl', !ac.has(e)))); for (const e of kap.querySelectorAll('.kbos')) e.classList.remove('kbos');
  const ata = new Set(); S.forEach(([, L]) => L.forEach(({ e }) => { for (let u = e.parentElement; u && u !== kap; u = u.parentElement) ata.add(u); })); for (const u of ata) if (![...ac].some((e) => u.contains(e))) u.classList.add('kbos'); // bu sayfada satırı olmayan levhanın çerçevesi de görünmez
  kap.scrollTop = p ? S[p][0] : 0; const n = S.length;
  kap._cb.innerHTML = `<button data-sy="-" ${p ? '' : 'disabled'} aria-label="Önceki sayfa">‹</button><span>${n > 9 || n * 24 + 140 > kap.clientWidth ? `<b>${p + 1}</b> / ${n}` : S.map((_, i) => `<button data-sy="${i}" class="${i === p ? 'on' : ''}" aria-label="${i + 1}. sayfa"><i></i></button>`).join('')}</span><button data-sy="+" ${p < n - 1 ? '' : 'disabled'} aria-label="Sonraki sayfa">›</button>`;
}
export function cevir(kap, p) { if (!(kap?._n > 1) || p < 0 || p >= kap._n || p === kap._p) return false; goster(kap, p); return true; }
export const unut = (ad) => { if (ad) yer.delete(ad); else yer.clear(); };
/** İstenen öğenin bulunduğu sayfayı açar */
export function bul(kap, e) { if (!(kap?._n > 1) || !e) return; const i = kap._S.findIndex(([, L]) => L.some((q) => q.e === e || q.e.contains(e))); if (i >= 0) cevir(kap, i); }
/** Kökün içindeki bütün [data-sc] alanlarını sayfalar */
export function hepsi(kok, ev = kok) { for (const c of ev.querySelectorAll(':scope>.syc')) c.remove(); const L = [...kok.querySelectorAll('[data-sc]')].filter((e) => e.offsetParent && !e.querySelector('[data-sc]')); for (const k of L) sayfala(k, ev); return L; }
/** Çekme hareketi ve fare tekerleği. Çekişten sonra gelen dokunuş yutulur */
export function hareket(kok) {
  let b = null, yut = 0, tk = 0;
  kok.addEventListener('pointerdown', (e) => { const k = e.target.closest('.syf'); b = k && k._n > 1 && !e.target.closest('input,canvas,textarea') ? { k, x: e.clientX, y: e.clientY, id: e.pointerId } : null; });
  kok.addEventListener('pointerup', (e) => { if (!b || e.pointerId !== b.id) return; const dx = e.clientX - b.x, dy = e.clientY - b.y, k = b.k; b = null; if (max(abs(dx), abs(dy)) < 38) return; if (cevir(k, k._p + ((abs(dx) > abs(dy) ? dx : dy) < 0 ? 1 : -1))) yut = Date.now(); });
  kok.addEventListener('pointercancel', () => { b = null; }); kok.addEventListener('click', (e) => { if (Date.now() - yut < 350) { e.stopPropagation(); e.preventDefault(); yut = 0; } }, true);
  kok.addEventListener('wheel', (e) => { const k = e.target.closest('.syf'); if (!k || abs(e.deltaY) < 6 || Date.now() - tk < 220) return; if (cevir(k, k._p + (e.deltaY > 0 ? 1 : -1))) tk = Date.now(); }, { passive: true });
  kok.addEventListener('toggle', (e) => { const k = e.target.closest?.('.syf'); if (k) sayfala(k, k._ev, k._ad); }, true);
}
export const boyutta = (f) => { izle?.(); let t; const g = () => { clearTimeout(t); t = setTimeout(f, 120); }; addEventListener('resize', g); izle = () => removeEventListener('resize', g); };
export const sayi = (kap) => ceil(kap?._n || 1);
