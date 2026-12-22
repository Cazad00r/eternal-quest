// Bütün sesler WebAudio ile anlık üretilir, dosya yüklenmez.
// Her ses birkaç katmandır: gövde, sürtünme, tiz ayrıntı. Uzaktaki sesler kısılır, boğuklaşır ve sağa sola yayılır.
// Sesler beş öbeğe ayrılır (BUS): her öbeğin aynı anda çalabileceği ses sayısı ve önceliği vardır, bkz. emit().
let ac, sfx, mus, rev, amb = {}, white, brown, timer, beat = 0, mood = 'calm', air = 'leaf', live = 0, lx = 0, lz = 0, surf = 'grass', shift = 0, pt = 1, cur = null, evs = [], bed, mduck, off = false, fanEnd = 0, fightT = -99, vN = 0, vT = -9;
const tally = { ok: 0, no: 0, cut: 0 }, vol = { sfx: 0.8, mus: 0.5 }, last = {}, R = Math.random, rr = (a, b) => a + R() * (b - a), pick = (a) => a[R() * a.length | 0];

export function initAudio() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); setup(); timer = setInterval(music, 260); } catch { ac = null; }
}
function setup() {
  const n = ac.sampleRate, buf = (s, f) => { const b = ac.createBuffer(1, n * s, n), d = b.getChannelData(0); f(d); return b; };
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = 0.002; comp.release.value = 0.16; 
  // Yumuşak sınırlayıcı: kalabalık savaşta ses cızırdamaz
  const pre = ac.createGain(), lim = ac.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) cv[i] = Math.tanh((i / 512 - 1) * 2.2) * 0.96; lim.curve = cv; pre.gain.value = 0.4; comp.connect(pre).connect(lim).connect(ac.destination);
  white = buf(1.5, (d) => { for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }); brown = buf(3, (d) => { let v = 0; for (let i = 0; i < d.length; i++) { v = (v + (R() * 2 - 1) * 0.05) / 1.02; d[i] = v * 3.2; } });
  sfx = ac.createGain(); mus = ac.createGain(); mduck = ac.createGain(); sfx.connect(comp); mus.connect(mduck).connect(comp); evs = []; fanEnd = 0; fightT = -99; vT = -9;
  bed = ac.createGain(); bed.connect(sfx);
  // Öbek süzgeçleri: yaratık sesi pes ve tizden biraz kırpılır, kahramanın vuruşu 3 kHz çevresinde öne çıkar
  for (const k in BUS) { const b = BUS[k], g = b.g = ac.createGain(); let o = g; for (const [t, f, v] of b.eq || []) { const q = ac.createBiquadFilter(); q.type = t; q.frequency.value = f; if (t === 'highpass') q.Q.value = 0.5; else q.gain.value = v; o.connect(q); o = q; } o.connect(sfx); }
  // Açık alan yankısı
  const ir = ac.createBuffer(2, n * 1.3, n); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (R() * 2 - 1) * (1 - i / d.length) ** 3.2 * (i < 600 ? i / 600 : 1); }
  rev = ac.createConvolver(); rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = 0.2; rev.connect(rg).connect(sfx); const mr = ac.createConvolver(); mr.buffer = ir; const mg = ac.createGain(); mg.gain.value = 0.35; mus.mr = mr; mr.connect(mg).connect(mus);
  // Sürekli ortam sesleri: rüzgâr ve su
  for (const [k, t, f, q] of [['wind', 'bandpass', 420, 0.5], ['water', 'bandpass', 900, 0.35], ['fire', 'lowpass', 260, 0.4]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = brown; s.loop = true; b.type = t; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(bed); s.start(0, R() * 2); amb[k] = g; amb[k + 'F'] = b; }
  setVol(vol);
}
export function setVol(v) { Object.assign(vol, v); if (ac) { sfx.gain.value = vol.sfx * 0.85; mus.gain.value = vol.mus * 0.3; } }
export const setMood = (m) => { mood = m; };
export const suspend = (on) => { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); };
// Kamera hedefi, zemin ve çevre (her birkaç karede bir çağrılır). water ve fire: 0-1 yakınlık
export function listen(x, z, surface, a, water, fire) {
  lx = x; lz = z; surf = surface; air = a; if (!ac) return; const t = ac.currentTime; amb.wind.gain.setTargetAtTime(({ snow: 0.4, dust: 0.26, ember: 0.24 }[a] ?? 0.1) * (0.7 + 0.5 * Math.sin(t * 0.4) * Math.sin(t * 0.23)), t, 0.5); amb.windF.frequency.setTargetAtTime(380 + 200 * Math.sin(t * 0.31), t, 0.6); amb.water.gain.setTargetAtTime(water * 0.34, t, 0.4); amb.fire.gain.setTargetAtTime(fire * 0.5, t, 0.4);
}

// ---------- Yapı taşları ----------
function bus(g = 1, pan = 0, wet = 0.5) { const a = ac.createGain(); a.gain.value = g; let o = a; if (ac.createStereoPanner && Math.abs(pan) > 0.04) { o = ac.createStereoPanner(); o.pan.value = pan; a.connect(o); } o.connect(bed); if (wet) { const w = ac.createGain(); w.gain.value = wet; o.connect(w).connect(rev); } return a; }
function env(g, t, d, a, hold = 0) { const e = ac.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + a); if (hold) e.gain.setValueAtTime(g, t + a + hold); e.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + d); return e; }
const now = () => ac.currentTime + shift, go = (s, t, d) => { if (cur) cur.end = Math.max(cur.end, t + d); live++; s.onended = () => live--; s.stop(t + d + 0.03); };
// Ton: f [başlangıç, ..., bitiş]
function tone(o, f, d, g = 0.3, type = 'sine', dl = 0, a = 0.003) { if (pt !== 1) f = f.map((v) => v * pt); const t = now() + dl, s = ac.createOscillator(); s.type = type; s.frequency.setValueAtTime(f[0], t); f.slice(1).forEach((v, i) => s.frequency.exponentialRampToValueAtTime(Math.max(18, v), t + d * (i + 1) / (f.length - 1))); s.connect(env(g, t, d, a)).connect(o); s.start(t); go(s, t, d + a); }
function hiss(o, f0, f1, d, g = 0.3, q = 1, type = 'bandpass', dl = 0, a = 0.002, src = white) { const t = now() + dl, s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = src; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d + a); const e = env(g, t, d, a); s.connect(f).connect(e).connect(o); s.start(t, R() * 1); go(s, t, d + a); }
const ping = (o, f, d, g, dl = 0, P = [1, 2.76, 5.4]) => P.forEach((p, i) => tone(o, [f * p, f * p * 0.995], d / (i + 1), g / (i * 1.3 + 1), 'sine', dl));
const clicks = (o, n, f, gap, g, q = 7, dl = 0) => { let t = dl; for (let i = 0; i < n; i++) { hiss(o, f * rr(0.75, 1.3), f * 0.8, 0.028, g * rr(0.6, 1), q, 'bandpass', t); t += gap * rr(0.6, 1.5); } };
// Gırtlak sesi: iki testere dişi + nefes, titreme ve formant süzgeçleri
function voice(o, { f, d, form, g = 0.5, am = 0, dep = 0.5, breath = 0.15, a = 0.015, dl = 0, type = 'sawtooth', drive = 0 }) {
  if (pt !== 1) { f = f.map((v) => v * pt); const q = Math.sqrt(pt); form = form.map(([a, b, c]) => [a * q, b, c]); }
  const t = now() + dl, mix = ac.createGain(), e = env(g, t, d * 0.55, a, d * 0.45); let into = mix;
  if (drive) { const w = ac.createWaveShaper(), c = new Float32Array(257); for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * drive); w.curve = c; mix.connect(w); into = w; }
  for (const [k, v] of [[1, 0.6], [1.012, 0.4], [0.5, 0.35]]) { const s = ac.createOscillator(), l = ac.createGain(); l.gain.value = v; s.type = type; const j = rr(0.97, 1.03) * k; s.frequency.setValueAtTime(f[0] * j, t); f.slice(1).forEach((q, i) => s.frequency.linearRampToValueAtTime(q * j, t + d * (i + 1) / (f.length - 1))); s.connect(l).connect(mix); s.start(t); go(s, t, d + a); }
  if (breath) { const s = ac.createBufferSource(), l = ac.createGain(); s.buffer = white; l.gain.value = breath; s.connect(l).connect(mix); s.start(t, R()); go(s, t, d + a); }
  let out = into; if (am) { const m = ac.createGain(), s = ac.createOscillator(), l = ac.createGain(); m.gain.value = 1 - dep / 2; l.gain.value = dep / 2; s.type = 'triangle'; s.frequency.value = am * rr(0.9, 1.1); s.connect(l).connect(m.gain); s.start(t); go(s, t, d + a); into.connect(m); out = m; }
  for (const [q, w, v] of form) { const b = ac.createBiquadFilter(), l = ac.createGain(); b.type = 'bandpass'; b.frequency.value = q * rr(0.95, 1.05); b.Q.value = w; l.gain.value = v; out.connect(b).connect(l).connect(e); } e.connect(o);
}

