// Oyun içi göstergeler, bildirimler ve konuşma penceresi. Pencereler panel.js içindedir.
import * as DG from './denge.js';
import * as BS from './boss.js';
import * as LN from './lanet.js';
import * as YB from './yilbasi.js';
import * as D from './data.js';
import { G, settings, better, equip, save, respawn, endTut, target, autoGo, power, heroPic, npcPic } from './game.js';
import { itemLvl, itemName } from './esya.js';
import * as QS from './quest.js';
import * as GO from './gorev.js';
import * as YT from './yetenek.js';
import * as US from './ustalik.js';
import * as SF from './sinif.js';
import * as IF from './infaz.js';
import * as OA from './otoav.js';
import * as PN from './panel.js';
import * as BN from './binek.js';
import * as DZ from './duzen.js';
import * as KD from './isinla.js';
import * as TU from './tus.js';
import { alone } from './app.js';
import * as HR from './harita.js';
import { play, suspend, initAudio, kalp } from './audio.js';

const $ = (i) => document.getElementById(i);
const { ic, nf } = PN;
export const open = PN.open, close = PN.close, talking = () => !!dlg;

let S, dlg = null;
export function initUI() {
  for (const b of document.querySelectorAll('[data-ic]')) b.insertAdjacentHTML('afterbegin', ic(b.dataset.ic));
  for (const [b, t] of [['bagbtn', 'bag'], ['setbtn', 'set'], ['questbtn', 'quest'], ['map', 'map'], ['who', 'char']]) $(b).onclick = () => open(t);
  $('oto').onclick = () => OA.toggle(); $('isinbtn').onclick = () => KD.basla(); $('grp').onclick = () => G.part?.(); $('ktp').onclick = () => YB.at(); PN.init(); DZ.init(); GO.init(); $('dialog').onclick = (e) => { if (karar() && e.target.id !== 'dnext') return; next(); }; $('dskip').onclick = (e) => { e.stopPropagation(); skip(); }; $('skiptut').onclick = () => endTut();
  $('again').onclick = () => { $('dead').hidden = true; respawn(); }; $('goon').onclick = () => { $('finish').hidden = true; G.paused = false; };
  addEventListener('keydown', (e) => { if (DZ.editing()) return e.key === 'Escape' && DZ.cancel(); if (e.key === 'Escape' && G.mode === 'play') PN.isOpen() ? close() : open('bag'); else if (dlg && !karar() && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); } });
  $('fsbtn').onclick = () => goFull(true);
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, fsSync); fsSync();
  // iOS, arka plandan dönünce sesi ancak parmak kalkarken yeniden açar
  document.addEventListener('touchend', () => G.mode !== 'title' && initAudio(), { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); G.hidden = true; suspend(true); } else { G.hidden = false; suspend(false); } });
}

