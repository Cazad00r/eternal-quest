// Cam Kıyı ve Asılı Adalar'ın altı yaratığı. huy.js bu dosyayı kendi tablosuna katar; sıradan yapay zekâ game.js içindedir.
// suru: karıncalar yuvanın çevresinde sıra hâlinde yürür, yuva kırılınca dağılır. yansi: iki yansıma bırakır, gerçeğinin gölgesi vardır.
// calar: iksir çalıp zulasına kaçar. tos: kenardan iter, ıskalarsa kendisi düşer. parca: dağılan zırhın kolu ve miğferi ayrı savaşır.
// Bulut vatozu düşman değildir: adalar arasında kendi yolunda süzülür, sırtına bineni sonraki adaya bırakır.
import * as T from '../vendor/three.module.min.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import { G, spawnMinion, stun, hurt, kill, saldir } from './game.js';
import { H, collide, glowSprite } from './world.js';
import { merge } from './geo.js';
import { propMat, initRig } from './models.js';
import { MAKE } from './mobs.js';
import { kese } from './denge.js';
import { bolt } from './serit.js';
import { V } from './yer.js';
import { bosluk, ZULA, VATOZ, ADA } from './kita.js';
import * as SE from './sefer.js';

const { sin, cos, hypot, atan2, abs, min, max, random, exp, PI } = Math, angD = (a, b) => { let d = (a - b) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; }, rnd = (a, b) => a + random() * (b - a);
const P = () => G.P, canli = (e) => e.st !== 'dead', yakin = (o, x, z) => hypot(o.x - x, o.z - z);
let sc = null; const bir = (k, yazi, sn = 4600) => { const s = G.S.stat; if (!s[k]) { s[k] = 1; UI.toast(yazi, sn); } }; // ilk karşılaşmada bir kez anlatır
// Yer değiştirme: kendi başına yürüyen yaratık için
const yuru = (e, a, v, dt, hiz = 8) => { e.dir += angD(a, e.dir) * min(1, dt * hiz); e.x += sin(e.dir) * v * dt; e.z += cos(e.dir) * v * dt; collide(e, 0.4); e.spd = v; };

