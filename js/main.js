import * as Game from './game.js';
import * as UI from './ui.js';
import { initAudio } from './audio.js';
import * as App from './app.js';
import * as DZ from './duzen.js';
import * as GR from './giris.js';
import { pace } from './guc.js';
import { Y } from './akis.js';
import { loadModels, keepModels } from './store.js';
import { V, GEC, gec, gecer } from './yer.js';
import * as NB from './nobet.js';
import * as OD from './oda.js';
import * as HS from './hesap.js';
import * as DY from './duyuru.js';
const { G } = Game, $ = (i) => document.getElementById(i);

// Menüden oyuna geçiş karartmanın altında olur
function begin(s) {
  // Kayıt öteki haritadaysa sayfa o haritayla yeniden kurulur
  if (s && (s.yer || 0) !== V && (GEC?.n || 0) < 2) { Game.writeSlot(Game.slotNow(), s); if (gecer() && gec(Game.slotNow(), s.yer || 0, (GEC?.n || 0) + 1)) return; } if (s && (s.yer || 0) !== V) s.pos = null;
  UI.goFull(false); initAudio(); const go = () => { $('muhur').hidden = true; document.body.classList.replace('title', 'play'); App.started(); Game.motorNotu(); Game.start(s); Game.save(); DZ.apply(); OD.basladi(); }; if (G.manual) return Game.lookReady(s?.look) ? go() : Game.needLook(s.look).then(go, go);
  // Karartma ne olursa olsun kalkar: girişteki bir hata, inmeyen bir model ya da kopan ekran kartı oyuncuyu siyah ekranda bırakmaz
  const k = $('kara'), bekle = (ms) => new Promise((r) => setTimeout(r, ms)), ac = () => k.classList.remove('on'); k.classList.add('on');
  setTimeout(async () => {
    try { if (!Game.lookReady(s?.look)) await Promise.race([Game.needLook(s.look).catch(() => {}), bekle(8000)]); go(); }
    catch (e) { console.error(e); NB.kareHatasi(e); NB.ariza('giriş yarıda kaldı'); try { try { go(); } catch { if (G.S) G.S.pos = null; go(); } } catch (e) { console.error(e); ac(); NB.yeniden('giriş yarıda kaldı'); return; } }
    await Game.simgeBitir(1500); Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), bekle(1000)]).then(() => { ac(); NB.basla(); Game.simgeler(); });
  }, 620);
}
// Karartmayı kullanan başka işler de var (uyku, ışınlanma, gemi). Hiçbiri ekranı uzun süre kapalı tutamaz
{ const k = $('kara'); let t = 0; new MutationObserver(() => { const on = k.classList.contains('on'); if (!on) { clearTimeout(t); t = 0; } else t ||= setTimeout(() => { t = 0; NB.ariza('karartma uzun sürdü'); k.classList.remove('on'); }, 12000); }).observe(k, { attributes: true, attributeFilter: ['class'] }); }
let hata = 0; const sorun = (e) => { NB.kareHatasi(e); if (hata++ < 20) console.error(e); };
const AC = window.__ac || {}; AC.kod = 1; AC.son = Date.now(); // açılış bekçisi (index.html)
async function boot() {
  const tick = (k) => { GR.progress(k); AC.son = Date.now(); AC.iz?.('%' + Math.round(k * 100)); return new Promise((r) => { const c = new MessageChannel(); requestAnimationFrame(() => { c.port1.onmessage = r; c.port2.postMessage(0); }); setTimeout(r, 120); }); };
  App.watchLost(); await loadModels();
  try { await Game.init(tick); if (G.lost && G.gpu) return; } catch (e) { console.error(e); if (AC.klasik?.(String(e?.message || e))) return; GR.fail('Açılış yarıda kaldı.'); AC.hata = String(e?.message || e); AC.goster?.(); return; }
  keepModels(); App.initOffline(); UI.initUI(); App.initApp(); OD.init(); GR.open(begin); HS.init(GR.tazele); DY.init(); AC.tamam?.(); Game.simgeler(); setTimeout(Game.arkada, 5000);
  window.claude?.hot?.snapshot?.(() => { Game.save(); return { save: G.mode === 'title' ? Game.loadSave() : G.S }; });
  // Kare düzeni: ekranın yenileme aralığını ölçer, her karede eşit sayıda yenileme atlar.
  // 60, 75 ve 90 Hz tam hızda, 120 ve 144 Hz yarı hızda çalışır; kare araları eşit kaldığı için yürüyüş titremez.
  let last = 0, lastR = 0, is = 0, ref = 16.67, cnt = 0, sm = 16.67; const gaps = [];
  const loop = (n) => {
    requestAnimationFrame(loop); if (G.manual || G.lost) return;
    const gap = n - lastR; lastR = n; if (gap > 3 && gap < 60) { gaps.push(gap); if (gaps.length >= 40) { ref = gaps.sort((a, b) => a - b)[12]; gaps.length = 0; } }
    const otuz = Game.settings.fps30 || Y.yari, skip = Math.max(1, Math.round(otuz ? (!Game.settings.fps30 && ref < 9.5 ? 25 : 33.3) / ref : 11 / ref + 0.35)); if (Y.yari) Y.rit = skip * ref; cnt += Math.max(1, Math.round(gap / ref)); if (cnt < skip) return; const hiz = pace(); if (!hiz) { last = n; cnt = 0; return; } if (hiz > 1 && !otuz && cnt < skip * hiz) return; if (G.gpu?.mesgul()) return; cnt = 0;
    const ms = n - last; last = n; if (G.hidden || ms <= 0) return; Game.quality(ms, is); UI.fps(ms);
    // Ölçüm gürültüsünü ayıkla: süreyi yenileme aralığının katına oturt, küçük sapmaları yumuşat
    const q = Math.max(1, Math.round(ms / ref)) * ref, t = Math.abs(ms - q) < ref * 0.35 ? q : ms; sm += (t - sm) * (Math.abs(t - sm) > 12 ? 1 : 0.35); const dt = Math.min(0.05, sm / 1000);
    // Tek karedeki bir hata oyunu dondurmasın: kare yine çizilir, kayıt korunur
    const t0 = performance.now(); let t1 = 0; try { if (!G.paused && G.mode !== 'dead') Game.step(dt); } catch (e) { sorun(e); } try { OD.kare(dt); DY.kare(dt); } catch (e) { sorun(e); } t1 = performance.now(); try { Game.render(dt); NB.bak(); UI.frame(dt); } catch (e) { sorun(e); } is = performance.now() - t0; G.olc?.(ms, t1 - t0, is - t1 + t0);
  };
  requestAnimationFrame(loop); addEventListener('pagehide', Game.save);
}
window.EQ = { G, Game, UI, HS, OD, DY };
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot();
