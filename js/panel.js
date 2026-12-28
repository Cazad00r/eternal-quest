// Pencereler: çanta, karakter, görevler, harita, ayarlar, demirci, yarık.
// Her görünüm HTML üretir; dokunuşlar data-* alanlarından act() içine gelir.
import { V as KIT } from './yer.js';
import * as OL from './olcer.js';
import { tikVar, tik } from './tus.js';
import * as D from './data.js';
import * as SF from './sinif.js';
import * as US from './ustalik.js';
import { gpuVar, G, LOOKS, setHero, setDye, settings, itemOf, setDark, stats, autoGo, power, better, give,  equip, bagCount, BAG, save, saveSettings, restat, target, icon, travel, claim, heroPic, denePic, horsePic, dogPic, mobPic, size } from './game.js';
import * as E from './esya.js';
import { itemLvl, itemName, itemStat, rarOf, score, sellV } from './esya.js';
import * as QS from './quest.js';
import * as UI from './ui.js';
import { openXfer, toMenu, alone, ios, inClaude } from './app.js';
import { RENK } from './salon.js';
import { askName } from './ad.js';
import * as DZ from './duzen.js';
import { openNotes } from './notlar.js';
import { ICONS } from './icons.js';
import { play } from './audio.js';
import * as SD from './sandik.js';
import * as BN from './binek.js';
import * as BL from './balik.js';
import * as SY from './sayfa.js';
import * as AS from './asci.js';
import * as HI from './iksir.js';
import * as GQ from './grafik.js';
import * as AKIS from './akis.js';
import * as HR from './harita.js';
import * as TF from './tarif.js';
import * as HD from './hediye.js';
import * as YT from './yetenek.js';
import * as KP from './kitap.js';
import { KAPI } from './dallar.js';
import { KITAP_LV } from './denge.js';
import * as KR from './kart.js';
import * as EV from './ev.js';
import * as TR from './tarih.js';
import * as YB from './yilbasi.js';
import * as FT from './foto.js';
import * as KN from './kanat.js';
import * as DL from './dolap.js';
import * as HZ from './hazine.js';
import * as DF from './defter.js';
import * as OC from './ocak.js';
import * as IT from './itibar.js';
import { ITIBAR, KASA } from './denge.js';
import { zoneAt } from './world.js';
import * as MV from './mevsim.js';
import * as GN from './gun.js';
import { EL, silahEl } from './element.js';
import { TIP } from './silah.js';
import * as CT from './canta.js';
import * as ZN from './zanaat.js';
import * as YD from './yoldas.js';
import * as TZ from './tezgah.js';
import { KUSAM, VEREN } from './malzeme.js';
import * as NB from './nobet.js';
import * as HS from './hesap.js';
import * as SY2 from './sayfala.js';
import * as AE from './avekrani.js';
import * as AV from './bossavi.js';
import * as KL from './kelle.js';
import { BEK } from './denge.js';

const $ = (i) => document.getElementById(i);
export const ic = (n, c) => `<svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"${c ? ` style="color:${c}"` : ''}>${ICONS[n]}</svg>`;
export const nf = (n) => (Number.isFinite(n) ? n : 0).toLocaleString('tr');
export const SN = { atk: 'Saldırı', def: 'Savunma', hp: 'Can', crit: 'Kritik %', en: 'Enerji/sn', spd: 'Hız %', ls: 'Can çalma %', cdr: 'Bekleme -%', gf: 'Altın %', cd: 'Kritik hasarı %', el: 'Seçkin hasarı %', xp: 'Deneyim %', rg: 'Can/sn', dr: 'Hasar azaltma %' };
const SLOTIC = { weapon: 'sword', shield: 'shield', head: 'head', chest: 'chest', boots: 'boots', ring: 'ring', glove: 'gloves', neck: 'neck' }, SIDE = [['weapon', 'shield', 'neck', 'ring'], ['head', 'chest', 'glove', 'boots']];
const CATS = { all: ['Tümü', 'all'], weapon: ['Silah', 'sword'], armor: ['Zırh', 'chest'], jewel: ['Takı', 'ring'], mat: ['Malzeme', 'gem'] };
const catOf = (s) => (s === 'weapon' ? 'weapon' : s === 'ring' || s === 'neck' ? 'jewel' : 'armor');
const SORT = { r: 'Nadirlik', s: 'Güç', u: 'Yeni' };
export const rar = (it) => rarOf(it), col = (it) => D.RARITY[rar(it)].color;
export const img = (id) => `<img src="${icon(id)}" alt="" draggable="false">`;
const slot = (s) => D.SLOTS[s].toLocaleLowerCase('tr');

let S, shop = 'silah', lock = new Set(), msg = '', tab = 'bag', sel = null, ask = null, cat = 'all', sort = 'r', sf = '', top = '', dt = 'oz', gel = 0, qt = 'ana', qs = null, ct = 'stat', st = 'ses', mt = 'yol', tier = 1, mk = null, orst = 'guc', avt = 'boss', blm = null, ysk = 'bash', tl = 0;
const TABS = { quest: ['Görevler', 'quest'], bag: ['Çanta', 'bag'], char: ['Karakter', 'char'], av: ['Av', 'skull'], map: ['Harita', 'map'], set: ['Ayarlar', 'gear'] };
const TITLE = { av: 'Av', bag: 'Çanta', char: 'Karakter', quest: 'Görevler', map: 'Harita', set: 'Ayarlar', smith: D.ustaAdi('borin'), shop: '', enchant: D.ustaAdi('efsuncu'), rift: 'Gölge Yarığı', ahir: 'Seyis Colt', ates: 'Ateş başı', iksir: D.ustaAdi('mira'), hediye: 'Yolcu hediyesi', ars: 'Bilge Elara', ev: 'Kendi evin', yb: 'Yılbaşı ağacı' };
const S0 = () => G.S;
export const isOpen = () => !$('panel').hidden;

export function init() {
  const p = $('panel'); $('close').onclick = close; $('tabs').onclick = (e) => { const t = e.target.closest('[data-tab]'); if (t) open(t.dataset.tab); };
  SY2.hareket(p); SY2.boyutta(() => isOpen() && draw()); p.addEventListener('click', act); p.addEventListener('pointerdown', spin); p.addEventListener('pointerdown', (e) => { if (!e.target.closest('[data-peek]')) return; e.preventDefault(); peek(true); }); for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => peek(false)); p.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-peek]')) e.preventDefault(); }); p.addEventListener('input', onSet); p.addEventListener('change', onSet);
}
export function open(t, sub) {
  if (G.mode !== 'play' || UI.talking()) return; if (t === 'board') { t = 'quest'; sub = 'ilan'; } if (t === 'rift') tier = Math.min(30, G.S.rift + 1);
  if (t === 'quest' && sub === 'av') { t = 'av'; sub = 'defter'; } if (t === 'av') { if (sub) avt = sub; AE.st.z = null; } if (t === 'quest' && sub) qt = sub; blm = null; SY2.unut(); if (t === 'rift') tl = 0; if (t === 'shop') { shop = sub; TITLE.shop = sub === 'silah' ? (KIT && !QS.mainDone('l_iz') ? 'Sahipsiz tezgâh' : D.ustaAdi('silahci')) : D.ustaAdi('zirhci'); } lock.clear(); msg = ''; tab = t; ask = sel = qs = null; top = sf = ''; dt = 'oz'; orst = 'guc'; CT.bitir(); if (gel) { if (gel.t === t && S0().time - gel.s < 240) { sel = gel.u; orst = gel.o; } gel = 0; } if (t === 'map') HR.open(); G.paused = true; $('panel').hidden = false; play('ui'); draw(true);
}
export function close() { HR.shut(); $('panel').hidden = true; G.paused = false; for (const i of G.S.inv) i.nw = 0; UI.sync(); save(); }

// ---------- Ortak parçalar ----------
export const cell = (it, eq) => { const d = D.ITEMS[it.id]; return `<button class="cell r${rar(it)}${sel === it.u ? ' sel' : ''}" style="--c:${col(it)}" data-it="${it.u}" aria-label="${d.name}">${img(it.id)}${it.up ? `<i>+${it.up}</i>` : ''}${it.lock ? `<u>${ic('lock')}</u>` : ''}${TZ.noktalar(it)}${it.nw && !eq ? '<s></s>' : ''}${!eq && better(it) ? '<em></em>' : ''}</button>`; };
const tabs = (L, on, key) => L.map(([k, n, i, d]) => `<button data-${key}="${k}" class="${on === k ? 'on' : ''}${d ? ' dot' : ''}">${i ? ic(i) : ''}<span>${n}</span></button>`).join('');
const statRows = (it, vs) => Object.keys(SN).map((k) => { const a = itemStat(it, k), b = vs ? itemStat(vs, k) : 0; if (!a && !b) return ''; const d = Math.round((a - b) * 10) / 10; return `<li><span>${SN[k]}</span><b>${nf(a)}</b><em class="${d > 0 ? 'up' : 'dn'}">${vs !== it && d ? `${d > 0 ? '▲' : '▼'} ${nf(Math.abs(d))}` : ''}</em></li>`; }).join('');
const head = (it) => `<div class="it" style="--c:${col(it)}"><span class="cell r${rar(it)}" style="--c:${col(it)}">${img(it.id)}</span><h3>${itemName(it)}${it.up ? ` +${it.up}` : ''}</h3><p>${D.RARITY[rar(it)].name} ${slot(D.ITEMS[it.id].slot)}, seviye ${itemLvl(it)}</p></div>`;
// Silahın türü ve elementi: nasıl dövüştüğü tek satırda
const silahX = (it) => { const d = D.ITEMS[it.id]; if (d.slot !== 'weapon') return ''; const t = TIP[d.w || 'kilic'], e = silahEl(it); return `<div class="stl"><p>${ic(t.ic)}<span><b>${t.ad}.</b> ${t.yazi}</span></p>${e ? `<p style="--e:${EL[e].c}">${ic(EL[e].ic)}<span><b>${EL[e].ad}.</b> ${EL[e].yazi}</span></p>` : ''}</div>`; };
// Efsun satırları: olumlu yeşil, olumsuz kırmızı; çubuk satırın kalitesini gösterir
const fxv = ([k, n, q]) => `<span>${SN[k]}</span><b class="${n < 0 ? 'dn' : 'up'}">${n > 0 ? '+' : ''}${nf(n)}</b><i style="--p:${n < 0 ? 0 : (q ?? 50) / 100}"></i>`;
const fxs = (it) => (it.a?.length ? `<h4>EFSUN, ${it.a.length}/${E.enSatir(it)}</h4><ul class="fx">${it.a.map((a) => `<li class="${a[1] < 0 ? 'neg' : ''}">${fxv(a)}</li>`).join('')}</ul>` : '');
// Takım kutusu: parçalar (takılı olan parlak) ve açılan bonuslar
const SPN = { ...SN, ap: 'Saldırı %', hv: 'Can %', dp: 'Savunma %' };
const setB = (b) => Object.entries(b).map(([k, v]) => (SPN[k].endsWith('%') ? `${SPN[k].slice(0, -2)} +%${nf(v)}` : `${SPN[k]} +${nf(v)}`)).join(', ');
const takimV = (id) => { const k = D.SETOF[id]; if (!k) return ''; const q = D.SETS[k], n = E.setCount()[k] || 0, on = new Set(Object.values(S.eq).map((u) => itemOf(u)?.id)), es = q.set.map((i) => [...on].find((o) => o && D.ES[o] === i) || SF.esle(i)); return `<h4 style="color:${q.c}">${q.name.toLocaleUpperCase('tr')}, ${n}/${q.set.length}</h4><p class="sets">${es.map((i) => `<span class="${on.has(i) ? 'on' : ''}" style="--c:${q.c}">${D.ITEMS[i].name}</span>`).join('')}</p><ul class="setb">${Object.entries(q.b).map(([c, b]) => `<li class="${n >= c ? 'on' : ''}"><i>${c} parça</i>${setB(b)}</li>`).join('')}</ul>`; };
const from = (id) => { const L = [...new Set(E.sources(id))], s = E.seller(id); return `${s ? `<p class="src">Satan: ${s}</p>` : ''}${L.length ? `<p class="src">Düşüren: ${L.slice(0, 5).join(', ')}${L.length > 5 ? ` ve ${L.length - 5} tür daha` : ''}</p>` : ''}`; };
const cost = (L) => `<p class="cost">${L.filter(([, n]) => n).map(([k, n, h, c]) => `<span class="${h < n ? 'dn' : ''}" aria-label="${n}">${ic(k, c)}${nf(n)}</span>`).join('')}</p>`;
export const COL = { gold: '#ffcf55', iron: '#b9c4d0', dust: '#c9a4ff', rune: '#6fe6d4' };
const hero = (l = '', r = '', b = '') => `<section class="hero">${l}<canvas id="doll" width="420" height="560" aria-label="Karakterin, sürükleyerek döndür"${tab === 'char' && ct === 'dmn' ? ' data-dog' : ''}></canvas>${r}${b}</section>`;
const cnt = (k) => { if (D.MATS[k].mlz || D.MATS[k].tas) return ZN.sayi(k); const v = S[D.MATS[k].key] || 0; return Array.isArray(v) ? v.length : v; };
const mats = () => Object.keys(D.MATS).map((k) => [k, cnt(k)]).filter(([, n]) => n);

