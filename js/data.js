import { MLZ, TAS, ZESYA } from './malzeme.js';
import { TESYA, TSET, TES } from './takim.js';
import * as BM from './bolum.js';
import { V } from './yer.js';
import * as KT from './kita.js';
import * as DG from './denge.js';
// Oyunun tüm ayar ve içerik verisi. Denge değişiklikleri için önce buraya bakın.
// Koordinatlar: x doğu, z güney. Dünya yaklaşık -220..220 arası, köy (0, 0).

export const YUVA = V ? KT.YUVA : [];
export const RARITY = [
  { name: 'Normal', color: '#aab4bf' },
  { name: 'Nadir', color: '#4aa3ff' },
  { name: 'Destansı', color: '#b26bff' },
  { name: 'Efsanevi', color: '#ffb52e' },
  { name: 'Mistik', color: '#ff5a48' },
];
// Çantada yığın hâlinde duran malzemeler. key: kayıttaki alan
export const MATS = {
  potion: { name: 'Can İksiri', key: 'potions', text: 'Canının bir bölümünü hemen yeniler. Şifacı Mira her uğradığında doldurur.' },
  iron: { name: 'Demir Cevheri', key: 'iron', text: 'Ham demir. Borin\'in ocağında külçeye döner. Demir damarlarından kazılır, parçalanan eşyalardan ve kimi yaratıklardan da çıkar.' },
  dust: { name: 'Yarık Tozu', key: 'dust', text: 'Yüksek güçlendirmelerde ve üst efsun satırlarında gerekir. Seçkin yaratıklardan, yarıklardan ve üst nadirlikteki eşyalardan gelir.' },
  rune: { name: 'Efsun Taşı', key: 'rune', text: 'Efsuncu Raven bununla eşyalara özellik ekler ve değiştirir. Beşinci seviyeden sonraki yaratıklardan düşer, seçkinlerde daha boldur.' },
  hzn: { name: 'Hazine Haritası', key: 'hz', text: 'Güçlü yaratıklardan ve sandıklardan çıkar. Çarpının yerine git, toprağı kaz. Bazı gömülerin bekçisi vardır.' },
};

Object.assign(MATS, MLZ, TAS); // yaratık malzemeleri ve ruh taşları

export const SLOTS = { weapon: 'Silah', shield: 'Kalkan', head: 'Başlık', chest: 'Göğüslük', boots: 'Bot', ring: 'Yüzük', glove: 'Eldiven', neck: 'Kolye' };

