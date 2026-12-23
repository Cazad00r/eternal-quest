// Bütün sesler gerçek kayıtlardır: araclar/ses/tarif.txt kayıtları keser ve katmanlar, araclar/ses/muzik.py müziği orkestra kayıtlarından kurar.
// Bankalar ses/ klasöründe; çekirdek açılışta, yaratık aileleri ve müzik yalnız gerektiğinde açılır. Kaynaklar: README.md
// Uzaktaki sesler kısılır, boğuklaşır ve sağa sola yayılır. Sesler beş öbeğe ayrılır (BUS), bkz. emit().
import { ITEMS } from './data.js';
let ac, sfx, mus, rev, timer, mood = 'calm', air = 'leaf', live = 0, lx = 0, lz = 0, surf = 'grass', shift = 0, pt = 1, cur = null, evs = [], bed, mduck, off = false, fanEnd = 0, fightT = -99, vN = 0, vT = -9, near = [0, 0], hep = false;
const tally = { ok: 0, no: 0, cut: 0, yok: 0 }, vol = { sfx: 0.8, mus: 0.5, adim: 1 }, last = {}, R = Math.random, rr = (a, b) => a + R() * (b - a), KOK = new URL('../ses/', import.meta.url).href;

// ---------- Kayıt bankaları ----------
const B = {}, WHO = {}, LOOP = {}, seen = {}; let IX = null;
const getIX = () => (IX ||= fetch(KOK + 'dizin.json').then((r) => r.json()).then((d) => { for (const b in d) if (b !== 'muzik' && b !== 'dongu') for (const n in d[b]) WHO[n] = [b, d[b][n]]; IX = d; return d; }).catch(() => { IX = null; }));
const decode = (f) => fetch(KOK + f + '.mp3').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((a) => new Promise((ok, no) => ac.decodeAudioData(a, ok, no)));
// Bankanın başındaki tık, MP3 çözücünün eklediği gecikmeyi ölçmeye yarar
function bank(b) {
  const q = B[b]; if (q) { q.used = ac.currentTime; return q; } if (!ac) return null; const e = B[b] = { used: ac.currentTime };
  e.wait = decode(b).then((buf) => { const d = buf.getChannelData(0), n = Math.min(d.length, buf.sampleRate * 0.3); let m = 0, k = 0; for (let i = 0; i < n; i++) if (Math.abs(d[i]) > m) { m = Math.abs(d[i]); k = i; } e.t0 = k / buf.sampleRate; e.buf = buf; }).catch(() => { setTimeout(() => delete B[b], 4000); });
  const fam = Object.keys(B).filter((k) => k[0] === 'c' && k[1] === '_' && B[k].buf); if (!hep && fam.length > 13) { fam.sort((x, y) => B[x].used - B[y].used); delete B[fam[0]]; } return e;
}
// Kayıt çalar: değişkelerden birini seçer (art arda aynısı gelmez), p hız ve perde
function smp(o, n, { g = 1, p = 1, dl = 0, dur, at = 0, v } = {}) {
  const w = WHO[n]; if (!w) return 0; const b = bank(w[0]); if (!b?.buf) { tally.yok++; return 0; }
  const E = w[1], N = (E.length - 1) / 2; let i = v ?? (R() * N | 0); if (v == null && N > 1 && i === seen[n]) i = (i + 1) % N; seen[n] = i; const len = Math.min(dur || 99, E[i * 2 + 2] - at), r = p * pt, t = ac.currentTime + shift + dl;
  const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = b.buf; s.playbackRate.value = r; const G0 = g * E[0]; a.gain.value = G0; if (dur) { a.gain.setValueAtTime(G0, t + len / r * 0.6); a.gain.linearRampToValueAtTime(0, t + len / r); } s.connect(a).connect(o); s.start(t, b.t0 + E[i * 2 + 1] + at, len);
  if (cur) cur.end = Math.max(cur.end, t + len / r); live++; s.onended = () => live--; return len / r;
}

