# İlerleme günlüğü

Çalışma kuralları [AGENTS.md](AGENTS.md), istekler [ISTEKLER.md](ISTEKLER.md) dosyasındadır.

- **2.8 ölçümleri (test bilgisayarı):** 60 yaratıklı dövüşte kare başına bellek 473 → 249 KB, uzak hedefe yol 13,4 → 2,0 ms, dövüşte geç derleme 2 → 0. Oynanış (kalabalık, kamp, köy) ve görüntü (köy, kalabalık, gece) 2.7 ile birebir aynı. Ölçüm araçları: `araclar/olcum/`.

## Şu an

- **Yayında (`main`):** 2.9.1 "Onarım ve Akıcılık" (28 Aralık 2026)
- **2.9.1 ölçümleri (2.9'a karşı, `DSF=2`, orta ayar):** kart yükü köy %8, çayır %5, göl %10, gece %13 az; tek kat çözünürlükte fark ölçüm oynaklığının içinde. Oto av beş bölgede 150 saniyede 26 yerine 55 av. Görev taraması 190/191 (tek sorun tekrarda çıkmadı), sistem 16/16.
- **2.9 ölçümleri (test bilgisayarı, `araclar/olcum/piksel.mjs`, 2.8'e karşı):** orta ayarda kare başına çizim süresi sahnesine göre %6-16, düşük ayarda çoğu sahnede %10-17 az. Oynanış birebir aynı (`esdeger.mjs`). İndirme 0,2 MB arttı, `butce.json` içindeki ağ sınırı 0,5 MB yükseltildi. Gerçek telefonda ölçülmedi.
- **İnceleme uyarısı:** yazılımsal kartta oyun kendini en düşük ayara alır. Görüntüye bakarken ayarı elle ver (`gfxOto:false, oto:false, gfx` hepsi 2), yoksa gölgesiz görüntü incelenir.
- **Yürütme:** Claude koordine eder, dalları inceleyip birleştirir ve yayınlar. Tasarım ve performans ayrı yardımcılarda.
- **Gerçek telefonda denenmesi gerekenler (Hakan):** 2.9'da ısınma ve akıcılık; birlikte dövüş ve kaldırma, hesapla iki telefon arasında kayıt taşıma, 14. ve 15. bölümün zorluğu, WebGPU ile yeni yaratıklar
- **Bilinen sınır:** bölüm patronları (Stormwing, Isolde), Leviathan, zindan ve yarıklar odada ortak değildir. Google ile giriş yapılmadı.
- **Sonraki adım:** Hakan'ın telefon denemesi (ısınma, oto av, kılıçların yeni biçimi). Ardından göl ortası, kaldera ve mantar korusuna özgü hava, ev modelleri, güz akşamının koyuluğu

## Kararlar

- Oyun bu motorla (three.js + kendi WebGPU katmanı) sürer ve GitHub Pages bağlantısından tarayıcıda açılır.
- Çevrim içi sunucu Cloudflare Workers + Durable Objects ücretsiz planında durur. Oyun dosyaları orada barındırılmaz.
- Tek kişilik oyun ve kayıtlar değişmez. Sunucu kapalıysa oyun yine çalışır.
- Geliştirme `online` dalında yapılır, onaydan sonra `main` dalına geçer.

## Aşamalar

- [x] 1. Oda: kodla katılma, davet, en çok dört kişi, hareket, hamleler, kuşam, at, hazır mesajlar, haritada işaret, kopunca geri dönme
- [x] 1b. Sunucu Cloudflare'de `asterra-online` adıyla yayında; `main` dalına her gönderimde kendisi kurulur
- [x] 1c. Sunucu adresi yazıldı, 2.5 sürümü `main` dalında yayında
- [x] 1d. İki gerçek telefonla deneme: bağlantı sorunsuz, ara sıra gecikme bildirildi
- [x] 1e. 2.6: hareket oynatımı (`js/akim.js`, denemesi `sunucu/akim-dene.mjs`), kalabalık ayrıntı bütçesi, beklemeyen portre
- [ ] 2. Ortak yaratıklar, hasar, yenilen arkadaşı kaldırma
- [ ] 3. Ortak ganimet, görev ve boss
- [ ] 4. Kaydın sunucuda yedeklenmesi, sıralama, günlük etkinlik
- [x] 1f. 2.6.1: hızlı kuşam değişiminde boş portre (`game.js` arkadanOku; denemesi: art arda equip)
- [ ] 4b. **2.7, listeden seçilenler** (https://claude.ai/artifact/6a7MNSeiyx8FzUK2BXJuCa, `secim` ve `oyun` koleksiyonları). Hepsi bitince tek güncelleme olarak yayınlanır (onay 27 Aralık 18:01)
  - [x] Görünüm dolabı: `js/dolap.js`, kayıt alanı `dlp`
  - [ ] Hesap ve bulutta kayıt (Google ya da kendi hesabı)
  - [x] Ortak yaratıklar ve dövüş, düşen arkadaşı kaldırma
  - [x] Arkadaş listesi
  - [x] Yönetim paneli (listeye ekleyerek onayladı)
  - [x] Cam Kıyı ve Asılı Adalar: altı yeni yaratık (`grafik` dalı). Huyları `js/huy2.js`, yerleri `js/kita.js` (CAMPS, YUVA, ZULA, VATOZ), sayıları `js/bolum2.js`, modelleri `araclar/canli/mobcam.py`. Yeni eşya ve kayıt alanı yok. Eksik: gerçek telefonda dövüş hissi
  - [x] 14. bölüm Zincirli Gökyüzü, 15. bölüm Sekizinci Işık (`bolum` dalı): veri `js/bolum3.js`, işleyiş `js/gok.js`, patronlar `js/perde.js`. Kararlar `S.sec` içinde: `ada1`, `ada2`, `ada3` (`onar` ya da `birak`), `son` (`kir` ya da `bekci`). 21 görevi oynatan deneme: `node araclar/dene-bolum.mjs`. Altı yeni yaratık birleşince `araclar/yaratik.cjs` çalıştırılıp Stormwing ve Isolde'nin defter resimleri de çizdirilmeli
- [ ] 6. Grafik güncellemesi (ışık, ses, model, kaplama, zırh çeşitliliği, yaşayan dünya): 2.9 olarak, denendikten sonra onay beklemeden yayınlanır
  - [x] Dünya kısmı (`grafik-dunya` dalı): pişmiş gölge ve kar yığını, çakıllı yol, ağaç taçları, çiçek öbekleri, su, saat ışığı, ayak izi. İki motorda ve dört mevsimde denendi, `butce.mjs` bütçe içinde. Eksik: gerçek telefonda kare hızı ölçümü; göl ortası hâlâ sade
- [ ] 5. **2.8 "Performans"**, 2.7'den sonra: ısınma, kasma, donma, çökme. Bulgu: 60 yaratıklı dövüşte kare başına 1,9 MB geçici bellek (updEnemy, overlay, route) (5a bitti: hazır simgeler, görünmeyen nesnelerin hesaplanmaması), ardından grafik

## Dosyalar

- `sunucu/oda.js` sunucu, `wrangler.jsonc` Cloudflare ayarı, `sunucu/dene.mjs` sunucu testi
- `js/oda.js` oyundaki oda, `js/sunucu.js` sunucu adresi (boşken oda düğmesi gizlidir)

## Yerelde deneme

```
npm install
npm run sunucu                 # sunucu, 8787
python3 -m http.server 8000    # oyun, http://localhost:8000
npm run dene                   # sunucu testi
```

## Ölçümler (27 Aralık 2026, yazılım ekran kartlı test ortamı)

| Yer | Oyun hesabı | Çizim hazırlığı | Üçgen |
| --- | --- | --- | --- |
| Köy | 2,5 ms | 5,6 ms | 300 bin |
| 24 yaratıklı kamp | 1,5 ms | 2,3 ms | 115 bin |

5a sonrası aynı oynanışta (köy, dövüş, dünya turu; ilk açılış) işlemci süresi 10,4 sn'den 2,9 sn'ye indi. Nedeni 290 eşya simgesinin oynarken çizilmesiydi. Eşya görünüşü değişince `araclar/simgeler.mjs` yeniden çalıştırılır.

Gerçek telefon değildir; yalnız iki yükün birbirine oranı için kullanılır.
