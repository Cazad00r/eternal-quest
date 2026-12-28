// Ortak yaratıklar: odadaki herkes aynı yaratığı görür, birlikte vurur. Her yaratığı bir oyuncunun telefonu yürütür (sahibi); ötekilerde o yaratık onu izler.
// Sahibi, yaratığın peşine düştüğü oyuncudur: kovaladığı kendi oyuncusu olduğu için yapay zekâ hiç değişmez. En çok canını yakana döner, yani sahibi değişir.
// Tehlike alanları ve atışlar herkese gider, isabeti her telefon kendi oyuncusu için hesaplar: ekranda kaçtığın darbe seni vurmaz.
// Deneyim, ganimet ve görev sayacı dövüşe katılan herkeste ayrı işler. Yakında arkadaş yokken bu dosya hiçbir şey yapmaz.
import * as Oyun from './game.js';
import { G } from './game.js';
import * as HU from './huy.js';
import * as BS from './boss.js';
import * as LN from './lanet.js';
import * as AZ from './azgin.js';
import * as IF from './infaz.js';
import { PRD } from './perde.js';
import { cadence } from './anim.js';

const { hypot, min, max, exp, abs, round, atan2, sin, cos, PI } = Math, angD = (a, b) => atan2(sin(a - b), cos(a - b)), now = () => performance.now(), r2 = (v) => round(v * 100) / 100;
const YAKIN = 38, UZAK = 44, SUS = 1300, ST = ['idle', 'chase', 'back', 'wind', 'act', 'rec', 'stun', 'dead'], SAKIN = new Set(['idle', 'back']);
const B = { down: 1, rage: 2, faz2: 4, inv: 8, bag: 16, sers: 32, roar: 64, don: 128, usu: 256, yeni: 512 }, TB = { bound: 1, root: 2, line: 4, fire: 8, ice: 16, drop: 32, big: 64, spore: 128, passive: 256 }, TUR = ['circle', 'cone', 'rect'];
let ben = () => 0, L = [], harita = new Map(), haritaT = 0, kuklar = new Set(), tanim = new Map(), kuyruk = { v: [], h: [], a: [] }, sayac = 0, tarT = 0, acil = false, sonK = 0;
export const bagla = (kimlik, liste) => { ben = kimlik; L = liste; };
export function sifir() { harita.clear(); kuklar.clear(); tanim.clear(); kuyruk = { v: [], h: [], a: [] }; for (const e of G.mobs) { e.sah = 0; e.kuk = null; e.teh = null; } }

// ---------- Kimler, hangi yaratıklar ----------
const P = () => G.P, yer = () => (G.S?.yer ? 1 : 0), calisir = () => G.mode === 'play' && !G.paused && !G.hidden && !G.run && !document.hidden;
const canli = (u) => u.s !== 'o' && u.can > 0, burada = (u) => u.var && u.yer === yer() && now() - u.gel < 6000, dost = (e, r) => { for (const u of L) if (burada(u) && hypot(u.x - e.x, u.z - e.z) < r) return true; return false; };
const paylas = (e) => e.k !== 'dummy' && !e.run && !e.duel && !e.kac && e.c.huy !== 'deniz' && !PRD[e.c.huy] && !e.hayal && !e.c.peace && !e.solo;
const ad = (e) => (e.ok ??= `m${ben()}-${++sayac}-${(now() | 0).toString(36)}`), tur = (e) => (e.az ? AZ.KIND.findIndex((k) => k[1] === e.az.c) : -1);
function bul(k) { if (!harita.size || now() - haritaT > 700) { haritaT = now(); harita.clear(); for (const e of G.mobs) if (e.ok) harita.set(e.ok, e); } return harita.get(k); }
export const acik = () => L.length > 0;
/** Yanında arkadaş duran ya da başkasının yürüttüğü ölü yaratık, gözünün önünde yeniden doğmasın */
export const tut = (e) => !!e.kuk || (L.length > 0 && dost({ x: e.hx, z: e.hz }, 17));

