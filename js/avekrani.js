// Av penceresi: Boss avı, Kelle ilanları ve Mistik Döküm. Yaratık defteri panel.js içindedir.
import * as D from './data.js';
import * as DG from './denge.js';
import { G } from './game.js';
import { itemName } from './esya.js';
import * as AV from './bossavi.js';
import * as DF from './defter.js';
import * as HZR from './hazir.js';
import * as KL from './kelle.js';
import * as LN from './lanet.js';
import * as BS from './boss.js';
import { ic, img, nf } from './panel.js';

const { min, round } = Math, yz = (v) => (v >= 0.1 ? `%${round(v * 100)}` : `%${(v * 100).toFixed(1).replace('.', ',')}`);
export const st = { k: null, z: null, u: null, d: 'odul' }; // seçilen boss, kademe, dökülecek eşya ve açık bilgi sekmesi
const yildizlar = (n) => `<u class="yld" aria-label="${n} yıldız">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</u>`;
/** Hazırlık çubukları: eksik kolun yanında ne yapılacağı yazar */
export function hazirV(l, uzun = false) {
  const q = HZR.kollar(l), z = HZR.enZayif(l), t = HZR.yuzde(l), c = t >= 88 ? 'iyi' : t >= 65 ? 'orta' : 'kotu';
  return `<div class="hzl ${c}"><p><b>Hazırlığın %${t}</b><span>${t >= 88 ? 'Donanımın bu seviyeye yetiyor' : `Eksik donanım yüzünden bosslar sana %${round((HZR.hasarK({ lvl: l, c: { boss: 1 } }) - 1) * 100)} fazla vurur`}</span></p>${Object.entries(HZR.KOL).map(([k, [i, n]]) => `<div class="${q[k] < 0.88 ? 'ek' : ''}">${ic(i === 'spark' ? 'ult' : i)}<b>${n}</b><i style="--p:${q[k].toFixed(2)}"></i><em>%${round(q[k] * 100)}</em>${uzun ? `<small>${q[k] < 0.88 ? `Gereken: ${HZR.ogut(k, l)}` : 'Yeterli'}</small>` : ''}</div>`).join('')}${uzun || t >= 88 ? '' : `<small class="ogt">Önce şunu tamamla: ${HZR.ogut(z, l)}</small>`}</div>`;
}
function bossV(ayrinti) {
  const L = AV.LISTE, hf = AV.haftalik(), k = (st.k = L.some((q) => q[0] === st.k) ? st.k : (L.find(([q]) => AV.acik(q)) || L[0])[0]), ac = AV.acik(k), y = AV.yildiz(k), z = (st.z = min(4, y, st.z ?? y)), c = D.ENEMIES[k], lv = AV.seviye(k, z), o = AV.odulu(k, z), hak = AV.hak(), ln = AV.lanetler(k, z), son = G.S.bvt?.[k]?.[z], yer = DF.home(k);
  const sol = L.map(([q, l]) => { const a = AV.acik(q); return `<button class="bk${q === k ? ' sel' : ''}${a ? '' : ' kap'}" data-avk="${q}"><b>${a ? D.ENEMIES[q].name : l <= G.S.lvl + 6 ? D.ENEMIES[q].name : 'Bilinmeyen'}</b>${a ? yildizlar(AV.yildiz(q)) : `<small>${l}. seviye</small>`}${q === hf ? '<em>Haftanın bossu</em>' : ''}</button>`; }).join('');
  const orta = ac ? st.d === 'odul' ? `<div class="avu"><canvas id="mobpic" data-k="${k}" width="300" height="240" aria-label="${c.name}"></canvas><ul class="st"><li><span>Seviye</span><b class="${lv > G.S.lvl + 2 ? 'dn' : ''}">${lv}</b></li><li><span>Sandıktan</span><b>${o.parca} eşya${o.kivilcim ? `, ${o.kivilcim} kıvılcım` : ''}</b></li><li><span>Efsanevi şansı</span><b class="r3y">${yz(o.efs)}</b></li><li><span>Mistik şansı</span><b class="r4y">${yz(o.mis)}</b></li></ul></div><p class="mute">Toplam ${AV.toplam()} yıldızın var: bosslara %${nf(round((AV.vurusK() - 1) * 1000) / 10)} fazla hasar verir, onlardan %${nf(round((1 - AV.zirhK()) * 1000) / 10)} az hasar alırsın.${son ? ` En hızlı avın: ${Math.floor(son / 60)} dakika ${son % 60} saniye.` : ''}</p>` : st.d === 'haz' ? hazirV(lv) : `<ul class="hml">${(BS.SIRA[k] || (c.boss ? ['damga', 'siginak'] : [])).map((h) => `<li style="--c:${BS.HAMLE[h][2]}"><b>${BS.HAMLE[h][0]}</b>${BS.HAMLE[h][1]}</li>`).join('') || '<li><b>Yalın güç</b>Ayrı bir hamlesi yok, vuruşları serttir</li>'}${ln.map((n) => `<li style="--c:${LN.LANET[n][2]}"><b>${LN.LANET[n][0]}</b>${LN.LANET[n][3]}</li>`).join('')}</ul>`
    : `<div class="avu"><canvas id="mobpic" data-k="${k}" width="300" height="240" class="kar" aria-label="Kilitli boss"></canvas><p>Bu boss ile önce dünyada karşılaş ve onu bir kez yen. Sonra av olarak beş kademede yeniden çağırabilirsin.</p></div><p class="mute">Yeri: ${yer.zone}, seviye ${yer.a}</p>`;
  const alt = ac ? `<div class="avr"><div class="kdm" role="group" aria-label="Kademe">${AV.ROMA.map((r, i) => `<button data-avz="${i}" class="${i === z ? 'on' : ''}" ${i > y ? 'disabled' : ''} aria-label="${i + 1}. kademe">${i > y ? ic('lock') : r}</button>`).join('')}</div><button class="go" data-avgo="1">Ava çık</button></div>` : yer.at ? `<button class="go" data-ev="${yer.at.map((v) => v.toFixed(1))}" data-n="${c.name}">Oraya yürü</button>` : '';
  return [`<p class="hakk">${ic('chestbox')}<span><b>${hak} dolu sandık hakkın var</b><small>Her gün üç hak gelir, altıya kadar birikir. İlk geçilen kademe hak harcamaz.</small></span></p><div class="bks">${sol}</div>`, ayrinti(`<div class="tbas"><h3>${ac || taban(k) <= G.S.lvl + 6 ? c.name : 'Bilinmeyen'}</h3></div>${ac ? `<nav class="sub dar">${[['odul', 'Ganimet'], ['haz', 'Hazırlık'], ['ham', 'Hamleleri']].map(([q, n]) => `<button data-avd="${q}" class="${st.d === q ? 'on' : ''}">${n}</button>`).join('')}</nav>` : ''}`, orta, alt)];
}
const taban = AV.taban;
function kelleV(ayrinti) {
  const q = KL.durum(), L = KL.ilanlar(), on = q.s > 0;
  const sol = on ? `<div class="kls on"><h3>${q.s === 2 ? `${KL.ad()}, azılı ${D.ENEMIES[q.k].name}` : D.ENEMIES[q.k].name}</h3><p>${KL.yazi()}</p><div class="prog" style="--p:${q.s === 2 ? 1 : q.n / DG.KELLE.av}"></div><div class="acts"><button class="go" data-klgit="1">${q.s === 2 ? 'Azılının yerine git' : 'Avlanmaya git'}</button><button data-klb="1">İlanı bırak</button></div></div>`
    : L.map((o) => `<div class="kls"><h3>${o.ad}</h3><p>${o.yer}, seviye ${o.lv}</p><button class="go" data-kla="${o.k}" ${q.h ? '' : 'disabled'}>İlanı al</button></div>`).join('');
  return [`<p class="hakk">${ic('scroll')}<span><b>${q.h} ilan hakkın var</b><small>Her gün üç ilan gelir, dokuza kadar birikir. Bir gün giremezsen hakkın yanmaz.</small></span></p>${sol}`,
    ayrinti('<div class="tbas"><h3>Kelle ilanı nasıl işler?</h3></div>', `<ol class="adm"><li>Bir ilan al. Yaratığın yeri görev panelinde yazar.</li><li>O türden ${DG.KELLE.av} yaratık avla. Oto avda yendiklerin de sayılır.</li><li>Türün azılısı ortaya çıkar. İki ya da üç laneti vardır, hazırlıklı git.</li></ol><h4>ÖDÜL</h4><p>İki seçme eşya, iki efsun taşı ve bir kese altın. On dördüncü seviyeden sonra Mistik Kıvılcım da düşer. Her üçüncü kelle bir Efendi Mührü getirir.</p><p class="mute">Bugüne kadar aldığın kelle: ${G.S.stat.kelle || 0}</p>`, '')];
}
function dokumV(ayrinti) {
  const L = AV.dokumler(), it = L.find((i) => i.u === st.u) || L[0], K = AV.dokumKosul(), ok = AV.dokumHazir(); st.u = it?.u ?? null;
  const ic2 = { kivilcim: 1, muhur: 1 };
  return [`<h3>Dökülecek eşya</h3><p class="mute">Kuşandığın Efsanevi eşyalar burada görünür. Döküm eşyanın artısını, efsunlarını ve ruh taşlarını korur.</p><div class="vit">${L.map((i) => `<button data-dku="${i.u}" class="${i === it ? 'sel' : ''}" style="--c:${D.RARITY[3].color}"><span class="cell r3" style="--c:${D.RARITY[3].color}">${img(i.id)}</span><span><b style="color:${D.RARITY[3].color}">${itemName(i)}${i.up ? ` +${i.up}` : ''}</b><small>${D.SLOTS[D.ITEMS[i.id].slot]}</small></span></button>`).join('') || '<p>Üstünde Efsanevi bir eşya yok. Boss avında yüksek kademeler Efsanevi bırakır.</p>'}</div><p class="lore">En uzun yol budur. Sağdaki koşulların hepsi dolunca eşyan Mistik olur, bu yol şansa bakmaz.</p><p class="mute">Kıvılcım; boss avında, kelle ilanlarında, tılsımlı yarıkta ve haftalık kasada birikir. Mistik eşya bosslardan çok küçük bir olasılıkla da düşer, uzun süre düşmezse bu olasılık artar.</p>`.replace('<div class="vit"><p>', '<div><p>'),
    ayrinti('<div class="tbas"><h3>Mistik Döküm</h3></div>', `<ul class="ksl">${K.map(([k, n, v, g]) => `<li class="${v >= g ? 'on' : ''}">${ic2[k] ? img(k) : ic(k === 'up' ? 'up' : k)}<span>${n}</span><b>${nf(min(v, g))} / ${nf(g)}</b><i style="--p:${min(1, v / g).toFixed(3)}"></i></li>`).join('')}</ul>`, `<button class="go" data-dok="1" ${ok && it ? '' : 'disabled'}>${it ? (ok ? 'Mistik yap' : 'Koşullar dolmadı') : 'Efsanevi eşya gerekir'}</button>`)];
}
export const gorunum = (s, ayrinti) => ({ boss: bossV, kelle: kelleV, dokum: dokumV }[s](ayrinti));
