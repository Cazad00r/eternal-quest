// Yeni pencerelerin görünümü: Borin'in zanaat tezgâhı, eşya yuvaları, Ash'in sayfası ve Elara'nın araştırmaları.
// panel.js bu görünümleri yerleştirir, düğmeler data-tz alanından isle() içine gelir.
import * as D from './data.js';
import { AILE, KUSAM, TAS, ROMA } from './malzeme.js';
import * as DG from './denge.js';
import { G, itemOf, autoGo } from './game.js';
import { itemStat, itemName, itemLvl, rarOf } from './esya.js';
import * as OC from './ocak.js';
import * as MD from './maden.js';
import * as ZN from './zanaat.js';
import * as AR from './arastir.js';
import * as YD from './yoldas.js';
import * as UI from './ui.js';
import { play } from './audio.js';
import { img, ic, nf, SN, COL, close } from './panel.js';

let tr = null, yeni = null, mt = null, kac = 1, tilk = true, son = null; // seçili tarif, az önce dövülen eşya, ocakta seçili maden ve kaç külçe, tılsım kullanılsın mı, son çekicin sonucu
const RC = (id) => D.RARITY[D.ITEMS[id].r].color, S = () => G.S, sn = (t) => (t >= 60 ? `${Math.ceil(t / 60)} dakika` : `${Math.ceil(t)} saniye`);
const bedel = (L) => `<p class="cost">${L.filter(([, n]) => n).map(([k, n]) => `<span class="${S()[k] < n ? 'dn' : ''}">${ic(k, COL[k])}${nf(n)}</span>`).join('')}</p>`;
// Gereken malzemeler: elindeki ve gereken; eksik olan, onu veren yaratığa götürür
// Eksik olanın yolu: külçe ocağa, cevher damara, malzeme yaratığa götürür. [dokunuş, düğme yazısı, açıklama]
const kademesi = (k) => DG.MADEN.findIndex((m) => k === m.k + '_k');
function yolu(k) {
  if (kademesi(k) >= 0) return [`ocak.${kademesi(k)}`, 'Erit', "Borin'in ocağında cevherden eritilir"];
  if (k === 'tilsim') return ['ocak.', 'Ocak', "Borin'in ocağında yapılır"]; if (k === 'kivilcim') return [null, '', 'Boss avı sandıkları, kelle ilanları, tılsımlı yarık ve on dördüncü seviyeden sonra bosslar bırakır']; if (k === 'muhur') return [null, '', "Boss'lar ve seçkin yaratıklar bırakır"];
  const y = ZN.avYeri(k); if (!y) return [null, '', AILE[k]?.[1] || '']; return y.kaz ? [`av.${k}`, 'Kaz', y.us > MD.usta() ? `${y.us}. kazma ustalığı gerekir` : y.ad] : [`av.${k}`, 'Avla', `${y.ad}, seviye ${y.lv}`];
}
const gerek = (m) => `<div class="mlz">${Object.entries(m).map(([k, n]) => { const v = ZN.sayi(k), ok = v >= n, [tz, ad, yz] = ok ? [] : yolu(k); return `<${tz ? `button data-tz="${tz}"` : 'div'} class="${ok ? 'ok' : ''}"><span class="cell" style="--c:${ok ? '#4fb75d' : '#5a4a3a'}">${img(k)}</span><span><b>${D.MATS[k].name}</b><small>${ok ? 'hazır' : yz}</small></span><em class="${ok ? 'up' : 'dn'}">${nf(v)}/${n}</em>${tz ? `<u>${ad}</u>` : ''}</${tz ? 'button' : 'div'}>`; }).join('')}</div>`;
export const avla = (k) => { const y = ZN.avYeri(k); if (!y) return; G.mark = [...y.at, y.ad]; close(); autoGo(y.at); UI.toast(y.kaz ? `${y.ad} seni bekliyor` : `${y.ad} avına çıkıyorsun: ${D.MATS[k].name}`); return 1; };
// Kendiliğinden azalan süre: panel.js her saniye yeniler, bitince pencereyi baştan çizer
const sayac = (j) => `<b class="say" data-son="${Date.now() + OC.kalan(j) * 1000}">${OC.sureYazi(OC.kalan(j))}</b>`;
// Borin'in güveni: sonraki basamağa ne kaldığı
function guvenV() { const u = S().ock.u, r = OC.rutbe(), a = DG.RUTBE[r], b = DG.RUTBE[r + 1]; return `<div class="guv" style="--p:${b ? (u - a[1]) / (b[1] - a[1]) : 1}"><span><b>${a[0]}</b><small>${b ? `Borin sana +${a[2]} basamağına kadar dövüyor. "${b[0]}" olunca +${b[2]}` : 'Borin sana en yüksek basamağı bile dövüyor'}</small></span><em>${b ? `${u}/${b[1]}` : '✓'}</em></div>`; }