// ---------- Cam Karıncalar ----------
const yuvaOf = (e) => { if (!e.yv || e.yvT < G.time) { e.yvT = G.time + 6; let b = null, bd = 24; for (const o of G.mobs) if (o.k === 'camyuva') { const d = hypot(o.x - e.hx, o.z - e.hz); if (d < bd) { bd = d; b = o; } } e.yv = b; } return e.yv; };
let sira = 0, isirT = 0;
function suru(e, dt, d, to) {
  if (e.kacT > 0) { // yuvası kırıldı: her biri başka yöne kaçar, sonra kuma gömülür
    e.kacT -= dt; if (e.st === 'stun') return false; e.st = 'chase'; e.t = 0; e.at = null; e.aggro = 0; yuru(e, e.kacA + sin(G.time * 5 + e.no) * 0.6, e.c.speed * 1.25, dt, 10); if (random() < dt * 9) G.fx.spark(e.x, 0.3, e.z, '#d5fbff', 1, 0.8, 0.09, 1.4, 0.5, 5);
    if (e.kacT <= 0) { G.fx.spark(e.x, 0.25, e.z, '#e8ddb8', 12, 1.8, 0.2, 2, 0.6, 5); e.st = 'dead'; e.t = 2.7; e.dag = 1; } return true;
  }
  // Sürü sırayla ısırır: sekiz karınca birden vurup oyuncuyu kilitlemesin
  if (e.st === 'chase' && e.cd < 0.1) { if (G.time < isirT) e.cd = rnd(0.15, 0.5); else if (d < e.c.range) isirT = G.time + 0.9; }
  const y = yuvaOf(e); if (e.st !== 'idle' || e.aggro > 0 || d < e.c.sight || !y || !canli(y)) return false;
  // Tek sıra yürüyüş: hepsi aynı yolu izler, aralarında hep aynı mesafe kalır. Yol yuvadan dışarı kıvrılıp geri döner
  e.no ??= sira++ % 12; const a = G.time * 0.26 - e.no * 0.27, r = 4.6 + 1.7 * sin(a * 2 + y.hx), x = y.x + cos(a) * r, z = y.z + sin(a) * r * 0.9, u = yakin(e, x, z); e.hx = y.x; e.hz = y.z; e.t = 0;
  if (u > 0.12) yuru(e, atan2(x - e.x, z - e.z), min(e.c.speed, u * 2.4 + 0.4), dt); else e.spd = 0; if (e.hp < e.max) e.hp = min(e.max, e.hp + e.max * dt * 0.15); return true;
}
function yuvaKir(y) {
  let n = 0; for (const e of G.mobs) if (e.k === 'camkarinca' && canli(e) && yakin(e, y.x, y.z) < 30) { n++; if (!e.rig) { e.st = 'dead'; e.t = -110; continue; } e.kacA = atan2(e.x - P().x, e.z - P().z) + rnd(-0.7, 0.7); e.kacT = rnd(2, 3.4); e.no ??= sira++ % 12; e.y = 0; if (e.st === 'wind') stun(e, 0.05); G.fx.text(e.x, 1.2, e.z, '!', '#d5fbff', 20); }
  G.fx.spark(y.x, 1, y.z, '#e8ffff', 60, 5, 0.22, 6, 1, 9); G.fx.ring(y.x, y.z, 8, '#bff4ff', 0.9); A.play('cam', y.x, y.z); A.play('debris', y.x, y.z); if (n) { G.fx.text(y.x, 2.8, y.z, 'KOLONİ DAĞILDI', '#d5fbff', 26); bir('yuvaT', 'Yuva kırılınca karıncalar dağılır. Kaçarken savunmaları yoktur'); }
}
// ---------- Ayna Pençe ----------
// Gerçeğinin altındaki gölge: ayarlarda gölge kapalı olsa da görünür
const golgeG = new T.CircleGeometry(1, 26), golgeM = new T.MeshBasicMaterial({ color: '#0a0c12', transparent: true, opacity: 0.46, depthWrite: false });
function golge(e) { if (!e.golge) { e.golge = new T.Mesh(golgeG, golgeM); e.golge.rotation.set(-PI / 2, 0, 0); e.golge.renderOrder = 2; sc.add(e.golge); } const s = e.sc || 1; e.golge.position.set(e.x, H(e.x, e.z) + 0.05, e.z); e.golge.rotation.z = (e.yaw ?? e.dir); e.golge.scale.set(0.62 * s, 1.05 * s, 1); }
function yansi(e, dt, d, to) {
  if (e.hayal) {
    const m = e.rig?.canli?.ag; if (m) m.castShadow = false; if ((e.omur -= dt) <= 0 || !canli(e.hayal) || !e.hayal.rig || e.st === 'stun') { kir(e, true); return true; }
    if (random() < dt * 5) G.fx.spark(e.x + rnd(-0.6, 0.6), rnd(0.3, 1.2), e.z + rnd(-0.6, 0.6), '#dff6ff', 1, 0.2, 0.08, 0.5, 0.5, 0); return false;
  }
  golge(e); if (e.st !== 'chase') return false; if ((e.yaT = (e.yaT ?? 0.5) - dt) > 0 || d > 10 || G.enemies.some((o) => o.hayal && canli(o))) return false; // sürüde aynı anda yalnız biri yansıma bırakır
  e.yaT = rnd(10, 13); const p = P(), a0 = atan2(e.x - p.x, e.z - p.z), r = max(3.2, min(5, d)), L = [0, 1, 2].map((i) => { const o = { x: p.x + sin(a0 + i * 2.094) * r, z: p.z + cos(a0 + i * 2.094) * r }; collide(o, 0.6); return o; }), k = random() * 3 | 0;
  G.fx.spark(e.x, 0.8, e.z, '#eaf8ff', 34, 4, 0.16, 3.4, 0.7, 7); G.fx.ring(e.x, e.z, 3, '#cfeeff', 0.5); A.play('cam', e.x, e.z); e.x = L[k].x; e.z = L[k].z; e.ox = e.oz = 0; e.dir = e.yaw = atan2(p.x - e.x, p.z - e.z); e.cd = max(e.cd, 0.7);
  L.forEach((o, i) => { if (i === k) return; const h = spawnMinion('aynapence', e.lvl, o.x, o.z, { hayal: e, omur: 8.5, y: 0, vy: 0, dir: atan2(p.x - o.x, p.z - o.z) }); h.st = 'chase'; h.cd = rnd(0.5, 1.2); h.sc = e.sc; G.fx.spark(o.x, 0.8, o.z, '#eaf8ff', 16, 2.6, 0.13, 2.6, 0.6, 6); });
  bir('aynaT', 'Üç kedi gördün, biri gerçek. Yansımaların yerde gölgesi yoktur', 5200); return false;
}
/** Yansıma cam gibi dağılır. sessiz: süresi doldu */
export function kir(e, sessiz) { if (!canli(e)) return; e.st = 'dead'; e.t = 2.7; for (const h of G.hazards) if (h.src === e && !h.dead) { h.dead = true; G.fx.end(h.fx); } G.fx.spark(e.x, 0.8, e.z, '#eef9ff', sessiz ? 16 : 34, 4, 0.15, 3.6, 0.7, 9); A.play('cam', e.x, e.z); if (!sessiz) G.fx.text(e.x, 1.7, e.z, 'YANSIMA', '#d5efff', 20); }