// ---------- Çanta ----------
// Sol yarı karakter ya da seçilen eşya, sağ yarı eşyalar. Eşyanın işlem düğmeleri altta sabittir, kaydırma gerekmez.
const secHucre = (it) => { const ok = CT.olur(it); return cell(it).replace('class="cell', `class="cell ${CT.SEC.has(it.u) ? 'pk ' : ok ? '' : 'yok '}`); };
const sirala = (x, y) => (sort === 'u' ? y.u - x.u : sort === 's' ? score(y) - score(x) : rar(y) - rar(x) || score(y) - score(x));
const ayrinti = (bas, orta, alt = '') => `${bas}<div class="orta" data-sc="det">${orta}</div>${alt ? `<footer class="alt">${alt}</footer>` : ''}`;
function bagV() {
  const eqd = Object.values(S.eq), it = itemOf(sel), ky = SD.keys().find((c) => 'k' + c.i === sel), m = D.MATS[sel], a = stats(), dolu = bagCount() >= BAG;
  const one = (k) => { const i = itemOf(S.eq[k]), t = D.SLOTS[k]; return i ? cell(i, 1).replace('<button', `<button data-slt="${k}"`) : `<button class="cell none${sf === k ? ' sel' : ''}" data-slt="${k}" aria-label="${t} boş">${ic(SLOTIC[k])}</button>`; };
  const L = S.inv.filter((i) => !eqd.includes(i.u) && (sf ? D.ITEMS[i.id].slot === sf : cat === 'all' || catOf(D.ITEMS[i.id].slot) === cat)).sort(sirala);
  const M = !sf && !top && (cat === 'all' || cat === 'mat'), MT = M ? mats() : [], KY = M ? SD.keys() : [], n = L.length + MT.length + KY.length, up = L.filter(better).length;
  const nav = sf ? `<button class="on" data-cat="all">${ic(SLOTIC[sf])}<span>Yalnız ${slot(sf)} ✕</span></button>` : tabs(Object.entries(CATS).filter(([k]) => !top || k !== 'mat').map(([k, [t, i]]) => [k, t, i]), cat, 'cat');
  const bar = top ? '<button class="go" data-do="unsel">Bitti</button>' : `${up ? `<button class="${dolu ? '' : 'go'}" data-do="best">En iyileri kuşan</button>` : ''}<button data-do="sort">Sıra: ${SORT[sort]}</button><button class="${dolu ? 'go' : ''}" data-do="${dolu ? 'yer' : 'bulk'}">${dolu ? 'Yer aç' : 'Toplu seç'}</button>`;
  return `${hero(`<div class="sl">${SIDE[0].map(one).join('')}</div>`, `<div class="sl">${SIDE[1].map(one).join('')}</div>`, `<div class="tri">${[['Güç', power()], ['Saldırı', a.atk], ['Savunma', a.def], ['Can', a.hp]].map(([k, v]) => `<span>${k}<b>${nf(v)}</b></span>`).join('')}</div>`)}
    <section class="bag"><nav class="sub cat">${nav}</nav>
      <div class="pane" data-sc="bag">${dolu && !top ? '<p class="dolu">Çantan dolu. "Yer aç" işine yaramayanları seçer, kararı sen verirsin.</p>' : ''}<div class="cells">${L.map((i) => (top ? secHucre(i) : cell(i))).join('')}${MT.map(([k, c]) => `<button class="cell${sel === k ? ' sel' : ''}" style="--c:#4b5e70" data-it="${k}" aria-label="${D.MATS[k].name}">${img(k)}<i>${nf(c)}</i></button>`).join('')}${KY.map((c) => `<button class="cell${sel === 'k' + c.i ? ' sel' : ''}" style="--c:${SD.KIND[c.t][6]}" data-it="k${c.i}" aria-label="${SD.keyName(c)}">${img('anahtar' + c.t)}</button>`).join('')}${'<span class="cell none"></span>'.repeat(Math.max(0, 15 - n))}</div></div>
      <div class="bar2"><span class="yer${dolu ? ' dn' : ''}" style="--p:${Math.min(1, bagCount() / BAG)}"><b>${bagCount()}</b>/${BAG}</span>${bar}</div></section>
    <section class="det${it || m || ky || top ? ' on' : ''}"><button class="x" data-do="unsel" aria-label="Kapat">✕</button>${top ? CT.gorunum(ask, tabs) : ky ? ayrinti(`<div class="it" style="--c:${SD.KIND[ky.t][6]}"><span class="cell">${img('anahtar' + ky.t)}</span><h3>${SD.keyName(ky)}</h3><p>${SD.where(ky)}</p></div>`, `<p class="lore">${SD.nameOf(ky)} taşıyordu. Yalnız ${SD.where(ky)} bölgesindeki ${SD.KIND[ky.t][0].toLocaleLowerCase('tr')} bununla açılır. Yeri haritada işaretli.</p>`) : m ? malzemeV(m) : itemV(it)}</section>`;
}
const malzemeV = (m) => ayrinti(`<div class="it" style="--c:#dfe7ee"><span class="cell">${img(sel)}</span><h3>${m.name}</h3><p>${m.tas ? 'Ruh taşı' : 'Malzeme'}, ${nf(cnt(sel))} adet</p></div>`, `<p class="lore">${m.text}</p>${m.mlz || m.tas ? TZ.kaynak(sel)[0] : ''}${sel === 'hzn' ? S.hz.map((q, i) => `<canvas class="hzm" data-i="${i}" width="480" height="320" aria-label="${zoneAt(q.x, q.z).name}"></canvas><div class="acts"><button class="go" data-ev="${q.x},${q.z}" data-n="Gömü">İzini sür</button></div>`).join('') : ''}`, m.mlz || m.tas ? TZ.kaynak(sel)[1] : '');
// Eşya: üstte kimliği, ortada karşılaştırma, altta bütün işlemler
function itemV(it) {
  if (!it) return '<p class="mute">Ayrıntı ve karşılaştırma için bir eşya seç. Yeşil üçgen, taktığından daha iyi olanı gösterir.</p>';
  const d = D.ITEMS[it.id], on = S.eq[d.slot] === it.u, cur = itemOf(S.eq[d.slot]), low = itemLvl(it) > S.lvl, sv = nf(sellV(it)), pv = CT.parcaYazi(E.scrapV(it));
  const tag = on ? '<span class="tag">Takılı</span>' : low ? `<span class="tag bad">${itemLvl(it)}. seviye gerekir</span>` : better(it) ? '<span class="tag good">▲ Önerilen</span>' : cur ? '<span class="tag">Taktığın daha iyi</span>' : '';
  const say = it.a?.length || 0, bas = `<div class="it" style="--c:${col(it)}"><span class="cell r${rar(it)}" style="--c:${col(it)}">${img(it.id)}</span><h3>${itemName(it)}${it.up ? ` +${it.up}` : ''}</h3><p>${it.h?.ad ? `${d.name}, ` : ""}${D.RARITY[rar(it)].name} ${slot(d.slot)}, seviye ${itemLvl(it)} ${tag}</p></div><nav class="seg dts">${tabs([['oz', 'Özellikler'], ['ef', `Efsun ${say}/${E.enSatir(it)}`], ['yv', `Yuva ${(it.s || []).filter(Boolean).length}/${it.s?.length || 0}`], ['bi', d.slot === 'weapon' ? 'Hikâye' : D.SETOF[it.id] ? 'Takım' : 'Bilgi'], ...(dener(it) ? [['de', 'Önizle']] : [])], dt === 'de' && !dener(it) ? 'oz' : dt, 'dt')}</nav>`;
  const orta = dt === 'yv' ? TZ.yuvaV(it) : dt === 'ef' ? `${fxs(it) || `<p class="mute">Bu eşyada efsun yok. ${D.ustaAdi('efsuncu')} ekleyebilir.</p>`}` : dt === 'bi' ? `${d.slot === 'weapon' ? TR.gorunum(it) : ''}${takimV(it.id)}${silahX(it)}<p class="lore">${d.text}</p>${d.only ? `<p class="src rare">${D.ENEMIES[d.only] ? `Yalnız ${D.ENEMIES[d.only].name} düşürür.` : `Yalnız ${D.ustaAdi('borin')} döver, yaratık malzemesinden.`}</p>` : from(it.id)}` : `<ul class="st iki">${statRows(it, on ? it : cur)}</ul>${!on && cur ? `<p class="mute kucuk">Oklar, takılı ${itemName(cur)}${cur.up ? ` +${cur.up}` : ''} ile farkı gösterir.</p>` : ''}`;
  // Yuva sekmesi taşlara yer açar, eşya işlemleri öteki sekmelerde durur
  if (dt === 'yv' && !ask) return ayrinti(bas, orta);
  // Önizleme: eşya üstündeymiş gibi, sürükleyince döner
  if (dt === 'de' && !ask && dener(it)) return ayrinti(bas, `<div class="deneme"><canvas id="dene" data-u="${it.u}" width="420" height="400" aria-label="${itemName(it)} üstünde, sürükleyerek döndür"></canvas></div>`);
  // Steele hikâyesi olan silahı almadan önce onu dinler
  if (ask && TR.degerli(it)) return ayrinti(bas, `<div class="stq"><b>${ask === 'sell' ? D.ustaAdi('silahci') : D.ustaAdi('borin')}</b><p>${ask === 'sell' ? 'Dur, önce hikâyesini anlat. Kabzası böyle aşınmış silahı alelade demir gibi almam.' : 'Bunu eritirsem gördüğü her şey ocakta kalır. Emin misin?'}</p></div>${TR.hikaye(it).map((q) => `<p class="lore">${q}</p>`).join('')}`, `<p class="ozet"><b>${ask === 'sell' ? `${sv} altın, hikâyesine de ${nf(TR.bedel(it))} altın.` : `${pv} kazanırsın, hikâyesi silinir.`}</b></p><div class="dug iki"><button data-do="no">Vazgeç</button><button class="go bad" data-do="yes">${ask === 'sell' ? 'Anlat ve sat' : 'Yine de parçala'}</button></div>`);
  if (ask) return ayrinti(bas, orta, `<p class="ozet"><b>${ask === 'sell' ? `${sv} altına satılsın mı?` : `Parçalansın mı? ${pv} kazanırsın.`}</b></p><div class="dug iki"><button data-do="no">Vazgeç</button><button class="go bad" data-do="yes">${ask === 'sell' ? 'Evet, sat' : 'Evet, parçala'}</button></div>`);
  const kapali = on || it.lock || it.dv, ned = on ? 'takılı' : it.lock ? 'kilitli' : it.dv ? 'örste' : '';
  return ayrinti(bas, orta, `<div class="dug iki"><button class="go" data-do="eq" ${on || low ? 'disabled' : ''}><b>${on ? 'Takılı' : 'Kuşan'}</b></button><button data-do="orse" ${it.up >= D.UP_MAX ? 'disabled' : ''}><b>Güçlendir</b><small>${it.up >= D.UP_MAX ? 'en yüksek' : `${D.ustaAdi('borin').split(' ').pop()}, +${it.up + 1}`}</small></button></div><div class="dug dort"><button data-do="efsuna"><b>Efsunla</b><small>${D.ustaAdi('efsuncu').split(' ').pop()}</small></button><button data-do="lock"><b>${it.lock ? 'Kilidi aç' : 'Kilitle'}</b><small>${it.lock ? 'korunuyor' : 'koru'}</small></button><button data-do="sell" ${kapali ? 'disabled' : ''}><b>Sat</b><small>${ned || `${sv} altın`}</small></button><button data-do="scrap" ${kapali ? 'disabled' : ''}><b>Parçala</b><small>${ned || pv}</small></button></div>`);
}
// Ustaya git: yanındaysan tezgâhı açılır, değilsen savaşçı yürür ve tezgâh seçili eşyayla açılır
function ustaya(id, t, it) { const n = D.NPCS.find((q) => D.rol(q[0]) === id), u = it?.u; if (!n) return 0; if (Math.hypot(G.P.x - n[2], G.P.z - n[3]) < 9) { const o = orst; open(t); orst = o; sel = u; draw(true); return 1; } gel = { t, u, s: S.time, o: orst }; close(); autoGo([n[2], n[3]]); UI.toast(`${n[1]} seni bekliyor`); return 1; }

// ---------- Demirci ----------
function smithV() {
  const nav = `<nav class="sub">${tabs([['guc', 'Güçlendir', 'up', S.ock.o.some((j) => !OC.kalan(j))], ['ocak', 'Ocak', 'fire', S.ock.f.some((j) => OC.piskin(j) >= j.n)], ['zan', 'Zanaat', 'hammer', TZ.hazirTarif()], ['dmn', 'Ash', 'paw']], orst, 'or')}</nav>`; if (orst !== 'guc') return nav + (orst === 'ocak' ? TZ.ocakV() : orst === 'zan' ? TZ.zanaatV() : TZ.dumanV(1));
  const eqd = Object.values(S.eq), it = itemOf(sel), L = [...S.inv].sort((a, b) => eqd.includes(b.u) - eqd.includes(a.u) || rar(b) - rar(a) || score(b) - score(a));
  return `${nav}${TZ.gucV(it)}<section class="pane" data-sc="bag">${TZ.orsV()}<div class="cells">${L.map((i) => cell(i, eqd.includes(i.u))).join('')}</div></section>`;
}

