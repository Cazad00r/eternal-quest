// Bütün sesler gerçek kayıtlardır: araclar/ses/tarif.txt kayıtları keser ve katmanlar, araclar/ses/muzik.py müziği orkestra kayıtlarından kurar.
// Bankalar ses/ klasöründe; çekirdek açılışta, yaratık aileleri ve müzik yalnız gerektiğinde açılır. Kaynaklar: README.md
// Uzaktaki sesler kısılır, boğuklaşır ve sağa sola yayılır. Sesler beş öbeğe ayrılır (BUS), bkz. emit().
import { ITEMS, SOY } from './data.js';
import { indir } from './indir.js';
let ac, ust, sfx, mus, rev, timer, mood = 'calm', air = 'leaf', live = 0, lx = 0, lz = 0, surf = 'grass', shift = 0, pt = 1, cur = null, evs = [], bed, mduck, off = false, fanEnd = 0, fightT = -99, vN = 0, vT = -9, near = [0, 0];
const tally = { ok: 0, no: 0, cut: 0, yok: 0 }, vol = { sfx: 0.8, mus: 0.5, adim: 1, ort: 0.4 }, last = {}, R = Math.random, rr = (a, b) => a + R() * (b - a), KOK = new URL('../ses/', import.meta.url).href;

// ---------- Kayıt bankaları ----------
const B = {}, WHO = {}, LOOP = {}, seen = {}; let IX = null; const iz = []; // iz: testte çalan seslerin dökümü
const getIX = () => (IX ||= indir(KOK + 'dizin.json').then((b) => JSON.parse(new TextDecoder().decode(b))).then((d) => { for (const b in d) if (b !== 'muzik' && b !== 'dongu') for (const n in d[b]) WHO[n] = [b, d[b][n]]; IX = d; return d; }).catch(() => { IX = null; }));
// Dosyalar bir kez iner ve sıkıştırılmış hâliyle tarayıcının dosya deposunda (Blob) durur; oyun sırasında ağdan ses beklenmez
const HAM = {};
const ham = (f) => (HAM[f] ??= indir(KOK + f + '.mp3', 'dosya').catch((e) => { delete HAM[f]; throw e; })), decode = (f) => ham(f).then((b) => b.arrayBuffer()).then((a) => new Promise((ok, no) => coz(f).decodeAudioData(a, ok, no)));
// Müzik, ortam ve yaratık kayıtları 32 kHz açılır: kulakla fark edilmez, bellekte üçte bir daha az yer tutar
const AZ = {}; function coz(f) { const h = f === 'cekirdek' || f === 'silah' ? 44100 : 32000; if (AZ[h] === undefined) try { AZ[h] = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, h); } catch { AZ[h] = null; } return AZ[h] || ac; }
// Bankanın başındaki tık, MP3 çözücünün eklediği gecikmeyi ölçmeye yarar. İlk kayıt 0,16. saniyede başlar; en yüksek noktayı aramak yanıltır, eşiği ilk aşan nokta aranır
const tik = (buf) => { const d = buf.getChannelData(0), r = buf.sampleRate, n = Math.min(d.length, r * 0.14); for (let i = 0; i < n; i++) if (Math.abs(d[i]) > 0.15) return i / r; return 0.05; };
const saat = () => performance.now() / 1000;
// Yakında olmayan yaratıkların açılmış sesleri iki dakika sonra bellekten çıkar; yaklaşınca dosyadan yeniden açılır
let supT = 0; function supur() { const t = saat(); if (t - supT < 20) return; supT = t; for (const b in B) if (b[0] === 'c' && b[1] === '_' && B[b].buf && t - B[b].son > 120) delete B[b]; for (const n in beds) if (beds[n].buf && !beds[n].s && t - (beds[n].son || 0) > 90) delete beds[n]; }
function bank(b) {
  const q = B[b]; if (q) { q.son = saat(); return q; } const e = B[b] = { son: saat() };
  e.wait = decode(b).then((buf) => { e.t0 = tik(buf); e.buf = buf; }).catch(() => { setTimeout(() => delete B[b], 4000); }); return e;
}
// Açılış: savaş sesleri ve menü müziği beklenir. Yaratık ve ortam kayıtları oyun açıldıktan sonra arkada iner, yaklaşınca açılır; açılışı uzatmazlar. Uzak bölgelerin müziği oyun açıldıktan sonra arkada iner
export async function onyukle(on) {
  try { await getIX(); } catch { /* sessiz devam eder */ } if (!IX) return; const BL = Object.keys(IX).filter((k) => k !== 'dongu' && k !== 'muzik'), DL = Object.keys(IX.dongu).map((k) => 'd_' + k), sira = (L, k, on) => { let i = 0, n = 0; return Promise.all(Array.from({ length: k }, async () => { while (i < L.length) { const f = L[i++]; try { if (BL.includes(f) && f[1] !== '_') await bank(f).wait; else await ham(f); } catch { /* sonra yeniden denenir */ } on?.(++n / L.length); } })); };
  await sira([...BL.filter((f) => f[1] !== '_'), 'm_village'], 5, on); arkaSes = () => sira(['m_calm', ...DL, ...BL.filter((f) => f[1] === '_')], 2);
}
let arkaSes = null; export async function yakinSes() { const f = arkaSes; arkaSes = null; await f?.(); }
export async function arkada() { if (!IX) return; for (const k of [...Object.keys(IX.muzik).map((k) => 'm_' + k), 'm_koro']) try { await ham(k); } catch { return; } }
// Kayıt çalar: değişkelerden birini seçer (art arda aynısı gelmez), p hız ve perde
function smp(o, n, { g = 1, p = 1, dl = 0, dur, at = 0, v } = {}) {
  const w = WHO[n]; if (!w) return 0; const b = bank(w[0]); if (!b?.buf) { tally.yok++; return 0; }
  const E = w[1], N = (E.length - 1) / 2; let i = v ?? (R() * N | 0); if (v == null && N > 1 && i === seen[n]) i = (i + 1) % N; seen[n] = i; const len = Math.min(dur || 99, E[i * 2 + 2] - at), r = p * pt, t = ac.currentTime + shift + dl;
  const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = b.buf; s.playbackRate.value = r; const G0 = g * E[0]; a.gain.value = G0; if (dur) { a.gain.setValueAtTime(G0, t + len / r * 0.6); a.gain.linearRampToValueAtTime(0, t + len / r); } s.connect(a).connect(o); s.start(t, b.t0 + E[i * 2 + 1] + at, len);
  if (cur) cur.end = Math.max(cur.end, t + len / r); live++; s.onended = () => live--; return len / r;
}

