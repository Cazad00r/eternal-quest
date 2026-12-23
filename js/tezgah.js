// Yeni pencerelerin görünümü: Borin'in zanaat tezgâhı, eşya yuvaları, Duman'ın sayfası ve Elara'nın araştırmaları.
// panel.js bu görünümleri yerleştirir, düğmeler data-tz alanından isle() içine gelir.
import * as D from './data.js';
import { AILE, KUSAM, TAS, ROMA } from './malzeme.js';
import { G, itemOf, autoGo } from './game.js';
import { itemStat, rarOf } from './esya.js';
import * as ZN from './zanaat.js';
import * as AR from './arastir.js';
import * as YD from './yoldas.js';
import * as UI from './ui.js';
import { play } from './audio.js';
import { img, ic, nf, SN, COL, close } from './panel.js';

let tr = null, yeni = null; // seçili tarif, az önce dövülen eşya
const RC = (id) => D.RARITY[D.ITEMS[id].r].color, S = () => G.S, sn = (t) => (t >= 60 ? `${Math.ceil(t / 60)} dakika` : `${Math.ceil(t)} saniye`);
const bedel = (L) => `<p class="cost">${L.filter(([, n]) => n).map(([k, n]) => `<span class="${S()[k] < n ? 'dn' : ''}">${ic(k, COL[k])}${nf(n)}</span>`).join('')}</p>`;
// Gereken malzemeler: elindeki ve gereken; eksik olan, onu veren yaratığa götürür
const gerek = (m) => `<div class="mlz">${Object.entries(m).map(([k, n]) => { const v = ZN.sayi(k), ok = v >= n, y = ok ? null : ZN.avYeri(k); return `<${y ? `button data-tz="av.${k}"` : 'div'} class="${ok ? 'ok' : ''}"><span class="cell" style="--c:${ok ? '#4fb75d' : '#5a4a3a'}">${img(k)}</span><span><b>${D.MATS[k].name}</b><small>${y ? `${y.ad}, seviye ${y.lv}` : ok ? 'hazır' : AILE[k][1]}</small></span><em class="${ok ? 'up' : 'dn'}">${nf(v)}/${n}</em>${y ? `<u>Avla</u>` : ''}</${y ? 'button' : 'div'}>`; }).join('')}</div>`;
export const avla = (k) => { const y = ZN.avYeri(k); if (!y) return; G.mark = [...y.at, y.ad]; close(); autoGo(y.at); UI.toast(`${y.ad} avına çıkıyorsun: ${D.MATS[k].name}`); return 1; };