// ---------- Dükkân ----------
let bz = '', ks = -1; // bakılan bölge, kasada seçilen
let vsec = -1; // vitrinde bakılan parça
function vitrinDet(q) {
  const it = q.it, cur = itemOf(S.eq[D.ITEMS[it.id].slot]), mv = ZN.sayi('muhur'), low = itemLvl(it) > S.lvl, ok = !q.al && !low && S.gold >= q.gold && mv >= q.muhur;
  return `<section class="det tz">${head(it)}<div class="orta" data-sc="vdet"><ul class="st iki">${statRows(it, cur)}</ul>${fxs(it)}${silahX(it)}<p class="lore">${D.ITEMS[it.id].text}</p></div><footer class="alt"><div class="dov"><p class="cost"><span class="${S.gold < q.gold ? 'dn' : ''}">${ic('gold', COL.gold)}${nf(q.gold)}</span>${q.muhur ? `<span class="${mv < q.muhur ? 'dn' : ''}">${mv}/${q.muhur} Efendi Mührü</span>` : ''}</p></div><div class="dug iki"><button data-vy="${q.i}" ${q.al ? 'disabled' : ''}>${q.ay ? 'Ayırmayı bırak' : 'Benim için ayır'}</button><button class="go" data-va="${q.i}" ${ok ? '' : 'disabled'}>${q.al ? 'Satıldı' : 'Satın al'}</button></div></footer></section>`;
}
function vitrinV() {
  const L = E.vitrin(shop); if (!L.length) return ''; const n = E.vitrinGun();
  return `<h3>Vitrin <small>${n} gün sonra değişir</small></h3><div class="vit">${L.map((q) => `<button data-vt="${q.i}" class="${vsec === q.i ? 'sel' : ''}${q.al ? ' uzak' : ''}" style="--c:${col(q.it)}"><span class="cell r${rar(q.it)}" style="--c:${col(q.it)}">${img(q.it.id)}</span><span><b style="color:${col(q.it)}">${itemName(q.it)}</b><small>${q.al ? 'Satıldı' : `${ic('gold', COL.gold)}${nf(q.gold)}${q.muhur ? `, ${q.muhur} mühür` : ''}${q.ay ? ', sana ayrıldı' : ''}`}</small></span></button>`).join('')}</div><h3>Tezgâh</h3>`;
}
function shopV() {
  const L = E.goods(shop), it = L.find((i) => i.u === sel) || L.find((i) => better(i)) || L[0], d = D.ITEMS[it.id], c = E.price(it), low = itemLvl(it) > S.lvl, cur = itemOf(S.eq[d.slot]); sel = it.u; let h;
  if (top) return `<section class="det tek"><button class="x" data-do="unsel" aria-label="Kapat">✕</button>${CT.gorunum(ask, tabs)}</section><section class="pane" data-sc="bag"><p class="mute">Çantandaki eşyalar. Satmak istediklerine dokun.</p><div class="cells">${S.inv.filter((i) => !Object.values(S.eq).includes(i.u)).sort(sirala).map(secHucre).join('')}</div></section>`;
  h = `${head(it)}<div class="tags">${low ? `<span class="tag bad">${itemLvl(it)}. seviye gerekir</span>` : better(it) ? '<span class="tag good">▲ Taktığından iyi</span>' : cur ? '<span class="tag">Taktığın daha iyi</span>' : ''}</div><div class="acts"><button class="go" data-do="buy" ${S.gold < c ? 'disabled' : ''}>Al: ${nf(c)} altın</button><button data-do="bulk">Eşya sat</button></div><ul class="st">${statRows(it, cur)}</ul>${silahX(it)}<p class="lore">${d.text}</p>`;
  const vq = vsec >= 0 && E.vitrin(shop).find((q) => q.i === vsec);
  return `${vq ? vitrinDet(vq) : `<section class="det" data-sc="det">${h}</section>`}<section class="pane" data-sc="bag">${vitrinV()}<p class="mute">${shop === 'silah' ? 'Sade ama sağlam işçilik. Süslüsü vitrinde, bedeli de ona göre.' : 'Üstüne uyan bir şey mutlaka vardır. Nadir parçaları vitrinde saklarım.'}</p><div class="cells wide">${L.map((i) => `<div class="good">${cell(i)}<span>${D.ITEMS[i.id].name}<b class="${S.gold < E.price(i) ? 'dn' : ''}">${ic('gold', COL.gold)}${nf(E.price(i))}</b></span></div>`).join('')}</div><p class="mute">Tezgâh her beş seviyede bir yenilenir. Şimdi seviye ${E.tier()} malları var.${E.dost(shop) ? ' Limanda yanında durduğun için sana dörtte bir indirim yapılıyor.' : ''}</p></section>`;
}
// ---------- Efsuncu ----------
function elV(it, pr) {
  if (D.ITEMS[it.id].slot !== 'weapon') return ''; const e = silahEl(it), c = E.elCost(it);
  return `<h4>SİLAHIN ELEMENTİ</h4><div class="els">${Object.entries(EL).map(([k, v]) => `<button data-el="${k}" style="--e:${v.c}" class="${e === k ? 'on' : ''}" ${e === k || !E.can(c) ? 'disabled' : ''} aria-label="${v.ad} işle, ${pr(c)}">${ic(v.ic)}<b>${v.ad}</b><small>${e === k ? 'İşli' : pr(c)}</small></button>`).join('')}</div><p class="mute">${e ? EL[e].yazi : 'Silaha bir element işle, düşman ıslanır, donar ya da tutuşursa tepkimeler doğar.'} İstediğin zaman başka elementle değiştirebilirsin.</p>`;
}
function enchantV() {
  const eqd = Object.values(S.eq), it = itemOf(sel), L = [...S.inv].sort((a, b) => eqd.includes(b.u) - eqd.includes(a.u) || rar(b) - rar(a) || score(b) - score(a)), rc = E.runeCost(); let h;
  if (!it) h = `<h3>Taşlar hazır</h3><p>Bir eşya seç. Efsun, eşyaya fazladan özellik ekler ya da var olanları değiştirir.</p><p class="mute">Satırlar rastgele gelir, arada olumsuz bir satır da çıkabilir; o zaman yanındaki bir satır güçlenir. Eşyan hiçbir zaman kırılmaz.</p>`;
  else {
    const A = it.a || [], n = A.length, mx = E.enSatir(it), isi = E.isi(it), a = E.addCost(it), m = E.mixCost(it, lock.size), w = E.wipeCost(it), pr = (c) => `${c.rune ? `${c.rune} taş, ` : ''}${c.dust ? `${c.dust} toz, ` : ''}${nf(c.gold)} altın`, on = [...lock][0];
    h = `${head(it)}${msg}<div class="ef"><button class="go" data-do="eadd" ${n < mx && !isi && E.can(a) ? '' : 'disabled'}><b>${n >= mx ? 'Bütün satırlar dolu' : isi ? `Soğuyor: <span class="say" data-son="${Date.now() + isi * 1000}">${OC.sureYazi(isi)}</span>` : `Efsun ekle, şans %${Math.round(E.addSans(it) * 100)}`}</b><small>${n >= mx ? `${D.RARITY[rar(it)].name} eşya en çok ${mx} satır taşır` : pr(a)}</small></button><button data-do="emix" ${n && lock.size < n && E.can(m) ? '' : 'disabled'}><b>Efsunları değiştir</b><small>${pr(m)}${on != null ? `, ${lock.size} satır kilitli` : ''}</small></button></div><ul class="fx big">${A.map((l, i) => `<li class="${l[1] < 0 ? 'neg' : ''}${lock.has(i) ? ' lk' : ''}"><button data-lk="${i}" aria-label="Satırı kilitle">${ic('lock')}</button>${fxv(l)}<button data-wp="${i}" ${E.can(w) ? '' : 'disabled'} aria-label="Satırı sil, ${pr(w)}">✕</button></li>`).join('') || '<li class="none">Bu eşyada henüz efsun yok.</li>'}</ul><p class="mute">Kilit: değiştirirken satır korunur, her kilit iki taş fazla ister. Tutmayan her deneme bir sonrakinin şansını artırır. Çarpı: satırı ${nf(w.gold)} altına siler.</p>${elV(it, pr)}`;
  }
  return `<section class="det" data-sc="det">${h}</section><section class="pane" data-sc="bag"><div class="rune">${img('rune')}<span><b>${nf(S.rune)} Efsun Taşı</b><small>${E.runeKaldi() ? `Bugün buradan ${E.runeKaldi()} tane daha alabilirsin.` : 'Bugünlük taşım bitti, yarın yine gel. Yaratıklardan da düşer.'}</small></span><button data-do="rune" ${S.gold < rc || !E.runeKaldi() ? 'disabled' : ''}>1 taş al: ${nf(rc)} altın</button></div><div class="cells">${L.map((i) => cell(i, eqd.includes(i.u))).join('')}</div></section>`;
}

// ---------- Ateş başı ----------
function atesV() {
  const y = AS.on();
  return `<section class="pane" data-sc="det"><h3>Sepetindeki balıklar</h3>${Object.entries(BL.FISH).map(([id, q]) => { const n = AS.basket(id), m = AS.MEAL[id]; return row({ i: 'fish', n: `<span style="color:${D.RARITY[q[1]].color}">${m[0]}</span>`, t: `${q[0]}, ${n} tane. ${AS.text(id)}, ${m[1] / 60} dakika`, p: 0, c: n ? '' : 'done', go: n ? `<button class="go" data-ye="${id}">Pişir</button>` : '' }); }).join('')}</section>
    <section class="det" data-sc="bag"><h3>${y ? AS.MEAL[y.k][0] : 'Karnın aç'}</h3>${y ? `<p class="mute">${AS.text(y.k)}. ${Math.ceil(y.t / 60)} dakika kaldı.</p><p class="lore">${AS.MEAL[y.k][3]}</p>` : '<p class="mute">Bir balık pişir, bir süre daha güçlü dövüş.</p>'}<p class="mute">Yemek canını da hemen %40 doldurur. Aynı anda tek yemek etkilidir, yenisi eskisinin yerini alır. Balıkları su kenarında olta atarak tutarsın.</p><h3 style="margin-top:16px">Dinlen</h3><p class="mute">${AS.restOff() || (AS.night() ? 'Şafağa kadar uyu. Canın dolar.' : 'Hava kararana kadar uyu. Canın dolar, gece avı başlar.')}</p><div class="acts"><button data-do="rest" ${AS.restOff() ? 'disabled' : ''}>${AS.night() ? 'Sabaha kadar dinlen' : 'Geceye kadar dinlen'}</button></div></section>`;
}

// ---------- Şifacı ----------
function iksirV() {
  const n = HI.count(), t = HI.left(), one = HI.price(), five = HI.price(5), B = (k, c) => `<button class="go" data-hi="${k}" ${S.gold < c || n + k > HI.MAX ? 'disabled' : ''}>${nf(c)} altın</button>`;
  return `<section class="pane" data-sc="det"><h3>İksirler</h3>${row({ i: 'potion', n: 'Can iksiri', t: `Kesen dolu: ${S.potions} tane. Yanıma her uğradığında parasız doldururum`, c: '', e: 'Hediye' })}${row({ i: 'haste', n: 'Hız iksiri', t: `Üç dakika boyunca %35 daha hızlı yürürsün`, go: B(1, one) })}${row({ i: 'haste', n: 'Beşli hız iksiri', t: 'Topluca alana daha ucuz', go: B(5, five) })}</section>
    <section class="det" data-sc="bag"><h3>Kesende ${n} hız iksiri var</h3><p class="mute">${t > 0 ? `Etkisi sürüyor, ${Math.ceil(t / 60)} dakika kaldı. ` : ''}En çok ${HI.MAX} tane taşırsın. Üst üste içersen süresi uzar. At sırtındayken süresi işlemez.</p><p class="lore">${D.IDLE.mira[S.kills % D.IDLE.mira.length]}</p><div class="acts"><button class="go" data-do="hiz" ${n ? '' : 'disabled'}>Birini şimdi iç</button></div></section>`;
}

// ---------- Yolcu hediyesi ----------
// Beceri kitabıyla ilerleyen ustalık: basamak, ilerleme, bedel ve okuma düğmesi
function kitapV(k) {
  const d = KP.durum(k), e = KP.engel(k), w = KP.kalan(k), p = (r) => Math.round(KP.pay(r) * 100); if (d.bitti) return `<div class="ktp"><b>${KP.adi(d.r)}</b><span>Hasarı +%${p(d.r)}, bekleme süresi %15 kısa</span></div>`;
  if (S.lvl < KITAP_LV) return `<div class="ktp"><b>Ustalık</b><span>${KITAP_LV}. seviyede beceri kitaplarıyla ilerler</span></div>`;
  return `<div class="ktp"><b>${KP.adi(d.r)}</b><span>${d.r ? `Hasarı +%${p(d.r)}. ` : ''}${KP.adi(d.r + 1)}: +%${p(d.r + 1)}, okuma ${d.n}/${d.gerek}</span><div class="prog" style="--p:${d.n / d.gerek}"></div><span class="cost">${ic('book', '#c9a4ff')}${ZN.sayi('kitap')}/${d.kitap}${d.muhur ? ` · Mühür ${ZN.sayi('muhur')}/${d.muhur}` : ''} · ${nf(d.gold)} altın · şans %${Math.round(d.sans * 100)}</span><button class="go" data-ktp="${k}" ${e ? 'disabled' : ''}>${w ? `<span class="say" data-son="${Date.now() + w * 1000}">${OC.sureYazi(w)}</span>` : 'Oku'}</button></div>`;
}
function runeV(k) {
  const [l, o] = SF.runeler()[k], v = YT.yol(k); if (S.lvl < l) return `<small class="yk">${l}. seviyede bu yetenek yollara ayrılır.</small>`;
  return `<div class="yr">${Object.entries(o).map(([q, [n, t]]) => `<button data-yr="${k}.${q}" class="${v === q ? 'on' : ''}" aria-pressed="${v === q}"><b>${n}${YT.kat(k, q) > 1 ? ` <em>${'◆'.repeat(YT.kat(k, q))}</em>` : ''}</b><span>${t}</span></button>`).join('')}</div>${v ? `<div class="ybas">${[2, 3].map((n) => { const a = YT.kat(k) >= n, s = YT.siradaki(k, v), b = s?.n === n; return `<div class="${a ? 'on' : ''}"><i></i><span>${o[v][n]}</span>${a ? '<em>Açık</em>' : b && S.lvl >= s.l ? `<button class="go" data-dal="${k}.${v}" ${s.ok ? '' : 'disabled'}>${s.p} puan</button>` : `<em>${b || n === 2 ? KAPI[n - 1][0] + ". seviye" : S.lvl >= KAPI[n - 1][0] ? "Önce ikinci basamak" : KAPI[n - 1][0] + ". seviye"}</em>`}</div>`; }).join('')}</div>` : '<small class="yk">Bir yol seç. Seçimini istediğin zaman bedelsiz değiştirirsin.</small>'}`;
}
function hediyeV() {
  const n = HD.at(), r = HD.ready(), d = r ? n : (n + 6) % 7;
  return `<section class="pane"><p class="lore">Mira her sabah köyden ayrılanlar için küçük bir bohça hazırlar.</p><div class="hed">${HD.DAYS.map(([i, t], k) => `<div class="${k < d || (!r && k === d) ? 'ok' : k === d ? 'on' : ''}"><small>${k + 1}. gün</small>${ic(i, COL[i] || '#ffd98a')}<b>${t()}</b></div>`).join('')}</div><div class="acts">${r ? '<button class="go" data-do="hediye">Hediyeyi al</button>' : '<p class="mute">Bugünkü hediyeni aldın. Yarın yenisi hazır olur.</p>'}</div></section>`;
}
// ---------- Ahır ----------
function ahirV() {
  const a = S.at, l = BN.bond(), nx = BN.BOND[l], pr = nx ? (a.m - BN.BOND[l - 1][0]) / (nx[0] - BN.BOND[l - 1][0]) : 1, km = (m) => `${nf(+(m / 1000).toFixed(1))} km`;
  return `<section class="hero"><canvas id="doll" data-horse width="560" height="480" aria-label="Atın, sürükleyerek döndür"></canvas><div><h3>Zephyr</h3><p class="mute">Bağ ${l}, ${BN.BOND[l - 1][1]}. Hız +%${Math.round((BN.speed() - 1) * 100)}</p><div class="prog" style="--p:${pr}"></div><p class="mute">${nx ? `Sonraki bağ: ${km(a.m)} / ${km(nx[0])} yol` : `Birlikte ${km(a.m)} yol gittiniz`}</p></div></section>
    <section class="pane" data-sc="ahir"><h3>Bağ</h3><ul class="bond">${BN.BOND.map(([, n, t], i) => `<li class="${i < l ? 'on' : ''}"><b>${i + 1}. ${n}</b><span>${t}</span></li>`).join('')}</ul><p class="mute">Birlikte yol gittikçe ve yarış bitirdikçe güçlenir. Her bağ hızı da artırır.</p>
    <h3>Don</h3><div class="coats">${BN.COATS.map(([n, , g, b], i) => { const h = (a.k || [0]).includes(i); return `<button data-coat="${i}" class="${(a.c || 0) === i ? 'on' : ''}" ${!h && (S.gold < g || l < b) ? 'disabled' : ''}><b>${n}</b><small>${(a.c || 0) === i ? 'Kullanılıyor' : h ? 'Seç' : l < b ? `Bağ ${b} gerekir` : `${nf(g)} altın`}</small></button>`; }).join('')}</div>
    <h3>Zephyr Parkuru</h3><p>Köyün çevresinde on beş kapı, ${BN.RACE.time} saniye. ${a.best ? `Rekorun <b>${nf(a.best)} sn</b>.` : ''} Rekor kırınca ödül dört kat olur.</p><div class="acts"><button class="go" data-do="yaris">Parkuru aç</button></div></section>`;
}

