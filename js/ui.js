// HUD, menüler, diyaloglar. Oyun durumunu okur, eylemleri game.js işlevleriyle yapar.
import * as D from './data.js';
import { G, LOOKS, setHero, settings, itemOf, itemStat, itemLvl, itemName, setDark, stats, better, equip, upgrade, save, saveSettings, restat, respawn, endTut, target, icon, autoGo, travel, claim, heroPic } from './game.js';
import * as QS from './quest.js';
import { openXfer, alone, ios, inClaude } from './app.js';
import { openNotes } from './notlar.js';
import { map } from './world.js';
import { play, talk, suspend, initAudio } from './audio.js';

const $ = (i) => document.getElementById(i);
const IC = {
  sword: '<path d="M19 3 9 13l2 2L21 5V3zM8 12l-2 1 5 5 1-2zM7 16l-4 4 1 1 4-4z"/>',
  heavy: '<path d="M13 3h6v3l-8 9-3-3zM7 11l6 6-1 2-3-1-4 4-3-3 4-4-1-3zM3 6l3-1M2 10l2 0M8 2l0 2" stroke-width="1.4" stroke="currentColor"/>',
  dodge: '<path d="M14 4a2 2 0 1 0 0-.1zM9 8l5-1 3 4 3 1-.6 2-4-1.5-1.4-1.7-1.5 3 3 3-1 5h-2l.5-4-3.5-3-3 4-5 1-.3-2 4-1 3-5 .5-2-2 1-1 3-2-.5z"/><path d="M2 7h4M1 11h4" stroke="currentColor" stroke-width="1.5"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.4 8.7 8 11 4.6-2.3 8-6 8-11V5z"/><path d="M12 5v14M7 10h10" stroke="#10203a" stroke-width="1.8"/>',
  bash: '<path d="M9 3 3 5v5c0 4 2.5 7 6 9 3.5-2 6-5 6-9V5z"/><path d="M17 6l4-2M18 11h4M17 15l4 3" stroke="currentColor" stroke-width="2"/>',
  spin: '<path d="M12 3a9 9 0 0 1 9 9h-3a6 6 0 0 0-6-6zM12 21a9 9 0 0 1-9-9h3a6 6 0 0 0 6 6zM12 1l4 3.500L12 8zM12 23l-4-3.5 4-3.500z"/><circle cx="12" cy="12" r="2.5"/>',
  ult: '<path d="M12 1l4 6-4 16L8 7zM5 8l2 2 2 9-6-7zM19 8l-2 2-2 9 6-7z"/>',
  potion: '<path d="M9 2h6v2h-1v4l4 7c1.5 3-.5 6-3 6H9c-2.5 0-4.5-3-3-6l4-7V4H9z"/><path d="M8 15h8" stroke="#10203a" stroke-width="1.5"/>',
  head: '<path d="M12 3c5 0 8 3.5 8 8v8l-5 2v-7h-2v3h-2v-3H9v7l-5-2v-8c0-4.5 3-8 8-8z"/>',
  chest: '<path d="M7 3l2 2h6l2-2 5 4-2 5-2-1v10H6V11l-2 1-2-5z"/><path d="M12 7v12M8 13h8" stroke="#10203a" stroke-width="1.3"/>',
  boots: '<path d="M7 2h7v10l6 4c1 .8 1 2 1 4H6c-1-6 1-9 1-18z"/>',
  ring: '<path d="M12 8a7 7 0 1 0 .1 0zm0 3a4 4 0 1 1-.1 0z"/><path d="M8.5 4l2-2.500h3l2 2.500L12 8.500z"/>',
  gold: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#8a5a10" stroke-width="1.8"/>',
  iron: '<path d="M7 7h10l5 10H2z"/><path d="M7 7l2 5h6l2-5M9 12l-3 5M15 12l3 5" stroke="#3a4554" fill="none"/>',
  dust: '<path d="M12 2l3 6 6 4-6 3-3 7-3-7-6-3 6-4z"/><path d="M19 2l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1z"/>',
  lock: '<path d="M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zm2.5 0h5V7a2.5 2.5 0 0 0-5 0z"/>',
  menu: '<path d="M6 7V5c0-4 12-4 12 0v2h2l1 14H3L4 7zm3 0h6V5.500c0-1.5-6-1.5-6 0z"/>',
  full: '<path d="M4 9V4h5v2.6H6.6V9zM15 4h5v5h-2.6V6.6H15zM4 15h2.6v2.4H9V20H4zM17.4 15H20v5h-5v-2.6h2.4z"/>',
  gear: '<path d="M10 2h4l.6 3 2 1 2.8-1.2 2 3.400L19 10v4l2.4 1.8-2 3.400L16.6 18l-2 1-.6 3h-4l-.6-3-2-1-2.8 1.2-2-3.400L5 14v-4L2.6 8.200l2-3.400L7.4 6l2-1zM12 8.500a3.5 3.5 0 1 0 .1 0z"/>',
};
export const ic = (n, c) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"${c ? ` style="color:${c}"` : ''}>${IC[n]}</svg>`;
const slotIc = { weapon: 'sword', shield: 'shield', head: 'head', chest: 'chest', boots: 'boots', ring: 'ring' };
const SN = { atk: 'Saldırı', def: 'Savunma', hp: 'Can', crit: 'Kritik %', en: 'Enerji/sn', spd: 'Hız %', ls: 'Can çalma %', cdr: 'Bekleme -%', gf: 'Altın %' };
const img = (id) => `<img src="${icon(id)}" alt="" draggable="false">`;
const col = (it) => D.RARITY[D.ITEMS[it.id].r].color;