// atk saldırı, def savunma, hp can, crit kritik %, en enerji yenilenmesi, spd hız %. Görünümler gear.js içinde, aynı anahtarlarla.
export const ITEMS = {
  eski_kilic: { name: 'Eski Kılıç', slot: 'weapon', r: 0, lvl: 1, atk: 4, text: 'Uyandığında yanında duruyordu. Kabzasındaki arma silinmiş.' },
  demir_kilic: { name: 'Demir Kılıç', slot: 'weapon', r: 0, lvl: 3, atk: 6, text: 'Borin\'in örsünden çıkan sade kılıç. Süsü yok, sözü sağlam.' },
  savas_baltasi: { name: 'Savaş Baltası', slot: 'weapon', w: 'balta', r: 0, lvl: 5, atk: 9, crit: 2, text: 'Odun da yarar, kalkan da. Ağırlığı ağzında toplanmış.' },
  topuz: { name: 'Çivili Topuz', slot: 'weapon', w: 'topuz', r: 0, lvl: 4, atk: 7, hp: 8, text: 'Zırhın üstünden bile hissedilir.' },
  avci_kilici: { name: 'Avcı Kılıcı', slot: 'weapon', r: 1, lvl: 2, atk: 8, crit: 3, text: 'Kurt avcılarının tercih ettiği hafif, kavisli kılıç.' },
  goblin_satiri: { name: 'Goblin Satırı', slot: 'weapon', w: 'balta', r: 2, lvl: 4, atk: 13, crit: 5, text: 'Kaba ama keskin. Şefin en iyi adamına aitti.' },
  sef_kilici: { name: 'Şefin Ağır Kılıcı', slot: 'weapon', r: 3, lvl: 6, atk: 20, crit: 4, hp: 20, text: 'Goblin Şefi bunu bir şövalyeden almıştı.' },
  kemik_kilic: { name: 'Kemik Biçen', slot: 'weapon', r: 2, lvl: 7, atk: 23, crit: 6, text: 'Mezarlığın eski bekçisi hâlâ onu arıyor.' },
  buz_kilici: { name: 'Ayaz Dişi', slot: 'weapon', elm: 'buz', r: 3, lvl: 10, atk: 33, crit: 7, en: 1, text: 'Hiç erimeyen buzdan yontulmuş. Dokunduğu yer beyazlar.' },
  kor_kilici: { name: 'Kor Yutan', slot: 'weapon', elm: 'ates', r: 4, lvl: 12, atk: 46, crit: 10, text: 'Kül Vadisi\'nin kalbinde dövüldü, içindeki kor hiç sönmedi.' },
  kristal_kilic: { name: 'Kristal Kılıç', slot: 'weapon', r: 4, lvl: 10, atk: 42, crit: 8, en: 2, text: 'Yeşil kristalin ışığıyla dövülmüş. Kombo bitirici, kristal dalgası yayar.' },
  kurt_disi: { name: 'Blackfang\'in Dişi', slot: 'weapon', r: 3, lvl: 5, atk: 16, crit: 8, ls: 2, only: 'alpha', text: 'Sürünün lideri bu dişle yüz avcı durdurdu. Kökündeki kırmızı damar hâlâ sıcak.' },
  hukumdar_kilici: { name: 'Son Hükümdarın Kılıcı', slot: 'weapon', r: 4, lvl: 20, atk: 74, crit: 11, ls: 2, en: 2, only: 'echo', text: 'Nharos yedinci bekçiyken bunu ışık için taşıyordu. Gölge, çeliğin içinde bekliyor.' },
  cehennem_kilici: { name: 'Cehennem Biçeni', slot: 'weapon', elm: 'ates', r: 4, lvl: 22, atk: 84, crit: 13, hp: 40, only: 'cehennem', text: 'Kül Vadisi\'nin altındaki kapıyı tutan şövalyenin silahı. Kını yoktur, hiçbir kın dayanmaz.' },
  // ---------- 0.20: silah türleri ve sınıflar ----------
  buz_baltasi: { name: 'Kırağı Baltası', slot: 'weapon', w: 'balta', elm: 'buz', r: 3, lvl: 11, atk: 37, crit: 6, hp: 25, text: 'İki ağzı da donmuş nehirden kesilmiş. Vurduğu yerde çatlak sesi kalır.' },
  kor_baltasi: { name: 'Kor Yaran', slot: 'weapon', w: 'balta', elm: 'ates', r: 4, lvl: 14, atk: 54, crit: 9, hp: 30, text: 'Kor Lordu\'nun kapısını bu balta açtı. Kapının yarısı hâlâ üstünde.' },
  kemik_topuz: { name: 'Mezar Topuzu', slot: 'weapon', w: 'topuz', r: 2, lvl: 7, atk: 23, hp: 24, text: 'Sahibini tanıyanlar konuşmuyor. Kafatası konuşuyor mu, orası tartışmalı.' },
  gok_topuz: { name: 'Gök Demiri Topuz', slot: 'weapon', w: 'topuz', elm: 'simsek', r: 4, lvl: 13, atk: 49, hp: 45, crit: 6, text: 'Düşen bir yıldızın çekirdeğinden dövüldü. Fırtınada kendi kendine uğuldar.' },
  av_mizragi: { name: 'Av Mızrağı', slot: 'weapon', w: 'mizrak', r: 0, lvl: 2, atk: 6, crit: 1, text: 'Domuz avcılarının silahı. Boyu, dişle arana girsin diyedir.' },
  muhafiz_mizragi: { name: 'Muhafız Mızrağı', slot: 'weapon', w: 'mizrak', r: 2, lvl: 6, atk: 19, crit: 4, def: 2, text: 'Asterra kapısında kırk yıl nöbet tuttu. Püskülü her bahar yenilenirdi.' },
  ayaz_mizragi: { name: 'Buz Dikeni', slot: 'weapon', w: 'mizrak', elm: 'buz', r: 3, lvl: 11, atk: 35, crit: 8, en: 1, text: 'Zirvedeki bir sarkıttan. Güneşte bile su vermez.' },
  firtina_mizragi: { name: 'Fırtına Mızrağı', slot: 'weapon', w: 'mizrak', elm: 'simsek', r: 4, lvl: 13, atk: 50, crit: 10, spd: 3, text: 'Yıldırımın düştüğü yere saplanmış bulundu. Kimse çekip almaya cesaret edememişti.' },
  yol_hanceri: { name: 'Yolcu Hançerleri', slot: 'weapon', w: 'hancer', r: 0, lvl: 2, atk: 5, crit: 3, text: 'Biri ekmek keser, öteki yol keseni.' },
  golge_hanceri: { name: 'Gölge Hançerleri', slot: 'weapon', w: 'hancer', r: 2, lvl: 7, atk: 21, crit: 8, spd: 2, text: 'Işıkta iki, karanlıkta kaç tane olduğu bilinmez.' },
  orumcek_hanceri: { name: 'Kraliçenin Dişleri', slot: 'weapon', w: 'hancer', r: 3, lvl: 10, atk: 32, crit: 10, ls: 1, text: 'Örümcek Kraliçesi\'nin ağzından söküldü. Hâlâ ıslak.' },
  kristal_hancer: { name: 'Kristal İkizler', slot: 'weapon', w: 'hancer', r: 4, lvl: 12, atk: 44, crit: 13, en: 1, text: 'Aynı taştan kesildiler. Birine vurunca öteki çınlar.' },
  // Yaylar
  av_yayi: { name: 'Eski Av Yayı', slot: 'weapon', w: 'yay', r: 0, lvl: 1, atk: 4, text: 'Kirişi üç kez değişmiş, ağacı hiç. Dedenin parmak izi kabzada duruyor.' },
  uzun_yay: { name: 'Uzun Yay', slot: 'weapon', w: 'yay', r: 0, lvl: 3, atk: 6, crit: 2, text: 'Boyu seninki kadar. Dişbudaktan, düz ve sabırlı.' },
  nobet_yayi: { name: 'Nöbetçi Yayı', slot: 'weapon', w: 'yay', r: 0, lvl: 5, atk: 9, hp: 12, text: 'Uçları demirle bağlı. Köyün duvarında kırk gece beklemiş.' },
  karaagac_yay: { name: 'Karaağaç Yay', slot: 'weapon', w: 'yay', r: 1, lvl: 3, atk: 8, crit: 3, text: 'Fırtınada devrilen karaağaçtan. Eğilmeyi biliyor, kırılmayı bilmiyor.' },
  boynuz_yay: { name: 'Boynuz Yay', slot: 'weapon', w: 'yay', r: 2, lvl: 6, atk: 19, crit: 5, text: 'Bozkır işi: boynuz, sinir ve ağaç. At sırtında kurulmak için yapılmış.' },
  kusatma_yayi: { name: 'Kuşatma Yayı', slot: 'weapon', w: 'yay', r: 3, lvl: 8, atk: 27, crit: 6, hp: 15, text: 'Çelik kolları surların üstünden atılsın diye dövüldü. Germek ayrı bir zanaat.' },
  ayaz_yayi: { name: 'Ayaz Yayı', slot: 'weapon', w: 'yay', elm: 'buz', r: 3, lvl: 11, atk: 35, crit: 8, en: 1, text: 'Kirişi donmuş nefesten. Okları varmadan üşütür.' },
  kristal_yay: { name: 'Kristal Yay', slot: 'weapon', w: 'yay', elm: 'simsek', r: 4, lvl: 10, atk: 41, crit: 9, en: 2, text: 'Yeşil kristalin iki dalı. Her atışta aynı notayı çalar.' },
  kor_yayi: { name: 'Kor Kirişi', slot: 'weapon', w: 'yay', elm: 'ates', r: 4, lvl: 13, atk: 50, crit: 11, text: 'Germek için eldiven ister, bırakmak için cesaret.' },
  kurt_yayi: { name: 'Blackfang\'in Yayı', slot: 'weapon', w: 'yay', r: 3, lvl: 5, atk: 16, crit: 9, spd: 2, only: 'alpha', text: 'Sürünün liderinin kaburgalarından. Oku bırakınca uluma gibi bir ses kalır.' },
  hukumdar_yayi: { name: 'Son Hükümdarın Yayı', slot: 'weapon', w: 'yay', r: 4, lvl: 20, atk: 73, crit: 13, ls: 1, en: 2, only: 'echo', text: 'Nharos bunu yalnız bir kez gerdi. Ok hâlâ uçuyor derler.' },
  cehennem_yayi: { name: 'Cehennem Dalı', slot: 'weapon', w: 'yay', elm: 'ates', r: 4, lvl: 22, atk: 83, crit: 14, hp: 30, only: 'cehennem', text: 'Kapıyı tutan şövalye onu atmaya kıyamamış, sen kıyma.' },
  // Asalar
  cirak_asasi: { name: 'Çırak Asası', slot: 'weapon', w: 'asa', r: 0, lvl: 1, atk: 4, text: 'Ucundaki cam bilye bir pazardan. İçindeki ışık değil.' },
  disbudak_asa: { name: 'Dişbudak Asa', slot: 'weapon', w: 'asa', r: 0, lvl: 3, atk: 6, en: 0.5, text: 'Çatalında bir nehir taşı var. Taş suyu, ağaç rüzgârı hatırlar.' },
  gezgin_asasi: { name: 'Gezgin Asası', slot: 'weapon', w: 'asa', r: 0, lvl: 5, atk: 9, hp: 12, text: 'Demir halkalı, ucu fenerli. Yolu da gösterir, yerini de.' },
  mese_asa: { name: 'Meşe Asa', slot: 'weapon', w: 'asa', r: 1, lvl: 3, atk: 8, en: 0.5, crit: 2, text: 'Kesilmemiş, istenmiş. Üstündeki yaprak hiç solmaz.' },
  kemik_asa: { name: 'Fısıldayan Asa', slot: 'weapon', w: 'asa', r: 2, lvl: 6, atk: 19, en: 1, crit: 3, text: 'Geceleri konuşur. Söyledikleri çoğunlukla hava durumu.' },
  arma_asasi: { name: 'Mor Mühür Asası', slot: 'weapon', w: 'asa', r: 3, lvl: 8, atk: 27, en: 1, cdr: 3, text: 'Yedinci bekçinin okulundan. Halkanın içindeki taş kendi kendine döner.' },
  ayaz_asasi: { name: 'Kırağı Asası', slot: 'weapon', w: 'asa', elm: 'buz', r: 3, lvl: 11, atk: 35, en: 1.5, cdr: 3, text: 'Ucuna dokunma. Dokunursan da çekme.' },
  kristal_asa: { name: 'Kristal Asa', slot: 'weapon', w: 'asa', elm: 'simsek', r: 4, lvl: 10, atk: 41, en: 2, cdr: 4, text: 'Altın pençe taşı tutmuyor, taş pençeye izin veriyor.' },
  kor_asasi: { name: 'Kor Asası', slot: 'weapon', w: 'asa', elm: 'ates', r: 4, lvl: 13, atk: 50, en: 1.5, crit: 8, text: 'İçindeki kor hiç küçülmedi. Yanında çay demleyen olmuş.' },
  kurt_asasi: { name: 'Blackfang\'in Asası', slot: 'weapon', w: 'asa', r: 3, lvl: 5, atk: 16, en: 1, crit: 6, only: 'alpha', text: 'Kafatası seni izliyor. Uzun süre bakarsan göz kırpıyor.' },
  hukumdar_asasi: { name: 'Son Hükümdarın Asası', slot: 'weapon', w: 'asa', r: 4, lvl: 20, atk: 73, en: 3, cdr: 5, crit: 8, only: 'echo', text: 'Yedi bekçinin meclisinde bu asa yere vurulunca susulurdu.' },
  cehennem_asasi: { name: 'Kapı Asası', slot: 'weapon', w: 'asa', elm: 'ates', r: 4, lvl: 22, atk: 83, en: 2, crit: 12, only: 'cehennem', text: 'Cehennem Şövalyesi\'nin elinden. Kapı kapandı, asa kapanmadı.' },
  // Okçunun okluğu, büyücünün kitabı: kalkan yerine kuşanılır
  bez_okluk: { name: 'Bez Okluk', slot: 'shield', w: 'okluk', r: 0, lvl: 1, def: 1, crit: 1, text: 'Yirmi ok alır, on dokuzunu gösterir.' },
  deri_okluk: { name: 'Avcı Okluğu', slot: 'shield', w: 'okluk', r: 1, lvl: 3, def: 3, crit: 2, hp: 6, text: 'Koşarken ses çıkarmasın diye içi keçeli.' },
  izci_oklugu: { name: 'Bozkır Okluğu', slot: 'shield', w: 'okluk', r: 2, lvl: 5, def: 5, crit: 3, hp: 14, text: 'Ağzındaki dişler süs değil, okları ayırır.' },
  golge_oklugu: { name: 'Gölge Okluğu', slot: 'shield', w: 'okluk', r: 3, lvl: 9, def: 9, crit: 5, hp: 34, text: 'Elini atınca ok hep parmağının ucundadır.' },
  safak_oklugu: { name: 'Şafak Okluğu', slot: 'shield', w: 'okluk', r: 4, lvl: 11, def: 13, crit: 7, hp: 55, text: 'Boşaldığını gören olmamış.' },
  cirak_kitabi: { name: 'Çırak Defteri', slot: 'shield', w: 'kitap', r: 0, lvl: 1, def: 1, en: 0.5, text: 'İlk sayfası: "Ateşi içeride deneme." İkinci sayfası yanık.' },
  ot_kitabi: { name: 'Şifalı Otlar', slot: 'shield', w: 'kitap', r: 1, lvl: 3, def: 3, en: 0.7, hp: 10, text: 'Kenarına Mira\'nın el yazısıyla notlar düşülmüş.' },
  rune_kitabi: { name: 'Mavi Rün Kitabı', slot: 'shield', w: 'kitap', r: 2, lvl: 5, def: 5, en: 1, hp: 20, text: 'Okunmak için değil, hatırlatmak için yazılmış.' },
  kadim_kitap: { name: 'Kadim Kitap', slot: 'shield', w: 'kitap', r: 3, lvl: 9, def: 9, en: 1.5, hp: 42, cdr: 2, text: 'Dilini bilen kalmadı. Kitap seni bekleyebilir.' },
  safak_kitabi: { name: 'Şafak Kitabı', slot: 'shield', w: 'kitap', r: 4, lvl: 11, def: 13, en: 2, hp: 65, cdr: 3, text: 'Kapağındaki güneş, dışarıda hava ne olursa olsun ısıtır.' },
  tahta_kalkan: { name: 'Tahta Kalkan', slot: 'shield', r: 0, lvl: 1, def: 2, text: 'Köylülerin yaptığı sade bir kalkan.' },
  yuvarlak_kalkan: { name: 'Yuvarlak Kalkan', slot: 'shield', r: 0, lvl: 4, def: 4, hp: 5, text: 'Kenarı demir, ortası meşe. Zırhçı bundan haftada üç tane satar.' },
  demir_kalkan: { name: 'Demir Kalkan', slot: 'shield', r: 1, lvl: 2, def: 5, hp: 10, text: 'Köy muhafızlarından kalma.' },
  yengec_kalkan: { name: 'Yengeç Kabuğu Kalkan', slot: 'shield', r: 2, lvl: 4, def: 8, hp: 18, text: 'Gümüş Göl\'ün en yaşlı yengecinden.' },
  kabuk_kalkan: { name: 'Kadim Kabuk Kalkan', slot: 'shield', r: 3, lvl: 9, def: 15, hp: 45, text: 'Muhafızın kabuğundan oyulmuş.' },
  ay_kalkani: { name: 'Şafak Siperi', slot: 'shield', r: 4, lvl: 11, def: 21, hp: 70, text: 'İlk ışıkta parlar. Yedi bekçiden birine aitti.' },
  zincir_baslik: { name: 'Demir Başlık', slot: 'head', r: 0, lvl: 4, hp: 17, def: 2, text: 'Tek parça dövülmüş. İçine bir bez koymanı öneririz.' },
  deri_baslik: { name: 'Deri Başlık', slot: 'head', r: 0, lvl: 1, hp: 12, def: 1, text: 'Yağmurdan korur, kılıçtan az.' },
  demir_migfer: { name: 'Muhafız Miğferi', slot: 'head', r: 1, lvl: 3, hp: 22, def: 3, text: 'Alnındaki çizik, sahibinin son hatırası.' },
  goblin_migferi: { name: 'Goblin Miğferi', slot: 'head', r: 2, lvl: 5, hp: 34, def: 5, text: 'Biraz kokuyor ama sağlam. Boynuzları gerçek.' },
  kemik_tac: { name: 'Şövalye Miğferi', slot: 'head', r: 3, lvl: 8, hp: 55, def: 8, crit: 2, text: 'Tepeliği hâlâ dimdik. Unutulmuş Mezarlık\'tan.' },
  ejder_migferi: { name: 'Ejder Tacı', slot: 'head', r: 4, lvl: 12, hp: 85, def: 12, crit: 4, text: 'Altın boynuzları ateşin içinde bile soğuk kalır.' },
  deri_zirh: { name: 'Deri Göğüslük', slot: 'chest', r: 0, lvl: 1, hp: 18, def: 2, text: 'Köy tabakçısının işi.' },
  zincir_zirh: { name: 'Demir Göğüslük', slot: 'chest', r: 0, lvl: 4, hp: 26, def: 4, text: 'Cilasız ama dürüst. Zırhçı her perçinini kendi çakar.' },
  avci_zirhi: { name: 'Avcı Zırhı', slot: 'chest', r: 1, lvl: 3, hp: 34, def: 5, text: 'Kurt postuyla güçlendirilmiş.' },
  demir_zirh: { name: 'Çelik Muhafız Zırhı', slot: 'chest', r: 2, lvl: 5, hp: 50, def: 8, text: 'Bronz omuzlukları köyün son demircisinin imzası.' },
  sovalye_zirhi: { name: 'Kayıp Şövalye Zırhı', slot: 'chest', r: 3, lvl: 8, hp: 82, def: 13, text: 'Göğsündeki arma, kılıcındaki silinmiş armaya benziyor.' },
  kristal_zirh: { name: 'Kristal Bekçi Zırhı', slot: 'chest', r: 4, lvl: 10, hp: 120, def: 19, en: 1, text: 'Omuzlarındaki kristaller tehlike yaklaşınca parlar.' },
  kor_zirhi: { name: 'Kor Lordu Zırhı', slot: 'chest', r: 4, lvl: 13, hp: 150, def: 23, crit: 3, text: 'Çatlaklarından hâlâ lav sızıyor.' },
  yol_botu: { name: 'Yolcu Botu', slot: 'boots', r: 0, lvl: 1, def: 1, spd: 3, text: 'Uzun yollar için.' },
  demir_cizme: { name: 'Demir Çizme', slot: 'boots', r: 0, lvl: 4, def: 2, spd: 2, hp: 5, text: 'Ağır basar, sağlam basar.' },
  avci_botu: { name: 'Avcı Çizmesi', slot: 'boots', r: 1, lvl: 3, def: 2, spd: 5, hp: 6, text: 'Kürklü, sessiz ve sıcak.' },
  iz_botu: { name: 'İz Sürücü Botu', slot: 'boots', r: 2, lvl: 5, def: 4, spd: 8, hp: 14, text: 'Adımların neredeyse duyulmaz.' },
  sovalye_botu: { name: 'Şövalye Dizliği', slot: 'boots', r: 3, lvl: 8, def: 7, spd: 9, hp: 28, text: 'Ağır görünür, tüy kadar hafiftir.' },
  ejder_botu: { name: 'Rüzgâr Kanadı', slot: 'boots', r: 4, lvl: 11, def: 10, spd: 14, hp: 40, text: 'Topuklarındaki altın kanatlar süs değil.' },
  bakir_yuzuk: { name: 'Bakır Yüzük', slot: 'ring', r: 1, lvl: 1, crit: 4, text: 'İç yüzünde okunmayan bir isim var.' },
  orumcek_yuzuk: { name: 'Örümcek Gözü', slot: 'ring', r: 2, lvl: 7, crit: 7, atk: 4, text: 'Bazen sana göz kırpıyor.' },
  firtina_yuzuk: { name: 'Fırtına Halkası', slot: 'ring', r: 3, lvl: 5, crit: 5, atk: 5, spd: 2, only: 'firtina', text: 'Hava kapanınca parmağında uğuldar.' },
  kristal_yuzuk: { name: 'Kristal Yüzük', slot: 'ring', r: 3, lvl: 6, crit: 7, en: 2, text: 'Taşı, çatlak kristalinle aynı ritimde parlıyor.' },
  kor_yuzuk: { name: 'Alev Mührü', slot: 'ring', r: 4, lvl: 12, crit: 11, atk: 10, en: 2, text: 'Parmağını yakmaz, düşmanını yakar.' },
  sargi_eldiven: { name: 'Sargılı Eldiven', slot: 'glove', r: 0, lvl: 2, def: 1, atk: 1, text: 'Nasırı saklar, kabzayı kaydırmaz.' },
  avci_eldiven: { name: 'Avcı Eldiveni', slot: 'glove', r: 1, lvl: 3, def: 2, crit: 2, hp: 5, text: 'Yay kirişi için iki parmağı kalın dikilmiş.' },
  demir_eldiven: { name: 'Muhafız Eldiveni', slot: 'glove', r: 2, lvl: 5, def: 4, atk: 2, hp: 12, text: 'Avucunda bir mührün izi var: Asterra kapı nöbeti.' },
  sovalye_eldiven: { name: 'Kayıp Şövalye Eldiveni', slot: 'glove', r: 3, lvl: 8, def: 6, atk: 4, hp: 22, text: 'Bir yemin ederken sıkılmış, bir daha açılmamış gibi.' },
  kristal_eldiven: { name: 'Kristal Bekçi Eldiveni', slot: 'glove', r: 4, lvl: 10, def: 8, atk: 6, hp: 30, en: 0.5, text: 'Parmak uçları karanlıkta hafifçe ışır.' },
  kor_eldiven: { name: 'Kor Lordu Eldiveni', slot: 'glove', r: 4, lvl: 13, def: 9, atk: 9, hp: 32, crit: 3, text: 'Tokalaşmak için uygun değildir.' },
  nazar_boncugu: { name: 'Nazar Boncuğu', slot: 'neck', r: 0, lvl: 2, hp: 8, text: 'Bastion bunu her yola çıkana takar. İşe yaradığını söyleyen çok.' },
  kurt_kolye: { name: 'Kurt Dişi Kolye', slot: 'neck', r: 1, lvl: 3, hp: 10, crit: 2, text: 'Üç diş, üç av. Dördüncüyü sen takacaksın.' },
  muhafiz_kolye: { name: 'Muhafız Madalyonu', slot: 'neck', r: 2, lvl: 5, hp: 25, def: 3, text: 'Köy muhafızlarına yirminci yıllarında verilirdi. Pek azı aldı.' },
  kar_kolye: { name: 'Kar Tanesi', slot: 'neck', r: 3, lvl: 6, hp: 32, def: 3, en: 0.5, only: 'kardev', text: 'Altı kolu da birbirinden farklı. Avucunda erimiyor.' },
  sovalye_kolye: { name: 'Silinmiş Arma', slot: 'neck', r: 3, lvl: 8, hp: 45, def: 4, rg: 1, text: 'Kılıcındaki armanın aynısı. Bunu biri özenle kazımış.' },
  kristal_kolye: { name: 'Kristal Damla', slot: 'neck', r: 4, lvl: 10, hp: 50, en: 1.5, cdr: 3, text: 'Bozulmadan önceki kristalden kopan tek damla.' },
  kor_kolye: { name: 'Kor Yürek', slot: 'neck', r: 4, lvl: 13, hp: 60, atk: 8, ls: 1, text: 'Avucuna alınca kendi kalbinle aynı anda atar.' },
};

