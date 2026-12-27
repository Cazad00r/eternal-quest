// Yaratık kartları: her türün çok nadir düşen resimli bir kartı vardır. Beş kartlık deste kurulur, yan yana gelen kartlar birlikte ek güç verir.
import * as A from './audio.js';
import * as D from './data.js';
import { KINDS, isBig } from './defter.js';
import { G, heal, restat, mobPic, stun, save } from './game.js';
import { kalkan } from './yetenek.js';
import * as EL from './element.js';

const { random, min, max, round, hypot } = Math;
export const YER = 5, YILDIZ = [1, 3, 7]; // 1, 2 ve 3 yıldız için gereken kart sayısı
const YAZI = { ap: 'saldırı', hv: 'can', dp: 'savunma', crit: 'kritik şansı', spd: 'hareket hızı', ls: 'can çalma', cdr: 'bekleme süresi', gf: 'altın', cd: 'kritik hasarı', el: 'seçkinlere hasar', xp: 'deneyim', dr: 'hasar azaltma', en: 'enerji yenilenmesi' };
const G0 = { ap: 1.6, hv: 2.2, dp: 2.2, crit: 1.2, spd: 1.6, ls: 0.35, cdr: 1.6, gf: 5, cd: 5, el: 2.5, xp: 3, dr: 0.9, en: 0.35 };
// tür > kartın verdiği nitelikler
const NIT = {
  boar: 'hv', wolf: 'spd', crab: 'dp', scout: 'gf', guard: 'dr', shaman: 'xp', shroom: 'hv', skel: 'ap', skelm: 'cdr', spider: 'crit', golem: 'dp', frostw: 'spd', iceg: 'dr', imp: 'ap', bandit: 'cd', archer: 'crit', leech: 'ls', karkurt: 'spd', yagmurcu: 'en', firtina: 'en', kardev: 'hv dr', toad: 'hv', drowned: 'dp', witch: 'cdr', root: 'dp', wisp: 'cdr', bat: 'ls', shadow: 'cd',
  stag: 'xp spd', alpha: 'crit spd', chief: 'gf ap', queen: 'crit cd', king: 'hv ls', warden: 'dp dr', lord: 'ap cd', cehennem: 'ap dp', boss: 'hv dp',
  kehgolem: 'dr', kehyengec: 'dp', titan: 'dp hv', morsoval: 'ap', moragci: 'cd', dokumaci: 'crit cdr', derinci: 'hv', dalgaruh: 'en', gelgit: 'dr en', suskun: 'el', suskunok: 'crit', suskunrah: 'xp', sahte: 'el cd', aldric: 'ap ls', unutulan: 'el', nharos: 'ap crit',
  sazpusu: 'crit', fenerci: 'en', tuzheykel: 'dr', cancrab: 'dp', korsan: 'gf', karga: 'spd', cinlayan: 'hv', suskunkal: 'ap', ksuluk: 'ls', camruh: 'cdr', camkarinca: 'gf', aynapence: 'crit', zincirmaymun: 'spd', yildirimkeci: 'cd', boszirh: 'dp', camyengec: 'dr', gokgez: 'hv', bkarga: 'cd', ruzgar: 'spd', fbekci: 'dp', dfener: 'en', hkorsan: 'xp', tuzlu: 'el',
  sazana: 'crit ls', canbeyi: 'dp gf', gokbekci: 'hv dr', karafen: 'en cd', cantas: 'hv cdr', camyuru: 'cd crit', stormwing: 'spd cd', isoldek: 'cdr el', leviathan: 'ap hv',
};
export const TUM = KINDS.filter((k) => NIT[k] && D.ENEMIES[k]);
const L = (s) => s.split(' ');
const KURT = L('wolf frostw karkurt alpha aynapence'), YARASA = L('bat'), GOLEM = L('golem iceg kehgolem titan warden gokgez gokbekci'), YENGEC = L('crab kehyengec cancrab camyengec canbeyi'), GOBLIN = L('scout guard shaman chief'), HAYDUT = L('bandit archer suskun suskunok suskunkal korsan hkorsan'), OLU = L('skel skelm morsoval drowned derinci cinlayan fbekci cantas boszirh'), ORUMCEK = L('spider moragci queen dokumaci'), ATES = L('imp lord cehennem aldric'), BUZ = L('iceg wisp warden kardev frostw karkurt'), RUH = L('firtina dalgaruh wisp gelgit camruh ruzgar'), BATAK = L('toad yagmurcu king leech ksuluk fenerci dfener karafen'), GOLGE = L('shadow unutulan sahte nharos'), DOGA = L('boar stag shroom root boss zincirmaymun yildirimkeci'), CADI = L('witch skelm shaman suskunrah'), KARGA = L('karga bkarga stormwing'), SAZ = L('sazpusu sazana'), TUZ = L('tuzheykel tuzlu leviathan'), CAM = L('camruh camyengec camyuru camkarinca aynapence'), CAN = L('cinlayan cancrab canbeyi cantas');
export const AILE = { kurt: KURT, yarasa: YARASA, golem: GOLEM, yengec: YENGEC, goblin: GOBLIN, haydut: HAYDUT, olu: OLU, orumcek: ORUMCEK, ates: ATES, buz: BUZ, ruh: RUH, batak: BATAK, golge: GOLGE, doga: DOGA, cadi: CADI, karga: KARGA, saz: SAZ, tuz: TUZ };
// Eşleşmeler: [ad, gereken [grup, kaç tane], yazı, kabaca kimler]
export const ES = {
  gece: ['Gece Sürüsü', [[KURT, 1], [YARASA, 1]], 'Gece %15 daha hızlı yürür, %8 daha sert vurursun.', 'Kurt + Yarasa'],
  tas: ['Taş Kabuk', [[GOLEM, 1], [YENGEC, 1]], 'Aldığın her yedi vuruştan biri geri çevrilir: sen yara almazsın, vuran sersemler.', 'Golem + Yengeç'],
  cete: ['Goblin Çetesi', [[GOBLIN, 3]], '%30 daha çok altın kazanırsın.', 'Üç goblin'],
  pusu: ['Kızıl Pusu', [[HAYDUT, 2]], 'Hiç yara almamış yaratığa ilk vuruşun %50 daha serttir.', 'İki yağmacı ya da Suskun'],
  alay: ['Ölüler Alayı', [[OLU, 3]], 'Canın dörtte birin altına inince bir kalkan açılır. 45 saniyede bir.', 'Üç ölü asker'],
  ag: ['Ağ Ustası', [[ORUMCEK, 2]], 'Vuruşların beşte biri yaratığı iki saniye yavaşlatır.', 'İki örümcek'],
  kor: ['Kor Yürek', [[ATES, 2]], 'Kritik vuruşların tutuşturur.', 'İki ateş yaratığı'],
  kis: ['Kış Nefesi', [[BUZ, 2]], 'Sana vuran üşür ve yavaşlar.', 'İki buz yaratığı'],
  ruh: ['Fırtına Çemberi', [[RUH, 2]], 'Yendiğin her yaratık 12 enerji verir.', 'İki ruh'],
  batak: ['Bataklık Karnı', [[BATAK, 2]], 'Zehir sana işlemez, canın sürekli yenilenir.', 'İki bataklık yaratığı'],
  golge: ['Gölge Adımı', [[GOLGE, 2]], 'Kusursuz kaçınmadan sonraki 3 saniye %40 daha sert vurursun.', 'İki gölge'],
  orman: ['Orman Bekçisi', [[DOGA, 2]], 'Savunman %10, canın %6 artar.', 'İki orman yaratığı'],
  kitap: ['Kara Kitap', [[CADI, 2]], 'Yeteneklerin %10 daha çabuk dolar.', 'İki büyücü yaratık'],
  can: ['Çan Alayı', [[CAN, 2]], 'Vuruşların onda biri çan gibi çınlar ve küçük yaratıkları sersemletir.', 'İki çanlı yaratık'],
  cam: ['Tuz ve Cam', [[TUZ, 1], [CAM, 1]], 'Kritik hasarın %20 artar.', 'Tuz + Cam'],
  kanat: ['Kara Kanat', [[KARGA, 1], [YARASA, 1]], '%6 hızlı yürürsün, kritik şansın %3 artar.', 'Karga + Yarasa'],
  pusucu: ['Sazın Gözü', [[SAZ, 1], [HAYDUT, 1]], 'Hiç yara almamış yaratığa ilk vuruşun %30 daha serttir.', 'Saz Pusucusu + Yağmacı ya da korsan'],
  avci: ['Dev Avcısı', [[TUM.filter(isBig), 3]], 'Boss ve seçkinlere %15 daha çok hasar verirsin.', 'Üç boss kartı'],
  soy: ['Baba ve Oğul', [[['aldric'], 1], [['nharos'], 1]], 'Saldırın %10 artar.', 'Aldric + Nharos'],
};
const K = () => (G.S.krt ??= { s: {}, d: [] });
export const sayi = (k) => K().s[k] || 0, yildiz = (k) => YILDIZ.filter((n) => sayi(k) >= n).length, deste = () => K().d, toplam = () => TUM.filter(sayi).length;
const ETKI = [0, 1, 1.35, 1.8];
export const nit = (k, y = max(1, yildiz(k))) => L(NIT[k]).map((n) => [n, +(G0[n] * ETKI[y] * (isBig(k) ? 1.25 : 1)).toFixed(n === 'ls' || n === 'en' || n === 'dr' ? 2 : 1)]);
export const nitYazi = (k, y) => nit(k, y).map(([n, v]) => (n === 'cdr' ? `bekleme süresi -%${('' + v).replace('.', ',')}` : n === 'en' ? `saniyede +${('' + v).replace('.', ',')} enerji` : `+%${('' + v).replace('.', ',')} ${YAZI[n]}`)).join(', ');
const tutar = (d) => Object.keys(ES).filter((e) => ES[e][1].every(([g, n]) => g.filter((k) => d.includes(k)).length >= n));
let acik = new Set(), imza = '';
function tazele() { const d = deste(), s = d.join(); if (s !== imza) { imza = s; acik = new Set(tutar(d)); } return acik; }
export const var_ = (e) => tazele().has(e), esler = () => [...tazele()];
export function nitelik(s, sp) {
  for (const k of deste()) for (const [n, v] of nit(k)) n in sp ? (sp[n] += v) : (s[n] = (s[n] || 0) + v);
  const T = tazele(); if (T.has('cete')) s.gf += 30; if (T.has('orman')) { sp.dp += 10; sp.hv += 6; } if (T.has('kitap')) s.cdr += 10; if (T.has('avci')) s.el += 15; if (T.has('soy')) sp.ap += 10; if (T.has('cam')) s.cd += 20; if (T.has('kanat')) { s.spd += 6; s.crit += 3; } if (T.has('gece') && G.gece) { s.spd += 15; sp.ap += 8; }
}
/** Desteye koyar ya da çıkarır */
export function degis(k) { const d = deste(), i = d.indexOf(k); if (i >= 0) d.splice(i, 1); else if (!sayi(k) || d.length >= YER) return false; else d.push(k); restat(); return true; }

