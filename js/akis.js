// Akış denetimi: kare süresini ölçer, oyun yavaşlarsa ya da telefon ısınıp kısılırsa yükü basamak basamak azaltır, telefon toparlanınca geri verir.
// Önce gözün en az fark edeceği şeyler kısılır. Kısmak işe yaramıyorsa sorun kartta değildir (iPhone düşük güç kipi, işlemci), görüntü geri açılır.
export const Y = { kat: 0, oran: 1, golge: 1, isik: 3, lod: 1, fx: 1, cpu: 0, yari: 0, rit: 33.4 };
// yari: en alt basamak da yetmiyorsa kare hızı eşit aralıklı bir ritme (rit ms) sabitlenir: 120 hertz ekranda 40, ötekilerde 30; telefon soğuyunca altmışa döner
// oran: dünyanın çözünürlüğü, golge: kaç karede bir, isik: en çok ışık düzeyi, lod: yaratık ayrıntı uzaklığı, fx: parçacık payı
const KAT = [[1, 1, 3, 1, 1], [0.9, 1, 3, 1, 1], [0.9, 2, 3, 0.8, 1], [0.8, 2, 1, 0.8, 0.8], [0.7, 2, 1, 0.6, 0.6], [0.62, 3, 0, 0.5, 0.5]], SON = KAT.length - 1;
const oku = () => { try { return JSON.parse(localStorage.getItem('eq-akis')) || null; } catch { return null; } }, yaz = () => { try { localStorage.setItem('eq-akis', JSON.stringify({ k: Y.kat, t: Date.now() })); } catch {} };
let uygula = () => {}, t = 0, n = 0, c = 0, yavas = 0, kotu = 0, iyi = 0, once = 0, ilk = 0, a0 = 0, bekle = 40, dene = 0, hizli = 0, kilit = 0, kilitS = 300, kilitA = 0, saat = 0;

function sec(k, sakla = true) { Y.kat = Math.max(0, Math.min(SON, k)); [Y.oran, Y.golge, Y.isik, Y.lod, Y.fx] = KAT[Y.kat]; if (Y.cpu) { Y.lod *= 0.6; Y.fx *= 0.7; } if (sakla) yaz(); uygula(); }
// Son iki günde kısılmışsa oradan bir basamak yukarıda başlar: her girişte baştan yavaşlayıp düzelmesin
export function kur(f) { uygula = f; const o = oku(); if (o?.k > 1 && Date.now() - o.t < 1728e5) sec(o.k - 1, false); }
export function sifirla() { t = n = c = yavas = kotu = iyi = once = dene = hizli = kilit = kilitA = 0; bekle = 40; kilitS = 300; Y.cpu = Y.yari = 0; if (Y.kat || Y.oran !== 1) sec(0); }
export const ara = () => { t = n = c = yavas = 0; };

// ms: kare arası, is: oyunun bu karede işlemcide harcadığı süre, hedef: olması gereken kare arası
export function ekle(ms, is, hedef) {
  if (ms > 1000) return ara(); ms = Math.min(ms, 250); t += ms; c += is; n++; if (ms > hedef * 1.45) yavas++; if (t < 1500 || n < 8) return;
  const a = t / n, p = c / n, y = yavas / n; saat += t / 1000; ara(); if (saat < kilit) return;
  // Kısmanın işe yaramadığı görülen hız (düşük güç kipi 30 kare verir) sürdükçe yeniden denenmez; hız değişince bakılır
  if (kilitA && Math.abs(a - kilitA) < kilitA * 0.12) return; kilitA = 0;
  if (a > hedef * 1.16 || y > 0.14) { kotu++; iyi = 0; } else { if (y < 0.05) iyi++; kotu = 0; }
  if (kotu < 2) {
    // Geri verilen basamak iki buçuk dakika tutarsa sonraki deneme yakınlaşır. Isınan telefon yeni basamağı bir süre taşıyıp sonra yine zorlanır: erken "oldu" demek görüntüyü ileri geri oynatıyordu
    if (dene && saat > dene) { dene = 0; if (!hizli) bekle = Math.max(40, bekle / 2); }
    // Oyun hesabı ölçülebildiği için ona yer açılmadan ayrıntı geri verilmez; çözünürlük ölçülemediği için basamak basamak denenir
    if (Y.yari && iyi * 1.5 > Math.max(120, bekle)) { iyi = once = 0; dene = saat + 150; Y.yari = 0; return; }
    if (!Y.yari && (Y.kat || Y.cpu) && iyi * 1.5 > (hizli ? 12 : bekle)) { const c0 = Y.cpu && p < hedef * 0.4; if (c0 || Y.kat) { iyi = 0; once = 0; dene = saat + (hizli ? 12 : 150); if (c0) Y.cpu = 0; sec(Y.kat - (c0 ? 0 : 1)); } } if (!kotu) once = 0; if (!Y.kat) hizli = 0; return;
  }
  const geri = dene; kotu = 0; iyi = 0; if (dene) { dene = 0; bekle = hizli ? 60 : Math.min(900, bekle * 2); hizli = 0; }
  // Süreyi oyun hesabı dolduruyorsa çözünürlük değil, hesap azaltılır
  if (p > hedef * 0.62 && !Y.cpu) { Y.cpu = 1; once = 0; return sec(Y.kat); }
  // Ekran yalnız belirli aralıklarla tazelendiği için küçük kazanç görünmeyebilir. İlk basamak işe yaramazsa sonlara atlanır; orada da yaramazsa sorun kartta değildir.
  // Orada düzelirse görüntü yukarıdaki geri verme yoluyla tutan en yüksek basamağa çıkar
  if (!once) { ilk = Y.kat; a0 = a; } else if (a > once * 0.93 && !(Y.kat >= SON - 1 && a < a0 * 0.88)) { if (Y.kat >= SON - 1) { kilit = saat + kilitS; kilitS = Math.min(1800, kilitS * 2); once = 0; kilitA = a; return sec(ilk); } hizli = 1; return sec(SON - 1); }
  if (Y.kat >= SON) { if (!Y.yari && a > 20 && hedef < 20) Y.yari = 1; else kilit = saat + 60; return; } once = geri ? 0 : a; sec(Y.kat + 1);
}
export const durum = () => (Y.kat ? `Şu an görüntü akıcılık için ${Y.kat}. basamağa kısıldı${Y.yari ? `, kare hızı ${Math.round(1000 / Y.rit)}` : ''}, telefon rahatlayınca geri açılır.` : 'Şu an görüntü tam ayarında.');