export function initAudio() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); setup(); timer = setInterval(tick, 260); getIX(); } catch { ac = null; }
}
function setup() {
  const n = ac.sampleRate, comp = ac.createDynamicsCompressor(); comp.threshold.value = -15; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18; comp.knee.value = 10;
  // Yumuşak sınırlayıcı: kalabalık savaşta ses cızırdamaz
  const pre = ac.createGain(), lim = ac.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = (i / 512 - 1) * 1.6, a = Math.abs(x); cv[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.27 * Math.tanh((a - 0.7) / 0.27)); } lim.curve = cv; pre.gain.value = 0.62; comp.connect(pre).connect(lim).connect(ac.destination);
  ust = ac.createGain(); ust.connect(pre); sfx = ac.createGain(); mus = ac.createGain(); mduck = ac.createGain(); sfx.connect(comp); mus.connect(mduck).connect(comp); evs = []; fanEnd = 0; fightT = -99; vT = -9; bed = ac.createGain(); bed.connect(sfx);
  for (const k in BUS) { const b = BUS[k], g = b.g = ac.createGain(); let o = g; for (const [t, f, v] of b.eq || []) { const q = ac.createBiquadFilter(); q.type = t; q.frequency.value = f; if (t === 'highpass') q.Q.value = 0.5; else q.gain.value = v; o.connect(q); o = q; } o.connect(b.ust ? ust : sfx); }
  // Açık alan yankısı: hafif, giderek koyulaşan kuyruk
  const ir = ac.createBuffer(2, n * 1.5, n); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length, k = 0.5 - 0.42 * u; y += ((R() * 2 - 1) - y) * k; d[i] = y * (1 - u) ** 3.4 * (i < 500 ? i / 500 : 1); } }
  rev = ac.createConvolver(); rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = 0.1; rev.connect(rg).connect(sfx); setVol(vol);
}
export function setVol(v) { Object.assign(vol, v); if (ac) { sfx.gain.value = vol.sfx * 1.25; ust.gain.value = vol.sfx * 0.95; mus.gain.value = vol.mus * 0.8; } }
// Vaelmoor bölgelerinin müziği
const MUZ = { liman: 'sahil', kiyi: 'sahil', sazlik: 'saz', asili: 'cam', fener: 'dark' };
export const setMood = (m) => { mood = MUZ[m] || m; };
// Kahramanın sesi: kadın savaşçılarda tiz, ustada pes
let vs = 1, snf = 'savasci'; export const setVoice = (v) => { vs = v; }, setSinif = (k) => { snf = k || 'savasci'; };
let nt = 0, rn = 0, wd = 0, ks = false; export const setGok = (n, r, w = 0, k = false) => { nt = n; rn = r; wd = w; ks = k; };
export const suspend = (on) => { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); };
// Kamera hedefi, zemin ve çevre (her birkaç karede bir çağrılır). water ve fire: 0-1 yakınlık. kinds: yakındaki yaratık türleri (sesleri önceden açılır)
export function listen(x, z, surface, a, water, fire, kinds) { lx = x; lz = z; surf = surface; air = a; near = [water, fire]; if (ac && WHO.crit) for (const k of kinds || []) for (const f of famOf(k)) if (IX?.['c_' + f]) bank('c_' + f); }

// ---------- Yaratık sesleri ----------
// Her tür: [aile, perde, ek katman (ses, düzey, perde)]. Aileler: idle, aggro, atk, hurt, die
const MOB = {
  boar: ['pig', 0.92], wolf: ['dog', 1], frostw: ['dog', 0.88], karkurt: ['dog', 0.82], yagmurcu: ['kurbaga', 1.12], firtina: ['isik', 0.84, { aggro: ['yarik.aggro', 0.5, 1.4] }], kardev: ['kaya', 0.74, { aggro: ['dev.aggro', 0.9, 0.7], die: ['tas.die', 0.9, 0.7] }], alpha: ['dog', 0.72, { aggro: ['kurt.aggro', 1, 1] }], crab: ['yengec', 1], scout: ['gob', 1.12], guard: ['gob', 0.86], shaman: ['gob', 0.97, { aggro: ['golge.idle', 0.8, 1.1], atk: ['golge.idle', 0.6, 1.2] }], chief: ['dev', 0.94],
  shroom: ['mantar', 0.9], skel: ['kemik', 1], skelm: ['kemik', 0.85, { aggro: ['golge.idle', 1, 0.9], idle: ['golge.idle', 0.6, 0.9] }], spider: ['bug', 1], queen: ['bug', 0.66, { aggro: ['kaplan.atk', 0.6, 0.9], die: ['kaplan.hurt', 0.8, 0.8] }], golem: ['kaya', 1], iceg: ['kaya', 1.08, { hurt: ['tas.hurt', 0.6, 1], aggro: ['tas.hurt', 0.6, 0.8], die: ['tas.die', 0.6, 1] }],
  imp: ['iblis', 1.05], lord: ['kaplan', 0.9], cehennem: ['iblis', 0.62, { aggro: ['kaplan.atk', 0.55, 0.9], die: ['kaplan.hurt', 0.52, 0.9] }], boss: ['agac', 1], bandit: ['haydut', 0.94], archer: ['haydut', 1.08], leech: ['suluk', 1], toad: ['kurbaga', 1], king: ['kurbaga', 0.66, { aggro: ['kaplan.atk', 0.5, 0.7], die: ['kaplan.hurt', 0.6, 0.7] }], drowned: ['olu', 1], witch: ['cadi', 1],
  root: ['kok', 1], wisp: ['isik', 1], bat: ['yarasa', 1], shadow: ['golge', 1.05], stag: ['geyik', 1, { aggro: ['isik.idle', 0.8, 1] }], warden: ['agac', 0.92, { aggro: ['tas.hurt', 0.6, 0.6], die: ['tas.die', 0.8, 0.8], hurt: ['tas.hurt', 0.5, 0.8] }], echo: ['golge', 0.7, { aggro: ['kaplan.aggro', 0.55, 0.8], atk: ['kaplan.atk', 0.5, 0.8], die: ['kaplan.die', 0.6, 0.75] }], rift: ['yarik', 1], stone: ['tas', 1], goktas: ['tas', 0.8],
  sazpusu: ['kaplan', 1.32, { atk: ['dog.atk', 0.4, 1.15] }], fenerci: ['kurbaga', 0.8, { idle: ['isik.idle', 0.5, 0.8], aggro: ['a_su', 0.8, 0.7] }], tuzheykel: ['tas', 1.16, { aggro: ['golge.idle', 0.7, 1.15], atk: ['golge.atk', 0.6, 1.1] }], cancrab: ['yengec', 0.92, { aggro: ['can_k', 0.7, 0.86], hurt: ['cam_t', 0.4, 0.62], die: ['can_k', 0.9, 0.62] }],
  korsan: ['haydut', 1, { aggro: ['celik', 0.5, 1] }], karga: ['yarasa', 0.86, { idle: ['karga', 0.5, 1.05], aggro: ['karga', 0.9, 1.1], die: ['karga', 0.7, 0.8] }], cantas: ['olu', 0.66, { aggro: ['can_b', 1, 0.94], atk: ['dev.atk', 0.6, 0.72], hurt: ['can_k', 0.35, 0.5], die: ['can_b', 1.1, 0.72] }],
  leviathan: ['kaplan', 0.6, { aggro: ['dev.aggro', 1, 0.52], atk: ['a_su', 1, 0.55], hurt: ['dev.hurt', 0.6, 0.6], die: ['dev.die', 1, 0.5] }], camyuru: ['kaya', 0.82, { aggro: ['cam_t', 0.9, 0.55], atk: ['cam_t', 0.4, 0.7], hurt: ['cam_t', 0.7, 0.85], die: ['tas.die', 0.9, 0.7] }],
  camkarinca: ['bug', 1.45, { idle: ['cam_t', 0.18, 1.7], hurt: ['cam_t', 0.35, 1.5], die: ['cam_t', 0.55, 1.35] }], camyuva: ['tas', 1.25, { hurt: ['cam_t', 0.5, 0.8], die: ['cam_t', 1, 0.6] }], aynapence: ['kaplan', 1.14, { aggro: ['cam_t', 0.35, 1.2], hurt: ['cam_t', 0.35, 1.2], die: ['cam_t', 0.6, 0.9] }],
  zincirmaymun: ['gob', 1.42, { idle: ['h_armor', 0.25, 1.5], aggro: ['h_armor', 0.35, 1.3], atk: ['h_armor', 0.3, 1.4] }], yildirimkeci: ['geyik', 0.94, { aggro: ['simsek', 0.4, 1.3], atk: ['simsek', 0.3, 1.5] }],
  boszirh: ['olu', 0.8, { aggro: ['h_armor', 0.6, 0.7], atk: ['h_armor', 0.35, 0.8], hurt: ['h_armor', 0.5, 0.75], die: ['h_armor', 0.9, 0.6] }], zirhkol: ['golge', 1.2, { atk: ['celik', 0.4, 1.1], die: ['h_armor', 0.7, 0.9] }], zirhbas: ['olu', 1.12, { atk: ['h_armor', 0.4, 1.1], die: ['h_armor', 0.7, 1] }],
  stormwing: ['kaplan', 0.72, { idle: ['karga', 0.6, 0.6], aggro: ['karga', 1, 0.5], atk: ['karga', 0.7, 0.62], hurt: ['karga', 0.5, 0.7], die: ['kaplan.die', 0.8, 0.7] }], isoldek: ['isik', 0.7, { aggro: ['golge.aggro', 0.7, 1.25], hurt: ['cam_t', 0.4, 0.9], die: ['cam_t', 0.9, 0.6] }], isikayna: ['tas', 1.2, { hurt: ['cam_t', 0.7, 1.1], die: ['cam_t', 1, 0.9] }], zincirb: ['tas', 0.9, { hurt: ['celik', 0.4, 0.9] }],
  camruh: ['isik', 1.08, { hurt: ['cam_t', 0.5, 1.1], die: ['cam_t', 0.8, 0.9] }], camyengec: ['yengec', 1.04, { hurt: ['cam_t', 0.4, 0.8], die: ['cam_t', 0.8, 0.7] }],
};
for (const k in SOY) if (!MOB[k] && MOB[SOY[k]]) { const [a, p, x] = MOB[SOY[k]]; MOB[k] = [a, +(p * 0.93).toFixed(2), ...(x ? [x] : [])]; }
const FAM = {}, famOf = (k) => FAM[k] ||= MOB[k] ? [...new Set([MOB[k][0], ...Object.values(MOB[k][2] || {}).map((q) => q[0].split('.')[0])])] : [];

