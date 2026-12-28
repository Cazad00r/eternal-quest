// Çevrim içi oda: en çok dört arkadaş aynı dünyada birbirini görür. Sunucusu sunucu/oda.js içinde.
// Yaratıklar ve dövüş ortaktır (ortak.js). Deneyim, ganimet ve görevler dövüşe katılan herkeste ayrı işler. Düşen arkadaş yanına gidilip kaldırılır.
import { SUNUCU } from './sunucu.js';
import { G, LOOKS, autoGo } from './game.js';
import * as Oyun from './game.js';
import { M as MODEL, loadModel } from './model.js';
import { makeHero, initRig, pose, settle, sheathe, rest } from './models.js';
import { dye } from './salon.js';
import { tut } from './tavir.js';
import { heroGait, pace, runK } from './anim.js';
import { tip } from './silah.js';
import { At } from './zephyr.js';
import { SIZE, ride } from './binek.js';
import { H } from './world.js';
import { ekranda } from './suru.js';
import { Akim } from './akim.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as OT from './ortak.js';
import * as HS from './hesap.js';

const { hypot, sin, cos, atan2, min, max, exp, abs, round, PI } = Math, $ = (i) => document.getElementById(i), angD = (a, b) => atan2(sin(a - b), cos(a - b)), ez = (q) => q * q * (3 - 2 * q);
const SURUM = 1, KOD = /^[A-HJKMNP-Z2-9]{5}$/, now = () => performance.now();
export const MESAJ = ['Selam!', 'Yanıma gel', 'Seni bekliyorum', 'Yardım et!', 'Dikkat!', 'Hazırım', 'Teşekkürler', 'Harikaydın!', 'Mola verelim', 'Görüşürüz'];
const NEDEN = { engel: 'Hesabın durdurulduğu için odalara katılamazsın.', dolu: 'Bu oda dolu. Bir odada en çok dört kişi olabilir.', yok: 'Bu kodla açık bir oda yok. Kodu kontrol et ya da yeni oda kur.', surum: 'Oyunun sürümü eski. Sayfayı yenileyip tekrar dene.', gecersiz: 'Sunucu bağlantıyı kabul etmedi.', hizli: 'Sunucu bağlantıyı kabul etmedi.' };

// ---------- Bağlantı ----------
export const O = { kod: '', id: 0, d: 'yok' }; // d: yok | bag (bağlanıyor) | var | kop (yeniden deniyor)
const L = new Map(), liste = []; G.odaL = liste; let ws = null, pingT = 0, pingS = 0, zaman = 0, dene = 0, denT = 0, nabiz = 0, bilerek = false;
const sakla = (k) => { try { k ? sessionStorage.setItem('eq-oda', k) : sessionStorage.removeItem('eq-oda'); } catch { /* saklama kapalı */ } }, sakli = () => { try { return sessionStorage.getItem('eq-oda') || ''; } catch { return ''; } };
let KIM = ''; try { KIM = sessionStorage.getItem('eq-kim') || ''; } catch { /* saklama kapalı */ } if (!KIM) { KIM = [...crypto.getRandomValues(new Uint8Array(16))].map((v) => v.toString(16).padStart(2, '0')).join(''); try { sessionStorage.setItem('eq-kim', KIM); } catch { /* saklama kapalı */ } }
const yolla = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };

// Kendi tanıtımım: ad, görünüm, kuşam. Değişince yeniden gönderilir
function ben() { const S = G.S; let eq = {}; try { eq = JSON.parse(G.P.rig?.worn || '{}'); } catch { /* kuşam okunamadı */ } delete eq.cent; return { ad: S.ad || 'Adsız', look: LOOKS[S.look] ? S.look : 'savasci', renk: S.renk || 0, lvl: S.lvl, at: S.at?.c || 0, yer: S.yer ? 1 : 0, eq }; } // görünen kuşam gider: dolaptaki görünüş de arkadaşta aynıdır