// ---------- Güçlendirme ----------
const karsi = (n, it) => Object.keys(SN).map((k) => { const a = itemStat(n, k), b = itemStat(it, k); if (!a) return ''; const f = Math.round((a - b) * 10) / 10; return `<li><span>${SN[k]}</span><b>${nf(a)}</b><em class="up">${f > 0 ? `▲ ${nf(f)}` : ''}</em></li>`; }).join('');
export function gucV(it) {
  const O = S().ock.o; if (!it) return `<section class="det tz"><h3>Örs hazır</h3><div class="orta" data-sc="gdet"><p class="mute">Güçlendirmek için bir eşya seç. Her basamak eşyanın ana değerlerini yükseltir.</p><p class="mute">İlk üç basamak hemen ve kesin tutar. Sonrasında çelik örste bekler, bekleme sürerken oynamaya devam edersin. Tutmayan her deneme bir sonrakinin şansını artırır.</p></div></section>`;
  const j = OC.is(it), one = (x) => `<span class="cell r${rarOf(x)}" style="--c:${D.RARITY[rarOf(x)].color}">${img(x.id)}<i>+${x.up}</i></span>`, bas = `<div class="it gb" style="--c:${D.RARITY[rarOf(it)].color}">${one(it)}<div><h3>${itemName(it)}</h3><p>${it.up >= DG.UP_MAX ? 'En yüksek basamakta' : `+${it.up} basamağından +${it.up + 1} basamağına`}</p></div></div>`, msj = son?.u === it.u ? `<p class="msg ${son.ok ? 'up' : 'dn'}">${son.yazi}</p>` : '';
  if (it.up >= DG.UP_MAX) return `<section class="det tz">${bas}<div class="orta" data-sc="gdet">${msj}<ul class="st iki">${karsi(it, it)}</ul><p class="lore">Borin çekicini bıraktı. Buna eklenecek bir şey kalmadı.</p></div></section>`;
  if (j) { const k = OC.kalan(j); return `<section class="det tz">${bas}<div class="orta" data-sc="gdet"><p>${k ? 'Çelik örste soğuyor. Süre oyun kapalıyken de işler, eşyanı bu sırada kullanabilirsin.' : 'Çelik kıvamında. Son çekici sen vuracaksın.'}</p><p class="gsn"><span>Tutma şansı</span><b>%${Math.round(j.h * 100)}</b></p>${j.ti ? '<p class="mute">Bekçi Tılsımı takılı: tutmazsa artı düşmez.</p>' : ''}</div><footer class="alt"><div class="dov"><p class="cost">${k ? sayac(j) : 'Hazır'}</p><button class="go" data-tz="vur" ${k ? 'disabled' : ''}>Son çekici vur</button></div></footer></section>`; }
  const c = OC.bedel(it), e = OC.engel(it), tv = ZN.sayi('tilsim'), n = { ...it, up: it.up + 1 };
  return `<section class="det tz">${bas}<div class="orta" data-sc="gdet">${msj}<div class="gsr"><p class="gsn"><span>Tutma şansı</span><b class="${c.sans < 0.4 ? 'dn' : 'up'}">%${Math.round(c.sans * 100)}</b></p><p class="gsn"><span>Örste</span><b>${c.s ? OC.sureYazi(c.s) : 'hemen'}</b></p><p class="gsn"><span>Tutmazsa</span><b class="${c.duser ? 'dn' : ''}">${c.sans >= 1 ? 'kesin tutar' : c.duser ? 'bir artı iner' : 'eşya sağlam'}</b></p></div>${gerek(c.m)}${c.duser ? `<label class="chk"><span><b>Bekçi Tılsımı tak</b><small>${tv ? `${tv} tane var. Tutmazsa artı düşmez, tılsım kırılır` : 'Hiç yok. Ocak sekmesinde yapılır'}</small></span><input type="checkbox" data-til ${tv && tilk ? 'checked' : ''} ${tv ? '' : 'disabled'}></label>` : ''}<ul class="st iki">${karsi(n, it)}</ul></div>
    <footer class="alt">${e ? `<p class="ozet dn">${e}.</p>` : ''}<div class="dov">${bedel([['gold', c.gold], ['dust', c.dust]])}<button class="go" data-tz="guc" ${e ? 'disabled' : ''}>${c.s ? 'Örse koy' : `+${it.up + 1} yap`}</button></div></footer></section>`;
}
export const orsV = () => { const O = S().ock.o; return guvenV() + (O.length ? `<div class="orsl">${O.map((j) => { const it = itemOf(j.u); return it ? `<button data-it="${it.u}"><span class="cell r${rarOf(it)}" style="--c:${D.RARITY[rarOf(it)].color}">${img(it.id)}</span><span><b>${itemName(it)}, +${j.up + 1}</b><small>${OC.kalan(j) ? sayac(j) : '<i class="up">Son çekiç seni bekliyor</i>'}</small></span></button>` : ''; }).join('')}</div>` : ''); };