// ---------- Yaratık sesleri: idle, aggro, atk, hurt, die ----------
const BIG = [[180, 1.2, 1.6], [420, 2, 1.2], [900, 2.5, 0.6]], DOG = [[380, 1.5, 1.4], [950, 2.5, 1], [2300, 3, 0.4]], AH = [[720, 4, 1.4], [1180, 5, 1], [2600, 6, 0.5]], EH = [[520, 4, 1.4], [1800, 5, 0.9], [2700, 6, 0.4]], UH = [[600, 4, 1.4], [950, 5, 1], [2400, 6, 0.35]];
const dog = (o, a, p) => ({
  idle: () => (R() < 0.3 ? voice(o, { f: [300 * p, 480 * p, 500 * p, 430 * p], d: 1.7, form: [[500 * p, 2, 1.4], [1000 * p, 3, 0.5]], g: 0.28, breath: 0.05, a: 0.2, type: 'triangle' }) : voice(o, { f: [82 * p, 74 * p], d: 0.7, form: DOG, g: 0.3, am: 27, dep: 0.9, a: 0.1 })),
  aggro: () => { voice(o, { f: [95 * p, 120 * p, 88 * p], d: 0.6, form: DOG, g: 0.6, am: 31, dep: 0.9, drive: 2 }); voice(o, { f: [260 * p, 380 * p, 170 * p], d: 0.15, form: DOG, g: 0.8, breath: 0.4, dl: 0.55, drive: 2 }); },
  atk: () => { voice(o, { f: [210 * p, 330 * p, 140 * p], d: 0.17, form: DOG, g: 0.9, breath: 0.45, am: 45, dep: 0.5, drive: 2.5 }); hiss(o, 3200, 1800, 0.03, 0.5, 3, 'bandpass', 0.15); },
  hurt: () => voice(o, { f: [640 * p, 900 * p, 480 * p], d: 0.18, form: [[900 * p, 2, 1.4], [2000 * p, 3, 0.7]], g: 0.6, breath: 0.08, type: 'triangle' }),
  die: () => voice(o, { f: [760 * p, 620 * p, 420 * p, 200 * p], d: 0.75, form: [[800 * p, 2, 1.4], [1700 * p, 3, 0.6]], g: 0.6, breath: 0.12, am: 11, dep: 0.4, type: 'triangle' }),
}[a]);
const gob = (o, a, p) => ({
  idle: () => { for (let i = 0; i < 3; i++) voice(o, { f: [290 * p, 210 * p], d: 0.08, form: pick([AH, EH]), g: 0.32, dl: i * 0.13, breath: 0.3 }); },
  aggro: () => { voice(o, { f: [230 * p, 380 * p, 260 * p], d: 0.42, form: AH, g: 0.75, am: 38, dep: 0.5, drive: 2 }); voice(o, { f: [330 * p, 250 * p], d: 0.12, form: EH, g: 0.55, dl: 0.45 }); },
  atk: () => voice(o, { f: [260 * p, 400 * p, 230 * p], d: 0.2, form: AH, g: 0.75, breath: 0.3, drive: 1.8 }),
  hurt: () => voice(o, { f: [420 * p, 260 * p], d: 0.14, form: UH, g: 0.7, breath: 0.25 }),
  die: () => voice(o, { f: [430 * p, 360 * p, 200 * p, 110 * p], d: 0.7, form: AH, g: 0.75, am: 19, dep: 0.5 }),
}[a]);
const rock = (o, a, ice) => { const c = () => ice && ping(o, rr(1500, 2300), 0.5, 0.1); ({
  idle: () => { hiss(o, 150, 260, 0.6, 0.6, 1, 'bandpass', 0, 0.12, brown); clicks(o, 4, 420, 0.13, 0.3, 2); c(); },
  aggro: () => { tone(o, [58, 44, 62, 36], 0.95, 0.75, 'sawtooth', 0, 0.12); hiss(o, 300, 140, 0.9, 1, 0.8, 'bandpass', 0, 0.1, brown); clicks(o, 9, 380, 0.09, 0.4, 2, 0.15); c(); },
  atk: () => { hiss(o, 180, 420, 0.4, 0.9, 1, 'bandpass', 0, 0.15, brown); tone(o, [46, 70], 0.4, 0.5, 'triangle', 0, 0.1); },
  hurt: () => { clicks(o, 3, 520, 0.04, 0.5, 2); c(); }, die: () => { for (let i = 0; i < 6; i++) { tone(o, [rr(70, 120), 34], 0.22, 0.6, 'sine', i * 0.11); hiss(o, rr(400, 900), 160, 0.16, 0.6, 1, 'bandpass', i * 0.11 + 0.02); } if (ice) for (let i = 0; i < 5; i++) ping(o, rr(1400, 3200), 0.4, 0.13, i * 0.09); },
})[a](); };
const bug = (o, a, p) => ({
  idle: () => clicks(o, 7, 4200 * p, 0.045, 0.24, 9), aggro: () => { hiss(o, 3800 * p, 6500 * p, 0.6, 0.4, 1.2, 'bandpass', 0, 0.08); clicks(o, 9, 3300 * p, 0.05, 0.35, 8, 0.1); voice(o, { f: [900 * p, 1300 * p, 700 * p], d: 0.45, form: [[2100 * p, 3, 1], [3600 * p, 4, 0.8]], g: 0.3, am: 55, dep: 1 }); },
  atk: () => { hiss(o, 2600 * p, 6000 * p, 0.2, 0.5, 1.5); clicks(o, 3, 2600 * p, 0.03, 0.5, 6, 0.1); }, hurt: () => voice(o, { f: [1500 * p, 1000 * p], d: 0.14, form: [[2300 * p, 3, 1.2], [4000 * p, 4, 0.8]], g: 0.45, am: 70, dep: 1 }),
  die: () => { voice(o, { f: [1600 * p, 1100 * p, 420 * p], d: 0.7, form: [[2000 * p, 2.5, 1.2], [3600 * p, 4, 0.8]], g: 0.5, am: 48, dep: 1 }); clicks(o, 10, 2400 * p, 0.06, 0.35, 7, 0.15); },
}[a]);
const bones = (o, a, m) => { ({
  idle: () => clicks(o, 5, 1250, 0.07, 0.35, 8), aggro: () => { clicks(o, 10, 1350, 0.045, 0.45, 8); voice(o, { f: [120, 150, 95], d: 0.7, form: [[480, 5, 1.4], [1500, 7, 1]], g: 0.45, breath: 1.2, a: 0.1 }); },
  atk: () => { clicks(o, 3, 1500, 0.035, 0.4, 7); voice(o, { f: [170, 120], d: 0.18, form: EH, g: 0.35, breath: 1.1 }); }, hurt: () => clicks(o, 4, 1050, 0.03, 0.6, 6), die: () => { let t = 0; for (let i = 0; i < 13; i++) { tone(o, [rr(500, 1100), rr(300, 500)], 0.05, 0.35, 'triangle', t); hiss(o, rr(900, 1900), 900, 0.035, 0.5, 6, 'bandpass', t); t += 0.03 + i * 0.008; } },
})[a](); if (m && a !== 'hurt') ping(o, 620, 0.7, 0.1, 0.05, [1, 1.5, 2.02]); };
const roar = (o, p, d = 1.3) => { voice(o, { f: [62 * p, 105 * p, 92 * p, 46 * p], d, form: BIG, g: 1, am: 24, dep: 0.7, breath: 0.5, a: 0.1, drive: 3 }); voice(o, { f: [150 * p, 260 * p, 190 * p, 100 * p], d: d * 0.9, form: AH, g: 0.45, am: 37, dep: 0.8, a: 0.12, drive: 2.5 }); tone(o, [48, 30], d, 0.5, 'sine', 0, 0.1); };
const man = (o, a, k) => { const F = { idle: [[118, 104], 0.25, UH], aggro: [[150, 235, 190], 0.42, AH], atk: [[170, 220, 120], 0.2, AH], hurt: [[205, 150], 0.13, UH], die: [[210, 170, 85], 0.7, AH] }[a]; voice(o, { f: F[0].map((f) => f * k * rr(0.95, 1.06)), d: F[1], form: F[2], g: 0.62, breath: 0.45, am: a === 'aggro' ? 30 : 0, dep: 0.35 }); };
const toad = (o, a, k) => { const n = { idle: 2, aggro: 3, atk: 1, hurt: 1, die: 4 }[a]; for (let i = 0; i < n; i++) voice(o, { f: [82 * k, (a === 'hurt' ? 190 : 122) * k, 70 * k], d: a === 'hurt' ? 0.12 : 0.3, form: [[360 * k + 60, 3, 1.7], [980 * k, 4, 0.9]], g: 0.7, am: 27, dep: 0.95, breath: 0.2, dl: i * 0.34 }); if (a === 'atk') hiss(o, 700, 200, 0.2, 0.5, 0.8, 'lowpass'); };
const MOB = {
  boar: (o, a) => ({ idle: () => { for (let i = 0; i < 2; i++) voice(o, { f: [98, 72], d: 0.12, form: [[330, 2, 1.5], [820, 3, 0.8]], g: 0.45, am: 36, dep: 0.9, breath: 0.4, dl: i * 0.2 }); }, aggro: () => { voice(o, { f: [130, 90], d: 0.25, form: [[380, 2, 1.5], [900, 3, 0.8]], g: 0.7, am: 34, dep: 0.9, breath: 0.4 }); voice(o, { f: [520, 880, 700], d: 0.35, form: [[1250, 3, 1.3], [2700, 4, 0.8]], g: 0.5, am: 26, dep: 0.4, dl: 0.25 }); }, atk: () => voice(o, { f: [150, 210, 110], d: 0.26, form: [[420, 2, 1.5], [1100, 3, 0.8]], g: 0.8, am: 40, dep: 0.8, breath: 0.5, drive: 2 }), hurt: () => voice(o, { f: [760, 980, 560], d: 0.2, form: [[1300, 3, 1.3], [2900, 4, 0.9]], g: 0.55, am: 30, dep: 0.3 }), die: () => voice(o, { f: [900, 1050, 600, 240], d: 0.8, form: [[1200, 2.5, 1.3], [2700, 4, 0.9]], g: 0.6, am: 23, dep: 0.5 }) }[a]()),
  wolf: (o, a) => dog(o, a, 1)(), frostw: (o, a) => { dog(o, a, 0.84)(); if (a !== 'hurt') hiss(o, 5000, 7500, 0.5, 0.09, 1, 'highpass', 0, 0.1); }, alpha: (o, a) => dog(o, a, 0.62)(),
  crab: (o, a) => { a === 'hurt' ? clicks(o, 3, 1500, 0.03, 0.5, 4) : clicks(o, a === 'die' ? 12 : 6, a === 'atk' ? 1700 : 2300, 0.06, 0.45, 6); if (a !== 'idle') for (let i = 0; i < 4; i++) tone(o, [rr(300, 480), rr(700, 1000)], 0.06, 0.16, 'sine', i * 0.07); },
  scout: (o, a) => gob(o, a, 1.15)(), guard: (o, a) => gob(o, a, 0.85)(), shaman: (o, a) => { gob(o, a, 1)(); if (a !== 'hurt') ping(o, 480, 0.6, 0.09, 0.05, [1, 1.33, 2]); }, chief: (o, a) => (a === 'aggro' ? (roar(o, 1.35, 1), gob(o, a, 0.55)()) : gob(o, a, 0.52)()),
  shroom: (o, a) => ({ idle: () => tone(o, [420, 620, 500], 0.14, 0.24, 'sine'), aggro: () => { tone(o, [420, 900], 0.12, 0.35, 'triangle'); tone(o, [520, 1100], 0.12, 0.35, 'triangle', 0.14); }, atk: () => { tone(o, [260, 520], 0.2, 0.35, 'sine'); hiss(o, 700, 2200, 0.45, 0.5, 0.7, 'bandpass', 0.1, 0.06); }, hurt: () => tone(o, [950, 520], 0.1, 0.4, 'triangle'), die: () => { tone(o, [900, 700, 160], 0.6, 0.4, 'triangle'); hiss(o, 1800, 300, 0.6, 0.45, 0.7); } }[a]()),
  skel: (o, a) => bones(o, a), skelm: (o, a) => bones(o, a, 1), spider: (o, a) => bug(o, a, 1)(), queen: (o, a) => (a === 'aggro' ? (roar(o, 1.6, 1), bug(o, a, 0.6)()) : bug(o, a, 0.58)()), golem: (o, a) => rock(o, a), iceg: (o, a) => rock(o, a, 1),
  imp: (o, a) => { gob(o, a, 1.55)(); if (a === 'atk' || a === 'aggro') hiss(o, 500, 1700, 0.35, 0.4, 0.8, 'bandpass', 0, 0.06); clicks(o, 3, 2600, 0.06, 0.15, 3); }, lord: (o, a) => { if (a === 'aggro' || a === 'die') roar(o, 0.95); else gob(o, a, 0.42)(); hiss(o, 260, 800, 0.5, 0.4, 0.7, 'bandpass', 0, 0.1); },
  boss: (o, a) => { if (a === 'hurt') { tone(o, [150, 90], 0.12, 0.4, 'triangle'); clicks(o, 3, 700, 0.04, 0.5, 4); } else { roar(o, a === 'atk' ? 0.8 : 0.66, a === 'atk' ? 0.6 : 1.7); for (let i = 0; i < 4; i++) tone(o, [rr(180, 300), rr(120, 200)], 0.16, 0.13, 'sawtooth', i * 0.16); } },
  // Yağmacılar insan sesiyle bağırır, okçu daha ince
  bandit: (o, a) => man(o, a, 1), archer: (o, a) => man(o, a, 1.22),
  leech: (o, a) => { if (a === 'hurt') { tone(o, [340, 130], 0.12, 0.5, 'sine'); hiss(o, 1600, 500, 0.1, 0.5, 1.2); return; } for (let i = 0; i < (a === 'idle' ? 2 : 4); i++) { tone(o, [rr(130, 200), rr(300, 420), rr(110, 160)], 0.13, 0.36, 'sine', i * 0.1); hiss(o, 500, 1500, 0.09, 0.45, 3, 'bandpass', i * 0.1 + 0.03, 0.03); } if (a === 'die') hiss(o, 1200, 180, 0.6, 0.6, 0.8, 'lowpass', 0.3); },
  toad: (o, a) => toad(o, a, 1), king: (o, a) => { if (a === 'aggro' || a === 'die') roar(o, 0.8, 1.2); toad(o, a, 0.52); },
  drowned: (o, a) => { voice(o, { f: a === 'hurt' ? [150, 110] : [92, 118, 74], d: a === 'hurt' ? 0.14 : a === 'die' ? 0.9 : 0.55, form: [[300, 2.2, 1.6], [640, 3, 0.9]], g: 0.6, am: 11, dep: 0.8, breath: 0.6 }); for (let i = 0; i < (a === 'hurt' ? 2 : 5); i++) tone(o, [rr(240, 380), rr(480, 760)], 0.06, 0.16, 'sine', rr(0, 0.5)); if (a === 'atk') metal(o, 520, 0.08, 0.2); },
  witch: (o, a) => { if (a === 'hurt') return voice(o, { f: [520, 390], d: 0.13, form: [[900, 3, 1.4], [2300, 4, 0.9]], g: 0.5, breath: 0.4 }); for (let i = 0; i < (a === 'idle' ? 3 : 5); i++) voice(o, { f: [430 - i * 26, 350 - i * 24], d: 0.09, form: [[820, 3, 1.4], [2100, 4, 0.9]], g: 0.45, breath: 0.45, dl: i * 0.115 }); if (a === 'die') hiss(o, 3000, 300, 0.8, 0.4, 0.8, 'bandpass', 0.3); },
  root: (o, a) => { for (let i = 0; i < (a === 'hurt' ? 2 : 5); i++) tone(o, [rr(150, 260), rr(90, 150)], 0.14, 0.2, 'sawtooth', i * rr(0.08, 0.15)); clicks(o, a === 'die' ? 12 : 4, 800, 0.07, 0.45, 4); if (a !== 'hurt') voice(o, { f: [64, 88, 52], d: a === 'die' ? 1.1 : 0.7, form: [[210, 2, 1.8], [470, 3, 0.8]], g: 0.6, am: 19, dep: 0.7, breath: 0.4 }); },
  wisp: (o, a) => { ({ hurt: [[1500, 0.3]], idle: [[660, 0.9], [990, 1.1]], aggro: [[520, 0.8], [780, 1], [1175, 1.1]], atk: [[880, 0.5], [1320, 0.7]], die: [[1400, 0.6], [930, 0.9], [620, 1.4]] })[a].forEach(([f, d], i) => ping(o, f * rr(0.98, 1.02), d, 0.17, i * 0.12, [1, 1.5, 2.76])); if (a !== 'hurt') hiss(o, 2600, 5200, 0.7, 0.16, 2, 'bandpass', 0, 0.25); },
  bat: (o, a) => { for (let i = 0; i < (a === 'hurt' ? 1 : a === 'idle' ? 2 : 4); i++) tone(o, [rr(2300, 3000), rr(3300, 4100), rr(2100, 2600)], 0.07, 0.17, 'triangle', i * 0.085); if (a !== 'hurt') for (let i = 0; i < 3; i++) hiss(o, 300, 800, 0.08, 0.4, 0.8, 'lowpass', i * 0.12, 0.03); },
  shadow: (o, a) => { if (a === 'hurt') return hiss(o, 900, 2600, 0.14, 0.6, 3); for (let i = 0; i < 3; i++) hiss(o, rr(700, 1300), rr(1800, 3200), 0.2, 0.42, 5, 'bandpass', i * 0.13, 0.07); voice(o, { f: a === 'die' ? [180, 60] : [105, 150, 88], d: a === 'die' ? 0.8 : 0.4, form: [[420, 3, 1], [1500, 5, 1.1]], g: 0.35, breath: 1.1 }); },
  stag: (o, a) => { if (a === 'hurt') return ping(o, rr(900, 1200), 0.4, 0.2); voice(o, { f: a === 'die' ? [420, 260, 120] : [240, 470, 380], d: a === 'idle' ? 0.5 : 1, form: [[620, 2.5, 1.5], [1500, 3.5, 0.9]], g: 0.55, breath: 0.4 }); [1, 1.5, 2].forEach((m, i) => ping(o, 740 * m, 0.9, 0.09, i * 0.07)); },
  warden: (o, a) => { rock(o, a, 1); if (a !== 'hurt') { roar(o, 0.72, a === 'atk' ? 0.6 : 1.5); [1, 1.34, 1.78].forEach((m, i) => ping(o, 510 * m, 0.9, 0.12, i * 0.09)); } },
  echo: (o, a) => { if (a === 'hurt') { metal(o, 340, 0.15, 0.25); return voice(o, { f: [130, 95], d: 0.16, form: UH, g: 0.6, breath: 0.6 }); } [0, 0.09, 0.2].forEach((dl, i) => voice(o, { f: a === 'die' ? [150, 90, 45] : [100, 155, 84], d: a === 'atk' ? 0.35 : 1, form: i % 2 ? UH : AH, g: 0.55 / (i + 1), breath: 0.7, dl })); hiss(o, 220, 900, 0.8, 0.35, 0.8, 'bandpass', 0, 0.2); },
  rift: (o, a) => { ping(o, a === 'die' ? 220 : rr(260, 380), a === 'die' ? 1.8 : 0.6, 0.28, 0, [1, 1.41, 2.1]); hiss(o, 300, a === 'die' ? 4000 : 1200, a === 'die' ? 1 : 0.3, 0.5, 0.8, 'bandpass', 0, 0.1); },
  stone: (o, a) => { ping(o, a === 'die' ? 420 : rr(700, 1000), a === 'die' ? 1.6 : 0.6, 0.25); if (a === 'die') for (let i = 0; i < 9; i++) ping(o, rr(900, 3000), 0.5, 0.12, i * 0.06); },
};

