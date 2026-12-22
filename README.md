# Eternal Quest

Tarayıcıda çalışan, telefona ve bilgisayara uygulama gibi kurulabilen izometrik aksiyon RPG. Derleme adımı yoktur; dosyalar olduğu gibi yayımlanır.

## Bilgisayarda çalıştırma

```
python3 -m http.server 8000
```

Ardından `http://localhost:8000` adresini aç. `index.html` dosyasına çift tıklamak yetmez, çünkü tarayıcılar modülleri yalnızca bir sunucudan yükler.

## GitHub Pages ile yayın

1. `node araclar/surum.mjs` çalıştır ve değişikliği gönder. Bu adım atlanırsa kurulu oyunlar eski sürümde kalır.
2. Depoda Settings > Pages > Deploy from a branch > `main` ve `/ (root)` seç.
3. Oyun `https://cazad00r.github.io/eternal-quest/` adresinde açılır.

## Kurulum

- **iPhone:** Adresi Safari'de aç, Paylaş > Ana Ekrana Ekle. Oyuna ana ekrandan başla: ana ekrandaki oyunun kaydı Safari'dekinden ayrıdır.
- **Windows, Mac, Android (Chrome, Edge):** Başlık ekranındaki "Uygulama olarak kur" düğmesi ya da adres çubuğundaki kurulum simgesi.
- İlk açılıştan sonra internet gerekmez.
- İlerlemeyi başka cihaza ya da adrese taşımak için: Ayarlar > Kaydı taşı, öteki tarafta Kayıt kodu gir.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `js/data.js`, `js/story.js` | Denge, eşyalar, görevler, metinler |
| `js/game.js`, `js/quest.js` | Oyun ve görev motoru |
| `js/world.js`, `js/flora.js`, `js/look.js` | Dünya, bitkiler, ışık |
| `js/mobs.js`, `js/mobs2.js`, `js/gear.js`, `js/geo.js` | Modeller ve yontma |
| `js/store.js` | Yontulmuş modellerin cihazda saklanması |
| `js/app.js`, `sw.js`, `manifest.webmanifest` | Kurulum, çevrimdışı açılış, kayıt taşıma |

## Üçüncü taraf

- three.js (MIT), `vendor/`
- Alegreya Sans ve Cinzel (SIL Open Font License 1.1), `fonts/`
