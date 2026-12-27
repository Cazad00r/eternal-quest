// Görev tarifi: her görevin nerede yapıldığını, nasıl bitirildiğini ve neye dikkat edileceğini açıkça yazar.
// Yer, görevin noktalarından bulunur; kural görev türünden gelir. Türün anlatamadığı görevlerin kendi satırı OZEL içindedir.
import { V, AD } from './yer.js';
import * as D from './data.js';
import { zoneAt } from './world.js';

const { hypot, atan2, round, PI } = Math;
const YON = ['güneyinde', 'güneydoğusunda', 'doğusunda', 'kuzeydoğusunda', 'kuzeyinde', 'kuzeybatısında', 'batısında', 'güneybatısında'];
export const bolge = (x, z) => (hypot(x, z) < 34 ? (V ? 'Tuz Limanı' : 'Asterra Köyü') : D.SHRINES.find((s) => hypot(s[0] - x, s[1] - z) < 15)?.[2] || zoneAt(x, z)?.name || 'Açık arazi');
/** Bir noktanın yazıyla yeri: bölge, köye göre yönü ve uzaklığı */
export function yeri(x, z) { const d = hypot(x, z); if (d < 34) return V ? 'Tuz Limanı\'nın içinde' : 'Köyün içinde'; return `${bolge(x, z)}, ${V ? 'limanın' : 'köyün'} ${YON[(round(atan2(x, z) / (PI / 4)) + 8) % 8]}, ${round(d / 10) * 10} metre`; }

/** Bildirimde yazan kısa yer adı */
export function kisa(q) { if (!!q.kita !== !!V) return AD[q.kita ? 1 : 0]; if (SERBEST[q.key]) return SERBEST[q.key].split(/[.,]/)[0]; const p = q.at || q.pts?.[0]; return p ? bolge(...p) : 'her yer'; }

export function nerede(q) {
  if (!!q.kita !== !!V) return `${AD[q.kita ? 1 : 0]}. Oraya gemiyle geçilir`; const p = q.at || q.pts?.[0];
  if (q.t === 'courier') return `Teslim yeri: ${D.adi(q.to)}, ${yeri(...p)}`; if (q.t === 'talk' && q.npc) return `${D.adi(q.npc)}, ${yeri(...p)}`; if (q.t === 'upgrade') return `${D.ustaAdi('borin')}, ${yeri(...p)}`;
  if (q.t === 'escort' && q.path) { const s = q.path[q.path.length - 1]; return `${yeri(...p)}. Varış: ${yeri(...s)}`; } if (SERBEST[q.key]) return SERBEST[q.key]; return p ? yeri(...p) : '';
}
// Belli bir yeri olmayan görevler
const SERBEST = { bsk: 'Köyün yakınında, yalnız geceleri. Haritada pembe işaret', dev: 'Dünyanın rastgele bir yerinde. Haritada kırmızı işaret', gok: 'Dünyanın rastgele bir yerinde. Haritada turuncu işaret', az: 'Her bölgede çıkabilir', inf: 'Her bölgede yapılabilir', tep: 'Her bölgede yapılabilir', perfect: 'Her bölgede yapılabilir', hava: 'Her bölgede çıkabilir' };