let S, tab = 'bag', sel = null, ask = null, dlg = null;
export function initUI(start) {
  for (const b of document.querySelectorAll('[data-ic]')) b.insertAdjacentHTML('afterbegin', ic(b.dataset.ic));
  $('bagbtn').onclick = () => open('bag'); $('setbtn').onclick = () => open('set'); $('quest').onclick = autoGo; $('map').onclick = () => open('map'); $('who').onclick = () => open('char');
  $('close').onclick = close; $('dialog').onclick = next; $('skiptut').onclick = endTut; $('tabs').onclick = (e) => { const t = e.target.closest('[data-tab]'); if (t) open(t.dataset.tab); };
  $('panel').addEventListener('click', onPanel); $('panel').addEventListener('pointerdown', spinDoll); $('panel').addEventListener('input', onSet); $('panel').addEventListener('change', onSet);
  $('again').onclick = () => { $('dead').hidden = true; respawn(); }; $('goon').onclick = () => { $('finish').hidden = true; G.paused = false; };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && G.mode === 'play') $('panel').hidden ? open('bag') : close(); else if (dlg && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); } });
  $('fsbtn').onclick = () => goFull(true);
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, fsSync); fsSync();
  // iOS, arka plandan dönünce sesi ancak parmak kalkarken yeniden açar
  document.addEventListener('touchend', () => G.mode !== 'title' && initAudio(), { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); G.hidden = true; suspend(true); } else { G.hidden = false; suspend(false); } });
}