function sahiplen(e) { e.kuk = null; e.veril = 0; kuklar.delete(e); e.sah = 1; e.sn = (e.sn || 0) + 1; e.yolT = e.tanT = 0; e.teh ??= {}; e.hpO = e.hp; acil = true; }
function devret(e, u) { e.sn++; e.yolT = 0; e.veril = u.id; e.verT = now(); acil = true; }

// ---------- Yaratığın kendisi değişince (game.js çağırır) ----------
/** Öldürücü darbe: son sözü sahibi söyler */
export function olecek(e) { const k = e.kuk; k.vd += max(1, k.hp) + 5; e.hp = k.hp = 1; k.bek = now() + 900; e.katki = 1; acil = true; }
export function sersem(e, t) { const k = e.kuk; if (!k || k.uyg) return; k.vs = max(k.vs, t); k.stB = now() + min(900, t * 1000); acil = true; }
export function uyudu(e) { e.sah = e.veril = 0; if (e.kuk) { e.kuk = null; kuklar.delete(e); } e.teh = null; e.katki = 0; }
export function yenilendi(e) { e.katki = 0; e.teh = null; e.kisi = 0; e.imza = ''; if (e.o0) { AZ.roll(e, -1); Object.assign(e, e.o0); e.o0 = null; e.hp = e.max; } if (e.sah) { e.yeniT = now() + 2500; e.yolT = 0; e.tanT = 0; } }
export function oldu(e) { e.olT = now(); if (e.sah) { e.yolT = 0; acil = true; } }
export function tehlike(h) { const e = h.src; if (!e?.sah || h.uz) return; let b = 0; for (const k in TB) if (h[k]) b |= TB[k]; kuyruk.h.push([ad(e), TUR.indexOf(h.kind), r2(h.x), r2(h.z), r2(h.r || 0), r2(h.ang || 0), r2(h.dir || 0), r2(h.len || 0), r2(h.w || 0), r2(h.dur), r2(h.dmg || 0), b, h.pool || 0, h.renk || '', h.at || '', h.yans ? 1 : 0]); acil = true; }
export function atis(e) { if (!e.sah) return; kuyruk.a.push([ad(e), Oyun.atAdi(e.at), r2(e.dir), r2(e.x), r2(e.z)]); acil = true; }