// ---------- Ocak ----------
export function ocakV() {
  const F = OC.gozler(), us = MD.usta(); mt ??= Math.max(0, DG.MADEN.findLastIndex((m, i) => MD.acik(i) && DG.kademe(S().lvl) >= i)); const m = DG.MADEN[mt], ey = OC.enCok(mt), n = Math.max(1, Math.min(kac, Math.max(1, ey))), c = DG.erit(mt, n), ks = DG.kulce(mt), cv = DG.cevher(mt), bosta = S().ock.f.length < DG.goz(OC.rutbe()), tb = OC.tilsimBedel(), tok = S().gold >= tb.gold && S().dust >= tb.dust && ZN.yeter(tb.m), var_ = OC.cevherSay(mt);
  const ist = { [cv]: c.ham }; if (mt) ist[DG.kulce(mt - 1)] = c.alt; const say = (k) => (k === 'iron' ? S().iron : ZN.sayi(k));
  const sat = Object.entries(ist).map(([k, q]) => { const v = say(k), ok = v >= q, [tz, ad, yz] = ok ? [] : yolu(k); return `<${tz ? `button data-tz="${tz}"` : 'div'} class="${ok ? 'ok' : ''}"><span class="cell" style="--c:${ok ? '#4fb75d' : '#5a4a3a'}">${k === 'iron' ? ic('iron', COL.iron) : img(k)}</span><span><b>${D.MATS[k].name}</b><small>${ok ? 'hazır' : yz}</small></span><em class="${ok ? 'up' : 'dn'}">${nf(v)}/${q}</em>${tz ? `<u>${ad}</u>` : ''}</${tz ? 'button' : 'div'}>`; }).join('');
  return `<section class="det tz"><div class="it" style="--c:${m.c}"><span class="cell" style="--c:${m.c}">${img(ks)}</span><h3>${D.MATS[ks].name}</h3><p>${nf(ZN.sayi(ks))} tane var, bir külçe ${OC.sureYazi(m.s)}</p></div>
    <div class="orta" data-sc="odet"><div class="seg kac">${[1, 5, DG.YIGIN].map((q) => `<button data-tz="kac.${q}" class="${n === Math.min(q, Math.max(1, ey)) && (kac === q) ? 'on' : ''}">${q} külçe</button>`).join('')}</div><div class="mlz">${sat}</div><p class="mute kucuk">${mt ? `Damarları: ${MD.nerede(mt).join(', ') || 'öteki kıtada'}.` : `Damarları: ${MD.nerede(0).slice(0, 4).join(', ')}. Eşya parçalamak da demir cevheri verir.`}${us < m.us ? ` Kazmak için ${m.us}. kazma ustalığı gerekir.` : ''}</p></div>
    <footer class="alt"><div class="dov">${bedel([['gold', c.gold]])}<button class="go" data-tz="erit" ${bosta && ey >= 1 ? '' : 'disabled'}>${!bosta ? 'Ocak dolu' : ey >= 1 ? `${n} külçe erit, ${OC.sureYazi(c.s)}` : var_ < m.ham ? 'Cevher eksik' : 'Eksiklerin var'}</button></div></footer></section>
    <section class="pane" data-sc="opan"><div class="goz">${F.map((j, i) => { if (!j) return i < DG.goz(OC.rutbe()) ? '<div class="bos"><b>Boş göz</b><small>Soldan maden seç</small></div>' : ''; const p = OC.piskin(j), q = DG.kulce(j.t); return `<div style="--c:${DG.MADEN[j.t].c}"><span class="cell" style="--c:${DG.MADEN[j.t].c}">${img(q)}<i>${j.n}</i></span><span><b>${D.MATS[q].name}</b><small>${p >= j.n ? '<i class="up">Hepsi pişti</i>' : `${p ? `${p} hazır, ` : ''}${sayac(j)}`}</small></span><button class="${p ? 'go' : ''}" data-tz="al.${i}" ${p ? '' : 'disabled'}>Al</button></div>`; }).join('')}</div>
    <h3>Madenler <small>kazma ustalığı ${us}</small></h3><div class="prog" style="--p:${MD.usPay()}"></div><div class="mdn">${DG.MADEN.map((q, i) => `<button data-tz="mt.${i}" class="${i === mt ? 'sel' : ''}${us < q.us ? ' uzak' : ''}" style="--c:${q.c}"><span class="cell" style="--c:${q.c}">${img(DG.kulce(i))}</span><span><b>${q.ad}</b><small>${nf(OC.cevherSay(i))} cevher, ${nf(ZN.sayi(DG.kulce(i)))} külçe</small></span></button>`).join('')}</div>
    <h3>Bekçi Tılsımı <small>${ZN.sayi('tilsim')} tane</small></h3><p class="mute">+7 ve üstünde dövülen eşyaya takılır. Çekiç tutmazsa artı düşmez, tılsım kırılır.</p>${gerek(tb.m)}<div class="dov">${bedel([['gold', tb.gold], ['dust', tb.dust]])}<button class="${tok ? 'go' : ''}" data-tz="tilsim" ${tok ? '' : 'disabled'}>Tılsım yap</button></div><h3>Borin'in güveni</h3>${guvenV()}<p class="mute">Ondan her aldığın külçe, örse koyduğun her iş güveni artırır. Tutmayan çekiç de sayılır.</p></section>`;
}
// Ustanın sekmesinden başka yerde eksik külçeye dokununca
export const metal = (t) => { mt = t === '' ? mt : +t; };