// ---------- Dövüşteki etkiler ----------
export function vurus(e) { const T = tazele(); let m = 1; if (T.has('pusu') && e.hp >= e.max && e.k !== 'dummy') m *= 1.5; if (T.has('pusucu') && e.hp >= e.max && e.k !== 'dummy') m *= 1.3; if (T.has('golge') && G.P.gad > G.time) m *= 1.4; return m; }
export function vurdu(e, crit) { const T = tazele(); if (!T.size || e.k === 'dummy' || e.st === 'dead') return; if (T.has('ag') && random() < 0.2) e.usu = max(e.usu || 0, 2); if (T.has('can') && !e.c.big && !e.c.still && random() < 0.1) { stun(e, 0.9); A.play('can2', e.x, e.z); G.fx.ring(e.x, e.z, 1.6, '#ffe08a', 0.35); } if (crit && T.has('kor') && !(e.yan > 0)) EL.yak(e, G.ST.atk * 0.22, 4); }
export const kacti = () => { if (var_('golge')) { G.P.gad = G.time + 3; G.fx.ring(G.P.x, G.P.z, 2.2, '#b98aff', 0.4); } };
export const zehirsiz = () => var_('batak');
// Vuruşu geri çevirir: doğruysa hasar hiç işlenmez
export function cevir(src) {
  if (!src || src.k === 'dummy' || !var_('tas') || random() > 1 / 7) return false; const P = G.P, fx = G.fx; fx.text(P.x, 2.1, P.z, 'GERİ ÇEVRİLDİ', 'blok', 26); fx.ring(P.x, P.z, 2.6, '#e0c080', 0.4); fx.spark(P.x, 1, P.z, '#e8d2a0', 18, 4, 0.14, 2, 0.4, 7); A.play('parry'); P.inv = 0.35; if (src.st !== 'dead' && hypot(src.x - P.x, src.z - P.z) < 5) { if (!src.c.big && !src.c.still) stun(src, 1.4); else src.poise += 6; } return true;
}
export function yaralandi(src) { const P = G.P; if (src && var_('kis') && !src.c.big) src.usu = max(src.usu || 0, 3); if (P.hp > 0 && P.hp < P.max * 0.25 && var_('alay') && G.time > (P.alay || 0)) { P.alay = G.time + 45; kalkan(P.max * 0.25, 8); G.fx.text(P.x, 2.4, P.z, 'ÖLÜLER ALAYI', 'blok', 26); G.fx.ring(P.x, P.z, 3, '#cfd8e8', 0.6); } }
let geceydi = null, rgT = 0;
export function update(dt) { const P = G.P; if (G.gece !== geceydi) { geceydi = G.gece; if (var_('gece')) restat(); } if (var_('batak')) { P.psn = 0; if (P.state !== 'dead' && P.hp < P.max && (rgT += dt) > 2) { rgT = 0; P.hp = min(P.max, P.hp + P.max * 0.012); } } }