export function baglan(kod) {
  kod = kod.trim().toUpperCase(); if (!KOD.test(kod)) return yaz('Oda kodu beş harf ya da rakamdır.'); kapat(); bilerek = false; O.kod = kod; O.d = 'bag'; dene = 0; ac(); ciz();
}
function ac() {
  clearTimeout(denT); const w = (ws = new WebSocket(`${SUNUCU.replace(/^http/, 'ws')}/oda/${O.kod}`)); const sure = setTimeout(() => w.close(), 9000); let neden = '';
  w.onopen = () => { gon.k = ''; const o = ben(); gon.k = JSON.stringify(o); pingT = 0; O.ms = 0; w.send(JSON.stringify({ t: 'gir', v: SURUM, kim: KIM, o, ...(HS.girili() ? { j: HS.jeton() } : {}) })); nabiz = now(); };
  w.onmessage = (e) => { if (ws !== w) return; nabiz = now(); if (e.data === 'o') { if (pingT) { const g = nabiz - pingT; pingT = 0; O.ms = O.ms ? O.ms + (g - O.ms) * 0.4 : g; } return; } let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'hata') { neden = m.neden; return; } if (m.t === 'hos') { clearTimeout(sure); dene = 0; hos(m); } else al(m); };
  w.onclose = (e) => {
    clearTimeout(sure); if (ws !== w) return; ws = null; clearInterval(zaman); zaman = 0; if (bilerek) return;
    neden ||= { 4001: 'yenilendi', 4003: 'dolu', 4004: 'yok', 4008: 'gecersiz', 4009: 'surum', 4010: 'engel' }[e.code] || ''; if (neden === 'yenilendi') { bitir('Bu savaşçı odaya başka bir sekmeden girdi.'); return; } if (NEDEN[neden]) { bitir(NEDEN[neden]); return; }
    // Kopan bağlantı bir dakika boyunca giderek seyrelen aralıklarla yeniden denenir
    if (++dene > 8) return bitir(O.id ? 'Bağlantı koptu. Oda bir süre açık kalır, kodla geri dönebilirsin.' : 'Sunucuya ulaşılamadı. İnternetini kontrol edip tekrar dene.'); O.d = O.id ? 'kop' : 'bag'; denT = setTimeout(ac, min(12000, 700 * 1.6 ** dene)); ciz();
  };
}
function bitir(t) { const oyunda = O.id; bosalt(); O.kod = ''; O.id = 0; O.d = 'yok'; sakla(''); ciz(); yaz(t); if ($('oda').hidden || oyunda) UI.toast(t, 4600); }
function kapat() { bilerek = true; clearTimeout(denT); clearInterval(zaman); zaman = 0; const w = ws; ws = null; try { w?.close(1000); } catch { /* zaten kapalı */ } bosalt(); O.id = 0; }
export function ayril() { kapat(); O.kod = ''; O.d = 'yok'; sakla(''); ciz(); yaz('Odadan ayrıldın.'); }
async function kur() {
  yaz('Oda kuruluyor'); $('odakur').disabled = true;
  try { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000), r = await fetch(SUNUCU + '/oda', { method: 'POST', signal: c.signal }); clearTimeout(t); const j = await r.json(); if (j.kod) baglan(j.kod); else yaz(r.status === 429 ? 'Çok sık oda kurdun. Bir dakika sonra tekrar dene.' : 'Oda kurulamadı. Biraz sonra tekrar dene.'); } catch { yaz('Sunucuya ulaşılamadı. İnternetini kontrol edip tekrar dene.'); } $('odakur').disabled = false;
}
function hos(m) {
  const geri = O.d === 'kop'; O.id = m.id; O.d = 'var'; sakla(O.kod); const var_ = new Set(m.L.map((q) => q.id)); for (const id of [...L.keys()]) if (!var_.has(id)) sil(id); for (const q of m.L) { ekle(q.id, q.o); if (q.p) iz(L.get(q.id), q.p); }
  gon.t = 0; clearInterval(zaman); zaman = setInterval(gon, 60); if (geri) UI.toast('Odaya yeniden bağlandın'); else { yaz(''); A.play('quest'); } ciz();
}
function al(m) {
  if (m.t === 'geldi') { const yeni = !L.has(m.id); ekle(m.id, m.o); if (yeni) { UI.toast(`${m.o.ad} odaya katıldı`); A.play('quest'); } gon.t = 0; OT.geldi(); return ciz(); }
  if (m.t === 'gitti') { const u = L.get(m.id); if (u) { UI.toast(`${u.ad} odadan ayrıldı`); sil(m.id); ciz(); } return; } const u = L.get(m.id); if (!u) return;
  if (m.t === 'd') { iz(u, m.p); if (m.y || m.v || m.h || m.a) OT.al(u, m); } else if (m.t === 'e') el_(u, m.n); else if (m.t === 'k') { tanit(u, m.o); ciz(); } else if (m.t === 's' && MESAJ[m.i]) { u.msg = MESAJ[m.i]; u.msgT = 4.5; if (!u.r?.root.visible) UI.toast(`${u.ad}: ${u.msg}`, 3600); A.play('ui'); }
}