Object.assign(ITEMS, TESYA); // 24-48. seviyelerin takımları
Object.assign(ITEMS, ZESYA); // yalnız demircide dövülen eşyalar

// ---------- Takımlar ----------
// Aynı takımdan 2, 3 ve 5 parça takınca bonuslar açılır. ap, hv, dp: saldırı, can ve savunma yüzdesi
export const SETS = {
  avci: { name: 'Avcı Takımı', c: '#8fd06a', set: ['avci_kilici', 'avci_zirhi', 'avci_botu', 'avci_eldiven', 'kurt_kolye'], b: { 2: { crit: 3 }, 3: { cd: 10 }, 5: { ap: 8, spd: 5 } } },
  muhafiz: { name: 'Muhafız Takımı', c: '#8fb4e0', set: ['demir_migfer', 'demir_zirh', 'demir_kalkan', 'demir_eldiven', 'muhafiz_kolye'], b: { 2: { dp: 8 }, 3: { dr: 3 }, 5: { hv: 12, ap: 5 } } },
  sovalye: { name: 'Kayıp Şövalye Takımı', c: '#c08aff', set: ['sef_kilici', 'kemik_tac', 'sovalye_zirhi', 'sovalye_botu', 'sovalye_eldiven', 'sovalye_kolye'], b: { 2: { hv: 6 }, 3: { cd: 15 }, 5: { ap: 10, dr: 4 } } },
  kristal: { name: 'Kristal Bekçi Takımı', c: '#6dffae', set: ['kristal_kilic', 'ay_kalkani', 'kristal_zirh', 'kristal_yuzuk', 'kristal_eldiven', 'kristal_kolye'], b: { 2: { en: 1 }, 3: { cdr: 6 }, 5: { ap: 10, hv: 10 } } },
  kor: { name: 'Kor Lordu Takımı', c: '#ff8a3a', set: ['kor_kilici', 'ejder_migferi', 'kor_zirhi', 'kor_yuzuk', 'kor_eldiven', 'kor_kolye'], b: { 2: { ap: 5 }, 3: { cd: 20 }, 5: { ap: 10, ls: 2 } } },
};
Object.assign(SETS, TSET);
export const SETOF = {}; for (const k in SETS) for (const id of SETS[k].set) SETOF[id] = k;
// Öteki silah türleri takımdaki eşinin yerini tutar
export const ES = { karaagac_yay: 'avci_kilici', mese_asa: 'avci_kilici', kusatma_yayi: 'sef_kilici', arma_asasi: 'sef_kilici', kristal_yay: 'kristal_kilic', kristal_asa: 'kristal_kilic', kristal_hancer: 'kristal_kilic', kor_yayi: 'kor_kilici', kor_asasi: 'kor_kilici', kor_baltasi: 'kor_kilici', deri_okluk: 'demir_kalkan', ot_kitabi: 'demir_kalkan', safak_oklugu: 'ay_kalkani', safak_kitabi: 'ay_kalkani' };
Object.assign(ES, TES); for (const id in ES) SETOF[id] = SETOF[ES[id]];