// ---------- Tam ekran ----------
const root = document.documentElement;
export const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
export const TIP = 'Safari\'de Paylaş, ardından Ana Ekrana Ekle\'ye dokun ve oyunu oradan aç.';
function fsSync() { $('fsbtn').hidden = isFull() || !!alone(); for (const t of [60, 450]) setTimeout(() => dispatchEvent(new Event('resize')), t); }
// Yalnızca dokunuş içinde çağrılmalı. ask: kullanıcı düğmeye bastı, olmazsa yol göster
export function goFull(ask) {
  if (isFull()) { if (ask) (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
  if (alone()) return;
  const no = () => ask && toast(`Bu tarayıcı tam ekrana izin vermedi. ${TIP}`, 6000), f = root.requestFullscreen || root.webkitRequestFullscreen;
  if (!f) return no();
  try { f.call(root, { navigationUI: 'hide' })?.catch?.(no); } catch { no(); }
}

// ---------- Göstergeler ----------
const last = {}; const set = (k, v, f) => { if (last[k] !== v) { last[k] = v; f(v); } };
const pct = (id, v) => set(id, Math.round(v * 250) / 250, (x) => ($(id).style.transform = `scaleX(${x})`));
// Kaybedilen can bir an açık renkte kalır, sonra erir. Can artarken iz hemen yetişir
const iz = (id, v) => { v = Math.round(v * 250) / 250; const o = last[id] ?? 0; if (o === v) return; last[id] = v; const e = $(id); e.style.transition = v < o ? '' : 'none'; e.style.transform = `scaleX(${v})`; };
export function enerji() { try { $('en').parentNode.animate([{ boxShadow: '0 0 0 1px #2b3d4f' }, { boxShadow: '0 0 0 3px #ff6a4a' }, { boxShadow: '0 0 0 1px #2b3d4f' }], { duration: 260, iterations: 2 }); } catch { /* eski tarayıcı */ } }
let mapT = 0, fpN = 0, fpT = 0, fpW = 0;
// Bir saniyelik ortalama ve o saniyedeki en yavaş kare
export function fps(ms) { $('fps').hidden = !settings.fps; if (!settings.fps || ms > 500) return; fpN++; fpT += ms; fpW = Math.max(fpW, ms); if (fpT < 1000) return; $('fps').textContent = `${Math.round(fpN * 1000 / fpT)} FPS, en yavaş ${Math.round(fpW)} ms, ${G.res()}`; fpN = fpT = fpW = 0; }
export function frame(dt) {
  GO.yol(dt);
  S = G.S; const P = G.P; if (G.mode === 'title') { if (krt) kanSisi(1); return; }
  pct('hp', P.hp / P.max); iz('hpiz', P.hp / P.max); pct('en', P.en / 100); { const v = P.kal > 0 ? Math.round(Math.min(1, P.kal / P.max) * 50) / 50 : 0; set('kal', v, (q) => { const e = $('hpk'); e.hidden = !q; e.style.setProperty('--p', q); }); } pct('xp', S.xp / US.gerek()); set('hpt', `${Math.ceil(P.hp)} / ${P.max}`, (v) => ($('hpt').textContent = v)); set('low', P.hp < P.max * 0.3, (v) => $('hud').classList.toggle('low', v)); kanSisi(P.hp / P.max);
  { const y = S.yem?.t > 0 ? Math.ceil(S.yem.t / (S.yem.t > 60 ? 60 : 1)) + (S.yem.t > 60 ? ' dk' : ' sn') : ''; set('yem', y, (v) => { $('yem').hidden = !v; $('yemt').textContent = v; }); }
  { const t = S.hiz || 0, y = t > 0 ? (t > 60 ? Math.ceil(t / 60) + ' dk' : Math.ceil(t) + ' sn') : ''; set('hiz', y, (v) => { $('hiz').hidden = !v; $('hizt').textContent = v; }); const n = (S.hizn || 0) && !BN.riding() ? S.hizn : 0; set('hzn', n, (v) => { $('haste').hidden = !v; $('haste').querySelector('i').textContent = v || ''; }); }
  set('ktp', YB.acik() ? 'k' + YB.adet() : '', (v) => { $('ktp').hidden = !v; $('ktpt').textContent = v.slice(1); $('ktp').classList.toggle('bos', v === 'k0'); });
  { const h = G.gez?.find((q) => q.grp > 0), y = h ? `${h.name} ${Math.ceil(h.grp / 60)} dk` : ''; set('grp', y, (v) => { $('grp').hidden = !v; $('grpt').textContent = v; }); }
  // Düğme simgeleri elindeki silaha ve sınıfına göre değişir
  set('sim', SF.sinif() + P.W.ic, () => { for (const [k, i, n] of [['atk', P.W.ic, 'Saldırı'], ...['bash', 'spin', 'ult'].map((a) => [a, SF.simge(a), SF.yetenek(a).name])]) { const b = document.querySelector(`[data-act=${k}]`); b.querySelector('svg').outerHTML = ic(i); b.setAttribute('aria-label', n); } });
  for (const k of ['bash', 'spin', 'ult', 'potion', 'dodge']) {
    const b = document.querySelector(`[data-act=${k}]`), sk = SF.yetenek(k), lock = sk && S.lvl < sk.lvl;
    set(k + 'l', lock, (v) => b.classList.toggle('locked', v)); if (lock) continue;
    const [bE, bC] = sk ? YT.bedel(k, sk) : []; const m = bC || DG.BEK.iksir, r = k === 'ult' ? 1 - P.ult / 100 : k === 'dodge' ? (P.nef >= 1 ? 0 : 1 - P.nef) : P.cd[k] / m; set(k + 'c', Math.round(r * 60) / 60, (v) => { b.style.setProperty('--cd', v); if (v <= 0 && k !== 'dodge' && G.time > 1) TU.hazir(k); });
    set(k + 'n', k !== 'dodge' && k !== 'ult' && P.cd[k] > 0 ? Math.ceil(P.cd[k]) : k === 'potion' ? 'x' + S.potions : k === 'dodge' && P.nef >= 1 ? 'x' + Math.floor(P.nef) : '', (v) => (b.querySelector('i').textContent = ('' + v).replace('x', '')));
    set(k + 'x', (sk && P.en < bE) || (k === 'potion' && !S.potions), (v) => b.classList.toggle('poor', v)); if (k === 'ult') set('ultr', P.ult >= 100, (v) => b.classList.toggle('ready', v));
  }
  set('atO', BN.own() && !G.run, (v) => ($('mount').hidden = !v)); set('atR', !!P.at && P.at.s !== 'off', (v) => { $('mount').classList.toggle('on', v); $('pad').classList.toggle('ride', v); }); if (P.at) set('atG', Math.round(Math.max(0, P.at.g || 0) / 2.4 * 40) / 40, (v) => $('mount').style.setProperty('--cd', v));
  if (bossE) { pct('bhp', bossE.hp / bossE.max); iz('bhpiz', bossE.hp / bossE.max); pct('bdn', IF.guclu(bossE) ? IF.denge(bossE) : 0); set('bds', bossE.sers && bossE.st === 'stun', (v) => $('boss').classList.toggle('ser', !!v)); { const q = BS.yazi(bossE); set('bmk', q ? q[0] : '', (v) => ($('bmek').textContent = v)); if (q) $('bmek').style.setProperty('--p', q[1].toFixed(2)); } set('bph', bossE.phase, (v) => $('boss').classList.toggle('p2', v === 2)); }
  set('koyb', KD.gorun() || KD.acik(), (v) => ($('isinbtn').hidden = !v));
  if ((mapT -= dt) <= 0) { mapT = 0.12; mini(); }
  if (S.pts > 0 !== last.pts) { last.pts = S.pts > 0; $('who').classList.toggle('dot', last.pts); }
}
function mini() {
  const c = $('mini'), x = c.getContext('2d'), P = G.P, z = 3; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#16302a'; x.fillRect(0, 0, 168, 168); x.translate(84, 84); x.scale(z, z); x.translate(-P.x, -P.z); x.drawImage(HR.mini(), -240, -240, 480, 480);
  const dot = (a, b, r, f, sq) => { x.fillStyle = f; x.strokeStyle = 'rgba(8,14,26,.7)'; x.lineWidth = 0.7; x.beginPath(); if (sq) { x.moveTo(a, b - r); x.lineTo(a + r, b); x.lineTo(a, b + r); x.lineTo(a - r, b); x.closePath(); } else x.arc(a, b, r, 0, 7); x.stroke(); x.fill(); };
  const box = (c) => { x.fillStyle = c.s ? '#ffe08a' : '#c98a4a'; x.strokeStyle = 'rgba(8,14,26,.8)'; x.lineWidth = 0.7; x.beginPath(); x.rect(c.x - 2.2, c.z - 1.6, 4.4, 3.2); x.fill(); x.stroke(); x.fillStyle = '#2a1a0c'; x.fillRect(c.x - 0.5, c.z - 0.6, 1, 1.3); };
  for (const s of D.SHRINES) dot(s[0], s[1], 2.2, '#7fd6ff', 1); for (const n of G.npcs) dot(n.x, n.z, 1.6, '#9fe8b0'); for (const e of G.mobs) if (e.st !== 'dead' && Math.abs(e.x - P.x) < 30 && Math.abs(e.z - P.z) < 30) dot(e.x, e.z, e.c.big ? 3 : 1.5, e.c.big ? '#ffb03a' : '#ff4b36'); for (const c of S.sc.L) if (c.h && c.s < 2) box(c); for (const p of QS.active()) if (p.q.pts && !p.s.ok) p.q.pts.forEach(([a, b], i) => p.s.g.includes(i) || dot(a, b, 1.7, '#9ff0ff', 1));
  for (const [o, c] of [[G.gt, '#ff7a2a'], [G.bk, '#ff4fd8'], [G.dev, '#ff3b30'], [G.yl, '#8dffc0']]) if (o?.s) { const dx = o.x - P.x, dz = o.z - P.z, l = Math.hypot(dx, dz), k = l > 23 ? 23 / l : 1; dot(P.x + dx * k, P.z + dz * k, 2.6 + Math.sin(G.time * 5) * 0.5, c); }
  if (G.mark && !G.run) { const dx = G.mark[0] - P.x, dz = G.mark[1] - P.z, l = Math.hypot(dx, dz), k = l > 24 ? 24 / l : 1; dot(P.x + dx * k, P.z + dz * k, 2.8, '#6fe6ff', 1); }
  const t = target(); if (t) { const dx = t[0] - P.x, dz = t[1] - P.z, l = Math.hypot(dx, dz), k = l > 24 ? 24 / l : 1; dot(P.x + dx * k, P.z + dz * k, 3, '#ffc13a', 1); }
  x.translate(P.x, P.z); x.rotate(-P.dir + Math.PI); x.fillStyle = '#fff'; x.strokeStyle = '#0c1520'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, -3.8); x.lineTo(2.5, 2.8); x.lineTo(0, 1.4); x.lineTo(-2.5, 2.8); x.closePath(); x.stroke(); x.fill();
  gok(x);
}
// Haritanın köşesinde günün saati: güneş ya da ay yay üzerinde ilerler, yağmurda damla görünür
function gok(x) {
  if (!settings.gece || !G.gok) return; const { t, rain } = G.gok, day = t < 0.7, k = day ? t / 0.7 : (t - 0.7) / 0.3, a = Math.PI * (1 - k), X = 84 + Math.cos(a) * 72, Y = 84 - Math.sin(a) * 72; x.setTransform(1, 0, 0, 1, 0, 0);
  x.beginPath(); x.arc(X, Y, 11, 0, 7); x.fillStyle = 'rgba(8,14,26,.82)'; x.fill(); x.fillStyle = day ? (t > 0.6 || t < 0.06 ? '#ff9a4a' : '#ffd35a') : '#dfe8ff'; x.beginPath(); x.arc(X, Y, 6.5, 0, 7); x.fill();
  if (!day) { x.fillStyle = 'rgb(8,14,26)'; x.beginPath(); x.arc(X + 3.4, Y - 2, 5.4, 0, 7); x.fill(); } if (rain > 0.2) { x.strokeStyle = '#9fd0ff'; x.lineWidth = 2; x.beginPath(); for (const q of [-4, 0, 4]) { x.moveTo(X + q + 1, Y + 7); x.lineTo(X + q - 1, Y + 13); } x.stroke(); }
}
let zt; export function zone(z) { const e = $('zone'); e.innerHTML = `<b>${z.name}</b><span>${/\d/.test(z.lvl) ? `Seviye ${z.lvl}` : z.lvl}</span>`; e.classList.add('on'); clearTimeout(zt); zt = setTimeout(() => e.classList.remove('on'), 2600); }
export function oto(on) { const b = $('oto'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
export function auto(on) { set('auto', !!on, (v) => { $('quest').classList.toggle('on', v); quest(); }); if (on && G.auto?.to) quest(); }
export const walk = () => GO.ac();
export function sync() { S = G.S; { const e = $('loot'); if (e.u && (!S.inv.some((i) => i.u === e.u) || Object.values(S.eq).includes(e.u))) { e.classList.remove('on'); e.u = 0; } } $('oto').hidden = S.lvl < 3; $('lvl').textContent = S.lvl; $('gold').textContent = nf(S.gold); $('pwr').textContent = nf(power()); $('bagbtn').classList.toggle('dot', S.inv.some((i) => i.nw && better(i))); $('questbtn').classList.toggle('dot', PN.claims() > 0); PN.draw(); }
export const quest = () => GO.ciz();
// Evcilleştirme göstergesi: ibre ortadaki altın bölgede kalmalı
export function tame(g) { const e = $('tame'); e.hidden = !g; $('hud').classList.toggle('taming', !!g); if (g) { e.firstElementChild.textContent = 'Dengede kal'; e.style.setProperty('--b', g.b.toFixed(3)); e.style.setProperty('--p', Math.min(1, g.t / BN.TAMET).toFixed(3)); e.classList.toggle('bad', Math.abs(g.b) > 0.6); } }
export function olta(g) { const e = $('tame'); e.hidden = !g; if (g) { e.firstElementChild.textContent = g.n; e.style.setProperty('--b', g.b.toFixed(3)); e.style.setProperty('--p', g.p.toFixed(3)); e.classList.toggle('bad', g.bad); } }
export function use(l) { set('use', l || '', (v) => { $('use').hidden = !v; $('use').innerHTML = v ? `${ic(/konuş/i.test(v) ? 'speak' : /sandık|ganimet/i.test(v) ? 'chestbox' : /pişir/.test(v) ? 'cook' : /sayfay/i.test(v) ? 'quest' : /olta|vur!|çek$|^bekle/i.test(v) ? 'fish' : /pano/i.test(v) ? 'pen' : /yarı/i.test(v) ? 'rift' : 'compass')}<span></span>` : ''; if (v) $('use').lastChild.textContent = v; }); }
let bossE = null; export function boss(e) { if (e === bossE || (!e && !bossE)) return; bossE = e; $('boss').hidden = !e; $('hud').classList.toggle('bossy', !!e); if (e) { $('bname').textContent = e.fake ? e.c.name : `Sv ${e.lvl} ${e.c.name}`; last.bhp = null; $('boss').classList.toggle('faz', !!e.c.boss); $('boss').classList.toggle('ward', !!e.fake); $('blan').textContent = LN.adlar(e); last.bmk = null; $('bmek').textContent = ''; } }
// Can azalınca ekranın kenarlarından içeri kan sisi çöker ve kalp atışı gibi yanıp söner: 0 yok, 1 kritik (%20), 2 ölümcül (%10)
let krt = 0, sis = null;
function kanSisi(r) {
  const n = r <= 0 ? 0 : r <= (krt === 2 ? 0.13 : 0.1) ? 2 : r <= (krt ? 0.25 : 0.2) ? 1 : 0; if (n === krt) return; const e = $('kan');
  if (n && !sis) { sis = 1; e.style.setProperty('--sis', `url(${sisCiz()})`); } if (n > krt && n === 1) kalp(true); krt = n; if (!n) kalp(false);
  e.className = n ? (n === 2 ? 'on cok' : 'on') : ''; document.querySelector('[data-act=potion]').classList.toggle('sifa', n > 0 && S.potions > 0);
}
// Sis dokusu bir kez küçük çizilir, sonra yalnız saydamlığı oynar; ekran kartını yormaz
function sisCiz() {
  const W = 224, H = 112, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), R = (n) => { const g = new Float32Array((n + 2) * (n + 2)).map(() => Math.random()); return (u, v) => { u *= n; v *= n; const i = u | 0, j = v | 0, a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), k = j * (n + 2) + i; return (g[k] * (1 - p) + g[k + 1] * p) * (1 - q) + (g[k + n + 2] * (1 - p) + g[k + n + 3] * p) * q; }; }, A = [R(5), R(11), R(23), R(47)];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = i / W, v = j / H, f = A[0](u, v) * 0.45 + A[1](u, v) * 0.28 + A[2](u, v) * 0.17 + A[3](u, v) * 0.1, dx = Math.abs(u - 0.5) * 2, dy = Math.abs(v - 0.5) * 2, d = Math.pow(dx ** 3.2 + dy ** 3.2, 1 / 3.2), t = Math.max(0, Math.min(1, (d - 0.62 + (f - 0.5) * 0.75) / 0.46)), k = (j * W + i) * 4, a = t * t * (3 - 2 * t); im.data[k] = 150 - 70 * a + 60 * f; im.data[k + 1] = 10 + 8 * f; im.data[k + 2] = 12 + 6 * f; im.data[k + 3] = 235 * a; }
  x.putImageData(im, 0, 0); return c.toDataURL();
}
export function hurt() { const h = $('hurt'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); }
let tt, bt; export function toast(s, ms = 2400) { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); }
const bq = []; export function banner(a, b) { bq.push([a, b]); if (!bt) nb(); }
function nb() { const n = bq.shift(), e = $('banner'); if (!n) { bt = 0; return; } e.innerHTML = `<b>${n[0]}</b><span>${n[1]}</span>`; e.classList.add('on'); bt = setTimeout(() => { e.classList.remove('on'); bt = setTimeout(nb, 260); }, bq.length ? 1500 : 2400); }
let lt; export function loot(it, up) { const e = $('loot'), r = D.RARITY[PN.rar(it)]; e.innerHTML = `<span class="cell r${PN.rar(it)}" style="--c:${r.color}">${PN.img(it.id)}</span><span><b style="color:${r.color}">${itemName(it)}${it.up ? ` +${it.up}` : ''}</b><small>${r.name}, seviye ${itemLvl(it)}${up ? ', <span class="up">▲ daha iyi</span>' : ''}</small></span>${up ? '<em>Kuşan</em>' : ''}`; e.classList.add('on'); e.u = it.u; e.onclick = () => { if (up) equip(it.u); e.classList.remove('on'); }; clearTimeout(lt); lt = setTimeout(() => e.classList.remove('on'), 4500); }
export function tutorial(t) { $('tut').hidden = !t; document.querySelectorAll('.hint').forEach((e) => e.classList.remove('hint')); if (!t) return; const s = G.TUT[t.i]; const k = document.body.classList.contains('desk'); $('tutt').textContent = (k && s[4]) || s[0]; $('tuts').textContent = (k && s[5]) || s[1]; (s[3] === 'joy' ? $(k ? 'who' : 'joy') : document.querySelector(`[data-act=${s[3]}]`)).classList.add('hint'); }