// ---------- Zincir Maymunu ----------
const zulalar = ZULA.map(([x, z]) => ({ x, z, n: 0, t: 0 }));
function calar(e, dt, d, to) {
  if (e.st === 'stun') return false;
  if (e.st === 'wind') { for (const h of G.hazards) if (h.src === e && !h.vurunca) h.vurunca = () => cal(e); return false; }
  if (!e.yuk || e.st === 'rec' || e.st === 'act') return false; if (e.st === 'back' || e.st === 'idle') e.st = 'chase';
  const z = e.zul ??= zulalar.reduce((a, b) => (yakin(e, a.x, a.z) < yakin(e, b.x, b.z) ? a : b)), u = yakin(e, z.x, z.z); e.aggro = 3; e.t = 0; e.hx = e.x; e.hz = e.z;
  // Arada bir durup şişeyi sallar: yetişilsin diye
  if ((e.alT = (e.alT ?? 2.2) - dt) <= 0) { e.alT = rnd(2.2, 3.2); if (d > 3) { e.st = 'rec'; e.t = 0; e.dur = 1.15; e.roar = 1.1; e.dir = to; A.mob(e.k, 'idle', e.x, e.z); return true; } }
  const k = u < 50 ? atan2(z.x - e.x, z.z - e.z) : to + PI; yuru(e, d < 2.2 && abs(angD(k, to)) < 1 ? k + 1.1 : k, e.c.speed * 0.98, dt); e.takT = yakin(e, e.sx ?? 1e9, e.sz ?? 1e9) < 0.02 ? (e.takT || 0) + dt : 0; e.sx = e.x; e.sz = e.z; if (random() < dt * 8) G.fx.spark(e.x, 0.7, e.z, '#ff8a7a', 1, 0.3, 0.12, 0.6, 0.7, 2);
  if (u < 1.5 || e.takT > 1.2) { z.n += e.yuk; e.yuk = 0; e.zul = null; e.st = 'chase'; e.cd = 1.6; e.hx = e.eh0?.[0] ?? e.hx; e.hz = e.eh0?.[1] ?? e.hz; G.fx.ring(z.x, z.z, 2, '#ff8a7a', 0.6); G.fx.text(z.x, 1.6, z.z, 'ZULAYA GİRDİ', '#ffb0a0', 18); A.play('coin', z.x, z.z); bir('zulaT', 'İksirin zulasında. Zinciri aralayıp geri alabilirsin', 4600); }
  return true;
}
let calT = 0; // sürü art arda soymaz: iki hırsızlık arasında en az on altı saniye, dışarıda en çok iki şişe
function cal(e) {
  if (e.yuk || !canli(e) || G.time < calT || zulalar.reduce((a, z) => a + z.n, 0) + G.enemies.filter((o) => o.yuk).length > 1) return; calT = G.time + 16; const s = G.S; e.eh0 ??= [e.hx, e.hz]; if (s.potions < 1) { G.fx.text(e.x, 1.9, e.z, 'KESEN BOŞ!', '#ffd0b0', 18); return; }
  s.potions--; e.yuk = 1; e.alT = 2.4; e.zul = null; G.fx.text(P().x, 2.3, P().z, 'İKSİRİNİ ÇALDI', '#ff8a7a', 24); A.play('no'); UI.sync(); bir('maymunT', 'Zincir Maymunu iksirini kaptı. Yakala ya da zulasını bul, geri verir', 5200);
}
function geri(e, x, z) { const n = e.yuk; e.yuk = 0; if (!n) return; G.S.potions += n; G.fx.text(x, 2.2, z, `+${n} iksir`, '#7dffa0', 20); G.fx.spark(x, 1, z, '#ff9a8a', 14, 2, 0.14, 2.6, 0.7, 4); A.play('potion'); UI.sync(); }
// Zula: kopuk zincirlerin altında parıldayan şişeler
const zulaMesh = () => [['rock', [0.62, 3, 2], '#8d8f86', [0, 0.08, -0.15], [0, 0, 0], [1.5, 0.55, 1]], ['rock', [0.4, 6, 2], '#a3a498', [-0.75, 0.05, 0.25]], ['rock', [0.34, 8, 2], '#7c7f78', [0.8, 0.04, 0.2]], ['box', [0.78, 0.36, 0.5], '#6d4a2e', [0, 0.36, 0.12], [0.1, 0.2, 0]], ['box', [0.84, 0.07, 0.56], '#4a3220', [0, 0.53, 0.12], [0.1, 0.2, 0]],
  ...Array.from({ length: 15 }, (_, i) => { const t = i / 14 * 2 - 1; return ['tor', [0.085, 0.024, 9], '#767c84', [t * 1.05, 0.62 - t * t * 0.52 + (i % 2) * 0.02, 0.16 + sin(i) * 0.05], [i % 2 ? 1.57 : 0, 0.3, t * 0.7], 1, 0.8]; }), ...[[-0.28, 0.66, 0.05], [0.12, 0.68, 0.2], [0.36, 0.64, 0]].flatMap(([x, y, z]) => [['ball', [0.09, 10], '#c8322a', [x, y, z], [0, 0, 0], 1, 1.35], ['cyl', [0.03, 0.035, 0.1, 7], '#d8e4e0', [x, y + 0.11, z]]])];