// ---------- Kendi hareketim: saniyede en çok on kez, yeni hamlede hemen gider ----------
const KISA = { idle: 'i', atk: 'a', dodge: 'k', block: 'b', bash: 'd', spin: 's', ult: 'u', yet: 'y', inf: 'y', hit: 'h', dead: 'o' };
// Yanıt gelmeyen bağlantı beklenmez: telefon wifi'den mobile geçince ya da uykudan dönünce birkaç saniyede yenilenir
function yokla(hemen) { const n = now(); if (ws?.readyState !== 1) return; if (pingT) { if (n - pingT > (hemen ? 2500 : 7000)) { pingT = 0; ws.close(); const w = ws; setTimeout(() => ws === w && w.onclose?.({ code: 1006 }), 600); } return; } if (hemen || n - pingS > 4000) { pingT = pingS = n; ws.send('p'); } }
// Konum her karede, tam karenin çizildiği anda ölçülür; saniyede en çok on kez, dönüşte, duruşta ve yeni hamlede beklemeden gönderilir
const hz = { x: null, z: 0, vx: 0, vz: 0, t: 0 };
function gon(kareden) {
  const n = now(), P = G.P; if (kareden !== true) { yokla(); if (n - hz.t < 130) return; } if (O.d !== 'var' || (G.mode !== 'play' && G.mode !== 'dead')) return;
  { const dt = (n - hz.t) / 1000, dx = P.x - (hz.x ?? P.x), dz = P.z - hz.z; if (hz.x == null || dt > 0.5 || hypot(dx, dz) > max(2.5, 22 * dt)) hz.vx = hz.vz = 0; else if (dt > 0) { const k = 1 - exp(-dt / 0.03); hz.vx += (dx / dt - hz.vx) * k; hz.vz += (dz / dt - hz.vz) * k; } hz.x = P.x; hz.z = P.z; hz.t = n; if (hypot(hz.vx, hz.vz) < 0.15) hz.vx = hz.vz = 0; }
  const s = KISA[P.state] || 'i', hamle = s !== gon.s || (s !== 'i' && s !== 'b' && P.t < gon.st - 0.02); gon.st = P.t; if (hamle) { gon.s = s; gon.sn = (gon.sn || 0) + 1; }
  const g = n - gon.t, sapma = hypot(hz.vx - (gon.vx || 0), hz.vz - (gon.vz || 0)), r2 = (v) => round(v * 100) / 100, r1 = (v) => round(v * 10) / 10;
  // Ortak yaratıkların durumu ve vuruşlar ayrı ileti olmaz, konumla birlikte gider
  if (hamle || g >= 95 || ((sapma > 1.3 || OT.aciliyet()) && g >= 48)) {
    const p = [round(n), r2(P.x), r2(P.z), r2(angD(P.dir, 0)), s, gon.sn || 0, s === 'a' ? (P.a?.heavy ? 9 : min(8, max(0, P.combo - 1))) : 0, P.max ? round(max(0, P.hp) / P.max * 100) : 100, P.at?.s === 'on' ? 1 : 0, r1(hz.vx), r1(hz.vz)], k = p.slice(1).join();
    // Hat tıkalıysa eski konumlar kuyruğa dizilmez, hat açılınca yalnız en yenisi gider
    const tikali = ws?.bufferedAmount > 2500, ek = tikali ? null : OT.paket(); if ((ek || k !== gon.son || g > 3000) && (hamle || !tikali)) { gon.t = n; gon.son = k; gon.vx = hz.vx; gon.vz = hz.vz; yolla({ t: 'd', p, ...ek }); }
  }
  if (n - (gon.kt || 0) > 1000) { gon.kt = n; const o = ben(), j = JSON.stringify(o); if (j !== gon.k) { gon.k = j; yolla({ t: 'k', o }); } }
}
gon.t = 0;

// ---------- Öteki oyuncular ----------
function ekle(id, o) { let u = L.get(id); if (!u) { u = { id, ak: new Akim(), x: 0, z: 0, dir: 0, can: 100, walk: id, m: 0, rn: 0, s: 'i', t: 0, sn: -1, k: 0, msg: '', msgT: 0, r: null, at: null, grp: 1, dl: null, yer: 0, gel: now() }; L.set(id, u); liste.push(u); } tanit(u, o); }
function tanit(u, o) { u.ad = o.ad; u.name = `Sv ${o.lvl}  ${o.ad}`; u.lvl = o.lvl; u.yer = o.yer; u.don = o.at; u.o = o; const look = LOOKS[o.look] ? o.look : 'savasci'; if (u.look !== look) { u.look = look; model(u); } else giydir(u); }
// Bırakılan bedenler saklanır, aynı görünümde biri gelince yeniden kullanılır
const depo = {};
function birak(u) { if (!u.r) return; u.r.root.removeFromParent(); (depo[u.r.look] ??= []).push(u.r); u.r = null; }
async function model(u) {
  const k = u.look; birak(u); try { if (!MODEL[k]) await loadModel(k); } catch { setTimeout(() => L.get(u.id) === u && u.look === k && !u.r && model(u), 5000); return; } if (L.get(u.id) !== u || u.look !== k || u.r) return;
  const r = depo[k]?.pop() || initRig(makeHero(k)); r.root.scale.setScalar(1); r.root.visible = false; r.root.traverse((q) => { if (q.isMesh) q.castShadow = true; }); r.body.rotation.x = r.body.rotation.z = 0; u.r = r; u.by = 0; giydir(u); G.scene.add(r.root);
}
function giydir(u) { if (!u.r) return; u.W = tip(u.o.eq.weapon); try { const eq = { ...u.o.eq }; if (!u.r.worn) u.r.dress({ ...eq, weapon: 'eski_kilic', shield: undefined }); Oyun.giydir(u.r, eq); } /* silahı ilk kez görülüyorsa arkada yontulurken sade kılıçla durur */ catch (e) { console.warn('kuşam', e); u.r.dress({ weapon: 'eski_kilic' }); u.W = tip('eski_kilic'); } dye(u.r, u.o.renk); sheathe(u.r, !!u.W.sirt); if (u.at) u.at.don(u.don); }
function sil(id) { const u = L.get(id); if (!u) return; L.delete(id); liste.splice(liste.indexOf(u), 1); birak(u); u.at?.birak(); u.at = null; }
function bosalt() { for (const id of [...L.keys()]) sil(id); }

