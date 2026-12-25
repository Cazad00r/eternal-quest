# Asterra: Kristal Çağı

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
| `js/malzeme.js`, `js/zanaat.js`, `js/zanaatlik.js`, `js/tezgah.js` | Yaratık malzemesi, tarifler, ruh taşları, bunların modelleri ve ekranları |
| `js/arastir.js` | Bilge Elara'nın araştırmaları |
| `js/yoldas.js`, `js/kusam.js` | Ash'in davranışı, tasma ve zırhı |
| `js/tavir.js`, `js/anim.js` | Her karakterin duruşu, yürüyüşü, silah tutuşu ve bekleyiş hareketleri |
| `js/yazi.js`, `js/tus.js` | Savaş yazıları, düğme hissi |
| `js/model.js`, `js/ac.js`, `araclar/paket/` | Paketli modellerin okunması ve üretimi |
| `js/world.js`, `js/flora.js`, `js/look.js` | Dünya, bitkiler, ışık |
| `js/mobs.js`, `js/gear.js`, `js/geo.js` | Modeller ve yontma |
| `js/ui.js`, `js/gorev.js`, `js/panel.js`, `js/notlar.js` | Göstergeler, görev paneli, pencereler, güncelleme notları |
| `js/audio.js`, `ses/` | Ses düzeni ve kayıt bankaları |
| `araclar/ses/` | Kayıtların kesim tarifi, banka ve müzik üretimi (Python, ffmpeg) |
| `js/store.js` | Yontulmuş modellerin cihazda saklanması |
| `js/app.js`, `sw.js`, `manifest.webmanifest` | Kurulum, çevrimdışı açılış, kayıt taşıma |

## Üçüncü taraf

- three.js (MIT), `vendor/`
- Grenze ve Fira Sans Condensed (SIL Open Font License 1.1), `fonts/`
- Arayüz simgeleri: [game-icons.net](https://game-icons.net), Lorc, Delapouite ve katkı verenler, CC BY 3.0 (`js/icons.js`, `araclar/simge.py` ile üretilir)

### Ses kaynakları

Oyundaki bütün sesler gerçek kayıtlardan kesilip katmanlandı (`araclar/ses/tarif.txt` hangi sesin hangi kayıttan geldiğini gösterir); müzik, orkestra çalgılarının tek nota kayıtlarından kuruldu.

- "Oculus Audio Pack 01", Oculus VR, LLC (https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/), CC BY 4.0. Kayıtlar kesildi, katmanlandı, perdesi ve düzeyi değiştirildi.
- [antummt/mod-sounds](https://github.com/AntumMT/mod-sounds) derlemesinden CC BY kayıtlar: wolf_snarl (newagesoup), melee_hit (CGEffex), wind (Jonathan Shaw, InspectorJ), tiger_roar ve tiger_snarl_01 (videog), pig_snort (yottasounds), CC BY 3.0; leopard sesleri (Ian Fairley), raccoon_chatter (jnargus), CC BY. Aynı derlemeden CC0 kayıtlar da kullanıldı. Hepsi düzenlendi. Suda yürüme adımları: AGFX (CC BY 3.0). At soluğu ve kişneme: foxen10, madklown (CC0).
- [robj1925/free-sfx-library](https://github.com/robj1925/free-sfx-library): rubberduck, Kenney, Micro Pack, MissLavs, karoryfer ve Versilian kayıtları, CC0.
- Silahlar: "Swords & Blades" ve "Archery" ses paketleri, Leonardo Calvo (thesoundrack, https://thesoundrack.itch.io), CC BY 4.0; "Fleshy Fight Sounds", will_leamon (https://opengameart.org/content/fleshy-fight-sounds), OGA-BY 3.0; "Medieval sound effects: Weapon Textures" ve "Weapon Impacts", StillNorthMedia, CC0; "Fantasy Weapons and Apparel SFX", Jan Schupke, CC0; "Battle Sound Effects" ve "Swishes", artisticdude, CC0; "Swish: bamboo stick weapon swooshes", qubodup, CC0. Kayıtlar kesildi, katmanlandı ve düzeyleri ayarlandı.
- Büyüler: "8 Magic Attacks" ve "8 Heals and Buffs", leohpaz, CC BY 4.0; "Ice & Electricity Magic", "Fire & Evil Spell" ve patlama kayıtları, Iwan "qubodup" Gabovitch, CC BY 3.0; "Spell 4 (fire)", bart, CC BY 3.0; "Ice spells" (bart), "Magic Spell SFX" (JaggedStone), "Freeze Spell" ve "RPG Sound Pack" (artisticdude), CC0.
- [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE), Versilian Studios, CC0: yaylılar, arp, flüt, korno, glockenspiel, timpani, savaş davulları.
- Koro: "Fluid R3 GM" ses yazıtipi, Frank Wen, CC BY 3.0 ([midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) kayıtlarından). Kayıtlar kesildi, katmanlandı ve orkestra parçasına oturtuldu.

## Modeller

Seçilebilen savaşçılar ve Zephyr hazır, ücretsiz modellerden türetildi. Kaynakları ve lisansları [LISANS-MODELLER.md](LISANS-MODELLER.md) dosyasında; Zephyr dosyaları CC BY-SA 3.0 ile paylaşılır. Üretim araçları `araclar/karakter/` ve `araclar/at/` klasörlerinde, dosyaları `js/beden.js` ve `js/zephyr.js` yükler.

Yüzey dokuları (çimen, toprak, kaya, kar, kum, kül, yaprak, taş döşeme, ahşap, kabuk, sıva, taş duvar, kiremit, saz, kumaş) [Poly Haven](https://polyhaven.com) fotoğraflarıdır, CC0. `araclar/doku/paketle.py` ile `doku/` klasörüne paketlenir, `js/doku.js` yükler.

Köylüler, düşmanlar ve hayvanlar `araclar/yontu/` içindeki betiklerle üretildi. İnsan gövdeleri ve deri dokuları MakeHuman temel verilerine (CC0) dayanır. Çıktılar `araclar/paket/paket.mjs` ile sıkıştırılıp `insan/` klasörüne konur: her `.m` dosyası bir modelin köşe verisini ve ekran kartının doğrudan okuduğu biçimdeki kaplamasını taşır (araç [KTX-Software](https://github.com/KhronosGroup/KTX-Software) ve [meshoptimizer](https://github.com/zeux/meshoptimizer) kullanır).