// ---------- Kahraman ----------
// f: savuruşun perdesi (hafif kılıç tiz, ağır kılıç pes), ring: çeliğin sürtünmesi, el: silahın özü (ses, düzey, perde)
// Silahın türü kendi kayıtlarını seçer (sw_, swb_, v_, vz_). f: aynı türde ağır silah biraz daha pes, el: silahın özü (ses, düzey, perde)
const WPN = { eski_kilic: { f: 1 }, savas_baltasi: { f: 0.96 }, kurt_disi: { f: 1.05, el: ['kemik.hurt', 0.2, 1.5] }, hukumdar_kilici: { f: 0.92, el: ['golge.idle', 0.3, 1.5] }, cehennem_kilici: { f: 0.9, el: ['ca_fire', 0.4, 1.1] }, avci_kilici: { f: 1.05 }, goblin_satiri: { f: 0.94 }, sef_kilici: { f: 0.92 }, kemik_kilic: { f: 0.98, el: ['kemik.hurt', 0.25, 1.3] }, buz_kilici: { f: 1.03, el: ['la_ice', 0.35, 1.35] }, kor_kilici: { f: 0.94, el: ['ca_fire', 0.3, 1.3] }, kristal_kilic: { f: 1.05, el: ['isik.hurt', 0.5, 1.2] } }, YOK = { f: 1 };
const turOf = (w) => { const t = ITEMS[w]?.w; return t && WHO['sw_' + t] ? t : t === 'yay' ? 'ok' : 'kilic'; };
const STEPF = [1, 1.05, 0.96, 0.92];
function swingS(o, w, n, big) {
  const W = WPN[w] || YOK, t = turOf(w), f = W.f * STEPF[n % 4] * rr(0.97, 1.03); smp(o, (big ? 'swb_' : 'sw_') + (t === 'ok' ? 'asa' : t), { p: f }); if (big && (t === 'kilic' || t === 'hancer')) smp(o, 'celik', { p: rr(0.97, 1.05) * f, dl: 0.02 });
  // Nefes: yalnız ağır ve kombo bitiren vuruşta, o da her seferinde değil
  if (big) { if (R() < 0.55) smp(o, 'bagir', { p: rr(0.96, 1.04) * vs, dl: 0.04, g: 0.85 }); } else if (n === 2 && R() < 0.5) smp(o, 'nefes', { p: rr(0.95, 1.06) * vs, g: 0.8 });
}
// Oyundaki olay adı > kayıt
const FX = { can: 'can_b', can2: 'can_k', cam: 'cam_t', crit: 'crit', finish: 'son', parry: 'karsi', dodge: 'kacin', perfect: 'an', warn: 'uyari', bigwarn: 'buyukuyari', slam: 'ezme', cast: 'ca_magic', fire: 'ca_fire', spit: 'tukur', puff: 'toz', coin: 'altin', item: 'esya', rare: 'nadir', equip: 'ku_deri', level: 'seviye', quest: 'gorev', potion: 'iksir', skill: (o) => smp(o, 'ye_' + snf), ult: (o) => smp(o, snf === 'savasci' ? 'ulti' : 'ulti_' + snf), ui: 'ui', no: 'uyarma', dead: 'oldun', zone: 'bolge', portal: 'gecit', draw: 'yay_ger', bow: 'yay', bowb: 'yayb', throw: 'at', flyby: 'ok_gec', lunge: 'atil', splat: 'vicik', debris: 'moloz', iceslam: 'buzkir', vines: 'sarmasik', power: 'bitir', open: 'uiac', close: 'uikapa', page: 'sayfa', anvil: 'ors', quench: 'suverme', grind: 'bileme', sweep: 'supurge', hen: (o) => smp(o, 'ciftlik', { v: 3, g: 0.7, p: rr(0.95, 1.1) }), horse: (o) => smp(o, 'burun', { p: rr(0.92, 1.05) }), kanat: (o) => { for (let i = 0; i < 5; i++) smp(o, 's_wing', { g: 0.75 - i * 0.12, p: rr(1.15, 1.45), dl: i * 0.085 }); smp(o, 'kus', { g: 0.5, p: rr(1.05, 1.2), dl: 0.05 }); }, havla: (o) => smp(o, 'dog.hurt', { g: 1.5, p: rr(0.82, 0.95) }), neigh: (o) => smp(o, 'kisne', { p: rr(0.95, 1.05) }), kaz: (o) => { smp(o, 'a_dirt', { g: 2, p: rr(0.62, 0.74) }); smp(o, 'moloz', { g: 0.3, p: rr(1.2, 1.4), dl: 0.05 }); }, zap: 'simsek', freeze: 'don', steam: (o) => smp(o, 'suverme', { g: 0.6, p: rr(1.2, 1.4), dur: 0.7 }), metal: (o) => { smp(o, 'h_armor', { g: 1.2, p: rr(0.72, 0.82) }); smp(o, 'moloz', { g: 0.5, p: 1.3, dl: 0.05 }); }, gok: (o) => smp(o, 'gok', { g: 1.5, p: rr(0.9, 1.05) }), locked: 'kilitli', unlock: 'kilitac', key: 'anahtar', efsun: 'efs', smith: (o) => [0, 0.42, 0.84].forEach((d, i) => smp(o, 'ors', { dl: d, g: 1.5, v: i })) };
// Yaratığın darbesi: ağız, pençe, boynuz, silah
const HAND = { boar: 'tusk', stag: 'tusk', wolf: 'bite', frostw: 'bite', karkurt: 'bite', yagmurcu: 'tongue', alpha: 'bite', crab: 'pinch', scout: 'stab', guard: 'blade', shaman: 'staff', skel: 'rust', skelm: 'staff', spider: 'sting', queen: 'sting', imp: 'claw', bandit: 'blade', archer: 'stab', leech: 'suck', toad: 'tongue', king: 'tongue', drowned: 'rust', witch: 'staff', bat: 'wing', shadow: 'dark', echo: 'dark', sazpusu: 'claw', fenerci: 'bite', tuzheykel: 'dark', cancrab: 'pinch', korsan: 'blade', karga: 'wing', cantas: 'great', camkarinca: 'pinch', aynapence: 'claw', zincirmaymun: 'claw', yildirimkeci: 'tusk', boszirh: 'blade', zirhkol: 'blade', zirhbas: 'great' };
for (const k in SOY) if (HAND[SOY[k]]) HAND[k] ??= HAND[SOY[k]];
const kindOf = (k, at) => (at === 'claw' && k !== 'bat' ? 'claw' : HAND[k] || 'great');
const YARA = new Set(['cut', 'rip', 'blunt', 'arrow', 'stone', 'fire', 'ice', 'poison', 'magic']), TYPE = { blade: 'cut', rust: 'cut', stab: 'cut', dark: 'cut', bite: 'rip', claw: 'rip', sting: 'rip', wing: 'rip' };

