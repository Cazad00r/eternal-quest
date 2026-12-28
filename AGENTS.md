# Asterra: Kristal Çağı, ortak çalışma kılavuzu

Bu dosya, projede çalışan **her yapay zekâ ve geliştirici** içindir. Depo herkese açıktır: buraya şifre, anahtar, e-posta ya da kişisel bilgi yazılmaz.

## İşe başlarken

1. `git fetch` yap. `main` yayındaki oyundur, `online` hazırlanan sürümdür. Yeni iş `online` dalının son hâlinden sürer.
2. [ILERLEME.md](ILERLEME.md) dosyasının **Şu an** bölümünü oku: ne bitti, ne yarım, sırada ne var.
3. [ISTEKLER.md](ISTEKLER.md) proje sahibi Hakan'ın isteklerini ve kararlarını tutar. Karar değişmediyse yeniden sorma.
4. Başlayacağın işi "Şu an" bölümüne yaz ve gönder ki öteki yapay zekâ aynı işi yapmasın.

Bitmiş işleri baştan inceleme. Yalnız üzerinde çalıştığın dosyaları oku.

## İşi bitirirken

1. Denemeleri çalıştır (aşağıda).
2. ILERLEME.md: biten işi işaretle, yarım kalanı ve bir sonraki adımı açıkça yaz. Yeni istek ya da karar varsa ISTEKLER.md dosyasına ekle.
3. Yeni dosya ya da kayıt alanı eklediysen bu kılavuzdaki haritaya ekle.
4. Küçük, açıklamalı gönderimler yap. Başkasının gönderimini ezme (`--force` yok); çakışırsa önce birleştir.

## Yayın

- `main` dalına giden her şey birkaç dakikada yayına çıkar: oyun GitHub Pages'te, sunucu Cloudflare'de kendiliğinden kurulur. **Hakan onaylamadan `main`'e göndermek yok.** Verilmiş onaylar ISTEKLER.md içindedir.
- Yayından önce sırayla: `js/notlar.js` listesinin başına yeni sürüm ve oyuncunun anlayacağı Türkçe notlar, sonra `node araclar/surum.mjs`. İkincisi atlanırsa telefonlarda eski sürüm kalır.
- `index.html` ve `sw.js` içindeki sürüm satırlarını `surum.mjs` yazar. Birleştirmede çakışırlarsa birini seçip betiği yeniden çalıştır.
- Eşyaların görünüşü değişirse ya da eşya eklenirse `araclar/simgeler.mjs` çalışır, `doku/simge.json` yenilenir ve `game.js` içindeki `SIMGE` artırılır.

## Değişmeyecekler

- Kayıt anahtarları (`eternal-quest-kayit`, `-2`, `-3`, `-4`, `-ayar`, `-notlar`), eşya, görev ve karakter kimlikleri, depo adı ve site adresi. Değişirse oyuncular ilerlemesini kaybeder.
- Yeni kayıt alanı `game.js` içindeki `fresh()` nesnesine eklenir, yoksa kayıt taşınırken silinir.
- Tek kişilik oyun internetsiz ve hesapsız çalışır. Sunucu kapalıyken hiçbir ekran takılmaz.
- Derleme adımı yok: düz JavaScript modülleri, three.js r170, kendi WebGPU katmanı (`js/wgpu.js`).

## Harita