// ---------- Zanaat ----------
export function zanaatV() {
  const L = ZN.tarifler().sort((a, b) => D.ITEMS[a.id].lvl - D.ITEMS[b.id].lvl), t = L.find((q) => q.k === tr) || L.find(ZN.olur) || L.filter((q) => D.ITEMS[q.id].lvl <= S().lvl).pop() || L[0], d = D.ITEMS[t.id], cur = itemOf(S().eq[d.slot]), n = { id: t.id, lvl: Math.max(d.lvl, S().lvl), r: d.r, up: 0 }, low = d.lvl > S().lvl; tr = t.k;
  const st = Object.keys(SN).map((k) => { const a = itemStat(n, k), b = cur ? itemStat(cur, k) : 0; if (!a) return ''; const f = Math.round((a - b) * 10) / 10; return `<li><span>${SN[k]}</span><b>${nf(a)}</b><em class="${f > 0 ? 'up' : 'dn'}">${f ? `${f > 0 ? '▲' : '▼'} ${nf(Math.abs(f))}` : ''}</em></li>`; }).join('');
  return `<section class="det tz"><div class="it" style="--c:${RC(t.id)}"><span class="cell r${d.r}" style="--c:${RC(t.id)}">${img(t.id)}</span><h3>${d.name}</h3><p>${D.RARITY[d.r].name} ${D.SLOTS[d.slot].toLocaleLowerCase('tr')}, yalnız burada dövülür</p></div>
    <div class="orta" data-sc="zdet">${gerek(t.m)}<ul class="st iki">${st}</ul><p class="lore">${d.text}</p></div>
    <footer class="alt">${yeni ? `<p class="ozet"><b class="up">${D.ITEMS[yeni].name} çantanda.</b></p>` : ''}<div class="dov">${bedel([['gold', t.gold], ['iron', t.iron], ['dust', t.dust]])}<button class="go" data-tz="dov.${t.k}" ${ZN.olur(t) ? '' : 'disabled'}>${low ? `${d.lvl}. seviye gerekir` : ZN.yeter(t.m) ? 'Döv' : 'Malzeme eksik'}</button></div></footer></section>
    <section class="pane" data-sc="zbag"><p class="mute">Yaratıklar malzeme bırakır, Borin onlardan başka yerde bulunmayan eşyalar döver. Eksik malzemeye dokun, onu veren yaratığa git.</p><div class="cells wide">${L.map((q) => { const e = D.ITEMS[q.id], ok = ZN.olur(q), va = Object.entries(q.m), h = va.reduce((s, [k, m]) => s + Math.min(m, ZN.sayi(k)), 0), al = va.reduce((s, [, m]) => s + m, 0); return `<button class="tar${q.k === t.k ? ' sel' : ''}${e.lvl > S().lvl ? ' uzak' : ''}" data-tz="sec.${q.k}"><span class="cell r${e.r}" style="--c:${RC(q.id)}">${img(q.id)}</span><span><b style="color:${RC(q.id)}">${e.name}</b><small>${ok ? '<i class="up">Dövülebilir</i>' : `Sv ${e.lvl}, malzeme ${h}/${al}`}</small></span></button>`; }).join('')}</div></section>`;
}
// Malzeme ve taş ayrıntısı
export const kaynak = (k) => { if (AILE[k]) { const y = ZN.avYeri(k), T = ZN.tarifler().filter((t) => t.m[k]); return [`<p class="src">Bırakan: ${[...new Set(AILE[k][2].map((m) => D.ENEMIES[m].name))].join(', ')}</p><p class="src">Kullanıldığı tarif: ${T.map((t) => `${D.ITEMS[t.id].name} (${t.m[k]})`).join(', ') || 'henüz yok'}</p>`, y ? `<div class="dug"><button class="go" data-tz="av.${k}"><b>${y.ad} avla</b><small>seviye ${y.lv}</small></button></div>` : '']; }
  const n = ZN.sonraki(k), v = ZN.sayi(k); return [`<p class="src">Güçlü yaratıklardan ve yarık efendilerinden düşer. Çantanda yuvalı bir eşya seçip "Yuva" sekmesinden tak.</p>`, n ? `<div class="dug"><button class="${v > 2 ? 'go' : ''}" data-tz="bir.${k}" ${v > 2 ? '' : 'disabled'}><b>3 tanesini birleştir</b><small>${D.MATS[n].name} olur (${v}/3)</small></button></div>` : '']; };

