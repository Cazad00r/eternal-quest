// Uygulama kabuğu: ana ekrana kurulum, çevrimdışı açılış, kayıt taşıma, ekranı açık tutma.
import * as Game from './game.js';
const $ = (i) => document.getElementById(i), nav = navigator;
// Claude içinde açılınca kurulum ve çevrimdışı saklama kapalıdır; orayı Claude yönetir
export const inClaude = !!window.claude || window.top !== window.self;
export const alone = () => !!nav.standalone || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
export const ios = /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
let ask = null, fresh = null;

export function initApp() {
  $('more').hidden = false; $('imp').onclick = () => openXfer(true); $('xno').onclick = () => { $('xfer').hidden = true; }; $('relo').onclick = () => location.reload();
  if (inClaude) return;
  if (ios && !alone()) { $('hint').hidden = false; $('hint').textContent = 'Tam ekran için: Paylaş, sonra Ana Ekrana Ekle. Oyuna oradan başla, çünkü ana ekrandaki oyunun kaydı Safari\'dekinden ayrıdır.'; }
  $('inst').onclick = async () => { const a = ask; ask = null; $('inst').hidden = true; await a?.prompt(); };
}
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; if (!inClaude) $('inst').hidden = false; });
addEventListener('appinstalled', () => { $('inst').hidden = true; });

// Çevrimdışı açılış. Yeni sürüm arka planda iner, oyunu bölmez; başlık ekranında ya da sonraki açılışta geçerli olur
export async function initOffline() {
  if (inClaude || !('serviceWorker' in nav) || !isSecureContext) return;
  try {
    const had = !!nav.serviceWorker.controller, r = await nav.serviceWorker.register('sw.js', { updateViaCache: 'none' }); let sent = false;
    const ready = (w) => { fresh = w; if (had && Game.G.mode === 'title' && !sent) { sent = true; w.postMessage('gec'); } };
    if (r.waiting) ready(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') ready(w); }); });
    r.update().catch(() => {});
    nav.serviceWorker.addEventListener('controllerchange', () => { if (had && sent && Game.G.mode === 'title') location.reload(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  } catch (e) { console.warn('Çevrimdışı saklama açılamadı', e); }
}

// Oyun başlayınca: kayıt kalıcı istenir, ekran kararmaz
let lock = null;
async function wake() { try { if (!document.hidden && (!lock || lock.released)) lock = await nav.wakeLock?.request('screen'); } catch {} }
export function started() { setTimeout(() => nav.serviceWorker?.controller?.postMessage('ses'), 15000); nav.storage?.persist?.().catch(() => {}); wake(); document.addEventListener('visibilitychange', wake); }

// Grafik belleği geri gelmezse yeniden açma ekranı
export function watchLost() {
  const c = $('gl'); let t; c.addEventListener('webglcontextlost', () => { t = setTimeout(() => { if (Game.G.lost) $('lost').hidden = false; }, 3000); }); c.addEventListener('webglcontextrestored', () => { clearTimeout(t); $('lost').hidden = true; });
}

// ---------- Kayıt taşıma ----------
const sum = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
export function toCode(s) { const b = new TextEncoder().encode(JSON.stringify(s)); let t = ''; for (const x of b) t += String.fromCharCode(x); t = btoa(t); return `EQ1.${sum(t)}.${t}`; }
export function fromCode(c) {
  const [h, k, t] = c.replace(/\s+/g, '').split('.'); if (h !== 'EQ1' || !t || sum(t) !== k) return null;
  try { const s = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t), (x) => x.charCodeAt(0)))); return Game.validSave(s) ? s : null; } catch { return null; }
}
export function openXfer(load) {
  const T = $('xcode'), go = $('xgo'), msg = $('xmsg'); $('xfer').hidden = false; msg.textContent = ''; T.readOnly = !load; T.value = ''; let sure = false;
  if (!load) {
    Game.save(); T.value = toCode(Game.G.S); $('xtext').textContent = 'Bu kod bütün ilerlemeni taşır. Kopyala, öteki cihazda ya da adreste başlık ekranındaki "Kayıt kodu gir" düğmesine yapıştır.'; go.textContent = 'Kodu kopyala';
    go.onclick = async () => { T.focus(); T.select(); T.setSelectionRange(0, T.value.length); let ok = false; try { await nav.clipboard.writeText(T.value); ok = true; } catch { try { ok = document.execCommand('copy'); } catch {} } msg.textContent = ok ? 'Kod kopyalandı.' : 'Kopyalama izni yok. Seçili kodu elle kopyala.'; }; return;
  }
  $('xtext').textContent = 'Öteki cihazda Ayarlar içindeki "Kaydı taşı" düğmesinden aldığın kodu buraya yapıştır.'; go.textContent = 'Kaydı yükle';
  go.onclick = () => {
    const s = fromCode(T.value); if (!s) { msg.textContent = 'Kod okunamadı. Başından sonuna kadar kopyalandığını kontrol et.'; return; }
    const o = Game.loadSave(); if (o && !sure) { sure = true; msg.textContent = `Bu cihazdaki seviye ${o.lvl} kayıt silinip yerine seviye ${s.lvl} kayıt gelecek.`; go.textContent = 'Eminim, değiştir'; return; }
    if (!Game.putSave(s)) { msg.textContent = 'Bu tarayıcı kayıt saklamaya izin vermiyor.'; return; } location.reload();
  };
}