// ---------- Kartın düşmesi ----------
// Uzun süre çıkmazsa ihtimal yavaşça artar; üçüncü av ödülü kartı kesin verir
const sans = (k) => { const n = G.S.kc[k] || 0; return (isBig(k) ? 0.07 : 0.007) * (sayi(k) ? 1 : 1 + min(3, n / 80)); };
export function yendi(e) { if (var_('ruh') && !e.minion) G.P.en = min(100, G.P.en + 12); if (e.minion || !NIT[e.k] || random() > sans(e.k)) return; ver(e.k, e); }
export function ver(k, at) {
  if (!NIT[k]) return; const y0 = yildiz(k), S = G.S; K().s[k] = sayi(k) + 1; const y = yildiz(k); if (sayi(k) > YILDIZ[2]) { K().s[k] = YILDIZ[2]; S.dust += 6; }
  if (at) { G.fx.ring(at.x, at.z, 3.4, '#ffd76a', 0.8); G.fx.spark(at.x, 0.8, at.z, '#ffe9a0', 34, 2.2, 0.18, 5, 1.2, 2); } A.play('rare'); goster(k, y > y0 ? (y0 ? `${y} yıldız oldu` : 'Yeni kart') : sayi(k) >= YILDIZ[2] && y0 === 3 ? '+6 kristal tozu' : `Sonraki yıldıza ${YILDIZ[y] - sayi(k)} kart`); if (deste().includes(k)) restat(); save();
}
// Son av ödülü önceden alınmış türlerin kartı eksikse tamamlanır
export function esitle() { let n = 0; for (const k of TUM) if ((G.S.hc[k] || 0) >= 3 && !sayi(k)) { K().s[k] = 1; n++; } return n; }

