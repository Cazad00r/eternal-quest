// Görev paneli (sol üst): ana görev ve yan görevler ayrı başlıkta durur. Dokunulan görev açılır, izlenir ve "Göreve git" düğmesi çıkar.
import * as D from './data.js';
import * as QS from './quest.js';
import { G, autoGo, save, target } from './game.js';
import { yolBoyu } from './world.js';
import { I } from './input.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import { kisa } from './tarif.js';
import * as AV from './bossavi.js';
import * as DG from './denge.js';
import * as KL from './kelle.js';

const kutu = () => document.getElementById('quest'), YON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 20 21 12 16.5 4 21z"/></svg>';
// acik: açık duran görev ('ana' ya da yan görevin adı). Ana görev bitince sıradaki de açık kalır
let acik = null, kalip = '', T = 0, sira = 0; const kod = (a) => (a.main ? 'ana' : a.q.id), L = () => QS.active().sort((a, b) => !!b.main - !!a.main);
const yaz = (e, s) => { if (e && e.textContent !== s) e.textContent = s; }, uzak = (n) => (n == null ? '' : n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')} km` : n > 3 ? `${Math.round(n)} m` : 'burada');
// Hedefe kalan yol ve yönü. targetOf avlanacak yaratığı aklında tutar; izlenmeyen göreve bakarken o seçim bozulmaz
export function hedef(a) { const s = [G.tgt, G.tgtN], t = QS.targetOf(a); if (QS.tracked()?.q !== a.q) [G.tgt, G.tgtN] = s; return t; }
function yolu(e, t) {
  const u = e?.querySelector('u'); if (!u) return; u.hidden = !t; if (!t) return; const n = yolBoyu(t[0], t[1], G.P.x, G.P.z); yaz(u.lastChild, uzak(n)); u.classList.toggle('var', n <= 3);
  u.firstChild.style.rotate = `${(Math.PI - Math.atan2(t[0] - G.P.x, t[1] - G.P.z) + (I.yaw || 0)).toFixed(2)}rad`;
}
const satir = (a) => { const k = kod(a), on = acik === k; return `<div class="gs${on ? ' ac' : ''}${QS.tracked()?.q === a.q ? ' iz' : ''}" data-k="${k}"><button class="gb" data-g="${k}" aria-expanded="${on}"><b></b><u>${YON}<span></span></u><small></small>${on ? '<small class="yr"></small>' : ''}${a.q.n > 1 && !a.s.ok ? '<s></s>' : ''}</button>${on ? `<button class="gg" data-git="${k}"></button>` : ''}</div>`; };
const CIK = '<button class="gg dur" data-git="cik">Çık</button>';
let olay = null; // süren olayın görevi panelde kendiliğinden açılır: sıradaki durak ve düğme göz önünde olsun
export function ciz() {
  const S = G.S, e = kutu(); if (!S || !e) return; if (G.ev !== olay) { olay = G.ev; const a = olay?.q && olay.t !== 'ambush' && QS.tracked(); if (a) acik = kod(a); } const r = G.run; let h;
  if (r?.av) { h = `<div class="gs"><h4>Boss avı</h4><b>${D.ENEMIES[r.av.k].name}, ${AV.ROMA[r.av.z]}. kademe</b><small>${r.chest ? 'Ganimet sandığını aç' : 'Boss\'u yen'}</small>${CIK}</div>`; if (h !== kalip) e.innerHTML = kalip = h; return; }
  if (r?.q) { h = `<div class="gs"><h4>${r.q.yer}</h4><b>${r.chest ? 'Temizlendi' : `Oda ${Math.max(1, r.w)}/${r.q.waves.length}`}</b><small>${r.chest ? 'Ganimetini al' : `Kalan ${r.L.filter((m) => m.st !== 'dead').length}`}</small>${CIK}</div>`; if (h !== kalip) e.innerHTML = kalip = h; return; }
  if (r) { h = `<div class="gs"><h4>Gölge Yarığı</h4><b>${r.t}. kademe</b><small>${r.chest ? 'Ganimetini al' : r.w > 4 ? D.ENEMIES[r.boss].name : `Dalga ${Math.max(1, r.w)}/4`}</small><small>${r.mod[0]}: ${r.mod[1]}</small>${CIK}</div>`; if (h !== kalip) e.innerHTML = kalip = h; return; }
  const Q = L(), yan = Q.filter((a) => !a.main), ana = Q.find((a) => a.main), kl = ana ? null : QS.kilit(); if (acik && !Q.some((a) => kod(a) === acik)) acik = acik === 'ana' || (acik === 'kelle' && KL.suren()) ? acik : null;
  h = (G.auto?.to ? '<h4>Haritada seçtiğin yer</h4><div class="gs ac" data-k="yer"><u><span></span></u><button class="gg dur" data-git="yer">Durdur</button></div>' : '')
    + `<h4>Ana görev</h4>${ana ? satir(ana) : kl ? `<div class="gs"><b>${kl.name}</b><small>${kl.lv}. seviyede açılır. İlanlar, yan görevler, av ve maden seni bekliyor</small></div>` : '<div class="gs"><b>Hikâye tamamlandı</b><small>Hatıralar, ilanlar, yarıklar ve Karanlık Asterra seni bekliyor</small></div>'}` + (yan.length ? `<h4>Yan görevler</h4>${yan.map(satir).join('')}` : '');
  const kel = KL.suren(); if (kel) { const on = acik === 'kelle'; h += `<h4>Kelle ilanı</h4><div class="gs${on ? ' ac' : ''}" data-k="kelle"><button class="gb" data-g="kelle" aria-expanded="${on}"><b></b><u>${YON}<span></span></u><small></small>${kel.s === 1 ? '<s></s>' : ''}</button>${on ? '<button class="gg" data-git="kelle">Yerine git</button>' : ''}</div>`; }
  // Kalıp aynıysa yalnız yazılar değişir; dokunuşun ortasında düğme yenilenmez
  if (h !== kalip) { e.innerHTML = kalip = h; T = 0; }
  for (const a of Q) { const g = e.querySelector(`[data-k="${kod(a)}"]`); yaz(g.querySelector('b'), a.q.name); yaz(g.querySelector('small'), QS.goalText(a)); yaz(g.querySelector('.yr'), a.s.ok || G.ev?.q === a.q ? '' : kisa(a.q)); g.classList.toggle('ok', !!a.s.ok); g.querySelector('s')?.style.setProperty('--p', a.s.n / a.q.n); const b = g.querySelector('.gg'), y = !!G.auto && !G.auto.to; if (b) { yaz(b, y ? 'Durdur' : 'Göreve git'); b.classList.toggle('dur', y); } }
  if (kel) { const g = e.querySelector('[data-k=kelle]'); yaz(g.querySelector('b'), kel.s === 2 ? KL.ad() : D.ENEMIES[kel.k].name); yaz(g.querySelector('small'), KL.yazi()); g.querySelector('s')?.style.setProperty('--p', kel.n / DG.KELLE.av); }
  if (!T) mesafe(true);
}
// Açık görevin yolu her seferinde, ötekilerinki sırayla ölçülür
function mesafe(hepsi) {
  const e = kutu(), Q = L(); if (KL.suren()) yolu(e.querySelector('[data-k=kelle]'), KL.hedef()); if (!Q.length && !G.auto?.to) return; sira++;
  Q.forEach((a, i) => { if (hepsi || QS.tracked()?.q === a.q || sira % Q.length === i) yolu(e.querySelector(`[data-k="${kod(a)}"]`), hedef(a)); });
  if (G.auto?.to) { const u = e.querySelector('[data-k=yer] u span'); yaz(u, `${uzak(yolBoyu(...G.auto.to, G.P.x, G.P.z))} kaldı`); }
}
export function yol(dt) { if (G.run || (T -= dt) > 0) return; T = 0.3; mesafe(); }
export function init() {
  kutu().onclick = (ev) => {
    const g = ev.target.closest('[data-git]'), b = ev.target.closest('[data-g]'); if (!g && !b) return; if (g) return git(g.dataset.git);
    if (b.dataset.g === 'kelle') { A.play('ui'); acik = acik === 'kelle' ? null : 'kelle'; return ciz(); }
    const k = b.dataset.g, a = L().find((q) => kod(q) === k); if (!a) return; A.play('ui'); if (acik === k) { acik = null; return ciz(); }
    acik = k; if (QS.tracked()?.q !== a.q) { if (G.auto && !G.auto.to) autoGo(); G.S.trk = a.q.id; G.tgt = G.tgtN = null; save(); } ciz();
  };
}
function git(k) { if (k === 'cik') return QS.birakRift(); if (k === 'yer') { if (G.auto) autoGo(); return; } if (G.auto?.to) autoGo(); if (k === 'kelle') { if (G.auto) autoGo(); const p = KL.hedef(); G.mark = [...p, 'Kelle ilanı']; autoGo(p); return ciz(); } if (!G.auto && burada()) return UI.toast('Zaten görev yerindesin'); autoGo(); ciz(); }
// Yürüyüşün kendiliğinden bittiği uzaklık (avda biraz geride durur)
const burada = () => { const t = target(), a = QS.tracked(); return !!t && Math.hypot(t[0] - G.P.x, t[1] - G.P.z) < (a?.q.kill && !a.s.ok ? 6.5 : 1.3); };
// Görevler penceresinden gelen "Göreve git" panelde de o görevi açar
export function ac() { const t = QS.tracked(); if (t) acik = kod(t); ciz(); if (target() && G.auto?.to) autoGo(); if (!G.auto) autoGo(); }