| Dosya | İş |
| --- | --- |
| `js/game.js` | Ana oyun: durum `G`, oyuncu `P`, kayıt `S`, yaratıklar, adım ve çizim |
| `js/main.js` | Açılış ve kare döngüsü |
| `js/oda.js`, `js/akim.js` | Çevrim içi oda; öteki oyuncuların hareketini akıcı oynatma |
| `js/hesap.js` | Hesap ve bulutta kayıt ekranı |
| `js/ortak.js` | Ortak yaratıklar: her yaratığı peşine düştüğü oyuncunun telefonu yürütür, ötekiler izler |
| `js/duyuru.js` | Yönetimden gelenler: duyuru, etkinlik katları, hediye, posta, değiştirilen yazılar (kayıt alanları `dhd`, `pst`) |
| `js/kimlik.js` | Hesap adının kimliği ve şifreden anahtar; oyun, panel ve sunucu aynı kuralı kullanır |
| `js/sunucu.js` | Sunucunun adresi (yerelde `localhost:8787`) |
| `js/otoav.js` | Oto av: hedef seçimi, engeli dolaşan yol, sürüye yürüme |
| `js/esyaisci.js` | Eşya modelini ayrı çekirdekte yontar (yere düşen ve kuşanılan eşya oyunu dondurmaz) |
| `js/kiliclar.js` | Takım kılıçlarının biçimleri |
| `js/dolap.js` | Görünüm dolabı, kayıt alanı `dlp` |
| `js/suru.js`, `js/akis.js`, `js/grafik.js`, `js/cihaz.js` | Toplu çizim, kendini ayarlayan akıcılık, grafik ayarları, cihaz tanıma |
| `js/quest.js`, `js/story.js`, `js/bolum.js`, `js/bolum2.js`, `js/bolum3.js` | Görev motoru, hikâye, bölümler (1-4, 5-10, 11-13, 14-15) |
| `js/gok.js`, `js/perde.js` | 14-15. bölümün işleyişi (adalar, uçuş, kaçış, kuşatma, sonlar) ve patronları |
| `js/atmosfer.js`, `js/yasam.js` | Saate göre ışık, ufuk, sis ve renk; yaprak, toz, ateş böceği, duman, kuş |
| `js/kumas.js`, `js/sus.js`, `js/zirh.js` | Zırh ve silah yüzeyi; takım süsleri ve armalar; eşyanın renkleri |
| `js/fx.js`, `js/serit.js` | Dövüş ve yetenek etkileri. Yeni süs etkisi `fx.sus` ya da `suste` içinde çağrılır, yoksa `esdeger.mjs` bozulur |
| `araclar/doku/isleme.py` | İşleme desenleri, armalar ve yansıma göğü |
| `js/huy.js`, `js/huy2.js` | Vaelmoor yaratıklarının huyları; `huy2.js` Cam Kıyı ve Asılı Adalar'ın altı yaratığı ile binilebilen Bulut Vatozu |
| `araclar/canli/kalip.py`, `mobcam.py` | Blender istemeyen model kalıbı: `python3 mobcam.py keci` doğrudan `insan/*.k` yazar |
| `js/zemin.js`, `js/pisir.js` | Zeminin gölgelendirici parçaları (yol, kar, çakıl); açılışta bir kez pişen gölge, yol uzaklığı ve kar yığını dokusu (`uni.yg`) |
| `js/iz.js` | Karda ayak izi ve canlıların dibindeki temas gölgesi, tek çizim |
| `js/atmosfer.js`, `js/yasam.js` | Saate göre ışık ve renk anahtarları; yaprak, toz, ateş böceği, duman, kuş |
| `js/panel.js`, `js/sayfala.js` | Pencereler; sığmayan içerik sayfalara bölünür, kaydırma yoktur |
| `js/notlar.js` | Oyun içi güncelleme notları; sürüm numarası buradan okunur |
| `sunucu/oda.js` | Sunucunun girişi ve odalar (Durable Object `Oda`) |
| `sunucu/hesap.js` | Hesaplar ve kayıt yedekleri (Durable Object `Hesap`) |
| `sunucu/yonetim.js` | Yönetim yetkisi, duyuru ve etkinlikler, oyuncu listesi (Durable Object `Yonetim`) |
| `yonetim/` | Yönetim paneli sayfası, oyunun önbelleğine girmez |
| `wrangler.jsonc` | Cloudflare ayarı. Yayımlanmış `migrations` satırları değiştirilmez, yenisi eklenir |
| `LISANS-MODELLER.md`, `README.md` | Model ve ses lisansları; kaynak gösterimi silinmez |

Daha eski dosyaların listesi README.md içindedir. Kod Türkçe adlarla ve sık satırlarla yazılmıştır; çevresindeki biçime uy.

## Deneme

```
npm install
npm run sunucu                     # sunucu, 8787
python3 -m http.server 8000        # oyun, http://localhost:8000
npm run dene                       # bütün sunucu denemeleri
node araclar/dene-gorev.mjs         # bütün görevler ve sistemler
node araclar/dene-arayuz.mjs        # pencereler ve düğmeler, dört ekran boyunda
node araclar/dene-bolum.mjs        # 14-15. bölüm baştan sona (puppeteer-core ve Chrome gerekir)
```

Tarayıcıda `window.EQ` (`G`, `Game`, `UI`) denemeler için açıktır. Her değişiklikten sonra oyun gerçekten açılıp köyde ve dövüşte hatasız çalıştığı görülmelidir. Ölçmeden "hızlandı" denmez; gerçek telefon denemesini Hakan yapar.

Ücretsiz Cloudflare sınırları: günde 100.000 istek (oda iletilerinin 20'si bir istek sayılır), istek başına 10 ms işlemci. Ağır hesap sunucuya konmaz.