// ---------- Kart resmi ----------
const RESIM = {}, ZEMIN = [[SAZ, '#8a3a24'], [CAM, '#3a7f8a'], [TUZ, '#6f8f9a'], [KARGA, '#55606e'], [CAN, '#8a6a2a'], [KURT, '#3d5a80'], [ATES, '#a03a1c'], [BUZ, '#2f7ea6'], [GOLEM, '#7a5a30'], [YENGEC, '#8a5a34'], [GOBLIN, '#4d7a34'], [HAYDUT, '#8a2f2a'], [ORUMCEK, '#6a3a8a'], [OLU, '#56607a'], [RUH, '#2f8a9a'], [BATAK, '#4a6a30'], [GOLGE, '#4a2a7a'], [CADI, '#6a2f6a'], [YARASA, '#5a4050'], [DOGA, '#3f7040']];
export const renk = (k) => (ZEMIN.find(([g]) => g.includes(k)) || [0, '#4a5a70'])[1];
const RW = 150, RH = 168;
function ciz(k) {
  if (RESIM[k]) return RESIM[k]; const c = document.createElement('canvas'), m = document.createElement('canvas'); c.width = RW; c.height = RH; m.width = RW; m.height = RH; try { if (mobPic(m, k, 0.55, () => boya(document)) === false) return null; } catch { return null; }
  const x = c.getContext('2d'), z = renk(k), g = x.createRadialGradient(RW / 2, RH * 0.42, 8, RW / 2, RH * 0.5, RH * 0.75); g.addColorStop(0, '#f6e6b8'); g.addColorStop(0.28, z); g.addColorStop(1, '#0b0f18'); x.fillStyle = g; x.fillRect(0, 0, RW, RH);
  // Işık demetleri ve zemin, türün adına bağlı bir düzenle değişir
  let h = 7; for (const q of k) h = (h * 31 + q.charCodeAt(0)) % 9973; const r = () => ((h = (h * 73 + 41) % 9973) / 9973);
  x.save(); x.translate(RW / 2, RH * 0.42); x.globalAlpha = 0.16; x.fillStyle = '#fff4d0'; for (let i = 0; i < 9; i++) { const a = r() * 6.28, w = 0.05 + r() * 0.09; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - w) * 220, Math.sin(a - w) * 220); x.lineTo(Math.cos(a + w) * 220, Math.sin(a + w) * 220); x.fill(); } x.restore();
  x.globalAlpha = 0.55; x.fillStyle = '#080c14'; x.beginPath(); x.moveTo(0, RH); for (let i = 0; i <= 10; i++) x.lineTo(i * RW / 10, RH * 0.8 - r() * 16 - Math.abs(i - 5) * 3); x.lineTo(RW, RH); x.fill(); x.globalAlpha = 0.35; x.beginPath(); x.ellipse(RW / 2, RH * 0.86, RW * 0.34, 9, 0, 0, 6.3); x.fill(); x.globalAlpha = 1;
  x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 8; x.shadowOffsetY = 3; x.drawImage(m, 8, 6, RW - 16, RH - 18); x.shadowColor = 'transparent'; return (RESIM[k] = c);
}
let kuyruk = [], calis = 0;
export function boya(root) { kuyruk = [...root.querySelectorAll('canvas[data-krt]')]; if (!calis) calis = requestAnimationFrame(sirada); }
function sirada() { calis = 0; const t = performance.now(); while (kuyruk.length && performance.now() - t < 14) { const c = kuyruk.shift(); if (!c.isConnected) continue; const im = ciz(c.dataset.krt); if (im) c.getContext('2d').drawImage(im, 0, 0); } if (kuyruk.length) calis = requestAnimationFrame(sirada); }
const yil = (n) => '<u>' + '★'.repeat(n) + '☆'.repeat(3 - n) + '</u>';
// Kartın altına iki satır sığar: üç sözcüklü adların yalnız özel adı yazılır, tamamı kartın ayrıntısındadır
const kisa = (n) => (n.split(' ').length > 2 ? n.split(' ').pop() : n);
export const yuz = (k, o = '') => `<span class="krt ${isBig(k) ? 'buyuk' : ''} ${o}" style="--z:${renk(k)}"><canvas data-krt="${k}" width="${RW}" height="${RH}"></canvas><b>${kisa(D.ENEMIES[k].name)}</b>${yil(max(1, yildiz(k)))}</span>`;
let gT; function goster(k, alt) { let e = document.getElementById('kartac'); if (!e) { e = document.createElement('div'); e.id = 'kartac'; document.getElementById('hud').append(e); } e.innerHTML = `<div>${yuz(k)}</div><p><b>Kart düştü</b>${alt}</p>`; e.className = ''; void e.offsetWidth; e.className = 'on'; boya(e); clearTimeout(gT); gT = setTimeout(() => (e.className = ''), 5200); }