// ---------- Zanaat ----------
export function zanaatV() {
  const L = ZN.tarifler().sort((a, b) => D.ITEMS[a.id].lvl - D.ITEMS[b.id].lvl), t = L.find((q) => q.k === tr) || L.find(ZN.olur) || L.filter((q) => D.ITEMS[q.id].lvl <= S().lvl).pop() || L[0], d = D.ITEMS[t.id], cur = itemOf(S().eq[d.slot]), n = { id: t.id, lvl: Math.max(d.lvl, S().lvl), r: d.r, up: 0 }, low = d.lvl > S().lvl; tr = t.k;
  const st = Object.keys(SN).map((k) => { const a = itemStat(n, k), b = cur ? itemStat(cur, k) : 0; if (!a) return ''; const f = Math.round((a - b) * 10) / 10; return `<li><span>${SN[k]}</span><b>${nf(a)}</b><em class="${f > 0 ? 'up' : 'dn'}">${f ? `${f > 0 ? '▲' : '▼'} ${nf(Math.abs(f))}` : ''}</em></li>`; }).join('');
  return `<section class="det tz"><div class="it" style="--c:${RC(t.id)}"><span class="cell r${d.r}" style="--c:${RC(t.id)}">${img(t.id)}</span><h3>${d.name}</h3><p>${D.RARITY[d.r].name} ${D.SLOTS[d.slot].toLocaleLowerCase('tr')}, yalnız burada dövülür</p></div>
    <div class="orta" data-sc="zdet">${gerek(t.m)}<ul class="st iki">${st}</ul><p class="lore">${d.text}</p></div>
    <footer class="alt">${yeni ? `<p class="ozet"><b class="up">${D.ITEMS[yeni].name} çantanda.</b></p>` : ''}<div class="dov">${bedel([['gold', t.gold], ['iron', t.iron], ['dust', t.dust]])}<button class="go" data-tz="dov.${t.k}" ${ZN.olur(t) ? '' : 'disabled'}>${low ? `${d.lvl}. seviye gerekir` : ZN.yeter(t.m) ? 'Döv' : 'Malzeme eksik'}</button></div></footer></section>
    <section class="pane" data-sc="zbag"><p class="mute">Yaratıkların malzemesi ve ocakta eritilen külçeyle, başka yerde bulunmayan eşyalar dövülür. Eksik olana dokun, yolu gösterilir.</p><div class="cells wide">${L.map((q) => { const e = D.ITEMS[q.id], ok = ZN.olur(q), va = Object.entries(q.m), h = va.reduce((s, [k, m]) => s + Math.min(m, ZN.sayi(k)), 0), al = va.reduce((s, [, m]) => s + m, 0); return `<button class="tar${q.k === t.k ? ' sel' : ''}${e.lvl > S().lvl ? ' uzak' : ''}" data-tz="sec.${q.k}"><span class="cell r${e.r}" style="--c:${RC(q.id)}">${img(q.id)}</span><span><b style="color:${RC(q.id)}">${e.name}</b><small>${ok ? '<i class="up">Dövülebilir</i>' : `Sv ${e.lvl}, malzeme ${h}/${al}`}</small></span></button>`; }).join('')}</div></section>`;
}
// Malzeme ve taş ayrıntısı
export const kaynak = (k) => { if (D.MATS[k].mdn) { const [tz, ad, yz] = yolu(k); return [`<p class="src">${yz}.</p>`, tz ? `<div class="dug"><button class="go" data-tz="${tz}"><b>${ad === 'Kaz' ? 'Damara git' : ad === 'Avla' ? 'En yakın Kristal Taşı\'na git' : "Borin'in ocağına git"}</b></button></div>` : '']; }
  if (AILE[k]) { const y = ZN.avYeri(k), T = ZN.tarifler().filter((t) => t.m[k]); return [`<p class="src">Bırakan: ${[...new Set(AILE[k][2].map((m) => D.ENEMIES[m].name))].join(', ')}</p><p class="src">Kullanıldığı tarif: ${T.map((t) => `${D.ITEMS[t.id].name} (${t.m[k]})`).join(', ') || 'henüz yok'}</p>`, y ? `<div class="dug"><button class="go" data-tz="av.${k}"><b>${y.ad} avla</b><small>seviye ${y.lv}</small></button></div>` : '']; }
  const n = ZN.sonraki(k), v = ZN.sayi(k); return [`<p class="src">Güçlü yaratıklardan ve yarık efendilerinden düşer. Çantanda yuvalı bir eşya seçip "Yuva" sekmesinden tak.</p>`, n ? `<div class="dug"><button class="${v > 2 ? 'go' : ''}" data-tz="bir.${k}" ${v > 2 ? '' : 'disabled'}><b>3 tanesini birleştir</b><small>${nf(ZN.birBedel(k).gold)} altın, ${ZN.birBedel(k).dust} toz${ZN.birSans(k) < 1 ? `, şans %${Math.round(ZN.birSans(k) * 100)}` : ''} (${v}/3)</small></button></div>` : '']; };

