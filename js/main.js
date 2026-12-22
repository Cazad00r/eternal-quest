import * as Game from './game.js';
import * as UI from './ui.js';
import { initAudio } from './audio.js';
import * as App from './app.js';
import { loadModels, keepModels } from './store.js';
const { G } = Game, $ = (i) => document.getElementById(i);

function begin(s) { UI.goFull(false); initAudio(); document.body.classList.replace('title', 'play'); App.started(); Game.start(s); }
async function boot() {
  const tick = (k) => { $('load').style.setProperty('--p', k); return new Promise((r) => { const c = new MessageChannel(); requestAnimationFrame(() => { c.port1.onmessage = r; c.port2.postMessage(0); }); setTimeout(r, 120); }); };
  App.initOffline(); App.watchLost(); await loadModels();
  try { await Game.init(tick); } catch (e) { console.error(e); $('load').textContent = 'Bu cihazda 3B grafik (WebGL) açılamadı. Başka bir tarayıcıyla dene.'; return; }
  keepModels(); UI.initUI(); App.initApp();
  const s = Game.loadSave(); $('load').hidden = true; $('cont').hidden = !s; $('new').hidden = false;
  if (s) { $('cont').textContent = `Devam et, seviye ${s.lvl}`; $('cont').onclick = () => begin(s); $('new').classList.add('second'); }
  $('new').onclick = () => { if (s && !$('new').dataset.ok) { $('new').dataset.ok = 1; $('new').textContent = 'Kayıt silinsin mi? Tekrar dokun'; return; } begin(null); };
  window.claude?.hot?.snapshot?.(() => { Game.save(); return { save: G.mode === 'title' ? s : G.S }; });
  // Kare düzeni: ekranın yenileme aralığını ölçer, her karede eşit sayıda yenileme atlar.
  // 60, 75 ve 90 Hz tam hızda, 120 ve 144 Hz yarı hızda çalışır; kare araları eşit kaldığı için yürüyüş titremez.
  let last = 0, lastR = 0, ref = 16.67, cnt = 0, sm = 16.67; const gaps = [];
  const loop = (n) => {
    requestAnimationFrame(loop); if (G.manual || G.lost) return;
    const gap = n - lastR; lastR = n; if (gap > 3 && gap < 60) { gaps.push(gap); if (gaps.length >= 40) { ref = gaps.sort((a, b) => a - b)[12]; gaps.length = 0; } }
    const skip = Math.max(1, Math.round((Game.settings.fps30 ? 33.3 : 11) / ref - (Game.settings.fps30 ? 0 : 0.05) + (Game.settings.fps30 ? 0 : 0.4))); cnt += Math.max(1, Math.round(gap / ref)); if (cnt < skip) return; cnt = 0;
    const ms = n - last; last = n; if (G.hidden || ms <= 0) return; Game.quality(ms); UI.fps(ms);
    // Ölçüm gürültüsünü ayıkla: süreyi yenileme aralığının katına oturt, küçük sapmaları yumuşat
    const q = Math.max(1, Math.round(ms / ref)) * ref, t = Math.abs(ms - q) < ref * 0.35 ? q : ms; sm += (t - sm) * (Math.abs(t - sm) > 12 ? 1 : 0.35); const dt = Math.min(0.05, sm / 1000);
    if (!G.paused && G.mode !== 'dead') Game.step(dt); Game.render(dt); UI.frame(dt);
  };
  requestAnimationFrame(loop); addEventListener('pagehide', Game.save);
}
window.EQ = { G, Game, UI };
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot();