// ---------- Deste ekranı ----------
let sec = null, bol = 'kol'; export const bolum = (b) => { bol = b; }; export const bak = (k) => { sec = k; };
export function ekran() {
  const d = deste(), E = tazele(), kap = TUM.filter(sayi).sort((a, b) => isBig(b) - isBig(a) || yildiz(b) - yildiz(a)), yok = TUM.filter((k) => !sayi(k)), k = sec && sayi(sec) ? sec : null;
  const yakin = Object.keys(ES).filter((e) => !E.has(e) && !E.has(e)).map((e) => [e, ES[e][1].reduce((a, [g, n]) => a + min(n, g.filter((q) => d.includes(q)).length), 0) / ES[e][1].reduce((a, q) => a + q[1], 0)]).sort((a, b) => b[1] - a[1]);
  return `<div class="dst"><h3>Desten <small>${d.length}/${YER}</small></h3><div class="yuva">${Array.from({ length: YER }, (_, i) => (d[i] ? `<button data-kr="${d[i]}" aria-label="${D.ENEMIES[d[i]].name}">${yuz(d[i], sec === d[i] ? 'sec' : '')}</button>` : '<div class="krt bos"></div>')).join('')}</div>
    ${k ? `<div class="krd"><b>${D.ENEMIES[k].name}</b><span>${nitYazi(k)}</span><small>${yildiz(k) < 3 ? `${sayi(k)}/${YILDIZ[yildiz(k)]} kart, sonraki yıldızda ${nitYazi(k, yildiz(k) + 1)}` : 'En yüksek yıldızda'}</small><button class="go" data-krk="${k}" ${!d.includes(k) && d.length >= YER ? 'disabled' : ''}>${d.includes(k) ? 'Desteden çıkar' : d.length >= YER ? 'Deste dolu' : 'Desteye koy'}</button></div>` : `<p class="mute">${kap.length ? 'Bir karta dokun: ne verdiğini gör, desteye koy ya da çıkar.' : 'Her yaratığın çok nadir düşen bir kartı var. Yaratık defterindeki üçüncü av ödülü o türün kartını kesin verir.'}</p>`}
    </div>
    <div class="kol"><nav class="sub dar"><button data-krg="kol" class="${bol === 'kol' ? 'on' : ''}">Koleksiyon ${kap.length}/${TUM.length}</button><button data-krg="es" class="${bol === 'es' ? 'on' : ''}">Eşleşmeler ${E.size}/${Object.keys(ES).length}</button></nav>${bol === 'es' ? `<div data-sc="esl"><ul class="es">${[...E].map((e) => `<li class="on"><b>${ES[e][0]}</b><span>${ES[e][2]}</span></li>`).join('')}${yakin.map(([e, v]) => `<li class="${v ? 'yari' : ''}"><b>${ES[e][0]}</b><em>${ES[e][3]}</em><span>${ES[e][2]}</span></li>`).join('')}</ul></div>` : `<div data-sc="kol"><div class="krl">${kap.map((q) => `<button data-kr="${q}">${yuz(q, `${d.includes(q) ? 'takili' : ''} ${sec === q ? 'sec' : ''}`)}</button>`).join('')}${yok.map((q) => `<div class="krt yok" style="--z:${renk(q)}"><i>?</i><b>${G.S.kc[q] ? D.ENEMIES[q].name : 'Bilinmiyor'}</b></div>`).join('')}</div></div>`}</div>`;
}