export function initAudio() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); setup(); timer = setInterval(tick, 260); Promise.resolve(getIX()).then(() => { bank('cekirdek'); setTimeout(() => { bank('ek'); bank('koy'); bank('ortam'); }, 2500); }); } catch { ac = null; }
}
function setup() {
  const n = ac.sampleRate, comp = ac.createDynamicsCompressor(); comp.threshold.value = -15; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18; comp.knee.value = 10;
  // Yumuşak sınırlayıcı: kalabalık savaşta ses cızırdamaz
  const pre = ac.createGain(), lim = ac.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = (i / 512 - 1) * 1.6, a = Math.abs(x); cv[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.27 * Math.tanh((a - 0.7) / 0.27)); } lim.curve = cv; pre.gain.value = 0.62; comp.connect(pre).connect(lim).connect(ac.destination);
  sfx = ac.createGain(); mus = ac.createGain(); mduck = ac.createGain(); sfx.connect(comp); mus.connect(mduck).connect(comp); evs = []; fanEnd = 0; fightT = -99; vT = -9; bed = ac.createGain(); bed.connect(sfx);
  for (const k in BUS) { const b = BUS[k], g = b.g = ac.createGain(); let o = g; for (const [t, f, v] of b.eq || []) { const q = ac.createBiquadFilter(); q.type = t; q.frequency.value = f; if (t === 'highpass') q.Q.value = 0.5; else q.gain.value = v; o.connect(q); o = q; } o.connect(sfx); }
  // Açık alan yankısı: hafif, giderek koyulaşan kuyruk
  const ir = ac.createBuffer(2, n * 1.5, n); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length, k = 0.5 - 0.42 * u; y += ((R() * 2 - 1) - y) * k; d[i] = y * (1 - u) ** 3.4 * (i < 500 ? i / 500 : 1); } }
  rev = ac.createConvolver(); rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = 0.13; rev.connect(rg).connect(sfx); setVol(vol);
}
export function setVol(v) { Object.assign(vol, v); if (ac) { sfx.gain.value = vol.sfx * 1.25; mus.gain.value = vol.mus * 0.95; } }
export const setMood = (m) => { mood = m; };
// Kahramanın sesi: kadın savaşçılarda tiz, ustada pes
let vs = 1; export const setVoice = (v) => { vs = v; };
let nt = 0, rn = 0, wd = 0, ks = false; export const setGok = (n, r, w = 0, k = false) => { nt = n; rn = r; wd = w; ks = k; };
export const suspend = (on) => { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); };
// Kamera hedefi, zemin ve çevre (her birkaç karede bir çağrılır). water ve fire: 0-1 yakınlık. kinds: yakındaki yaratık türleri (sesleri önceden açılır)
export function listen(x, z, surface, a, water, fire, kinds) { lx = x; lz = z; surf = surface; air = a; near = [water, fire]; if (ac && WHO.sw) for (const k of kinds || []) for (const f of famOf(k)) bank('c_' + f); }

// ---------- Yaratık sesleri ----------
// Her tür: [aile, perde, ek katman (ses, düzey, perde)]. Aileler: idle, aggro, atk, hurt, die
const MOB = {
  boar: ['pig', 0.92], wolf: ['dog', 1], frostw: ['dog', 0.88], karkurt: ['dog', 0.82], yagmurcu: ['kurbaga', 1.12], firtina: ['isik', 0.84, { aggro: ['yarik.aggro', 0.5, 1.4] }], kardev: ['kaya', 0.74, { aggro: ['dev.aggro', 0.9, 0.7], die: ['tas.die', 0.9, 0.7] }], alpha: ['dog', 0.72, { aggro: ['kurt.aggro', 1, 1] }], crab: ['yengec', 1], scout: ['gob', 1.12], guard: ['gob', 0.86], shaman: ['gob', 0.97, { aggro: ['golge.idle', 0.8, 1.1], atk: ['golge.idle', 0.6, 1.2] }], chief: ['dev', 0.94],
  shroom: ['mantar', 0.9], skel: ['kemik', 1], skelm: ['kemik', 0.85, { aggro: ['golge.idle', 1, 0.9], idle: ['golge.idle', 0.6, 0.9] }], spider: ['bug', 1], queen: ['bug', 0.66, { aggro: ['kaplan.atk', 0.6, 0.9], die: ['kaplan.hurt', 0.8, 0.8] }], golem: ['kaya', 1], iceg: ['kaya', 1.08, { hurt: ['tas.hurt', 0.6, 1], aggro: ['tas.hurt', 0.6, 0.8], die: ['tas.die', 0.6, 1] }],
  imp: ['iblis', 1.05], lord: ['kaplan', 0.9], cehennem: ['iblis', 0.62, { aggro: ['kaplan.atk', 0.55, 0.9], die: ['kaplan.hurt', 0.52, 0.9] }], boss: ['agac', 1], bandit: ['haydut', 0.94], archer: ['haydut', 1.08], leech: ['suluk', 1], toad: ['kurbaga', 1], king: ['kurbaga', 0.66, { aggro: ['kaplan.atk', 0.5, 0.7], die: ['kaplan.hurt', 0.6, 0.7] }], drowned: ['olu', 1], witch: ['cadi', 1],
  root: ['kok', 1], wisp: ['isik', 1], bat: ['yarasa', 1], shadow: ['golge', 1.05], stag: ['geyik', 1, { aggro: ['isik.idle', 0.8, 1] }], warden: ['agac', 0.92, { aggro: ['tas.hurt', 0.6, 0.6], die: ['tas.die', 0.8, 0.8], hurt: ['tas.hurt', 0.5, 0.8] }], echo: ['golge', 0.7, { aggro: ['kaplan.aggro', 0.55, 0.8], atk: ['kaplan.atk', 0.5, 0.8], die: ['kaplan.die', 0.6, 0.75] }], rift: ['yarik', 1], stone: ['tas', 1], goktas: ['tas', 0.8],
};
const FAM = {}, famOf = (k) => FAM[k] ||= MOB[k] ? [...new Set([MOB[k][0], ...Object.values(MOB[k][2] || {}).map((q) => q[0].split('.')[0])])] : [];

