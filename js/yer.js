// Hangi harita yüklü: 0 Asterra, 1 Vaelmoor. İki harita aynı anda bellekte durmaz; geçişte kayıt yazılır, sayfa öteki haritayla yeniden kurulur.
const oku = (d, k) => { try { return window[d].getItem(k); } catch { return null; } };
export const V = oku('localStorage', 'eq-yer') === '1' ? 1 : 0;
export const AD = ['Asterra', 'Vaelmoor'];
// Yolculuk sürerken yazılan not: { s: kayıt yeri, y: varılan harita, n: deneme sayısı }
export const GEC = (() => { try { return JSON.parse(oku('sessionStorage', 'eq-gec') || 'null'); } catch { return null; } })();
try { sessionStorage.removeItem('eq-gec'); } catch { /* depo kapalı */ }
export function gec(s, y, n = 1, ek = {}) {
  try { localStorage.setItem('eq-yer', y ? '1' : '0'); sessionStorage.setItem('eq-gec', JSON.stringify({ s, y, n, ...ek })); } catch { return false; }
  location.reload(); return true;
}
// Depo yazılabiliyor mu? Yazılamıyorsa harita değişmez, gemi kalkmaz
export function gecer() { try { localStorage.setItem('eq-dene', '1'); sessionStorage.setItem('eq-dene', '1'); const v = localStorage.getItem('eq-dene') === '1' && sessionStorage.getItem('eq-dene') === '1'; localStorage.removeItem('eq-dene'); sessionStorage.removeItem('eq-dene'); return v; } catch { return false; } }
