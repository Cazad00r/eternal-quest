// Oyun içi güncelleme notları. Her sürümde listenin başına o sürümün bütün değişiklikleri eklenir.
const N = [
  ['0.19', '23 Aralık 2026', 'Mühür Salonu', {
    'Açılış ve ana menü': ['Yeni açılış ekranı: yedi kristalin mührü oyun hazırlandıkça parça parça yanıyor. Hazır olunca dokunup salona iniyorsun.', 'Ana menü baştan yapıldı. Savaşçın, alacakaranlıkta mührün ortasında üç boyutlu duruyor; parmağınla çevirebiliyorsun. Topladığın kristaller çevresinde kendi renginde yanıyor.', 'Ana ekran simgesi yenilendi: oyundaki savaşçı, omzunda kılıcı, arkasında altın mühür ve yedi kristal.'],
    'Savaşçılar': ['Dört ayrı savaşçı saklayabiliyorsun. Her birinin seviyesi, gücü, yeri ve oyun süresi ana menüde görünüyor; seç ve oyna.', 'Yeni savaşçı yaratma ekranı: görünüşünü, kumaş rengini (sekiz renk) ve başlangıç eşyanı seçiyor, sonra adını yazıyorsun. Aklına ad gelmezse zar sana bir ad buluyor.', 'Adın başının üstünde, konuşmalarda ve hikâyede geçiyor. Karakter ekranından adını ve kumaş rengini sonradan değiştirebilirsin; başının üstündeki adı Ayarlar, Görüntü sekmesinden kapatabilirsin.', 'Eski kaydın duruyor. Yalnızca bir kez adını soracak.', 'Ayarlar, Kayıt sekmesine Ana menüye dön düğmesi geldi. Kayıt koduyla gelen savaşçı artık boş yere yerleşiyor, ötekinin üstüne yazılmıyor.'],
    'Yürüyüş ve hız iksiri': ['Savaşçın artık ağır ve kendinden emin yürüyor: adımları yere basıyor, omuzları ve zırhı adımla birlikte çalışıyor. Normalde koşmuyor, düşman yakınken adımları sıklaşıyor.', 'Hız iksiri geldi: üç dakika boyunca daha hızlı yürütüyor. Şifacı Mira satıyor, yaratıklardan da arada düşüyor. Etkisi can çubuğunun yanında görünüyor, at sırtındayken süresi işlemiyor.'],
    'Duruş ve animasyon': ['Ayak bileği geldi: taban yere paralel basıyor, topukla konup parmak ucuyla itiyor. Savaşçının ayakları artık havada kalmıyor, yere de girmiyor.', 'Kol kalkınca gövdeyle kol arasında perde gibi gerilen yüzeyler temizlendi. Yuvarlanırken ve yere düşerken gövde yere tam oturuyor.', 'Dururken ağırlığı bir ayağından ötekine kayıyor. Vururken gövdesi savrulsa da gözü hedefinde kalıyor; durma, yürüme, koşma ve saldırı birbirine daha yumuşak geçiyor.', 'Balık tutarken ve toprak kazarken kalkanını sırtına asıyor.'],
    'Arayüz': ['Göstergeler ve düğmeler varsayılan olarak daha küçük; ekranda kapladıkları yer üçte birinden fazla azaldı. Boş kalan her yer oyuna dokunuyor.', 'Ayarlar, Kontrol sekmesindeki Arayüzü düzenle ile her göstergeyi ve düğmeyi sürükleyip taşıyabilir, büyütüp küçültebilir, saydamlaştırabilirsin. Dikey ve yatay ekranın düzeni ayrı saklanıyor.', 'Dikeyde oyun ekranın altına ve üstüne kadar uzanıyor, boşluk kalmıyor.'],
    'Harita': ['Harita artık dünyanın gerçek kuşbakışı görüntüsü: tepelerin gölgesi, ırmaklar, yollar, evler ve ağaçlar yerli yerinde.', 'İki parmakla yaklaşıp uzaklaşabiliyor, sürükleyebiliyorsun. Gideceğin yolun çizgisi görünüyor, işaretleri süzgeçlerle açıp kapatabiliyorsun.'],
    'Grafik ayarları': ['Ayarlar, Görüntü sekmesine sekiz ayrı ayar geldi: çözünürlük, gölgeler, çimen ve çiçek, savaş efektleri, yaratık ayrıntısı, görüş uzaklığı, doku netliği ve doğa hayatı. Her biri dört düzeyli.', 'Hepsini tek dokunuşla değiştiren dört hazır seçenek ve telefona binen yükü gösteren bir çubuk da var.'],
    'Hız ve pil': ['Akıllı pil: tam ekran pencereler açıkken dünya yeniden çizilmiyor, sen dururken kare hızı yarıya iniyor, dokunduğun an eski hızına dönüyor. İstersen Ayarlar, Görüntü sekmesinden kapatabilirsin.', 'Ekranda görünmeyen çimenler artık çizilmiyor. Görüntü birebir aynı, telefona binen yük kırlık yerlerde beşte bir ile üçte bir arasında azaldı.', 'Üç dakika dokunmazsan telefonun ekranı kendi süresinde kapanabiliyor.'],
    'Dünya': ['Kerem, Baran ve Tuna uzaktan ayırt edilsin diye her biri kendi renginde giyiniyor.'],
    'Düzeltmeler': ['Mühürlü tapınağa Yürü dediğinde savaşçın mührün çevresinde dönüp durmuyor, kapısında bekliyor.', 'Köylülerin sesi ve yürüyüşü nadiren bozulabiliyordu, giderildi.'],
  }],
  ['0.18.1', '23 Aralık 2026', 'Yürü düğmesi düzeltmesi', {
    'Kamera': ['Arkadan kamerada Yürü dediğinde kamera artık savaşçının önünde kalmıyor, yumuşakça arkasına geçip gidilen yolu gösteriyor.'],
    'Düzeltmeler': ['Sol üstteki görev kutusunda Yürü düğmesine basınca dünyanın kaybolup ekranın gri kalması düzeltildi. Savaşçın yeniden görevin yerine kendisi yürüyor.', 'Konumla ilgili beklenmedik bir hata olursa oyun artık savaşçını son sağlam yerine döndürüyor. Bu hatayla kaydedilmiş oyunlar da sorunsuz açılıyor.'],
  }],
  ['0.18', '23 Aralık 2026', 'Büyük gece güncellemesi', {
    'Kamera': ['Yeni bir kamera: savaşçını arkasından, ufku, bulutları, yıldızları ve gün batımını görerek izleyebiliyorsun. Boş alanda parmağını sürükleyince dönüyor, iki parmakla yaklaşıyor.', 'Oyuna girince bir kez soruluyor. Eski yüksek kamera olduğu gibi duruyor; Ayarlar, Görüntü sekmesinden istediğin an değiştirebilirsin.', 'Evler ve ağaçlar araya girince savaşçının çevresi açılıyor.'],
    'Fotoğraf modu': ['Ayarlar, Görüntü ya da Karakter ekranından açılıyor. Oyun duruyor, savaşçının çevresinde serbestçe dönüyorsun.', 'Şafak, gündüz, akşam ve gece ışığı ile altı renk tonu var. Çektiğin kareyi paylaşabilir ya da kaydedebilirsin.', 'Savaşçına duruş seçebiliyorsun: Zafer, Selam, Savaş, Diz çök, Hamle ve Nöbet.'],
    'Kanatlar': ['Beş kanat: Kuğu, Kristal, Gölge, Kor ve Bekçi. Koşarken, dövüşürken ve dururken farklı çırpılıyorlar.', 'Büyük işlerin ödülü: başarımlar, günlük sayfaları, gece baskınları, seçilmiş yaratıklar ve hikâyenin sonu. Karakter, Kanatlar sekmesinden takılıyor; güç vermiyor, yalnızca görünüyor.'],
    'Silah ışıltısı': ['+5 ve üstü silahlar parlıyor: +7 mavi, +8 mor, +9 kızıl, +10 altın. Kılıcın bıraktığı iz ve kıvılcımlar da aynı rengi alıyor.'],
    'Yoldaş': ['Kangal Duman geldi. Avcı Can\'ın Kapandaki Kangal görevini bitirince seninle geliyor: peşinden koşuyor, yerdeki ganimeti topluyor, arada toprağı kazıp gömülü şeyler buluyor.', 'Duman\'ı Ayarlar, Görüntü sekmesinden evde bırakabilirsin.'],
    'Gece baskını': ['Dördüncü seviyeden sonra gece çökünce köyün yakınında bir gölge kapısı açılıyor. Haritada pembe işaretle görünüyor.', 'Yanına gidersen üç dalga ve bir öncü geliyor. Hepsini yenersen kapı kapanıyor ve ganimet saçılıyor. Gitmezsen gün doğarken nöbetçiler kapatıyor.'],
    'Dünya devleri': ['Altıncı seviyeden sonra arada bir haritada bir dev uyanıyor: Koca Azı, Kaya Sırtlı, Taş Ata ya da Gece Yutan. Yeri kırmızı işaretle görünüyor.', 'Üç gezgin savaşçı, Kerem, Baran ve Tuna da oraya geliyor. Yanında dövüşüyor, büyük saldırılardan kaçıyor ve dev yıkılınca kılıçlarını kaldırıyorlar.', 'Devler birkaç nadir eşya, efsun taşı ve toz bırakıyor. Demirci Borin\'in Dev Uykusu görevi ve iki yeni başarım da onlarla ilgili.'],
    'Gezginler': ['Kerem, Baran ve Tuna artık haritada kendi başlarına dolaşıyor. Yaratıklarla dövüşüyor, yanlarından geçerken selam veriyor, sana saldıran olursa yardımına koşuyorlar.', 'Görevin için gereken yaratıklara dokunmuyorlar, vurduğun yaratığın ganimeti de deneyimi de hep senin.', 'Yanlarına gidip birini grubuna çağırabilirsin. Beş dakika boyunca seni izliyor ve savaşlarına katılıyor; onun yıktığı yaratıklar da görevine sayılıyor.'],
    'Seçilmiş yaratıklar': ['Sıradan yaratıklar arada bir Azgın, Kadim ya da Lanetli doğuyor. Daha iri, daha güçlü ve kendi renginde ışıltılı oluyorlar.', 'Yenince her zaman eşya, bol altın ve deneyim bırakıyorlar.'],
    'Yetenek rünleri': ['Her yetenek ileri seviyelerde iki yoldan birini seçiyor: Kalkan Darbesi 8, Kristal Dönüşü 11, Kristal Patlaması 14.', 'Deprem, Demir Siper, Girdap, Kan Çemberi, Ayaz ve Yıldız Yağmuru. Seçimini Karakter, Yetenekler sekmesinden istediğin an değiştirebilirsin.'],
    'Eşya ve takımlar': ['İki yeni yuva: Eldiven ve Kolye. On iki yeni parça, hepsi karakterin üstünde görünüyor.', 'Beş eşya takımı: Avcı, Muhafız, Kayıp Şövalye, Kristal Bekçi ve Kor Lordu. İki, üç ve beş parçada ek güç veriyor; beş parça çevrende kendi renginde bir ışıltı bırakıyor.'],
    'Kayıp günlük': ['Altıncı Bekçi Selin\'in on iki günlük sayfası dünyaya dağıldı. Rahlelerin üstünde duruyorlar, ipuçları Görevler, Günlük sekmesinde.', 'Altıncı ve on ikinci sayfada birer hediye var.'],
    'Ateş başı': ['Ateşlerin yanında dinlenebiliyorsun: sabaha ya da geceye kadar uyuyup canını doldurursun.', 'Tuttuğun balıkları köydeki, göl kıyısındaki ve kamplardaki ateşlerde pişirebiliyorsun. Sekiz yemeğin her biri başka bir güç veriyor.', 'Etkili olan yemek ve kalan süresi can çubuğunun yanında görünüyor.'],
    'Av serisi': ['Yaratıkları ara vermeden yendikçe seri büyüyor, kazandığın deneyim %15\'e kadar artıyor. Sekiz saniye durursan seri baştan başlıyor.'],
    'Yol karşılaşmaları': ['Yollarda artık başı dertte insanlar var. Yağmacıların sardığı tüccarı kurtar ya da yaralı yolcuya bir iksir ver, karşılığını al.', 'Yerleri küçük haritada yeşil noktayla görünüyor.'],
    'Köylüler': ['Köylüler yaptıklarını duyuyor: devirdiğin devden parlayan kılıcına, düştüğün anlardan kurtardığın yolcuya kadar sana söyleyecek yeni sözleri var. Söyleyecek bir şeyi olanın başında üç nokta beliriyor.'],
    'Hazine haritaları': ['Güçlü yaratıklardan ve sandıklardan eski haritalar düşüyor. Çantandan açınca bölgenin çizimini ve kırmızı çarpıyı görüyorsun.', 'Çarpının yerinde kabarmış toprağı kazınca gömü saçılıyor: eşya, altın, efsun taşı ve toz. Bazı gömüleri bekleyenler var, pusuya hazır ol.', 'Avcı Can\'ın Haritadaki Çarpı görevi ilk haritayı veriyor.'],
    'Yaratık defteri': ['Av defteri büyüdü: otuz üç yaratığın her birinin döndürebildiğin üç boyutlu görünüşü, hikâyesi, yaşadığı yer, dövüş ipucu ve düşürdüğü eşyalar tek ekranda. Görevler, Yaratık defteri sekmesinde.', 'Av ustalığı geldi: aldığın her av ödülü o türe verdiğin hasarı %2 artırıyor. Daha önce aldığın ödüller de sayılıyor.', 'Henüz yenmediğin patronlar gölge olarak görünüyor. Oraya yürü düğmesi seni en yakın sürüye götürüyor.'],
    'Kolaylıklar': ['Çanta, Toplu ekranına kendiliğinden parçalama eklendi: açarsan yerden aldığın Normal ya da Nadir eşyalardan işine yaramayanlar hemen demire dönüyor.', 'Oyun yüklenirken küçük ipuçları görünüyor.', 'Çantadaki En iyiler düğmesi, taktıklarından güçlü bütün eşyaları tek dokunuşla kuşanıyor. Üç parçaya ulaşmış bir takımı bozmuyor.', 'Harita ekranına Etkinlikler sekmesi eklendi: hangi etkinliğin sürdüğünü, kaçıncı seviyede açıldığını ve ne kazandırdığını gösteriyor. Sürenlere tek dokunuşla yürüyebiliyorsun.', 'Haritada bir yere dokununca oraya kendiliğinden yürüyebiliyorsun.', 'Oto av düğmesi: üçüncü seviyeden sonra çevrendeki sıradan yaratıkları kendiliğinden avlar, ganimeti toplar, gerekince iksir içer. Joystick\'e dokununca yönetim sana geçer.', 'Her gün ilk girişte bir yolcu hediyesi. Yedinci günde nadir bir eşya var.'],
    'Görevler': ['Sekiz yeni yan görev: Kapandaki Kangal, Haritadaki Çarpı, Sıcak Lokma, Altıncının Günlüğü, Gece Nöbeti, Azgınların Peşinde, Yıldız Kırığı ve Dev Uykusu.', 'On bir yeni başarım ve unvan.'],
    'Dünya': ['Gün doğarken dünyaya sabah sisi çöküyor, yağmurda da ufuk puslanıyor.', 'Mantar Korusu\'ndaki dev mantarlar savaşçının üstünü kapatmayacak boya indirildi.', 'Ayaz Zirvesi artık gerçekten karlı: çamlar, kayalar ve sunaklar kar tutuyor, zemin daha beyaz.', 'Giriş ekranında bulutlu bir gök ve uzak dağlar var.', 'Kül Vadisi\'nin toprağında kızgın kor çatlakları yanıp sönüyor.', 'Kırlarda yem arayan kuşlar, tavşanlar ve kelebekler var. Yaklaşınca kaçıyorlar.', 'Muhafız Tapınağı\'nın arenası taş döşendi; ortasında yanıp sönen yedi köşeli bir mühür var.', 'Yeteneklerden çıkan kristaller ışığı kıran, damarlı yeni bir görünüm aldı.'],
    'Hız': ['Oyunun açılıştan sonra kullandığı bellek yarıya yakın azaldı. Uzun oyunlarda telefon daha az zorlanır.', 'Balık tutarken görülen kısa takılma giderildi.'],
    'Düzeltmeler': ['İksir düğmesindeki sayı artık Şifacı Mira doldurunca hemen güncelleniyor.', 'Kalabalık savaşta yaratık adları ve can çubukları artık üst üste binmiyor. Aynı türden olanların adı bir kez yazılıyor, vurduğun yaratık her zaman öne çıkıyor.', 'Otomatik yürüyüş köyün dar yerlerinde ileri geri gidip takılmıyor.', 'Patronun adı ve can çubuğu düzgün hizalandı, başının üstünde ikinci kez yazmıyor.', 'Rastlantı bekleyen görevler, izlediğin hikâye görevinin yerini almıyor.'],
  }],
  ['0.17', '23 Aralık 2026', 'Gece, yağmur, gök taşı ve olta', {
    'Gökyüzü': ['Dünyada gece ve gündüz var: bir gün on sekiz dakika sürüyor, güneş yer değiştirdikçe gölgeler uzuyor, akşam gök kızarıyor.', 'Gece olunca pencereler, fenerler ve ateşler çevrelerini gerçekten aydınlatıyor.', 'Gece yaratıklar yüzde 10 fazla deneyim veriyor.', 'Arada yağmur yağıyor: zemin ıslanıp koyulaşıyor, su yüzeyinde halkalar açılıyor, gerçek yağmur sesi duyuluyor. Kuş sesleri gece baykuşa ve böceklere dönüyor.', 'Küçük haritanın kenarında güneş, ay ya da yağmur simgesi zamanı gösteriyor.', 'Ayarlar, Görüntü sekmesinden gece ve yağmur ayrı ayrı kapatılabiliyor.'],
    'Gök Taşı': ['Dördüncü seviyeden sonra arada bir gökten kızgın bir taş düşüyor. Yeri iki haritada da turuncu işaretle gösteriliyor.', 'Taşı kırarken çatladıkça çevresinden yaratıklar çıkıyor. Kırılınca bol altın, malzeme ve eşya saçıyor.'],
    'Balık tutma': ['Gümüş Göl\'deki Balıkçı Deniz üçüncü seviyeden sonra sana bir olta veriyor. Su kenarında "Olta at" düğmesi çıkıyor.', 'Şamandıra dalınca vur, sonra ipi altın bölgede tutarak balığı kıyıya çek. Çok gerersen kopuyor, çok salarsan kaçıyor.', 'Suya, saate ve havaya göre değişen sekiz balık türü var. Boyları ve rekorların Görevler, Balıklar sekmesindeki balık defterine yazılıyor.', 'İki yeni yan görev: İlk Olta ve Gümüş Hayalet.'],
    'Başarımlar': ['Yıldız Kıran ve Göl Bilgesi başarımları, unvanlarıyla birlikte eklendi.'],
  }],
  ['0.16', '23 Aralık 2026', 'Gerçekçi dünya: fotoğraf dokuları ve yeni doğa', {
    'Zemin': ['Çimen, orman tabanı, toprak yol, kum, kar, kül, güz yaprağı ve kaya artık gerçek fotoğraflardan alınmış yüzeylerle çiziliyor.', 'Yüzeyler birbirine keskin bir çizgiyle değil, taşların ve otların arasından karışarak geçiyor.', 'Köy meydanı arnavut kaldırımıyla döşendi; taşlar güneşte hafifçe parlıyor.', 'Dik yamaçlar kaya yüzeyi gösteriyor, dokular yamaçta uzamıyor.'],
    'Yapılar': ['Evlerin çatısı kiremit, duvarı yıpranmış sıva, temeli taş örgü oldu. Pencerelere çerçeve ve kayıt eklendi.', 'Ahşap tezgâhlar, çitler, fıçılar ve sandıklar gerçek ahşap damarı taşıyor. Tente ve bayraklarda kumaş dokusu var.'],
    'Doğa': ['Çam dalları baştan çizildi: ince iğneli, sürgünlü ve daha dolgun.', 'Ağaç gövdeleri gerçek kabuk dokusu taşıyor.', 'Kayalar ve taş kalıntılar çatlaklı, yosunlu gerçek kaya görünümünde.', 'Yeşil tonları daha doğal, daha az boyalı.'],
    'Hız': ['Bütün yüzeyler tek bir doku paketinde duruyor; çizim sayısı artmadı.', 'Zemin, üstündeki nesnelerden sonra çiziliyor, böylece görünmeyen yerler boşuna boyanmıyor.'],
  }],
  ['0.15', '23 Aralık 2026', 'Binek, sandık muhafızları ve gerçekçi fizik', {
    'Binek': ['Seyis Yaman on beşinci seviyeden sonra seni bir göreve çağırıyor: boş ahırın kaçan atlarını izleyip kurtaracak, sonunda Rüzgâr\'ı kendin evcilleştireceksin.', 'Evcilleştirme küçük bir denge oyunu: at silkelenirken çubuğu ibrenin tersine itip on beş saniye sırtında kalıyorsun.', 'At düğmesiyle Rüzgâr koşarak yanına gelir. Yeniden basınca inersin. Uzak hedefe otomatik yürürken kendiliğinden binersin.', 'At sırtında kaçınma düğmesi dörtnala kaldırır. Koşarken saldırırsan attan sıçrayıp ağır bir darbeyle inersin.', 'Bağ sistemi: birlikte yol gittikçe at hızlanır, darbede seni düşürmez, suda ve yokuşta yavaşlamaz.', 'Ahır ekranı, dört farklı don rengi ve köyün çevresinde rekor kırabileceğin Rüzgâr Parkuru.'],
    'Sandıklar': ['Sandıklar artık sabit değil, haritada rastgele ve ender yerlerde çıkıyor. Açılınca bir süre sonra başka yerde yenisi beliriyor.', 'Her sandığı adı olan bir muhafız bekliyor. Anahtar yalnız o muhafızdan düşüyor ve yalnız o sandığı açıyor.', 'Üç tür var: Tahta, Demirli ve Kadim. Ganimet sandıktan etrafa saçılıyor.', 'Sandıklar haritada, anahtarlar çantada görünüyor.'],
    'Fizik': ['Bütün tepelere çıkılabiliyor. Yokuş yukarı yavaşlar, aşağı hızlanırsın, gövden eğime uyar.', 'Köprü korkuluğu, çit, kazık duvar ve ev duvarının içinden geçilmiyor. Köprüye yalnız başından girilir.', 'Sığ suda yürünebiliyor: su yavaşlatır ve sıçrar, derin su geçit vermez.', 'Otomatik yürüyüş çitleri, köprü girişlerini ve tepeleri hesaba katan yeni yolu izliyor.'],
    'Ses': ['Ayak sesi zemine göre değişiyor: çimen, toprak, taş, tahta, kar ve su. Şiddeti Ayarlar, Ses sekmesinden ayarlanıyor.', 'Nal, kişneme, kilit ve anahtar sesleri gerçek kayıtlardan eklendi.'],
    'Düzeltmeler': ['Görev pususundan uzaklaşınca başka görevlerin başlatılamaması düzeltildi.'],
  }],
  ['0.14', '23 Aralık 2026', 'Yaşayan köy, satıcılar ve efsun', {
    'Köy': ['Demirci Borin\'in gerçek bir atölyesi var: ocak, büyük örs, su teknesi, bileği taşı, tezgâh ve raf. Kılıç, balta, kalkan, miğfer, kazma ya da topuzdan birini rastgele seçip ısıtıyor, dövüyor, su veriyor, biliyor ve rafa koyuyor.', 'Köylüler artık yerinde durmuyor: tarla çapalıyor, ok atıyor, iksir karıştırıyor, ot topluyor, at tımar ediyor ve çevrelerinde dolaşıyorlar. Yanlarına gidince işi bırakıp sana dönüyorlar.', 'Ahır, atlar ve ortalıkta gezinen tavuklar eklendi.', 'Köyde dört yeni yüz: Silahçı Doruk, Zırhçı Perihan, Efsuncu Lavin ve Seyis Yaman.'],
    'Satıcılar': ['Silahçı ve zırhçı, oyun altınıyla yalnız Normal nadirlikte temel eşya satıyor. Tezgâh her beş seviyede bir yenileniyor.', 'Yeni temel eşyalar: Demir Kılıç, Savaş Baltası, Çivili Topuz, Yuvarlak Kalkan, Demir Başlık, Demir Göğüslük, Demir Çizme.'],
    'Ganimet': ['Düşen eşyanın nadirliği, artısı ve efsunları artık rastgele. Şans, yaratığın seviyesi ve zorluğuyla artıyor; seçkinler ve patronlar daha iyisini düşürüyor.', 'Efsanevi ve Mitik parçaları yalnız belirli yaratıklar taşıyor. Eşya ayrıntısında "Düşüren" satırı nereye gideceğini söylüyor.', 'Yalnız tek bir yaratıktan düşen üç yeni silah: Karafang\'ın Dişi, Son Hükümdarın Kılıcı ve Cehennem Biçeni.'],
    'Efsun': ['Efsun Taşı eklendi: beşinci seviyeden sonraki yaratıklardan düşüyor, Efsuncu Lavin\'den altınla da alınıyor.', 'Bir eşyada beş efsun satırı olabiliyor. Satır ekleyebilir, hepsini yeniden çekebilir, beğendiğini kilitleyebilir ya da istemediğini silebilirsin.', 'Arada olumsuz satır da çıkıyor, karşılığında başka bir satır güçleniyor. Başarısız efsun eşyana zarar vermiyor.', 'Yeni özellikler: kritik hasarı, seçkin hasarı, deneyim, saniyede can ve hasar azaltma.'],
  }],
  ['0.13', '23 Aralık 2026', 'Yeni arayüz', {
    'Arayüz': ['Bütün ekranlar baştan tasarlandı: gece mavisi levhalar, tunç çizgiler, altın vurgular.', 'Yeni yazı tipleri ve yeni simgeler; yazılar küçük ekranda daha okunaklı.', 'Üst şeritte portre, seviye, can, enerji, deneyim, güç puanı ve altın bir arada.', 'Saldırı ve yetenek düğmeleri yeniden çizildi, ulti dolunca parlıyor.', 'Görevler için üst sıraya ayrı düğme eklendi.'],
    'Çanta ve ekipman': ['Solda karakterin ve takılı eşyaların, sağda çantan. Karakteri parmağınla döndürebilirsin.', 'Silah, zırh, takı ve malzeme sekmeleri; nadirliğe, güce ya da yeniliğe göre sıralama.', 'Eşya ayrıntısında taktığınla karşılaştırma, "Önerilen" etiketi ve ek özellik listesi.', 'Toplu satma ve toplu parçalama. Kilitli ve daha iyi eşyalara dokunmaz.', 'Demir, yarık tozu ve iksirler de çantada görünüyor.', 'Nadirlikler yenilendi: Normal, Nadir, Destansı, Efsanevi, Mitik.'],
    'Görev, harita, karakter': ['Ana görev, yan görev, günlük ilan, av defteri ve başarımlar ayrı sekmelerde, ilerleme çizgisi ve ödül kutularıyla.', 'Haritada sunak listesi, renk açıklamaları ve seviyene uygun bölge işareti.', 'Karakter ekranında nitelikler, gelişim ve yetenekler ayrıldı.', 'Köylülerle konuşurken yüzleri görünüyor, uzun konuşmalar atlanabiliyor.', 'Ayarlar beş sekmeye bölündü, ses ve simge kaynakları Hakkında sekmesinde.'],
    'Savaş görselleri': ['Kılıç izi altın hilal oldu, ağır vuruş ve kombo bitirici alevli.', 'Yeteneklerin altında dönen rün halkaları ve kristal kırıkları var.', 'Alan saldırılarının uyarısı parlak turuncu kenarla daha net.', 'Kritik, kaçınma ve blok yazıları ayrı renk ve biçimde.'],
    'Denge': ['Yüzükler de güçlendirmeyle güçleniyor.'],
  }],
  ['0.12', '22 Aralık 2026', 'Yeni yüzler, yeni canavarlar', {
    'Karakterler': ['Bütün köylüler baştan çizildi: gerçekçi yüzler, saç ve sakal, kumaş ve deri kıyafetler.', 'Goblinler, haydutlar, iskeletler, iblisler ve büyücüler yeni modellerle geldi.', 'Kurtlar, yaban domuzu, kristal geyik, örümcekler, yengeç, sülük, yarasa ve Ayaz Ruhu yeniden modellendi.', 'Orman Muhafızı ağaç kabuğu gövdesi, yaprak yelesi, dal boynuzları ve yeşil kristal asasıyla yenilendi.', 'Bataklık Kralı, Örümcek Kraliçesi, Buz Muhafızı, Goblin Şefi, Kor Lordu ve Nharos korkutucu yeni görünümler aldı.'],
    'Performans': ['Sürüler ekran kartı belleğini ortak kullanıyor, kalabalıkta bellek kullanımı azaldı.', 'Yaratık modelleri açılışta hesaplanmıyor, hazır dosyadan geliyor; ilk açılış kısaldı.'],
    'Arayüz': ['Güncelleme notları ekranı eklendi. Giriş ekranından ve Ayarlar\'dan her sürümün notlarına ulaşabilirsin.'],
  }],
  ['0.11', '22 Aralık 2026', 'İki savaşçı, bir şövalye', {
    'Yenilikler': ['Oyun başında karakter seçim ekranı: iki farklı savaşçı görünümü.', 'Görünümü karakter ekranından istediğin zaman değiştirebilirsin.', 'Yeni boss: Cehennem Şövalyesi. Kül Vadisi\'nin derininde bekliyor.', 'Kuşandığın zırh, miğfer, çizme, kalkan ve kılıç yeni modellerin üstünde de görünüyor.'],
  }],
  ['0.10', '22 Aralık 2026', 'Gerçek sesler', {
    'Ses': ['Bütün sesler gerçek kayıtlarla yenilendi: kılıç, darbe, adım, yaratık ve arayüz sesleri.', 'Müzikler orkestra kayıtlarından hazırlandı; köy, orman, bataklık ve boss için ayrı ezgiler var.'],
  }],
  ['0.9', '22 Aralık 2026', 'Ses düzeni', {
    'Ses': ['Her silaha, saldırıya ve yaraya özgü ses.', 'Okların uçuş ve saplanma sesi eklendi.', 'Kalabalık savaşta sesler öncelik sırasına girer, birbirine karışmaz.'],
  }],
  ['0.8', '22 Aralık 2026', 'Ana ekrana kur', {
    'Yenilikler': ['Oyun telefonun ana ekranına ve bilgisayara uygulama olarak kurulabiliyor.', 'Bir kez açıldıktan sonra internetsiz oynanabiliyor.', 'Kaydını bir kodla başka cihaza taşıyabilirsin.', 'Bilgisayarda klavye ve fare desteği.'],
  }],
  ['0.7', '22 Aralık 2026', 'Yedinci Bekçi', {
    'Hikâye ve görevler': ['Dört bölümlük ana hikâye, 34 ana görev.', '19 yan görev, günlük ilanlar, başarımlar ve unvanlar.'],
    'Yenilikler': ['Yeni bölge: Sisli Bataklık.', 'Gölge Yarığı zindanı, 30 kademe.', 'Hikâye bitince açılan Karanlık Asterra.', 'Seviye sınırı 30, sonrasında ustalık puanları.', '+10\'a kadar güçlendirme ve ek özellikli eşyalar.'],
    'Animasyon': ['Her karakter ve yaratık kendi yürüyüşünü yapıyor.', 'Koşarken kılıcın gövdeye girmesi düzeltildi.'],
  }],
  ['0.6', '22 Aralık 2026', 'Ayrıntılı karakterler', {
    'Görsel': ['Savaşçı, köylüler ve yaratıklar daha ayrıntılı yontuldu.', 'Kamera yaklaştı, iki parmakla yakınlaştırma eklendi.'],
  }],
  ['0.5', '22 Aralık 2026', 'Canlı dünya', {
    'Görsel': ['Işık, su, çimen, ateş ve duman yenilendi.', 'Dönünce yandaki nesnelerin silinmesi düzeltildi.'],
    'Savaş': ['Savaş kamerası sakinleştirildi, ekran titreşimi ayarı eklendi.', 'Kalabalıkta hasar çevredeki düşmanlara yayılıyor, tek hedefe kilitlenme kalktı.'],
    'Performans': ['Harita yüklenirken yaşanan takılmalar giderildi.', 'Hareket ederken takılma düzeltildi.'],
  }],
  ['0.4', '22 Aralık 2026', 'Büyük harita', {
    'Dünya': ['480x480 birimlik açık dünya, 12 bölge.', '21 yaratık türü, üstlerinde ad ve can barı.', 'Sunaklar arası yolculuk ve otomatik yürüme.'],
    'Eşyalar': ['Nadirliğine göre tasarlanmış 33 eşya; kuşanınca karakterinde görünür.', 'Av defteri ve ödülleri.'],
  }],
  ['0.3', '22 Aralık 2026', 'Tam ekran', { 'Arayüz': ['Telefonda tam ekran desteği.', 'Çentikli ekranlara uygun boşluklar.'] }],
  ['0.2', '22 Aralık 2026', 'iPhone akıcılığı', { 'Performans': ['iPhone için çizim ve gölge iyileştirmeleri.', 'Çözünürlük, kare hızına göre kendini ayarlıyor.'] }],
  ['0.1', '22 Aralık 2026', 'İlk oynanabilir sürüm', { 'Yenilikler': ['Köy, Yeşil Orman ve goblin kampı.', 'Dört vuruşluk kombo, blok, kaçınma ve üç yetenek.', 'İlk boss: Orman Muhafızı.'] }],
];
export const SURUM = N[0][0];
const KEY = 'eternal-quest-notlar', el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
let box;
function show(i) {
  const [v, d, t, G] = N[i], b = box.querySelector('.nb'); box.querySelectorAll('.nv button').forEach((e, k) => { e.classList.toggle('on', k === i); if (k === i) e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  b.innerHTML = `<h3>${t}</h3><p class="mute">Sürüm ${v}, ${d}</p>${Object.entries(G).map(([n, L]) => `<h4>${n}</h4><ul>${L.map((x) => `<li>${x}</li>`).join('')}</ul>`).join('')}`; b.scrollTop = 0;
}
export function openNotes(i = 0) {
  if (!box) {
    box = el('div', '', `<div class="nw"><header><h2>Güncelleme notları</h2><button class="x" aria-label="Kapat">✕</button></header><nav class="nv"></nav><div class="nb"></div></div>`); box.id = 'notes'; document.body.append(box);
    N.forEach(([v, , t], k) => { const e = el('button', '', `<b>${v}</b><span>${t}</span>`); e.onclick = () => show(k); box.querySelector('.nv').append(e); });
    box.onclick = (e) => { if (e.target === box || e.target.closest('.x')) box.hidden = true; };
  }
  box.hidden = false; show(i); try { localStorage.setItem(KEY, SURUM); } catch {}
}
// Sürüm değiştiyse notlar bir kez kendiliğinden açılır
export function notesOnce(played) { let old = null; try { old = localStorage.getItem(KEY); if (!played) localStorage.setItem(KEY, SURUM); } catch { return; } if (played && old !== SURUM) openNotes(); }