// ---------- Tam ekran ----------
const root = document.documentElement;
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const TIP = 'Safari\'de Paylaş, ardından Ana Ekrana Ekle\'ye dokun ve oyunu oradan aç.';
function fsSync() { $('fsbtn').hidden = isFull() || !!alone(); for (const t of [60, 450]) setTimeout(() => dispatchEvent(new Event('resize')), t); }
// Yalnızca dokunuş içinde çağrılmalı. ask: kullanıcı düğmeye bastı, olmazsa yol göster
export function goFull(ask) {
  if (isFull()) { if (ask) (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
  if (alone()) return;
  const no = () => ask && toast(`Bu tarayıcı tam ekrana izin vermedi. ${TIP}`, 6000), f = root.requestFullscreen || root.webkitRequestFullscreen;
  if (!f) return no();
  try { f.call(root, { navigationUI: 'hide' })?.catch?.(no); } catch { no(); }
}

// ---------- HUD ----------
const last = {}; const set = (k, v, f) => { if (last[k] !== v) { last[k] = v; f(v); } };
const pct = (id, v) => set(id, Math.round(v * 250) / 250, (x) => ($(id).style.transform = `scaleX(${x})`));
let mapT = 0, fpN = 0, fpT = 0, fpW = 0;
// Bir saniyelik ortalama ve o saniyedeki en yavaş kare
export function fps(ms) { $('fps').hidden = !settings.fps; if (!settings.fps || ms > 500) return; fpN++; fpT += ms; fpW = Math.max(fpW, ms); if (fpT < 1000) return; $('fps').textContent = `${Math.round(fpN * 1000 / fpT)} FPS, en yavaş ${Math.round(fpW)} ms, ${G.res()}`; fpN = fpT = fpW = 0; }
export function frame(dt) {
  S = G.S; const P = G.P; if (G.mode === 'title') return;
  pct('hp', P.hp / P.max); pct('en', P.en / 100); pct('xp', S.xp / D.xpNeed(Math.min(D.CAP, S.lvl))); set('hpt', `${Math.ceil(P.hp)} / ${P.max}`, (v) => ($('hpt').textContent = v)); set('low', P.hp < P.max * 0.3, (v) => $('hud').classList.toggle('low', v));
  for (const k of ['bash', 'spin', 'ult', 'potion', 'dodge']) {
    const b = document.querySelector(`[data-act=${k}]`), sk = D.SKILLS[k], lock = sk && S.lvl < sk.lvl;
    set(k + 'l', lock, (v) => b.classList.toggle('locked', v)); if (lock) continue;
    const m = sk?.cd || (k === 'potion' ? 6 : 0.75), r = k === 'ult' ? 1 - P.ult / 100 : P.cd[k] / m; set(k + 'c', Math.round(r * 60) / 60, (v) => b.style.setProperty('--cd', v));
    set(k + 'n', k !== 'dodge' && k !== 'ult' && P.cd[k] > 0 ? Math.ceil(P.cd[k]) : '', (v) => (b.querySelector('i').textContent = v || (k === 'potion' ? S.potions : '')));
    set(k + 'x', (sk && P.en < sk.cost) || (k === 'potion' && !S.potions), (v) => b.classList.toggle('poor', v)); if (k === 'ult') set('ultr', P.ult >= 100, (v) => b.classList.toggle('ready', v));
  }
  if (bossE) { pct('bhp', bossE.hp / bossE.max); set('bph', bossE.phase, (v) => $('boss').classList.toggle('p2', v === 2)); }
  if ((mapT -= dt) <= 0) { mapT = 0.12; mini(); }
  if (S.pts > 0 !== last.pts) { last.pts = S.pts > 0; $('who').classList.toggle('dot', last.pts); }
}
function mini() {
  const c = $('mini'), x = c.getContext('2d'), P = G.P, z = 2.6; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#16302a'; x.fillRect(0, 0, 144, 144); x.translate(72, 72); x.scale(z, z); x.translate(-P.x, -P.z); x.drawImage(map, -240, -240);
  const dot = (a, b, r, f, sq) => { x.fillStyle = f; x.strokeStyle = 'rgba(8,14,26,.7)'; x.lineWidth = 0.7; x.beginPath(); if (sq) { x.moveTo(a, b - r); x.lineTo(a + r, b); x.lineTo(a, b + r); x.lineTo(a - r, b); x.closePath(); } else x.arc(a, b, r, 0, 7); x.stroke(); x.fill(); };
  for (const s of D.SHRINES) dot(s[0], s[1], 2.2, '#7fd6ff', 1); for (const n of G.npcs) dot(n.x, n.z, 1.6, '#9fe8b0'); for (const e of G.mobs) if (e.st !== 'dead' && Math.abs(e.x - P.x) < 30 && Math.abs(e.z - P.z) < 30) dot(e.x, e.z, e.c.big ? 3 : 1.5, e.c.big ? '#ffb03a' : '#ff4b36'); for (const p of QS.active()) if (p.q.pts && !p.s.ok) p.q.pts.forEach(([a, b], i) => p.s.g.includes(i) || dot(a, b, 1.7, '#9ff0ff', 1));
  const t = target(); if (t) { const dx = t[0] - P.x, dz = t[1] - P.z, l = Math.hypot(dx, dz), k = l > 23 ? 23 / l : 1; dot(P.x + dx * k, P.z + dz * k, 3, '#ffc13a', 1); }
  x.translate(P.x, P.z); x.rotate(-P.dir + Math.PI); x.fillStyle = '#fff'; x.strokeStyle = '#10203a'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, -3.8); x.lineTo(2.5, 2.8); x.lineTo(0, 1.4); x.lineTo(-2.5, 2.8); x.closePath(); x.stroke(); x.fill();
}
let zt; export function zone(z) { const e = $('zone'); e.innerHTML = `<b>${z.name}</b><span>${/\d/.test(z.lvl) ? `Seviye ${z.lvl}` : z.lvl}</span>`; e.classList.add('on'); clearTimeout(zt); zt = setTimeout(() => e.classList.remove('on'), 2600); }
export function auto(on) { set('auto', !!on, (v) => { $('quest').classList.toggle('on', v); const g = $('goto'); if (g) g.textContent = v ? 'Durdur' : 'Yürü'; }); }
const hunts = () => Object.keys(D.HUNTS).filter((k) => (G.S.hc[k] || 0) < 3 && (G.S.kc[k] || 0) >= D.HUNT[G.S.hc[k] || 0]);
const claims = () => hunts().length + QS.achReady().length + QS.contracts().filter((c) => !c.done && c.d >= c.n).length;
export function sync() { S = G.S; $('lvl').textContent = S.lvl; $('gold').textContent = S.gold; $('iron').textContent = S.iron; $('bagbtn').classList.toggle('dot', (S.inv.some((i) => i.nw && better(i)) || claims() > 0)); if (!$('panel').hidden) draw(); }
export function quest() {
  S = G.S; if (!S) return; const r = G.run, T = QS.tracked(), go = `<em id="goto">${last.auto ? 'Durdur' : 'Yürü'}</em>`;
  if (r) return ($('quest').innerHTML = `<b>Gölge Yarığı, ${r.t}. kademe</b><span>${r.chest ? 'Ganimetini al' : r.w > 4 ? D.ENEMIES[r.boss].name : `Dalga ${Math.max(1, r.w)}/4`}</span><small>${r.mod[0]}: ${r.mod[1]}</small>`);
  const rest = QS.active().filter((a) => a.q !== T?.q).slice(0, 2).map((a) => `<small>${a.q.name}: ${QS.goalText(a)}</small>`).join('');
  $('quest').innerHTML = T ? `<b>${T.q.name}</b><span>${QS.goalText(T)}</span>${rest}${go}` : `<b>Yedinci Bekçi</b><span>İlanlar, yarıklar ve Karanlık Asterra seni bekliyor</span>`;
}
export function use(l) { set('use', l || '', (v) => { $('use').hidden = !v; $('use').textContent = v; }); }
let bossE = null; export function boss(e) { if (e === bossE || (!e && !bossE)) return; bossE = e; $('boss').hidden = !e; if (e) { $('bname').textContent = e.fake ? e.c.name : `Sv ${e.lvl} ${e.c.name}`; last.bhp = null; $('boss').classList.toggle('two', !!e.c.boss); $('boss').classList.toggle('ward', !!e.fake); } }
export function hurt() { const h = $('hurt'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); }
let tt, bt; export function toast(s, ms = 2400) { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); }
const bq = []; export function banner(a, b) { bq.push([a, b]); if (!bt) nb(); }
function nb() { const n = bq.shift(), e = $('banner'); if (!n) { bt = 0; return; } e.innerHTML = `<b>${n[0]}</b><span>${n[1]}</span>`; e.classList.add('on'); bt = setTimeout(() => { e.classList.remove('on'); bt = setTimeout(nb, 260); }, bq.length ? 1500 : 2400); }
let lt; export function loot(it, up) { const e = $('loot'), d = D.ITEMS[it.id]; e.innerHTML = `<span class="cell" style="--c:${col(it)}">${img(it.id)}</span><span><b>${itemName(it)}</b><small style="color:${col(it)}">${D.RARITY[d.r].name}, seviye ${itemLvl(it)}${up ? ', daha iyi' : ''}</small></span>${up ? '<em>Kuşan</em>' : ''}`; e.classList.add('on'); e.onclick = () => { if (up) equip(it.u); e.classList.remove('on'); }; clearTimeout(lt); lt = setTimeout(() => e.classList.remove('on'), 4500); }
export function tutorial(t) { $('tut').hidden = !t; document.querySelectorAll('.hint').forEach((e) => e.classList.remove('hint')); if (!t) return; const s = G.TUT[t.i]; const k = document.body.classList.contains('desk'); $('tutt').textContent = (k && s[4]) || s[0]; $('tuts').textContent = (k && s[5]) || s[1]; (s[3] === 'joy' ? $(k ? 'who' : 'joy') : document.querySelector(`[data-act=${s[3]}]`)).classList.add('hint'); }