// ---------- Bölgeler ----------
// g: çimen tonları, d: ot yoğunluğu, f: çiçek, tr: ağaç türleri ve ağırlıkları, td: ağaç sıklığı, sky: sis rengi, air: havadaki parçacık
const _ZONES = [
  { id: 'koy', name: 'Asterra Köyü', lvl: 'Güvenli', x: 0, z: 0, r: 27, g: ['#7da24a', '#93b356'], d: 0.45, f: 0.12, tr: { blossom: 2, oak: 1 }, td: 0.25, sky: '#7fb0a6', air: 'leaf', mood: 'village' },
  { id: 'cayir', name: 'Güneş Çayırı', lvl: '1-2', x: 0, z: 12, r: 66, g: ['#76a83e', '#a9bf4e'], d: 0.85, f: 0.3, tr: { oak: 3, oak2: 2, blossom: 1, bush: 3, rock: 0.6 }, td: 0.28, sky: '#86b8a8', air: 'leaf', mood: 'calm' },
  { id: 'kurt', name: 'Kurt Tepeleri', lvl: '3-5', x: -88, z: -78, r: 58, g: ['#4c7f43', '#6c9a4c'], d: 0.7, f: 0.06, tr: { pine: 6, pine2: 4, rock: 1, rock2: 0.7, fern: 3, log: 0.3 }, td: 0.75, sky: '#5f8f8c', air: 'fly', mood: 'wild' },
  { id: 'gol', name: 'Gümüş Göl', lvl: '3-4', x: -128, z: 42, r: 56, g: ['#8fae5c', '#c9b77c'], d: 0.5, f: 0.18, tr: { birch: 5, bush: 2, rock: 1.5, oak: 1 }, td: 0.4, sky: '#8fc0c8', air: 'fly', mood: 'calm' },
  { id: 'goblin', name: 'Goblin Toprakları', lvl: '5-7', x: 98, z: -58, r: 56, g: ['#8b8650', '#a3925f'], d: 0.4, f: 0.02, tr: { oak2: 2, dead: 2, stump: 2.5, bush: 2, rock: 2, log: 1 }, td: 0.42, sky: '#a8a07a', air: 'dust', mood: 'wild' },
  { id: 'mantar', name: 'Mantar Korusu', lvl: '6-8', x: -92, z: 142, r: 54, g: ['#3f7f78', '#5a6fa0'], d: 0.6, f: 0.2, tr: { dark: 5, mush: 4, mushB: 5, fern: 4, bushD: 2 }, td: 0.8, sky: '#4c5f93', air: 'spore', mood: 'mystic' },
  { id: 'mezar', name: 'Unutulmuş Mezarlık', lvl: '7-9', x: 118, z: 48, r: 48, g: ['#8f8450', '#a5733c'], d: 0.45, f: 0.02, tr: { autumn: 6, dead: 2, rock: 1, bush: 1 }, td: 0.55, sky: '#a58c78', air: 'leafA', mood: 'dark' },
  { id: 'orumcek', name: 'Örümcek Vadisi', lvl: '8-10', x: 14, z: 144, r: 50, g: ['#4a6040', '#5d5a48'], d: 0.5, f: 0, tr: { dark: 4, dead: 3, rock2: 1, fern: 3, bushD: 2, log: 1 }, td: 0.75, sky: '#4f6358', air: 'fly', mood: 'dark' },
  { id: 'kaya', name: 'Titan Kayalıkları', lvl: '9-11', x: 6, z: -142, r: 50, g: ['#a39168', '#b8a27a'], d: 0.18, f: 0.02, tr: { rock2: 5, rock: 4, pine2: 1.4, dead: 0.5 }, td: 0.55, sky: '#a9a898', air: 'dust', mood: 'wild' },
  { id: 'bog', name: 'Sisli Bataklık', lvl: '13-15', x: -160, z: 160, r: 47, g: ['#46583a', '#5d6440'], d: 0.55, f: 0.05, tr: { dead: 5, dark: 3, fern: 4, stump: 2, log: 1.4, bushD: 2, mush: 1 }, td: 0.55, sky: '#5f7468', air: 'fly', mood: 'dark' },
  { id: 'buz', name: 'Ayaz Zirvesi', lvl: '15-17', x: -108, z: -178, r: 58, g: ['#d2dcea', '#b4c8de'], d: 0.03, f: 0, tr: { pine: 5, rock2: 2, rock: 2, dead: 1 }, td: 0.5, sky: '#a9c6de', air: 'snow', mood: 'mystic' },
  { id: 'kul', name: 'Kül Vadisi', lvl: '17-20', x: 138, z: 152, r: 58, g: ['#4d4344', '#6a544c'], d: 0.04, f: 0, tr: { dead: 4, rock2: 3, rock: 3 }, td: 0.4, sky: '#7c4a40', air: 'ember', mood: 'dark' },
  { id: 'tapinak', name: 'Muhafız Tapınağı', lvl: '11-12', x: 122, z: -168, r: 50, g: ['#3f8f52', '#62b060'], d: 0.8, f: 0.24, tr: { oak: 4, dark: 4, fern: 4, bush: 2, rock2: 1 }, td: 0.65, sky: '#4f9a80', air: 'spore', mood: 'mystic' },
  { id: 'yarik', name: 'Gölge Yarığı', lvl: 'Zindan', x: 196, z: -200, r: 30, g: ['#3a3350', '#4a3f66'], d: 0.05, f: 0, tr: { dead: 1, rock2: 1 }, td: 0, sky: '#3b2f5c', air: 'spore', mood: 'dark' },
  { id: 'orman', name: 'Yeşil Orman', lvl: '2-6', x: 0, z: 0, r: 0, g: ['#5c913f', '#7fa648'], d: 0.75, f: 0.1, tr: { oak: 5, oak2: 3, birch: 1, pine2: 2, bush: 3, fern: 2, rock: 0.8, log: 0.3 }, td: 0.62, sky: '#6fa294', air: 'leaf', mood: 'calm' },
];