// ---------- İzlenen yaratık ----------
/** true: yaratığı başkası yürütüyor, bu karede yapay zekâ çalışmaz */
export function kukla(e, dt, d) {
  const k = e.kuk, n = now(), p = P(), c = e.c; if (n - k.t > SUS) { birak(e); return false; }
  // Bu telefondaki her türlü hasar (vuruş, yanma, yoldaş) can farkından anlaşılır ve sahibine gönderilir
  if (e.hp < k.hp - 0.01) { k.vd += k.hp - e.hp; k.hp = e.hp; k.bek = n + 650; e.katki = 1; acil = true; } else k.hp = e.hp;
  if (e.poise > k.po) k.vp += e.poise - k.po; k.po = e.poise; if (hypot(e.kx, e.kz) > k.kk + 0.6) { k.vk = [e.kx, e.kz]; acil = true; } k.kk = hypot(e.kx, e.kz);
  if (p.inf?.e === e && p.state === 'inf') { if (!k.inf) { k.inf = 1; k.vs = max(k.vs, e.dur - e.t); acil = true; } k.stB = n + 300; } else k.inf = 0;
  // Boşta duran yaratık bana yaklaşmışsa ya da ona vurduysam sahibi ben olurum
  if (calisir() && p.state !== 'dead' && !c.still && SAKIN.has(e.st) && (k.vd > 0 || (e.st === 'idle' && d < c.sight * 0.9))) { const v = k.vd; sahiplen(e); if (v) e.aggro = 7; return false; }
  const a = min(0.28, (n - k.t) / 1000), tx = k.x + k.vx * a, tz = k.z + k.vz * a; e.kx *= exp(-8 * dt); e.kz *= exp(-8 * dt); if (hypot(tx - e.x, tz - e.z) > 6) { e.x = tx; e.z = tz; } else { const q = 1 - exp(-11 * dt); e.x += (tx - e.x) * q + e.kx * dt * 0.5; e.z += (tz - e.z) * q + e.kz * dt * 0.5; } e.dir += angD(k.dir, e.dir) * (1 - exp(-12 * dt));
  const v = hypot(k.vx, k.vz); e.spd = v; e.mv = v > 0.3 ? 1 : 0; if (e.rig) e.walk += dt * min(e.rig.heavy ? 9 : 17, v * cadence(e.k, e.rig, e.mb || 0)); e.roar = max(0, (e.roar || 0) - dt);
  if (e.st === 'wind') { const at = e.at; if (at?.hop) { const T0 = at.big ? 0.62 : 0.46, q = min(1, max(0, (e.t - (e.dur - T0)) / T0)); e.hopQ = q; e.hop = q > 0 ? sin(q * PI) * (at.big ? 3.4 : 1.9) : 0; } if (!e.snd && e.t > e.dur - 0.2) { e.snd = 1; Oyun.ses(e, 'atk'); } if (e.t >= e.dur) { e.hop = 0; e.t = 0; e.did = false; if (at?.lunge) e.st = 'act'; else { e.st = 'rec'; e.dur = at?.rec || 0.8; } } }
  else if (e.st === 'act') { if (!e.did && d < c.r + 0.75) { e.did = true; Oyun.hurt(e.dmg * (e.at?.mul || 1), e.x, e.z, e, 'blunt'); } if (e.t >= (e.at?.lunge || 0.4)) { e.st = 'rec'; e.t = 0; e.dur = e.at?.rec || 0.8; } }
  return true;
}
function birak(e) { e.kuk = null; kuklar.delete(e); e.sah = 0; if (e.gec) { e.st = 'dead'; e.t = 9; e.minion = true; if (!e.rig) e.out = true; } else if (e.st !== 'dead' && !e.rig) e.st = 'idle'; }

