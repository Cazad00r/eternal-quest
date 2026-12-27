// Yaratık malzemeleri, zanaat tarifleri ve ruh taşları: yalnız içerik. Kurallar zanaat.js, modeller zanaatlik.js içinde.
// Malzeme: ad, yazı, hangi yaratıklardan çıktığı
import { SOY } from './bolum.js';
export const AILE = {
  kurt_post: ['Kurt Postu', 'Sırtı kalın, içi yumuşak. Soğuk geçirmez.', ['wolf', 'frostw', 'karkurt', 'alpha', 'sazpusu', 'aynapence', 'zincirmaymun', 'yildirimkeci']],
  domuz_dis: ['Domuz Dişi', 'Kökünden sökülmüş azı. Demiri çizer.', ['boar']],
  kabuk: ['Yengeç Kabuğu', 'Gölün dibinde sertleşmiş, taş gibi.', ['crab', 'cancrab', 'leviathan', 'camkarinca']],
  kumas: ['Kızıl Kuşak', 'Yağmacıların beline doladığı sıkı dokuma.', ['bandit', 'archer', 'korsan']],
  goblin: ['Goblin Tokası', 'Çalıntı tunçtan dövülmüş. Üstünde şefin damgası var.', ['scout', 'guard', 'shaman', 'chief']],
  spor: ['Uyku Sporu', 'Kapalı şişede bile parıldar. Yara üstüne serpilir.', ['shroom']],
  kemik: ['Ağarmış Kemik', 'Mezarlıkta uzun zaman ay ışığı görmüş.', ['skel', 'skelm', 'drowned', 'cantas', 'boszirh']],
  ipek: ['Örümcek İpeği', 'Saç telinden ince, zincirden sağlam.', ['spider', 'queen']],
  cekirdek: ['Golem Çekirdeği', 'Taşı ayakta tutan yürek. Avcunda ağır ağır atar.', ['golem', 'iceg', 'goktas', 'stone', 'kardev', 'tuzheykel', 'camyuru']],
  kok: ['Yaşlı Kök', 'Kesilince bile toprağı arayan kök.', ['root', 'boss', 'warden', 'wisp', 'stag']],
  balcik: ['Bataklık Balçığı', 'Kuruyunca deri gibi esner, su almaz.', ['toad', 'leech', 'yagmurcu', 'king', 'fenerci']],
  tuy: ['Cadı Tüyü', 'Rüzgârsız havada bile kıpırdar.', ['witch', 'bat', 'firtina', 'karga']],
  kor: ['Sönmeyen Kor', 'Kül Vadisi\'nden. Suya atınca yalnızca kızar.', ['imp', 'lord', 'cehennem']],
  golge: ['Gölge Parçası', 'Işığa tutunca küçülür, karanlıkta büyür.', ['shadow', 'rift', 'echo']],
};
export const MLZ = {}; for (const k in AILE) MLZ[k] = { name: AILE[k][0], text: AILE[k][1], mlz: 1 };
// Maden: ham cevher damardan kazılır, ocakta külçe olur. Demir cevheri S.iron sayacında durur
const CEV = { gumus: ['Gümüş Cevheri', 'Taşın içinde ince beyaz damarlar. Elini soğuk tutar.'], kor: ['Kor Cevheri', 'Kırıldığı yerden hâlâ ısı veriyor.'], ay: ['Ay Cevheri', 'Gece daha parlak. Kazarken tınlar.'], yildiz: ['Yıldız Cevheri', 'Gökten düşenlerin toprağa karışmış hâli.'] };
const KUL = { demir: ['Demir Külçe', 'Dört parça ham demirin ocaktan çıkmış hâli. Her işin başı.'], gumus: ['Gümüş Külçe', 'Demirle döküldü, kırılmaz. 10. seviyeden sonraki eşyaların madeni.'], kor: ['Kor Çeliği', 'Soğuduğunda bile içi kızıl. 20. seviyeden sonraki eşyaların madeni.'], ay: ['Ay Gümüşü', 'Işığı tutar, sesi tutmaz. 35. seviyeden sonraki eşyaların madeni.'], yildiz: ['Yıldız Demiri', 'Borin bunu dövmeden önce susar. 50. seviyeden sonraki eşyaların madeni.'] };
for (const k in CEV) MLZ[k + '_c'] = { name: CEV[k][0], text: CEV[k][1], mlz: 1, mdn: 'c' }; for (const k in KUL) MLZ[k + '_k'] = { name: KUL[k][0], text: KUL[k][1], mlz: 1, mdn: 'k' };
MLZ.kitap = { name: 'Beceri Kitabı', text: 'Eski bekçilerin dövüş notları. Yirminci seviyeden sonra Karakter, Yetenekler sekmesinde okunur ve seçtiğin yeteneğin ustalığını ilerletir. En çok Kristal Taşlarından düşer, patron ve seçkinlerde de bulunur.', mlz: 1, mdn: 'm' };
MLZ.muhur = { name: 'Efendi Mührü', text: 'Güçlü bir yaratığın boynundan kopan damga. +7 ve sonrası bunsuz dövülmez.', mlz: 1, mdn: 'm' };
MLZ.kivilcim = { name: 'Mistik Kıvılcım', text: 'Yalnız zorlu boss\'ların yüreğinden çıkar. İki yüz tanesi birikince, kuşandığın Efsanevi bir eşyayı Mistik yapar: Av, Mistik Döküm sekmesi.', mlz: 1, mdn: 'm', c: '#ff8a7a' };
MLZ.tilsim = { name: 'Bekçi Tılsımı', text: 'Örste kırılır, eşyanı korur: deneme tutmazsa artı düşmez.', mlz: 1, mdn: 'm' };
export const VEREN = {}; for (const k in AILE) for (const m of AILE[k][2]) VEREN[m] = k; // yaratık -> malzemesi
for (const k in SOY) if (VEREN[SOY[k]]) VEREN[k] ??= VEREN[SOY[k]];