const _RIVER = [[64, -250], [60, -205], [62, -165], [70, -130], [52, -95], [48, -44], [55, -10], [51, 20], [42, 55], [58, 95], [66, 145], [60, 190], [72, 250]];
const _LAKE = [-134, 46, 27];
// Bataklık gölcükleri ve yarık adası (yarık içi, dünyanın kalanına yürüyerek bağlı değildir)
const _PONDS = [[-188, 158, 7], [-154, 186, 7], [-148, 148, 6], [-178, 142, 6], [-136, 176, 6], [-166, 168, 4]], _ISLE = [196, -200, 14];
const _BRIDGES = [[48, -44], [51, 20], [62, -165], [66, 145]];
const _ROADS = [
  [[0, 0], [-25, 7], [-55, -3], [-82, 16], [-98, 42], [-94, 80], [-80, 110], [-90, 140]],
  [[-4, -8], [-18, -34], [-50, -50], [-80, -72], [-100, -108], [-106, -150], [-106, -184]],
  [[2, -8], [11, -45], [-5, -80], [7, -115], [10, -144], [34, -160], [53, -165], [71, -165], [96, -160], [120, -152]],
  [[8, -2], [28, -32], [39, -44], [57, -44], [78, -52], [98, -60], [108, -92], [110, -122], [120, -152]],
  [[8, 4], [26, 14], [42, 20], [60, 20], [82, 32], [112, 48], [130, 84], [131, 118], [138, 150]],
  [[0, 8], [-6, 45], [9, 76], [3, 108], [14, 140], [38, 149], [57, 145], [75, 145], [102, 154], [138, 150]],
  [[-6, 45], [-34, 76], [-64, 104], [-90, 140]],
  [[-90, 140], [-108, 154], [-128, 160], [-152, 158], [-170, 160]],
  [[-55, -3], [-60, 22], [-62, 42]],
];
// Aşılamayan sırtlar: kapsül [x1, z1, x2, z2, yarıçap]
const _RIDGES = [[-62, -112, -32, -152, 9], [-42, -22, -74, -30, 5.5], [32, -78, 28, -112, 7], [72, -100, 93, -106, 7], [126, -106, 172, -98, 8], [82, 94, 108, 106, 7], [150, 92, 188, 98, 8], [-52, 128, -32, 168, 8], [-150, -92, -186, -72, 9], [-150, 108, -184, 96, 8], [26, 52, 24, 84, 5], [-160, -20, -192, -10, 7]];

// ---------- Yaratıklar ----------
// hp, dmg: seviye eğrisinin çarpanı. at: [uzaktan, yakından] saldırı. v: ses. mat: vuruş sesi yüzeyi
export const ENEMIES = {
  boar: { name: 'Yaban Domuzu', hp: 0.85, dmg: 0.8, speed: 4.4, r: 0.6, h: 1.3, sight: 5.5, range: 5, cool: 2, at: ['ram', 'gore'], mat: 'flesh', blood: '#c8452f' },
  wolf: { name: 'Orman Kurdu', hp: 0.95, dmg: 1, speed: 5.4, r: 0.6, h: 1.35, sight: 8, range: 4.2, cool: 1.5, at: ['bite', 'claw'], mat: 'flesh', blood: '#c8452f' },
  crab: { name: 'Taş Yengeç', hp: 1.25, dmg: 0.9, speed: 2.9, r: 0.75, h: 1.2, sight: 6.5, range: 2.4, cool: 1.4, at: ['pinch', 'pinch'], mat: 'shell', blood: '#8fd6e0' },
  scout: { name: 'Goblin İzci', hp: 0.85, dmg: 0.85, speed: 3.6, r: 0.5, h: 1.95, sight: 11, range: 8.5, cool: 2, at: ['shot', 'stab'], keep: 5.8, mat: 'flesh', blood: '#7fae3a' },
  guard: { name: 'Goblin Kalkancı', hp: 1.3, dmg: 1.1, speed: 3.1, r: 0.6, h: 2, sight: 9, range: 2.3, cool: 1.3, at: ['chop', 'chop'], mat: 'armor', blood: '#7fae3a' },
  shaman: { name: 'Goblin Şaman', hp: 0.9, dmg: 1.1, speed: 3.1, r: 0.5, h: 2.1, sight: 12, range: 9.5, cool: 2.4, at: ['orb', 'stab'], keep: 6.8, mat: 'flesh', blood: '#7fae3a', shot: '#7dff9a' },
  shroom: { name: 'Zehirli Mantar', hp: 1.15, dmg: 0.95, speed: 2.9, r: 0.65, h: 1.7, sight: 7, range: 2.2, cool: 1.8, at: ['spore', 'spore'], mat: 'soft', blood: '#e6b8ff' },
  skel: { name: 'İskelet Savaşçı', hp: 1.05, dmg: 1.05, speed: 3.7, r: 0.5, h: 2, sight: 9, range: 2.3, cool: 1.1, at: ['chop', 'stab'], mat: 'bone', blood: '#efe6cc' },
  skelm: { name: 'İskelet Büyücü', hp: 0.85, dmg: 1.2, speed: 3, r: 0.5, h: 2, sight: 12, range: 9.5, cool: 2.2, at: ['orb', 'stab'], keep: 6.8, mat: 'bone', blood: '#efe6cc', shot: '#8fc8ff' },
  spider: { name: 'Mağara Örümceği', hp: 0.9, dmg: 1, speed: 5, r: 0.75, h: 1.3, sight: 8.5, range: 6, cool: 1.5, at: ['spit', 'bite'], mat: 'shell', blood: '#a8e05a', shot: '#b8f04a' },
  golem: { name: 'Taş Golem', hp: 1.9, dmg: 1.35, speed: 2.4, r: 0.95, h: 2.7, sight: 8, range: 2.8, cool: 1.6, at: ['stomp', 'stomp'], mat: 'stone', blood: '#c9b48c', solid: true },
  frostw: { name: 'Ayaz Kurdu', hp: 1.05, dmg: 1.1, speed: 5.8, r: 0.65, h: 1.6, sight: 9, range: 4.4, cool: 1.4, at: ['bite', 'claw'], mat: 'flesh', blood: '#bfe6ff' },
  iceg: { name: 'Buz Golemi', hp: 2, dmg: 1.35, speed: 2.4, r: 0.95, h: 2.7, sight: 8, range: 2.8, cool: 1.6, at: ['stomp', 'stomp'], mat: 'stone', blood: '#d5f3ff', solid: true },
  imp: { name: 'Kor İblisi', hp: 1, dmg: 1.2, speed: 4.4, r: 0.5, h: 1.9, sight: 10, range: 8, cool: 1.8, at: ['fire', 'claw'], keep: 4.5, mat: 'flesh', blood: '#ff8a3a', shot: '#ff8a2a' },
  bandit: { name: 'Kızıl Kuşak Yağmacı', hp: 1, dmg: 0.95, speed: 4, r: 0.5, h: 2, sight: 9, range: 2.4, cool: 1.2, at: ['chop', 'stab'], mat: 'flesh', blood: '#c8452f' },
  archer: { name: 'Kızıl Kuşak Okçu', hp: 0.8, dmg: 0.9, speed: 3.8, r: 0.5, h: 2, sight: 12, range: 9.5, cool: 1.9, at: ['arrow', 'stab'], keep: 7, mat: 'flesh', blood: '#c8452f' },
  leech: { name: 'Bataklık Sülüğü', hp: 0.95, dmg: 0.85, speed: 3.4, r: 0.65, h: 1.2, sight: 8, range: 6, cool: 1.8, at: ['pool', 'bite2'], mat: 'soft', blood: '#8a3a6a', fx: 'zehir', shot: '#a8e05a' },
  // Yalnız kendi havasında çıkanlar (mevsim.js)
  karkurt: { name: 'Kar Kurdu', hp: 1.05, dmg: 1.05, speed: 5.9, r: 0.68, h: 1.75, sight: 9, range: 4.4, cool: 1.4, at: ['bite', 'claw'], mat: 'flesh', blood: '#d8ecff' },
  yagmurcu: { name: 'Yağmur Kurbağası', hp: 1.15, dmg: 1, speed: 3.2, r: 0.85, h: 1.6, sight: 8.5, range: 7, cool: 1.6, at: ['hop', 'gulp'], mat: 'soft', blood: '#8fd0e8' },
  firtina: { name: 'Fırtına Ruhu', hp: 0.95, dmg: 1.15, speed: 4.3, r: 0.55, h: 2.2, sight: 12, range: 9, cool: 1.9, at: ['orb', 'orb'], keep: 6, mat: 'crystal', blood: '#fff0b0', shot: '#ffe27a' },
  kardev: { name: 'Kar Devi', hp: 6, dmg: 1.4, speed: 2.7, r: 1.25, h: 3.9, sight: 11, range: 3.4, cool: 1.35, at: ['cslam', 'csweep'], big: true, elite: true, mat: 'stone', blood: '#eef6ff', fx: 'don' },
  toad: { name: 'Çamur Kurbağası', hp: 1.25, dmg: 1.05, speed: 3, r: 0.8, h: 1.5, sight: 8.5, range: 7, cool: 1.7, at: ['hop', 'gulp'], mat: 'soft', blood: '#8fae4a' },
  drowned: { name: 'Batık Nöbetçi', hp: 1.3, dmg: 1.15, speed: 2.9, r: 0.55, h: 2.1, sight: 8.5, range: 2.6, cool: 1.3, at: ['chop', 'stab'], mat: 'armor', blood: '#7fd0c0' },
  witch: { name: 'Bataklık Cadısı', hp: 0.9, dmg: 1.15, speed: 3, r: 0.5, h: 2.2, sight: 12, range: 9.5, cool: 2.3, at: ['hex', 'stab'], keep: 7, mat: 'flesh', blood: '#a8e05a', shot: '#a8f04a', fx: 'zehir' },
  root: { name: 'Kök Yürüyen', hp: 1.8, dmg: 1.25, speed: 2.4, r: 0.9, h: 2.7, sight: 8, range: 5, cool: 1.8, at: ['rootline', 'stomp'], mat: 'wood', blood: '#a98052', solid: true },
  wisp: { name: 'Ayaz Ruhu', hp: 0.85, dmg: 1.1, speed: 4, r: 0.5, h: 2, sight: 12, range: 9, cool: 2, at: ['orb', 'frost'], keep: 6.2, mat: 'crystal', blood: '#c8f0ff', shot: '#9fe4ff', fx: 'don' },
  bat: { name: 'Kül Yarasası', hp: 0.8, dmg: 1, speed: 6, r: 0.6, h: 2, sight: 11, range: 5.6, cool: 1.5, at: ['dive', 'claw'], mat: 'flesh', blood: '#ff8a5a' },
  shadow: { name: 'Gölge Avcısı', hp: 0.95, dmg: 1.3, speed: 5, r: 0.5, h: 2, sight: 11, range: 7, cool: 1.6, at: ['blink', 'stab'], mat: 'soft', blood: '#9a6bff' },
  // Seçkinler ve patronlar
  stag: { name: 'Kristal Geyik', hp: 11, dmg: 1.35, speed: 5.8, r: 0.95, h: 2.8, sight: 10, range: 7, cool: 1.2, at: ['ram', 'gore'], big: true, elite: true, mat: 'crystal', blood: '#8fffc8', pat: { far: ['charge', 'ram'], near: ['gore', 'nova', 'gore'], p2: ['nova', 'charge'] } },
  king: { name: 'Bataklık Kralı', hp: 17, dmg: 1.4, speed: 3, r: 1.7, h: 3.6, sight: 14, range: 5, cool: 1.2, at: ['hop', 'gulp'], big: true, elite: true, boss: true, mat: 'soft', blood: '#8fae4a', shot: '#a8e05a', fx: 'zehir', call: 'leech', pat: { far: ['kinghop', 'spit3', 'kinghop'], near: ['gulpbig', 'kinghop', 'cslam', 'pools'], p2: ['pools', 'kinghop', 'spit3'] } },
  warden: { name: 'Buz Muhafızı', hp: 19, dmg: 1.4, speed: 2.7, r: 1.4, h: 4.2, sight: 14, range: 4.4, cool: 1.2, at: ['slam', 'sweep'], big: true, elite: true, boss: true, mat: 'stone', blood: '#d5f3ff', shot: '#9fe4ff', fx: 'don', call: 'wisp', pat: { far: ['roots', 'spit3', 'charge'], near: ['slam', 'sweep', 'nova'], p2: ['rain', 'nova', 'roots'] } },
  echo: { name: 'Nharos\'un Yankısı', hp: 24, dmg: 1.4, speed: 4.2, r: 0.85, h: 2.8, sight: 16, range: 5, cool: 1, at: ['csweep', 'cslam'], big: true, elite: true, boss: true, mat: 'armor', blood: '#b07aff', shot: '#b07aff', call: 'shadow', pat: { far: ['blinkbig', 'spit3', 'charge'], near: ['csweep', 'cslam', 'blinkbig'], p2: ['rain', 'nova', 'blinkbig', 'roots'] } },
  rift: { name: 'Gölge Çatlağı', hp: 8, dmg: 0, speed: 0, r: 1.1, h: 3.4, sight: 0, range: 0, cool: 9, big: true, still: true, mat: 'crystal', blood: '#9a6bff' },
  alpha: { name: 'Alfa Kurt Blackfang', hp: 10, dmg: 1.4, call: 'wolf', speed: 5.4, r: 0.95, h: 2.1, sight: 10, range: 4.6, cool: 1.1, at: ['bite', 'claw'], big: true, elite: true, mat: 'flesh', blood: '#c8452f' },
  chief: { name: 'Goblin Şefi', hp: 15, dmg: 1.4, call: 'scout', speed: 3.1, r: 1.0, h: 3.4, sight: 13, range: 3.2, cool: 1.1, at: ['cslam', 'csweep'], big: true, elite: true, mat: 'flesh', blood: '#7fae3a' },
  queen: { name: 'Örümcek Kraliçesi', hp: 13, dmg: 1.35, call: 'spider', speed: 3.8, r: 1.5, h: 2.6, sight: 11, range: 5, cool: 1.2, at: ['spit3', 'cslam'], big: true, elite: true, mat: 'shell', blood: '#a8e05a', shot: '#b8f04a' },
  lord: { name: 'Kor Lordu', hp: 20, dmg: 1.4, call: 'imp', boss: true, speed: 3.3, r: 1.1, h: 3.6, sight: 12, range: 4, cool: 1.2, at: ['rain', 'csweep'], big: true, elite: true, mat: 'armor', blood: '#ff8a3a', shot: '#ff8a2a', pat: { far: ['rain', 'charge', 'spit3'], near: ['csweep', 'cslam', 'rain'], p2: ['rain', 'nova', 'spit3'] } },
  cehennem: { name: 'Cehennem Şövalyesi', hp: 27, dmg: 1.5, call: 'imp', boss: true, speed: 3.4, r: 1.5, h: 4.5, sight: 14, range: 5.4, cool: 1.05, at: ['firefan', 'csweep'], big: true, elite: true, mat: 'armor', blood: '#ff6a2a', shot: '#ff7a2a', pat: { far: ['firefan', 'charge', 'spit3', 'rain'], near: ['csweep', 'slam', 'firenova', 'firefan'], p2: ['rain', 'firenova', 'blinkbig', 'firefan'] } },
  boss: { name: 'Orman Muhafızı', hp: 36, dmg: 1.45, speed: 2.8, r: 1.5, h: 4.6, sight: 15, range: 4.0, cool: 1.15, big: true, boss: true, mat: 'wood', blood: '#a98052' },
  goktas: { name: 'Gök Taşı', hp: 12, dmg: 0, speed: 0, r: 1.3, h: 3, sight: 0, range: 0, cool: 9, big: true, still: true, mat: 'stone', blood: '#ff9a4a' },
  stone: { name: 'Kristal Taşı', hp: 9, dmg: 0, speed: 0, r: 1.1, h: 3.4, sight: 0, range: 0, cool: 9, big: true, still: true, mat: 'crystal', blood: '#c9a4ff' },
};
Object.assign(ENEMIES, BM.YARATIK);
for (const k in BM.YENI) { const [s, name, , , o] = BM.YENI[k]; ENEMIES[k] = { ...ENEMIES[s], name, ...o }; }
export const { SOY, sayilir } = BM, KAMP = V ? [] : BM.KAMP, SEVIYE = V ? [] : BM.SEVIYE, YARIK = V ? [] : BM.YARIK;
// Can ve hasar kareli büyür: ileri seviyede eşya ve güçlendirme olmadan ilerlenmez
// Yirminciden sonra eğri yumuşar: 50. seviyede de sıradan bir yaratık sekiz on vuruşta düşer
const yum = (l, k) => 1 + Math.max(0, l - 20) * k;
export const mobHp = (k, l) => { const e = ENEMIES[k]; return Math.round((38 + 16 * l + 4.3 * l * l) / yum(l, 0.018) * e.hp * (e.boss ? DG.bossCan(l) : e.elite ? DG.canK('seckin', l) : e.still ? 1.15 : DG.canK('sira', l))); };
export const mobDmg = (k, l) => (15 + 7.6 * l + 0.4 * l * l) / yum(l, 0.005) * ENEMIES[k].dmg * (ENEMIES[k].boss ? DG.hasarK('boss', l) * DG.bossVur(l) : DG.hasarK(ENEMIES[k].elite ? 'seckin' : 'sira', l));
export const mobXp = (k, l) => Math.round((7 + 4.2 * l) * (ENEMIES[k].boss ? 14 : ENEMIES[k].elite ? 7 : ENEMIES[k].still ? 6 : 1));