// ---------- Vuruş sesleri: yüzeye göre ----------
const thud = (o, f, g, d = 0.13) => tone(o, [f * rr(0.92, 1.08), f * 0.36], d, g, 'triangle'), metal = (o, f, g, d = 0.3) => [1, 1.58, 2.41, 3.6].forEach((p, i) => tone(o, [f * p * rr(0.99, 1.01), f * p * 0.99], d / (1 + i * 0.6), g / (1 + i * 0.7), i ? 'sine' : 'triangle'));
const HIT = {
  flesh: (o) => { thud(o, 165, 0.8); hiss(o, 2600, 500, 0.07, 0.75, 0.7); hiss(o, 5200, 3000, 0.04, 0.35, 1); hiss(o, 600, 260, 0.1, 0.6, 1.4, 'bandpass', 0.015); },
  armor: (o) => { thud(o, 190, 0.6); metal(o, rr(880, 1050), 0.24, 0.32); hiss(o, 4200, 2000, 0.05, 0.6, 1); },
  shell: (o) => { thud(o, 240, 0.6, 0.09); hiss(o, 1900, 900, 0.06, 0.9, 2.5); clicks(o, 3, 2400, 0.03, 0.4, 5, 0.02); },
  bone: (o) => { thud(o, 210, 0.5, 0.08); tone(o, [1150, 780], 0.05, 0.4, 'triangle'); hiss(o, 1500, 1100, 0.05, 0.8, 4); clicks(o, 2, 1800, 0.035, 0.45, 7, 0.03); },
  stone: (o) => { thud(o, 120, 0.9, 0.17); hiss(o, 1100, 420, 0.1, 0.9, 1); clicks(o, 4, 900, 0.03, 0.4, 2, 0.03); metal(o, 1500, 0.07, 0.12); },
  soft: (o) => { tone(o, [300, 120], 0.13, 0.7, 'sine'); hiss(o, 900, 300, 0.12, 0.7, 0.7, 'lowpass'); },
  wood: (o) => { tone(o, [260, 165], 0.1, 0.8, 'triangle'); hiss(o, 1400, 600, 0.07, 0.8, 1.6); clicks(o, 2, 1100, 0.04, 0.4, 4, 0.03); },
  crystal: (o) => { thud(o, 180, 0.6); ping(o, rr(1050, 1500), 0.55, 0.22); hiss(o, 6000, 4000, 0.06, 0.4, 1); },
};
const STEP = { grass: (o) => hiss(o, 900, 500, 0.07, 0.2, 0.8), dirt: (o) => { hiss(o, 420, 200, 0.06, 0.32, 0.8); thud(o, 90, 0.12, 0.06); }, wood: (o) => { thud(o, 190, 0.28, 0.07); hiss(o, 700, 400, 0.04, 0.18, 2); }, snow: (o) => { hiss(o, 2200, 1300, 0.1, 0.24, 1.2); clicks(o, 2, 1800, 0.03, 0.1, 3); }, stone: (o) => { hiss(o, 1500, 900, 0.04, 0.28, 1.6); thud(o, 140, 0.14, 0.05); } };
const hero = (o, f, d, g = 0.5, form = AH) => voice(o, { f, d, form, g, breath: 0.35 });
const FX = {
  crit: (o) => { tone(o, [95, 34], 0.34, 0.95, 'sine'); hiss(o, 7000, 2500, 0.12, 0.6, 0.8); metal(o, 1300, 0.16, 0.4); },
  finish: (o) => { tone(o, [82, 30], 0.42, 1, 'sine'); hiss(o, 1800, 220, 0.24, 0.8, 0.7, 'lowpass'); },
  parry: (o) => { metal(o, 1180, 0.34, 0.9); hiss(o, 7000, 4500, 0.09, 0.5, 1); tone(o, [110, 48], 0.25, 0.7); ping(o, 1760, 0.8, 0.14, 0.03); },
    dodge: (o) => { hiss(o, 350, 1500, 0.17, 0.42, 0.7, 'bandpass', 0, 0.06); hiss(o, 700, 300, 0.09, 0.3, 0.8, 'lowpass', 0.2); },
  perfect: (o) => { tone(o, [660, 990], 0.22, 0.3); tone(o, [990, 1480], 0.3, 0.2, 'sine', 0.06); hiss(o, 1500, 6000, 0.35, 0.2, 0.8, 'bandpass', 0, 0.1); },
  warn: (o) => tone(o, [560, 520], 0.09, 0.12, 'triangle'), bigwarn: (o) => { tone(o, [92, 130], 0.5, 0.4, 'sawtooth', 0, 0.2); tone(o, [620, 600], 0.12, 0.13, 'square'); tone(o, [620, 600], 0.12, 0.13, 'square', 0.16); },
  slam: (o) => { tone(o, [105, 28], 0.6, 1, 'sine'); hiss(o, 700, 80, 0.5, 0.9, 0.6, 'lowpass'); clicks(o, 6, 600, 0.05, 0.35, 2, 0.08); },
  cast: (o) => { tone(o, [320, 900], 0.3, 0.22, 'triangle', 0, 0.05); hiss(o, 1200, 4500, 0.3, 0.3, 1, 'bandpass', 0, 0.08); }, fire: (o) => { hiss(o, 300, 1500, 0.4, 0.75, 0.6, 'bandpass', 0, 0.04); tone(o, [140, 60], 0.3, 0.4, 'sawtooth'); }, spit: (o) => { hiss(o, 2800, 900, 0.14, 0.6, 1.4); tone(o, [500, 200], 0.1, 0.3); }, puff: (o) => hiss(o, 1500, 350, 0.55, 0.6, 0.6, 'bandpass', 0, 0.05),
  coin: (o) => { ping(o, rr(1900, 2200), 0.22, 0.14); ping(o, rr(2500, 2900), 0.28, 0.12, 0.06); }, item: (o) => [523, 659, 784].forEach((f, i) => ping(o, f, 0.4, 0.2, i * 0.07, [1, 2, 3.01])), rare: (o) => { [523, 659, 784, 1046, 1318].forEach((f, i) => ping(o, f, 0.8, 0.2, i * 0.08, [1, 2, 3.01])); hiss(o, 3000, 9000, 0.7, 0.14, 0.8, 'highpass', 0, 0.2); },
  equip: (o) => { metal(o, 760, 0.14, 0.2); hiss(o, 900, 400, 0.12, 0.45, 0.8); thud(o, 140, 0.4); }, level: (o) => { [392, 523, 659, 784, 1046].forEach((f, i) => { ping(o, f, 0.9, 0.2, i * 0.09, [1, 2, 3.01]); tone(o, [f / 2, f / 2], 0.6, 0.14, 'triangle', i * 0.09); }); hiss(o, 1000, 8000, 0.9, 0.2, 0.7, 'bandpass', 0, 0.4); }, quest: (o) => [440, 554, 659, 880].forEach((f, i) => ping(o, f, 0.7, 0.22, i * 0.11, [1, 2, 3.01])),
  potion: (o) => { for (let i = 0; i < 4; i++) tone(o, [rr(260, 420), rr(500, 800)], 0.08, 0.3, 'sine', i * 0.09); ping(o, 880, 0.6, 0.12, 0.35, [1, 2]); }, skill: (o) => { tone(o, [240, 900], 0.3, 0.2, 'sawtooth'); hiss(o, 800, 5000, 0.35, 0.5, 0.8); hero(o, [170, 240, 150], 0.22, 0.5); },
  ult: (o) => { tone(o, [80, 640], 0.45, 0.3, 'sawtooth', 0, 0.1); tone(o, [70, 24], 1.2, 1, 'sine', 0.45); hiss(o, 5000, 150, 1.1, 0.9, 0.5, 'lowpass', 0.45); for (let i = 0; i < 6; i++) ping(o, rr(800, 2400), 0.8, 0.1, 0.47 + i * 0.04); hero(o, [150, 260, 180], 0.5, 0.6); },
  smith: (o) => { const b = shift; [0, 0.26, 0.52].forEach((d, i) => { shift = b + d; metal(o, 880 + i * 40, 0.35, 0.6); thud(o, 170, 0.6); hiss(o, 5000, 3000, 0.05, 0.5, 1); }); shift = b; }, ui: (o) => { tone(o, [620, 700], 0.05, 0.14, 'triangle'); hiss(o, 2500, 2000, 0.02, 0.1, 2); }, no: (o) => tone(o, [170, 140], 0.14, 0.16, 'square'), dead: (o) => { hero(o, [200, 170, 90], 0.8, 0.8); [330, 277, 220, 165].forEach((f, i) => tone(o, [f, f * 0.97], 0.8, 0.22, 'triangle', 0.3 + i * 0.22, 0.03)); }, zone: (o) => [294, 440, 587].forEach((f, i) => ping(o, f, 1.4, 0.13, i * 0.16, [1, 2, 3.01])), portal: (o) => { tone(o, [180, 900], 0.8, 0.25, 'sine', 0, 0.2); hiss(o, 600, 7000, 0.9, 0.4, 0.8, 'bandpass', 0, 0.4); [659, 880, 1318].forEach((f, i) => ping(o, f, 1, 0.15, 0.5 + i * 0.08)); },
};
// ---------- Kahramanın silahı ----------
// f: savuruşun perdesi (hafif kılıç tiz, ağır kılıç pes), len: süresi, ring: çeliğin çınlaması, el: silahın özü
const WPN = { eski_kilic: { f: 1, ring: 0.35 }, avci_kilici: { f: 1.22, len: 0.88, ring: 0.5 }, goblin_satiri: { f: 0.82, len: 1.08, ring: 0.3 }, sef_kilici: { f: 0.68, len: 1.25, ring: 0.6 }, kemik_kilic: { f: 0.95, el: 'bone' }, buz_kilici: { f: 1.08, ring: 0.3, el: 'ice' }, kor_kilici: { f: 0.8, len: 1.15, ring: 0.3, el: 'fire' }, kristal_kilic: { f: 1.12, ring: 0.3, el: 'crystal' } };
const EL = {
  ice: (o, g) => { for (let i = 0; i < 3; i++) ping(o, rr(2300, 3600), 0.28, 0.07 * g, i * 0.03); }, crystal: (o, g) => { ping(o, rr(1300, 1500), 0.4, 0.09 * g, 0, [1, 1.5, 2.02]); }, bone: (o, g) => { tone(o, [620, 860, 540], 0.14, 0.12 * g, 'triangle', 0, 0.04); },
  fire: (o, g) => { hiss(o, 380, 1500, 0.22, 0.4 * g, 0.7, 'bandpass', 0, 0.05); clicks(o, 3, 2400, 0.04, 0.2 * g, 3, 0.06); },
};
const STEPF = [1, 1.14, 0.9, 0.78];
function swingS(o, w, n, big) {
  const W = WPN[w] || WPN.eski_kilic, f = W.f * STEPF[n % 4] * rr(0.95, 1.05), L = W.len || 1;
  if (big) { hiss(o, 240 * f, 1500 * f, 0.2 * L, 0.75, 1, 'bandpass', 0, 0.1); hiss(o, 1700 * f, 500, 0.16, 0.4, 1.2, 'bandpass', 0.13); tone(o, [70, 110, 50], 0.3, 0.3, 'sine', 0, 0.08); }
  else { hiss(o, 500 * f, 2600 * f, 0.09 * L, 0.42, 1.3, 'bandpass', 0, 0.045); hiss(o, 2600 * f, 1100 * f, 0.07 * L, 0.24, 1.5, 'bandpass', 0.07, 0.01); }
  if (W.ring) metal(o, 2050 * f, 0.03 * W.ring * (big ? 1.6 : 1), 0.22); if (W.el) EL[W.el](o, big ? 1.4 : 0.9);
  // Nefes: ilk vuruş sessiz, kombo ilerledikçe zorlanma duyulur
  if (big) hero(o, pick([[150, 210, 120], [165, 225, 130], [140, 190, 105]]), 0.24, 0.5); else if (n === 2) hero(o, pick([[170, 200, 130], [160, 185, 125]]), 0.13, 0.32, EH); else if (n === 1 && R() < 0.4) hero(o, [165, 125], 0.09, 0.22, UH);
}
// ---------- Yaratığın darbesi: ağız, pençe, boynuz, silah ----------
const STRIKE = {
  bite: (o) => { hiss(o, 900, 2600, 0.07, 0.35, 1.2, 'bandpass', 0, 0.03); for (const d of [0.05, 0.13]) { tone(o, [420, 150], 0.04, 0.5, 'triangle', d); hiss(o, 2700, 1500, 0.025, 0.7, 3, 'bandpass', d); } },
  claw: (o) => { for (let i = 0; i < 3; i++) hiss(o, rr(2300, 2900), 5200, 0.06, 0.42, 2.2, 'bandpass', i * 0.028, 0.012); hiss(o, 700, 1700, 0.1, 0.3, 1, 'bandpass', 0, 0.03); },
  tusk: (o) => { hiss(o, 260, 900, 0.14, 0.6, 0.9, 'bandpass', 0, 0.05); tone(o, [130, 60], 0.12, 0.6, 'triangle', 0.05); },
  pinch: (o) => { for (const d of [0, 0.075]) { tone(o, [980, 520], 0.035, 0.5, 'triangle', d); hiss(o, 2100, 1300, 0.03, 0.75, 4, 'bandpass', d); } },
  blade: (o) => { hiss(o, 700, 3000, 0.08, 0.42, 1.6, 'bandpass', 0, 0.04); metal(o, 1650 * pt, 0.06, 0.2); },
  rust: (o) => { hiss(o, 520, 1900, 0.11, 0.45, 1.3, 'bandpass', 0, 0.05); metal(o, 900 * pt, 0.05, 0.14); clicks(o, 3, 1500, 0.03, 0.25, 6, 0.04); },
  stab: (o) => { hiss(o, 1300, 4400, 0.055, 0.5, 2.4, 'bandpass', 0, 0.025); tone(o, [900, 1500], 0.04, 0.06, 'triangle', 0.02); },
  staff: (o) => { hiss(o, 380, 1300, 0.12, 0.5, 1.1, 'bandpass', 0, 0.05); tone(o, [300, 190], 0.07, 0.3, 'triangle', 0.06); },
  sting: (o) => { hiss(o, 3000, 6500, 0.09, 0.4, 2); clicks(o, 3, 3100, 0.025, 0.5, 8, 0.03); },
  suck: (o) => { tone(o, [210, 520, 160], 0.16, 0.5, 'sine', 0, 0.03); hiss(o, 600, 1900, 0.1, 0.5, 2.4, 'bandpass', 0.02, 0.05); },
  tongue: (o) => { tone(o, [150, 480], 0.09, 0.5, 'sine', 0, 0.02); hiss(o, 900, 2600, 0.05, 0.6, 1.4, 'bandpass', 0.07); thud(o, 200, 0.5, 0.07); },
  dark: (o) => { hiss(o, 420, 3200, 0.16, 0.5, 2.4, 'bandpass', 0, 0.13); tone(o, [240, 90], 0.16, 0.3, 'sawtooth', 0.08); },
  wing: (o) => { for (let i = 0; i < 2; i++) hiss(o, 320, 900, 0.07, 0.6, 0.8, 'lowpass', i * 0.09, 0.03); hiss(o, 1500, 3800, 0.1, 0.3, 1.8, 'bandpass', 0.03, 0.05); },
  great: (o) => { hiss(o, 170, 950, 0.24, 0.9, 0.9, 'bandpass', 0, 0.12); hiss(o, 1200, 380, 0.16, 0.4, 1, 'bandpass', 0.16); tone(o, [62, 96, 44], 0.32, 0.45, 'sine', 0, 0.08); },
};
const HAND = { boar: 'tusk', stag: 'tusk', wolf: 'bite', frostw: 'bite', alpha: 'bite', crab: 'pinch', scout: 'stab', guard: 'blade', shaman: 'staff', skel: 'rust', skelm: 'staff', spider: 'sting', queen: 'sting', imp: 'claw', bandit: 'blade', archer: 'stab', leech: 'suck', toad: 'tongue', king: 'tongue', drowned: 'rust', witch: 'staff', bat: 'wing', shadow: 'dark', echo: 'dark' };
const kindOf = (k, at) => (at === 'claw' && k !== 'bat' ? 'claw' : HAND[k] || 'great');
// ---------- Kahramanın yediği darbe ----------
const WOUND = {
  cut: (o) => { hiss(o, 3600, 1500, 0.06, 0.8, 1.2); metal(o, 1150, 0.07, 0.12); thud(o, 150, 0.6, 0.1); }, rip: (o) => { for (let i = 0; i < 2; i++) hiss(o, 2400, 900, 0.05, 0.75, 1.5, 'bandpass', i * 0.035); thud(o, 140, 0.7, 0.12); }, blunt: (o) => { thud(o, 105, 1, 0.22); hiss(o, 900, 200, 0.12, 0.8, 0.7, 'lowpass'); metal(o, 560, 0.05, 0.12); },
  arrow: (o) => { tone(o, [330, 140], 0.06, 0.8, 'triangle'); hiss(o, 2900, 1100, 0.035, 0.9, 1.4); hiss(o, 420, 200, 0.1, 0.5, 1, 'lowpass', 0.02); }, stone: (o) => { thud(o, 210, 0.9, 0.09); hiss(o, 1500, 700, 0.04, 0.8, 1.6); },
  fire: (o) => { hiss(o, 900, 3800, 0.3, 0.55, 0.8, 'bandpass', 0, 0.02); clicks(o, 5, 2600, 0.035, 0.35, 3, 0.03); thud(o, 120, 0.6, 0.14); }, ice: (o) => { hiss(o, 5200, 2600, 0.09, 0.5, 1); for (let i = 0; i < 4; i++) ping(o, rr(1900, 3400), 0.25, 0.1, i * 0.022); thud(o, 150, 0.5, 0.1); }, poison: (o) => { hiss(o, 1500, 500, 0.16, 0.6, 0.8); for (let i = 0; i < 3; i++) tone(o, [rr(260, 360), rr(560, 800)], 0.06, 0.22, 'sine', i * 0.06); }, magic: (o) => { tone(o, [520, 130], 0.2, 0.4, 'sawtooth'); hiss(o, 2600, 700, 0.14, 0.5, 1); thud(o, 130, 0.5, 0.12); },
};
const TYPE = { blade: 'cut', rust: 'cut', stab: 'cut', dark: 'cut', bite: 'rip', claw: 'rip', sting: 'rip', wing: 'rip' }, OUCH = [[[185, 140], 0.1, UH], [[215, 175, 130], 0.18, AH], [[190, 230, 140], 0.2, EH], [[205, 260, 210, 130], 0.34, AH]];
// ---------- Atılanlar: ok, taş, büyü topları ----------
const CHARGE = { fire: (o) => { hiss(o, 260, 1100, 0.45, 0.4, 0.8, 'bandpass', 0, 0.35); clicks(o, 4, 2200, 0.1, 0.2, 3); }, ice: (o) => { for (let i = 0; i < 4; i++) ping(o, 1100 + i * 260, 0.4, 0.07, i * 0.1); hiss(o, 3000, 6000, 0.4, 0.12, 2, 'bandpass', 0, 0.3); }, poison: (o) => { for (let i = 0; i < 5; i++) tone(o, [rr(170, 260), rr(380, 560)], 0.08, 0.26, 'sine', i * 0.09); }, magic: (o) => { tone(o, [180, 420], 0.5, 0.2, 'triangle', 0, 0.3); tone(o, [271, 630], 0.5, 0.12, 'sine', 0, 0.3); } };
const CAST = { fire: (o) => { hiss(o, 300, 1700, 0.3, 0.75, 0.6, 'bandpass', 0, 0.03); tone(o, [150, 60], 0.24, 0.4, 'sawtooth'); }, ice: (o) => { hiss(o, 1800, 6500, 0.2, 0.4, 1, 'bandpass', 0, 0.03); ping(o, 1650, 0.45, 0.16, 0, [1, 1.5, 2.3]); tone(o, [900, 380], 0.16, 0.16); }, poison: (o) => FX.spit(o), magic: (o) => { tone(o, [320, 980], 0.2, 0.26, 'triangle', 0, 0.02); hiss(o, 900, 4200, 0.22, 0.32, 1, 'bandpass', 0, 0.04); } };
const LAND = { arrow: (o) => { tone(o, [310, 170], 0.07, 0.7, 'triangle'); hiss(o, 1900, 900, 0.03, 0.6, 2); for (let i = 0; i < 4; i++) tone(o, [150, 140], 0.03, 0.2 / (i + 1), 'triangle', 0.04 + i * 0.03); }, stone: (o) => { thud(o, 230, 0.5, 0.06); clicks(o, 3, 1300, 0.05, 0.4, 3, 0.03); }, fire: (o) => { hiss(o, 1400, 300, 0.3, 0.6, 0.7, 'lowpass', 0, 0.01); clicks(o, 3, 2300, 0.05, 0.2, 3); }, ice: (o) => { for (let i = 0; i < 4; i++) ping(o, rr(1700, 3300), 0.24, 0.09, i * 0.025); hiss(o, 4800, 2500, 0.07, 0.4, 1); }, poison: (o) => { tone(o, [260, 90], 0.12, 0.5); hiss(o, 1300, 400, 0.16, 0.5, 0.8, 'lowpass'); }, magic: (o) => { tone(o, [480, 150], 0.18, 0.28, 'triangle'); hiss(o, 2400, 700, 0.14, 0.35, 1); } };
Object.assign(FX, {
  draw: (o) => { tone(o, [105, 150], 0.45, 0.16, 'sawtooth', 0, 0.25); clicks(o, 6, 640, 0.065, 0.3, 5, 0.05); }, // yay geriliyor
  bow: (o) => { tone(o, [210, 128], 0.2, 0.55, 'triangle'); tone(o, [634, 390], 0.07, 0.25, 'triangle'); hiss(o, 1300, 700, 0.03, 0.8, 1.5); hiss(o, 2200, 4600, 0.2, 0.34, 2.2, 'bandpass', 0.02, 0.03); }, // kiriş ve okun havayı yarması
  throw: (o) => { hiss(o, 420, 1900, 0.12, 0.6, 1.2, 'bandpass', 0, 0.06); tone(o, [260, 180], 0.06, 0.2, 'triangle'); },
  flyby: (o) => { hiss(o, 4200, 1500, 0.2, 0.6, 3.5, 'bandpass', 0, 0.05); tone(o, [1500, 900], 0.16, 0.05, 'sine', 0, 0.05); }, // yanından geçen ok
  lunge: (o) => { hiss(o, 260, 1100, 0.18, 0.55, 0.9, 'bandpass', 0, 0.09); hiss(o, 420, 180, 0.1, 0.4, 0.8, 'lowpass'); },
  splat: (o) => { tone(o, [120, 40], 0.26, 0.9); hiss(o, 1100, 220, 0.24, 0.9, 0.7, 'lowpass'); for (let i = 0; i < 3; i++) tone(o, [rr(200, 300), rr(450, 700)], 0.06, 0.2, 'sine', 0.1 + i * 0.06); },
  debris: (o) => { tone(o, [100, 30], 0.42, 0.9); hiss(o, 800, 100, 0.34, 0.9, 0.6, 'lowpass'); clicks(o, 7, 760, 0.055, 0.45, 2, 0.08); },
  iceslam: (o) => { tone(o, [115, 38], 0.3, 0.7); hiss(o, 5200, 1500, 0.16, 0.5, 0.8); for (let i = 0; i < 6; i++) ping(o, rr(1300, 3400), 0.32, 0.1, i * 0.035); },
  vines: (o) => { tone(o, [130, 48], 0.34, 0.8); for (let i = 0; i < 6; i++) { tone(o, [rr(170, 260), rr(90, 140)], 0.07, 0.28, 'sawtooth', i * 0.05); hiss(o, rr(700, 1300), 500, 0.05, 0.6, 2, 'bandpass', i * 0.05); } },
});
const FALL = { bone: (o) => clicks(o, 6, 1300, 0.05, 0.5, 6), armor: (o) => { thud(o, 95, 0.6, 0.15); metal(o, 480, 0.12, 0.2); }, stone: (o) => { thud(o, 70, 1, 0.26); clicks(o, 5, 600, 0.05, 0.4, 2, 0.04); }, shell: (o) => { thud(o, 170, 0.5, 0.09); clicks(o, 3, 1500, 0.05, 0.4, 5, 0.02); }, soft: (o) => { tone(o, [150, 60], 0.16, 0.6); hiss(o, 700, 220, 0.14, 0.5, 0.7, 'lowpass'); }, wood: (o) => { thud(o, 130, 0.8, 0.16); clicks(o, 3, 800, 0.05, 0.4, 4, 0.03); }, crystal: (o) => { for (let i = 0; i < 4; i++) ping(o, rr(1200, 2600), 0.3, 0.12, i * 0.05); }, flesh: (o) => { thud(o, 95, 0.7, 0.16); hiss(o, 500, 180, 0.14, 0.5, 0.7, 'lowpass'); } };
// ---------- Köylüler: diyalog açılırken kısa, kişiye özgü mırıltı ----------
const TALK = { elara: [205, 0.95, 3], borin: [96, 0.8, 2, 2], mira: [232, 1.08, 3], can: [138, 0.96, 2, 1.8], ada: [218, 1.02, 3], deniz: [112, 0.88, 2, 2], sarp: [102, 0.9, 3, 2] };

