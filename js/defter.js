// Yaratık defteri: her türün tanıtımı, dövüş ipucu, yaşadığı bölge ve av ustalığı.
import * as D from './data.js';
import { V, AD } from './yer.js';
import { LORE as YLORE, YENI, QUESTS as YQ } from './bolum.js';
const BOSS2 = [...new Set([...Object.keys(YENI).filter((k) => YENI[k][4].boss), ...YQ.map((q) => q.boss).filter(Boolean)])];
import { G } from './game.js';

// [tanıtım, ipucu]
export const LORE = {
  ...YLORE,
  boar: ['Köyün bostanlarını bir gecede sürer, sabah da çitin öbür yanından utanmadan bakar.', 'Düz koşar. Kırmızı şeridin yanına çekil, geçince arkasından vur.'],
  wolf: ['Kristal kırılınca sürüler tepelerden indi. Artık gündüz de avlanıyorlar.', 'Atılmadan önce kısa bir an çöker. O an yana kaçın, sürüye sırtını verme.'],
  crab: ['Kabuğuna her yıl göl dibinden bir taş daha yapıştırır. Yaşlısını kayadan ayırt edemezsin.', 'Kabuğu sert, adımı ağırdır. Ağır saldırı onu sersemletir.'],
  bandit: ['Kollarına kızıl kuşak bağlayan yol kesiciler. Çoğu eskiden kervan bekçisiydi.', 'Kılıcını geniş savurur. Tam vuruş anında blok yaparsan açıkta kalır.'],
  archer: ['Yağmacıların uzun kolu. Çalının arkasından oku bırakır, sonra başka çalıya geçer.', 'Önce onlara koş. Yakında yalnız küçük bir bıçakları var.'],
  scout: ['Goblin kampının gözü kulağı. Sapanıyla kuş da vurur, yolcu da.', 'Taşı ince bir çizgide gelir. Yana bir adım yeter.'],
  guard: ['Kalkanını çaldığı sofra tahtasından yapar, üstüne bir de diş çizer.', 'Önden gelen hafif vuruşu tutar. Ağır saldırı ya da Kalkan Darbesi kalkanını açar.'],
  shaman: ['Kristal tozunu külle karıştırıp içer. Gördüğünü sandığı şeyler bazen gerçekten gelir.', 'Uzaktan büyü atar. Üstüne yürü, büyüsünü yarıda kes.'],
  shroom: ['Korunun nemi içine sinmiş yürüyen bir mantar. Şapkası titreyince nefesini tut.', 'Çevresine zehir püskürtür. Şişmeye başlayınca iki adım geri çekil.'],
  skel: ['Mezarlığı bekleyen askerler. Nöbetleri bitti ama kimse onlara haber vermedi.', 'Yavaş ama sert vurur. Blokla karşıla, ardından üç vuruşu tamamla.'],
  skelm: ['Öldükten sonra da kitabını bırakmayan bir büyücü. Sayfaların çoğu artık boş.', 'Canı azdır. Savaşçıların arasından geçip önce onu düşür.'],
  spider: ['Ağını rüzgârın en çok uğradığı geçide kurar. Titreşimi senden önce duyar.', 'Zehrini düz tükürür. Kaçınarak dibine gir.'],
  golem: ['Eski ustaların köprü taşımak için uyandırdığı taşlar. Köprüler yıkıldı, onlar kaldı.', 'Yeri dövmeden önce kolunu kaldırır. Dairenin dışına çık, sonra ağır saldırıyla gir.'],
  root: ['Tapınağın köklerinden kopup yürümeyi öğrenmiş bir ağaç gövdesi.', 'Kökleri uzun bir şerit boyunca gelir ve ayağını tutar. Şeritten yana çık.'],
  leech: ['Bataklığın dibinde yıllarca aç bekler. Doyunca biraz daha büyür.', 'Yere bıraktığı balçıkta durma, canını eritir.'],
  toad: ['Çamurdan bir tümsek sanırsın, sonra gözlerini açar.', 'Sıçrayınca ineceği yer kırmızı görünür. İndiği an en savunmasız olduğu andır.'],
  drowned: ['Batık karakolun askerleri. Zırhlarının içinden hâlâ su akar.', 'Darbeye dayanır ama ağırdır. Arkasına geç.'],
  witch: ['Çürüyen otlardan ilaç yapardı. Bataklık yükselince ilaçlar da başka bir şeye dönüştü.', 'Hem büyü atar hem yere zehir döker. Uzakta oyalanma.'],
  karkurt: ['Kar başlayınca tepelerden iner, durunca iz bırakmadan çekilir. Postu yağan karla aynı renktir.', 'Sürüyle gelir. Sırtını bir ağaca ver, çevreni sarmalarına izin verme.'],
  yagmurcu: ['Toprağın altında yağmuru bekler. İlk damlada uyanır, son damlada gömülür.', 'Zaten ıslaktır: yıldırım ona iki kat işler.'],
  firtina: ['Yıldırımın düştüğü yerde kalan öfke. Bulut dağılınca o da dağılır.', 'Uzaktan küre atar. Aranı kapat ya da kürelerin arasından yürü.'],
  kardev: ['Tipide yürüyen bir çığ. Yaklaştığını ayak sesinden anlarsın.', 'Yavaştır ama vurduğu yer donar. Savurduktan sonra dengesi bozulur, bitirişi o an yap.'],
  frostw: ['Kar üstünde iz bırakmaz. Nefesini görürsen zaten çok yaklaşmıştır.', 'Orman kurdundan hızlıdır. Kaçınmak için gücünün yarısını hep sakla.'],
  iceg: ['Buzulun içinde uyuyan golem. Yürürken eklemlerinden kar dökülür.', 'Vurduğu yer bir an donar. Daireyi geniş dolaş.'],
  wisp: ['Zirvede kaybolanların fenerleri. Işığı izleyen bir daha dönmez.', 'Uzakta büyü, yakında ayaz çemberi kullanır. Çemberden sonra bir nefeslik boşluğu olur.'],
  imp: ['Kor Lordu\'nun ocağından sıçrayan kıvılcımlar. Gülüşleri odun çıtırtısına benzer.', 'Ateş topunu atmak için durur. O an yakala.'],
  bat: ['Kanatlarının altında kül taşır. Sürü kalkınca vadi bir süre karanlık olur.', 'Pike yapınca düz gelir. Yana kaçın, yere yakınken vur.'],
  shadow: ['Yarıktan sızan avcı. Yüzü olması gereken yerde senin yüzün var.', 'Bir an kaybolup arkanda belirir. Kaybolduğu anda kalkanı kaldır.'],
  alpha: ['Blackfang. Bütün sürü onun sesine göre avlanır.', 'Canı azalınca sürüsünü çağırır. Önce yavruları temizle.'],
  chief: ['Tahtını kırık arabalardan yaptırdı. Tacı bir çaydanlık kapağı ama kimse gülmeye cesaret edemez.', 'Topuzu ağır iner. İndiği an yanına gir.'],
  queen: ['Vadideki bütün ağların ucu onun ayağına bağlıdır.', 'Zehrini yelpaze gibi saçar. Yanına ya da arkasına geç.'],
  stag: ['Boynuzlarında kristal büyüyen geyik. Ona dokunan avcı bir daha ok atamadı.', 'Uzun koşularını duvarda durdur, sersemleyince yüklen.'],
  king: ['Bataklığın en eski sakini. Taht dediği şey, bir zamanların kervansarayı.', 'Büyük sıçrayışından sonra uzun süre toparlanamaz.'],
  warden: ['Zirvenin kapısını bekleyen dev. Sana kızgın değil, yalnızca görevini yapıyor.', 'Buz çemberi geniştir. Kol kalkınca hemen uzaklaş.'],
  lord: ['Vadinin altındaki ocağı yeniden yakan komutan. Kristali kalbinin yerine koydu.', 'Ateş yağarken durma, sürekli yürü.'],
  cehennem: ['Lav çemberinde bekleyen şövalye. Zırhını çıkarırsa içinde ne kaldığını o da bilmiyor.', 'Yelpaze gibi açılan ateşin arası boştur. O boşluktan geç.'],
  boss: ['Tapınağın Muhafızı. Kristal onu iyileştirmek için girdi, bir daha çıkmadı.', 'Yarı canında öfkelenir ve gökten taş yağdırır. Gücünü o bölüme sakla.'],
};
export const KINDS = Object.keys(LORE);
const BIG = new Set([...BOSS2, 'kardev', 'alpha', 'chief', 'queen', 'stag', 'king', 'warden', 'lord', 'cehennem', 'boss', 'sazana', 'canbeyi', 'gokbekci', 'karafen']);
export const isBig = (k) => BIG.has(k), dost = (k) => !!D.ENEMIES[k]?.peace; // dost: avlanmayan yaratık
// Av ustalığı: alınan her av ödülü o türe %2 daha çok hasar verir
export const mastery = (k) => 2 * (G.S.hc[k] || 0);
const yeri = (k) => { const q = YQ.find((o) => o.boss === k); return [q.lv, ...(!!q.kita === !!V ? q.at : [900, 900])]; };
const spot = (k) => (BOSS2.includes(k) ? yeri(k) : k === 'chief' ? D.CHIEF : k === 'boss' ? D.BOSS : D.ELITES.find((e) => e[0] === k)?.slice(1) || [0, 900, 900]);
/** Türün yaşadığı bölge ve seviye aralığı */
export function home(k) {
  { const y = D.ENEMIES[k]?.yer; if (y) return { zone: V ? y[0] : `${AD[1]}, ${y[0]}`, a: y[1], b: y[1], at: V ? [y[2], y[3]] : null }; }
  { const q = YQ.find((o) => o.boss === k); if (q && !!q.kita !== !!V) return { zone: `${AD[1 - V]}, ${D.DIGER.ZONES.find((o) => o.r && Math.hypot(o.x - q.at[0], o.z - q.at[1]) < o.r)?.name || 'açık arazi'}`, a: q.lv, b: q.lv, at: null }; }
  if (D.HAVA[k]) return { zone: D.HAVA[k][0], a: D.HAVA[k][1], b: 22, at: null };
  const L = BIG.has(k) ? [spot(k)].map(([l, x, z]) => [l, l, x, z]) : [...[...D.CAMPS, ...D.KAMP].filter((c) => c[0] === k).map((c) => [c[1], c[2], c[4], c[5]]), ...D.RIFTS.filter((r) => r[3] === k).map((r) => [r[0], r[0], r[1], r[2]])];
  if (!L.length || (L[0][2] > 800)) { const O = D.DIGER, M = [...O.CAMPS, ...O.KAMP].filter((c) => c[0] === k).map((c) => [c[1], c[2], c[4], c[5]]).concat(O.ELITES.filter((c) => c[0] === k).map((c) => [c[1], c[1], c[2], c[3]]), O.RIFTS.filter((c) => c[3] === k).map((c) => [c[0], c[0], c[1], c[2]])); if (!M.length) return { zone: AD[1 - V], a: D.HUNTS[k] || 1, b: D.HUNTS[k] || 1, at: null }; const [, , x, z] = M[0], o = O.ZONES.find((o) => o.r && Math.hypot(o.x - x, o.z - z) < o.r); return { zone: `${AD[1 - V]}, ${o?.name || 'açık arazi'}`, a: Math.min(...M.map((m) => m[0])), b: Math.max(...M.map((m) => m[1])), at: null }; } const n = {}; let a = 99, b = 0;
  for (const [p, q, x, z] of L) { a = Math.min(a, p); b = Math.max(b, q); const o = D.ZONES.filter((o) => o.r).sort((s, t) => Math.hypot(s.x - x, s.z - z) / s.r - Math.hypot(t.x - x, t.z - z) / t.r)[0], m = Math.hypot(o.x - x, o.z - z) < o.r * 1.15 ? o.name : 'Yeşil Orman'; n[m] = (n[m] || 0) + 1; }
  const P = G.P, near = L.slice().sort((s, t) => Math.hypot(s[2] - P.x, s[3] - P.z) - Math.hypot(t[2] - P.x, t[3] - P.z))[0];
  return { zone: Object.entries(n).sort((p, q) => q[1] - p[1])[0][0], a, b, at: [near[2], near[3]] };
}
export const lvlOf = (k) => D.HUNTS[k] || home(k)?.a || 1;