// Kamplar: [tür, en az seviye, en çok seviye, adet, x, z, yayılma]
const _CAMPS = [
  ['boar', 1, 1, 4, -24, 24, 7], ['boar', 1, 1, 4, 20, 34, 7], ['boar', 1, 2, 4, -30, -16, 7], ['boar', 2, 2, 5, -20, 58, 8], ['boar', 1, 2, 4, 28, -18, 6], ['boar', 2, 2, 4, 6, 58, 6],
  ['wolf', 2, 3, 4, -44, -58, 7], ['wolf', 3, 3, 5, -72, -62, 7], ['wolf', 3, 4, 5, -100, -70, 8], ['wolf', 3, 4, 5, -82, -98, 7], ['wolf', 4, 5, 5, -118, -98, 8], ['wolf', 2, 3, 4, 0, -62, 7], ['wolf', 4, 5, 5, -122, -58, 7],
  ['crab', 3, 3, 4, -98, 28, 6], ['crab', 3, 4, 5, -108, 72, 7], ['crab', 4, 4, 5, -140, 86, 8], ['crab', 4, 5, 5, -146, 8, 7], ['crab', 4, 5, 4, -174, 50, 6],
  ['scout', 5, 5, 3, 72, -36, 5], ['guard', 5, 5, 2, 74, -34, 4], ['scout', 5, 6, 3, 86, -72, 5], ['guard', 5, 6, 3, 90, -70, 5], ['guard', 6, 6, 3, 112, -44, 5], ['shaman', 6, 6, 1, 114, -42, 3], ['scout', 6, 7, 3, 124, -70, 5], ['guard', 6, 7, 3, 120, -74, 5], ['shaman', 6, 7, 2, 126, -76, 4], ['scout', 6, 7, 3, 104, -88, 5],
  ['shroom', 6, 6, 5, -72, 118, 6], ['shroom', 6, 7, 5, -98, 122, 7], ['shroom', 7, 7, 5, -112, 146, 7], ['shroom', 7, 8, 6, -88, 164, 7], ['shroom', 6, 7, 4, -66, 146, 6],
  ['skel', 7, 7, 5, 96, 36, 6], ['skel', 7, 8, 5, 126, 32, 6], ['skelm', 8, 8, 2, 130, 34, 4], ['skel', 8, 8, 5, 140, 56, 6], ['skel', 8, 9, 5, 110, 70, 6], ['skelm', 8, 9, 2, 112, 73, 4], ['skel', 8, 9, 5, 148, 34, 6],
  ['spider', 8, 8, 5, 6, 122, 7], ['spider', 8, 9, 5, -14, 142, 7], ['spider', 9, 9, 5, 34, 134, 6], ['spider', 9, 10, 6, 8, 170, 8], ['spider', 9, 10, 5, 36, 168, 7],
  ['golem', 9, 9, 3, -2, -114, 6], ['golem', 9, 10, 3, 26, -138, 6], ['golem', 10, 10, 4, -16, -146, 7], ['golem', 10, 11, 4, 12, -172, 8], ['golem', 10, 11, 3, 36, -178, 6],
  ['frostw', 15, 15, 5, -90, -150, 7], ['frostw', 15, 16, 5, -128, -154, 7], ['iceg', 16, 16, 4, -104, -192, 6], ['frostw', 15, 16, 5, -74, -174, 6], ['iceg', 16, 17, 5, -136, -190, 8], ['wisp', 15, 16, 5, -122, -174, 6], ['wisp', 16, 17, 5, -148, -172, 6], ['wisp', 16, 16, 4, -88, -178, 5],
  ['imp', 17, 17, 5, 118, 132, 6], ['imp', 17, 18, 5, 106, 156, 6], ['imp', 18, 18, 5, 148, 130, 6], ['bat', 17, 18, 6, 112, 170, 7], ['bat', 18, 19, 6, 168, 150, 6], ['shadow', 18, 19, 5, 152, 178, 6], ['shadow', 19, 19, 4, 130, 178, 5], ['imp', 18, 19, 5, 166, 168, 6],
  ['bandit', 3, 3, 3, -60, 42, 4], ['archer', 3, 4, 2, -66, 46, 4], ['bandit', 3, 4, 3, -60, 54, 4], ['archer', 4, 4, 2, -70, 52, 4], ['bandit', 4, 5, 4, -36, 92, 6], ['archer', 4, 5, 2, -38, 88, 4],
  ['leech', 13, 13, 4, -142, 162, 6], ['leech', 13, 14, 4, -160, 146, 6], ['toad', 13, 13, 3, -138, 144, 5], ['toad', 13, 14, 3, -166, 180, 6], ['drowned', 13, 14, 4, -166, 134, 6], ['drowned', 14, 14, 4, -146, 178, 6], ['witch', 14, 14, 3, -182, 152, 5], ['drowned', 14, 15, 3, -186, 172, 5], ['witch', 14, 15, 2, -158, 164, 5],
  ['root', 11, 11, 3, 94, -172, 5], ['root', 11, 12, 3, 152, -172, 6],
  ['shaman', 11, 11, 2, 98, -146, 4], ['guard', 11, 12, 4, 96, -142, 5], ['shaman', 12, 12, 2, 146, -146, 4], ['guard', 12, 12, 4, 148, -150, 5],
];
// Cehennem Şövalyesi'nin lav çemberi
const _HELL = [176, 116, 13];
// Tek duran seçkinler: [tür, seviye, x, z]
const _ELITES = [['alpha', 6, -104, -86], ['queen', 10, 20, 154], ['lord', 20, 146, 156], ['cehennem', 22, ..._HELL], ['king', 15, -174, 176], ['warden', 17, -84, -196], ['stag', 12, 92, -188]];
// Kırıldıkça canavar çağıran kristal taşları: [seviye, x, z, çağırdığı tür]
const _STONES = [[2, -42, 28, 'boar'], [4, -60, -84, 'wolf'], [5, -120, 88, 'crab'], [6, 106, -76, 'guard'], [7, -108, 160, 'shroom'], [8, 134, 72, 'skel'], [9, -8, 160, 'spider'], [10, -6, -168, 'golem'], [16, -118, -200, 'frostw'], [18, 168, 140, 'imp'], [14, -152, 134, 'toad'], [4, -48, 62, 'bandit']];
// Gölge yarıkları: gölge avcısı salar, kapatılınca yarık tozu verir. [seviye, x, z, çağırdığı tür]
const _RIFTS = [[18, 124, 160, 'shadow'], [18, 154, 140, 'shadow'], [19, 142, 180, 'shadow'], [14, -188, 146, 'shadow'], [16, -150, -186, 'shadow'], [12, 146, -186, 'shadow']];
const _CHIEF = [7, 118, -58], _BOSS = [12, 122, -176], _ARENA = [122, -176, 19];