function zulaAc(z) {
  P().grab = 0.5; if (z.n) { G.S.potions += z.n; G.fx.text(z.x, 1.8, z.z, `+${z.n} iksir`, '#7dffa0', 22); A.play('potion'); z.n = 0; } else { A.play('metal', z.x, z.z); }
  if (G.time > z.t) { z.t = G.time + 600; const g = kese(G.S.lvl, 3); G.S.gold += g; G.fx.text(z.x, 2.3, z.z, `+${g} altın`, '#ffd76a', 18); A.play('coin'); } G.fx.ring(z.x, z.z, 2.4, '#ffd98a', 0.6); UI.sync();
}

// ---------- Yıldırım Keçisi ----------
const TOS = 9.4, SURE = 0.62; // koşunun boyu (m) ve süresi (sn)
function tos(e, dt, d, to) {
  if (e.dus > 0) { // boşluğa düştü
    e.dus += dt; e.y = 0; e.x += sin(e.dir) * 3.4 * dt; e.z += cos(e.dir) * 3.4 * dt; e.yy = e.yy0 + 1.6 * e.dus - 11 * e.dus * e.dus; e.st = 'stun'; e.down = false; e.t = 0; e.dur = 9; if (random() < dt * 30) G.fx.spark(e.x, e.yy - H(e.x, e.z) + 1, e.z, '#bfefff', 1, 0.6, 0.14, 1, 0.5, 2);
    if (e.dus > 1.15) { e.dus = 0; e.yy = undefined; [e.x, e.z] = e.kn; const az = e.az || e.ln || e.duel || e.kelle || e.run, v = Math.round(e.max * (az ? 0.4 : 1)); G.fx.text(e.x, 1.6, e.z, 'DÜŞTÜ', '#bfefff', 28); if (az && e.hp > v) { e.hp -= v; e.dog = 0.7; stun(e, 1.6); } else { kill(e, { dus: 1 }); e.t = 2.55; e.kx = e.kz = 0; } } return true;
  }
  if (e.st === 'wind' && e.at?.lunge) { if (random() < dt * 16) G.fx.spark(e.x + sin(e.dir) * 0.8, 1.8, e.z + cos(e.dir) * 0.8, '#d8f6ff', 2, 1.4, 0.12, 1.4, 0.3, 2); if (!e.kv && e.t > e.dur * 0.5) { e.kv = 1; const y = H(e.x, e.z), x = e.x + sin(e.dir) * 0.6, z = e.z + cos(e.dir) * 0.6; bolt([x - cos(e.dir) * 0.35, y + 2.2, z + sin(e.dir) * 0.35], [x + cos(e.dir) * 0.35, y + 2.2, z - sin(e.dir) * 0.35], '#d8f6ff', { w: 0.09, dur: 0.34 }); } return false; }
  if (e.st !== 'act') { e.kv = 0; return false; }
  // Tos: hızlanan düz koşu. Kenarda duramaz
  if (!e.ts) { e.ts = 1; e.did = false; e.kn = [e.x, e.z]; } const p = P(), v = TOS / SURE * PI / 2 * sin(PI * min(1, (e.t + 0.02) / SURE)); const nx = e.x + sin(e.dir) * v * dt, nz = e.z + cos(e.dir) * v * dt; e.spd = v; if (random() < dt * 40) G.fx.spark(e.x, 0.25, e.z, '#bfefff', 2, 1.6, 0.16, 1.4, 0.4, 3);
  if (!e.did && d < e.c.r + 0.85 && canli(p)) { e.did = true; A.strike(e.k, null, e.x, e.z, true); const r = hurt(e.dmg * 1.05, e.x, e.z, e, 'blunt'); if (r === true) { const k = 15; p.vx = sin(e.dir) * k; p.vz = cos(e.dir) * k; G.fx.text(p.x, 2.2, p.z, 'TOSLADI', '#bfefff', 22); G.shake = max(G.shake, 0.4); const y = H(p.x, p.z); bolt([e.x, y + 1.9, e.z], [p.x, y + 1, p.z], '#d8f6ff', { w: 0.12 }); } else if (r === 'parry') { e.ts = 0; stun(e, 2); return true; } else e.did = false; }
  if (max(bosluk(nx, nz), bosluk(nx + sin(e.dir) * 0.9, nz + cos(e.dir) * 0.9)) > 0.3) { e.ts = 0; if (e.did) { e.st = 'rec'; e.t = 0; e.dur = 0.9; return true; } /* vurduysa kenarda durur */ e.dus = dt; e.yy0 = H(e.kn[0], e.kn[1]); e.x = nx; e.z = nz; for (const h of G.hazards) if (h.src === e) { h.dead = true; G.fx.end(h.fx); } A.mob(e.k, 'hurt', e.x, e.z); bir('keciT', 'Keçi duramadı! Kenarda tostan kaçınırsan aşağı düşer', 4600); return true; }
  const o = { x: nx, z: nz }; collide(o, 0.5); const carp = hypot(o.x - nx, o.z - nz) > 0.25 && e.t > 0.12; e.x = o.x; e.z = o.z; if (bosluk(e.x, e.z) < 0) e.kn = [e.x, e.z];
  if (e.t >= SURE || carp) { e.ts = 0; if (e.did) { e.st = 'rec'; e.t = 0; e.dur = 0.9; } else { stun(e, carp ? 2.6 : 1.7); G.fx.text(e.x, 2.3, e.z, carp ? 'KAFASINI ÇARPTI' : 'DENGESİ BOZULDU', '#d8f6ff', 18); if (carp) { A.play('debris', e.x, e.z); G.shake = max(G.shake, 0.3); } } } return true;
}