// ---------- Kahraman ----------
// f: savuruşun perdesi (hafif kılıç tiz, ağır kılıç pes), ring: çeliğin sürtünmesi, el: silahın özü (ses, düzey, perde)
const WPN = { eski_kilic: { f: 1, ring: 0.7 }, demir_kilic: { f: 0.97, ring: 0.85 }, savas_baltasi: { f: 0.8, ring: 0.5 }, topuz: { f: 0.74, ring: 0.25 }, kurt_disi: { f: 1.08, ring: 0.3, el: ['kemik.hurt', 0.2, 1.5] }, hukumdar_kilici: { f: 0.78, ring: 0.9, el: ['golge.idle', 0.3, 1.5] }, cehennem_kilici: { f: 0.72, ring: 0.8, el: ['ca_fire', 0.45, 1.1] }, avci_kilici: { f: 1.14, ring: 0.9 }, goblin_satiri: { f: 0.88, ring: 0.7 }, sef_kilici: { f: 0.76, ring: 1.1 }, kemik_kilic: { f: 0.96, el: ['kemik.hurt', 0.25, 1.3] }, buz_kilici: { f: 1.06, ring: 0.6, el: ['la_ice', 0.4, 1.35] }, kor_kilici: { f: 0.84, ring: 0.6, el: ['ca_fire', 0.35, 1.3] }, kristal_kilic: { f: 1.1, ring: 0.6, el: ['isik.hurt', 0.6, 1.2] } };
// Kendi satırı olmayan silah türünün sesini kullanır
const WTUR = { balta: { f: 0.8, ring: 0.45 }, topuz: { f: 0.74, ring: 0.22 }, mizrak: { f: 1.14, ring: 0.25 }, hancer: { f: 1.32, ring: 0.45 }, asa: { f: 0.9, ring: 0 }, yay: { f: 1.1, ring: 0 } };
const STEPF = [1, 1.07, 0.95, 0.88];
function swingS(o, w, n, big) {
  const W = WPN[w] || WTUR[ITEMS[w]?.w] || WPN.eski_kilic, f = W.f * STEPF[n % 4] * rr(0.96, 1.04); smp(o, big ? 'swb' : 'sw', { p: f }); if (W.ring && (big || R() < 0.6)) smp(o, 'celik', { p: rr(0.95, 1.1) * f, g: W.ring * (big ? 1.3 : 0.8), dl: 0.03 }); if (W.el) smp(o, W.el[0], { g: W.el[1] * (big ? 1.4 : 1), p: W.el[2], dur: 0.4 });
  // Nefes: ilk vuruş sessiz, kombo ilerledikçe zorlanma duyulur
  if (big) smp(o, 'bagir', { p: rr(0.96, 1.04) * vs, dl: 0.04 }); else if (n === 2 || (n === 1 && R() < 0.35)) smp(o, 'nefes', { p: rr(0.95, 1.06) * vs, g: n === 2 ? 1.1 : 0.7 });
}
// Oyundaki olay adı > kayıt
const FX = { crit: 'crit', finish: 'son', parry: 'karsi', dodge: 'kacin', perfect: 'an', warn: 'uyari', bigwarn: 'buyukuyari', slam: 'ezme', cast: 'ca_magic', fire: 'ca_fire', spit: 'tukur', puff: 'toz', coin: 'altin', item: 'esya', rare: 'nadir', equip: 'kusan', level: 'seviye', quest: 'gorev', potion: 'iksir', skill: 'yetenek', ult: 'ulti', ui: 'ui', no: 'uyarma', dead: 'oldun', zone: 'bolge', portal: 'gecit', draw: 'yay_ger', bow: 'yay', throw: 'at', flyby: 'ok_gec', lunge: 'atil', splat: 'vicik', debris: 'moloz', iceslam: 'buzkir', vines: 'sarmasik', power: 'bitir', open: 'uiac', close: 'uikapa', page: 'sayfa', anvil: 'ors', quench: 'suverme', grind: 'bileme', sweep: 'supurge', hen: (o) => smp(o, 'ciftlik', { v: 3, g: 0.7, p: rr(0.95, 1.1) }), horse: (o) => smp(o, 'burun', { p: rr(0.92, 1.05) }), kanat: (o) => { for (let i = 0; i < 5; i++) smp(o, 's_wing', { g: 0.75 - i * 0.12, p: rr(1.15, 1.45), dl: i * 0.085 }); smp(o, 'kus', { g: 0.5, p: rr(1.05, 1.2), dl: 0.05 }); }, havla: (o) => smp(o, 'dog.hurt', { g: 1.5, p: rr(0.82, 0.95) }), neigh: (o) => smp(o, 'kisne', { p: rr(0.95, 1.05) }), kaz: (o) => { smp(o, 'a_dirt', { g: 2, p: rr(0.62, 0.74) }); smp(o, 'moloz', { g: 0.3, p: rr(1.2, 1.4), dl: 0.05 }); }, zap: (o) => { smp(o, 'ca_magic', { g: 0.5, p: rr(1.7, 2) }); smp(o, 'gok', { g: 0.55, p: rr(1.9, 2.3), dur: 0.5 }); smp(o, 'h_crystal', { g: 0.4, p: rr(1.3, 1.6) }); }, freeze: (o) => { smp(o, 'la_ice', { g: 0.9, p: rr(1.05, 1.2) }); smp(o, 'buzkir', { g: 0.45, p: rr(1.3, 1.5), dl: 0.04 }); }, steam: (o) => smp(o, 'suverme', { g: 0.6, p: rr(1.2, 1.4), dur: 0.7 }), metal: (o) => { smp(o, 'h_armor', { g: 1.2, p: rr(0.72, 0.82) }); smp(o, 'moloz', { g: 0.5, p: 1.3, dl: 0.05 }); }, gok: (o) => smp(o, 'gok', { g: 1.5, p: rr(0.9, 1.05) }), locked: 'kilitli', unlock: 'kilitac', key: 'anahtar', efsun: (o) => { smp(o, 'ca_magic', { g: 0.8 }); smp(o, 'can', { g: 0.6, dl: 0.15 }); }, smith: (o) => [0, 0.42, 0.84].forEach((d, i) => smp(o, 'ors', { dl: d, g: 1.5, v: i })) };
// Yaratığın darbesi: ağız, pençe, boynuz, silah
const HAND = { boar: 'tusk', stag: 'tusk', wolf: 'bite', frostw: 'bite', karkurt: 'bite', yagmurcu: 'tongue', alpha: 'bite', crab: 'pinch', scout: 'stab', guard: 'blade', shaman: 'staff', skel: 'rust', skelm: 'staff', spider: 'sting', queen: 'sting', imp: 'claw', bandit: 'blade', archer: 'stab', leech: 'suck', toad: 'tongue', king: 'tongue', drowned: 'rust', witch: 'staff', bat: 'wing', shadow: 'dark', echo: 'dark' };
const kindOf = (k, at) => (at === 'claw' && k !== 'bat' ? 'claw' : HAND[k] || 'great');
const YARA = new Set(['cut', 'rip', 'blunt', 'arrow', 'stone', 'fire', 'ice', 'poison', 'magic']), TYPE = { blade: 'cut', rust: 'cut', stab: 'cut', dark: 'cut', bite: 'rip', claw: 'rip', sting: 'rip', wing: 'rip' };
// Köylüler: diyalog açılırken kısa bir mırıltı
const TALK = { elara: ['k.kadin', 0.92], borin: ['k.adam1', 0.86], mira: ['k.kadin', 1.06], can: ['k.adam2', 1], ada: ['k.kadin', 1], deniz: ['k.adam1', 0.95], sarp: ['k.adam2', 0.88], seyis: ['k.adam1', 1.02], silahci: ['k.adam1', 0.9], zirhci: ['k.kadin', 0.88], efsuncu: ['k.kadin', 0.96] };