// Vuruş ve yetenekler geldiği anda oynar; yürüyüş ve kaçınma, hareketi pürüzsüz tutan kısa payla (akim.js)
const ANINDA = new Set(['a', 's', 'u', 'y', 'd', 'h']);
function basla(u, p) { u.sn = p[5]; if (p[4] === 'o' && u.s !== 'o') { u.dusT = now(); if (u.var && u.yer === (G.S?.yer ? 1 : 0)) UI.toast(`${u.ad} düştü! 15 saniye içinde kaldırabilirsin`, 4200); } u.s = p[4]; u.k = p[6]; u.t = 0; u.vur = 0; }
function iz(u, p) { const n = now(); u.gel = n; if (!u.ak.al(p, n)) return; if (p[5] < (u.snG ?? 0)) u.sn = -1; u.snG = p[5]; u.can = p[7]; if (p[5] > u.sn && ANINDA.has(p[4])) basla(u, p); }
function oynat(u, dt) { const k = u.ak, a = k.oyna(now(), dt); if (!a) return false; u.x = k.x; u.z = k.z; u.dir = k.d; u.v = k.v; u.var = true; u.bin = !!a[8]; if (a[5] > u.sn) basla(u, a); return true; }

const ORTAK = { d: [[0, { armL: [-0.7, -1.1], foreL: [-1.3], torso: [0.1, -0.5] }], [0.13, { armL: [-1.55, -0.7], foreL: [-0.15], torso: [0.45, 0.6] }], [0.34, { armL: [-1.5, -0.6], foreL: [-0.15], torso: [0.4, 0.5] }]], u: [[0, { armR: [-0.4] }], [0.3, { armR: [-3.05], foreR: [-0.1], weapon: [1.5], torso: [-0.22], armL: [-0.3, 0, 0.9] }], [0.42, { armR: [-3.1], foreR: [-0.6], weapon: [1.2], torso: [-0.3], armL: [-0.5, 0, 1] }], [0.5, { armR: [-0.75], foreR: [-0.05], weapon: [1.55], torso: [0.68], head: [-0.4], armL: [0.6, 0, 0.7] }], [0.78, { armR: [-0.7], foreR: [-0.05], weapon: [1.55], torso: [0.62], armL: [0.5, 0, 0.6] }]], h: [[0, { torso: [-0.55, 0.4], head: [0.3, -0.3], armR: [-0.45, 0, -0.75], armL: [-0.6, 0, 0.7] }], [0.12, { torso: [-0.34, 0.3], head: [0.12, -0.2], armR: [-0.4, 0, -0.6], armL: [-0.6, 0, 0.55] }], [0.32, {}]] };
const SURE = { k: 0.42, d: 0.46, s: 0.7, u: 0.95, y: 0.8, h: 0.32 };
function hareket(u, dt) {
  const r = u.r, W = u.W; u.t += dt; let s = u.s; const S = s === 'a' ? (u.k === 9 ? W.agir : W.dizi[u.k % W.dizi.length]) : null; if ((S && u.t > S.dur) || u.t > (SURE[s] ?? 1e9)) s = 'i';
  const v = u.v || 0, roll = s === 'k' || s === 'd' || s === 'h' || s === 'o', want = roll || u.bin ? 0 : min(1.28, v / 3.5); u.m += (want - u.m) * (1 - exp(-(want > u.m ? 16 : 11) * dt)); u.rn += ((roll ? 0 : runK(v)) - u.rn) * (1 - exp(-7 * dt)); if (!u.bin) u.walk += v > 0.05 ? dt * pace(v, r) : 0;
  const m = u.m, still = max(0, 1 - m * 2.5), g = heroGait(r, u.walk, m, G.time + u.id * 1.7, still, u.rn); let p = { ...g.p, ...g.legs }, by = g.up, bx = 0, don = 0; tut(r, W, p, u.walk, m, u.rn, G.time);
  if (u.bin) { ride(p, min(1.1, v / 8.5), G.time); by = 0; delete p.phi; }
  if (s === 'b') { Object.assign(p, { torso: [0.2, 0.3], head: [-0.1, -0.25], armL: [-1.25, -0.9], foreL: [-0.6], armR: [-0.35, -0.5, -0.3], foreR: [-0.9], weapon: [0.8] }, W.blok); }
  if (S && s === 'a') { const h = S.hit, base = { ...p, ...W.gard }, K = [[0, base], [h * 0.62, S.p.a], [h * 0.8, S.p.a], [h + 0.025, S.p.b], [h + 0.13, S.p.c], [max(h + 0.2, S.dur * 0.72), S.p.c], [S.dur + 0.06, base]]; Oyun.keys(p, u.t, K.slice(u.t < h * 0.8 ? 0 : 2)); const st = (1 - min(1, m * 1.3)) * sin(min(1, u.t / S.dur) * PI), q = S.dir > 0 ? 1 : -1; p.legR[0] += 0.5 * q * st; p.legL[0] -= 0.55 * q * st; p.shinR[0] += 0.35 * st; p.shinL[0] += 0.35 * st; if (S.tur) don = ez(max(0, min(1, (u.t - h * 0.75) / 0.34))) * PI * 2;
    if (!u.vur && u.t >= h - 0.03) { u.vur = 1; if (!S.atis && !S.sap) G.fx.slash(u.x, u.z, u.dir, S.r + 0.55, min(6.28, S.ang + 0.6), S.dir, '#ffc864', 0.05 * S.dir, 0.95, S.heavy ? 0.55 : 0.12); } }
  if (s === 'k') { const q = min(1, u.t / 0.4); bx = ez(q) * PI * 2; Object.assign(p, q < 0.78 ? { torso: [1.05], head: [0.6], legR: [-1.95], legL: [-1.8], shinR: [2.15], shinL: [2.05], armR: [-1, 0, -0.25], armL: [-1.1, 0, 0.1], foreR: [-1.1], foreL: [-1.2], weapon: [0, -1.5], cape: [0.3] } : { torso: [0.5], head: [-0.2], legR: [-1], legL: [0.3], shinR: [1.1], shinL: [0.9], armR: [-0.3, 0, -0.5], armL: [-0.6, 0, 0.5], weapon: [0.1, -1] }); }
  if (s === 's') { Object.assign(p, { armR: [-1.5, -1.2], foreR: [-0.05], weapon: [1.5], torso: [0.12, 0, -0.1], armL: [-1.35, 1], foreL: [-0.1], cape: [1.1] }); don = ez(min(1, u.t / 0.66)) * PI * 6; if (!u.vur) { u.vur = 1; G.fx.rune(u.x, u.z, 3.3, '#a24bff', 0.9); } }
  if (s === 'd' || s === 'h') Oyun.keys(p, u.t, ORTAK[s]); if (s === 'u' || s === 'y') { Oyun.keys(p, u.t, ORTAK.u); if (!u.vur && u.t > 0.45) { u.vur = 1; G.fx.ring(u.x, u.z, s === 'u' ? 6.5 : 3, '#6fd0ff', 0.6); } if (s === 'u' && u.t < 0.45) { by = sin(u.t / 0.45 * PI) * 0.42; } }
  if (s === 'o') { const q = min(1, u.t * 1.7); bx = -q * q * 1.54; Object.assign(p, { torso: [0.04], head: [-0.05, 0.5], armR: [-0.12, 0, -1.1], foreR: [-0.15], armL: [-0.1, 0, 0.95], foreL: [-0.3], legR: [-0.06, 0, -0.2], legL: [-0.42, 0, 0.14], shinR: [0.08], shinL: [0.8], weapon: [0.05, -1.35] }); }
  const sar = u.bin || !!W.sirt; if (r.sheathed !== sar) sheathe(r, sar); p.shield = sar ? [0, 1.571, 0.2] : [0, 0, 0]; if (roll || u.bin) delete p.phi;
  pose(r, p, 1 - exp(-(s === 'i' || s === 'b' ? 20 : 34) * dt)); r.body.rotation.x = bx; r.body.rotation.z = 0;
  if (s === 'k' || s === 'o') { const y = rest(r); u.by += (y - u.by) * (1 - exp(-45 * dt)); r.body.position.y = r.hip + u.by; } else if (u.bin) r.body.position.y = r.hip; else { settle(r, 1); r.body.position.y += by; u.by = r.body.position.y - r.hip; }
  return don;
}
// ---------- Düşeni kaldırma: 15 saniye içinde yanına gidip düğmeyi basılı tutan arkadaş onu ayağa kaldırır ----------
const DUS = 15000, KAL = 2600; let K = null, benD = null; const dustu = (u) => u.s === 'o' && u.dusT && now() - u.dusT < DUS && u.yer === (G.S?.yer ? 1 : 0);
const haber = (kime, n) => yolla({ t: 'e', kime, n });
G.odaYer = (t) => { for (const u of liste) if (dustu(u)) t(u.x, u.z, `${u.ad}: basılı tut, kaldır`, () => basKal(u), 0.4, 6); };
// Hafif bir darbe yemek kaldırmayı bozmaz; saldırmak, kaçınmak, yürüyüp uzaklaşmak ve yere düşmek bozar
const KALIR = new Set(['idle', 'hit']); function basKal(u) { if (K || !KALIR.has(G.P.state)) return; K = { u, t: now(), x: G.P.x, z: G.P.z, h: 0 }; const b = () => { if (K) K.bit = 1; }; for (const o of ['pointerup', 'pointercancel', 'keyup']) addEventListener(o, b, { once: true }); haber(u.id, 'k0'); G.P.dir = atan2(u.x - G.P.x, u.z - G.P.z); A.play('ui'); }
function el_(u, n) {
  if (n === 'k0') { if (benD) { benD.kim = u.ad; benD.kt = now(); } } else if (n === 'kx') { if (benD) benD.kt = 0; }
  else if (n === 'k1' && G.P.state === 'dead' && benD && now() - benD.t < DUS + 4000) { if (Oyun.kalk()) { $('dead').hidden = true; UI.toast(`${u.ad} seni ayağa kaldırdı`, 3600); yolla({ t: 's', i: 6 }); benD = null; } }
}
function kaldir(dt) {
  const n = now(), P = G.P;
  if (K) { const u = K.u, q = (n - K.t) / KAL, iptal = K.bit || !KALIR.has(P.state) || G.paused || hypot(P.x - u.x, P.z - u.z) > 3.4 || hypot(P.x - K.x, P.z - K.z) > 1.3 || !dustu(u) || !L.has(u.id); $('kald').hidden = false; $('kald').style.setProperty('--p', min(1, q)); $('kaldy').textContent = `${u.ad} kaldırılıyor`; if ((K.h -= dt) <= 0) { K.h = 0.4; G.fx?.ring(u.x, u.z, 1.6, '#8dffa8', 0.5); } if (q >= 1) { haber(u.id, 'k1'); UI.toast(`${u.ad} ayağa kalktı`); A.play('quest'); u.dusT = 0; K = null; $('kald').hidden = true; } else if (iptal) { haber(u.id, 'kx'); if (K.bit && q < 0.25) UI.toast('Düğmeyi basılı tut'); K = null; $('kald').hidden = true; } }
  if (P.state !== 'dead') { if (benD) $('kaly').hidden = true; benD = null; return; } if (!liste.length) { if (benD) { benD = null; $('kaly').hidden = true; } return; }
  if (!benD) { benD = { t: n, kt: 0, kim: '' }; } const yakin = liste.some((u) => u.var && u.yer === (G.S?.yer ? 1 : 0) && u.s !== 'o' && hypot(u.x - P.x, u.z - P.z) < 90), kal = max(0, Math.ceil((DUS - (n - benD.t)) / 1000)), e = $('kaly'); e.hidden = !yakin || !kal; if (!e.hidden) e.textContent = benD.kt && n - benD.kt < KAL + 600 ? `${benD.kim} seni kaldırıyor` : `Arkadaşın yanına gelip seni kaldırabilir: ${kal}`;
}
let saatT = 0, kareT = 0;
// Ana döngü her karede çağırır; kendi oyunum dururken de ötekiler yürür
export function kare(dt) {
  const n = now(); dt = min(0.25, max(0, (n - kareT) / 1000)) || dt; kareT = n; // oyun yavaşlasa da ötekiler gerçek zamanda yürür
  if (O.d === 'var') gon(true); OT.kare(); kaldir(dt); if (!liste.length || G.mode === 'title') return; const P = G.P, yer = G.S?.yer ? 1 : 0;
  for (const u of liste) {
    if (u.msgT > 0) u.msgT -= dt; const ok = oynat(u, dt), r = u.r; if (!r) continue; const d = hypot(u.x - P.x, u.z - P.z), g = ok && u.yer === yer && !G.run && !G.foto && d < (G.fr ? 46 : 32); u.yakin = d; r.root.visible = g; if (!g) { if (u.at) u.at.root.visible = false; continue; }
    const y = H(u.x, u.z); u.y = u.y == null || abs(y - u.y) > 1.5 ? y : u.y + (y - u.y) * min(1, dt * 18); if (!ekranda(r.root.position.set(u.x, u.y, u.z))) { r.root.rotation.y = u.dir; if (u.at) u.at.root.visible = u.bin; continue; }
    { const q = d < 13; if (q !== u.golge) { u.golge = q; r.root.traverse((o) => { if (o.isMesh) o.castShadow = q; }); } }
    r.far = d > (r.far ? 7 : 8) * (liste.length > 1 ? 0.8 : 1); const don = hareket(u, dt); let kal = 0;
    if (u.bin) { try { u.at ??= G.scene.add((u.at0 = new At(u.don, 1, SIZE)).root) && u.at0; } catch { u.at = null; } if (u.at) { const a = u.at; a.root.visible = true; a.kare(dt, u.v || 0); const f = -a.otur.z * SIZE; a.root.position.set(u.x + sin(u.dir) * f, u.y, u.z + cos(u.dir) * f); a.root.rotation.y = u.dir; kal = (a.otur.y + 0.075) * SIZE - (r.beden?.kalca() ?? 0.95); } } else if (u.at) u.at.root.visible = false;
    r.root.position.set(u.x, u.y + kal, u.z); r.root.rotation.y = u.dir + don;
  }
  if (!$('oda').hidden && (saatT -= dt) <= 0) { saatT = 0.6; oyuncular(); $('odahat').textContent = hat(); }
}

