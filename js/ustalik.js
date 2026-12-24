// Ustalık: son seviyeden sonra kazanılan deneyim ustalık olur. Her ustalık can ve saldırıyı biraz artırır, bir de dağıtılacak puan verir.
// S.par: kazanılan ustalık, S.ust: dallara verilen puanlar
import * as D from './data.js';
import { G } from './game.js';

export const EN = 15; // bir dala verilebilecek en çok puan
export const DAL = {
  goz: { ad: 'Keskin Göz', yazi: 'kritik hasarı', b: '%', n: 'cd', v: 2 },
  deri: { ad: 'Demir Deri', yazi: 'savunma', b: '%', n: 'dp', v: 1 },
  nefes: { ad: 'Derin Nefes', yazi: 'saniyede enerji', b: '', n: 'en', v: 0.08 },
  yol: { ad: 'Uzun Yol', yazi: 'hareket hızı', b: '%', n: 'spd', v: 0.4 },
  av: { ad: 'Büyük Av', yazi: 'boss ve seçkinlere hasar', b: '%', n: 'el', v: 1.2 },
  kader: { ad: 'Cömert Kader', yazi: 'altın', b: '%', n: 'gf', v: 3 },
};
export const TAVAN = EN * Object.keys(DAL).length;
/** Bir sonraki seviyeye ya da ustalığa gereken deneyim */
export const gerek = (l = G.S.lvl) => (l >= D.CAP ? Math.round(D.xpNeed(D.CAP) * 0.22) : D.xpNeed(l));
const U = () => (G.S.ust ??= {});
export const puan = (k) => U()[k] || 0, verilen = () => Object.keys(DAL).reduce((a, k) => a + puan(k), 0), bos = () => Math.max(0, G.S.par - verilen());
export function ver(k) { if (!DAL[k] || bos() < 1 || puan(k) >= EN) return false; U()[k] = puan(k) + 1; return true; }
export const geriAl = () => { G.S.ust = {}; };
export function nitelik(s, sp) { for (const k in DAL) { const q = DAL[k], n = puan(k); if (n) { if (q.n in sp) sp[q.n] += q.v * n; else s[q.n] += q.v * n; } } }
const yaz = (v) => String(+v.toFixed(2)).replace('.', ',');
export function ekran() {
  const S = G.S, n = bos(); if (S.lvl < D.CAP && !S.par) return `<h3>Ustalık</h3><p class="mute">${D.CAP}. seviyeden sonra kazandığın deneyim boşa gitmez, ustalığa dönüşür. Her ustalık can ve saldırıyı artırır, bir de dağıtabileceğin puan verir.</p>`;
  return `<h3>Ustalık ${S.par}${n ? ` <small>${n} puan dağıtılmadı</small>` : ''}</h3>${Object.entries(DAL).map(([k, q]) => { const p = puan(k); return `<div class="tr"><div><b>${q.ad}</b> <span class="mute">her puanda ${q.yazi} +${q.b}${yaz(q.v)}</span><div class="pips u15" aria-label="${p}/${EN}">${Array.from({ length: EN }, (_, i) => `<i class="${i < p ? 'on' : ''}"></i>`).join('')}</div></div><button class="go" data-ust="${k}" ${n < 1 || p >= EN ? 'disabled' : ''} aria-label="${q.ad} ustalık puanı ver">+</button>${p ? `<ul><li class="on">Şu an: ${q.yazi} +${q.b}${yaz(q.v * p)}</li></ul>` : ''}</div>`; }).join('')}${verilen() ? '<div class="acts"><button data-do="ustgeri">Ustalık puanlarını geri al</button></div>' : ''}`;
}