// Yalnız Borin'in tezgâhında yapılan eşyalar. only: tarifin adı; sınıf eşleri aynı tarife bağlıdır
export const ZESYA = {
  z_dis_balta: { name: 'Azı Baltası', slot: 'weapon', w: 'balta', r: 2, lvl: 4, atk: 13, hp: 18, cd: 10, only: 'z_dis', text: 'Ağzına sıra sıra domuz dişi çakılmış. Borin buna "ısıran balta" der.' },
  z_dis_yay: { name: 'Azı Yayı', slot: 'weapon', w: 'yay', r: 2, lvl: 4, atk: 13, hp: 12, cd: 12, only: 'z_dis', text: 'Uçlarındaki dişler yalnız süs değil, kiriş onlara geçiyor.' },
  z_dis_asa: { name: 'Azı Asası', slot: 'weapon', w: 'asa', r: 2, lvl: 4, atk: 13, en: 0.8, cd: 10, only: 'z_dis', text: 'Tepesindeki dört diş, büyüyü avucuna geri iter.' },
  z_kurt: { name: 'Sürü Postu', slot: 'chest', r: 2, lvl: 4, hp: 46, def: 6, spd: 3, only: 'z_kurt', text: 'On kurdun postundan dikildi. Giyen, sürünün adımıyla yürür.' },
  z_kabuk: { name: 'Kabuklu Siper', slot: 'shield', r: 2, lvl: 5, def: 10, hp: 20, dr: 3, only: 'z_kabuk', text: 'Yengecin sırtı, Borin\'in perçini. Darbe kayıp gider.' },
  z_kabuk_okluk: { name: 'Kabuk Okluk', slot: 'shield', w: 'okluk', r: 2, lvl: 5, def: 6, hp: 18, crit: 3, dr: 2, only: 'z_kabuk', text: 'Sırtını da korur, oklarını da.' },
  z_kabuk_kitap: { name: 'Kabuk Ciltli Kitap', slot: 'shield', w: 'kitap', r: 2, lvl: 5, def: 6, hp: 22, en: 1, dr: 2, only: 'z_kabuk', text: 'Sayfaları su görmedi. Kabı gölün dibinden geldi.' },
  z_goblin: { name: 'Ganimetçi Başlığı', slot: 'head', r: 2, lvl: 6, hp: 36, def: 5, crit: 3, gf: 15, only: 'z_goblin', text: 'Goblinler altının yerini koklar derler. Bu başlık da öyle.' },
  z_spor: { name: 'Mantar Yüzüğü', slot: 'ring', r: 2, lvl: 7, hp: 24, rg: 1.4, crit: 4, only: 'z_spor', text: 'Üstündeki mantar hâlâ büyüyor. Yaraların da öyle kapanır.' },
  z_ipek: { name: 'İpek Pençe', slot: 'glove', r: 3, lvl: 9, def: 6, atk: 6, hp: 20, crit: 4, only: 'z_ipek', text: 'Örümcek ipeğinden örüldü. Kavradığını bırakmaz.' },
  z_kemik: { name: 'Mezar Muskası', slot: 'neck', r: 3, lvl: 9, hp: 46, def: 3, dr: 3, only: 'z_kemik', text: 'Ölüler bunu takanı kendilerinden sanır.' },
  z_cekirdek_topuz: { name: 'Dağ Yüreği', slot: 'weapon', w: 'topuz', r: 3, lvl: 10, atk: 33, hp: 38, el: 12, only: 'z_cekirdek', text: 'Başındaki golem çekirdeği hâlâ atıyor. Vurunca yer de vurur.' },
  z_cekirdek_yay: { name: 'Taş Kiriş', slot: 'weapon', w: 'yay', r: 3, lvl: 10, atk: 33, crit: 5, el: 14, only: 'z_cekirdek', text: 'Kabzasındaki çekirdek, oku bırakmadan önce bir an ağırlaşır.' },
  z_cekirdek_asa: { name: 'Yürek Taşı Asası', slot: 'weapon', w: 'asa', r: 3, lvl: 10, atk: 33, en: 1.5, el: 12, only: 'z_cekirdek', text: 'Bir golemin inadını taşır.' },
  z_kok: { name: 'Kök Taç', slot: 'head', r: 3, lvl: 12, hp: 78, def: 11, en: 1, rg: 1, only: 'z_kok', text: 'Takanın başında filizlenir. Baharda çiçek açar.' },
  z_balcik: { name: 'Bataklık Çizmesi', slot: 'boots', r: 3, lvl: 14, def: 12, spd: 13, hp: 46, only: 'z_balcik', text: 'Balçığın içinde bile koşarsın. Kokusuna alışılır.' },
  z_cadi_mizrak: { name: 'Cadı Tırpanı', slot: 'weapon', w: 'mizrak', r: 3, lvl: 14, atk: 44, ls: 2, crit: 6, only: 'z_cadi', text: 'Tüyleri kana susayınca kabarır.' },
  z_cadi_yay: { name: 'Karatüy', slot: 'weapon', w: 'yay', r: 3, lvl: 14, atk: 43, ls: 1.6, crit: 8, only: 'z_cadi', text: 'Oku bırakınca kanat sesi gelir.' },
  z_cadi_asa: { name: 'Fısıltı Asası', slot: 'weapon', w: 'asa', r: 3, lvl: 14, atk: 43, ls: 1.6, cdr: 5, en: 1, only: 'z_cadi', text: 'Bataklık Cadısı\'nın son sözleri içinde kaldı.' },
  z_golge: { name: 'Gece Örtüsü', slot: 'chest', r: 4, lvl: 18, hp: 208, def: 33, ls: 1, cdr: 3, only: 'z_golge', text: 'Kor ile gölge aynı örste dövüldü. İkisi de birbirine boyun eğmedi.' },
  z_gece_hancer: { name: 'Gece Dokuyan', slot: 'weapon', w: 'hancer', r: 4, lvl: 19, atk: 69, crit: 15, spd: 4, ls: 1, only: 'z_gece', text: 'İki ağız, tek gölge. Hangisinin vurduğunu düşman hiç bilmez.' },
  z_gece_yay: { name: 'Ay Tutulması', slot: 'weapon', w: 'yay', r: 4, lvl: 19, atk: 70, crit: 14, cd: 20, only: 'z_gece', text: 'Gerildiğinde çevresindeki ışık eğilir.' },
  z_gece_asa: { name: 'Karanlık Göz', slot: 'weapon', w: 'asa', r: 4, lvl: 19, atk: 70, en: 2.5, cdr: 6, crit: 8, only: 'z_gece', text: 'Göz kapanmaz. Baktığı yerde gölgeler sıraya girer.' },
};
// Tarif: [savaşçı eşyası, malzemeler, demir, altın, toz]
export const TARIF = {
  z_dis: ['z_dis_balta', { domuz_dis: 8, kurt_post: 3 }, 6, 180, 0], z_kurt: ['z_kurt', { kurt_post: 10, kumas: 3 }, 4, 200, 0], z_kabuk: ['z_kabuk', { kabuk: 9, domuz_dis: 4 }, 8, 260, 0],
  z_goblin: ['z_goblin', { goblin: 10, kumas: 4 }, 8, 340, 0], z_spor: ['z_spor', { spor: 9, goblin: 4 }, 6, 420, 1], z_ipek: ['z_ipek', { ipek: 10, spor: 4 }, 10, 640, 2], z_kemik: ['z_kemik', { kemik: 11, ipek: 4 }, 8, 640, 2],
  z_cekirdek: ['z_cekirdek_topuz', { cekirdek: 9, kemik: 5 }, 16, 900, 3], z_kok: ['z_kok', { kok: 9, cekirdek: 4 }, 14, 1100, 3], z_balcik: ['z_balcik', { balcik: 11, kabuk: 6 }, 12, 1400, 3],
  z_cadi: ['z_cadi_mizrak', { tuy: 10, balcik: 5, kok: 3 }, 18, 1700, 4], z_golge: ['z_golge', { golge: 9, kor: 9, cekirdek: 5 }, 26, 2800, 7], z_gece: ['z_gece_hancer', { golge: 12, kor: 6, tuy: 5 }, 30, 3200, 8],
};
// Güçlü eşya kolay dövülmez: malzeme sayıları yaklaşık iki kat, demir yerine eşyanın seviyesine uygun külçe
const KD = ['demir_k', 'gumus_k', 'kor_k']; for (const k in TARIF) { const t = TARIF[k], l = ZESYA[t[0]].lvl; for (const m in t[1]) t[1][m] = Math.round(t[1][m] * 1.9); t[1][KD[l < 8 ? 0 : l < 14 ? 1 : 2]] = Math.max(3, Math.round(t[2] * 0.6)); t[2] = 0; t[3] = Math.round(t[3] * (t[3] < 500 ? 0.15 : 0.2)) * 10; t[4] = Math.round(t[4] * 1.6); }
// Ash'in kuşamı: [ad, yazı, malzemeler, demir, altın]
export const KUSAM = {
  t: [['Deri Tasma', 'Koku izini iki kat uzaktan alır.', { kurt_post: 5, kumas: 3 }, 4, 160], ['Dikenli Tasma', 'Isırığı yarı yarıya güçlenir.', { domuz_dis: 6, kemik: 8 }, 10, 520], ['Rünlü Tasma', 'Kokuyu hiç kaçırmaz, ısırığı bir kat güçlenir.', { cekirdek: 5, tuy: 8 }, 18, 1500]],
  z: [['Post Örtü', 'Düşmanı bir saniye daha uzun oyalar.', { kurt_post: 8, kabuk: 4 }, 6, 220], ['Pullu Zırh', 'İki saniye daha uzun oyalar, daha sık atılır.', { kabuk: 8, ipek: 6 }, 14, 700], ['Gölge Zırhı', 'Üç saniye daha uzun oyalar, seni daha sık ayağa kaldırır.', { golge: 7, kor: 7 }, 24, 2200]],
};
for (const k in KUSAM) KUSAM[k].forEach((q, i) => { for (const m in q[2]) q[2][m] = Math.round(q[2][m] * 1.7); q[2][KD[i]] = Math.round(q[3] * 0.6); q[3] = 0; q[4] = Math.round(q[4] * 0.15) * 10; });
// Ruh taşları: ad, renk, nitelik, I-II-III değerleri, yazı. av_: yalnız o türe karşı hasar
export const RUH = {
  kan: ['Kan Taşı', '#ff4a4a', 'ls', [0.4, 0.7, 1.2], 'Can çalma'], ofke: ['Öfke Taşı', '#ff9a3a', 'ap', [1, 2, 3.5], 'Saldırı %'], can: ['Yaşam Taşı', '#6be08a', 'hv', [1.2, 2.4, 4], 'Can %'], kaya: ['Kaya Taşı', '#c9b48c', 'dp', [1.6, 3.2, 5.5], 'Savunma %'],
  hayvan: ['Pençe Taşı', '#d8dc5a', 'av_hayvan', [3, 5, 9], 'Hayvanlara hasar %'], olu: ['Mezar Taşı', '#a98cff', 'av_olu', [3, 5, 9], 'Ölülere ve ruhlara hasar %'], tas: ['Çatlak Taş', '#7fd0e8', 'av_tas', [3, 5, 9], 'Taş ve köke hasar %'], insan: ['Kızıl Göz', '#ff6fb0', 'av_insan', [3, 5, 9], 'İnsansılara hasar %'],
};
export const TUR = {}; for (const [t, L] of Object.entries({ hayvan: 'boar wolf crab frostw karkurt spider toad leech bat yagmurcu alpha queen king stag sazpusu fenerci cancrab karga leviathan camkarinca aynapence zincirmaymun yildirimkeci', olu: 'skel skelm drowned shadow echo rift wisp firtina cantas boszirh zirhkol zirhbas', tas: 'golem iceg root warden boss stone goktas kardev shroom tuzheykel camyuru camyuva', insan: 'scout guard shaman chief bandit archer witch imp lord cehennem korsan' })) for (const k of L.split(' ')) TUR[k] = t;
for (const k in SOY) TUR[k] ??= TUR[SOY[k]];
export const ROMA = ['', 'I', 'II', 'III'];
export const TAS = {}; for (const k in RUH) for (let i = 1; i < 4; i++) TAS[`tas_${k}${i}`] = { name: `${RUH[k][0]} ${ROMA[i]}`, text: `Yuvalı bir eşyaya takılır: ${RUH[k][4].replace(' %', '')} +${RUH[k][2] === 'ls' ? '%' : '%'}${String(RUH[k][3][i - 1]).replace('.', ',')}.`, tas: 1, k, i, c: RUH[k][1] };