// ---------- Karakter ----------
function charV() {
  const a = stats(), T = [['Güç', nf(power())], ['Can', nf(a.hp)], ['Saldırı', nf(a.atk)], ['Savunma', nf(a.def)], ['Kritik şansı', '%' + Math.round(a.crit)], ['Enerji yenilenmesi', nf(+a.en.toFixed(1)) + '/sn'], ['Hareket hızı', '%' + Math.round(100 + a.spd)], ['Can çalma', '%' + nf(+a.ls.toFixed(1))], ['Bekleme süresi', a.cdr ? '-%' + Math.round(a.cdr) : 'normal'], ['Altın kazancı', '+%' + Math.round(a.gf)], ['Kritik hasarı', '%' + Math.round((S.tree.off >= 6 ? 195 : 160) + a.cd)], ['Seçkinlere hasar', '+%' + Math.round(a.el)], ['Hasar azaltma', '%' + nf(+a.dr.toFixed(1))], ['Can yenilenmesi', nf(+a.rg.toFixed(1)) + '/sn'], ['Deneyim kazancı', '+%' + Math.round(a.xp)], ['Yenilen yaratık', nf(S.kills)], ['Oyun süresi', `${Math.floor(S.time / 3600)} sa ${Math.floor(S.time / 60) % 60} dk`]];
  const V = {
    haz: () => `${AE.hazirV(S.lvl, true)}<p class="mute">Hazırlık, seviyendeki bosslara göre ölçülür. Eksik kaldıkça yaratıklar sana daha sert vurur, tamamlanınca fazladan hasar almazsın.</p>`,
    stat: () => `<div class="tiles">${T.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`,
    tree: () => `<div class="agac">${Object.entries(D.TREE).map(([k, t]) => `<div class="tr"><div><b>${t.name}</b><span class="mute">${t.step}</span><div class="pips" aria-label="${S.tree[k]}/10">${Array.from({ length: 10 }, (_, i) => `<i class="${i < S.tree[k] ? 'on' : ''}${[2, 5, 9].includes(i) ? ' k' : ''}"></i>`).join('')}</div></div><button class="go" data-pt="${k}" ${S.pts < 1 || S.tree[k] >= 10 ? 'disabled' : ''} aria-label="${t.name} puanı ver">+</button><ul>${t.perks.map(([n, x]) => `<li class="${S.tree[k] >= n ? 'on' : ''}">${n} puan: ${x}</li>`).join('')}</ul></div>`).join('')}</div><div class="acts"><button data-do="reset">Puanları sıfırla (${nf(sifirla())} altın)</button></div>${US.ekran()}`,
    skill: () => `<nav class="ysk">${Object.entries(SF.yetenekler()).map(([k, s]) => `<button data-ysk="${k}" class="${ysk === k ? 'on' : ''}"><i>${ic(S.lvl < s.lvl ? 'lock' : SF.simge(k))}</i><b>${s.name}</b></button>`).join('')}</nav>` + Object.entries(SF.yetenekler()).filter(([k]) => k === ysk).map(([k, s]) => `<div class="sk${S.lvl < s.lvl ? ' off' : ''}"><i>${ic(SF.simge(k))}</i><div><b>${s.name}</b> <small>${S.lvl < s.lvl ? `${s.lvl}. seviyede açılır` : s.cost ? `${YT.bedel(k, s)[0] ? YT.bedel(k, s)[0] + ' enerji' : 'Enerjisiz'}, ${nf(Math.round(YT.bedel(k, s)[1] * 10) / 10)} sn` : 'Vurdukça dolar'}</small><p>${s.text}</p></div>${S.lvl < s.lvl ? '' : `<div class="yol">${kitapV(k)}${runeV(k)}</div>`}</div>`).join('') + (S.lvl >= 20 ? `<div class="acts"><span class="mute">${S.pts} yetenek puanın var. Üst basamaklar puanla açılır.</span>${YT.harcanan() ? `<button data-do="dalgeri">Dal puanlarını geri al (${nf(sifirla())} altın)</button>` : ''}</div>` : ''),
    dmn: () => TZ.dumanV(), kart: () => KR.ekran(),
    kanat: () => `${DL.gorunum()}<h3>Karakter</h3><div class="yuzler">${Object.entries(LOOKS).sort((x, y) => (y[1][2] === (S.sinif || 'savasci')) - (x[1][2] === (S.sinif || 'savasci'))).map(([k, [n]]) => `<button data-look="${k}" class="${(S.look || 'savasci') === k ? 'on' : ''}"><img src="insan/yuz/${k}.webp" alt="" width="96" height="96" loading="lazy"><span>${n}</span></button>`).join('')}</div><h3>Kumaş rengi</h3><div class="renk">${RENK.map(([n, c], i) => `<button data-renk="${i}" aria-label="${n}" class="${(S.renk || 0) === i ? 'on' : ''}" style="--c:${c}"></button>`).join('')}</div>${S.yb?.p ? `<h3>Pelerin</h3><div class="acts"><button data-do="ybgiy" class="${S.yb.p === 2 ? 'go' : ''}">Kış Pelerini${S.yb.p === 2 ? ': takılı' : ''}</button></div>` : ''}<h3>Kanatlar</h3><p class="mute">Kanatlar büyük işlerin ödülüdür. Güç vermez, yalnızca görünür.</p>${Object.entries(KN.KIND).map(([k, d]) => { const n = Math.min(d[2](), d[3]), o = KN.got(k); return `<div class="kn${o ? '' : ' off'}" style="--a:${d[5]};--b:${d[6]};--c:${d[7]}"><i></i><div><b>${d[0]}</b><small>${o ? 'Kazanıldı' : `${d[1]} (${n}/${d[3]})`}</small></div>${o ? `<button data-kn="${k}" class="${S.kn === k ? 'on' : 'go'}">${S.kn === k ? 'Çıkar' : 'Tak'}</button>` : ''}</div>`; }).join('')}`,
  };
  if (ct === 'dmn' && !YD.own()) ct = 'stat';
  return `${hero('', '', ct === 'dmn' ? `<div><h3>Ash, seviye ${YD.sev()}</h3><p class="mute">${S.dmn.t ? KUSAM.t[S.dmn.t - 1][0] : 'Tasması yok'}, ${S.dmn.z ? KUSAM.z[S.dmn.z - 1][0].toLocaleLowerCase('tr') : 'zırhı yok'}</p></div>` : `<div><h3>${S.ad || 'Savaşçı'}, seviye ${S.lvl}<button class="adk" data-do="ad" aria-label="Adını değiştir">${ic('pen')}</button></h3><p class="mute">${[S.title, S.par ? `ustalık ${S.par}` : '', `deneyim %${Math.floor(S.xp / US.gerek() * 100)}`].filter(Boolean).join(', ')}</p><nav class="look"><button data-do="foto">Fotoğraf</button></nav></div>`)}
    <nav class="sub">${tabs([['stat', 'Nitelikler'], ['haz', 'Hazırlık'], ['tree', `Gelişim${S.pts + US.bos() ? ` (${S.pts + US.bos()})` : ''}`, '', S.pts + US.bos()], ['skill', 'Yetenekler', '', YT.waiting() || YT.alinir() || KP.okunur()], ['kart', 'Kartlar'], ...(YD.own() ? [['dmn', 'Ash']] : []), ['kanat', 'Görünüm']], ct, 'ct')}</nav><section class="pane" data-sc="c${ct}">${V[ct]()}</section>`;
}