// ---------- Yuva sekmesi ----------
const tasYazi = (t) => { const { v, y } = ZN.deger(t); return `${y} +%${nf(v)}`; };
export function yuvaV(it) {
  const Y = it.s || [], mx = ZN.enCok(it), c = ZN.acmaBedeli(it), ok = S().gold >= c.gold && S().dust >= c.dust && ZN.yeter(c.m), [kk, kn] = Object.entries(c.m)[0], L = Object.keys(TAS).filter((t) => ZN.sayi(t)).sort((a, b) => TAS[b].i - TAS[a].i), bos = Y.includes('');
  return `<div class="yuv">${Y.map((t, i) => (t ? `<button data-tz="sok.${i}" style="--c:${TAS[t].c}" aria-label="${D.MATS[t].name}, çıkar"><span>${img(t)}</span><b>${tasYazi(t)}</b><small>Çıkar: ${nf(ZN.sokBedeli(it, i))} altın</small></button>` : '<div class="bos"><span></span><b>Boş yuva</b><small>Aşağıdan taş seç</small></div>')).join('')}${Y.length < mx ? `<button class="ac" data-tz="ac" ${ok ? '' : 'disabled'}><span>+</span><b>Yuva aç</b><small>${nf(c.gold)} altın, ${c.dust} toz, ${ZN.sayi(kk)}/${kn} ${D.MATS[kk].name}</small></button>` : ''}</div>
    <h4>RUH TAŞLARIN</h4>${L.length ? `<div class="taslar">${L.map((t) => `<button data-tz="tak.${t}" style="--c:${TAS[t].c}" ${bos ? '' : 'disabled'}><span class="cell" style="--c:${TAS[t].c}">${img(t)}<i>${ZN.sayi(t)}</i></span><span><b>${D.MATS[t].name}</b><small>${tasYazi(t)}</small></span></button>`).join('')}</div>` : '<p class="mute kucuk">Henüz ruh taşın yok. Seçkin yaratıklar ve efendiler bırakır.</p>'}<p class="mute kucuk">Çıkarılan taş bozulmaz. ${D.RARITY[rarOf(it)].name} eşyada en çok ${mx} yuva olur.</p>`;
}
export const noktalar = (it) => (it.s?.length ? `<q>${it.s.map((t) => `<b${t ? ` style="background:${TAS[t].c}"` : ''}></b>`).join('')}</q>` : '');