// ---------- Ses düzeni ----------
// Aksiyon oyunlarındaki düzen: her öbeğin sınırlı sesi ve önceliği var, önemli ses ötekileri kısar ama hiçbir ses ortasından kesilmez.
// n: öbekte aynı anda en çok kaç ses. pr: öncelik; yer kalmayınca düşük öncelikli ses hiç başlamaz.
// hero: oyuncunun vuruşu ve yarası. threat: üstüne gelen saldırı. mob: yaratık sesleri. world: adım, düşme. ui: arayüz
// odul: seviye, görev, ganimet ezgisi. Savaşın sıkıştırıcısına girmez, tek tek ve sonuna kadar çalar
const BUS = { hero: { n: 4, pr: 3, eq: [['peaking', 3000, 1.5]] }, threat: { n: 2, pr: 2.5 }, mob: { n: 2, pr: 1, eq: [['highpass', 60], ['highshelf', 6500, -2]] }, world: { n: 2, pr: 0.5, eq: [['highshelf', 6000, -2]] }, ui: { n: 3, pr: 3, ust: 1 }, odul: { n: 9, pr: 9, ust: 1 } }, TOP = 8;
// Kombo düzeni: yetenek imzası ve element patlaması art arda her basışta değil, bu aralıklarla duyulur (sn); aradaki basışları vuruşun kendisi taşır
const TEK = { skill: 1.4, crit: 0.4, son: 0.5, etki: 0.32, karsi: 0.4 }, ETKI = new Set(['slam', 'iceslam', 'zap', 'freeze', 'fire', 'steam', 'debris', 'vines', 'splat', 'puff', 'metal']);
const sira = (k) => { if (!ac) return false; const t = ac.currentTime; if (t - (last['^' + k] ?? -9) < TEK[k]) return false; last['^' + k] = t; return true; };
// Aynı kökten sesler sıraya girer: ara dolmadan yenisi çalınmaz (sn)
const ARA = { hurt: 0.7, atk: 0.45, aggro: 0.8, die: 0.12, idle: 9 };
const now = () => ac.currentTime + shift, fighting = () => ac && ac.currentTime - fightT < 4.5;
// Önemli bir ses çalarken ötekiler kısa süre geri çekilir
function duck(list, v, hold) { const t = now(); for (const k of list) { const p = (k === 'mus' ? mduck : k === 'bed' ? bed : BUS[k].g).gain; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, 0.018); p.setTargetAtTime(1, t + hold, 0.16); } }
const cekil = (e, t, v) => e.a.gain.setTargetAtTime(v * e.g, t, 0.075);
function emit(b, key, fn, { x, z, g = 0.8, gap = 0.045, wet = 0.22, pr = BUS[b].pr, dl = 0, p = 1, sus } = {}) {
  if (!ac || (ac.state !== 'running' && !off) || vol.sfx <= 0) return false; const t = ac.currentTime; if (t - (last[key] ?? -9) < gap) return false; let pan = 0, far = 0;
  if (x != null) { const d = Math.hypot(x - lx, z - lz); if (!(d <= 26)) return false; far = d; g *= 1 / (1 + (d / 8) ** 2); pan = Math.max(-0.75, Math.min(0.75, (x - lx) / 13)); }
  evs = evs.filter((e) => e.end > t); if (b !== 'odul' && live > (pr >= 2.5 ? 60 : 36)) { tally.no++; return false; }
  // Uzaktaki yaratık yakındakinin önüne geçmez
  const w = pr - Math.min(0.4, far * 0.03), L = evs.filter((e) => e.b === b); if (w < 2.4 && evs.filter((e) => e.b !== 'odul' && e.b !== 'ui').length >= TOP) { tally.no++; return false; }
  if (L.length >= BUS[b].n) { let q = L[0]; for (const e of L) if (e.w < q.w || (e.w === q.w && e.end < q.end)) q = e; if (q.w > w || (q.w === w && q.end - t > 0.12)) { tally.no++; return false; } cekil(q, t, 0); q.end = 0; tally.cut++; }
  // Aynı kökten yeni ses gelince eskisi kesilmez, kuyruğu yumuşakça geriye çekilir
  if (sus) for (const e of evs) if (sus.includes(e.key) && e.end > t && !e.c) { e.c = 1; cekil(e, t + dl, 0.22); }
  last[key] = t; tally.ok++; const a = ac.createGain(); a.gain.value = g; let o = a;
  if (far > 5) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.value = Math.max(1500, 16000 * Math.exp((5 - far) / 7)); o.connect(f); o = f; }
  if (ac.createStereoPanner && Math.abs(pan) > 0.04) { const q = ac.createStereoPanner(); q.pan.value = pan; o.connect(q); o = q; } o.connect(BUS[b].g); if (wet) { const q = ac.createGain(); q.gain.value = wet; o.connect(q).connect(rev); }
  const e = { b, w, a, g, key, end: t + 0.05 }; evs.push(e); cur = e; shift = dl; pt = p; try { fn(a); } finally { cur = null; shift = 0; pt = 1; } if (off) iz.push([+(t + dl).toFixed(2), key, +(e.end - t - dl).toFixed(2)]); return true;
}

