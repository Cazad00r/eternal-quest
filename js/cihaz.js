// Telefonu tanıma: ekran kartının adı, işlemci çekirdeği, bellek ve ekrandan cihazın gücü bulunur.
// Güç 0 (çok zayıf) ile 3 (en güçlü) arasındadır; "Otomatik" grafik ayarı ve bellek sınırları buna bakar.
// Tanıma yalnız başlangıç noktasıdır: oynarken kare süresini ölçen akis.js son sözü söyler. Bilgi telefondan dışarı çıkmaz
export const C = { guc: 2, kart: '', cekirdek: 0, bellek: 0, ios: 0, ad: '' };
export const GUC = ['giriş düzeyi', 'orta güçte', 'güçlü', 'çok güçlü'];

const sayi = (m) => (m ? +m[1] : 0);
// Kart adından güç. Bilinmeyen ad -1 döner
export function kartGuc(ad) {
  let m; if (/swiftshader|llvmpipe|software|basic render/i.test(ad)) return 0;
  if ((m = ad.match(/Adreno[^\d]*(\d{3})/i))) { const n = +m[1], t = n % 100; if (n >= 800) return t >= 20 ? 3 : 2; if (n >= 700) return t >= 30 ? 3 : t >= 10 ? 2 : 1; if (n >= 600) return t >= 40 ? 2 : t >= 15 ? 1 : 0; return n >= 530 ? 1 : 0; }
  if (/Immortalis/i.test(ad)) return 3; if (/Mali-T/i.test(ad)) return 0;
  if ((m = ad.match(/Mali-G(\d+)/i))) { const n = +m[1]; if (n >= 700) return 3; if (n >= 600) return n >= 615 ? 2 : 1; return n >= 76 ? 2 : n >= 57 && n !== 52 ? 1 : 0; }
  if ((m = ad.match(/Xclipse\s*(\d+)/i))) return +m[1] >= 940 ? 3 : 2; if (/PowerVR/i.test(ad)) return /D[XM]T-(4[89]|5|6)/i.test(ad) ? 2 : /BXM|DXT/i.test(ad) ? 1 : 0;
  if (/Apple M\d|GeForce|RTX|Radeon (RX|Pro)|Arc/i.test(ad)) return 3; if (/Intel|Iris|Radeon|AMD/i.test(ad)) return 2; if ((m = ad.match(/Apple A(\d+)/i))) return +m[1] >= 15 ? 3 : +m[1] >= 12 ? 2 : 1; return -1;
}
// iPhone kartın adını gizler. Yeni sistemler yalnız yeni telefonlara kurulabildiği için sistem sürümü en eski olası telefonu söyler:
// iOS 26 en az iPhone 11, iOS 18 en az iPhone XR ister. Ekran ölçüsü de yeni nesli ayırır
export function iosGuc(surum, en, boy) { const a = Math.min(en, boy), b = Math.max(en, boy); if (a >= 393 && b >= 852 && a !== 414 && a !== 428) return 3; if (surum >= 26 || a === 390 || a === 428) return 2; if (surum >= 18) return b <= 667 ? 1 : 2; return b >= 812 ? 1 : 0; }

export function tani(gl, nav = navigator, ekran = screen) {
  try { const x = gl.getExtension('WEBGL_debug_renderer_info'); C.kart = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '').slice(0, 120); } catch { C.kart = ''; }
  C.cekirdek = nav.hardwareConcurrency || 0; C.bellek = nav.deviceMemory || 0; const ios = /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1); C.ios = ios ? sayi(nav.userAgent.match(/Version\/(\d+)/)) || sayi(nav.userAgent.match(/OS (\d+)/)) || 1 : 0;
  let g = ios ? iosGuc(C.ios, ekran.width, ekran.height) : kartGuc(C.kart); if (g < 0) g = (C.cekirdek || 4) >= 8 ? 2 : 1;
  // Az bellek ve az çekirdek, güçlü görünen kartı da sınırlar
  if (C.bellek && C.bellek <= 2) g = Math.min(g, 0); else if (C.bellek && C.bellek <= 3) g = Math.min(g, 1); if (!ios && C.cekirdek && C.cekirdek <= 4) g = Math.min(g, 1);
  C.guc = g; C.ad = ios ? 'iPhone ekran kartı' : (C.kart.match(/Adreno[^,)]*\d+|Mali-\w+|Immortalis-\w+|Xclipse \d+|PowerVR[^,)]*|Apple M\d+|GeForce[^,(/]*|Radeon[^,(/]*|Intel[^,(/]*|SwiftShader/) || ['Ekran kartı'])[0].replace(/\(TM\)\s*/i, '').trim(); return C;
}
// Otomatik ayarın düzeyleri (grafik.js anahtarları). Güçlü telefonda oyunun kendi görünümü değişmez, artan güç serinlik olarak kalır
const T = 'coz golge isik kap ot efekt detay uzak doku canli'.split(' '), D = ['1001110100', '1111111111', '2222222222', '2222222222'];
export const otoAt = (k) => +D[C.guc][T.indexOf(k)];