// ---------- Boş Zırh ----------
function dagit(e) {
  if (e.toplu || e.run?.av) return; const q = { t: 14, lvl: e.lvl, L: [] }, a = e.dir; for (const [k, s] of [['zirhkol', 1], ['zirhbas', -1]]) { const m = spawnMinion(k, e.lvl, e.x + cos(a) * s * 1.3, e.z - sin(a) * s * 1.3, { zp: q, vy: 4.4, ...(e.run ? { run: e.run } : null) }); m.st = 'chase'; m.cd = rnd(0.9, 1.5); q.L.push(m); }
  G.fx.text(e.x, 2.4, e.z, 'DAĞILDI', '#bff6ff', 26); G.fx.ring(e.x, e.z, 3.4, '#8fe4ff', 0.6); A.play('metal', e.x, e.z); bir('zirhT', 'Zırh dağıldı ama kolu ve miğferi hâlâ savaşıyor. İkisini de indir, yoksa yeniden toplanır', 6000);
}
function parca(e, dt) {
  if (random() < dt * 9) G.fx.spark(e.x + rnd(-0.2, 0.2), rnd(0.7, 1.4), e.z + rnd(-0.2, 0.2), '#8fe4ff', 1, 0.2, 0.15, 0.7, 0.6, -0.6); const q = e.zp; if (!q || q.L.find(canli) !== e) return false; const L = q.L.filter(canli); if ((q.t -= dt) > 3 || q.t + dt < 0) return false;
  if (q.t <= 0) { for (const m of L) { m.st = 'dead'; m.t = 2.7; G.fx.spark(m.x, 1.2, m.z, '#bff6ff', 24, 3, 0.18, 2, 0.6, 1); } G.fx.ring(e.x, e.z, 4, '#8fe4ff', 0.7); A.play('metal', e.x, e.z); const z = spawnMinion('boszirh', q.lvl, e.x, e.z, { toplu: 1, hpM: 0.55 }); z.st = 'rec'; z.t = 0; z.dur = 1; z.roar = 0.9; G.fx.text(e.x, 2.6, e.z, 'YENİDEN TOPLANDI', '#ffb070', 24); return true; }
  if (random() < dt * 14) for (const m of L) G.fx.spark(m.x, 1.2, m.z, '#bff6ff', 2, 1.4, 0.16, 1.4, 0.4, 0); return false;
}