const WHERE = { crit: 'hero', bowb: 'hero', finish: 'hero', parry: 'hero', perfect: 'hero', dodge: 'hero', skill: 'hero', ult: 'hero', dead: 'hero', power: 'hero', potion: 'hero', warn: 'threat', bigwarn: 'threat', slam: 'threat', fire: 'threat', spit: 'threat', cast: 'threat', puff: 'threat', splat: 'threat', debris: 'threat', iceslam: 'threat', zap: 'threat', freeze: 'threat', steam: 'world', metal: 'hero', gok: 'world', vines: 'threat', throw: 'threat', flyby: 'threat', lunge: 'threat', anvil: 'world', quench: 'world', grind: 'world', sweep: 'world', hen: 'world', horse: 'world', havla: 'world', can: 'world', can2: 'world', cam: 'world', kanat: 'world', neigh: 'world' };
// Ödül ezgileri üst üste binmez, sıraya girer
const FAN = { level: 2.2, quest: 2.2, rare: 1.5, item: 0.7, zone: 1.8 };
const DUCK = { crit: [['mob', 'mus', 'world'], 0.55, 0.14], son: [['mob', 'mus', 'world'], 0.6, 0.14], parry: [['mob', 'world', 'mus'], 0.35, 0.3], bigwarn: [['mob', 'world', 'bed', 'mus'], 0.45, 0.45], ult: [['mob', 'threat', 'world', 'bed', 'mus'], 0.3, 1], dead: [['mob', 'threat', 'world', 'bed', 'mus'], 0.15, 4], level: [['mus', 'mob', 'world', 'threat', 'hero'], 0.45, 2.1], quest: [['mus', 'mob', 'world', 'threat', 'hero'], 0.45, 2.1], rare: [['mus', 'mob', 'world', 'threat', 'hero'], 0.55, 1.4], slam: [['mob', 'mus'], 0.7, 0.18] };
const KOY = new Set(['anvil', 'quench', 'grind', 'sweep', 'hen', 'horse', 'havla']); // köy işleri: hepsi birden değil, sırayla ve kısık
const run = (n) => (typeof FX[n] === 'function' ? FX[n] : (o) => smp(o, FX[n]));
export function play(n, x, z) {
  if (!FX[n] || !ac) return; const b = FAN[n] ? 'odul' : WHERE[n] || 'ui', o = { x, z, g: 1, wet: n === 'ui' || n === 'coin' || n === 'open' || n === 'close' || n === 'page' ? 0.05 : 0.2 }; if (n === 'draw') o.g = 0.8; if (KOY.has(n)) { const t = ac.currentTime; if (t - (last.koy ?? -9) < 2.4) return; last.koy = t; o.g = 0.5; } if (b === 'threat') fightT = ac.currentTime;
  if (n === 'skill' && !sira('skill')) return; if (n === 'parry' && !sira('karsi')) return; if (ETKI.has(n) && !sira('etki')) return;
  if (FAN[n]) { const t = ac.currentTime; o.dl = Math.max(0, fanEnd - t); if (o.dl > (n === 'item' || n === 'zone' ? 0.3 : 5) || (n === 'zone' && fighting())) return; if (emit(b, n, run(n), o)) { fanEnd = t + o.dl + FAN[n]; if (DUCK[n]) { shift = o.dl; duck(...DUCK[n]); shift = 0; } } return; }
  if (n === 'warn') o.pr = 1.5; if (b === 'world') { o.pr = 0.6; o.gap = 0.1; } if (emit(b, n, run(n), o) && DUCK[n]) duck(...DUCK[n]);
}
// Kahraman: savuruş ve isabet. nth: aynı savuruşta kaçıncı yaratık; ilki tam, sonrakiler kısa arayla ve kısık
export const swing = (w, n, big) => { emit('hero', 'sw', (o) => swingS(o, w, n, big), { g: 0.85, pr: 2.6, wet: 0.12, gap: 0.13, sus: ['sw'] }); };
const SERT = new Set(['armor', 'stone', 'crystal', 'shell', 'bone']), ELS = { ates: 'la_fire', buz: 'la_ice', simsek: 'ca_sim' };
// tek: 'crit' ya da 'son' (ağır, bitirici). el: vuruşun elementi. uz: ok ya da büyü küresi
export function hit(mat, x, z, strong, nth = 0, w, { tek, el, uz } = {}) {
  if (ac) fightT = ac.currentTime; const g = [1, 0.4][nth] ?? 0; if (!g) return; if (tek && !nth && !sira(tek)) tek = null; const W = WPN[w], t = turOf(w), buyu = t === 'asa' && uz, m = WHO['h_' + mat] ? 'h_' + mat : 'h_flesh';
  emit('hero', 'h' + nth, (o) => {
    if (buyu) { smp(o, ELS[el] || 'la_magic', { g: 0.9 }); if (tek && !nth) smp(o, m, { g: 0.6 }); return; }
    smp(o, m, { g: tek ? 0.55 : 0.85 }); if (nth) return; if (tek) smp(o, tek); else smp(o, (SERT.has(mat) ? 'vz_' : 'v_') + (uz ? 'ok' : t === 'ok' ? 'asa' : t), { g: strong ? 1 : 0.8 });
    if (el && tek) smp(o, ELS[el], { g: 0.45, dl: 0.03, dur: 0.5 }); else if (W?.el && R() < 0.5) smp(o, W.el[0], { g: W.el[1], p: W.el[2], dur: 0.4 });
  }, { x, z, g: (strong ? 1.15 : 1) * g, gap: nth ? 0.3 : 0.085, wet: 0.15, dl: nth * 0.045, pr: 3 - nth * 0.8, p: rr(0.95, 1.05), sus: nth ? null : ['sw', 'h0'] }); if (tek && !nth && DUCK[tek]) duck(...DUCK[tek]);
}
// Kuşanma: eşyanın türüne göre kın, sap, zırh, deri ya da takı sesi
export const kusan = (id) => { const d = ITEMS[id] || {}, k = d.slot === 'weapon' ? 'ku_' + (d.w || 'kilic') : d.slot === 'neck' || d.slot === 'ring' ? 'ku_taki' : d.slot === 'boots' ? 'ku_bot' : /deri|avci|sargi|kitap|sadak/.test(id) ? 'ku_deri' : 'ku_metal'; emit('ui', 'equip', (o) => smp(o, WHO[k] ? k : 'ku_metal'), { g: 1, gap: 0.12, wet: 0.08 }); };
// Yanında dövüşen gezginlerin vuruşu: oyuncunun vuruşunu bastırmayacak kadar kısık
export const ally = (mat, x, z) => emit('world', 'ally', (o) => smp(o, WHO['h_' + mat] ? 'h_' + mat : 'h_flesh'), { x, z, g: 0.28, gap: 0.3, wet: 0.2, pr: 0.6, p: rr(0.86, 1.06) });
export const wound = (kind, x, big) => { // big: hasarın cana oranı
  if (!ac) return; fightT = ac.currentTime; const k = TYPE[kind] || (YARA.has(kind) ? kind : 'blunt');
  if (emit('hero', 'hurt', (o) => { smp(o, 'y_' + k); smp(o, big > 0.2 ? 'aci3' : big > 0.07 ? 'aci2' : 'aci1', { p: rr(0.96, 1.04) * vs, dl: 0.03, g: big > 0.07 ? 1 : 0.75 }); }, { g: 0.95 + Math.min(0.4, big * 1.5), pr: 3.5, wet: 0.25 })) duck(['mob', 'world', 'mus'], 0.5, 0.16);
};
// Kritik canda kısık kalp atışı: gerçek bir gümlemenin pes hâli. On atıştan sonra susar, uyarı ekranda sürer
let kalpT = 0; export function kalp(on) { clearInterval(kalpT); if (!on) return; let n = 0; const f = () => { if (++n > 10) return clearInterval(kalpT); emit('ui', 'kalp', (o) => { smp(o, 'gum', { p: 0.62, g: 0.8 }); smp(o, 'gum', { p: 0.55, g: 0.5, dl: 0.25 }); }, { g: 0.6, gap: 0.5, wet: 0.02, pr: 2.6 }); }; f(); kalpT = setInterval(f, 1250); }
export const guard = (kind, wood) => { emit('hero', 'block', (o) => { smp(o, wood ? 'blokt' : 'blok'); if (kind === 'arrow') smp(o, 'la_arrow', { g: 0.8 }); else if (WHO['la_' + kind]) smp(o, 'la_' + kind, { g: 0.8, dl: 0.02 }); }, { g: 1.1, pr: 3.2, p: rr(0.94, 1.05) }); };
// Yaratık: ses kişiye göre biraz pes ya da tiz (p). nth: aynı savuruşta kaçıncı
const MG = { idle: 0.85, hurt: 0.65, atk: 0.8, aggro: 0.8, die: 0.85 }, MP = { die: 1.6, aggro: 1.2, atk: 1.3, hurt: 1, idle: 0 }, MD = { hurt: 0.045, die: 0.08 }, MU = { die: 1.1, aggro: 1, hurt: 0.4 }; // MU: sıradan yaratığın sesi savaşı doldurmasın diye en uzun süre
export function mob(k, act, x, z, p = 1, big = false) {
  if (!ac || !MOB[k] || (act === 'idle' && fighting())) return; const t = ac.currentTime; if (!big && t - (last['~' + act] ?? -99) < ARA[act]) return; if (act === 'atk' && !big && R() < 0.35) return; if (act !== 'idle') fightT = t; const [f, q, ek] = MOB[k], n = WHO[f + '.' + act] ? f + '.' + act : f + '.hurt';
  if (WHO[n] && !bank(WHO[n][0])?.buf) return;
  // Aynı anda bağıranlar art arda dizilir ve giderek kısılır
  vN = t - vT < 0.1 ? vN + 1 : 0; vT = t; if (vN > 1 && !big) return; const ok = emit('mob', k + act, (o) => { const dur = big ? undefined : MU[act]; smp(o, n, { p: q, dur }); const e = ek?.[act]; if (e) smp(o, e[0], { g: e[1], p: e[2], dur }); }, { x, z, g: (MG[act] || 1) * 0.68 ** vN, gap: act === 'hurt' ? 0.16 : act === 'idle' ? 1.2 : 0.09, wet: 0.25, pr: (MP[act] ?? 1) + (big ? 1.5 : 0), dl: (MD[act] || 0) + vN * 0.07, p: p * rr(0.96, 1.04) }); if (ok) last['~' + act] = t; if (ok && big && act !== 'hurt') duck(['mus', 'bed'], 0.5, 0.8);
}
// Yaratığın yenilmesi: tok bir gümleme ve bitiriş vuruşu, "kestim" duygusunu bu verir. Savaşın geri kalanı kısa süre geri çekilir
export const yendi = (x, z, big) => { if (emit('hero', 'yendi', (o) => { smp(o, 'gum', { g: big ? 1 : 0.7, p: big ? 0.8 : 1.05 }); smp(o, 'son', { g: big ? 0.8 : 0.5, p: big ? 0.85 : 1 }); }, { x, z, g: 1, gap: 0.18, wet: 0.22, pr: 3.2, p: rr(0.96, 1.05) })) duck(['mus', 'world', 'threat'], 0.6, 0.2); };
export const strike = (k, at, x, z, big) => { if (ac) fightT = ac.currentTime; const n = big && kindOf(k, at) !== 'dark' ? 'great' : kindOf(k, at); emit('threat', big ? 'stb' : 'st', (o) => smp(o, 's_' + n, { p: big ? 0.85 : 1 }), { x, z, gap: 0.16, p: rr(0.94, 1.06) }); };
export const woundOf = (k, at) => kindOf(k, at);
export const charge = (el, x, z) => { emit('threat', 'ch' + el, (o) => smp(o, 'ch_' + el), { x, z, pr: 1.8, gap: 0.12 }); };
export const cast = (el, x, z, mine) => { if (mine) return emit('hero', 'bc', (o) => smp(o, 'ca_' + el), { x, z, g: 0.95, gap: 0.05, wet: 0.2, pr: 2.7, p: rr(0.95, 1.05), sus: ['bc'] }); if (ac) fightT = ac.currentTime; emit('threat', 'ca' + el, (o) => smp(o, 'ca_' + el), { x, z, gap: 0.06, p: rr(0.95, 1.05) }); };
export const land = (el, x, z) => { emit('threat', 'la' + el, (o) => smp(o, 'la_' + el), { x, z, pr: 1.6, p: rr(0.95, 1.05) }); };
export const fall = (mat, x, z, big) => { emit('world', 'fall', (o) => smp(o, WHO['d_' + mat] ? 'd_' + mat : 'd_flesh', { p: big ? 0.8 : 1, dur: big ? 1.2 : 0.55 }), { x, z, g: big ? 1.4 : 1, gap: 0.07, pr: big ? 1.4 : 0.9, wet: 0.25, p: rr(0.94, 1.06) }); };
export function stomp(x, z, g = 1) { emit('world', 'stomp', (o) => smp(o, 'gum'), { x, z, g, gap: 0.12, wet: 0.15, pr: 0.8, p: rr(0.92, 1.08) }); }
// Ayak sesi: zemine göre değişir, sağ ve sol adım biraz farklıdır. Savaşta geri çekilir
let foot = 0; const ADIM = { grass: 1.55, dirt: 1.6, wood: 1.7, snow: 1.45, stone: 1.75, su: 1.1 };
export function step(g = 1) { foot ^= 1; emit('world', 'step', (o) => smp(o, WHO['a_' + surf] && bank(WHO['a_' + surf][0])?.buf ? 'a_' + surf : 'a_grass'), { g: g * (ADIM[surf] || 1.5) * vol.adim * (fighting() ? 0.5 : 1), gap: 0.12, wet: 0.08, pr: 0.4, p: rr(0.95, 1.05) * (foot ? 1.03 : 0.97) }); }
// Nal sesi: toprakta tok, taşta ve tahtada tiz
export function hoof(g = 1) { emit('world', 'nal', (o) => smp(o, surf === 'su' ? 'a_su' : surf === 'stone' || surf === 'wood' ? 'nal_sert' : 'nal_yum'), { g: g * 1.35 * vol.adim, gap: 0.05, wet: 0.1, pr: 0.45, p: rr(0.93, 1.07) }); }