// ---------- Ses düzeni ----------
// n: öbekte aynı anda en çok kaç ses. pr: öncelik; yer kalmayınca düşük öncelikli ses çalınmaz ya da susturulur.
// hero: oyuncunun vuruşu ve yarası. threat: üstüne gelen saldırı. mob: yaratık sesleri. world: adım, düşme. ui: ödül ve arayüz
const BUS = { hero: { n: 8, pr: 3, eq: [['peaking', 3000, 1.5]] }, threat: { n: 6, pr: 2.5 }, mob: { n: 4, pr: 1, eq: [['highpass', 60], ['highshelf', 6500, -2]] }, world: { n: 4, pr: 0.5, eq: [['highshelf', 6000, -2]] }, ui: { n: 5, pr: 3 } };
const now = () => ac.currentTime + shift, fighting = () => ac && ac.currentTime - fightT < 4.5;
// Önemli bir ses çalarken ötekiler kısa süre geri çekilir
function duck(list, v, hold) { const t = now(); for (const k of list) { const p = (k === 'mus' ? mduck : k === 'bed' ? bed : BUS[k].g).gain; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, 0.018); p.setTargetAtTime(1, t + hold, 0.16); } }
function emit(b, key, fn, { x, z, g = 0.8, gap = 0.045, wet = 0.45, pr = BUS[b].pr, dl = 0, p = 1 } = {}) {
  if (!ac || (ac.state !== 'running' && !off) || vol.sfx <= 0) return false; const t = ac.currentTime; if (t - (last[key] ?? -9) < gap) return false; let pan = 0, far = 0;
  if (x != null) { const d = Math.hypot(x - lx, z - lz); if (!(d <= 26)) return false; far = d; g *= 1 / (1 + (d / 8) ** 2); pan = Math.max(-0.75, Math.min(0.75, (x - lx) / 13)); }
  evs = evs.filter((e) => e.end > t); if (live > (pr >= 2.5 ? 130 : 85)) { tally.no++; return false; }
  // Uzaktaki yaratık yakındakinin önüne geçmez
  const w = pr - Math.min(0.4, far * 0.03), L = evs.filter((e) => e.b === b);
  if (L.length >= BUS[b].n) { let q = L[0]; for (const e of L) if (e.w < q.w || (e.w === q.w && e.end < q.end)) q = e; if (q.w > w || (q.w === w && q.end - t > 0.25)) { tally.no++; return false; } q.a.gain.setTargetAtTime(0, t, 0.02); q.end = 0; tally.cut++; }
  last[key] = t; tally.ok++; const a = ac.createGain(); a.gain.value = g; let o = a;
  if (far > 5) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.value = Math.max(1500, 16000 * Math.exp((5 - far) / 7)); o.connect(f); o = f; }
  if (ac.createStereoPanner && Math.abs(pan) > 0.04) { const q = ac.createStereoPanner(); q.pan.value = pan; o.connect(q); o = q; } o.connect(BUS[b].g); if (wet) { const q = ac.createGain(); q.gain.value = wet; o.connect(q).connect(rev); }
  const e = { b, w, a, end: t + 0.05 }; evs.push(e); cur = e; shift = dl; pt = p; try { fn(a); } finally { cur = null; shift = 0; pt = 1; } return true;
}