export const ADIM = { suru, yansi, calar, tos, parca };
// Hasar çarpanı. 0: vuruş boşa gider
export function vur(e) {
  if (e.hayal) { kir(e); return 0; } if (e.k === 'camkarinca') return e.kacT > 0 ? 1.6 : 1; if (e.dus > 0) return 0;
  if (e.k === 'aynapence' && G.enemies.some((o) => o.hayal === e && canli(o))) { if (G.time > (e.gerT || 0)) { e.gerT = G.time + 3; G.fx.text(e.x, 2, e.z, 'GERÇEĞİ BU', '#ffe08a', 20); for (const o of G.enemies) if (o.hayal === e) kir(o, true); } return 1.3; } return 1;
}
export function oldu(e) { if (e.k === 'camyuva') yuvaKir(e); else if (e.k === 'aynapence') { for (const o of G.enemies) if (o.hayal === e) kir(o, true); } else if (e.k === 'boszirh') dagit(e); else if (e.yuk) geri(e, e.x, e.z); }
export function birak(e) { if (e.k === 'aynapence' && e.rig?.canli) e.rig.canli.ag.castShadow = true; if (e.yuk) { geri(e, P().x, P().z); UI.toast('Maymun uzaklaşırken iksirini düşürdü', 2600); } if (e.dag) { e.dag = 0; e.t = -112; } e.kacT = 0; e.dus = 0; e.ts = 0; e.yaT = undefined; if (e.k === 'yildirimkeci') e.yy = undefined; }