// Hangi yaratık hangi şablonu düşürür. Efsanevi ve Mistik şablonlar yalnız adı geçen birkaç yaratıktadır; nadirlik ve artı ayrıca zarla belirlenir (esya.js)
export const LOOT = {
  karkurt: ['avci_zirhi', 'kurt_kolye', 'iz_botu', 'kemik_kilic'], yagmurcu: ['yengec_kalkan', 'avci_botu', 'orumcek_yuzuk'], firtina: ['kristal_yuzuk', 'iz_botu', 'kemik_kilic'], kardev: ['demir_zirh', 'sovalye_botu', 'buz_kilici'],
  boar: ['deri_baslik', 'deri_zirh', 'yol_botu', 'avci_kilici', 'avci_eldiven'], wolf: ['avci_kilici', 'avci_zirhi', 'avci_botu', 'bakir_yuzuk', 'demir_kalkan', 'kurt_kolye'], crab: ['yengec_kalkan', 'demir_migfer', 'avci_botu', 'demir_kalkan'],
  bandit: ['avci_kilici', 'demir_kalkan', 'avci_zirhi', 'savas_baltasi', 'avci_eldiven'], archer: ['avci_botu', 'demir_migfer', 'bakir_yuzuk', 'demir_kilic', 'kurt_kolye'],
  scout: ['iz_botu', 'demir_migfer', 'goblin_satiri', 'demir_eldiven'], guard: ['goblin_migferi', 'goblin_satiri', 'demir_zirh', 'demir_eldiven'], shaman: ['kristal_yuzuk', 'goblin_migferi', 'iz_botu', 'muhafiz_kolye'], shroom: ['demir_zirh', 'iz_botu', 'bakir_yuzuk', 'goblin_migferi', 'muhafiz_kolye'],
  skel: ['kemik_kilic', 'demir_zirh', 'topuz', 'sovalye_botu', 'demir_eldiven'], skelm: ['kemik_kilic', 'sovalye_zirhi', 'kemik_tac', 'sovalye_eldiven'], spider: ['orumcek_yuzuk', 'kemik_kilic', 'iz_botu', 'demir_zirh'],
  golem: ['demir_zirh', 'yengec_kalkan', 'sovalye_botu', 'goblin_migferi', 'muhafiz_kolye'], root: ['kabuk_kalkan', 'iz_botu', 'demir_zirh'], leech: ['orumcek_yuzuk', 'iz_botu', 'yengec_kalkan'], toad: ['yengec_kalkan', 'demir_zirh', 'orumcek_yuzuk'],
  drowned: ['sovalye_zirhi', 'kemik_tac', 'kemik_kilic', 'yengec_kalkan', 'sovalye_kolye'], witch: ['kristal_yuzuk', 'kemik_kilic', 'goblin_migferi', 'sovalye_kolye'], wisp: ['kristal_yuzuk', 'ejder_botu', 'orumcek_yuzuk', 'kristal_kolye'],
  frostw: ['iz_botu', 'kemik_kilic', 'goblin_migferi', 'demir_zirh', 'sovalye_eldiven'], iceg: ['buz_kilici', 'yengec_kalkan', 'sovalye_botu', 'sovalye_kolye'], bat: ['orumcek_yuzuk', 'iz_botu', 'ejder_botu'], imp: ['kor_yuzuk', 'kemik_kilic', 'demir_zirh', 'goblin_migferi', 'kor_eldiven'], shadow: ['kemik_tac', 'sovalye_botu', 'kemik_kilic', 'sovalye_zirhi'],
  alpha: ['avci_zirhi', 'avci_botu', 'avci_kilici', 'kurt_kolye'], chief: ['sef_kilici', 'goblin_migferi', 'demir_zirh', 'sovalye_eldiven'], queen: ['orumcek_yuzuk', 'sovalye_zirhi', 'sovalye_botu', 'sovalye_kolye'], stag: ['kristal_yuzuk', 'kristal_zirh', 'ejder_botu', 'kristal_eldiven'], king: ['ay_kalkani', 'kabuk_kalkan', 'kristal_kilic'], warden: ['buz_kilici', 'ay_kalkani', 'kabuk_kalkan'],
  lord: ['kor_kilici', 'kor_zirhi', 'ejder_migferi', 'kor_eldiven'], echo: ['ejder_migferi', 'kor_yuzuk', 'kemik_tac', 'kor_kolye'], cehennem: ['kor_kilici', 'kor_zirhi', 'kor_yuzuk', 'kor_kolye'], boss: ['kristal_kilic', 'kristal_zirh', 'kristal_kolye'],
};
Object.assign(LOOT, BM.LOOT);
export const DROP = 0.08; // sıradan yaratıktan eşya düşme olasılığı