const WHERE = { crit: 'hero', finish: 'hero', parry: 'hero', perfect: 'hero', dodge: 'hero', skill: 'hero', ult: 'hero', dead: 'hero', power: 'hero', potion: 'hero', warn: 'threat', bigwarn: 'threat', slam: 'threat', fire: 'threat', spit: 'threat', cast: 'threat', puff: 'threat', splat: 'threat', debris: 'threat', iceslam: 'threat', zap: 'threat', freeze: 'threat', steam: 'world', metal: 'hero', gok: 'world', vines: 'threat', draw: 'threat', bow: 'threat', throw: 'threat', flyby: 'threat', lunge: 'threat', anvil: 'world', quench: 'world', grind: 'world', sweep: 'world', hen: 'world', horse: 'world', havla: 'world', kanat: 'world', neigh: 'world' };
// Ödül ezgileri üst üste binmez, sıraya girer
const FAN = { level: 2, quest: 1.6, rare: 1.1, item: 0.5, zone: 1.2 };
const DUCK = { crit: [['mob', 'mus'], 0.6, 0.12], parry: [['mob', 'world', 'mus'], 0.35, 0.3], bigwarn: [['mob', 'world', 'bed', 'mus'], 0.45, 0.45], ult: [['mob', 'threat', 'world', 'bed', 'mus'], 0.3, 1], dead: [['mob', 'threat', 'world', 'bed', 'mus'], 0.15, 4], level: [['mob', 'mus'], 0.25, 2.4], quest: [['mus'], 0.25, 2], rare: [['mus', 'mob'], 0.4, 1.4], slam: [['mob', 'mus'], 0.7, 0.18] };
const run = (n) => (typeof FX[n] === 'function' ? FX[n] : (o) => smp(o, FX[n]));
export function play(n, x, z) {
  if (!FX[n] || !ac) return; const b = WHERE[n] || 'ui', o = { x, z, g: 1, wet: n === 'ui' || n === 'coin' || n === 'open' || n === 'close' || n === 'page' ? 0.05 : 0.4 }; if (b === 'threat') fightT = ac.currentTime;
  if (FAN[n]) { const t = ac.currentTime; o.dl = Math.max(0, fanEnd - t); if (o.dl > 2.2) return; if (emit(b, n, run(n), o)) { fanEnd = t + o.dl + FAN[n]; if (DUCK[n]) { shift = o.dl; duck(...DUCK[n]); shift = 0; } } return; }
  if (n === 'warn') o.pr = 1.5; if (b === 'world') { o.pr = 0.6; o.gap = 0.1; } if (emit(b, n, run(n), o) && DUCK[n]) duck(...DUCK[n]);
}
// Kahraman: savuruş ve isabet. nth: aynı savuruşta kaçıncı yaratık; ilki tam, sonrakiler kısa arayla ve kısık
export const swing = (w, n, big) => { emit('hero', 'sw', (o) => swingS(o, w, n, big), { g: 1, pr: 2.6, wet: 0.2 }); };
export function hit(mat, x, z, strong, nth = 0, w) {
  if (ac) fightT = ac.currentTime; const g = [1, 0.5, 0.32][nth] ?? 0; if (!g) return; const W = WPN[w];
  emit('hero', 'h' + nth, (o) => { smp(o, WHO['h_' + mat] ? 'h_' + mat : 'h_flesh'); if (!nth && W?.el) smp(o, W.el[0], { g: W.el[1] * 1.3, p: W.el[2], dur: 0.45 }); }, { x, z, g: (strong ? 1.25 : 1) * g, gap: 0.03, wet: 0.3, dl: nth * 0.038, pr: 3 - nth * 0.6, p: rr(0.95, 1.05) * (W ? 0.7 + 0.3 * W.f : 1) });
}
// Yanında dövüşen gezginlerin vuruşu: oyuncunun vuruşunu bastırmayacak kadar kısık
export const ally = (mat, x, z) => emit('world', 'ally', (o) => smp(o, WHO['h_' + mat] ? 'h_' + mat : 'h_flesh'), { x, z, g: 0.35, gap: 0.16, wet: 0.35, pr: 0.6, p: rr(0.86, 1.06) });
export const wound = (kind, x, big) => { // big: hasarın cana oranı
  if (!ac) return; fightT = ac.currentTime; const k = TYPE[kind] || (YARA.has(kind) ? kind : 'blunt');
  if (emit('hero', 'hurt', (o) => { smp(o, 'y_' + k); smp(o, big > 0.2 ? 'aci3' : big > 0.07 ? 'aci2' : 'aci1', { p: rr(0.96, 1.04) * vs, dl: 0.03, g: big > 0.07 ? 1 : 0.75 }); }, { g: 0.95 + Math.min(0.4, big * 1.5), pr: 3.5, wet: 0.25 })) duck(['mob', 'world', 'mus'], 0.5, 0.16);
};
export const guard = (kind, wood) => { emit('hero', 'block', (o) => { smp(o, wood ? 'blokt' : 'blok'); if (kind === 'arrow') smp(o, 'la_arrow', { g: 0.8 }); else if (WHO['la_' + kind]) smp(o, 'la_' + kind, { g: 0.8, dl: 0.02 }); }, { g: 1.1, pr: 3.2, p: rr(0.94, 1.05) }); };
// Yaratık: ses kişiye göre biraz pes ya da tiz (p). nth: aynı savuruşta kaçıncı
const MG = { idle: 0.85, hurt: 0.8 }, MP = { die: 1.6, aggro: 1.2, atk: 1.3, hurt: 1, idle: 0 }, MD = { hurt: 0.045, die: 0.06 };
export function mob(k, act, x, z, p = 1, big = false) {
  if (!ac || !MOB[k] || (act === 'idle' && fighting())) return; const t = ac.currentTime; if (act !== 'idle') fightT = t; const [f, q, ek] = MOB[k], n = WHO[f + '.' + act] ? f + '.' + act : f + '.hurt';
  if (WHO[n] && !bank(WHO[n][0])?.buf) return;
  // Aynı anda bağıranlar art arda dizilir ve giderek kısılır
  vN = t - vT < 0.1 ? vN + 1 : 0; vT = t; if (vN > 2 && !big) return;
  if (emit('mob', k + act, (o) => { smp(o, n, { p: q }); const e = ek?.[act]; if (e) smp(o, e[0], { g: e[1], p: e[2] }); }, { x, z, g: (MG[act] || 1) * 0.74 ** vN, gap: act === 'hurt' ? 0.16 : act === 'idle' ? 1.2 : 0.09, wet: 0.5, pr: (MP[act] ?? 1) + (big ? 1.5 : 0), dl: (MD[act] || 0) + vN * 0.07, p: p * rr(0.96, 1.04) }) && big && act !== 'hurt') duck(['mus', 'bed'], 0.5, 0.8);
}
export const strike = (k, at, x, z, big) => { if (ac) fightT = ac.currentTime; const n = big && kindOf(k, at) !== 'dark' ? 'great' : kindOf(k, at); emit('threat', 'st' + n, (o) => smp(o, 's_' + n, { p: big ? 0.85 : 1 }), { x, z, gap: 0.05, p: rr(0.94, 1.06) }); };
export const woundOf = (k, at) => kindOf(k, at);
export const charge = (el, x, z) => { emit('threat', 'ch' + el, (o) => smp(o, 'ch_' + el), { x, z, pr: 1.8, gap: 0.12 }); };
export const cast = (el, x, z) => { if (ac) fightT = ac.currentTime; emit('threat', 'ca' + el, (o) => smp(o, 'ca_' + el), { x, z, gap: 0.06, p: rr(0.95, 1.05) }); };
export const land = (el, x, z) => { emit('threat', 'la' + el, (o) => smp(o, 'la_' + el), { x, z, pr: 1.6, p: rr(0.95, 1.05) }); };
export const fall = (mat, x, z, big) => { emit('world', 'fall', (o) => smp(o, WHO['d_' + mat] ? 'd_' + mat : 'd_flesh', { p: big ? 0.8 : 1 }), { x, z, g: big ? 1.4 : 1, gap: 0.07, pr: big ? 1.4 : 0.9, wet: 0.25, p: rr(0.94, 1.06) }); };
export const talk = (k) => { const v = TALK[k]; if (!v) return; emit('ui', 'talk', (o) => { smp(o, v[0], { p: v[1] * rr(0.97, 1.04) }); }, { gap: 0.25, wet: 0.1 }); duck(['mus'], 0.6, 0.7); };
export function stomp(x, z, g = 1) { emit('world', 'stomp', (o) => smp(o, 'gum'), { x, z, g, gap: 0.12, wet: 0.15, pr: 0.8, p: rr(0.92, 1.08) }); }
// Ayak sesi: zemine göre değişir, sağ ve sol adım biraz farklıdır. Savaşta geri çekilir
let foot = 0; const ADIM = { grass: 1.55, dirt: 1.6, wood: 1.7, snow: 1.45, stone: 1.75, su: 1.1 };
export function step(g = 1) { foot ^= 1; emit('world', 'step', (o) => smp(o, WHO['a_' + surf] && bank(WHO['a_' + surf][0])?.buf ? 'a_' + surf : 'a_grass'), { g: g * (ADIM[surf] || 1.5) * vol.adim * (fighting() ? 0.5 : 1), gap: 0.12, wet: 0.08, pr: 0.4, p: rr(0.95, 1.05) * (foot ? 1.03 : 0.97) }); }
// Nal sesi: toprakta tok, taşta ve tahtada tiz
export function hoof(g = 1) { emit('world', 'nal', (o) => smp(o, surf === 'su' ? 'a_su' : surf === 'stone' || surf === 'wood' ? 'nal_sert' : 'nal_yum'), { g: g * 1.35 * vol.adim, gap: 0.05, wet: 0.1, pr: 0.45, p: rr(0.93, 1.07) }); }