// ---------- Ortam ----------
// Kesintisiz döngüler: rüzgâr, yaprak, su, ateş, gece, bataklık. Duyulmayan döngü durdurulur
const beds = {}, YEL = { leaf: 0.8, leafA: 0.7, fly: 0.35 }, KAR = { snow: 1.1, dust: 0.75, ember: 0.65 };
// Ortam döngüleri bir kez açılır; susunca yalnız çalan kaynak bırakılır
function ortam(n) { if (beds[n]) return beds[n]; const q = beds[n] = {}; q.wait = decode('d_' + n).then((b) => { q.buf = b; q.son = saat(); }).catch(() => { delete beds[n]; }); return q; }
function loopTo(n, v) {
  const d = IX?.dongu?.[n]; if (!d) return; const e = beds[n], t = ac.currentTime; if (!e) { if (v >= 0.03) ortam(n); return; }
  if (!e.buf) return; if (!e.s) { if (v < 0.03) return; e.a = ac.createGain(); e.a.gain.value = 0; e.a.connect(bed); e.s = ac.createBufferSource(); e.s.buffer = e.buf; e.s.loop = true; e.s.loopStart = 0.14; e.s.loopEnd = 0.14 + d[1]; e.s.connect(e.a); e.s.start(t, 0.14 + R() * d[1] * 0.9); }
  e.a.gain.setTargetAtTime(v * d[0], t, 0.7); if (v < 0.03) { if (!e.z) e.z = t; else if (t - e.z > 5) { e.s.stop(); e.s = e.a = null; e.z = 0; e.son = saat(); } } else e.z = 0;
}
const far = (n, g) => { const o = ac.createGain(), f = ac.createBiquadFilter(), w = ac.createGain(); o.gain.value = g * rr(0.6, 1); f.type = 'lowpass'; f.frequency.value = 5200; w.gain.value = 0.9; o.connect(f); let q = f; if (ac.createStereoPanner) { q = ac.createStereoPanner(); q.pan.value = rr(-0.8, 0.8); f.connect(q); } q.connect(bed); q.connect(w).connect(rev); smp(o, n, { p: rr(0.95, 1.06) }); };
let nextA = 0;
// En baskın iki döngü duyulur, ötekiler susar; müzik çalarken ve dövüşürken ortam geri çekilir. Düzeyi ayarlardaki "Ortam sesi" verir
const ORT = ['yaprak', 'ruzgar', 'koyd', 'yagmur', 'gece', 'kabarcik', 'magara', 'su', 'nehir', 'ates'];
function ambience() {
  const t = ac.currentTime, V = mood === 'village', gust = 0.75 + 0.25 * Math.sin(t * 0.21) * Math.sin(t * 0.13 + 1), k = vol.ort * 1.25 * (M ? 0.7 : 1) * (fighting() ? 0.35 : 1);
  const v = [(YEL[air] || 0) * gust * (V ? 0.5 : 0.9), Math.max(KAR[air] || 0, wd * 1.2) * gust, V ? 0.6 : 0, rn * 1.2, nt > 0.5 && !ks && air !== 'snow' && air !== 'ember' ? 0.7 : air === 'fly' || mood === 'dark' ? 0.5 : 0, air === 'fly' && mood === 'dark' ? 0.4 : 0, air === 'spore' ? 0.45 : 0, near[0] * 0.8, Math.max(0, near[0] - 0.55) * 1.1, near[1] * 0.8];
  const esik = [...v].sort((x, y) => y - x)[1]; let n = 0; ORT.forEach((q, i) => { const on = v[i] >= esik && v[i] > 0 && n < 2; if (on) n++; loopTo(q, on ? v[i] * k : 0); });
  if (fighting() || t < nextA) return; const ilk = !nextA; nextA = t + rr(24, 60); if (ilk || vol.ort <= 0) return; const L = rn > 0.3 ? ['gok', 'gicir'] : nt > 0.6 && air !== 'snow' && air !== 'spore' ? (ks ? ['baykus', 'kurtuluma'] : ['baykus', 'bocek', 'bocek', 'kurbagam']) : V ? ['kus', 'kus', 'ciftlik'] : air === 'leaf' ? ['kus', 'kus', 'kus', 'gicir'] : air === 'leafA' ? ['karga', 'kus', 'gicir'] : air === 'fly' ? (mood === 'dark' ? ['kurbagam', 'baykus', 'bocek', 'karga'] : ['bocek', 'baykus', 'kurbagam']) : air === 'snow' ? ['kurtuluma', 'gok'] : air === 'spore' ? ['can'] : ['gok', 'karga'];
  if (R() < 0.7) far(L[R() * L.length | 0], 1.1 * vol.ort);
}
// ---------- Müzik ----------
// Her bölgenin parçası birkaç kez döner, sonra bir süre susar; boss dövüşünde hiç susmaz. Kuyruk bir sonraki dönüşün altında söner
const MB = {}; let M = null, want = '', wantT = 0, rest = 0;
function music() {
  const t = ac.currentTime; if (vol.mus <= 0 || !IX?.muzik) { if (M) { fade(M, 0.5); M = null; } return; } const m = IX.muzik[mood] ? mood : 'calm'; if (m !== want) { want = m; wantT = t; }
  if (MB.boss?.buf && m !== 'boss' && t - wantT > 40) delete MB.boss;
  if (M && M.m !== m && t - wantT > (m === 'boss' ? 0.3 : 2.5)) { fade(M, m === 'boss' ? 0.8 : 3); M = null; rest = 0; }
  if (!M) { if (t < rest || t - wantT < (m === 'boss' ? 0.2 : 1.5)) return; const b = MB[m]; if (!b) { const q = MB[m] = {}; decode('m_' + m).then((x) => { q.buf = x; }).catch(() => { delete MB[m]; }); for (const k in MB) if (k !== m && k !== 'boss' && MB[k].buf) delete MB[k]; return; } if (!b.buf) return; const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + (m === 'boss' ? 0.15 : 2)); g.connect(mus); M = { m, g, S: [], next: K && m !== 'boss' ? olcu(t + 0.05) : t + 0.05, n: 0 }; if (K) K.b0 = Math.round((M.next - K.t0) / (K.q * 4 * K.c)); }
  if (t > M.next - 0.7) { if (M.n >= 2 && M.m !== 'boss') { rest = M.next + rr(40, 90); M = null; return; } const s = ac.createBufferSource(); s.buffer = MB[M.m]?.buf || null; if (!s.buffer) { M = null; return; } s.connect(M.g); s.start(Math.max(t, M.next)); M.S = [...M.S.slice(-1), s]; M.bas = Math.max(t, M.next); M.next += IX.muzik[M.m]; M.n++; }
}
function fade(q, d) { const t = ac.currentTime; q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0, t, d / 3); for (const s of q.S) try { s.stop(t + d * 1.6); } catch { /* bitti */ } }
// ---------- Savaş katmanı ----------
// Düşman yaklaşınca çalan ezginin ölçüsüne oturan hafif bir davul girer, dövüş başlayınca dolu davul ve çello vuruşları eklenir, bitince yavaşça iner.
// Bölge: vuruş hızı ve ölçü ölçü kök sesler (midi); ağır parçalarda vuruşlar iki kat sık dizilir. Boss parçasının davulu zaten içindedir; son canında üstüne koro biner
const KAT = { village: [84, '43 42 40 48 47 45 50 43 40 47 48 43 45 47 48 50'], calm: [70, '38 38 47 43 42 40 43 45 47 43 38 45 40 43 45 45'], wild: [82, '45 45 41 43 45 38 40 40 41 48 38 45 41 43 40 40'], dark: [60, '38 38 46 43 38 39 43 45 46 41 43 38 39 45'], mystic: [66, '42 38 45 40 42 38 47 37 38 40 42 45 47 37'], sahil: [80, '38 48 41 48 38 45 46 48 41 48 43 38 46 41 48 38'], saz: [64, '45 45 46 45 41 43 38 40 45 48 46 41 38 40'], cam: [72, '40 42 40 49 45 42 44 47 40 42 49 45 42 44 45 47'] };
for (const k in KAT) KAT[k][1] = KAT[k][1].split(' ').map(Number);
const SPIC = [36, 40, 43, 47, 50]; let K = null, teh = 0, tehT = -99, koro = false, KO = null;
// v: 0 sakin, 1 düşman yakında, 2 dövüş. son: boss son canında
export const tehlike = (v, son) => { koro = !!son; if (v >= teh || !ac) { teh = v; tehT = ac?.currentTime ?? 0; } else if (ac.currentTime - tehT > (teh > 1 ? 3 : 1.5)) { teh = v; tehT = ac.currentTime; } };
// t'den sonraki ilk ölçü başı
const olcu = (t) => K.t0 + Math.ceil((t - K.t0) / (K.q * 4 * K.c)) * K.q * 4 * K.c;
const vurus = (g, n, t, v, p = 1) => { shift = t - ac.currentTime; const o = pt; pt = 1; smp(g, n, { g: v, p }); pt = o; shift = 0; };
function katman() {
  const t = ac.currentTime, h = vol.mus > 0 && KAT[mood] ? teh : 0; if (K && (K.m !== mood || !h)) { if (!K.son) { K.son = t; for (const q of [K.a, K.b]) { q.gain.cancelScheduledValues(t); q.gain.setTargetAtTime(0, t, K.m !== mood ? 0.7 : 1.9); } } if (t - K.son > 6 || (K.m !== mood && h)) { K = null; } else if (!h) K.v = 0; }
  if (!K) { if (!h || !bank('savas')?.buf) return; const [bpm, kok] = KAT[mood], c = bpm < 76 ? 2 : 1, q = 60 / bpm / c, a = ac.createGain(), b = ac.createGain(); a.gain.value = b.gain.value = 0; a.connect(mus); b.connect(mus); K = { m: mood, q, c, kok, a, b, v: 0, t0: M && M.m === mood && M.bas != null ? M.bas : t + 0.12, b0: 0, bar: 0, i: 0 }; const n = Math.max(0, Math.ceil((t + 0.08 - K.t0) / (q / 2))); K.i = n; }
  if (h && (K.v !== h || K.son)) { K.v = h; K.son = 0; for (const [g, v] of [[K.a, h > 1 ? 0.8 : 1.15], [K.b, h > 1 ? 1.5 : 0]]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, h > 1 ? 0.35 : v ? 0.9 : 1.6); } }
  if (K.v > 1) K.dolu = t; const dolu = K.dolu && t - K.dolu < 5;
  for (let z; (z = K.t0 + K.i * K.q / 2) < t + 0.7; K.i++) {
    if (z < t) continue; const j = K.i % 8, bar = (K.i / 8 | 0); K.bar = bar; const k = K.kok[((((bar / K.c | 0) - K.b0) % K.kok.length) + K.kok.length) % K.kok.length], son = bar % 4 === 3, w = 0.94 + R() * 0.12;
    const A1 = [0.5, 0, 0, 0.2, 0, 0, 0.26, son ? 0.2 : 0][j]; if (A1) vurus(K.a, j ? 'v_el2' : 'v_kosy', z, A1 * w); if (!dolu) continue;
    const B1 = [[['v_kos', 0.7], ['v_dav', 0.2]], [], [['v_def', 0.2]], [['v_el', 0.36]], [['v_kosy', 0.55]], [['v_el', 0.24]], [['v_def', 0.24], ['v_el', 0.3]], [['v_el2', 0.36]]][j]; for (const [n, v] of B1) vurus(K.b, n, z, v * w);
    if (son && j > 3) { vurus(K.b, 'v_tim', z, 0.12 + (j - 4) * 0.06, 1); if (j > 5) vurus(K.b, 'v_el', z + K.q / 4, 0.26); } if (!j && bar % 8 === 0) vurus(K.b, 'v_tim', z, 0.34);
    const m = k + (j === 2 || j === 6 ? 12 : 0), c = SPIC.reduce((x, y) => (Math.abs(y - m) < Math.abs(x - m) ? y : x)); vurus(K.b, 's_' + c, z, [0.36, 0.17, 0.2, 0.17, 0.3, 0.17, 0.22, 0.19][j] * w, 2 ** ((m - c) / 12));
  }
}
// Koro, boss parçasının aynı ölçüsünden girer; on altı ölçülük döngü parça bitene kadar sürer
const KL = 16 * 4 * 60 / 132;
function koroCal() {
  const t = ac.currentTime, on = koro && M?.m === 'boss' && M.bas != null; if (mood === 'boss' && !MB.koro) { const q = MB.koro = {}; decode('m_koro').then((x) => { q.buf = x; }).catch(() => { delete MB.koro; }); }
  if (KO && (!on || KO.M !== M)) { fade(KO, 3.2); KO = null; } if (mood !== 'boss' && MB.koro?.buf && t - wantT > 40) delete MB.koro; if (!on || !MB.koro?.buf) return;
  if (!KO) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 1.1); g.connect(mus); const s = t + 0.06, of = (((s - M.bas) % KL) + KL) % KL; KO = { g, M, S: [], next: s - of + KL }; kac(s, of); if (bank('savas')?.buf) vurus(g, 'v_zil', s, 0.6); }
  if (t > KO.next - 0.7) { const z = Math.max(t, KO.next); KO.next += KL; kac(z, 0); }
}
function kac(z, of) { const s = ac.createBufferSource(); s.buffer = MB.koro.buf; s.connect(KO.g); s.start(z, of); KO.S = [...KO.S.slice(-1), s]; }
export function tick() { if (!ac || ac.state !== 'running' && !off || !IX) return; supur(); if (vol.sfx > 0) ambience(); music(); katman(); koroCal(); }