export const SKILLS = {
  bash: { name: 'Kalkan Darbesi', lvl: 2, cost: 25, cd: 9, text: 'İleri atılıp düşmanı kısa süre sersemletir.' },
  spin: { name: 'Kristal Dönüşü', lvl: 3, cost: 35, cd: 11, text: 'Dönerek çevrendeki herkese üst üste vurur.' },
  ult: { name: 'Kristal Patlaması', lvl: 4, cost: 0, cd: 0, text: 'Vurdukça dolar. Geniş alana ağır hasar verir, canının bir kısmını yeniler.' },
};
// Her dalda 10 puan. perks: [puan, açıklama]
export const TREE = {
  off: { name: 'Saldırı', step: 'Her puan: hasar +%2,5', perks: [[3, 'Kombo bitirici şok dalgası yayar'], [6, 'Kritik hasarı +%25'], [10, 'Nihai yetenekten sonra 6 sn hasar +%30']] },
  def: { name: 'Savunma', step: 'Her puan: alınan hasar -%3', perks: [[3, 'Kusursuz blok can yeniler'], [6, 'Blok enerji harcamaz'], [10, 'Ölümcül darbede %35 canla ayakta kalırsın (2 dakikada bir)']] },
  mas: { name: 'Uzmanlık', step: 'Her puan: enerji yenilenmesi +%10', perks: [[3, 'Kusursuz kaçınma yetenekleri 2 sn hızlandırır'], [6, 'Yetenek bekleme süreleri -%20'], [10, 'Nihai yetenek %40 hızlı dolar']] },
};
// ---------- İlerleme ve ödül dengesi ----------
// Bir seviye, aynı seviyeden yaklaşık kills(l) yaratığın deneyimine eşittir; görevler bu ihtiyacın büyük bölümünü karşılar
export const CAP = 70, POT_MAX = 5; export { killsFor, xpNeed, UP_MAX } from './denge.js';
export const questPay = (q, lvl) => { const l = q.lv || lvl; return { xp: Math.round(DG.olcu(l) * q.w / 5) * 5, gold: DG.kese(l, 16 * (0.5 + q.w)), iron: q.iron || 0, dust: q.dust || 0 }; };
// Eşya seviyesi: düştüğü yaratığın seviyesine göre güçlenir. Ek özellik sayısı nadirliğe bağlıdır
export const scaleItem = (l, b) => (l + 3) / (b + 3);
export const AFFIX = { atk: ['Vahşi', 0.55], def: ['Sağlam', 0.4], hp: ['Diri', 3.4], crit: ['Keskin', 0.16, 2], en: ['Pınar', 0.05, 0.6], spd: ['Hafif', 0.12, 2], ls: ['Kana Susamış', 0.06, 0.8], cdr: ['Bilge', 0.22, 3], gf: ['Talihli', 0.5, 6], cd: ['Yırtıcı', 0.5, 6], el: ['Avcı', 0.3, 4], xp: ['Meraklı', 0.12, 2], rg: ['Canlı', 0.12, 0.6], dr: ['Dirençli', 0.06, 1] };
export const AFFN = [0, 1, 1, 2, 3];
// Köydeki satıcıların tezgâhı: yalnız temel eşya
export const SHOP = { silah: ['eski_kilic', 'demir_kilic', 'topuz', 'savas_baltasi', 'av_mizragi', 'yol_hanceri', 'av_yayi', 'uzun_yay', 'nobet_yayi', 'cirak_asasi', 'disbudak_asa', 'gezgin_asasi'], zirh: ['deri_baslik', 'zincir_baslik', 'deri_zirh', 'zincir_zirh', 'yol_botu', 'demir_cizme', 'tahta_kalkan', 'yuvarlak_kalkan', 'sargi_eldiven', 'nazar_boncugu'] };

// Av defteri: her tür için art arda açılan hedefler
export const HUNT = [12, 40, 120, 300, 700];
export const huntPay = (k, i, l) => ({ gold: DG.kese(l, 12 * (i + 1)), xp: mobXp(k, l) * [6, 18, 45, 100, 220][i], iron: 1 + i * 2, dust: i });
// Havaya bağlı yaratıklar: [ne zaman, en düşük seviye]
export const HAVA = { karkurt: ['Kar yağarken', 2], yagmurcu: ['Yağmurda', 2], firtina: ['Fırtınada', 5], kardev: ['Tipide', 6] };
export const HUNTS = { karkurt: 4, yagmurcu: 4, firtina: 8, boar: 2, wolf: 4, crab: 4, scout: 6, guard: 6, shroom: 7, skel: 8, spider: 9, golem: 10, frostw: 15, iceg: 16, imp: 18, bandit: 4, archer: 4, root: 11, leech: 13, toad: 13, drowned: 14, witch: 14, wisp: 16, bat: 18, shadow: 19 };

Object.assign(HUNTS, BM.HUNTS);

const _NPCS = [['elara', 'Bilge Elara', -3.6, -4.8, 0.4], ['borin', 'Demirci Borin', 7.6, 0.4, -1.1], ['mira', 'Şifacı Mira', -7.4, 3.4, 1.2], ['can', 'Avcı Flint', 4.8, 8.6, -2.6], ['ada', 'Çiftçi Barley', 13.4, 15, -2.4], ['deniz', 'Balıkçı Marlin', -103.5, 48, 1.9], ['sarp', 'Keşiş Fenwick', -129, 154, 0.6], ['silahci', 'Silahçı Steele', 4.7, -10.15, 0.1], ['zirhci', 'Zırhçı Bastion', -3.4, -10.45, 0.05], ['efsuncu', 'Efsuncu Raven', 4.6, 21.1, -2.1], ['seyis', 'Seyis Colt', 23.6, 1, 2.6], ['quill', 'Bekçi Quill', 9.6, -5.4, -0.6]];
// Yüklü haritanın verisi: Asterra yukarıda, Vaelmoor kita.js içinde
import { linkSets } from './story.js'; linkSets(() => SETOF);
import { QUESTS as _Q } from './story.js';
// Verilen kararlar kimi görevin kendisini değiştirir: dal = [karar, seçim, değişen alanlar]
// Vaelmoor halkının köydeki karşılığı: aynı tezgâhı, efsunu, ilan defterini onlar açar
export const rol = (k) => ({ otto: 'borin', hugo: 'efsuncu', greta: 'mira', nell: 'can', corvin: 'zirhci', maeve: 'silahci' })[k] || k;
export const ustaAdi = (r) => (NPCS.find((n) => rol(n[0]) === r) || _NPCS.find((n) => n[0] === r))?.[1] || '';
export const adi = (k) => [..._NPCS, ...KT.NPCS].find((n) => n[0] === k)?.[1] || '';
export const kitaOf = (k) => (KT.NPCS.some((n) => n[0] === k) ? 1 : 0);
// Gemiyle gidilen öteki ülkenin yaratık yerleri: defter ve kartlar oradakini de söyler
export const DIGER = V ? { CAMPS: _CAMPS, KAMP: BM.KAMP, ZONES: _ZONES, ELITES: [..._ELITES, ['chief', ..._CHIEF], ['boss', ..._BOSS]], RIFTS: _RIFTS } : { CAMPS: KT.CAMPS, KAMP: [], ZONES: KT.ZONES, ELITES: KT.ELITES, RIFTS: [] };
export function dalla(sec) { for (const q of _Q) if (q.dal) { q.ilk ??= { ...q }; const d = q.ilk.dal; for (const k in q) if (k !== 'ilk') delete q[k]; Object.assign(q, q.ilk, sec?.[d[0]] === d[1] ? d[2] : null); for (const k in q) if (q[k] === null) delete q[k]; } }
export { REACT, QUESTS, SIDES, TALK, IDLE, ACTS, CONTRACTS, ACHS, RIFT } from './story.js';
// Uzun soluk: 5. seviyeden sonraki ana av görevleri daha çok yaratık ister. Sayısı metinde geçenler ve yan görevler aynı kalır
for (const q of _Q) if (q.t === 'kill' && !q.gece && q.lv >= 5 && q.n >= 10) q.n = Math.min(40, Math.round(q.n * 1.8));
const _BOARD = [4, 13], _PORTAL = [15.5, -12];
const _SHRINES = [[0, 6.8, 'Asterra Köyü'], [-54, -44, 'Kurt Tepeleri'], [-92, 34, 'Gümüş Göl'], [66, -40, 'Goblin Sınırı'], [-62, 98, 'Mantar Korusu'], [84, 28, 'Unutulmuş Mezarlık'], [8, 104, 'Örümcek Vadisi'], [2, -100, 'Titan Kayalıkları'], [-102, -136, 'Ayaz Zirvesi'], [122, 112, 'Kül Vadisi'], [104, -152, 'Muhafız Tapınağı'], [-123, 161, 'Sisli Bataklık']];
export const { ZONES, RIVER, LAKE, PONDS, ISLE, BRIDGES, ROADS, RIDGES, CAMPS, HELL, ELITES, STONES, RIFTS, CHIEF, BOSS, ARENA, BOARD, PORTAL, SHRINES, NPCS } = V ? KT : { ZONES: _ZONES, RIVER: _RIVER, LAKE: _LAKE, PONDS: _PONDS, ISLE: _ISLE, BRIDGES: _BRIDGES, ROADS: _ROADS, RIDGES: _RIDGES, CAMPS: _CAMPS, HELL: _HELL, ELITES: _ELITES, STONES: _STONES, RIFTS: _RIFTS, CHIEF: _CHIEF, BOSS: _BOSS, ARENA: _ARENA, BOARD: _BOARD, PORTAL: _PORTAL, SHRINES: _SHRINES, NPCS: _NPCS };
export const CREDITS = 'Oculus Audio Pack 01, Oculus VR, LLC (CC BY 4.0). AntumMT mod-sounds derlemesinden newagesoup, CGEffex, Jonathan Shaw, InspectorJ, videog, yottasounds, Ian Fairley, jnargus, AGFX (CC BY). Silahlar: Leonardo Calvo / thesoundrack (CC BY 4.0), will_leamon (OGA-BY 3.0), StillNorthMedia, Jan Schupke, artisticdude (CC0). Büyüler: leohpaz (CC BY 4.0), Iwan “qubodup” Gabovitch ve bart (CC BY 3.0), JaggedStone (CC0). foxen10, madklown (CC0). rubberduck, Kenney, Micro Pack, MissLavs, karoryfer (CC0). Müzik çalgıları: VSCO 2 Community Edition, Versilian Studios (CC0). Koro: Fluid R3 GM, Frank Wen (CC BY 3.0).';