// Simge modelleri: [biçim, ölçüler, renk, yer, dönüş, ölçek, parlaklık]
const kr = (c, av, i) => [...(av ? [['cyl', [0.12, 0.25 + i * 0.03, 0.24, 6], c, [0, 0.16, 0], [0.12, 0.2, 0], 1, 1.75], ['cyl', [0.25 + i * 0.03, 0.05, 0.36, 6], c, [0, -0.14, 0.036], [0.12, 0.2, 0], 1, 1.5]] : [['gem', [0.3 + i * 0.05], c, [0, 0, 0], [0.2, 0.5, 0.12], [0.85, 1.25, 0.85], 1.75]]), ['tor', [0.27 + i * 0.045, 0.03], '#c9a052', [0, 0, 0], [1.57, 0, 0], 1, 1], ...(i > 1 ? [['tor', [0.27 + i * 0.045, 0.024], '#e8cf8a', [0, 0, 0], [1.57, 1.57, 0], 1, 1]] : []), ...(i > 2 ? [0, 1, 2, 3].map((q) => ['gem', [0.07], '#fff2c0', [Math.sin(q * 1.57 + 0.78) * 0.4, Math.cos(q * 1.57 + 0.78) * 0.4, 0.05], [0, 0, 0], 1, 1.8]) : [])];
export const GEO = {
  kurt_post: [['ball', [0.3, 16], '#86807a/f', [0, 0.02, 0], [0, 0, 0], [0.86, 1.1, 0.22]], ['ball', [0.17, 12], '#d8d0c4/f', [0, 0, 0.055], [0, 0, 0], [0.8, 1.45, 0.2]], ...[-1, 1].flatMap((s) => [...[-1, 1].map((v) => ['ball', [0.12, 9], '#6f6963/f', [s * 0.23, v * 0.27, 0], [0, 0, s * v * -0.75], [0.75, 1.5, 0.4]]), ['cyl', [0.035, 0.035, 1.02, 8], '#7a4a26/w', [s * 0.4, 0, -0.01], [0, 0, s * 0.04]], ['cyl', [0.035, 0.035, 1.02, 8], '#8a5730/w', [0, s * 0.42, 0.03], [0, 0, 1.57 + s * 0.04]]])],
  domuz_dis: [[-0.13, -0.3], [0.13, 0.25]].flatMap(([x, a]) => [0, 1, 2, 3].map((i) => ['cyl', [0.085 - i * 0.02, 0.105 - i * 0.02, 0.2, 10], ['#c9b488/b', '#dccba0/b', '#ecdfbd/b', '#f8f0d8/b'][i], [x + Math.sin(a * i) * i * 0.05, -0.3 + i * 0.185, 0], [0, 0, -a * i * 0.7]])),
  kabuk: [['ball', [0.38, 18], '#a8452c/k', [0, -0.06, 0], [0.5, 0, 0], [1.2, 0.55, 0.95]], ...[-1, 1].flatMap((s) => [['ball', [0.12, 10], '#c05a38/k', [s * 0.36, 0.26, -0.02], [0, 0, s * 0.5], [0.8, 1.25, 0.6]], ['cone', [0.055, 0.24, 7], '#e8a878/k', [s * 0.4, 0.44, 0], [0, 0, s * 0.35]], ['cone', [0.045, 0.2, 7], '#e8a878/k', [s * 0.26, 0.42, 0], [0, 0, s * -0.35]]]), ...[-1, 0, 1].map((i) => ['ball', [0.07, 8], '#d98a5e/k', [i * 0.2, 0.16 - i * i * 0.03, 0.16], [0, 0, 0], 1]), ...[-2, -1, 0, 1, 2].map((i) => ['cone', [0.055, 0.17, 7], '#f2c49a/k', [i * 0.18, -0.04 - i * i * 0.012, 0.37 - i * i * 0.035], [1.57, 0, -i * 0.25]])],
  kumas: [['cyl', [0.17, 0.17, 0.5, 18], '#b02a24/c', [0, 0.02, 0], [0, 0, 1.571]], ['cyl', [0.11, 0.11, 0.51, 14], '#7a1712/c', [0, 0.02, 0], [0, 0, 1.571]], ['box', [0.46, 0.4, 0.035], '#c43a30/c', [0, -0.2, 0.15], [0.18, 0, 0]], ...[-3, -2, -1, 0, 1, 2, 3].map((i) => ['box', [0.035, 0.13, 0.03], '#e0b050/c', [i * 0.065, -0.44, 0.2], [0.18, 0, 0]])],
  goblin: [['tor', [0.27, 0.07, 22], '#b07a34', [0, 0, 0], [0, 0, 0], 1, 0.95], ['box', [0.08, 0.62, 0.07], '#d9a85a', [0, 0, 0.05], [0, 0, 0.5], 1, 1], ['ball', [0.085, 10], '#6fae3a', [0, 0, 0.09], [0, 0, 0], 1, 1.6], ...[0, 1, 2, 3].map((q) => ['ball', [0.05, 8], '#e8c070', [Math.sin(q * 1.57) * 0.27, Math.cos(q * 1.57) * 0.27, 0.06], [0, 0, 0], 1, 1])],
  spor: [['cyl', [0.08, 0.12, 0.34, 12], '#e8dcc8/s', [0, -0.17, 0]], ['ball', [0.3, 18], '#a24bd0/s', [0, 0.1, 0], [0, 0, 0], [1.05, 0.68, 1.05]], ...[[-0.14, 0.22, 0.18, 0.06], [0.12, 0.25, 0.14, 0.05], [0.02, 0.12, 0.29, 0.06], [-0.24, 0.1, 0.12, 0.04], [0.24, 0.1, 0.13, 0.045]].map(([x, y, z, r]) => ['ball', [r, 8], '#f2c8ff', [x, y, z], [0, 0, 0], 1, 1.7]), ['ball', [0.12, 10], '#b868e0/s', [0.27, -0.2, 0.1], [0, 0, 0], [1, 0.7, 1]], ['cyl', [0.035, 0.05, 0.16, 8], '#e8dcc8/s', [0.27, -0.3, 0.1]]],
  kemik: [[0.75, 0], [-0.75, 0.07]].flatMap(([a, z]) => [['cyl', [0.055, 0.055, 0.6, 10], '#e2d8bc/b', [0, 0, z], [0, 0, a]], ...[-1, 1].flatMap((s) => [-1, 1].map((q) => ['ball', [0.08, 10], '#efe7cf/b', [-Math.sin(a) * s * 0.33 + Math.cos(a) * q * 0.055, Math.cos(a) * s * 0.33 + Math.sin(a) * q * 0.055, z], [0, 0, 0], 1]))]),
  ipek: [['cyl', [0.24, 0.24, 0.36, 20], '#e6e9f2/c', [0, 0, 0], [0, 0, 0.25], 1, 0.2], ...[-0.14, -0.07, 0, 0.07, 0.14].map((y) => ['tor', [0.245, 0.02, 22], '#ffffff/c', [-y * 0.25, y, 0], [1.57, 0.25, 0], 1, 0.3]), ['cyl', [0.3, 0.3, 0.05, 18], '#6a4a30/b', [-0.05, 0.2, 0], [0, 0, 0.25]], ['cyl', [0.3, 0.3, 0.05, 18], '#6a4a30/b', [0.05, -0.2, 0], [0, 0, 0.25]]],
  cekirdek: [['rock', [0.34, 3], '#6f6a62/r', [0, 0, 0], [0.3, 0.4, 0]], ['gem', [0.2], '#ffb03a', [0.02, 0.02, 0.24], [0.2, 0.3, 0], [1, 1.1, 0.7], 1.85], ...[[-0.24, 0.16, 0.18], [0.25, -0.12, 0.2], [0.18, 0.24, 0.16]].map(([x, y, z]) => ['gem', [0.06], '#ffd27a', [x, y, z], [0.4, x * 5, 0], 1, 1.8])],
  kok: [[0, 0, 0, 0.5, 0.1], [-0.13, -0.1, 0.6, 0.42, 0.06], [0.14, -0.08, -0.55, 0.46, 0.065], [0.05, 0.2, -0.9, 0.3, 0.045], [-0.07, 0.22, 0.8, 0.26, 0.04]].map(([x, y, a, l, r], i) => ['cyl', [r * (i ? 0.35 : 0.8), r, l, 9], i % 2 ? '#7a5636/b' : '#5e4028/b', [x, y, i * 0.02], [0, 0, a]]).concat([['ball', [0.07, 8], '#8fd05a', [-0.2, 0.34, 0.05], [0, 0, 0.6], [1.7, 0.7, 0.3], 1.3], ['ball', [0.07, 8], '#7abf4a', [0.22, 0.32, 0.05], [0, 0, -0.6], [1.7, 0.7, 0.3], 1.3]]),
  balcik: [['ball', [0.32, 18], '#5f7a34/w', [0, -0.08, 0], [0, 0, 0], [1.15, 0.7, 1]], ['ball', [0.2, 14], '#7d9a42/w', [-0.08, 0.14, 0.04], [0, 0, 0], [1, 0.8, 1]], ['ball', [0.09, 10], '#b8d86a/w', [0.16, 0.14, 0.18], [0, 0, 0], 1, 1.3], ['ball', [0.06, 10], '#c8e87a/w', [-0.2, 0.02, 0.27], [0, 0, 0], 1, 1.4], ['ball', [0.1, 10], '#4d6428/w', [0.3, -0.18, 0.1], [0, 0, 0], [1.2, 0.7, 1]]],
  tuy: [['cyl', [0.012, 0.024, 0.95, 7], '#d8d0e4/b', [0, 0, 0.02], [0, 0, -0.5]], ...Array.from({ length: 9 }, (_, i) => [-1, 1].map((s) => { const t = i / 8, a = -0.5, u = -0.2 + t * 0.62, w = 0.1 * Math.sin(0.5 + t * 2.4) + 0.05; return ['ball', [0.1, 8], i % 3 === 1 ? '#6a3fa0/f' : '#2a2438/f', [-Math.sin(a) * u + Math.cos(a) * s * w * 0.7, Math.cos(a) * u + Math.sin(a) * s * w * 0.7, 0], [0, 0, a + s * -0.75], [0.42, w * 11, 0.14]]; })).flat()],
  kor: [['rock', [0.3, 1], '#2b2022/r', [0, 0, 0], [0.4, 0.2, 0]], ...[[0.05, 0.06, 0.24, 0.15], [-0.17, -0.1, 0.17, 0.1], [0.18, -0.1, 0.18, 0.09], [-0.1, 0.2, 0.14, 0.08]].map(([x, y, z, r]) => ['gem', [r], '#ff7a1a', [x, y, z], [x * 5, y * 7, 0], 1, 1.95]), ['cone', [0.09, 0.3, 8], '#ffb040', [0.02, 0.4, 0], [0, 0, 0.1], 1, 1.9], ['cone', [0.06, 0.2, 8], '#ff6a1a', [-0.15, 0.33, 0], [0, 0, 0.35], 1, 1.9]],
  golge: [['gem', [0.27], '#2a1a48', [0, 0.02, 0], [0.1, 0.4, 0.1], [0.75, 1.5, 0.75], 0.9], ['gem', [0.17], '#9a5cff', [0, 0.02, 0.1], [0.1, 0.9, 0.1], [0.7, 1.5, 0.7], 1.8], ['gem', [0.13], '#3a2468', [-0.24, -0.18, 0.05], [0.2, 0.4, 0.5], [0.7, 1.4, 0.7], 1], ['gem', [0.12], '#5a34a0', [0.24, -0.16, 0.05], [0.2, 0.7, -0.5], [0.7, 1.4, 0.7], 1.2]],
};
// Cevher: taşın içinde parlayan damar. Külçe: üst üste iki dökme çubuk
const CREN = { gumus: ['#7d838a', '#eaf4ff', 1.2], kor: ['#3a2a28', '#ff7a2a', 1.8], ay: ['#4a5468', '#a8ccff', 1.7], yildiz: ['#2c2440', '#d2a0ff', 1.9] }, KREN = { demir: ['#8d959e', '#b9c1c9', 0.5], gumus: ['#c3ced8', '#f2f8ff', 0.7], kor: ['#a8481c', '#ff9a4a', 1.2], ay: ['#6f9ae0', '#cfe2ff', 1.2], yildiz: ['#7a4ec0', '#e2c6ff', 1.4] };
for (const k in CREN) { const [t, c, p] = CREN[k]; GEO[k + '_c'] = [['rock', [0.34, 4], `${t}/r`, [0, -0.02, 0], [0.3, 0.5, 0]], ['rock', [0.18, 7], `${t}/r`, [0.28, -0.2, 0.05], [0, 0.6, 0.3]], ...[[-0.13, 0.13, 0.24, 0.12], [0.12, -0.02, 0.29, 0.13], [0.03, 0.3, 0.14, 0.1], [-0.24, -0.1, 0.17, 0.09], [0.29, -0.12, 0.2, 0.07]].map(([x, y, z, r], i) => ['gem', [r], c, [x, y, z], [x * 4, i, y * 3], [0.8, 1.3, 0.8], p])]; }
for (const k in KREN) { const [a, b, p] = KREN[k]; GEO[k + '_k'] = [[-0.17, -0.2, 0.1], [0.19, -0.2, -0.02], [0.01, 0.04, 0.04]].flatMap(([x, y, z], i) => [['box', [0.3, 0.2, 0.74], a, [x, y, z], [0, 0.35 + i * 0.06, 0], 1, p * 0.55], ['box', [0.22, 0.03, 0.64], b, [x, y + 0.11, z], [0, 0.35 + i * 0.06, 0], 1, p]]); }
GEO.kitap = [['box', [0.62, 0.8, 0.16], '#5a2f7a', [0, 0, 0], [0, 0.35, 0.12], 1, 0.6], ['box', [0.56, 0.74, 0.12], '#f0e4c8', [0.05, 0, 0], [0, 0.35, 0.12]], ['box', [0.62, 0.8, 0.03], '#7a45a4', [0.01, 0, 0.09], [0, 0.35, 0.12], 1, 0.8], ['gem', [0.13], '#ffd76a', [0.06, 0.05, 0.13], [0, 0.35, 0.12], [1, 1.4, 0.4], 1.6], ['box', [0.5, 0.04, 0.02], '#d9a441', [0.02, 0.3, 0.12], [0, 0.35, 0.12]], ['box', [0.5, 0.04, 0.02], '#d9a441', [0.08, -0.28, 0.12], [0, 0.35, 0.12]]];
// Kırmızı bir çekirdek, çevresinde dönen altın halka ve sıçrayan kıvılcımlar
GEO.kivilcim = [['gem', [0.24], '#ff5a6a', [0, 0, 0], [0.1, 0.4, 0], [0.8, 1.35, 0.8], 2.2], ['gem', [0.13], '#fff0c8', [0, 0, 0.16], [0, 0, 0], [0.8, 1.4, 0.8], 2.6], ['tor', [0.4, 0.03, 26], '#ffcf6a', [0, 0, 0], [1.1, 0.4, 0], 1, 1.4], ...[0, 1, 2, 3, 4].map((i) => ['gem', [0.06], '#ff9a7a', [Math.cos(i * 1.26 + 0.4) * 0.42, Math.sin(i * 1.26 + 0.4) * 0.42, 0.05], [0, 0, i], 1, 2])];
GEO.muhur = [['cyl', [0.36, 0.36, 0.1, 22], '#8c2a20', [0, 0, 0], [1.4, 0, 0], 1, 0.8], ['tor', [0.33, 0.05, 24], '#d9a441', [0, 0, 0.04], [-0.17, 0, 0], 1, 1.1], ...[0, 1, 2, 3, 4].map((i) => ['cone', [0.07, 0.24, 6], '#ffd76a', [Math.sin((i - 2) * 0.42) * 0.22, Math.cos((i - 2) * 0.42) * 0.17 + 0.02, 0.1], [0, 0, -(i - 2) * 0.42], 1, 1.4]), ['gem', [0.09], '#ff6a4a', [0, -0.1, 0.12], [0, 0, 0], 1, 1.9]];
GEO.tilsim = [['tor', [0.27, 0.045, 24], '#d9a441', [0, -0.05, 0], [0, 0, 0], 1, 1.1], ['gem', [0.2], '#8fe0ff', [0, -0.05, 0.02], [0, 0.4, 0], [0.8, 1.3, 0.8], 1.8], ...[-0.8, -0.27, 0.27, 0.8].map((a) => ['ball', [0.045, 8], '#f2e6c8', [Math.sin(a) * 0.42, 0.28 + Math.cos(a) * 0.12, 0], [0, 0, 0], 1, 1]), ...[-1, 1].map((s) => ['cyl', [0.018, 0.018, 0.36, 6], '#7a4a26', [s * 0.2, 0.3, 0], [0, 0, s * -0.9]])];
for (const k in TAS) GEO[k] = kr(TAS[k].c, RUH[TAS[k].k][2].startsWith('av_'), TAS[k].i);
