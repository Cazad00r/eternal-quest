// Görünüm dolabı: gücü kuşandığın eşyadan, görünüşü daha önce bulduğun başka bir parçadan alırsın. Güce, dövüşe ve satışa dokunmaz.
// Kayıt: S.dlp = { g: { eşya kimliği: 1 } bulunanlar, t: { yuva: eşya kimliği ya da '-' (gizli) } }
import * as D from './data.js';
import { G, itemOf, icon, restat, save } from './game.js';
import { uygun } from './sinif.js';
import { tipOf } from './silah.js';
import * as A from './audio.js';
import * as UI from './ui.js';

export const YUVA = { weapon: 'Silah', shield: 'Yan el', head: 'Başlık', chest: 'Zırh', glove: 'Eldiven', boots: 'Bot', neck: 'Kolye' }, GIZLI = ['head', 'neck', 'glove', 'shield'];
let sec = 'chest';
const kayit = () => { const S = G.S, d = (S.dlp ??= { g: {}, t: {} }); d.g ??= {}; d.t ??= {}; return d; };
export function bul(id) { if (D.ITEMS[id] && D.ITEMS[id].slot in YUVA) kayit().g[id] = 1; }
// Eski kayıtlarda dolap boştur: çantadaki ve üstündeki her şey bulunmuş sayılır
export function esitle() { for (const i of G.S.inv) bul(i.id); }
// Bir parça yalnız aynı yuvadaki, sınıfına uyan eşyanın yerine görünür. Silahın görünüşü aynı türden olmalıdır, çünkü duruş ve vuruşlar türe bağlıdır
export function olur(y, id, asil) { const d = D.ITEMS[id]; return !!d && d.slot === y && uygun(id) && (y !== 'weapon' || tipOf(id) === tipOf(asil)) && (y !== 'shield' || (d.w || '') === (D.ITEMS[asil]?.w || '')); }
export function giydir(o) { const t = G.S?.dlp?.t; if (!t) return o; for (const y in t) { if (!o[y]) continue; if (t[y] === '-') { if (GIZLI.includes(y)) delete o[y]; } else if (olur(y, t[y], o[y])) o[y] = t[y]; } return o; }
export const silahim = (id) => { const t = G.S?.dlp?.t?.weapon; return t && id && olur('weapon', t, id) ? t : id; };

export function ac(y) { sec = y in YUVA ? y : 'chest'; }
export function tak(id) {
  const d = kayit(), a = itemOf(G.S.eq[sec])?.id; if (!a) return UI.toast('Önce bu yuvaya bir eşya kuşan'); if (id === '' || id === a) delete d.t[sec]; else if (id === '-' ? GIZLI.includes(sec) : d.g[id] && olur(sec, id, a)) d.t[sec] = id; else return;
  restat(); if (id && id !== '-') A.kusan(id); else A.play('ui'); save();
}
export function gorunum() {
  const S = G.S, d = kayit(), a = itemOf(S.eq[sec])?.id, t = d.t[sec], L = a ? Object.keys(d.g).filter((id) => olur(sec, id, a)).sort((x, y) => D.ITEMS[y].r - D.ITEMS[x].r || D.ITEMS[y].lvl - D.ITEMS[x].lvl) : [], top = Object.values(D.ITEMS).filter((i) => i.slot === sec && (!a || olurSay(i, a))).length;
  const hucre = (id, ad, ic, c, on) => `<button class="cell${on ? ' on' : ''}" data-dlp="${id}" style="--c:${c}" aria-label="${ad}" title="${ad}" aria-pressed="${on}">${ic}</button>`;
  const secili = t && t !== '-' && olur(sec, t, a || '') ? D.ITEMS[t].name : t === '-' ? 'gizli' : '';
  return `<h3>Görünüm dolabı</h3><p class="mute">Gücün kuşandığın eşyadan, görünüşün buradan gelir. Bulduğun her parça dolapta kalır, satsan da silinmez.</p>
    <nav class="sub cat">${Object.entries(YUVA).map(([k, n]) => `<button data-dly="${k}" class="${k === sec ? 'on' : ''}">${n}${d.t[k] ? ' ◆' : ''}</button>`).join('')}</nav>
    ${!a ? `<p class="mute">Bu yuvada kuşandığın bir eşya yok. Önce bir ${YUVA[sec].toLocaleLowerCase('tr')} kuşan.</p>` : `<p><b>${D.ITEMS[a].name}</b>${secili ? `, görünüşü: ${secili}` : ', kendi görünüşüyle'}</p><div class="cells dlp">${hucre('', 'Kendi görünüşü', `<img src="${icon(a)}" alt="">`, D.RARITY[D.ITEMS[a].r].color, !t)}${GIZLI.includes(sec) ? hucre('-', 'Gizle', '<span aria-hidden="true">✕</span>', '#8aa', t === '-') : ''}${L.filter((id) => id !== a).map((id) => hucre(id, D.ITEMS[id].name, `<img src="${icon(id)}" alt="" loading="lazy">`, D.RARITY[D.ITEMS[id].r].color, t === id)).join('')}</div><p class="mute kucuk">${sec === 'weapon' ? 'Yalnız aynı türden silahlar görünür. ' : ''}Dolabında ${L.length}, dünyada ${top} parça var.</p>`}`;
}
const olurSay = (i, a) => (i.slot !== 'weapon' && i.slot !== 'shield') || (i.w || '') === (D.ITEMS[a].w || '');
