// Yetenek dalları (yalnız veri). Her yeteneğin birkaç yolu vardır: ilk basamak bedelsizdir, sonraki ikisi yetenek puanıyla açılır.
// sınıf > yetenek > [açılma seviyesi, { yol: [ad, 1. basamak, 2. basamak, 3. basamak] }]
export const KAPI = [0, [20, 3], [30, 5]]; // 2. ve 3. basamağın seviyesi ve puanı
const KISA = (n) => [n, 'Yarı sürede biter, yarı enerji harcar ve 6 saniyede yeniden dolar.', 'Hiç enerji harcamaz.', 'Bekleme süresi 5 saniyeye iner.'];
export const DAL = {
  savasci: {
    bash: [8, {
      a: ['Deprem', 'Darbe yere iner: çevrendeki herkes hasar alır ve sersemler.', 'Sarsıntının alanı üçte bir genişler.', 'Yarım saniye sonra yer bir kez daha sarsılır.'],
      b: ['Demir Siper', 'Darbeden sonra 5 saniye %35 daha az hasar alırsın.', 'Siper 8 saniye sürer.', 'Siper açılırken canının %8\'i geri gelir.'],
      c: ['Boğa Hücumu', 'Darbe uzun bir hücuma dönüşür: önüne çıkan herkesi devirip içinden geçersin.', 'Hücum yarı kadar daha uzar.', 'Hücumun bittiği yerde yer patlar.'] }],
    spin: [11, {
      a: ['Girdap', 'İki dönüş daha atar ve yaratıkları kendine çeker.', 'Çekim 9 metreden başlar.', 'Son dönüş çevreyi patlatır.'],
      b: ['Kan Çemberi', 'Vurduğun her yaratık canının %1,2\'sini geri verir.', 'Bu pay %1,8 olur.', 'Canın doluyken gelen can, seni koruyan bir kalkana dönüşür.'],
      c: ['Alev Çemberi', 'Dönerken ateş saçar, çevrendekileri tutuşturursun.', 'Çemberin geçtiği yer yanmaya devam eder.', 'Yanan yaratıklar dönüşten %40 daha çok hasar alır.'],
      d: KISA('Çevik Dönüş') }],
    ult: [14, {
      a: ['Ayaz', 'Patlama çevreyi dondurur: yaratıklar 3 saniye kıpırdayamaz.', 'Donma 4,5 saniye sürer.', 'Buz çözülürken parçalanır ve yeniden hasar verir.'],
      b: ['Yıldız Yağmuru', 'Patlamadan sonra 4 saniye boyunca kristaller yağar.', 'Yağmur 7 saniye sürer.', 'Kristaller çok daha sık düşer.'],
      c: ['Kristal Zırh', 'Patlamadan sonra 8 saniye, canının %40\'ı kadar hasarı emen bir zırh kuşanırsın.', 'Zırh canının %60\'ı kadar hasar emer.', 'Zırh kırılınca ya da süresi dolunca parçaları çevreye saçılır.'] }] },
  okcu: {
    bash: [8, {
      a: ['Kapan', 'Sıçradığın yerde bir kapan kalır: ilk basan yaratıkları iki saniye tutar ve kanatır.', 'Kapan genişler ve üç saniye tutar.', 'Yanına ikinci bir kapan daha kurulur.'],
      b: ['Rüzgâr Adımı', 'Sıçradıktan sonra 5 saniye daha hızlı yürür ve daha hızlı atarsın.', 'Rüzgâr 8 saniye sürer.', 'Sıçrayış Ok Yağmuru\'nun beklemesini 3 saniye kısaltır.'],
      c: ['Yelpaze', 'Havadayken tek ok yerine yan yana üç patlayan ok bırakırsın.', 'Ok sayısı beşe çıkar.', 'Oklar buz tutar ve vurduğunu üşütür.'] }],
    spin: [11, {
      a: ['Sağanak', 'Üç dalga daha yağar, alanı genişler ve altındakileri yavaşlatır.', 'İki dalga daha eklenir.', 'Son dalga altındakileri sersemletir.'],
      b: ['Kan Oku', 'Yağmurun vurduğu her yaratık canının %0,8\'ini geri verir.', 'Bu pay %1,3 olur.', 'Canın doluyken gelen can, seni koruyan bir kalkana dönüşür.'],
      c: ['Ateş Yağmuru', 'Oklar alevle iner ve altındakileri tutuşturur.', 'Yağmurun düştüğü yer yanmaya devam eder.', 'Yanan yaratıklar yağmurdan %40 daha çok hasar alır.'],
      d: KISA('Seri Yağmur') }],
    ult: [14, {
      a: ['Ayaz Okları', 'Fırtınadaki bütün oklar buz tutar ve vurduğunu dondurur.', 'Oklar beşte bir daha sert vurur.', 'Son yelpazenin okları değdiği yerde patlar.'],
      b: ['Avcının Gözü', 'Fırtınadan sonra 8 saniye kritik şansın 20 artar, okların bir yaratığı delip geçer.', 'Göz 12 saniye açık kalır.', 'Kritik şansın 35 artar.'],
      c: ['Tek Ok', 'Bütün fırtına tek bir dev oka sığar. Önündeki her şeyi delip geçer.', 'Dev okun hasarı üçte bir artar.', 'Ok saplandığı yerde patlar.'] }] },
  buyucu: {
    bash: [8, {
      a: ['Kırağı', 'Halkanın yayıldığı yer 5 saniye buz tutar: içindekiler yavaşlar ve üşüyüp hasar alır.', 'Buz 8 saniye kalır ve genişler.', 'Buz çözülürken patlar.'],
      b: ['Buz Zırhı', '5 saniye %35 daha az hasar alırsın, sana vuran üşür.', 'Zırh 8 saniye sürer.', 'Zırh açılırken canının %8\'i geri gelir.'],
      c: ['Buz Adımı', 'Halkayı bırakıp baktığın yöne 5 metre kayarsın, vardığın yerde bir halka daha açılır.', 'Kayış 8 metreye uzar.', 'Bekleme süresi 3 saniye kısalır.'] }],
    spin: [11, {
      a: ['Alev Yolu', 'Alevin geçtiği yer yanmaya devam eder.', 'Yanan yol genişler ve daha uzun sürer.', 'Yanan yaratıklar dalgadan %40 daha çok hasar alır.'],
      b: ['Kor Kalbi', 'Alevin değdiği her yaratık canının %1,2\'sini geri verir.', 'Bu pay %1,8 olur.', 'Canın doluyken gelen can, seni koruyan bir kalkana dönüşür.'],
      c: ['Ejder Nefesi', 'Alev daralır ama çok uzağa gider ve daha sert yakar.', 'Nefesin hasarı üçte bir artar.', 'Son nefes ucunda patlar.'],
      d: KISA('Kıvılcım') }],
    ult: [14, {
      a: ['Kasırga', 'Fırtına yaratıkları ortaya çeker.', 'Çekim 13 metreden başlar.', 'Üç yıldırım daha iner.'],
      b: ['Yüklü', 'Fırtınadan sonra 8 saniye kürelerin vurduğu yaratıktan ötekilere yıldırım sıçrar.', 'Yük 12 saniye sürer.', 'Fırtına bitince canının %25\'i kadar kalkan kazanırsın.'],
      c: ['Gök Taşı', 'Dokuz yıldırım yerine gökten tek bir dev taş iner.', 'Taş üçte bir daha sert ve daha geniş vurur.', 'Düştüğü yeri ateşe verir.'] }] },
};