// ---------- Diyalog ----------
export function dialog(lines, cb) { dlg = { lines, i: 0, cb }; G.paused = true; $('dialog').hidden = false; line(); }
function line() { const [w, s] = dlg.lines[dlg.i]; $('dwho').textContent = w; $('dtext').textContent = s; $('dnext').textContent = dlg.i < dlg.lines.length - 1 ? 'Devam' : 'Tamam'; const k = D.NPCS.find((n) => n[1] === w)?.[0]; if (k) talk(k); else play('ui'); }
function next() { if (!dlg) return; if (++dlg.i < dlg.lines.length) return line(); const c = dlg.cb; dlg = null; $('dialog').hidden = true; G.paused = false; c?.(); }
export function dead() { $('dead').hidden = false; }
export function finish() { S = G.S; const m = Math.floor(S.time / 60), s = Math.floor(S.time % 60); G.paused = true; $('fin').innerHTML = [['Süre', `${m} dk ${s} sn`], ['Seviye', S.lvl], ['Yenilen düşman', S.kills], ['Yan görev', `${S.sdn.length}/${D.SIDES.length}`], ['Yenilgi', S.deaths]].map(([a, b]) => `<div><b>${b}</b><span>${a}</span></div>`).join(''); $('finish').hidden = false; }

// ---------- Kahraman görüntüsü ----------
let yaw = 0.35, pT = 0; export function face() { heroPic($('face'), 0.3, true); if (!$('panel').hidden) doll(); }
function doll() { const c = $('doll'); if (c) heroPic(c, yaw); }
function spinDoll(e) { const c = e.target; if (c.id !== 'doll') return; let x = e.clientX; c.setPointerCapture?.(e.pointerId); c.onpointermove = (q) => { yaw += (q.clientX - x) * 0.012; x = q.clientX; if (!pT) pT = requestAnimationFrame(() => { pT = 0; doll(); }); }; c.onpointerup = c.onpointercancel = () => { c.onpointermove = null; }; }