// ---------- Ortam ----------
// Kesintisiz döngüler: rüzgâr, yaprak, su, ateş, gece, bataklık. Duyulmayan döngü durdurulur
const beds = {}, YEL = { leaf: 0.8, leafA: 0.7, fly: 0.35 }, KAR = { snow: 1.1, dust: 0.75, ember: 0.65 };
function loopTo(n, v) {
  const d = IX?.dongu?.[n]; if (!d) return; const e = beds[n], t = ac.currentTime; if (!e) { if (v < 0.03) return; const q = beds[n] = {}; decode('d_' + n).then((b) => { q.buf = b; }).catch(() => { delete beds[n]; }); return; }
  if (!e.buf) return; if (!e.s) { if (v < 0.03) return; e.a = ac.createGain(); e.a.gain.value = 0; e.a.connect(bed); e.s = ac.createBufferSource(); e.s.buffer = e.buf; e.s.loop = true; e.s.loopStart = 0.14; e.s.loopEnd = 0.14 + d[1]; e.s.connect(e.a); e.s.start(t, 0.14 + R() * d[1] * 0.9); }
  e.a.gain.setTargetAtTime(v * d[0], t, 0.7); if (v < 0.03) { if (!e.z) e.z = t; else if (t - e.z > 5) { e.s.stop(); e.s = null; e.z = 0; } } else e.z = 0;
}
const far = (n, g) => { const o = ac.createGain(), f = ac.createBiquadFilter(), w = ac.createGain(); o.gain.value = g * rr(0.6, 1); f.type = 'lowpass'; f.frequency.value = 5200; w.gain.value = 0.9; o.connect(f); let q = f; if (ac.createStereoPanner) { q = ac.createStereoPanner(); q.pan.value = rr(-0.8, 0.8); f.connect(q); } q.connect(bed); q.connect(w).connect(rev); smp(o, n, { p: rr(0.95, 1.06) }); };
let nextA = 0;
function ambience() {
  const t = ac.currentTime, V = mood === 'village', gust = 0.75 + 0.25 * Math.sin(t * 0.21) * Math.sin(t * 0.13 + 1);
  loopTo('yaprak', (YEL[air] || 0) * gust * (V ? 0.6 : 1)); loopTo('ruzgar', Math.max(KAR[air] || 0, wd * 1.25) * gust); loopTo('koyd', V ? 0.8 : 0); loopTo('yagmur', rn * 1.2); loopTo('gece', (nt > 0.5 && !ks && air !== 'snow' && air !== 'ember' ? 0.75 : 0) + (air === 'fly' ? 0.9 : 0) + (mood === 'dark' && air !== 'fly' ? 0.5 : 0)); loopTo('kabarcik', air === 'fly' && mood === 'dark' ? 0.5 : 0); loopTo('magara', air === 'spore' ? 0.45 : 0); loopTo('su', near[0] * 0.9); loopTo('nehir', Math.max(0, near[0] - 0.55) * 1.1); loopTo('ates', near[1]);
  if (fighting() || t < nextA) return; nextA = t + rr(5, 13); const L = rn > 0.3 ? ['gok', 'gicir'] : nt > 0.6 && air !== 'snow' && air !== 'spore' ? (ks ? ['baykus', 'kurtuluma'] : ['baykus', 'bocek', 'bocek', 'kurbagam']) : V ? ['kus', 'kus', 'ciftlik'] : air === 'leaf' ? ['kus', 'kus', 'kus', 'gicir'] : air === 'leafA' ? ['karga', 'kus', 'gicir'] : air === 'fly' ? (mood === 'dark' ? ['kurbagam', 'baykus', 'bocek', 'karga'] : ['bocek', 'baykus', 'kurbagam']) : air === 'snow' ? ['kurtuluma', 'gok'] : air === 'spore' ? ['can'] : ['gok', 'karga'];
  if (R() < 0.8) far(L[R() * L.length | 0], 0.8);
}
// ---------- Müzik ----------
// Her bölgenin parçası birkaç kez döner, sonra bir süre susar; boss dövüşünde hiç susmaz. Kuyruk bir sonraki dönüşün altında söner
const MB = {}; let M = null, want = '', wantT = 0, rest = 0;
function music() {
  const t = ac.currentTime; if (vol.mus <= 0 || !IX?.muzik) { if (M) { fade(M, 0.5); M = null; } return; } const m = IX.muzik[mood] ? mood : 'calm'; if (m !== want) { want = m; wantT = t; }
  if (M && M.m !== m && t - wantT > (m === 'boss' ? 0.3 : 2.5)) { fade(M, m === 'boss' ? 0.8 : 3); M = null; rest = 0; }
  if (!M) { if (t < rest || t - wantT < (m === 'boss' ? 0.2 : 1.5)) return; const b = MB[m]; if (!b) { const q = MB[m] = {}; decode('m_' + m).then((x) => { q.buf = x; }).catch(() => { delete MB[m]; }); for (const k in MB) if (k !== m && k !== 'boss' && MB[k].buf) delete MB[k]; return; } if (!b.buf) return; const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + (m === 'boss' ? 0.15 : 2)); g.connect(mus); M = { m, g, S: [], next: t + 0.05, n: 0 }; }
  if (t > M.next - 0.7) { if (M.n >= 3 && M.m !== 'boss') { rest = M.next + rr(18, 40); M = null; return; } const s = ac.createBufferSource(); s.buffer = MB[M.m]?.buf || null; if (!s.buffer) { M = null; return; } s.connect(M.g); s.start(Math.max(t, M.next)); M.S = [...M.S.slice(-1), s]; M.next += IX.muzik[M.m]; M.n++; }
}
function fade(q, d) { const t = ac.currentTime; q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0, t, d / 3); for (const s of q.S) try { s.stop(t + d * 1.6); } catch { /* bitti */ } }
function tick() { if (!ac || ac.state !== 'running' || !IX) return; if (vol.sfx > 0) ambience(); music(); }