// ---------- Gelenler ----------
function yarat(m) { const [k, tr, lvl, , hx, hz] = m; if (!Oyun.turu(tr)) return null; const e = Oyun.guardian(tr, lvl, hx, hz, { minion: true, gec: 1, ok: k }); harita.set(k, e); return e; }
function tanit(e, m) {
  const [, tr, lvl, mx, hx, hz, az, ln, sc, big, , isim, dmg] = m; if (e.k !== tr) return; const imza = m.join(); if (e.imza === imza && e.max === mx) return; e.imza = imza;
  if (!e.gec && !e.o0) { AZ.roll(e, -1); e.o0 = { lvl: e.lvl, max: e.max, dmg: e.dmg }; } if (tur(e) !== az || (e.ln || []).map((q) => q[0]).join('.') !== ln) { const mn = e.minion; e.minion = false; AZ.roll(e, az); e.minion = mn; LN.kaldir(e); if (ln) LN.ekle(e, ln.split('.').filter((q) => LN.LANET[q])); if (e.az) e.az.n = 1; }
  if (isim && e.gec && e.c.name !== isim) e.c = { ...e.c, name: isim, big: !!big }; e.sc = sc; if (e.rig) e.rig.root.scale.setScalar(e.rig.boy * (sc || 1)); e.lvl = lvl; e.max = mx; e.dmg = dmg; if (!e.eh) { e.hx = hx; e.hz = hz; }
}
function olum(e) {
  const p = P(), k = e.kuk, yak = hypot(e.x - p.x, e.z - p.z); e.kuk = null; Oyun.birakTeh(e); const iyi = e.katki || (yak < 13 && p.state !== 'dead' && G.mode === 'play' && !e.gec);
  if (iyi) Oyun.kill(e, { ort: 1 }); else { HU.birak(e); e.bm = null; e.bag = false; e.st = 'dead'; e.t = 0; e.hp = 0; e.spin = 0.4; e.vy = e.c.big ? 0 : 3.4; e.y = max(e.y || 0, 0.01); Oyun.ses(e, 'die'); } e.kuk = k; e.olT = now(); kuklar.add(e);
}
export function al(u, m) {
  if (u.yer !== yer() || G.mode === 'title' || G.run) return; const n = now(), id = ben();
  if (m.m) for (const q of m.m) { tanim.set(q[0], q); const e = bul(q[0]); if (e && (e.kuk?.id === u.id || !e.sah)) { e.tanB = q; if (e.kuk) tanit(e, q); } }
  if (m.y) for (const q of m.y) satir(u, q, n, id);
  if (m.h) for (const q of m.h) { const e = bul(q[0]); if (!e || e.sah || e.st === 'dead' || e.kuk?.id !== u.id || hypot(q[2] - P().x, q[3] - P().z) > 40) continue; const h = { src: e, uz: 1, kind: TUR[q[1]] || 'circle', x: q[2], z: q[3], r: q[4], ang: q[5], dir: q[6], len: q[7], w: q[8], dur: max(0.12, q[9]), dmg: q[10], pool: q[12] || undefined, renk: /^#[0-9a-f]{6}$/i.test(q[13]) ? q[13] : undefined, at: q[14] || undefined, yans: !!q[15] }; for (const k in TB) if (q[11] & TB[k]) h[k] = true; Oyun.hazard(h); if (h.big && hypot(e.x - P().x, e.z - P().z) < 16) Oyun.uyari(e); }
  if (m.a) for (const q of m.a) { const e = bul(q[0]), at = Oyun.atBul(q[1]); if (!e?.rig || e.sah || !at?.shoot || e.kuk?.id !== u.id) continue; const o = e.at; e.at = at; e.dir = q[2]; e.x = q[3]; e.z = q[4]; Oyun.at(e); e.at = o; }
  if (m.v) for (const q of m.v) if (q[1] === id) darbe(u, q);
}
function satir(u, q, n, id) {
  const [key, sn, hedef, x, z, dir, hp, st, t, dur, atId, bay, vx, vz] = q; let e = bul(key); const s = ST[st] || 'idle';
  if (!e) { const m = tanim.get(key); if (!m || s === 'dead' || SAKIN.has(s) || hypot(x - P().x, z - P().z) > UZAK) return; e = yarat(m); if (!e) return; } if (!paylas(e)) return;
  const cur = e.sn || 0, sahip = e.sah ? id : e.kuk?.id || 0; if (sn < cur || (sn === cur && sahip && sahip !== u.id && u.id > sahip)) return;
  // Benim dövüştüğüm yaratığı, onu boşta gören biri sahiplenemez: canı yenilenip yerine dönerdi
  if (!e.kuk && e.st !== 'dead' && !SAKIN.has(e.st) && !e.veril && SAKIN.has(s) && calisir()) { e.sn = sn; sahiplen(e); return; }
  // Az önce burada öldürdüğümüz yaratık, yeni gelen birinin dünyasında ayakta olsa da geri kalkmaz
  if (e.st === 'dead' && s !== 'dead' && !(bay & B.yeni) && e.kuk?.id !== u.id && e.t < 38 && n - (e.olT || -1e9) < 38000) { if (!e.kuk) { e.sn = sn; sahiplen(e); } return; }
  e.sah = 0; e.veril = 0; e.sn = sn; const yeni = !e.kuk || e.kuk.id !== u.id; if (yeni) { e.kuk = { id: u.id, t: n, x, z, dir, vx: 0, vz: 0, hp: e.hp, po: e.poise || 0, kk: 0, vd: 0, vp: 0, vs: 0, vk: null, bek: 0, stB: 0, yolT: 0 }; kuklar.add(e); const m = tanim.get(key); if (m) tanit(e, m); if (hypot(x - e.x, z - e.z) > 5 || !e.rig) { e.x = x; e.z = z; e.dir = dir; } } const k = e.kuk; k.t = n; Object.assign(k, { x, z, dir, vx, vz });
  if (hedef && hedef !== u.id) { if (hedef === id) { if (e.st !== 'dead' && s !== 'dead') { durum(e, k, s, t, dur, atId, bay, hp, n); const v = k.vd; e.x = x; e.z = z; sahiplen(e); e.hp = max(1, e.hp); if (e.st === 'idle' || e.st === 'back') e.st = 'chase'; e.aggro = 7; e.cd = max(e.cd || 0, 0.5); e.teh = { [id]: 1 + v }; e.verT = n; } return; } k.id = hedef; k.t = n; return; }
  if (s === 'dead') { if (e.st !== 'dead') { if (t > 2.4 || !e.rig) { e.st = 'dead'; e.t = max(2.7, t); e.hp = 0; e.olT = n; } else olum(e); } return; }
  if (e.st === 'dead') { e.st = 'idle'; Oyun.dirilt(e); e.x = x; e.z = z; e.kuk = k; kuklar.add(e); const m = tanim.get(key); if (m) tanit(e, m); }
  if (!e.rig) { e.x = x; e.z = z; e.dir = dir; } durum(e, k, s, t, dur, atId, bay, hp, n);
}
function durum(e, k, s, t, dur, atId, bay, hp, n) {
  hp = max(1, hp); e.hp = n < k.bek ? min(e.hp, hp) : hp; k.hp = e.hp; e.rage = !!(bay & B.rage); e.phase = bay & B.faz2 ? 2 : 1; e.inv = !!(bay & B.inv); e.bag = !!(bay & B.bag); if (bay & B.usu) e.usu = max(e.usu || 0, 0.4); if (bay & B.don) e.don = max(e.don || 0, 0.3);
  if (n < k.stB && s !== 'stun') return; const degis = s !== e.st, at = Oyun.atBul(atId); if (at) e.at = at; if (degis || abs(t - e.t) > 0.35) e.t = t; e.dur = dur;
  if (degis) { const o = e.st; if (s === 'stun') { k.uyg = 1; Oyun.stun(e, dur); k.uyg = 0; e.t = t; if (bay & B.sers && !e.sers) { e.sers = 1; } } else { if (o === 'stun') { e.sers = 0; Oyun.birakTeh(e); } if (o === 'idle' && s === 'chase' && e.rig) Oyun.ses(e, 'aggro'); if (s === 'wind') { e.snd = 0; } if (s === 'act') e.did = false; } e.st = s; } e.down = !!(bay & B.down); if (bay & B.roar && !(e.roar > 0)) e.roar = 0.5; if (!(bay & B.sers)) e.sers = 0; k.po = e.poise = min(e.poise, k.po);
}
// Başkasının vuruşu: sahibi canı düşürür, sarsar ve gerekirse öldürür
function darbe(u, q) {
  const [key, , dmg, kx, kz, po, sersT, bay, don, usu] = q, e = bul(key); if (!e || !e.sah || e.st === 'dead' || e.inv || e.bag) return; const big = e.c.big;
  if (dmg > 0) { e.hp -= dmg; e.hpO = min(e.hpO ?? e.hp, e.hp); HU.yedi(e, dmg); BS.yedi(e, dmg); e.flash = 0.11; e.aggro = 7; e.hitT = G.time; e.teh ??= {}; e.teh[u.id] = (e.teh[u.id] || 0) + dmg; katil(e); if (e.rig) G.fx.spark(e.x, min(1.5, e.c.h * 0.5), e.z, e.c.blood, 6, 1.8, 0.15, 2.4, 0.4, 9); }
  if (e.th) { while (e.th.length && e.hp > 0 && e.hp < e.max * e.th[0]) { e.th.shift(); Oyun.cagir(e); } if (e.hp <= 0) Oyun.kill(e); return; } if (e.hp <= 0) return Oyun.kill(e);
  if (hypot(kx, kz) > 0.3) { e.kx = kx; e.kz = kz; } if (don > 0 && !big) e.don = max(e.don || 0, don); if (usu > 0) e.usu = max(e.usu || 0, usu); if (po > 0) e.poise += po;
  if (big) { if ((bay & B.sers && e.st !== 'stun') || (e.poise > IF.sinir(e) && e.st !== 'stun')) IF.bozul(e, 3); else if (sersT > 0 && e.st === 'stun') e.dur = max(e.dur, e.t + sersT); } else if (sersT > 0 && (sersT > 0.4 || !['wind', 'act', 'stun'].includes(e.st))) { if (e.st === 'stun') e.dur = max(e.dur, e.t + sersT); else Oyun.stun(e, sersT); if (bay & B.sers) e.sers = 1; if (bay & B.down) { e.down = true; e.vy = 5; e.y = max(e.y, 0.01); } }
}
// Büyük yaratık kalabalığa göre dayanıklı olur: dövüşe katılan her kişi canını %60 artırır
function katil(e) { if (!(e.c.big || e.c.elite) || e.th) return; const n = min(4, new Set([ben(), ...Object.keys(e.teh || {}).filter((k) => e.teh[k] > 0).map(Number)]).size), o = e.kisi || 1; if (n <= o) return; const k = (1 + 0.6 * (n - 1)) / (1 + 0.6 * (o - 1)); e.o0 ??= { lvl: e.lvl, max: e.max, dmg: e.dmg }; e.kisi = n; e.max = round(e.max * k); e.hp = round(e.hp * k); e.hpO = e.hp; e.tanT = 0; }

// ---------- Her karede: kimin yürüteceğine karar verilir ----------
export function kare() {
  if (!L.length) { if (kuklar.size || sonK) { sonK = 0; for (const e of [...kuklar]) birak(e); for (const e of G.mobs) if (e.sah) e.sah = 0; } return; } sonK = 1; const n = now(), id = ben(), p = P(), ok = calisir(); if (!id) return;
  for (const e of G.enemies) if (e.sah && e.st !== 'dead') { const d = (e.hpO ?? e.hp) - e.hp; e.hpO = e.hp; if (d > 0) { e.teh ??= {}; e.teh[id] = (e.teh[id] || 0) + d; katil(e); } }
  if (n < tarT) return; tarT = n + 260; for (const e of kuklar) if (!e.rig && n - e.kuk.t > SUS) birak(e); if (G.mode === 'title' || G.run) return;
  for (const e of G.enemies) {
    if (!paylas(e) || e.kuk) continue; const izle = dost(e, e.sah ? UZAK : YAKIN);
    if (!e.sah) { if (!ok || !izle || (e.st === 'dead' && n - (e.olT || -1e9) > 36000)) { e.bekT = 0; continue; } const kav = !SAKIN.has(e.st), md = hypot(e.x - p.x, e.z - p.z); let enY = true; for (const u of L) if (burada(u) && hypot(u.x - e.x, u.z - e.z) < md - 0.5) enY = false; e.bekT ||= n; if (kav || enY || n - e.bekT > 1200) sahiplen(e); continue; }
    if (!izle) { e.sah = 0; e.teh = null; continue; } if (e.st === 'dead' || e.c.still) continue;
    // Tehdit zamanla unutulur; başkası belirgin biçimde daha çok vuruyorsa ya da ben dövüşemiyorsam yaratık ona döner
    const T = (e.teh ??= {}); for (const k in T) T[k] *= 0.965; if (e.veril) { if (n - e.verT > 900) { e.veril = 0; e.sn++; } continue; } if (SAKIN.has(e.st) && !Object.keys(T).some((k) => +k !== id && T[k] > 1)) continue; if (e.st === 'wind' || e.st === 'act' || e.canT > 0 || e.bm?.sig || e.bm?.kir || e.yuk || e.dus > 0 || e.kacT > 0) continue;
    const md = hypot(e.x - p.x, e.z - p.z), bos = !ok || p.state === 'dead' || md > 17 || e.st === 'back'; let b = null, bt = bos ? -1 : (T[id] || 0) * 1.3 + e.max * 0.02; for (const u of L) { if (!burada(u) || !canli(u)) continue; const d = hypot(u.x - e.x, u.z - e.z); if (d > (e.minion ? 30 : 16)) continue; const t = T[u.id] || 0; if (t > bt && (t > 1 || (bos && !SAKIN.has(e.st)))) { bt = t; b = u; } } if (b && n - (e.verT || 0) > (bos ? 700 : e.c.big ? 3500 : 1800)) devret(e, b);
  }
}
/** Pencere açılınca, telefon kilitlenince ya da yenilince: yaratıklar bir arkadaşa geçer, yoksa bırakılır */
export function cekil() { for (const e of G.enemies) if (e.sah && e.st !== 'dead' && !SAKIN.has(e.st)) { let b = null, bd = 24; for (const u of L) if (burada(u) && canli(u)) { const d = hypot(u.x - e.x, u.z - e.z); if (d < bd) { bd = d; b = u; } } if (b) devret(e, b); } }
export const geldi = () => { for (const e of G.mobs) if (e.sah) e.tanT = e.yolT = 0; };

// ---------- Gidenler: konum iletisine eklenir ----------
export const aciliyet = () => acil;
function yazil(e, n) {
  let b = 0; if (e.down) b |= B.down; if (e.rage) b |= B.rage; if (e.phase === 2) b |= B.faz2; if (e.inv) b |= B.inv; if (e.bag) b |= B.bag; if (e.sers && e.st === 'stun') b |= B.sers; if (e.roar > 0) b |= B.roar; if (e.don > 0) b |= B.don; if (e.usu > 0) b |= B.usu; if (n < (e.yeniT || 0)) b |= B.yeni; const dur_ = e.st === 'stun' || e.st === 'rec' || e.st === 'wind' ? 0 : 1;
  return [ad(e), e.sn, e.veril || 0, r2(e.x), r2(e.z), r2(angD(e.dir, 0)), round(max(0, e.hp)), max(0, ST.indexOf(e.st)), r2(min(99, e.t)), r2(e.dur || 0), e.at && !SAKIN.has(e.st) ? Oyun.atAdi(e.at) : '', b, dur_ ? r2(e.vx || 0) : 0, dur_ ? r2(e.vz || 0) : 0];
}
const tanimla = (e) => [ad(e), e.k, e.lvl, e.max, r2(e.hx), r2(e.hz), tur(e), (e.ln || []).map((q) => q[0]).join('.'), r2(e.sc || 1), e.c.big ? 1 : 0, e.minion ? 1 : 0, e.c === Oyun.turu(e.k) || e.az ? '' : (e.c.name || '').replace(/[^\p{L}\p{N} ,.'-]/gu, '').slice(0, 30), r2(e.dmg)];
export function paket() {
  if (!L.length || G.mode === 'title') return null; const n = now(), o = {}, y = [], m = [], v = []; acil = false; const ok = calisir();
  for (const e of G.mobs) {
    if (!e.sah || y.length > 23) continue; const olu = e.st === 'dead'; if (olu && n - (e.olT || 0) > 36000) { e.sah = 0; continue; } const im = e.st + (e.at?.p || '') + (e.veril || ''), sure = e.yolT ? n - e.yolT : 1e9; if (sure < (im !== e.im ? 45 : olu ? 900 : SAKIN.has(e.st) ? 420 : 105)) continue; if (!ok && !e.veril && !olu) continue;
    e.im = im; e.yolT = n; y.push(yazil(e, n)); if (!olu && (!e.tanT || n - e.tanT > 6000)) { e.tanT = n; m.push(tanimla(e)); }
  }
  for (const e of kuklar) { const k = e.kuk; if (!k || !(k.vd || k.vs || k.vk || k.vp > 2)) continue; v.push([e.ok, k.id, r2(k.vd), r2(k.vk?.[0] || 0), r2(k.vk?.[1] || 0), r2(k.vp), r2(k.vs), (e.sers ? B.sers : 0) | (e.down ? B.down : 0), r2(e.don || 0), r2(e.usu || 0)]); k.vd = k.vp = k.vs = 0; k.vk = null; if (v.length > 23) break; }
  if (y.length) o.y = y; if (m.length) o.m = m; if (v.length) o.v = v; if (kuyruk.h.length) o.h = kuyruk.h.splice(0, 16); if (kuyruk.a.length) o.a = kuyruk.a.splice(0, 12); if (kuyruk.h.length) acil = true; return o.y || o.v || o.h || o.a ? o : null;
}