// ---------- Ses düzeni ----------
// n: öbekte aynı anda en çok kaç ses. pr: öncelik; yer kalmayınca düşük öncelikli ses çalınmaz ya da susturulur.
// hero: oyuncunun vuruşu ve yarası. threat: üstüne gelen saldırı. mob: yaratık sesleri. world: adım, düşme. ui: ödül ve arayüz
const BUS = { hero: { n: 8, pr: 3, eq: [['peaking', 3000, 2.5]] }, threat: { n: 6, pr: 2.5 }, mob: { n: 4, pr: 1, eq: [['highpass', 75], ['highshelf', 5200, -4]] }, world: { n: 4, pr: 0.5, eq: [['highshelf', 4500, -3]] }, ui: { n: 5, pr: 3 } };
const fighting = () => ac && ac.currentTime - fightT < 4.5;
// Önemli bir ses çalarken ötekiler kısa süre geri çekilir
function duck(list, v, hold) { const t = now(); for (const k of list) { const p = (k === 'mus' ? mduck : k === 'bed' ? bed : BUS[k].g).gain; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, 0.018); p.setTargetAtTime(1, t + hold, 0.16); } }
function emit(b, key, fn, { x, z, g = 0.8, gap = 0.045, wet = 0.45, pr = BUS[b].pr, dl = 0, p = 1 } = {}) {
  if (!ac || (ac.state !== 'running' && !off) || vol.sfx <= 0) return false; const t = ac.currentTime; if (t - (last[key] ?? -9) < gap) return false; let pan = 0, far = 0;
  if (x != null) { const d = Math.hypot(x - lx, z - lz); if (d > 26) return false; far = d; g *= 1 / (1 + (d / 8) ** 2); pan = Math.max(-0.75, Math.min(0.75, (x - lx) / 13)); }
  evs = evs.filter((e) => e.end > t); if (live > (pr >= 2.5 ? 130 : 85)) { tally.no++; return false; }
  // Uzaktaki yaratık yakındakinin önüne geçmez
  const w = pr - Math.min(0.4, far * 0.03), L = evs.filter((e) => e.b === b);
  if (L.length >= BUS[b].n) { let q = L[0]; for (const e of L) if (e.w < q.w || (e.w === q.w && e.end < q.end)) q = e; if (q.w > w || (q.w === w && q.end - t > 0.25)) { tally.no++; return false; } q.a.gain.setTargetAtTime(0, t, 0.02); q.end = 0; tally.cut++; }
  last[key] = t; tally.ok++; const a = ac.createGain(); a.gain.value = g; let o = a;
  if (far > 5) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.value = Math.max(1500, 16000 * Math.exp((5 - far) / 7)); o.connect(f); o = f; }
  if (ac.createStereoPanner && Math.abs(pan) > 0.04) { const q = ac.createStereoPanner(); q.pan.value = pan; o.connect(q); o = q; } o.connect(BUS[b].g); if (wet) { const q = ac.createGain(); q.gain.value = wet; o.connect(q).connect(rev); }
  const e = { b, w, a, end: t + 0.05 }; evs.push(e); cur = e; shift = dl; pt = p; try { fn(a); } finally { cur = null; shift = 0; pt = 1; } return true;
}