// ---------- Oda penceresi ----------
const hat = () => (O.d === 'kop' ? 'Bağlantı yenileniyor' : !O.ms ? '' : `Bağlantın ${O.ms < 110 ? 'çok iyi' : O.ms < 200 ? 'iyi' : O.ms < 350 ? 'orta' : 'zayıf'}, ${round(O.ms)} ms`);
const yaz = (t) => { $('odams').textContent = t; };
const el = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; };
function oyuncular() {
  const kok = $('odal'), yer = G.S?.yer ? 1 : 0; const satir = (u) => { const li = el('li'), b = el('b', '', u.ad), k = el('small'), c = el('i', 'can'); c.style.setProperty('--p', max(0, min(1, u.can / 100))); k.textContent = u.ben ? `Seviye ${u.lvl}, sen` : `Seviye ${u.lvl}${u.yer !== yer ? ', öteki haritada' : now() - (u.gel || 0) > 12000 ? ', bağlantısı bekleniyor' : u.s === 'o' ? ', yenildi' : u.var ? `, ${round(hypot(u.x - G.P.x, u.z - G.P.z))} m uzakta` : ', geliyor'}`; li.append(b, k, c); if (!u.ben && u.yer === yer && u.var) { const g = el('button', '', 'Yanına yürü'); g.onclick = () => { goster(false); G.auto = null; autoGo([u.x, u.z]); }; li.append(g); } return li; };
  kok.replaceChildren(satir({ ben: true, ad: G.S.ad || 'Sen', lvl: G.S.lvl, can: G.P.max ? G.P.hp / G.P.max * 100 : 100 }), ...liste.map(satir));
}
function ciz() {
  const v = O.d === 'var' || O.d === 'kop'; $('odabtn').classList.toggle('on', v); $('odas').textContent = v ? liste.length + 1 : ''; $('odas').hidden = !v; $('oda').classList.toggle('var', v); $('odayok').hidden = v; $('odavar').hidden = !v; if (O.d === 'bag') yaz('Bağlanıyor'); if (O.d === 'kop') yaz('Bağlantı koptu, yeniden deneniyor'); else if (O.d === 'var' && /yeniden deneniyor|Bağlanıyor/.test($('odams').textContent)) yaz('');
  if (!v && !$('oda').hidden) { dostCiz(); dostGetir(); }
  if (v) { $('odakod').textContent = O.kod; $('odahat').textContent = hat(); oyuncular(); }
}
const davet = () => { const u = new URL(location.href); u.search = ''; u.hash = ''; u.searchParams.set('oda', O.kod); return u.href; };
async function paylas() { const t = `Asterra'da odama katıl. Oda kodu: ${O.kod}`; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ title: 'Asterra', text: t, url: davet() }); await navigator.clipboard.writeText(`${t}\n${davet()}`); yaz('Davet kopyalandı. Arkadaşına yapıştırıp gönder.'); } catch (e) { if (e?.name !== 'AbortError') yaz(`Arkadaşına bu kodu söyle: ${O.kod}`); } }
let durdurdu = false;
export function goster(on) { const w = $('oda'); if (on === !w.hidden) return; if (on) { if (G.mode !== 'play' || (G.paused && !durdurdu)) return; durdurdu = true; OT.cekil(); G.paused = true; yaz(''); w.hidden = false; ciz(); A.play('ui'); } else { w.hidden = true; if (durdurdu) { durdurdu = false; G.paused = false; } $('odagir').blur(); } }
export function mesaj(i) { yolla({ t: 's', i }); goster(false); UI.toast(`Sen: ${MESAJ[i]}`); }