// ---------- Görevler ----------
export const hunts = () => Object.keys(D.HUNTS).filter((k) => (G.S.hc[k] || 0) < D.HUNT.length && (G.S.kc[k] || 0) >= D.HUNT[G.S.hc[k] || 0]);
const ctrReady = () => QS.contracts().some((c) => !c.done && c.d >= c.n);
export const avlar = () => hunts().length + (AV.dokumHazir() && AV.dokumler().length ? 1 : 0);
export const claims = () => QS.achReady().length + (ctrReady() ? 1 : 0) + (IT.hazir() ? 1 : 0) + (IT.bekleyen() ? 1 : 0);
const row = (o) => `<${o.at ? 'button' : 'div'} class="q ${o.c || ''}" style="--p:${Math.min(1, o.p || 0)}" ${o.at || ''}>${ic(o.i)}<b>${o.n}</b><span>${o.t}</span>${o.go || `<em>${o.e ?? ''}</em>`}</${o.at ? 'button' : 'div'}>`;
// Dar yerde iki sütun duran küçük satır
const kutu = (o) => `<button class="bk${o.c}" style="--p:${Math.min(1, o.p || 0)}" ${o.at}><b>${o.n}</b><small>${o.t}</small><em>${o.e}</em><i></i></button>`;
const payV = (p, x = '') => `<h4>ÖDÜL</h4><div class="pay"><div>${ic('gold', COL.gold)}${nf(p.gold)}</div><div>${ic('medal', '#9fe0a0')}${nf(p.xp)} dny</div>${p.iron ? `<div>${ic('iron', COL.iron)}${p.iron}</div>` : ''}${p.dust ? `<div>${ic('dust', COL.dust)}${p.dust}</div>` : ''}${x}</div>`;
const payT = (p) => `${nf(p.xp)} deneyim, ${nf(p.gold)} altın${p.iron ? `, ${p.iron} demir` : ''}${p.dust ? `, ${p.dust} toz` : ''}`;
const npcN = (k) => D.NPCS.find((n) => n[0] === k)?.[1] || '';
const gems = () => `<div class="gems">${['#4fe08c', '#4a9bff', '#e9eef5', '#e5452f', '#ffb52e', '#b26bff', '#5fe0e6'].map((c, i) => `<svg viewBox="0 0 24 36" style="color:${c}" class="${i < S.shards ? '' : 'no'}"><path fill="currentColor" d="M12 0l9 12-9 24L3 12z"/><path fill="#fff" opacity=".45" d="M12 0l-3 12 3 24 1-24z"/></svg>`).join('')}</div>`;
// Nereye gidileceği ve nasıl yapılacağı her görevde açıkça yazar
function tarifV({ q, s }) {
  if (s.ok) return ''; const y = TF.nerede(q), L = TF.nasil(q);
  return `${y ? `<h4>NEREDE</h4><p class="trf">${y}.</p>` : ''}${L.length ? `<h4>NASIL</h4><ul class="trf">${L.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}`;
}
const gorevAlt = (a) => { const { q, main } = a, on = QS.tracked()?.q === q, t = target(); return `${on ? '<button class="go" data-do="walk">Göreve git</button>' : `<button class="go" data-git2="${q.id}">Göreve git</button>`}<div class="dug iki"><button data-gor="${q.id}">Haritada gör</button>${main ? `<button data-qt="yan">Yan görevler</button>` : `<button data-drop="${q.id}">Bırak</button>`}</div>${t ? '' : ''}`; };
const gorevOdul = (q) => (q.item ? `<div><span class="cell" style="--c:${D.RARITY[D.ITEMS[SF.esle(q.item)].r].color}">${img(SF.esle(q.item))}</span></div>` : q.gift ? `<div style="color:${D.RARITY[q.gift].color}">${ic('chestbox')}${D.RARITY[q.gift].name}</div>` : '');
const soz = (a) => { const { q, main } = a; return SF.KENDI.has(q.id) ? SF.dil(main ? q.txt : q.say.join(' ')) : main ? q.txt : [].concat(q.say).join(' '); };
// Görev kartı: hedef, yer ve yapılacaklar numaralı adımlarla. Göz tek bakışta sıradaki işi bulur
function gorevKart(a) {
  const { q, s, main } = a, y = s.ok ? '' : TF.nerede(q), L = s.ok ? ['Yanına gidince çıkan "Konuş" düğmesine bas.'] : TF.nasil(q), n = q.n > 1 && !s.ok;
  return `<div class="gk"><small>${main ? D.ACTS[q.act] : `${npcN(q.npc)}, önerilen seviye ${q.lv}`}</small><h3>${q.name}</h3><p class="hdf">${ic(s.ok ? 'speak' : 'hunt')}<span>${QS.goalText(a)}</span></p>${n ? `<div class="prog" style="--p:${s.n / q.n}"></div>` : ''}</div>
    <ol class="adm">${y ? `<li class="yer"><b>Nerede</b>${y}.</li>` : ''}${L.map((t) => `<li>${t}</li>`).join('')}</ol><p class="lore">${soz(a)}</p>`;
}
function questDet(a) {
  if (!a) return '<p class="mute">Ayrıntı için bir görev seç.</p>';
  return ayrinti(`<div class="tbas"><h3>${a.main ? 'Bitince alacakların' : a.q.name}</h3></div>`, `${a.main ? '' : gorevKart(a)}${payV(D.questPay(a.q), gorevOdul(a.q)).replace(a.main ? '<h4>ÖDÜL</h4>' : '~', '')}${a.main && a.q.boss ? AE.hazirV(a.q.lv || S.lvl) : ''}`, gorevAlt(a));
}
// Sıradaki ana görev seviye bekliyorsa: bu arada yapılacaklar tek dokunuşta
function beklerV(q) {
  const l = S.lvl, ilan = QS.contracts().slice(0, 3).filter((c) => !c.done).length, yan = D.NPCS.flatMap(([k, n]) => QS.offers(k).slice(0, 1).map(() => n)), rows = [['ilan', 'pen', 'Günün ilanları', ilan ? `${ilan} ilan bekliyor, en çok deneyimi onlar verir` : 'Bugünküler bitti, sürekli ilan açık'], ['yan', 'quest', 'Yan görevler', yan.length ? `Bekleyenler: ${yan.slice(0, 3).join(', ')}` : 'Şimdilik bekleyen yok'], ['av', 'paw', 'Yaratık defteri', 'Aynı türü avladıkça ödül ve hasar kazanırsın'], ['boss', 'skull', 'Boss avı', 'Yendiğin bosslar daha zor ve daha cömert geri döner']];
  return `<div class="gk"><small>${D.ACTS[q.act]}</small><h3>${q.name}</h3></div><p class="lore">Yol henüz senin için fazla sert. ${q.lv}. seviyeye gelince hikâye buradan sürecek.</p><div class="prog" style="--p:${Math.min(1, S.xp / D.xpNeed(l))}"></div><p class="mute">Seviye ${l}, hedef ${q.lv}</p><h4>BU ARADA</h4>${rows.map(([k, i, n, t]) => row({ i, n, t, at: `data-qt="${k}"`, c: 'blue' })).join('')}`;
}
const QV = {
  ana: () => {
    const m = QS.active().find((a) => a.main), kl = m ? null : QS.kilit(), act = (m?.q || kl)?.act ?? D.ACTS.length, iz = `<div class="bolm">${D.ACTS.map((n, i) => { const Q = D.QUESTS.filter((q) => q.act === i), d = Q.filter((q) => D.QUESTS.indexOf(q) < S.q).length; return `<button data-bl="${i}" class="${i < act ? 'ok' : i === act ? 'su' : 'kap'}${blm === i ? ' on' : ''}" style="--p:${d / Q.length}" aria-label="${n}, ${d}/${Q.length}"><i></i><span>${i + 1}</span></button>`; }).join('')}<p><b>Kristaller ${S.shards}/7</b>${gems()}</p></div>`;
    let sol, sag;
    if (blm != null) { const Q = D.QUESTS.filter((q) => q.act === blm), d = Q.filter((q) => D.QUESTS.indexOf(q) < S.q).length; sol = `<div class="gk"><small>${d}/${Q.length} görev tamamlandı</small><h3>${D.ACTS[blm]}</h3></div><ul class="ksm">${Q.map((q) => { const i = D.QUESTS.indexOf(q); return `<li class="${i < S.q ? 'ok' : i === S.q ? 'su' : ''}">${i <= S.q ? q.name : i === S.q + 1 ? 'Sıradaki görev' : 'Henüz açılmadı'}</li>`; }).join('')}</ul>`; }
    else sol = m ? gorevKart(m) : kl ? beklerV(kl) : '<div class="gk"><h3>Hikâye tamamlandı</h3></div><p>Yedi kristal yerinde. Boss avı, kelle ilanları, yarıklar ve Karanlık Asterra seni bekliyor.</p>';
    sag = blm != null ? ayrinti('<div class="tbas"><h3>Bölüm bilgisi</h3></div>', `<p>${blm < act ? 'Bu bölümü bitirdin.' : blm === act ? 'Şu an bu bölümdesin.' : 'Bu bölüm, öncekiler bitince açılır.'}</p>`, '<button class="go" data-bl="">Şimdiki göreve dön</button>') : m ? questDet(m) : ayrinti('<div class="tbas"><h3>Hikâyenin yolu</h3></div>', `<p>${kl ? `Sıradaki görev ${kl.lv}. seviyede açılır. Şimdi ${S.lvl}. seviyedesin.` : 'Bütün bölümler tamamlandı.'}</p>${kl ? AE.hazirV(kl.lv) : ''}`, '<button class="go" data-qt="ilan">Günün ilanlarına bak</button>');
    return [sol, sag, iz];
  },
  yan: () => { const L = QS.active().filter((a) => !a.main), a = L.find((x) => x.q.id === qs) || L[0], N = D.NPCS.flatMap(([k, n]) => QS.offers(k).slice(0, 1).map((q) => [n, q])); return [`${L.map((x) => row({ i: 'quest', n: x.q.name, t: QS.goalText(x), e: x.s.ok ? 'Bitti' : `${x.s.n}/${x.q.n}`, p: x.s.ok ? 1 : x.s.n / x.q.n, c: (x === a ? 'sel' : '') + (QS.tracked()?.q === x.q ? ' trk' : ''), at: `data-qs="${x.q.id}"` })).join('') || '<p class="mute">Yürüyen yan görevin yok. En çok üç yan görev taşıyabilirsin.</p>'}${N.length ? `<h3>Seni bekleyenler</h3>${N.map(([n, q]) => row({ i: 'speak', n, t: `${q.name}, önerilen seviye ${q.lv}`, c: 'blue nb', at: `data-npc="${q.npc}"` })).join('')}` : ''}<p class="mute">Biten yan görevler: ${S.sdn.length}/${D.SIDES.length}</p>`, questDet(a)]; },
  ilan: () => { const C = QS.contracts(), R = (c, i) => row({ i: i === 3 ? 'compass' : 'pen', n: c.name, t: `${c.goal}. ${payT(QS.contractPay(c))}`, e: c.done ? '✓' : `${c.d}/${c.n}`, p: c.d / c.n, c: c.done ? 'done' : '', go: !c.done && c.d >= c.n ? `<button class="go" data-ct2="${i}">Ödülü al</button>` : '' }); return [`${C.slice(0, 3).map(R).join('')}<h3>Sürekli ilan</h3>${R(C[3], 3)}`, `<h3>Günün ilanları</h3><p class="mute">Üç ilan her gün yenilenir. Üçünü de bitirirsen ek bir eşya alırsın. Sürekli ilan bittikçe yenisi gelir.</p><h4>KARANLIK ASTERRA</h4>${S.stat.story ? `<p class="mute" style="margin-top:8px">Bütün yaratıklar senin seviyene yükselir, ganimetleri de.</p><div class="acts"><button class="go" data-do="dark">${S.dark ? 'Kapat' : 'Aç'}</button></div>` : '<p class="mute" style="margin-top:8px">Hikâyeyi bitirince açılır: bütün dünya senin seviyene yükselir.</p>'}`]; },
  emek: () => {
    const h = IT.kasa(), n = IT.acik(), AD = { ilan: ['pen', 'İlanlar', 'Tamamlanan her ilan'], guc: ['skull', 'Güçlü yaratıklar', 'Patron, seçkin yaratık, Kristal Taşı, çatlak'], av: ['sword', 'Av', 'Seviyene yakın her yaratık'] }, Z = IT.bolgeler(), bur = zoneAt(G.P.x, G.P.z).id;
    const L = Z.slice().sort((a, b) => IT.odulVar(b.id) - IT.odulVar(a.id) || (b.id === bur) - (a.id === bur) || IT.puan(b.id) - IT.puan(a.id)), z = Z.find((q) => q.id === bz), od = z && IT.odulu(z.id), r = z && IT.rutbe(z.id);
    const kol = Object.keys(KASA).map((k) => { const a = IT.acilan(k, h[k]), e = KASA[k][Math.min(2, a)]; return row({ i: AD[k][0], n: AD[k][1], t: AD[k][2], e: `${nf(h[k])}/${nf(e)}`, p: h[k] / e, c: (a > 2 ? 'done' : 'blue'), at: 'data-bz=""' }); }).join('');
    return [`<h3>Bu hafta <small>${n}/9 seçenek açık, ${IT.kacGun()} gün kaldı</small></h3>${kol}<h3>Bölge itibarı</h3><div class="bks">${L.map((q) => kutu({ n: q.name, t: ITIBAR[IT.rutbe(q.id)][0] + (q.id === bur ? ', buradasın' : ''), e: IT.odulVar(q.id) ? 'Ödül' : nf(IT.puan(q.id)), p: IT.yuzde(q.id), c: (q === z ? ' sel' : '') + (IT.odulVar(q.id) ? ' odl' : ''), at: `data-bz="${q.id}"` })).join('')}</div>`,
      z ? `<h3>${z.name}</h3><p class="mute">Seviye ${z.lvl}. İtibarın: <b>${ITIBAR[r][0]}</b>, ${nf(IT.puan(z.id))} puan.</p><h4>SANA FAYDASI</h4><p>${r ? `${IT.fayda(r)}.` : 'Dost olunca bu bölgeden daha çok malzeme ve cevher toplarsın.'}${r > 3 ? ' Canın kalıcı olarak %0,5 fazla.' : ''}</p>${od ? `<h4>${od.ad.toLocaleUpperCase('tr')} ÖDÜLÜ</h4><p>${IT.yaz(od.q)}</p><div class="prog" style="--p:${Math.min(1, IT.puan(z.id) / od.gerek)}"></div><p class="mute">${nf(Math.min(od.gerek, IT.puan(z.id)))}/${nf(od.gerek)}</p>${IT.odulVar(z.id) ? `<div class="acts"><button class="go" data-itb="${z.id}">Ödülü al</button></div>` : ''}` : '<p>Bütün ödüllerini aldın.</p>'}<p class="mute">Bölgede yendiğin her yaratık 1, güçlüler 4, Kristal Taşı 10, patron 25, burada biten yan görev 30 puan getirir.</p>`
        : h.L.length ? `<h3>Haftalık kasan hazır</h3><p class="mute">Yalnız birini alabilirsin. Acele etme, seçene kadar bekler.</p><div class="vit kasa">${h.L.map((q, i) => { const c = q.it ? col(q.it) : '#e8c46a'; return `<button data-ks="${i}" class="${ks === i ? 'sel' : ''}" style="--c:${c}"><span class="cell${q.it ? ` r${rar(q.it)}` : ''}" style="--c:${c}">${img(q.it ? q.it.id : Object.keys(q.q).find((k) => D.MATS[k]))}</span><span><b style="color:${c}">${q.it ? itemName(q.it) : IT.yaz(q.q)}</b><small>${AD[q.k][1]}</small></span></button>`; }).join('')}</div>${ks >= 0 && h.L[ks]?.it ? `<ul class="st">${statRows(h.L[ks].it, itemOf(S.eq[D.ITEMS[h.L[ks].it.id].slot]))}</ul>` : ''}<div class="acts"><button class="go" data-ksal="1" ${ks >= 0 && h.L[ks] ? '' : 'disabled'}>Bunu alıyorum</button></div>`
          : `<h3>Haftalık kasa</h3><p>Soldaki üç yol hafta boyunca dolar. Her eşik kasana bir seçenek koyar, en çok dokuz.</p><p>Hafta pazartesi günü döner. O zaman açtığın seçeneklerden birini alırsın.</p><p class="mute">İlanlar eşya, güçlü yaratıklar mühür ve tılsım, av ise külçe ya da beceri kitabı getirir. Seçenek çoksa ihtiyacın olanı bulman kolaylaşır.</p>`];
  },
  av: () => {
    const K = DF.KINDS, ok = (k) => !DF.isBig(k) && !DF.dost(k) && (S.hc[k] || 0) < D.HUNT.length && (S.kc[k] || 0) >= D.HUNT[S.hc[k] || 0], known = (k) => (S.kc[k] || 0) > 0, L = K.filter((k) => known(k) || DF.lvlOf(k) <= S.lvl + 3).sort((a, b) => ok(b) - ok(a) || DF.isBig(a) - DF.isBig(b) || DF.lvlOf(a) - DF.lvlOf(b));
    const k = (mk = L.includes(mk) ? mk : L[0]), c = D.ENEMIES[k], n = S.kc[k] || 0, i = S.hc[k] || 0, big = DF.isBig(k), h = DF.home(k), see = known(k), [lore, tip] = DF.LORE[k], drops = [...new Set([...(D.LOOT[k] || []), ...(E.ONLY[k] || []).slice(0, 1)].map((d) => SF.esle(d)))].filter((d) => D.ITEMS[d]);
    return [`<div class="bks">${L.map((q) => { const m = S.kc[q] || 0, t = S.hc[q] || 0, B = DF.isBig(q), y = known(q), r = ok(q), H = DF.home(q); return kutu({ n: y || !B ? D.ENEMIES[q].name : 'Bilinmeyen', t: `${B ? 'Boss, s' : 'S'}eviye ${H.a}${H.b > H.a ? '-' + H.b : ''}`, e: r ? 'Ödül' : DF.dost(q) ? (m ? nf(m) : '?') : B ? (m ? nf(m) : '?') : t >= D.HUNT.length ? '✓' : `${m}/${D.HUNT[t]}`, p: B || DF.dost(q) ? (m ? 1 : 0) : t >= D.HUNT.length ? 1 : m / D.HUNT[t], c: (q === k ? ' sel' : '') + (r ? ' odl' : ''), at: `data-mk="${q}"` }); }).join('')}</div>`,
      `<div class="mob${see ? '' : ' un'}"><canvas id="mobpic" data-k="${k}" width="440" height="360" aria-label="${see ? c.name : 'Henüz karşılaşmadın'}"></canvas><h3>${see || !big ? c.name : 'Bilinmeyen'}</h3></div><p class="mute">${h.zone}, seviye ${h.a}${h.b > h.a ? '-' + h.b : ''}. ${DF.dost(k) ? (n ? `Sırtında ${nf(n)} kez uçtun.` : 'Henüz sırtına binmedin.') : n ? `${nf(n)} kez yendin.` : 'Henüz yenmedin.'}</p>
      ${DF.dost(k) ? '<h4>DOST</h4><p>Bu yaratık avlanmaz.</p>' : big ? '' : `<h4>AV USTALIĞI, ${i}/${D.HUNT.length}</h4><p>${i ? `Bu türe <b class="up">%${DF.mastery(k)}</b> daha çok hasar veriyorsun.` : 'Her av ödülü bu türe verdiğin hasarı %2 artırır.'}</p>${i >= D.HUNT.length ? '' : `<div class="prog" style="--p:${Math.min(1, n / D.HUNT[i])}"></div><p class="mute">${n}/${D.HUNT[i]} av. Ödül: ${payT(D.huntPay(k, i, D.HUNTS[k]))}</p>`}`}
      <div class="acts">${ok(k) ? `<button class="go" data-hunt="${k}">Ödülü al</button>` : ''}${h.at ? `<button data-ev="${h.at.map((v) => v.toFixed(1))}" data-n="${see || !big ? c.name : h.zone}">Oraya yürü</button>` : ''}</div>
      ${see ? `<p class="lore">${lore}</p><h4>İPUCU</h4><p>${tip}</p>${drops.length || VEREN[k] ? `<h4>DÜŞÜRDÜKLERİ</h4><div class="dr">${(VEREN[k] ? `<span class="cell" style="--c:#7a6a4a" title="${D.MATS[VEREN[k]].name}">${img(VEREN[k])}</span>` : '') + drops.map((d) => `<span class="cell r${D.ITEMS[d].r}" style="--c:${D.RARITY[D.ITEMS[d].r].color}" title="${D.ITEMS[d].name}">${img(d)}</span>`).join('')}</div>` : ''}` : '<p class="lore">İlk karşılaşmandan sonra hikâyesi, ipuçları ve düşürdüğü eşyalar buraya yazılır.</p>'}`];
  },
  gunluk: () => { const F = S.syf || []; return [SY.PAGES.map(([, , n, w, t], i) => (F.includes(i) ? `<details class="pg"><summary>${n}</summary><p>${t}</p></details>` : row({ i: 'quest', n: 'Kayıp sayfa', t: `${w}.`, e: '?', p: 0, c: 'done' }))).join(''), `<h3>Kayıp günlük</h3><p class="mute">Bulunan sayfa: ${F.length}/${SY.PAGES.length}</p><p class="lore">Altıncı Bekçi Quill, kristaller kırılmadan önce bir günlük tutmuş. Sayfaları rahlelerin üstünde, dünyanın dört yanında duruyor. Altıncı ve on ikinci sayfada birer hediye kazanırsın.</p>`]; },
  balik: () => { const F = S.fish || { c: {}, b: {} }, L = Object.entries(BL.FISH); return [L.map(([id, q]) => { const n = F.c[id] || 0; return row({ i: 'fish', n: `<span style="color:${D.RARITY[q[1]].color}">${n ? q[0] : 'Bilinmeyen balık'}</span>`, t: n ? `${q[6]} En büyüğü ${F.b[id]} cm.` : q[6], e: n ? `${n}` : '?', p: n ? 1 : 0, c: n ? '' : 'done' }); }).join(''), `<h3>Balık defteri</h3><p class="mute">${F.own ? `Tutulan tür: ${Object.keys(F.c).length}/${L.length}. Su kenarında "Olta at" düğmesi çıkar.` : 'Oltan yok. Gümüş Göl\'deki Balıkçı Marlin ile konuş.'}</p><p class="lore">Şamandıra dalınca "Vur!" düğmesine bas. Ardından "Çek" düğmesine dokunarak ibreyi ortadaki altın bölgede tut. Çok gerersen ip kopar, çok salarsan balık kaçar.</p>`]; },
  basarim: () => [D.ACHS.map((a) => { const d = S.ach.includes(a[0]), n = QS.achN(a), ok = !d && n >= a[4]; return [d ? 2 : ok ? 0 : 1, row({ i: 'trophy', n: a[1], t: `${a[2]}. Unvan: ${a[5]}, ${a[6]} toz`, e: d ? '✓' : `${n}/${a[4]}`, p: n / a[4], c: d ? 'done' : '', go: ok ? `<button class="go" data-ach="${a[0]}">Al</button>` : d && S.title !== a[5] ? `<button class="go" data-title="${a[5]}">Unvanı tak</button>` : '' })]; }).sort((a, b) => a[0] - b[0]).map((a) => a[1]).join('')],
};
// Ayrıntıdaki işlem düğmeleri sayfaların dışında, hep görünür yerde durur
const altla = (r) => { if (!r || r.includes('class="orta"')) return r; const L = []; const o = r.replace(/<div class="acts">(.*?)<\/div>/gs, (_, b) => { if (b.trim()) L.push(b); return ''; }); return L.length ? ayrinti('', o, `<div class="acts">${L.join('')}</div>`) : r; };
function avV() { const [l, r0] = avt === 'defter' ? QV.av() : AE.gorunum(avt, ayrinti), r = altla(r0); return `<nav class="sub">${tabs([['boss', 'Boss avı'], ['kelle', 'Kelle ilanları', '', !KL.suren() && KL.durum().h > 5], ['defter', 'Yaratık defteri', '', hunts().length], ['dokum', 'Mistik Döküm', '', AV.dokumHazir() && AV.dokumler().length]], avt, 'avt')}</nav><section class="pane" data-sc="a${avt}">${l}</section><section class="det" ${r.includes('class="orta"') ? '' : 'data-sc="ad"'}>${r}</section>`; }
function questV() { const [l, r0, alt] = QV[qt](), r = altla(r0); return `<nav class="sub">${tabs([['ana', 'Ana görev'], ['yan', 'Yan görevler', '', QS.active().some((a) => !a.main && a.s.ok)], ['ilan', 'İlanlar', '', ctrReady()], ['emek', 'Kasa ve itibar', '', IT.hazir() || IT.bekleyen()], ['gunluk', 'Günlük'], ['balik', 'Balıklar'], ['basarim', 'Başarım', '', QS.achReady().length]], qt, 'qt')}</nav><section class="pane${r ? '' : ' wide two'}" data-sc="q${qt}${blm ?? ''}">${l}</section>${r ? `<section class="det" ${r.includes('class="orta"') ? '' : 'data-sc="qd"'}>${r}</section>` : ''}${alt || ''}`; }

// ---------- Harita ----------
// Dünyada olup bitenler: [ad, simge, açıldığı seviye, açıklama, şu anki yeri]
const events = () => {
  const o = (q) => (q?.s ? [q.x, q.z] : null), c = S.sc.L.find((k) => k.s === 1) || S.sc.L.find((k) => k.h && k.s < 2), z = G.gez?.find((h) => h.on && !(h.grp > 0) && h.r.root.visible);
  return [
    ['Dünya devi', 'skull', 6, 'Arada bir dev uyanır, gezginler de yardıma gelir. Nadir eşya bırakır.', o(G.dev)],
    ['Gök taşı', 'bolt', 4, 'Gökten düşer, kırılınca efsun taşı ve eşya saçar. Beklersen soğur.', o(G.gt)],
    ['Gece baskını', 'rift', 4, 'Gece çökünce köyün yakınında kapı açılır. Üç dalga ve bir öncü gelir.', o(G.bk)],
    ['Kilitli sandık', 'chestbox', 1, 'Muhafızını yen, anahtarını al, sandığı aç. Haritanın rastgele yerlerinde çıkar.', c ? [c.x, c.z] : null],
    ['Hazine haritası', 'scroll', 4, 'Güçlü yaratıklardan ve sandıklardan düşer. Çantandan bak, çarpının altını kaz.', S.hz?.length ? o({ ...HZ.at(), s: 1 }) : null],
    ['Yol karşılaşması', 'step', 2, 'Yol kenarında başı dertte biri çıkar: yağmacıların sardığı bir tüccar ya da yaralı bir yolcu.', o(G.yl)],
    ['Gezginler', 'shield', 1, 'Noble, Brawn ve River avlanırken karşına çıkar. Yanına gidip gruba çağırabilirsin.', z ? [z.x, z.z] : null],
    ['Seçilmiş yaratık', 'crown', 2, 'Azgın, Kadim ya da Lanetli doğan yaratıklar her zaman eşya bırakır.', null],
    ['Balık tutma', 'fish', 3, 'Balıkçı Marlin olta verir. Tuttuklarını ateş başında pişirip güç kazanırsın.', null],
    ['Yoldaş kangal', 'paw', D.SIDES.find((q) => q.id === 'tazi')?.lv || 4, 'Avcı Flint\'in Kapandaki Kangal görevini bitirince Ash seninle gelir.', null],
    ['Binek at', 'horse', 15, 'Seyis Colt\'un görevleriyle Zephyr\'i evcilleştirirsin.', null],
  ];
};
const eventV = () => events().sort((a, b) => !!b[4] - !!a[4] || (a[2] > S.lvl) - (b[2] > S.lvl) || a[2] - b[2]).map(([n, i, l, t, p]) => { const lock = l > S.lvl; return `<div class="rg ev${lock ? ' off' : ''}${p ? ' now' : ''}" style="--c:${p ? '#ffcf55' : lock ? '#345' : '#5f7f9c'}">${ic(i)}<b>${n}</b><small>${t}</small>${p && !lock ? `<button class="go" data-ev="${p.map((v) => v.toFixed(1))}" data-n="${n}">Yürü</button>` : `<span>${lock ? `Sv ${l}` : ''}</span>`}</div>`; }).join('');
const lvTag = (z) => { const m = z.lvl.match(/(\d+)-(\d+)/); if (!m) return `<span>${z.lvl}</span>`; const l = S.lvl; return l >= +m[1] && l <= +m[2] + 1 ? `<span class="tag good">Sv ${z.lvl}, sana uygun</span>` : `<span class="${+m[1] > l + 2 ? 'dn' : ''}">Sv ${z.lvl}</span>`; };
const mb = (k, l, h) => `<button data-do="${k}" aria-label="${l}">${h}</button>`;
function mapV() {
  return `<div id="wmap"><canvas id="bigmap" aria-label="Dünya haritası"></canvas><div id="hfil">${HR.filters()}</div><div id="hzum">${mb('mlist', 'Yerler listesi', ic('scroll'))}${mb('mzin', 'Yakınlaştır', '+')}${mb('mzout', 'Uzaklaştır', '−')}${mb('mloc', 'Beni göster', ic('compass'))}</div>${HR.info()}<p class="hava">${ic(MV.IC[MV.M.k])}<span>${MV.AD[MV.M.k]}, ${GN.phase().toLocaleLowerCase('tr')}</span>${((h) => (h ? `${ic(h[0])}<span>${h[1]}</span>` : ''))(MV.durum())}</p></div>
    <section class="pane${HR.view.list ? ' on' : ''}" data-sc="m${mt}"><nav class="sub" style="margin-bottom:10px">${tabs([['yol', `Sunaklar ${S.shr.length}/${D.SHRINES.length}`], ['etkin', 'Etkinlikler', '', events().some((q) => q[4])], ['bolge', 'Bölgeler']], mt, 'mt')}</nav>${mt === 'etkin' ? eventV() : mt === 'yol' ? D.SHRINES.map(([x, z, n], i) => (S.shr.includes(i) ? `<button class="rg" style="--c:#6fc4ee" data-go="${i}">${n}<span>Yolculuk et</span></button>` : `<button class="rg off" data-see="${x},${z}">${n}<span>Bulunmadı</span></button>`)).join('') : D.ZONES.filter((z) => z.id !== 'yarik' && z.r).map((z) => `<button class="rg" style="--c:${z.sky}" data-see="${z.x},${z.z}">${z.name}${lvTag(z)}</button>`).join('')}</section>`;
}

// ---------- Ayarlar ----------
const rng = ([k, n, a, b]) => `<label class="rng"><span>${n}</span><input type="range" id="s-${k}" data-set="${k}" min="${a}" max="${b}" value="${Math.round(settings[k])}" style="--a:${a};--b:${b};--v:${Math.round(settings[k])}"><b>%${Math.round(settings[k])}</b></label>`;
const seg = (k, L, on) => `<div class="seg" role="group">${L.map((n, i) => `<button data-gq="${k}.${i}" class="${i === on ? 'on' : ''}" aria-pressed="${i === on}">${n}</button>`).join('')}</div>`;
const chk = ([k, n, t]) => `<label class="chk"><span><b>${n}</b><small>${t}</small></span><input type="checkbox" id="s-${k}" data-set="${k}" ${settings[k] ? 'checked' : ''}></label>`;
const SV = {
  ses: () => [['sfx', 'Efekt sesi', 0, 100], ['mus', 'Müzik', 0, 100], ['ort', 'Ortam sesi', 0, 100], ['adim', 'Ayak sesi', 0, 100]].map(rng).join('') + chk(['vib', 'Titreşim', 'Destekleyen cihazlarda çalışır.']) + (tikVar() ? chk(['tik', 'Düğme tıkı (deneme)', 'Savaş düğmelerine dokununca iPhone küçük bir tık verir. Düğmeler zorlanırsa kapat.']) : '') + '<p class="mute" style="margin-top:12px">iPhone sessizdeyken oyun sesi de kapanır.</p>',
  kontrol: () => [['size', 'Arayüz boyutu', 60, 160], ['alpha', 'Düğme görünürlüğü', 40, 100]].map(rng).join('') + '<div class="acts" style="margin:12px 0 4px"><button data-do="duzen" class="go">Arayüzü düzenle</button></div><p class="mute" style="margin-bottom:8px">Her düğmeyi ve göstergeyi sürükleyerek yerleştirir, tek tek büyütüp küçültür, saydamlaştırırsın. Yatay ve dikey ekran ayrı saklanır.</p>' + chk(['assist', 'Hedef yardımı', 'Vuruşu en yakın düşmana çevirir. Otomatik saldırmaz.']) + '<p class="mute dk" style="margin-top:12px">Klavye: WASD yürü, J vur, K ağır, Boşluk kaçın, Shift blok, 1 2 3 yetenek, Q iksir, E etkileşim, Esc çanta. Fare: sol tuş vur, sağ tuş ağır, tekerlek yakınlaştır, orta tuş basılıyken sürükleyince kamera döner.</p>',
  goruntu: () => `<div class="gq"><b>Grafik kalitesi</b><div class="seg" role="group">${['Otomatik', ...GQ.PRESET].map((n, i) => { const on = settings.gfxOto ? !i : i > 0 && i - 1 === GQ.preset(); return `<button data-gq="hep.${i - 1}" class="${on ? 'on' : ''}" aria-pressed="${on}">${n}</button>`; }).join('')}</div><p><i style="--p:${GQ.load().toFixed(3)}"></i><span>${settings.gfxOto ? 'Telefonuna göre: ' : ''}${GQ.preset() < 0 ? (settings.gfxOto ? 'Hafif' : 'Özel ayar') : GQ.PRESET[GQ.preset()]}, telefona yükü %${Math.round(GQ.load() * 100)}</span><button data-peek>Basılı tut, sonucu gör</button></p></div><div class="iki">${Object.entries(GQ.LIST).map(([k, [n, t, L]]) => `<div class="sgr"><span><b>${n}</b><small>${t}</small></span>${seg(k, L, GQ.at(k))}</div>`).join('')}</div>`,
  akici: () => `<div class="iki">${[['pil', 'Akıllı pil', 'Pencereler açıkken, konuşurken ve sen dururken çizimi yavaşlatır. Oynarken akıcılık değişmez.'], ['fps30', 'Pil tasarrufu', 'Oyunu 30 kareye sınırlar, telefon daha az ısınır.'], ['keskin', 'Keskin büyütme', 'Dünya daha az noktayla çizilir, özel bir süzgeç kenarları keskinleştirip büyütür. Yazılar tam netlikte kalır.'], ['oto', 'Akıllı akıcılık', 'Oyun yavaşlarsa ya da telefon ısınıp kısılırsa görüntünün yükünü basamak basamak azaltır, telefon rahatlayınca geri verir.'], ['fps', 'FPS göstergesi', 'Kare hızını ve çözünürlüğü ekranda gösterir.']].map(chk).join('')}</div><p class="mute">${GQ.tanim()}. ${settings.oto ? AKIS.durum() : ''}</p>${nobetci()}${gpuVar() ? `<h3>Grafik motoru</h3><div class="sgr"><span><b>Motor</b><small>WebGPU, ekran kartıyla daha doğrudan konuşan yeni yoldur ve deneme aşamasındadır. Görüntü aynı kalır. Seçimin saklanır, oyun her girişte bu motorla açılır. Bir sorun çıkarsa o sefer Klasik motorla sürer.</small></span>${seg('motor', ['Klasik', 'WebGPU'], settings.motor === 2 ? 1 : 0)}</div>${gpuSon()}` : ''}<div class="acts"><button data-do="olc">Hız ölçümü</button></div><p class="mute">Ekran ${screen.width}×${screen.height}, oyun alanı ${size().join('×')}, çizim ${G.res()}</p>`,
  gorunum: () => `<div class="iki">${rng(['parlak', 'Parlaklık', 70, 140])}${[['gece', 'Gece ve gündüz', 'Işık gün boyunca değişir. Kapatınca hep gündüz kalır.'], ['hava', 'Yağış ve fırtına', 'Mevsimine göre yağmur ya da kar yağar, arada fırtına kopar. Bazı yaratıklar yalnız o havada çıkar.'], ['kenar', 'Kenar karartması', 'Ekranın köşelerini hafif karartır.'], ['names', 'Yaratık adları', 'Yaratıkların üstünde ad ve seviye yazar.'], ['benAd', 'Kendi adın', 'Adın savaşçının başının üstünde yazar.'], ['tazi', 'Yoldaş kangal', 'Ash yanında gezer ve uzaktaki ganimeti toplar. Önce Avcı Flint\'in "Kapandaki Kangal" görevi bitmeli.']].map(chk).join('')}<div class="sgr"><span><b>Mevsim</b><small>Doğal seçenekte her mevsim iki oyun günü, yaklaşık otuz altı dakika sürer.</small></span>${seg('mevsim', ['Doğal', 'Kış', 'İlkbahar', 'Yaz', 'Sonbahar'], settings.mevsim || 0)}</div></div>`,
  kamera: () => `<div class="iki">${[['zoom', 'Kamera uzaklığı', 60, 115], ['shake', 'Ekran sarsıntısı', 0, 100]].map(rng).join('')}${chk(['kam', 'Serbest kamera', 'Savaşçıyı arkasından, ufku görerek izler. Boş alanda parmağını sürükleyerek çevirirsin. Telefonu biraz daha çok yorar.'])}</div><div class="acts" style="margin-top:12px"><button data-do="foto">Fotoğraf modu</button><button data-do="full">${UI.isFull() ? 'Tam ekrandan çık' : 'Tam ekran'}</button></div>${inClaude || !ios || alone() ? '' : `<p class="mute">Tam ekran için: ${UI.TIP}</p>`}`,
  kayit: () => `<p>İlerlemen bu cihazda kendiliğinden saklanır.</p><p>${HS.ozet()}</p><div class="acts" style="margin-top:10px"><button data-do="hesap" class="go">${HS.girili() ? 'Hesap ve bulut' : 'Giriş yap ya da hesap aç'}</button></div>` + '<p class="mute" style="margin-top:12px">Hesapsız taşımak istersen kodu öteki cihaza yapıştır.</p><div class="acts" style="margin-top:12px"><button data-do="xout">Kaydı taşı</button><button data-do="xin">Kayıt kodu gir</button></div><h3 style="margin-top:16px">Savaşçılar</h3><p>Ana menüde dört savaşçın olabilir. Her birinin ilerlemesi ayrı saklanır.</p><div class="acts" style="margin-top:10px"><button data-do="menu" class="go">Ana menüye dön</button></div>',
  hakkinda: () => `<div class="acts"><button data-do="notes">Güncelleme notları</button></div><p>Asterra: Kristal Çağı, açık dünya rol yapma oyunudur.</p>
    <p class="mute">Simgeler: game-icons.net, Lorc, Delapouite ve katkı verenler (CC BY 3.0). Yazı tipleri: Grenze ve Fira Sans Condensed (SIL OFL 1.1). Savaşçılar: Microsoft Rocketbox (MIT), Quaternius (CC0), mocap.cs.cmu.edu. Zephyr: <a href="http://www.wildfiregames.com/" target="_blank" rel="noopener">Wildfire Games</a>, 0 A.D. (<a href="http://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>), değiştirildi. Köylüler, insan biçimli düşmanlar ve köy hayvanları: Microsoft Rocketbox (MIT), KayKit (CC0). Kurt, domuz, timsah ve köpek: Wildfire Games, 0 A.D. (CC BY-SA 3.0), değiştirildi. İskeletler: BodyParts3D, © The Database Center for Life Science (<a href="https://creativecommons.org/licenses/by-sa/2.1/jp/" target="_blank" rel="noopener">CC BY-SA 2.1 JP</a>), değiştirildi. Kurbağa ve böcekler: animaJS, Max Liebscher (MIT). Öteki yaratıklar: OpenGameArt, Čestmír Dammer, grab3d (CC0). Yüzey dokuları: Poly Haven, ambientCG (CC0). 3B motor: three.js (MIT).</p><p class="mute">Sesler gerçek kayıtlardan düzenlendi. ${D.CREDITS}</p>`,
};
// Nöbetçi bir görüntü sorunu yakaladıysa ne olduğu ve olağan çizime dönüş düğmesi burada durur
function nobetci() { const a = NB.sonAriza(), h = NB.hafif(); return a || h ? `<div id="nobet"><h3>Görüntü onarımı</h3>${h ? '<p>Bu telefonda görüntü sorunu yaşandığı için oyun daha sade çiziyor.</p>' : ''}${a ? `<p class="mute">Son sorun: ${a.replace(/[<>&]/g, ' ')}</p>` : ''}<div class="acts" style="margin:8px 0 12px"><button data-do="olagan">${h ? 'Olağan çizimi yeniden dene' : 'Kaydı temizle'}</button></div></div>` : ''; }
// WebGPU son denemede açılamadıysa nerede kaldığı burada yazar
function gpuSon() { let s = null; try { s = localStorage.getItem('eq-gpu-son'); } catch {} return s && !G.gpu ? `<p class="mute" id="gpuson">Son WebGPU denemesi tamamlanamadı. ${s.replace(/[<>&]/g, ' ').slice(0, 300)}${settings.motor === 2 ? '. Sonraki girişte yeniden denenecek; şimdi denemek için WebGPU\'ya dokun.' : ''}</p>` : ''; }
// Motor değişince oyun yeniden açılır: tuval bir kez hangi motorla açıldıysa onunla kalır
async function motorSec(n) {
  if (n === (settings.motor === 2 ? 1 : 0) && (!n || G.gpu)) return; if (n) { let k = null; try { k = await navigator.gpu.requestAdapter(); } catch {} if (!k) return UI.toast('Bu cihaz WebGPU desteklemiyor'); }
  settings.motor = n ? 2 : 0; try { for (const k of ['son', 'say', 'mola']) localStorage.removeItem('eq-gpu-' + k); } catch {} saveSettings(); save(); UI.toast(n ? 'Oyun WebGPU ile yeniden açılıyor' : 'Oyun klasik motorla yeniden açılıyor'); setTimeout(() => location.reload(), 900);
}
const setV = () => `<nav class="sub">${tabs([['ses', 'Ses', 'speaker'], ['kontrol', 'Kontroller', 'stick'], ['goruntu', 'Görüntü', 'eye'], ['akici', 'Akıcılık', 'haste'], ['gorunum', 'Dünya', 'sun'], ['kamera', 'Kamera', 'full'], ['kayit', 'Kayıt', 'save'], ['hakkinda', 'Hakkında', 'book']], st, 'st')}</nav><section class="pane" data-sc="s${st}">${SV[st]()}</section>`;

// ---------- Yarık ----------
function riftV() {
  const f = QS.riftInfo(tier), mx = Math.min(30, S.rift + 1);
  return `<section class="det"><div class="tier"><button data-tier="-1" ${tier < 2 ? 'disabled' : ''} aria-label="Bir alt kademe">−</button><b>${tier}</b><button data-tier="1" ${tier >= mx ? 'disabled' : ''} aria-label="Bir üst kademe">+</button></div><ul class="st"><li><span>Yaratık seviyesi</span><b class="${f.lvl > S.lvl + 2 ? 'dn' : ''}">${f.lvl}</b></li><li><span>${f.mod[0]}</span><b>${f.mod[1]}</b></li><li><span>Efendisi</span><b>${D.ENEMIES[f.boss].name}</b></li><li><span>En iyi kademen</span><b>${S.rift}</b></li></ul><h4>TILSIM</h4><div class="kdm" role="group" aria-label="Tılsım sayısı">${[0, 1, 2, 3].map((i) => `<button data-tls="${i}" class="${tl === i ? 'on' : ''}">${i || 'Yok'}</button>`).join('')}</div><div class="acts"><button class="go" data-do="rift">Yarığa gir</button></div></section>
    <section class="pane"><h3>Kurallar</h3><p>Dört dalga ve bir efendi. Sonunda sandık açılır: deneyim, altın, demir, yarık tozu ve kademeye göre güçlenen eşya.</p><p class="lore">Bir kademeyi ilk geçişin iki kat ödül verir. İki buçuk dakikanın altında bitirmek ödülü artırır. Yenilirsen bir şey kaybetmezsin, köye dönersin.</p><h4>TILSIMLAR</h4><p>Tılsım yarığı zorlaştırır: her biri yaratıklara can ve güç, dalgalara lanetli bir seçkin ekler. Karşılığında ödül %20 büyür, bir efsun taşı daha gelir, sandıktan daha iyi eşya ve on dördüncü seviyeden sonra Mistik Kıvılcım çıkabilir.</p>${tl ? `<p class="up">Seçtiğin: ${tl} tılsım, ödül +%${tl * 20}</p>` : ''}</section>`;
}

// ---------- Çizim ve dokunuş ----------
// ---------- Ev ----------
function evV() {
  const b = EV.basamak(), n = EV.SONRA(), sr = EV.sure(), od = EV.DUVAR.filter((k) => S.kc[k] > 0), w = EV.askida(), e = b && EV.BAS[b - 1];
  return `<section class="hero"><img src="doku/ev${b}.webp" alt="Evinin görünümü"><div><h3>${b ? e[0] : 'Satılık ev'}</h3><p class="mute">${b ? (sr ? `Dinlenmiş: ${Math.ceil(sr / 60)} dakika daha +%${e[3]} deneyim` : `Ocak başında dinlen: ${e[4]} dakika +%${e[3]} deneyim`) : 'Köyün batı kenarında, taş ocaklı, boş bir ev.'}</p></div></section>
    <section class="pane" data-sc="ev">${n ? `<div class="evb"><h3>${b ? `Büyüt: ${n[0]}` : 'Evi al'}</h3><p>${n[5]}.</p><p class="mute">Ocak başında dinlenince ${n[4]} dakika boyunca %${n[3]} daha çok deneyim.${b ? '' : ' Can ve iksirlerin de dolar.'}</p><p class="cost"><span class="${S.gold < n[1] ? 'dn' : ''}">${ic('gold', COL.gold)}${nf(n[1])}</span>${S.lvl < n[2] ? `<span class="dn">${n[2]}. seviye gerekir</span>` : ''}</p><button class="go" data-do="evAl" ${S.gold < n[1] || S.lvl < n[2] ? 'disabled' : ''}>${b ? 'Büyüt' : 'Satın al'}</button></div>` : '<p class="up">Evin olabileceği en güzel hâlinde.</p>'}
    <h3>Boss duvarı <small>${od.length}/${EV.DUVAR.length}</small></h3><p class="mute">${b ? 'Yendiğin her büyük yaratık duvarda yerini alır.' : 'Ev senin olunca, bugüne kadar yendiğin büyük yaratıklar duvarda yerini alır.'}</p><ul class="evo">${EV.DUVAR.map((k) => `<li class="${S.kc[k] > 0 ? 'on' : ''}">${S.kc[k] > 0 ? `${D.ENEMIES[k].name}<small>${S.kc[k]} kez</small>` : 'Boş yer'}</li>`).join('')}</ul>
    ${b ? `<h3>Askıdaki silahlar</h3><p class="mute">Sahip olduğun silahların en değerlileri. Satsan da askıdaki yeri kalır.</p><div class="cells">${w.map((id) => `<span class="cell r${D.ITEMS[id].r}" style="--c:${D.RARITY[D.ITEMS[id].r].color}" title="${D.ITEMS[id].name}">${img(id)}</span>`).join('')}</div>` : ''}</section>`;
}
// ---------- Yılbaşı ----------
function ybV() {
  const q = YB.Y(), r = YB.hazir(), p = Math.min(1, q.n / YB.PEL);
  return `<section class="pane yb"><p class="lore">Köylüler ağacı süsledi, goblinler hediyelerin kokusunu aldı. Etkinliğin bitmesine ${YB.kalan()} gün var.</p>
    <div class="ybk"><div><h3>Bugünün hediyesi</h3><p>Altın, efsun taşı ve on kartopu. Her gün bir kez.</p>${r ? '<button class="go" data-do="ybal">Hediyeyi aç</button>' : '<p class="mute">Bugünkü hediyeni aldın. Yarın yine gel.</p>'}</div>
    <div><h3>Kış Pelerini</h3><p>Köyün dışında çuvallı goblinler dolaşır. Altı tanesini yakala.</p><div class="prog" style="--p:${p}"></div><p class="mute">${q.p ? 'Pelerin senin oldu.' : `${q.n}/${YB.PEL} hediye`}</p>${q.p ? `<button data-do="ybgiy">${q.p === 2 ? 'Pelerini çıkar' : 'Pelerini tak'}</button>` : ''}</div>
    <div><h3>Kartopu</h3><p>Sol üstteki düğmeyle atılır. Yaratığı üşütüp yavaşlatır, goblini tökezletir. Köylüler karşılık verir.</p><p class="mute">Elinde ${q.k} kartopu var, ağacın dibinde ona tamamlanır.</p></div></div></section>`;
}
const VIEW = { bag: bagV, smith: smithV, shop: shopV, enchant: enchantV, char: charV, quest: questV, av: avV, map: mapV, set: setV, rift: riftV, ahir: ahirV, ates: atesV, iksir: iksirV, hediye: hediyeV, ars: () => TZ.arsV(), ev: evV, yb: ybV };
export function draw() {
  if (!isOpen()) return; S = G.S; const B = $('pbody');
  $('tabs').className = 'rail'; $('tabs').innerHTML = TABS[tab] ? tabs(Object.entries(TABS).map(([k, [n, i]]) => [k, n, i, (k === 'quest' && claims()) || (k === 'av' && avlar()) || (k === 'char' && (S.pts || YT.waiting()))]), tab, 'tab') : '';
  $('ptitle').textContent = TITLE[tab]; $('purse').innerHTML = (tab === 'enchant' ? ['gold', 'rune'] : tab === 'shop' || tab === 'ahir' || tab === 'iksir' || tab === 'ev' ? ['gold'] : ['gold', 'iron', 'dust']).map((k) => `<span>${ic(k, COL[k])}${nf(S[k])}</span>`).join('');
  B.className = 'v-' + tab; $('panel').dataset.t = tab; B.innerHTML = VIEW[tab](); if (tab === 'map') HR.mount(draw); doll(true); if (tab === 'char') { B.classList.toggle('tam', ct === 'kart'); if (ct === 'kart') KR.boya(B); }
  SY2.hepsi(B); geriSay();
}
// Ayarlardayken oyuna kısa bakış: düğme basılı tutulduğu sürece pencere saydamlaşır
const peek = (on) => { if (!!G.peek !== on) { G.peek = on; $('panel').classList.toggle('peek', on); } };
// Geri sayımlar: her saniye yalnız yazı değişir, süre dolunca pencere baştan çizilir
let sT = 0; function geriSay() { clearTimeout(sT); if (!isOpen()) return; const L = [...$('pbody').querySelectorAll('.say')]; if (!L.length) return; let b = false; for (const e of L) { const k = (e.dataset.son - Date.now()) / 1000; if (k <= 0) b = true; e.textContent = OC.sureYazi(Math.max(0, k)); } sT = setTimeout(b ? draw : geriSay, 1000); }
let yaw = 0.35, pT = 0;
const dener = (it) => D.ITEMS[it.id] && !['ring', 'neck'].includes(D.ITEMS[it.id].slot) && SF.uygun(it.id);
export function doll(all) { if (all) for (const c of $('pbody').querySelectorAll('.hzm')) HZ.paint(c, S.hz[c.dataset.i]); const m = $('mobpic'); if (m) mobPic(m, m.dataset.k, yaw + 0.25); const c = $('doll'); if (c) (c.dataset.dog != null ? dogPic(c, yaw + 0.5) : c.dataset.horse != null ? horsePic(c, yaw + 0.7) : heroPic(c, yaw)); const n = $('dene'), ni = n && itemOf(+n.dataset.u); if (ni) denePic(n, yaw, ni); }
function spin(e) { const c = e.target; if (c.id !== 'doll' && c.id !== 'mobpic' && c.id !== 'dene') return; let x = e.clientX; c.setPointerCapture?.(e.pointerId); c.onpointermove = (q) => { yaw += (q.clientX - x) * 0.012; x = q.clientX; if (!pT) pT = requestAnimationFrame(() => { pT = 0; doll(); }); }; c.onpointerup = c.onpointercancel = () => { c.onpointermove = null; }; }

const ef = (r, ok, no) => { if (r === null) { play('no'); return; } msg = `<p class="msg ${r ? 'up' : 'dn'}">${r ? ok : no}</p>`; play(r ? 'efsun' : 'no'); if (Object.values(S.eq).includes(sel)) restat(); UI.sync(); };
const sifirla = () => 30 + S.lvl * 10;
const DO = {
  menu: () => { save(); toMenu(); return 1; }, olagan: () => { const h = NB.hafif(); NB.olagan(); if (!h) return; save(); UI.toast('Oyun olağan çizimle yeniden açılıyor'); setTimeout(() => location.reload(), 900); return 1; }, ad: () => { askName({ v: S.ad, done: (ad) => { S.ad = ad; save(); draw(); } }); return 1; },
  mgo: () => { const m = G.mark; close(); if (m) autoGo([m[0], m[1]]); return 1; }, mdel: () => { G.mark = null; HR.clear(); }, mlist: () => { HR.view.list = !HR.view.list; }, mzin: () => { HR.zoom(1.6); return 1; }, mzout: () => { HR.zoom(0.62); return 1; }, mloc: () => { HR.locate(); return 1; },
  rest: () => { close(); AS.rest(); return 1; }, evAl: () => { if (EV.al()) { close(); return 1; } },
  yaris: () => { close(); BN.wantRace(); return 1; }, hiz: () => { close(); HI.drink(); return 1; },
  rift: () => { close(); QS.enterRift(tier, tl); return 1; }, hediye: () => { HD.take(); }, dark: () => { if (G.run || G.ev || G.bk?.s || G.dev?.s === 2) return void UI.toast('Önce süren görevi bitir'); close(); setDark(!S.dark); return 1; }, notes: () => { openNotes(); return 1; }, hesap: () => { HS.goster(true); return 1; }, xout: () => { openXfer(false); return 1; }, xin: () => { openXfer(true); return 1; }, olc: () => { close(); OL.baslat(); return 1; }, foto: () => { close(); FT.open(); return 1; }, duzen: () => { close(); DZ.edit(); return 1; }, full: () => { UI.goFull(true); close(); return 1; }, walk: () => { close(); UI.walk(); return 1; },
  buy: () => { const it = E.goods(shop).find((i) => i.u === sel), c = it && E.price(it); if (!it || S.gold < c) return; const o = { ...it, u: S.uid, nw: 1 }; if (!give(o)) return; S.uid++; S.gold -= c; play('coin'); UI.sync(); },
  rune: () => { if (!E.runeAl()) return void play('no'); play('coin'); UI.sync(); },
  eadd: (it) => ef(E.addLine(it), 'Yeni efsun tuttu.', 'Efsun tutmadı. Taş ufalandı, eşyan sağlam.'), emix: (it) => { const k = new Set([...lock].map((i) => it.a[i])); if (ef(E.mixLines(it, lock), 'Efsunlar değişti.')) return; lock = new Set(it.a.flatMap((a, i) => (k.has(a) ? [i] : []))); },
  ybal: () => { YB.agacHediye(); }, ybgiy: () => { YB.giy(); }, devret: (it) => { if (!TR.devret(it)) play('no'); }, eq: () => equip(sel), lock: (it) => { it.lock = !it.lock; }, sell: () => { ask = 'sell'; }, scrap: () => { ask = 'scrap'; }, no: () => { ask = null; }, unsel: () => { sel = ask = null; top = ''; CT.bitir(); }, bulk: () => { sel = ask = null; top = 'sec'; if (cat === 'mat') cat = 'all'; }, yer: () => { DO.bulk(); cat = 'all'; sf = ''; CT.hazir('bos'); }, orse: (it) => (orst = 'guc') && ustaya('borin', 'smith', it), efsuna: (it) => ustaya('efsuncu', 'enchant', it), best: () => { let n = 0; for (let i = 0; i < 40; i++) { const c = E.setCount(), it = S.inv.find((q) => { if (!D.ITEMS[q.id] || !better(q)) return false; const o = D.SETOF[itemOf(S.eq[D.ITEMS[q.id].slot])?.id]; return !(o && c[o] > 2 && D.SETOF[q.id] !== o); /* üç parçaya ulaşmış takım bozulmaz */ }); if (!it) break; equip(it.u); n++; } sel = ask = null; UI.toast(n ? 'En güçlü eşyaların kuşanıldı' : 'Takımını bozmamak için değiştirilmedi'); }, sort: () => { const k = Object.keys(SORT); sort = k[(k.indexOf(sort) + 1) % k.length]; },
  yes: (it) => { ZN.bosalt(it); if (ask === 'sell') S.gold += sellV(it) + TR.bedel(it); else { const p = E.scrapV(it); S.iron += p.iron; S.dust += p.dust; } S.inv.splice(S.inv.indexOf(it), 1); sel = ask = null; play('coin'); UI.sync(); },
  reset: () => { const n = S.tree.off + S.tree.def + S.tree.mas; if (!n || S.gold < sifirla()) return void UI.toast(n ? `${nf(sifirla())} altın gerekir` : 'Dağıtılmış puan yok'); S.gold -= sifirla(); S.pts += n; S.tree = { off: 0, def: 0, mas: 0 }; restat(); UI.sync(); },
  ustgeri: () => { US.geriAl(); restat(); UI.sync(); save(); },
  dalgeri: () => { if (S.gold < sifirla()) return void UI.toast(`${nf(sifirla())} altın gerekir`); if (!YT.harcanan()) return; S.gold -= sifirla(); YT.geriAl(); UI.sync(); },
};
// Haritaya dokununca işaret konur; varılamayan yerlerde en yakın yürünebilir nokta seçilir
// Toplu işlem düğmeleri: satma ve parçalama önce onay ister
function toplu(k) {
  if (k === 'no') ask = null; else if (k === 'sat' || k === 'par') ask = k;
  else { const t = k === 'geri' ? CT.geriAl() : CT.uygula(k.replace('!', '')); ask = null; if (t) UI.toast(t); play('coin'); UI.sync(); save(); }
  play('ui'); draw();
}
function act(e) {
  const b = e.target.closest('button'), d = b?.dataset; if (!d || d.tab) return; const it = itemOf(sel);
  if (d.slt != null && !d.it) { sf = d.slt; sel = ask = null; }
  else if (d.it && top) { const u = +d.it, t = CT.dokun(u); ask = null; if (t) UI.toast(t); }
  else if (d.vt) { vsec = +d.vt; sel = null; }
  else if (d.vy) { const q = E.vitrin(shop).find((e) => e.i === +d.vy); if (q) { q.ay = q.ay ? 0 : 1; UI.toast(q.ay ? 'Bu parça sen alana kadar vitrinde bekleyecek' : 'Parça yeniden herkese açık'); save(); } }
  else if (d.va) { const q = E.vitrinAl(shop, +d.va); if (!q || !give(q.it)) return void play('no'); q.al = 1; q.ay = 0; S.gold -= q.gold; if (q.muhur) ZN.ekle('muhur', -q.muhur); q.it = { ...q.it, a: q.it.a.map((a) => [...a]) }; play('rare'); UI.toast(`${itemName(q.it)} artık senin`); UI.sync(); save(); }
  else if (d.it) { vsec = -1; if (d.slt) sf = d.slt; ask = null; if (+d.it !== sel) { lock.clear(); msg = ''; } sel = isNaN(d.it) ? d.it : +d.it; ask = null; if (itemOf(sel)) itemOf(sel).nw = 0; }
  else if (d.go) { const i = +d.go; if (!S.shr.includes(i)) return UI.toast('Bu sunağı henüz bulmadın'); if (travel(i)) { close(); UI.toast(D.SHRINES[i][2]); } return; }
  else if (d.ev) { const p = d.ev.split(',').map(Number); G.mark = [...p, d.n]; close(); autoGo(p); return; }
  else if (d.el) { if (ef(E.setEl(it, d.el), `${EL[d.el].ad} silaha işlendi.`)) return; }
  else if (d.lk) { const i = +d.lk; lock.has(i) ? lock.delete(i) : lock.size < it.a.length - 1 ? lock.add(i) : UI.toast('En az bir satır açık kalmalı'); } else if (d.wp) { const i = +d.wp; if (ef(E.wipeLine(it, i), 'Satır silindi.')) return; lock.clear(); }
  else if (d.ay) { settings.ayik = +d.ay; saveSettings(); } else if (d.cat) { cat = d.cat; sf = ''; } else if (d.dt) dt = d.dt; else if (d.or) { orst = d.or; sel = null; } else if (d.tz) { if (d.tz === 'borin') { orst = 'dmn'; ustaya('borin', 'smith'); return; } if (d.tz.startsWith('ocak.')) { TZ.metal(d.tz.slice(5)); orst = 'ocak'; if (tab !== 'smith') { ustaya('borin', 'smith'); return; } play('ui'); return draw(true); } if (TZ.isle(d.tz, it)) return; save(); return draw(); } else if (d.hz) { CT.hazir(d.hz); ask = null; } else if (d.tp) return toplu(d.tp); else if (d.ct) ct = d.ct; else if (d.st) st = d.st; else if (d.mt) mt = d.mt; else if (d.qt) { if (d.qt === 'av' || d.qt === 'boss') return open('av', d.qt === 'av' ? 'defter' : 'boss'); qt = d.qt; qs = null; blm = null; } else if (d.qs) qs = d.qs; else if (d.mk) mk = d.mk;
  else if (d.avt) avt = d.avt; else if (d.avk) { AE.st.k = d.avk; AE.st.z = null; } else if (d.avz) AE.st.z = +d.avz; else if (d.avd) AE.st.d = d.avd; else if (d.krg) KR.bolum(d.krg);
  else if (d.avgo) { const { k, z } = AE.st; if (!AV.girilir(k, z)) return; close(); AV.basla(k, z); return; }
  else if (d.kla) KL.al(d.kla); else if (d.klb) KL.birak(); else if (d.klgit) { const p = KL.hedef(); close(); G.mark = [...p, 'Kelle ilanı']; autoGo(p); return; }
  else if (d.dku) AE.st.u = +d.dku; else if (d.dok) { if (!AV.dok(AE.st.u)) return void play('no'); }
  else if (d.bl != null) blm = d.bl === '' || +d.bl === blm ? null : +d.bl; else if (d.ysk) ysk = d.ysk; else if (d.tls) tl = +d.tls;
  else if (d.git2) { S.trk = d.git2; UI.quest(); save(); close(); return UI.walk(); }
  else if (d.gor) { const a = QS.active().find((o) => o.q.id === d.gor), t = a && QS.targetOf(a); if (!t) return; open('map'); return HR.see(...t); }
  else if (d.npc) { const n = G.npcs.find((o) => o.k === d.npc); if (!n) return UI.toast('Bu kişi başka bir diyarda'); close(); const p = [n.x, n.z]; G.mark = [...p, npcN(d.npc)]; autoGo(p); return; }
  else if (d.bz != null) bz = d.bz; else if (d.itb) { if (!IT.odulAl(d.itb)) play('no'); } else if (d.ks) ks = +d.ks; else if (d.ksal) { if (IT.sec(ks)) ks = -1; else { play('no'); UI.toast('Çantanda yer aç'); } }
  else if (d.trk) { S.trk = d.trk; UI.quest(); save(); } else if (d.drop) QS.abandon(d.drop);
  else if (d.ct2) return QS.claimContract(+d.ct2); else if (d.ach) return QS.claimAch(d.ach); else if (d.hunt) return claim(d.hunt); else if (d.title) { S.title = d.title; save(); }
  else if (d.tier) tier = Math.max(1, Math.min(30, S.rift + 1, tier + +d.tier));
  else if (d.coat) { const i = +d.coat, a = S.at, [n, , g] = BN.COATS[i]; a.k ??= [0]; if (!a.k.includes(i)) { if (S.gold < g) return; S.gold -= g; a.k.push(i); play('coin'); UI.toast(`${n} don açıldı`); } a.c = i; BN.recoat().then(() => UI.sync()); save(); UI.sync(); }
  else if (d.hi) { if (!HI.buy(+d.hi)) return; return draw(); }
  else if (d.harf) { HR.toggle(d.harf); saveSettings(); } else if (d.see) { HR.see(...d.see.split(',').map(Number)); return play('ui'); }
  else if (d.gq) { const [k, n] = d.gq.split('.'); if (k === 'motor') return void motorSec(+n); if (k === 'mevsim') settings.mevsim = +n; else GQ.set(k, +n); saveSettings(); }
  else if (d.ye) { if (!AS.eat(d.ye)) return; play('potion'); return draw(); }
  else if (d.yr) { const [k, v] = d.yr.split('.'); if (!YT.pick(k, v)) return; play('equip'); save(); return draw(); }
  else if (d.kr) KR.bak(d.kr); else if (d.krk) { if (!KR.degis(d.krk)) return; play('equip'); save(); UI.sync(); return draw(); }
  else if (d.ktp) { if (KP.oku(d.ktp) == null) play('no'); return draw(); }
  else if (d.dal) { const [k, v] = d.dal.split('.'); if (!YT.buyut(k, v)) return; play('level'); save(); return draw(); }
  else if (d.renk) { setDye(+d.renk); play('equip'); }
  else if (d.dly) { DL.ac(d.dly); play('ui'); } else if (d.dlp != null) DL.tak(d.dlp); else if (d.kn) { KN.pick(d.kn); play('equip'); save(); } else if (d.look) { if (d.look !== (S.look || 'savasci')) { setHero(d.look); play('equip'); } }
  else if (d.ust) { if (!US.ver(d.ust)) return; restat(); play('level'); save(); return draw(); }
  else if (d.pt) { if (S.pts < 1 || S.tree[d.pt] >= 10) return; S.pts--; S.tree[d.pt]++; restat(); play('level'); save(); return draw(); }
  else if (d.do) { if (DO[d.do](it)) return; save(); return draw(); }
  else return; play('ui'); draw();
}
function onSet(e) { const t = e.target, k = t.dataset.set; if (t.dataset.til != null) return TZ.tilsimli(t.checked); if (!k) return; settings[k] = t.type === 'checkbox' ? t.checked : +t.value; if (t.type === 'range') { t.nextElementSibling.textContent = '%' + settings[k]; t.style.setProperty('--v', settings[k]); } saveSettings(); if (k === 'size') DZ.apply(); if (k === 'tik') tik(); }