// Ölçülen tepe değerlerine göre ses dengesi: vuruş öne çıkar, sesli yaratıklar bastırmaz
const LV = { warn: 9, bigwarn: 1.4, draw: 2.6, bow: 4.5, throw: 4.5, flyby: 2.6, lunge: 3, spit: 5, puff: 2.5, fire: 3.2, slam: 2.6, splat: 3, debris: 3, iceslam: 3.2, vines: 2.6, crit: 2.2, finish: 2.2, parry: 2, dodge: 3, ult: 0.8, potion: 2, equip: 3, coin: 1.4, item: 1.3, ui: 5, no: 5 };
const LM = { shroom: { idle: 4, hurt: 4, atk: 1.4 }, skel: { idle: 4, hurt: 5 }, skelm: { hurt: 4 }, golem: { hurt: 7, aggro: 0.6 }, iceg: { hurt: 5, aggro: 0.6 }, crab: { idle: 2, aggro: 2.5, atk: 2.5, hurt: 2.5, die: 2.5 }, spider: { idle: 2, atk: 3, hurt: 2 }, queen: { idle: 3, atk: 4 }, boss: { idle: 0.45, aggro: 0.8, hurt: 6 }, wolf: { hurt: 0.8, aggro: 0.42, atk: 0.42, die: 0.85 }, frostw: { hurt: 0.8, aggro: 0.45, atk: 0.5, die: 0.85 }, bat: { aggro: 2.2, atk: 2.2, hurt: 3, die: 2.6 }, shadow: { aggro: 1.8, atk: 1.8, hurt: 3, die: 1.6 }, wisp: { hurt: 2, atk: 1.6 }, witch: { atk: 1.5, die: 1.5 }, root: { hurt: 2 }, bandit: { atk: 1.4, hurt: 1.3 }, archer: { hurt: 1.5 }, warden: { idle: 0.5, hurt: 3 }, stag: { hurt: 2 } };
const LK = { bite: 0.5, claw: 1.6, tusk: 0.8, pinch: 0.6, blade: 3.2, rust: 2, stab: 3, staff: 1.1, sting: 3.5, tongue: 1.2, wing: 1.6, great: 0.8, ca_fire: 2.6, ca_ice: 2, ca_poison: 4, ca_magic: 2.5, ch_fire: 1.5, ch_ice: 1.5, ch_magic: 0.8, la_fire: 3, la_ice: 1.8, la_poison: 3, la_magic: 3.5, la_arrow: 2.4, la_stone: 2.4 };
const WHERE = { crit: 'hero', finish: 'hero', parry: 'hero', perfect: 'hero', dodge: 'hero', skill: 'hero', ult: 'hero', dead: 'hero', potion: 'hero', warn: 'threat', bigwarn: 'threat', slam: 'threat', fire: 'threat', spit: 'threat', cast: 'threat', puff: 'threat', splat: 'threat', debris: 'threat', iceslam: 'threat', vines: 'threat', draw: 'threat', bow: 'threat', throw: 'threat', flyby: 'threat', lunge: 'threat' };
// Ödül ezgileri üst üste binmez, sıraya girer
const FAN = { level: 1.1, quest: 0.8, rare: 0.9, item: 0.45, zone: 1 };
const DUCK = { crit: [['mob', 'mus'], 0.6, 0.12], parry: [['mob', 'world', 'mus'], 0.35, 0.3], bigwarn: [['mob', 'world', 'bed', 'mus'], 0.45, 0.45], ult: [['mob', 'threat', 'world', 'bed', 'mus'], 0.3, 1], dead: [['mob', 'threat', 'world', 'bed', 'mus'], 0.2, 1.8], level: [['mob', 'mus'], 0.4, 0.9], quest: [['mus'], 0.4, 0.8], rare: [['mus', 'mob'], 0.5, 0.8], slam: [['mob', 'mus'], 0.7, 0.18] };
export function play(n, x, z) {
  if (!FX[n] || !ac) return; const b = WHERE[n] || 'ui', o = { x, z, g: 0.8 * (LV[n] || 1), wet: n === 'ui' || n === 'coin' ? 0.1 : 0.45 }; if (b === 'threat') fightT = ac.currentTime;
  if (FAN[n]) { const t = ac.currentTime; o.dl = Math.max(0, fanEnd - t); if (o.dl > 1.6) return; if (emit(b, n, FX[n], o)) { fanEnd = t + o.dl + FAN[n]; if (DUCK[n]) { shift = o.dl; duck(...DUCK[n]); shift = 0; } } return; }
  if (n === 'warn') o.pr = 1.5; if (emit(b, n, FX[n], o) && DUCK[n]) duck(...DUCK[n]);
}
// Kahraman: savuruş ve isabet. nth: aynı savuruşta kaçıncı yaratık; ilki tam, sonrakiler kısa arayla ve kısık
export const swing = (w, n, big) => { emit('hero', 'sw', (o) => swingS(o, w, n, big), { g: big ? 0.9 : 2.2, pr: 2.6, wet: 0.3 }); };
export function hit(mat, x, z, strong, nth = 0, w) {
  if (ac) fightT = ac.currentTime; const g = [1, 0.5, 0.32][nth] ?? 0; if (!g) return; const W = WPN[w];
  emit('hero', 'h' + nth, (o) => { (HIT[mat] || HIT.flesh)(o); if (!nth && W?.el) EL[W.el](o, 1.3); }, { x, z, g: (strong ? 3.2 : 2.5) * g, gap: 0.03, wet: 0.35, dl: nth * 0.038, pr: 3 - nth * 0.6, p: rr(0.94, 1.06) * (W ? 0.6 + 0.4 * W.f : 1) });
}
export const wound = (kind, x, big) => { // big: hasarın cana oranı
  if (!ac) return; fightT = ac.currentTime; const k = TYPE[kind] || (WOUND[kind] ? kind : 'blunt'), v = OUCH[big > 0.2 ? 3 : big > 0.07 ? 1 + (R() * 2 | 0) : 0];
  if (emit('hero', 'hurt', (o) => { WOUND[k](o); shift += 0.03; hero(o, v[0].map((f) => f * rr(0.96, 1.05)), v[1], big > 0.07 ? 0.75 : 0.45, v[2]); }, { g: 1.1 + Math.min(0.5, big * 2), pr: 3.5 })) duck(['mob', 'world', 'mus'], 0.5, 0.16);
};
export const guard = (kind, wood) => { emit('hero', 'block', (o) => { if (wood) { tone(o, [270, 150], 0.12, 0.9, 'triangle'); hiss(o, 1500, 600, 0.07, 0.8, 1.6); } else metal(o, rr(520, 620), 0.32, 0.35); thud(o, 150, 0.7); hiss(o, 3600, 1800, 0.05, kind === 'arrow' ? 0.9 : 0.5, 1.5); if (kind === 'arrow') tone(o, [900, 500], 0.05, 0.4, 'triangle'); if (CAST[kind]) { shift += 0.02; LAND[kind](o); } }, { g: 1.6, pr: 3.2 }); };
// Yaratık: ses kişiye göre biraz pes ya da tiz (p). nth: aynı savuruşta kaçıncı
const MG = { idle: 0.42, hurt: 0.6 }, MP = { die: 1.6, aggro: 1.2, atk: 1.3, hurt: 1, idle: 0 }, MD = { hurt: 0.045, die: 0.06 };
export function mob(k, act, x, z, p = 1, big = false) {
  if (!ac || !MOB[k] || (act === 'idle' && fighting())) return; const t = ac.currentTime; if (act !== 'idle') fightT = t;
  // Aynı anda bağıranlar art arda dizilir ve giderek kısılır
  vN = t - vT < 0.1 ? vN + 1 : 0; vT = t; if (vN > 2 && !big) return;
  if (emit('mob', k + act, (o) => MOB[k](o, act), { x, z, g: (MG[act] || 0.8) * (LM[k]?.[act] || 1) * 0.74 ** vN, gap: act === 'hurt' ? 0.16 : act === 'idle' ? 1.2 : 0.09, wet: 0.6, pr: (MP[act] ?? 1) + (big ? 1.5 : 0), dl: (MD[act] || 0) + vN * 0.07, p: p * rr(0.97, 1.03) }) && big && act !== 'hurt') duck(['mus', 'bed'], 0.5, 0.8);
}
export const strike = (k, at, x, z, big) => { if (ac) fightT = ac.currentTime; const n = big && kindOf(k, at) !== 'dark' ? 'great' : kindOf(k, at); emit('threat', 'st' + n, (o) => { pt = big ? 0.8 : pt; STRIKE[n](o); }, { x, z, g: 1.9 * (LK[n] || 1), gap: 0.05, p: rr(0.93, 1.07) }); };
export const woundOf = (k, at) => kindOf(k, at);
export const charge = (el, x, z) => { emit('threat', 'ch' + el, CHARGE[el], { x, z, g: 1.2 * (LK['ch_' + el] || 1), pr: 1.8, gap: 0.12 }); };
export const cast = (el, x, z) => { if (ac) fightT = ac.currentTime; emit('threat', 'ca' + el, CAST[el], { x, z, g: 1.3 * (LK['ca_' + el] || 1), gap: 0.06 }); };
export const land = (el, x, z) => { emit('threat', 'la' + el, LAND[el], { x, z, g: 1.2 * (LK['la_' + el] || 1), pr: 1.6 }); };
export const fall = (mat, x, z, big) => { emit('world', 'fall', FALL[mat] || FALL.flesh, { x, z, g: big ? 2.6 : 1.7, gap: 0.07, pr: big ? 1.4 : 0.9, wet: 0.3 }); };
export const talk = (k) => { const v = TALK[k]; if (!v) return; emit('ui', 'talk', (o) => { let t = 0; for (let i = 0; i < v[2]; i++) { const e = i === v[2] - 1, d = rr(0.09, 0.15) + (e ? 0.06 : 0), f = v[0] * rr(0.94, 1.12); voice(o, { f: [f, f * (e ? 0.86 : 1.08)], d, form: pick([AH, EH, UH]).map(([a, b, c]) => [a * v[1], b, c]), g: 0.32, breath: 0.12, a: 0.03, dl: t, type: 'triangle' }); t += d + rr(0.05, 0.09); } }, { g: 1.5 * (v[3] || 1), gap: 0.25, wet: 0.2 }); duck(['mus'], 0.6, 0.7); };
export function stomp(x, z, g = 1) { emit('world', 'stomp', (o) => { tone(o, [88, 34], 0.24, 0.8, 'sine'); hiss(o, 420, 110, 0.18, 0.5, 0.7, 'lowpass'); }, { x, z, g: 0.7 * g, gap: 0.12, wet: 0.2, pr: 0.8 }); }
export function step(g = 1) { emit('world', 'step', STEP[surf] || STEP.grass, { g: 0.5 * g * (fighting() ? 0.6 : 1), gap: 0.12, wet: 0.12, pr: 0.4 }); }