// ---------- Arkadaşlar: birlikte oynadığın hesaplar. Odadaysa tek dokunuşla yanına gidersin ----------
let dost = null, dostT = 0, dostS = 0; const BOY = () => (innerHeight < 560 ? 2 : 4);
async function dostGetir() { if (!HS.girili() || now() - dostT < 12000) return; dostT = now(); try { dost = (await HS.iste('/hesap/dost')).L; } catch { dost ??= []; } if (!$('oda').hidden && $('odavar').hidden) dostCiz(); }
const once = (t) => { const d = (Date.now() - t) / 6e4; return !t ? 'henüz görülmedi' : d < 60 ? `${Math.max(1, d | 0)} dakika önce` : d < 1440 ? `${(d / 60) | 0} saat önce` : `${(d / 1440) | 0} gün önce`; };
function dostCiz() {
  const k = $('odads'); if (!HS.girili()) { const b = el('button', '', 'Hesap aç ya da giriş yap'); b.onclick = () => { goster(false); G.paused = true; HS.goster(true); }; k.replaceChildren(el('p', 'mute', 'Hesabınla girersen birlikte oynadıkların burada görünür, odalarına tek dokunuşla katılırsın.'), b); return; }
  if (!dost) { k.replaceChildren(el('p', 'mute', 'Arkadaşların getiriliyor')); return; } if (!dost.length) { k.replaceChildren(el('p', 'mute', 'Henüz arkadaşın yok. Hesabı olan biriyle aynı odada oynayınca ikiniz de listeye girersiniz.')); return; }
  const puan = (q) => (q.oda ? 2 : Date.now() - q.son < 3e5 ? 1 : 0), S = [...dost].sort((a, b) => puan(b) - puan(a) || b.son - a.son), n = BOY(), son = Math.ceil(S.length / n); dostS = Math.min(dostS, son - 1); const ul = el('ul', 'dostl');
  for (const q of S.slice(dostS * n, dostS * n + n)) { const li = el('li', puan(q) ? 'on' : ''), b = el('b', '', q.ad); li.append(b, el('small', '', q.oda ? `Odada${q.sav ? `, ${q.sav}, ${q.lvl}. seviye` : ''}` : puan(q) ? 'Çevrim içi' : `Son görülme ${once(q.son)}`)); if (q.oda) { const g = el('button', 'go', 'Katıl'); g.onclick = () => baglan(q.oda); li.append(g); } else { let em = 0; const g = el('button', '', 'Çıkar'); g.onclick = async () => { if (!em) { em = 1; g.textContent = 'Emin misin?'; return; } dost = dost.filter((x) => x !== q); dostCiz(); try { await HS.iste('/hesap/dost', { m: 'POST', b: { kim: q.kim } }); } catch { dostT = 0; } }; li.append(g); } ul.append(li); }
  k.replaceChildren(ul); if (son > 1) { const d = el('div', 'dosts'), a = el('button', '', 'Önceki'), b = el('button', '', 'Sonraki'); a.disabled = !dostS; b.disabled = dostS >= son - 1; a.onclick = () => { dostS--; dostCiz(); }; b.onclick = () => { dostS++; dostCiz(); }; d.append(a, el('span', '', `${dostS + 1} / ${son}`), b); k.append(d); }
}
export function init() {
  if (!SUNUCU) return; OT.bagla(() => O.id, liste); const b = $('odabtn'); b.hidden = false; b.onclick = () => goster(true); $('odax').onclick = () => goster(false); $('odakur').onclick = kur; $('odakat').onclick = () => baglan($('odagir').value); $('odapay').onclick = paylas; $('odacik').onclick = ayril;
  const g = $('odagir'); g.oninput = () => { g.value = g.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); }; g.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') $('odakat').click(); if (e.key === 'Escape') goster(false); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('oda').hidden) { e.stopImmediatePropagation(); goster(false); } }, true);
  $('odames').replaceChildren(...MESAJ.map((t, i) => { const q = el('button', '', t); q.onclick = () => mesaj(i); return q; }));
  // Davet bağlantısı: kod, oyuna girilince kullanılır. Harita değişip sayfa yenilenince de aynı odaya dönülür
  try { const u = new URL(location.href), k = (u.searchParams.get('oda') || '').toUpperCase(); if (KOD.test(k)) sakla(k); if (u.searchParams.has('oda')) { u.searchParams.delete('oda'); history.replaceState(history.state, '', u.href); } } catch { /* adres okunamadı */ }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (O.d === 'var' && liste.length) { OT.cekil(); const ek = OT.paket(); if (ek) yolla({ t: 'd', p: [round(now()), round(G.P.x * 100) / 100, round(G.P.z * 100) / 100, 0, KISA[G.P.state] || 'i', gon.sn || 0, 0, 100, 0, 0, 0], ...ek }); } return; } if (O.d === 'kop') { dene = 0; clearTimeout(denT); if (!ws) ac(); } else if (O.d === 'var') { pingT = 0; yokla(true); setTimeout(() => yokla(true), 2600); } });
}
addEventListener('online', () => { if (O.d === 'kop' && !ws) { dene = 0; clearTimeout(denT); ac(); } else if (O.d === 'var') { pingT = 0; yokla(true); setTimeout(() => yokla(true), 2600); } });
export function basladi() { const k = SUNUCU && sakli(); if (k && O.d === 'yok') baglan(k); }