// Test için: bütün bankaları açar, sesi belleğe işleyip döndürür
export async function hazir() { await getIX(); const L = Object.keys(IX).filter((k) => k !== 'dongu' && k !== 'muzik'); for (const b of L) await bank(b)?.wait; return L.length; }
export async function bench(list, raw) {
  const keep = [ac, ust, sfx, mus, rev, bed, mduck, evs, live], g = Object.fromEntries(Object.keys(BUS).map((k) => [k, BUS[k].g])), out = {};
  off = true; for (const [n, f] of list) { ac = new OfflineAudioContext(2, 44100 * 3, 44100); live = 0; for (const k in last) delete last[k]; setup(); f(); const b = await ac.startRendering(), d = b.getChannelData(0); let p = 0, z = 0; for (let i = 0; i < d.length; i++) { p = Math.max(p, Math.abs(d[i])); if (i && d[i] * d[i - 1] < 0) z++; } let m = 0; for (let i = 0; i < d.length; i += 2205) { let q = 0; for (let j = i; j < i + 4410 && j < d.length; j++) q += d[j] * d[j]; m = Math.max(m, Math.sqrt(q / 4410)); } out[n] = raw ? d.slice() : [p, m, z / 6 | 0]; }
  [ac, ust, sfx, mus, rev, bed, mduck, evs, live] = keep; for (const k in g) BUS[k].g = g[k]; off = false; return out;
}
// Test için: adım adım ilerleyen bir oyun sahnesini sn saniye boyunca belleğe işler
export async function film(sn, adim, dt = 1 / 30) {
  const keep = [ac, ust, sfx, mus, rev, bed, mduck, evs, live], g = Object.fromEntries(Object.keys(BUS).map((k) => [k, BUS[k].g])); off = true; ac = new OfflineAudioContext(2, 44100 * sn, 44100); live = 0; for (const k in last) delete last[k]; for (const k in tally) tally[k] = 0; setup(); M = K = KO = null; rest = 0; wantT = -9; const o = ac;
  for (let t = 0; t < sn - dt; t += dt) o.suspend(t).then(() => { adim(t); o.resume(); }); const b = await o.startRendering(), s = { ...tally, iz: iz.splice(0) };
  [ac, ust, sfx, mus, rev, bed, mduck, evs, live] = keep; for (const k in g) BUS[k].g = g[k]; M = K = KO = null; off = false; return [b.getChannelData(0).slice(), b.getChannelData(1).slice(), s];
}
export const probe = () => ({ kat: K && [K.m, K.v, K.i], koro: !!KO, teh, keys: Object.keys(last), evs: evs.length, live, ac, out: sfx, banks: Object.keys(B).filter((k) => B[k].buf), beds: Object.keys(beds).filter((k) => beds[k].s), muzik: M?.m, by: Object.fromEntries(Object.keys(BUS).map((k) => [k, evs.filter((e) => e.b === k).length])), ...tally });