// ---------- Paneller ----------
let qt = 'gorev', tier = 1; export function open(t, sub) { if (G.mode !== 'play' || dlg) return; if (t === 'board') { t = 'quest'; sub = 'ilan'; } if (t === 'rift') tier = Math.min(30, G.S.rift + 1); if (sub) qt = sub; tab = t; ask = null; if (t === 'bag' || t === 'smith') sel = null; G.paused = true; $('panel').hidden = false; play('ui'); draw(); $('pbody').scrollTop = 0; }
export function close() { $('panel').hidden = true; G.paused = false; for (const i of G.S.inv) i.nw = 0; sync(); save(); }
const cell = (it, eq) => { if (!it) return ''; const d = D.ITEMS[it.id]; return `<button class="cell${sel === it.u ? ' sel' : ''}" style="--c:${col(it)}" data-it="${it.u}" aria-label="${d.name}">${img(it.id)}${it.up ? `<i>+${it.up}</i>` : ''}${it.lock ? `<u>${ic('lock')}</u>` : ''}${!eq && better(it) ? '<em></em>' : ''}</button>`; };
const statRows = (it, vs) => Object.keys(SN).map((k) => { const a = itemStat(it, k), b = vs ? itemStat(vs, k) : 0; if (!a && !b) return ''; const d = Math.round((a - b) * 10) / 10; return `<li><span>${SN[k]}</span><b>${a}</b>${vs !== it && d ? `<em class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d)}</em>` : '<em></em>'}</li>`; }).join('');
function detail(it, smith) {
  if (!it) return `<p class="mute">${smith ? 'Güçlendirmek için bir eşya seç.' : 'Ayrıntı ve karşılaştırma için bir eşya seç.'}</p>`;
  const d = D.ITEMS[it.id], on = S.eq[d.slot] === it.u, cur = itemOf(S.eq[d.slot]);
  let h = `<span class="cell pic" style="--c:${col(it)}">${img(it.id)}</span><h3 style="color:${col(it)}">${itemName(it)}${it.up ? ` +${it.up}` : ''}</h3><p class="mute">${D.RARITY[d.r].name} ${SLOT(d.slot)}, seviye ${itemLvl(it)}${on ? ', takılı' : ''}</p>`;
  if (smith) {
    if (it.up >= D.UP_MAX) return h + `<ul class="st">${statRows(it, it)}</ul><p class="mute">En yüksek seviyede.</p>`;
    const c = D.upCost(it.up), n = { ...it, up: it.up + 1 }, ok = S.gold >= c.gold && S.iron >= c.iron && S.dust >= c.dust;
    return h + `<ul class="st">${statRows(n, it)}</ul><p class="cost"><span class="${S.gold < c.gold ? 'dn' : ''}">${ic('gold', '#ffc93c')}${c.gold}</span><span class="${S.iron < c.iron ? 'dn' : ''}">${ic('iron', '#b9c4d0')}${c.iron}</span>${c.dust ? `<span class="${S.dust < c.dust ? 'dn' : ''}">${ic('dust', '#c9a4ff')}${c.dust}</span>` : ''}</p><button class="go" data-do="up" ${ok ? '' : 'disabled'}>+${it.up + 1} yap</button>${ok ? '' : '<p class="mute">Malzeme yetersiz. Eşya parçalayarak demir, görev, seçkin ve yarıklardan yarık tozu kazanırsın.</p>'}`;
  }
  h += `<ul class="st">${statRows(it, cur)}</ul><p class="lore">${d.text}</p>`;
  const v = sellV(it);
  if (ask) return h + `<p>${ask === 'sell' ? `${v} altına satılsın mı?` : `Parçalanıp ${1 + d.r} demire${d.r > 2 ? ` ve ${d.r - 2} toza` : ''} dönüşsün mü?`}</p><div class="acts"><button class="go bad" data-do="yes">Evet</button><button data-do="no">Vazgeç</button></div>`;
  return h + `<div class="acts">${on ? '' : `<button class="go" data-do="eq" ${itemLvl(it) > S.lvl ? 'disabled' : ''}>Kuşan</button>`}<button data-do="lock">${it.lock ? 'Kilidi aç' : 'Kilitle'}</button>${on || it.lock ? '' : `<button data-do="sell">Sat</button><button data-do="scrap">Parçala</button>`}</div>`;
}
const SLOT = (s) => D.SLOTS[s].toLocaleLowerCase('tr'), sellV = (it) => 6 + (4 + itemLvl(it)) * (1 + D.ITEMS[it.id].r) + it.up * 12;
const TABS = { bag: 'Çanta', char: 'Karakter', quest: 'Görevler', map: 'Harita', set: 'Ayarlar' };
const DOLL = '<canvas id="doll" width="420" height="560" aria-label="Karakterin, sürükleyerek döndür"></canvas>';
function draw() {
  S = G.S; const st = stats(), eqd = Object.values(S.eq), B = $('pbody');
  $('tabs').innerHTML = tab === 'smith' ? '<h2>Demirci Borin</h2>' : tab === 'rift' ? '<h2>Gölge Yarığı</h2>' : Object.entries(TABS).map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('');
  $('purse').innerHTML = `${ic('gold', '#ffc93c')}<b>${S.gold}</b>${ic('iron', '#b9c4d0')}<b>${S.iron}</b>${ic('dust', '#c9a4ff')}<b>${S.dust}</b>`; B.className = 'v-' + tab;
  if (tab === 'bag' || tab === 'smith') {
    const it = itemOf(sel), bag = S.inv.filter((i) => !eqd.includes(i.u)).sort((a, b) => D.ITEMS[b.id].r - D.ITEMS[a.id].r), empty = tab === 'smith' ? 0 : Math.max(0, 15 - bag.length);
    B.innerHTML = `<section class="eq">${tab === 'bag' ? DOLL : ''}${Object.keys(D.SLOTS).map((k) => { const i = itemOf(S.eq[k]); return `<div>${i ? cell(i, 1) : `<span class="cell none">${ic(slotIc[k])}</span>`}<small>${D.SLOTS[k]}</small></div>`; }).join('')}</section>
      <section class="grid"><div class="cells">${bag.map((i) => cell(i)).join('')}${'<span class="cell none"></span>'.repeat(empty)}</div><p class="mute">Çanta ${bag.length}/60</p></section><section class="det">${detail(it, tab === 'smith')}</section>`;
  }
  if (tab === 'char') B.innerHTML = `<section>${DOLL}<h3>Savaşçı, seviye ${S.lvl}${S.par ? `, ustalık ${S.par}` : ''}</h3>${S.title ? `<p class="mute">${S.title}</p>` : ''}<nav class="sub look">${Object.entries(LOOKS).map(([k, [n]]) => `<button data-look="${k}" class="${(S.look || 'savasci') === k ? 'on' : ''}">${n}</button>`).join('')}</nav><ul class="st big">${[['Can', st.hp], ['Saldırı', st.atk], ['Savunma', st.def], ['Kritik şansı', '%' + Math.round(st.crit)], ['Enerji/sn', st.en.toFixed(1)], ['Hareket hızı', '%' + Math.round(100 + st.spd)], ...(st.ls ? [['Can çalma', '%' + st.ls.toFixed(1)]] : []), ...(st.cdr ? [['Bekleme süresi', '-%' + Math.round(st.cdr)]] : []), ...(st.gf ? [['Altın kazancı', '+%' + Math.round(st.gf)]] : [])].map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul>
      <h3>Yetenekler</h3>${Object.entries(D.SKILLS).map(([k, s]) => `<div class="sk${S.lvl < s.lvl ? ' off' : ''}"><span class="cell">${ic(k)}</span><p><b>${s.name}</b>${S.lvl < s.lvl ? ` <small>Seviye ${s.lvl}</small>` : ''}<br>${s.text}</p></div>`).join('')}</section>
      <section><h3>Gelişim, dağıtılacak ${S.pts} puan</h3>${Object.entries(D.TREE).map(([k, t]) => `<div class="tr"><p><b>${t.name}</b><br>${t.step}</p><div class="pips">${Array.from({ length: 10 }, (_, i) => `<i class="${i < S.tree[k] ? 'on' : ''}${[2, 5, 9].includes(i) ? ' k' : ''}"></i>`).join('')}</div><ul>${t.perks.map(([n, x]) => `<li class="${S.tree[k] >= n ? 'up' : ''}">${n} puan: ${x}</li>`).join('')}</ul><button class="go" data-pt="${k}" ${S.pts < 1 || S.tree[k] >= 10 ? 'disabled' : ''} aria-label="${t.name} puanı ver">+</button></div>`).join('')}<button data-do="reset">Puanları sıfırla (50 altın)</button></section>`;
  if (tab === 'quest') B.innerHTML = `<nav class="sub">${[['gorev', 'Görevler', 0], ['ilan', 'İlanlar', QS.contracts().some((c) => !c.done && c.d >= c.n)], ['av', 'Av defteri', hunts().length], ['basarim', 'Başarımlar', QS.achReady().length]].map(([k, n, d]) => `<button data-qt="${k}" class="${qt === k ? 'on' : ''}${d ? ' dot' : ''}">${n}</button>`).join('')}</nav>${QV[qt]()}`;
  if (tab === 'rift') B.innerHTML = riftV();
  if (tab === 'map') {
    const at = (x, z) => `left:${(x + 240) / 4.8}%;top:${(z + 240) / 4.8}%`;
    B.innerHTML = `<div id="wmap"><div><canvas id="bigmap" width="1440" height="1440"></canvas>${D.SHRINES.map(([x, z, n], i) => `<button style="${at(x, z)}" data-go="${i}" class="${S.shr.includes(i) ? '' : 'no'}" aria-label="${n}"></button>`).join('')}</div></div><section><h3>Sunaklar</h3><p class="mute">Bulduğun sunağa dokunarak anında yolculuk edersin. ${S.shr.length}/${D.SHRINES.length} sunak bulundu.</p><div class="shr">${D.SHRINES.map(([, , n], i) => (S.shr.includes(i) ? `<button data-go="${i}">${n}</button>` : '')).join('')}</div></section><section><h3>Bölgeler</h3>${D.ZONES.filter((z) => z.id !== 'yarik').map((z) => `<div class="rg" style="--c:${z.sky}"><b>${z.name}</b><span>${/\d/.test(z.lvl) ? `Seviye ${z.lvl}` : z.lvl}</span></div>`).join('')}</section>`; bigmap();
  }
  if (tab === 'bag' || tab === 'char') doll();
  if (tab === 'set') B.innerHTML = `<section>${[['sfx', 'Efekt sesi', 0, 100], ['mus', 'Müzik', 0, 100], ['size', 'Düğme boyutu', 80, 125], ['alpha', 'Düğme görünürlüğü', 40, 100], ['shake', 'Ekran sarsıntısı', 0, 100], ['zoom', 'Kamera uzaklığı', 60, 115]].map(([k, n, a, b]) => `<label class="rng"><span>${n}</span><input type="range" id="s-${k}" data-set="${k}" min="${a}" max="${b}" value="${Math.round(settings[k])}"><b>%${Math.round(settings[k])}</b></label>`).join('')}</section><section>${[['assist', 'Hedef yardımı', 'Vuruşu en yakın düşmana çevirir. Otomatik saldırmaz.'], ['names', 'Yaratık adları', 'Yaratıkların üstünde ad ve seviye yazar.'], ['vib', 'Titreşim', 'Destekleyen cihazlarda çalışır.'], ['low', 'Düşük efekt', 'Gölge ve otları kapatır. Eski telefonlarda daha akıcı çalışır.'], ['fps30', 'Pil tasarrufu', 'Oyunu 30 kareye sınırlar, telefon daha az ısınır.'], ['fps', 'FPS göstergesi', 'Kare hızını ve çözünürlüğü ekranda gösterir.']].map(([k, n, t]) => `<label class="chk"><input type="checkbox" id="s-${k}" data-set="${k}" ${settings[k] ? 'checked' : ''}><span><b>${n}</b><small>${t}</small></span></label>`).join('')}<div class="acts"><button data-do="full">${isFull() ? 'Tam ekrandan çık' : 'Tam ekran'}</button><button data-do="xout">Kaydı taşı</button><button data-do="xin">Kayıt kodu gir</button><button data-do="notes">Güncelleme notları</button></div>${inClaude || !ios || alone() ? '' : `<p class="mute">Tam ekran için: ${TIP}</p>`}<p class="mute dk">Klavye: WASD yürü, J vur, K ağır, Boşluk kaçın, Shift blok, 1 2 3 yetenek, Q iksir, E etkileşim, Esc çanta. Fare: sol tuş vur, sağ tuş ağır, tekerlek yakınlaştır.</p><p class="mute">İlerleme bu cihazda, oyunu açtığın yerde saklanır.</p></section>`;
}
const payTxt = (p) => `${p.xp} deneyim, ${p.gold} altın${p.iron ? `, ${p.iron} demir` : ''}${p.dust ? `, ${p.dust} toz` : ''}`, npcN = (k) => D.NPCS.find((n) => n[0] === k)[1];
const card = (a) => { const { q, s, main } = a, on = QS.tracked()?.q === q; return `<div class="q hu${on ? ' trk' : ''}" style="--p:${s.ok ? 1 : s.n / q.n}"><p><b>${q.name}</b><span>${QS.goalText(a)}</span><small>${main ? q.txt : `${npcN(q.npc)}, önerilen seviye ${q.lv}`}</small><small>${payTxt(D.questPay(q))}${q.item ? `, ${D.ITEMS[q.item].name}` : q.gift ? `, ${D.RARITY[q.gift].name} eşya` : ''}</small></p><span class="acts">${on ? '' : `<button class="go" data-trk="${q.id}">İzle</button>`}${main ? '' : `<button data-drop="${q.id}">Bırak</button>`}</span></div>`; };
const QV = {
  gorev: () => { const L = QS.active(), av = [...new Set(D.NPCS.flatMap(([k, n]) => QS.offers(k).map(() => n)))], act = D.QUESTS[S.q]?.act ?? 4; return `<section><h3>Yürüyen görevler</h3>${L.map(card).join('') || '<p class="mute">Bütün hikâye tamamlandı.</p>'}${av.length ? `<p class="mute">Yeni görevi olanlar: ${av.join(', ')}.</p>` : ''}</section><section><h3>Hikâye</h3>${D.ACTS.map((n, i) => { const Q = D.QUESTS.filter((q) => q.act === i), d = Q.filter((q) => D.QUESTS.indexOf(q) < S.q); return `<div class="q hu${i > act ? ' done' : ''}" style="--p:${d.length / Q.length}"><p><b>${n}</b><span>${d.length}/${Q.length} görev</span>${i <= act ? `<small>${d.map((q) => q.name).join(', ')}</small>` : ''}</p></div>`; }).join('')}<p class="mute">Yan görevler: ${S.sdn.length}/${D.SIDES.length}</p><h3>Kristaller</h3><div class="gems">${['#4fe08c', '#4a9bff', '#e9eef5', '#e5452f', '#ffb52e', '#b26bff', '#5fe0e6'].map((c, i) => `<svg viewBox="0 0 24 36" style="color:${c}" class="${i < S.shards ? '' : 'no'}"><path fill="currentColor" d="M12 0l9 12-9 24L3 12z"/><path fill="#fff" opacity=".45" d="M12 0l-3 12 3 24 1-24z"/></svg>`).join('')}</div><p class="mute">${S.shards}/7 kristal parçası</p></section>`; },
  ilan: () => `<section><h3>Günün ilanları</h3>${QS.contracts().map((c, i) => `${i === 3 ? '</section><section><h3>Sürekli ilan</h3>' : ''}<div class="q hu${c.done ? ' done' : ''}" style="--p:${c.d / c.n}"><p><b>${c.name}</b><span>${c.goal} ${c.d}/${c.n}</span><small>${payTxt(QS.contractPay(c))}</small></p>${!c.done && c.d >= c.n ? `<button class="go" data-ct="${i}">Ödülü al</button>` : ''}</div>`).join('')}<p class="mute">Günlük üç ilan her gün yenilenir. Üçünü de bitirirsen ek bir seçkin eşya alırsın. Sürekli ilan bittikçe yenisi gelir.</p><h3>Karanlık Asterra</h3>${S.stat.story ? `<p class="mute">Bütün yaratıklar senin seviyene yükselir, ganimetleri de.</p><div class="acts"><button class="go" data-do="dark">${S.dark ? 'Kapat' : 'Aç'}</button></div>` : '<p class="mute">Hikâyeyi bitirince açılır: bütün dünya senin seviyene yükselir.</p>'}</section>`,
  av: () => { const L = Object.keys(D.HUNTS).filter((k) => D.HUNTS[k] <= S.lvl + 3 || S.kc[k]).map((k) => { const i = S.hc[k] || 0, n = S.kc[k] || 0, c = D.ENEMIES[k]; if (i > 2) return [2, `<div class="q done"><b>${c.name}</b><span>Bütün av ödülleri alındı</span></div>`]; const p = D.huntPay(k, i, D.HUNTS[k]), ok = n >= D.HUNT[i]; return [ok ? 0 : 1, `<div class="q hu" style="--p:${Math.min(1, n / D.HUNT[i])}"><p><b>${c.name}</b><span>${Math.min(n, D.HUNT[i])}/${D.HUNT[i]} av</span><small>${payTxt(p)}</small></p>${ok ? `<button class="go" data-hunt="${k}">Ödülü al</button>` : ''}</div>`]; }).sort((a, b) => a[0] - b[0]).map((a) => a[1]), h = Math.ceil(L.length / 2); return `<section>${L.slice(0, h).join('')}</section><section>${L.slice(h).join('')}</section>`; },
  basarim: () => { const L = D.ACHS.map((a) => { const d = S.ach.includes(a[0]), n = QS.achN(a), ok = !d && n >= a[4]; return [d ? 2 : ok ? 0 : 1, `<div class="q hu${d ? ' done' : ''}" style="--p:${n / a[4]}"><p><b>${a[1]}</b><span>${a[2]} ${n}/${a[4]}</span><small>Unvan: ${a[5]}, ${a[6]} toz</small></p>${ok ? `<button class="go" data-ach="${a[0]}">Al</button>` : d && S.title !== a[5] ? `<button data-title="${a[5]}">Unvanı tak</button>` : ''}</div>`]; }).sort((a, b) => a[0] - b[0]).map((a) => a[1]), h = Math.ceil(L.length / 2); return `<section>${L.slice(0, h).join('')}</section><section>${L.slice(h).join('')}</section>`; },
};
function riftV() { const f = QS.riftInfo(tier), mx = Math.min(30, S.rift + 1); return `<section><h3>Kademe seç</h3><div class="tier"><button data-tier="-1" ${tier < 2 ? 'disabled' : ''} aria-label="Bir alt kademe">−</button><b>${tier}</b><button data-tier="1" ${tier >= mx ? 'disabled' : ''} aria-label="Bir üst kademe">+</button></div><ul class="st"><li><span>Yaratık seviyesi</span><b class="${f.lvl > S.lvl + 2 ? 'dn' : ''}">${f.lvl}</b></li><li><span>${f.mod[0]}</span><b>${f.mod[1]}</b></li><li><span>Efendisi</span><b>${D.ENEMIES[f.boss].name}</b></li><li><span>Geçilen en yüksek</span><b>${S.rift}</b></li></ul><button class="go" data-do="rift">Yarığa gir</button></section><section><h3>Kurallar</h3><p class="mute">Dört dalga ve bir efendi. Sonunda sandık açılır: deneyim, altın, demir, yarık tozu ve kademeye göre güçlenen eşya. Bir kademeyi ilk geçişin iki kat ödül verir, iki buçuk dakikanın altında bitirmek ödülü artırır.</p><p class="mute">Yenilirsen bir şey kaybetmezsin, köye dönersin.</p></section>`; }
function bigmap() {
  const c = $('bigmap'), x = c.getContext('2d'), P = G.P; x.imageSmoothingQuality = 'high'; x.drawImage(map, 0, 0, 1440, 1440); x.scale(3, 3); x.translate(240, 240); x.textAlign = 'center'; x.lineJoin = 'round';
  const dia = (a, b, r, f) => { x.fillStyle = f; x.strokeStyle = '#10203a'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(a, b - r); x.lineTo(a + r, b); x.lineTo(a, b + r); x.lineTo(a - r, b); x.closePath(); x.stroke(); x.fill(); };
  for (const [l, a, b] of D.STONES) dia(a, b, 3, '#c08aff'); for (const [l, a, b] of D.RIFTS) dia(a, b, 3, '#7a4fd0'); dia(...D.PORTAL, 3.6, '#7a4fd0'); for (const n of G.npcs) { x.fillStyle = '#9fe8b0'; x.beginPath(); x.arc(n.x, n.z, 1.8, 0, 7); x.fill(); } for (const [k, l, a, b] of D.ELITES) dia(a, b, 3.4, '#ffb03a');
  for (const z of D.ZONES) { if (!z.r || z.id === 'koy' || z.id === 'yarik') continue; const w = z.name.split(' '); x.font = '800 9.5px Cinzel,serif'; x.lineWidth = 2.6; x.strokeStyle = 'rgba(10,18,30,.85)'; const oy = z.id === 'cayir' ? 24 : 0; w.forEach((t, i) => { x.strokeText(t, z.x, oy + z.z + i * 9.5 - 14); x.fillStyle = '#fff1cf'; x.fillText(t, z.x, oy + z.z + i * 9.5 - 14); }); if (/\d/.test(z.lvl)) { x.font = '700 7.5px "Alegreya Sans",sans-serif'; const y = oy + z.z + w.length * 9.5 - 15; x.strokeText('Sv ' + z.lvl, z.x, y); x.fillStyle = '#ffc95a'; x.fillText('Sv ' + z.lvl, z.x, y); } }
  const t = target(); if (t) dia(t[0], t[1], 5, '#ffc13a'); x.translate(P.x, P.z); x.rotate(Math.PI - P.dir); x.fillStyle = '#fff'; x.strokeStyle = '#10203a'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, -7); x.lineTo(5, 5); x.lineTo(0, 2.5); x.lineTo(-5, 5); x.closePath(); x.stroke(); x.fill();
  const w = $('wmap'), n = w.firstElementChild.offsetWidth; w.scrollLeft = (P.x + 240) / 480 * n - w.clientWidth / 2; w.scrollTop = (P.z + 240) / 480 * n - w.clientHeight / 2;
}
function onPanel(e) {
  const b = e.target.closest('button'); if (!b) return; const it = itemOf(sel);
  if (b.dataset.it) { sel = +b.dataset.it; ask = null; play('ui'); draw(); return $('pbody').querySelector('.det')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  if (b.dataset.go) { const i = +b.dataset.go; if (!S.shr.includes(i)) return toast('Bu sunağı henüz bulmadın'); if (travel(i)) { close(); toast(D.SHRINES[i][2]); } return; }
  const ds = b.dataset; if (ds.qt) { qt = ds.qt; play('ui'); return draw(); } if (ds.trk) { S.trk = ds.trk; quest(); play('ui'); save(); return draw(); } if (ds.drop) { QS.abandon(ds.drop); return draw(); } if (ds.ct) return QS.claimContract(+ds.ct); if (ds.ach) return QS.claimAch(ds.ach); if (ds.title) { S.title = ds.title; save(); return draw(); } if (ds.tier) { tier = Math.max(1, Math.min(30, S.rift + 1, tier + +ds.tier)); play('ui'); return draw(); }
  if (b.dataset.hunt) return claim(b.dataset.hunt);
  if (b.dataset.look) { if (b.dataset.look !== (S.look || 'savasci')) { setHero(b.dataset.look); play('equip'); } return draw(); }
  if (b.dataset.pt && S.pts > 0 && S.tree[b.dataset.pt] < 10) { S.pts--; S.tree[b.dataset.pt]++; restat(); play('level'); save(); return draw(); }
  const a = b.dataset.do; if (!a) return;
  if (a === 'rift') { close(); return QS.enterRift(tier); } if (a === 'dark') { close(); return setDark(!S.dark); }
  if (a === 'notes') return openNotes();
  if (a === 'xout' || a === 'xin') return openXfer(a === 'xin');
  if (a === 'full') { goFull(true); return close(); }
  if (a === 'eq') equip(sel); if (a === 'up') upgrade(sel); if (a === 'lock') it.lock = !it.lock; if (a === 'sell' || a === 'scrap') ask = a; if (a === 'no') ask = null;
  if (a === 'yes') { if (ask === 'sell') S.gold += sellV(it); else { S.iron += 1 + D.ITEMS[it.id].r; S.dust += Math.max(0, D.ITEMS[it.id].r - 2); } S.inv.splice(S.inv.indexOf(it), 1); sel = ask = null; play('coin'); sync(); }
  if (a === 'reset') { const n = S.tree.off + S.tree.def + S.tree.mas; if (!n || S.gold < 50) toast(n ? '50 altın gerekir' : 'Dağıtılmış puan yok'); else { S.gold -= 50; S.pts += n; S.tree = { off: 0, def: 0, mas: 0 }; restat(); sync(); } }
  draw(); save();
}
function onSet(e) { const k = e.target.dataset.set; if (!k) return; settings[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; const b = e.target.parentNode.querySelector('b'); if (e.target.type === 'range') b.textContent = '%' + settings[k]; saveSettings(); }