// ---------- Ortam ve müzik ----------
const SCALE = { village: [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3], calm: [220, 261.6, 293.7, 329.6, 392, 440, 523.3], wild: [196, 220, 233.1, 293.7, 311.1, 392, 440], dark: [146.8, 164.8, 174.6, 220, 233.1, 293.7, 349.2], mystic: [185, 220, 246.9, 277.2, 329.6, 370, 440], boss: [146.8, 155.6, 174.6, 220, 233.1, 293.7, 311.1] }, CH = [[0, 2, 4], [2, 4, 6], [1, 3, 5], [0, 3, 5]];
function ambience() {
  if (fighting()) return; const r = R(), o = () => bus(rr(0.12, 0.35), rr(-0.8, 0.8), 1);
  if ((air === 'leaf' || air === 'fly') && r < 0.05) { const b = o(), f = rr(2200, 3800); for (let i = 0; i < 2 + R() * 4; i++) tone(b, [f * rr(0.9, 1.1), f * rr(1.1, 1.4), f], 0.08, 0.25, 'sine', i * rr(0.1, 0.16), 0.01); }
  if (air === 'fly' && r > 0.93) { const b = o(); for (let i = 0; i < 6; i++) tone(b, [4300, 4300], 0.02, 0.12, 'triangle', i * 0.05); } if (air === 'leafA' && r < 0.02) { const b = o(); for (let i = 0; i < 3; i++) voice(b, { f: [520, 430], d: 0.16, form: [[1300, 3, 1.3], [2200, 4, 0.8]], g: 0.4, am: 60, dep: 0.8, dl: i * 0.3 }); }
  if (air === 'spore' && r < 0.05) ping(o(), rr(700, 1500), 1.4, 0.2); if (air === 'ember' && r < 0.3) clicks(o(), 3, rr(1500, 3000), 0.05, 0.4, 3); if (air === 'snow' && r < 0.03) ping(o(), rr(1800, 2800), 1, 0.12);
}
const note = (f, d, g, type, dl = 0, a = 0.01) => { tone(mus, [f, f], d, g, type, dl, a); tone(mus.mr, [f, f], d, g * 0.8, type, dl, a); };
function music() {
  if (!ac || ac.state !== 'running') return; if (vol.sfx > 0) ambience(); if (vol.mus <= 0) return; const s = SCALE[mood] || SCALE.calm, b = beat++ % 64, c = CH[(b >> 4) % 4], boss = mood === 'boss';
  if (b % 16 === 0) for (const i of c) { note(s[i] / 2, 4.6, 0.12, 'triangle', 0, 1.1); note(s[i], 4.4, 0.05, 'sawtooth', 0, 1.6); }
  if (boss) { if (b % 4 === 0) { tone(mus, [84, 38], 0.26, 1, 'sine'); hiss(mus, 200, 90, 0.12, 0.7, 0.7, 'lowpass'); } if (b % 8 === 6) hiss(mus, 1800, 900, 0.09, 0.4, 0.8); if (b % 2 === 0) note(s[c[(b >> 1) % 3]] / 2, 0.22, 0.13, 'sawtooth'); if (b % 16 === 8) note(s[c[2]] * 2, 1.2, 0.09, 'triangle', 0, 0.08); }
  else { const arp = (b % 4 === 0 && R() < 0.75) || (b % 4 === 2 && R() < 0.4); if (arp) note(s[pick(c)] * pick([1, 1, 2]), 1.5, 0.2, 'triangle'); if (R() < 0.12) { const f = s[R() * 7 | 0] * 2; note(f, 1.8, 0.11, 'sine', 0, 0.02); note(f * 2, 0.8, 0.03, 'sine'); } if (mood === 'wild' && b % 8 === 0) tone(mus, [92, 58], 0.3, 0.45, 'sine'); }
}
// Test için: sesi belleğe işleyip döndürür
export async function bench(list) {
  const keep = [ac, sfx, mus, rev, amb, white, brown, bed, mduck, evs], out = {};
  off = true; for (const [n, f] of list) { ac = new OfflineAudioContext(2, 44100 * 2.2, 44100); amb = {}; live = 0; for (const k in last) delete last[k]; setup(); f(); const b = await ac.startRendering(), d = b.getChannelData(0); let p = 0, e = 0, z = 0; for (let i = 0; i < d.length; i++) { p = Math.max(p, Math.abs(d[i])); e += d[i] * d[i]; if (i && d[i] * d[i - 1] < 0) z++; } let m = 0; for (let i = 0; i < d.length; i += 2205) { let q = 0; for (let j = i; j < i + 4410 && j < d.length; j++) q += d[j] * d[j]; m = Math.max(m, Math.sqrt(q / 4410)); } out[n] = [p, m, z / 4.4 | 0]; }
  [ac, sfx, mus, rev, amb, white, brown, bed, mduck, evs] = keep; off = false; return out;
}
export const probe = () => ({ keys: Object.keys(last), evs: evs.length, live, ac, out: sfx, by: Object.fromEntries(Object.keys(BUS).map((k) => [k, evs.filter((e) => e.b === k).length])), ...tally });