const TUR = {
  talk: () => ['Yanına gidince çıkan "Konuş" düğmesine bas.'],
  upgrade: () => ['Demircide Güçlendir sekmesini aç, bir eşya seç ve ilk basamağı bas. Gereken külçeyi Borin verir.'],
  kill: (q) => (q.kill?.includes('rift') ? ['Çatlak yerinden kıpırdamaz ama içinden yaratık çıkar. Çatlağa vur, canı bitince kapanır.', 'Haritada mor çatlak simgesiyle görünür.'] : q.n === 1 ? ['Güçlü bir düşman. İksirlerini doldurup git, yerde kırmızı alan görünce hemen dışına çık.', 'Dengesi bozulunca "Bitir" düğmesi çıkar, en büyük hasarı o verir.'] : ['Bu türden yendiğin her yaratık sayılır, oto avda yendiklerin de.', '"Göreve git" en yakın olanına götürür.']),
  gather: (q) => [`Işıldayan noktalara git, "${q.label}" düğmesine bas.`, '"Göreve git" her seferinde en yakındakine götürür.', ...(q.foes ? ['Dokununca bekçisi saldırır.'] : [])],
  rescue: (q) => [`Önce yakındaki düşmanları yen, sonra "${q.label}" düğmesine bas. Düşman yakındayken düğme çalışmaz.`, ...(q.foes ? ['Dokununca yenileri gelir.'] : [])],
  purify: (q) => [`Yanına gidip "${q.label}" düğmesine bas. Yakında düşman varken çalışmaz.`, 'Dokununca bekçileri uyanır, hepsini yenmeden öbürüne geçme.'],
  track: (q) => [...(q.ses || q.ayna ? [] : [q.n > 1 ? `${q.n} nokta tek tek belirir. Birini inceleyince sıradaki görünür, ok hep sıradakini gösterir.` : `İşaretli yere git, "${q.label}" düğmesine bas.`]), ...(q.foes ? ['Son noktada pusu var, canın dolu olsun.'] : [])],
  order: (q) => [`Hepsi aynı yerde durur. Yanına gidince adı düğmede yazar: ${q.names.join(', ')}.`, 'Doğru sıra, görevin sözünde gizli. Yanlış dokunursan baştan başlarsın.', 'Üç kez yanılırsan sıradaki ad açıkça yazılır.'],
  hold: (q) => [`"${q.label}" düğmesine bas ve yerdeki ışık halkasının içinde toplam ${q.sure} saniye kal.`, 'Kısa süre dışarı çıkmak bozmaz, uzun kalırsan tören söner.', 'Her on bir saniyede yeni düşman gelir.'],
  duel: () => ['Dövüş sen meydan okuyunca başlar. İksirlerini önceden doldur.', 'Alandan uzaklaşırsan dövüş baştan başlar. Yerdeki kırmızı alanlardan çık.'],
  zindan: (q) => [`${q.waves.length} oda var. Bir odadaki bütün düşmanları yenince sıradaki açılır.`, 'Düşersen kapıdan yeniden girersin.'],
  defend: (q) => [`Koruma taşının yanındaki "Savunmayı başlat" düğmesine bas. ${q.waves.length} dalga gelir.`, 'Taşa yaklaşan düşmanı önce indir. Alandan uzaklaşma.'],
  escort: (q) => [`${q.ad || 'Flint'} ile konuşunca yola çıkar ve önden gider. Yanından ayrılma.`, 'Ona saldıranları önce indir. Yaralanırsa başa döner, yeniden denersin.'],
  courier: (q) => [`Süre, görevi aldığın an başlar: ${q.time} saniye. "Göreve git" seni kapısına kadar götürür.`, 'Yetişemezsen görevi veren kişiden yeniden alırsın.'],
  race: (q) => [`Atına binip başlangıç kapısından geç. ${q.path.length - 1} kapı, ${q.time} saniye.`, 'Kaçınma düğmesi atı dörtnala kaldırır. Yarışta attan inme.'],
  tame: () => ['Yanına gidip sırtına atla. Hangi yana yatarsa joystick\'i öbür yana it, on beş saniye dayan.', 'Düşersen yeniden denersin.'],
  fish: () => ['Su kenarında çıkan "Olta at" düğmesine bas. Şamandıra dalınca "Vur!", sonra ibreyi altın bölgede tut.', 'Oltan yoksa görev verilince çantana konur.'],
  ucus: (q) => [`"${q.label}" düğmesine bas. Rüzgâr seni kendi götürür, sen yalnız sağa sola yönel.`, `${q.halka} ışık halkası var, en az ${q.enAz} tanesinin içinden geç. Kara buluta girersen bir halka kaybedersin.`],
  kacis: () => ['Başlayınca hiç durma, geçit arkandan çöker. Yetişirse baştan başlarsın.', 'Yerde kırmızı daire görünce yana çekil ya da kaçın, oraya kaya düşer.'],
  feat: () => [], say: () => [],
};
const ANAHTAR = {
  perfect: ['Yaratık vurmak üzereyken, tam son anda kaçın ya da kalkanı kaldır. Doğru anda yaparsan "Kusursuz" yazar.', 'Kolay yaratıklarla da çalışabilirsin, hepsi sayılır.'],
  inf: ['Seçkin ya da boss bir düşmanı ağır vuruşlarla sersemlet. Diz çökünce çıkan "Bitir" düğmesine bas.', 'Topuz ve ağır vuruş dengeyi en çabuk bozar.'],
  tep: ['Islak düşmana yıldırım, donmuşa ağır vuruş, kuru ota ateş tepkime çıkarır. Silahına Efsuncu Raven element işler.'], yemek: ['Göl kıyısındaki ateşe git, "Pişir" düğmesine bas. Sepetinde balık yoksa önce olta at.'],
  syf: ['Sayfalar açık arazide, rahlelerin üstünde durur. Hangi bölgede oldukları Görevler, Günlük sekmesinde yazar.', '"Göreve git" en yakın sayfaya götürür.'], hzn: ['Çantandaki haritaya bak ya da "Göreve git"e bas. Çarpının üstünde "Kaz" düğmesi çıkar.', 'Kazarken yağmacılar gelebilir.'],
  bsk: ['Hava kararınca köyün yakınında kapı açılır. Üç dalgayı ve öncüyü yen.', 'Beklemek istemezsen ateş başında geceye kadar dinlen.'], dev: ['Dev arada bir uyanır, haritada kırmızı işaret belirir. Gezginler sana yardım eder.', 'O sırada başka görev yapabilirsin, uyanınca haber verilir.'],
  gok: ['Gök taşı arada bir düşer, haritada turuncu işaret belirir. Soğumadan yanına git ve vurarak kır.'], az: ['Adının başında Azgın, Kadim ya da Lanetli yazar, çevresinde ışık döner. Avlanırken karşına çıkar.'],
};
// Göreve özgü eksik bilgi
const OZEL = {
  golem: ['Bitirince Muhafız Tapınağı\'nın mührü kalkar.'], north: ['Flint köyde değil, zirvede seni bekliyor.'], k6_haber: ['Fenwick köyde değil, bataklıktaki kulübesinde.'], mist: ['Fenwick bataklıktaki kulübesinde. Yeşil ışıldayan su zehirlidir, üstünde durma.'],
  k6_gece: ['Yalnız gece sayılır. Köydeki ateş başında geceye kadar dinlenebilirsin.'], l_iz: ['İzler yalnız gece okunur. Ateş başında geceye kadar dinlenebilirsin.'], hayalet: ['Yalnız gece çıkar. Gün içindeysen ateş başında geceye kadar dinlen.'],
  hava: ['Yağmurda, fırtınada ya da karda çıkarlar. Hava durumu haritanın köşesinde yazar.', 'Hava uygun değilse başka görev yap, bozunca haber verilir.'], s_ses: ['Çan sesini kıyı boyunca izle. Panelde sesin uzakta mı, yakında mı olduğu yazar. Ok kabaca yönü gösterir.', 'Ses "tam buralarda" olunca "Suya kulak ver" düğmesi çıkar. Dört yerde tekrarla.'],
  c_ayna: ['Önce bir aynaya dokun. Eski gün bir süre açık kalır, içindekiler yalnız o sırada görünür.'], c_tas: ['Önce bir aynaya dokun. Kalıplar yalnız eski günde görünür. Süre biterse yeniden aynaya dokun, topladıkların sayılı kalır.'],
  l_leviathan: ['Güvertenin dört köşesinde zıpkın var. Leviathan yüzeye çıkarken gölgesine en yakın zıpkını at.'], l_dal3: ['Kabuğu sökünce bekçi yengeç gelir. Kıskacını kapatmasını bekle, sonra vur. Önden kabuğa vurmak seni sersemletir.'], v_zincir: ['Adalar arasında yürünmez. Ada kıyısındaki rüzgâr sütununa git, "Rüzgâra bin" düğmesine bas, seni öbür adaya taşır.'],
  k5_ton: ['İpucu: yılan toprağın altında yaşar, baykuş geceyi bekler.'], k9_ad: ['İpucu: adları ve ne yaptıklarını Unutulmuş Mezarlık\'taki taşlarda okudun. Son sırada bunları yazan kişi var.'], x_son7: ['İpucu: orman yeşil, bataklık mavi, zirve beyaz, kül kızıl, dağ kehribar, ağ mor, göl turkuaz.'],
  g_storm: ['Rüzgâr çizgileri nereye akıyorsa oraya savrulursun, ters yana yürü. Kenardaki yıldırım çemberinden uzak dur.', 'Gökteyken yıldırım çizgilerinin arasında bekle. Zincire sarınınca önce üç zinciri kır.'], f_isolde: ['İkinci perdede ışıkla aynı yöne dön ve dört aynayı kır.', 'Üçüncü perdede yerdeki altı harfi sırayla topla. O zamana dek vuruşların az işler.'], g_boynuz: ['İpucu: gece güneşi hiç görmez, akşam gölgesi uzundur, öğlen gölge yoktur.'], f_ninni: ['İpucu: rüzgâr, deniz, ateş, kuş.'], g_lark: ['Son levhadan sonra bir karar vereceksin. Kararın geri dönüşü yoktur ve ada ona göre değişir.'], f_cagri: ['Gelenler, liman halkının yan görevlerini bitirdikçe ve düşen adalardan kurtardıkça çoğalır.'], f_kusatma: ['Gelen dostların ateşin çevresinde dövüşür. Daha kalabalık gelmek istersen önce limandaki yan görevleri bitir.'],
  l_dal2: ['İpucu: en yüksekteki Kule, gemileri karşılayan İskele, yerin altındaki Tuz, çekiç sesi Tersane.'], c_firin: ['İpucu: Poyraz kuzeydoğudan, Keşişleme güneydoğudan, Lodos güneybatıdan, Karayel kuzeybatıdan eser.'],
};
const DALLI = { l_dal2: 'order', l_dal3: 'gather' }; // karara göre türü değişen görevler: satır yalnız bu türde geçerli
/** Görevin nasıl bitirileceği, kısa maddeler hâlinde */
export function nasil(q) { const L = [...(q.key && ANAHTAR[q.key] || TUR[q.t]?.(q) || []), ...(DALLI[q.id] && DALLI[q.id] !== q.t ? [] : OZEL[q.id] || [])]; if (q.id === 'hava') L.splice(0, 2); if (q.gece && !OZEL[q.id]) L.push('Yalnız gece yapılır. Ateş başında geceye kadar dinlenebilirsin.'); return L; }