// ---------- Yuva sekmesi ----------
const tasYazi = (t) => { const { v, y } = ZN.deger(t); return `${y} +%${nf(v)}`; };
export function yuvaV(it) {
  const Y = it.s || [], mx = ZN.enCok(it), c = ZN.acmaBedeli(it), ok = S().gold >= c.gold && S().dust >= c.dust, L = Object.keys(TAS).filter((t) => ZN.sayi(t)).sort((a, b) => TAS[b].i - TAS[a].i), bos = Y.includes('');
  return `<div class="yuv">${Y.map((t, i) => (t ? `<button data-tz="sok.${i}" style="--c:${TAS[t].c}" aria-label="${D.MATS[t].name}, çıkar"><span>${img(t)}</span><b>${tasYazi(t)}</b><small>Dokun, çıkar</small></button>` : '<div class="bos"><span></span><b>Boş yuva</b><small>Aşağıdan taş seç</small></div>')).join('')}${Y.length < mx ? `<button class="ac" data-tz="ac" ${ok ? '' : 'disabled'}><span>+</span><b>Yuva aç</b><small>${nf(c.gold)} altın, ${c.dust} toz</small></button>` : ''}</div>
    <h4>RUH TAŞLARIN</h4>${L.length ? `<div class="taslar">${L.map((t) => `<button data-tz="tak.${t}" style="--c:${TAS[t].c}" ${bos ? '' : 'disabled'}><span class="cell" style="--c:${TAS[t].c}">${img(t)}<i>${ZN.sayi(t)}</i></span><span><b>${D.MATS[t].name}</b><small>${tasYazi(t)}</small></span></button>`).join('')}</div>` : '<p class="mute kucuk">Henüz ruh taşın yok. Seçkin yaratıklar ve efendiler bırakır.</p>'}<p class="mute kucuk">Taş çıkarmak parasızdır ve taşı bozmaz. ${D.RARITY[rarOf(it)].name} eşyada en çok ${mx} yuva olur.</p>`;
}
export const noktalar = (it) => (it.s?.length ? `<q>${it.s.map((t) => `<b${t ? ` style="background:${TAS[t].c}"` : ''}></b>`).join('')}</q>` : '');

// ---------- Duman ----------
const parca = (k, borin) => { const n = S().dmn[k], q = KUSAM[k][n], ad = k === 't' ? 'Tasma' : 'Zırh', e = n ? KUSAM[k][n - 1] : null; return `<div class="kus"><h4>${ad.toLocaleUpperCase('tr')}</h4><p><b>${e ? e[0] : 'Henüz yok'}</b>${e ? ` <span class="mute">${e[1]}</span>` : ''}</p>${q ? `<div class="sira"><p>Sıradaki: <b style="color:var(--gold)">${q[0]}</b> <span class="mute">${q[1]}</span></p>${gerek(q[2])}<div class="dov">${bedel([['gold', q[4]], ['iron', q[3]]])}${borin ? `<button class="go" data-tz="kus.${k}" ${ZN.yeter(q[2]) && S().gold >= q[4] && S().iron >= q[3] ? '' : 'disabled'}>Döv ve tak</button>` : '<button data-tz="borin">Borin dövsün</button>'}</div></div>` : '<p class="up">En iyisini takıyor.</p>'}</div>`; };
export function dumanV(borin) {
  if (!YD.own()) return `<section class="pane tekli"><h3>Duman henüz yanında değil</h3><p class="lore">Avcı Can'ın "Kapandaki Kangal" görevini bitirince Duman seninle gelir. Onun tasmasını ve zırhını burada dövdürürsün.</p></section>`;
  const l = YD.sev(), e = YD.EN, k = YD.kalan(), alt = l >= 5 ? (k > 0 ? `Seni yeniden kaldırabilmesi için ${sn(k)} dinlenmeli.` : 'Düşersen seni kaldırmaya hazır.') : '';
  const bas = `<h3>Duman, seviye ${l}</h3><div class="prog" style="--p:${YD.pay()}"></div><p class="mute">${l >= e ? 'En yüksek seviyede.' : 'Birlikte dövüştükçe büyür. Ölmez, yemek istemez.'} ${alt}</p>`;
  const hun = `<ul class="bond">${YD.HUNER.map(([n, a, t]) => `<li class="${l >= n ? 'on' : ''}"><b>${a}</b><span>${l >= n ? t : `${n}. seviyede açılır`}</span></li>`).join('')}</ul>`;
  return borin ? `<section class="hero"><canvas id="doll" data-dog width="460" height="420" aria-label="Duman, sürükleyerek döndür"></canvas><div>${bas}</div></section><section class="pane" data-sc="dmn">${parca('t', 1)}${parca('z', 1)}</section>` : `${bas}${hun}${parca('t')}${parca('z')}`;
}