// Test için: bütün bankaları açar, sesi belleğe işleyip döndürür
export async function hazir() { hep = true; await getIX(); const L = Object.keys(IX).filter((k) => k !== 'dongu' && k !== 'muzik'); for (const b of L) await bank(b)?.wait; return L.length; }
export async function bench(list, raw) {
  const keep = [ac, sfx, mus, rev, bed, mduck, evs, live], g = Object.fromEntries(Object.keys(BUS).map((k) => [k, BUS[k].g])), out = {};
  off = true; for (const [n, f] of list) { ac = new OfflineAudioContext(2, 44100 * 3, 44100); live = 0; for (const k in last) delete last[k]; setup(); f(); const b = await ac.startRendering(), d = b.getChannelData(0); let p = 0, z = 0; for (let i = 0; i < d.length; i++) { p = Math.max(p, Math.abs(d[i])); if (i && d[i] * d[i - 1] < 0) z++; } let m = 0; for (let i = 0; i < d.length; i += 2205) { let q = 0; for (let j = i; j < i + 4410 && j < d.length; j++) q += d[j] * d[j]; m = Math.max(m, Math.sqrt(q / 4410)); } out[n] = raw ? d.slice() : [p, m, z / 6 | 0]; }
  [ac, sfx, mus, rev, bed, mduck, evs, live] = keep; for (const k in g) BUS[k].g = g[k]; off = false; return out;
}
export const probe = () => ({ keys: Object.keys(last), evs: evs.length, live, ac, out: sfx, banks: Object.keys(B).filter((k) => B[k].buf), beds: Object.keys(beds).filter((k) => beds[k].s), muzik: M?.m, by: Object.fromEntries(Object.keys(BUS).map((k) => [k, evs.filter((e) => e.b === k).length])), ...tally });