// ---------- Konuşma ----------
const karar = () => !!dlg?.sec && dlg.i >= dlg.lines.length - 1; // karar satırında yalnız iki düğme çalışır
export function dialog(lines, cb, sec) { if (sec) lines = [...lines, [sec.kim || 'Quill', sec.soru]]; if (!lines.length) return cb?.(); dlg = { lines, i: 0, cb, sec }; $('dskip').textContent = 'Atla'; G.paused = true; $('dialog').hidden = false; $('dskip').hidden = lines.length < 2; line(); }
function line() {
  const [w, s0] = dlg.lines[dlg.i], ad = G.S.ad || 'savaşçı', s = s0.replaceAll('{ad}', ad), k = D.NPCS.find((n) => n[1] === w || n[1].endsWith(' ' + w))?.[0]; $('dwho').textContent = k ? D.NPCS.find((n) => n[0] === k)[1] : w === 'Sen' && G.S.ad ? ad : w; $('dtext').textContent = s; { const son = dlg.i >= dlg.lines.length - 1; $('dnext').textContent = !son ? 'Devam' : dlg.sec ? dlg.sec.a : 'Tamam'; if (dlg.sec && son) { $('dskip').hidden = false; $('dskip').textContent = dlg.sec.b; } }
  const f = k ? npcPic($('dface'), k) : /^(sen|savaşçı)$/i.test(w) && heroPic($('dface'), 0.3, true) !== false; $('dialog').classList.toggle('nop', !f);
}
function next() { if (!dlg) return; if (dlg.sec && dlg.i === dlg.lines.length - 1) return skip(0); if (++dlg.i < dlg.lines.length) return line(); skip(); }
function skip(v) { if (dlg?.sec && v !== 0 && v !== 1) { if (dlg.i < dlg.lines.length - 1) { dlg.i = dlg.lines.length - 1; return line(); } v = 1; } const c = dlg?.cb; dlg = null; $('dialog').hidden = true; G.paused = false; c?.(v); }
export function azim(t) { $('krr').textContent = t; $('krr').hidden = !t; }
export function dead() { $('dead').hidden = false; }
const SON = [['Yedinci Bekçi', 'Dört kristal sende, adın geri döndü. Üç kristal ve Nharos hâlâ dışarıda. Hikâye sürüyor: Elara seni bekliyor. İlan panosundan Karanlık Asterra\'yı da açabilirsin.'], ['Bütün Adlar Yerinde', 'Yedi kristal birleşti, mühür kapandı, Nharos adıyla uğurlandı. Asterra artık senin evin. Yenilen büyükleri dövüş yerlerinde yeniden çağırabilir, Gölge Yarığı\'nda derinleşebilir, Ustalık\'ta yükselebilirsin.'], ['Adlar Evine Döndü', 'Yedi kristalin içindeki kırk bin ad serbest kaldı, Isolde yüz yıl sonra ilk kez uyudu. Geriye bir soru kaldı: Kara Fener\'i kim çevirdi? Asılı Adalar ve Kara Fener keşfine açık, ustalık puanların seni bekliyor.'], ['Adların Sabahı', 'Kristaller kırıldı, kırk bin ad evine döndü. Fener söndü ama limandaki her pencerede bir ışık var. Isolde artık Linnet. Son silahın çantanda, adı da hikâyenle birlikte yazıldı. Yenilen büyükleri Boss Avı\'nda yeniden karşılayabilirsin.'], ['Yeni Bekçi', 'Fener yeniden doğru yöne yanıyor ve bekçisi sensin. Tuz geri çekildi, gemiler yolunu buluyor, Isolde yüz yıl sonra rüya görüyor. Son silahın çantanda. Fenerin dibindeki sırada her gün nöbet tutabilir, yenilen büyükleri Boss Avı\'nda yeniden karşılayabilirsin.']];
export function finish(i = 0) { S = G.S; $('finish').querySelector('h2').textContent = SON[i][0]; $('finish').querySelector('p').textContent = SON[i][1]; const m = Math.floor(S.time / 60), s = Math.floor(S.time % 60); G.paused = true; $('fin').innerHTML = [['Süre', `${m} dk ${s} sn`], ['Seviye', S.lvl], ['Yenilen düşman', S.kills], ['Yan görev', `${S.sdn.length}/${D.SIDES.length}`], ['Yenilgi', S.deaths]].map(([a, b]) => `<div><b>${b}</b><span>${a}</span></div>`).join(''); $('finish').hidden = false; }
export function face() { heroPic($('face'), 0.3, true); if (PN.isOpen()) PN.doll(); }