// ---------- Elara ----------
export function arsV() {
  const q = AR.istek(), y = ZN.avYeri(q.k), son = AR.bitti(), ver = !q.ok && q.var >= q.n;
  return `<section class="det ars"><h3>${q.ok ? 'Bugünün işi bitti' : `Bugün istediği: ${D.MATS[q.k].name}`}</h3>${q.ok ? '<p class="lore">Notlarımı düzenliyorum. Yarın başka bir şey isteyeceğim senden.</p>' : `<div class="ist"><span class="cell" style="--c:${ver ? '#4fb75d' : '#c99a52'}">${img(q.k)}</span><div><b class="${ver ? 'up' : ''}">${nf(q.var)}/${q.n}</b><div class="prog" style="--p:${Math.min(1, q.var / q.n)}"></div></div></div><p class="lore">${q.soz}</p>${ver ? `<p class="up">Malzeme hazır. ${son ? 'Teslim et, bir ruh taşı al.' : 'Sağdan güçlenecek dalı seç.'}</p>${son ? '<div class="acts"><button class="go" data-tz="ver.">Teslim et</button></div>' : ''}` : y ? `<div class="acts"><button class="go" data-tz="av.${q.k}">${y.ad} avla</button></div>` : ''}`}</section>
    <section class="pane" data-sc="ars"><h3>Araştırmalar, ${AR.toplam()}/${AR.ADIM * 3}</h3>${Object.entries(AR.DAL).map(([k, [ad, yz, i, c]]) => { const n = AR.adim(k), dolu = n >= AR.ADIM; return `<div class="dal" style="--c:${c}"><i>${ic(i, c)}</i><div><b>${ad}</b><small>${yz} <span class="up">+%${n * AR.PAY}</span>${dolu ? ', tamamlandı' : `, sonraki adım +%${(n + 1) * AR.PAY}`}</small><div class="pips bes">${Array.from({ length: AR.ADIM }, (_, j) => `<i class="${j < n ? 'on' : ''}"></i>`).join('')}</div></div>${dolu ? '' : `<button class="${ver ? 'go' : ''}" data-tz="ver.${k}" ${ver ? '' : 'disabled'}>Araştır</button>`}</div>`; }).join('')}<p class="mute">Elara her gün bir tür malzeme ister. Kazandığın adım kalıcıdır, hiçbir durumda silinmez. İstenen malzemeyi o gün getiremezsen bir şey kaybetmezsin.</p></section>`;
}

// ---------- Dokunuşlar ----------
// Dönüş: 1 pencere kapandı, 0 yeniden çizilsin
export function isle(s, it) {
  const [k, v] = s.split('.'), no = (t) => { if (t) UI.toast(t); play('no'); return 0; }; if (k !== 'sec' && k !== 'dov') yeni = null;
  if (k === 'av') return avla(v);
  if (k === 'sec') { tr = v; yeni = null; play('ui'); }
  else if (k === 'dov') { const q = ZN.dov(ZN.tarifler().find((t) => t.k === v)); if (!q) return no(); yeni = q.id; UI.sync(); }
  else if (k === 'bir') { const n = ZN.birlestir(v); if (!n) return no(); play('efsun'); UI.toast(`${D.MATS[n].name} oluştu`); }
  else if (k === 'tak') { const e = ZN.tak(it, v); if (e) return no(e); play('efsun'); UI.sync(); }
  else if (k === 'sok') { ZN.sok(it, +v); play('equip'); UI.sync(); }
  else if (k === 'ac') { if (!ZN.yuvaAc(it)) return no(); play('smith'); UI.sync(); }
  else if (k === 'kus') { if (!YD.kusan(v)) return no(); }
  else if (k === 'ver') { if (!AR.teslim(v)) return no(); }
  return 0;
}
export const hazirTarif = () => ZN.tarifler().some(ZN.olur);