// ---------- Bulut Vatozu ----------
// Her vatozun durakları bir halka oluşturur. Durakta bekler, kimse binmezse kendi süzülüp gider
const L = [], ISI = [], BEK = 9, HIZ = 7;
export function init(scene) {
  sc = scene; if (!V) return; const g = merge(zulaMesh()); for (const z of zulalar) { const o = { x: z.x, z: z.z }; collide(o, 0.8); z.x = o.x; z.z = o.z; const m = new T.Mesh(g, propMat); m.castShadow = true; m.position.set(z.x, H(z.x, z.z), z.z); m.rotation.y = z.x; scene.add(m); z.s = glowSprite('#ff8a6a', 1.8); z.s.position.set(z.x, m.position.y + 0.8, z.z); scene.add(z.s); }
  // Duraklar uzaktan belli olsun: yere yakın, ağır ağır nefes alan bir bulut ışığı
  for (const D of VATOZ) for (const [x, z] of D) { const s = glowSprite('#dff0ff', 3.4); s.position.set(x, H(x, z) + 0.5, z); s.userData.x = x; s.userData.z = z; scene.add(s); ISI.push(s); }
  VATOZ.flatMap((D) => [[D, 0], [D, 2]]).forEach(([D, k], i) => { const r = initRig(MAKE.bulutvatoz()); r.root.scale.setScalar(VS); r.root.visible = false; scene.add(r.root); L.push({ r, D, k, t: rnd(0, 3), x: D[k][0], z: D[k][1], y: 0, yaw: 0, st: 0, v: 0, i, eg: 0 }); });
}
const VS = 1.15;
export function spots(t) {
  if (!V) return; for (const z of zulalar) t(z.x, z.z, z.n ? 'Zulayı aç' : 'Zulayı karıştır', () => zulaAc(z), 0.5, z.n ? 1 : 0);
  if (!SE.ucuyor()) for (const v of L) if (!v.st && !G.ev) t(v.x, v.z, 'Bulut vatozuna bin', () => bin(v), 1.1, 0.6);
}
const sonraki = (v) => v.D[(v.k + 1) % v.D.length];
function bin(v) {
  const s = sonraki(v), d = hypot(s[0] - v.x, s[1] - v.z); if (!SE.sefer([v.x, v.z], s, { s: 2 + d / HIZ, y: 2.6 + d * 0.06, vat: v })) return; v.st = 2; v.t = 0; v.k = (v.k + 1) % v.D.length; A.play('kanat', v.x, v.z); G.S.kc.bulutvatoz = (G.S.kc.bulutvatoz || 0) + 1; bir('vatozT', 'Vatoz sonraki adaya süzülüyor. Kaçınma düğmesi seni en yakın adaya süzülerek indirir', 5600);
}
export function update(dt) {
  if (!V) return; for (const z of zulalar) { z.s.visible = z.n > 0 && yakin(P(), z.x, z.z) < 40; if (z.s.visible) z.s.material.opacity = 0.45 + 0.2 * sin(G.time * 3); }
  for (const s of ISI) { s.visible = yakin(P(), s.userData.x, s.userData.z) < 34; if (s.visible) s.material.opacity = 0.3 + 0.12 * sin(G.time * 1.4 + s.userData.x); }
  for (const v of L) {
    const x0 = v.x, z0 = v.z, u = SE.ucuyor(); v.t += dt;
    if (v.st === 2) { if (u?.vat === v) { v.x = P().x; v.z = P().z; v.y = u.ust; } else { v.st = v.D[v.k][0] === v.x && v.D[v.k][1] === v.z ? 0 : 1; v.a = [v.x, v.z, v.y = max(0, v.y - 0.62 - (v.yy = H(v.x, v.z)))]; v.t = 0; v.s = 1 + hypot(v.D[v.k][0] - v.x, v.D[v.k][1] - v.z) / HIZ; } }
    else if (v.st === 1) { const q = min(1, v.t / v.s), e = q * q * (3 - 2 * q), s = v.D[v.k]; v.x = v.a[0] + (s[0] - v.a[0]) * e; v.z = v.a[1] + (s[1] - v.a[1]) * e; v.y = v.a[2] * (1 - e) + sin(q * PI) * 3.4; if (q >= 1) { v.st = 0; v.t = 0; } }
    else { v.y += (0 - v.y) * min(1, dt * 2); if (v.t > BEK && yakin(P(), v.x, v.z) > 5) { v.st = 1; v.t = 0; v.a = [v.x, v.z, v.y]; const s = sonraki(v); v.k = (v.k + 1) % v.D.length; v.s = 1.5 + hypot(s[0] - v.x, s[1] - v.z) / HIZ; } }
    const far = max(abs(v.x - G.cx), abs(v.z - G.cz)), R = v.r.root; R.visible = far < 46 && !G.run; const vv = dt > 0 ? hypot(v.x - x0, v.z - z0) / dt : 0; v.v += (min(9, vv) - v.v) * min(1, dt * 4); const h0 = v.yaw; if (vv > 0.4) v.yaw += angD(atan2(v.x - x0, v.z - z0), v.yaw) * min(1, dt * 2.6); else if (!v.st) { const s = sonraki(v); v.yaw += angD(atan2(s[0] - v.x, s[1] - v.z), v.yaw) * min(1, dt * 0.5); }
    v.yy ??= H(v.x, v.z); v.yy += (max(-0.6, H(v.x, v.z)) - v.yy) * (v.st ? min(1, dt * 1.6) : min(1, dt * 5)); if (!R.visible) continue; v.eg += (max(-0.45, min(0.45, angD(v.yaw, h0) / max(dt, 1e-3) * -0.35)) - v.eg) * min(1, dt * 3);
    R.position.set(v.x, (v.st === 2 ? v.y : v.yy + v.y + 0.62) + sin(G.time * 1.3 + v.i * 2) * (v.st === 2 ? 0 : 0.12), v.z); R.rotation.set(0, v.yaw, v.eg, 'YXZ'); v.r.far = far > 20; v.bdt = (v.bdt || 0) + dt; if (far < 24 || (v.kr = !v.kr)) { v.r.canli.koylu(v.bdt, { v: v.v }); v.bdt = 0; }
    if (random() < dt * (v.st ? 7 : 2)) G.fx.spark(v.x + rnd(-1.6, 1.6), R.position.y - H(v.x, v.z) + rnd(-0.2, 0.3), v.z + rnd(-1, 1), '#eaf6ff', 1, 0.2, 0.3, 0.1, 1.2, 0.1);
  }
}
export const vatozlar = () => L;