// ---------- Ash ----------
const parca = (k, borin) => { const n = S().dmn[k], q = KUSAM[k][n], ad = k === 't' ? 'Tasma' : 'Zırh', e = n ? KUSAM[k][n - 1] : null; return `<div class="kus"><h4>${ad.toLocaleUpperCase('tr')}</h4><p><b>${e ? e[0] : 'Henüz yok'}</b>${e ? ` <span class="mute">${e[1]}</span>` : ''}</p>${q ? `<div class="sira"><p>Sıradaki: <b style="color:var(--gold)">${q[0]}</b> <span class="mute">${q[1]}</span></p>${gerek(q[2])}<div class="dov">${bedel([['gold', q[4]], ['iron', q[3]]])}${borin ? `<button class="go" data-tz="kus.${k}" ${ZN.yeter(q[2]) && S().gold >= q[4] && S().iron >= q[3] ? '' : 'disabled'}>Döv ve tak</button>` : '<button data-tz="borin">Demirci dövsün</button>'}</div></div>` : '<p class="up">En iyisini takıyor.</p>'}</div>`; };
export function dumanV(borin) {
  if (!YD.own()) return `<section class="pane tekli"><h3>Ash henüz yanında değil</h3><p class="lore">Avcı Flint'in "Kapandaki Kangal" görevini bitirince Ash seninle gelir. Onun tasmasını ve zırhını burada dövdürürsün.</p></section>`;
  const l = YD.sev(), e = YD.EN, k = YD.kalan(), alt = l >= 5 ? (k > 0 ? `Seni yeniden kaldırabilmesi için ${sn(k)} dinlenmeli.` : 'Düşersen seni kaldırmaya hazır.') : '';
  const bas = `<h3>Ash, seviye ${l}</h3><div class="prog" style="--p:${YD.pay()}"></div><p class="mute">${l >= e ? 'En yüksek seviyede.' : 'Birlikte dövüştükçe büyür. Ölmez, yemek istemez.'} ${alt}</p>`;
  const hun = `<ul class="bond">${YD.HUNER.map(([n, a, t]) => `<li class="${l >= n ? 'on' : ''}"><b>${a}</b><span>${l >= n ? t : `${n}. seviyede açılır`}</span></li>`).join('')}</ul>`;
  return borin ? `<section class="hero"><canvas id="doll" data-dog width="460" height="420" aria-label="Ash, sürükleyerek döndür"></canvas><div>${bas}</div></section><section class="pane" data-sc="dmn">${parca('t', 1)}${parca('z', 1)}</section>` : `${bas}${hun}${parca('t')}${parca('z')}`;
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
  const [k, v] = s.split('.'), no = (t) => { if (t) UI.toast(t); play('no'); return 0; }; if (k !== 'sec' && k !== 'dov') yeni = null; if (k !== 'vur') son = null;
  if (k === 'av') return avla(v);
  if (k === 'sec') { tr = v; yeni = null; play('ui'); }
  else if (k === 'dov') { const q = ZN.dov(ZN.tarifler().find((t) => t.k === v)); if (!q) return no(); yeni = q.id; UI.sync(); }
  else if (k === 'bir') { const n = ZN.birlestir(v); if (!n) return no('Taş, altın ya da toz eksik'); if (n === 'kir') return no('Birleşmedi. İki taşın sağlam, sonraki denemenin şansı arttı'); play('efsun'); UI.toast(`${D.MATS[n].name} oluştu`); }
  else if (k === 'guc') { const e = OC.engel(it); if (e) return no(e); const r = OC.basla(it, tilk); if (r && r !== 'bekle') son = { ...r, u: it.u }; else if (r) UI.toast(`Çelik örste. ${OC.sureYazi(OC.kalan(OC.is(it)))} sonra son çekici vurursun`, 4200); }
  else if (k === 'vur') { const r = OC.vur(it); if (!r) return no(); son = { ...r, u: it.u }; UI.toast(r.yazi, 4600); }
  else if (k === 'mt') { mt = +v; kac = 1; play('ui'); }
  else if (k === 'kac') { kac = +v; play('ui'); }
  else if (k === 'erit') { if (!OC.erit(mt, Math.max(1, Math.min(kac, OC.enCok(mt))))) return no(); }
  else if (k === 'al') { if (!OC.al(+v)) return no(); }
  else if (k === 'tilsim') { if (!OC.tilsim()) return no(); }
  else if (k === 'tak') { const e = ZN.tak(it, v); if (e) return no(e); play('efsun'); UI.sync(); }
  else if (k === 'sok') { if (!ZN.sok(it, +v)) return no('Altının yetmiyor'); play('equip'); UI.sync(); }
  else if (k === 'ac') { if (!ZN.yuvaAc(it)) return no(); play('smith'); UI.sync(); }
  else if (k === 'kus') { if (!YD.kusan(v)) return no(); }
  else if (k === 'ver') { if (!AR.teslim(v)) return no(); }
  return 0;
}
export const tilsimli = (v) => { tilk = v; };
export const hazirTarif = () => ZN.tarifler().some(ZN.olur);
