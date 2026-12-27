# İlerleme günlüğü

Yeni bir çalışmaya başlarken önce burası okunur; bitmiş işler baştan incelenmez.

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
- [ ] 4b. Fikir havuzundan seçilenler ayrı büyük güncelleme: https://claude.ai/artifact/6a7MNSeiyx8FzUK2BXJuCa (`secim` ve `oyun` koleksiyonları)
- [ ] 5. Ayrı "Performans" güncellemesi, fikirlerden sonra (5a bitti: hazır simgeler, görünmeyen nesnelerin hesaplanmaması), ardından grafik

## Kalıcı kurallar (Hakan)

- Her güncelleme oyun içi notlarla çıkar (`js/notlar.js`), yayından önce `node araclar/surum.mjs` çalışır.
- Kayıt anahtarları, eşya kimlikleri, depo adı ve site adresi değişmez.
- Köy ve kişi adlarında `js/data.js` içindeki güncel adlar kullanılır.
- Yönetim paneli Hakan "yap" demeden yapılmaz. Yalnız büyük kararlar ona sorulur.
- 1.9'dan sonra 2.0 gelir; sürümler sırayla ilerler.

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
