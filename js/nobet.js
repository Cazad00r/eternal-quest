// Görüntü nöbetçisi: oyuna girince dünyanın gerçekten çizildiğine bakar. Ekran boşsa kendisi daha sade çizim yollarını
// sırayla dener, işe yarayanı saklar. Hiçbiri yetmezse kaydı alıp oyunu hafif kipte yeniden açar.
import { G, settings, save, resize, sade } from './game.js';
import * as UI from './ui.js';

const oku = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, yaz = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const EN = 24, BOY = 12, ARA = 450, ADIM = ['', 'süzgeçsiz çizim', 'gölgesiz çizim', 'toplu çizim kapalı'];
let tx = null, seviye = 0, bas = 0, sira = 0, kotu = 0, iyi = 0, cizilen = 0, hata = '', acik = false, tm = 0;

// Neyin aksadığı telefonda kalır; Ayarlar, Görüntü sayfasında okunur
export function ariza(ne) {
  const e = G.gl?.()[0]?.getContext?.(); let kart = ''; try { const x = e.getExtension('WEBGL_debug_renderer_info'); kart = e.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : e.RENDERER); } catch {}
  let r = ''; try { r = G.res(); } catch {}
  yaz('eq-ariza', [new Date().toLocaleString('tr'), ne, `${G.motorAdi?.() || ''} ${r}`, `${innerWidth}×${innerHeight} @${devicePixelRatio}`, kart, hata].filter(Boolean).join(', ').slice(0, 420));
}
export const sonAriza = () => oku('eq-ariza'), hafif = () => !!(window.__ac?.hafif || oku('eq-hafif') || oku('eq-sade'));
export function kareHatasi(e) { hata = String(e?.message || e).slice(0, 160); }
// Ayarlardan olağan çizime dönüş
export function olagan() { for (const k of ['eq-ariza', 'eq-hafif', 'eq-sade']) yaz(k, null); }

// Oyuna her girişte ve ekran kartı geri geldiğinde çağrılır
export function basla() {
  bas = performance.now(); sira = kotu = iyi = cizilen = 0; acik = true; hata = ''; if (!seviye && +oku('eq-sade')) sade(seviye = Math.min(3, +oku('eq-sade')));
  clearInterval(tm); tm = setInterval(yokla, 1000);
}
const dur = () => { acik = false; clearInterval(tm); };
// Hiç kare çizilmiyorsa buradan anlaşılır. Ölçüm araçları döngüyü elle yürütür (G.manual); orada nöbet tutulmaz, yoksa gölge kapanır ve ölçüm yanılır
function yokla() {
  if (G.manual || G.hidden || document.hidden || G.lost || G.paused || G.mode !== 'play') { bas = performance.now(); return; }
  if (!cizilen && performance.now() - bas > (hata ? 2000 : 5000)) { bas = performance.now(); ilerle('kare çizilmiyor'); }
}
// WebGPU'da görüntü okunmaz, yalnız kare çizilip çizilmediği izlenir.
// Kare çizildikten hemen sonra, aynı işin içinde çağrılır: tuval küçültülüp okunur
export function bak() {
  if (!acik || G.manual || G.mode !== 'play') return; cizilen++; const t = performance.now(); if (cizilen < 3 || t < sira) return; sira = t + ARA;
  const d = G.gpu ? '' : bos(); if (d && !dolu()) { if (++kotu >= 2) { kotu = iyi = 0; ilerle(d); } return; }
  kotu = 0; if (++iyi < 5) return; dur(); if (seviye && +oku('eq-sade') !== seviye) { yaz('eq-sade', seviye); ariza(`onarıldı: ${ADIM[seviye]}`); UI.toast('Görüntü sorunu bulundu ve giderildi', 5000); }
}
export let oran = 0; // son bakışta siyah kalan pay
// Boş ekran ya simsiyahtır (birkaç kıvılcım dışında) ya da baştan sona tek renktir; gerçek bir sahne, gece bile, böyle görünmez
export function bos() {
  const [R, , cam] = G.gl(); if (!cam.matrixWorld.elements.every(Number.isFinite)) return 'kamera yeri bozuk';
  try {
    tx ??= Object.assign(document.createElement('canvas'), { width: EN, height: BOY }).getContext('2d', { willReadFrequently: true }); tx.clearRect(0, 0, EN, BOY); tx.drawImage(R.domElement, 0, 0, EN, BOY);
    const p = tx.getImageData(0, 0, EN, BOY).data, n = [255, 255, 255], x = [0, 0, 0]; let kara = 0; for (let i = 0; i < p.length; i += 4) { if (Math.max(p[i], p[i + 1], p[i + 2]) < 5) kara++; for (let k = 0; k < 3; k++) { n[k] = Math.min(n[k], p[i + k]); x[k] = Math.max(x[k], p[i + k]); } }
    oran = kara / (EN * BOY); if (oran > 0.9) return 'ekran siyah'; return Math.max(x[0] - n[0], x[1] - n[1], x[2] - n[2]) < 3 ? 'ekran tek renk' : '';
  } catch { return ''; }
}
// Tarayıcının tuvali küçültmesi yanıltabilir: şüphede ekran kartından doğrudan da okunur
function dolu() {
  try {
    const g = G.gl()[0].getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, q = new Uint8Array(4), P = []; g.bindFramebuffer(g.FRAMEBUFFER, null);
    for (let i = 0; i < 40; i++) { g.readPixels(((i % 8) + 0.5) / 8 * w | 0, ((i / 8 | 0) + 0.5) / 5 * h | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, q); P.push(Math.max(q[0], q[1], q[2])); }
    G.gl()[0].resetState(); return P.filter((v) => v < 5).length < 32 && Math.max(...P) - Math.min(...P) > 3;
  } catch { return false; }
}
function ilerle(ne) {
  ariza(ne); if (G.gpu) { try { save(); } catch {} window.__ac?.gpuHata?.('oyun', ne, 'WebGPU ile görüntü gelmedi.'); yaz('eq-gpu-mola', 1); dur(); location.reload(); return; }
  if (seviye < 3) { sade(++seviye); resize(); return; } dur(); yeniden(ne);
}
// Son çare: oyun kaydedilir ve hafif kipte bir kez yeniden açılır. Yine olmazsa oyuncuya söylenir
export function yeniden(ne) {
  ariza(ne); try { save(); } catch {} yaz('eq-sade', null); yaz('eq-motor', 'Görüntü gelmediği için oyun daha sade çizimle yeniden açıldı. Olağan çizim Ayarlar, Görüntü sayfasından açılır.'); let once = 0; try { once = +sessionStorage.getItem('eq-hafifle') || 0; sessionStorage.setItem('eq-hafifle', Date.now()); } catch {}
  if (Date.now() - once > 6e5) { yaz('eq-hafif', 1); location.reload(); return true; }
  const l = document.getElementById('lost'); l.querySelector('h2').textContent = 'Görüntü gelmiyor'; l.querySelector('p').textContent = `İlerlemen kaydedildi. ${oku('eq-ariza') || ne}`; l.hidden = false; return false;
}
