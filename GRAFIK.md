# 2.9 grafik güncellemesi: karakter, silah, yetenek ve dövüş

Önce ve sonra görüntüleri `taslak/` içindedir; önce 2.8, sonra bu dal. Dünya, hava ve zemin görüntüleri `grafik-dunya` dalının işidir.

| Görüntü | İçerik |
| --- | --- |
| `taslak/zirhlar.webp` | Beş takım, önden ve arkadan |
| `taslak/silahlar.webp` | Altı silah |
| `taslak/savasci.webp` | Dönüş, kalkan darbesi, nihai, kombo bitirici, patron dövüşü |
| `taslak/buyucu-okcu.webp` | Buz halkası, alev nefesi, yıldırım, ok yağmuru, okçu nihai |

## Ne değişti

- **Takım siluetleri (`js/sus.js`):** her takımın kendi omuzluğu, efsanevilerde sırt süsü, miğferlerde sorguç ve boynuz. Silahla aynı ağa yazılır.
- **Yüzey (`js/kumas.js`):** yeni yansıma göğü, metale kakma dal işlemesi, kumaşta dokuma, pelerinde dört ayrı arma ve süs renginde astar. Koyu takımların tabanı açıldı, kenar ışığı eklendi. Ten ve saç canlandırıldı.
- **Silahlar:** geniş ve cilalı ağız, bilenmiş kenar, nadirlik renginde rün, kristal ağızlarda iç derinlik, +7 ve üstünde ağızda akan ışık.
- **Yetenekler (`js/fx.js`, `js/serit.js`):** doygun gövde ve ince parlak çekirdek; yanık, buz, yıldırım ve çatlak izi; içe toplanan hazırlık halkası; ışın patlaması ve kısa şok dalgası.
- **Okunurluk:** can sayısı yalnız hedefte ve güçlü yaratıkta; canı tam olanda çubuk yok; bir vuruşta en çok beş sayı, kalanı toplamda.
- **Işık ve hava (`js/atmosfer.js`, `js/yasam.js`):** saatlere göre renk, yer sisi, yaprak, ateş böceği, duman ve kuşlar.

## Kare başına yük

`araclar/olcum/butce.mjs`, düzey 2, aynı bilgisayar (2.8 → bu dal). Bütün satırlar bütçe içindedir.

| Sahne | Çizim çağrısı | Üçgen | Ağ belleği (MB) |
| --- | --- | --- | --- |
| Köy | 66 → 67 | 201.312 → 205.148 | 10,3 → 10,5 |
| Gece | 77 → 77 | 242.914 → 241.343 | 10,3 → 10,5 |
| 60 yaratık | 84 → 85 | 625.612 → 629.484 | 10,3 → 10,5 |
| Asılı Adalar | 48 → 48 | 219.360 → 222.896 | 9,8 → 10 |
| Cam Kıyı | 50 → 51 | 91.381 → 95.253 | 9,8 → 10 |

| Parça | Çizim çağrısı | Kaplama belleği | Ek ekran geçişi |
| --- | --- | --- | --- |
| Takım süsleri | 0 | 0 | 0 |
| İşleme, arma ve dokuma (`doku/isleme.webp`, 512×512) | 0 | yaklaşık 1,33 MB (hesapla) | 0 |
| Yansıma göğü (`doku/cevre.png`, 256×128) | 0 | yaklaşık 0,13 MB artış (hesapla) | 0 |
| Yaşayan hava | 1 | 0 | 0 |
| Yetenek ve iz gölgelendiricileri | yeni halkalar kadar, yalnız yetenek anında | 0 | 0 |
| Renk, sis, şok dalgası | 0 | 0 | 0 (var olan son geçişte) |

Bütçe aracının "doku MB" satırı bu iki kaplamayı saymaz, bu yüzden bellekleri boyutlarından hesaplandı. Güneş huzmesi artık düzey 2'de de beş örnekle çalışır.

## Deneme

- `esdeger.mjs`, 2.8'e karşı: kalabalık, kamp ve köy birebir aynı. Yeni süslerin rastlantısı oyunun sırasına karışmaz.
- WebGPU: nihai ve alev sahneleri yazılımsal kartta hatasız çalıştı; görüntüsü karşılaştırılmadı.
- Gerçek telefonda denenmedi.
