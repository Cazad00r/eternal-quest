// Oyun döngüsü: oyuncu, savaş, düşman yapay zekâsı, görevler ve kayıt.
import * as YA from './yasam.js';
import * as IZ from './iz.js';
import { V as KIT, GEC, gec } from './yer.js';
import { SURUM } from './notlar.js';
import { ekOku, ekYaz } from './store.js';
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import { makeHero, charMat, propMat, pose, initRig, ankle, ground, rest, sheathe } from './models.js';
import * as SR2 from './suru.js';
import { loadAll, loadModel, M as MODEL, AK, tazele, modelBirak } from './model.js';
import * as BE from './bellek.js';
import * as CZ from './cizim.js';
import * as NB from './nobet.js';
import { onar, zirh, adlar } from './saglam.js';
import * as SM from './sinema.js';
import { loadTex, tazeleDoku, kab } from './doku.js';
import { barkIn } from './flora.js';
import * as GN from './gun.js';
import * as GT from './goktasi.js';
import * as HZ from './hazine.js';
import * as YO from './yolda.js';
import * as BL from './balik.js';
import * as YD from './yoldas.js';
import * as SY from './sayfa.js';
import * as BK from './baskin.js';
import * as DV from './dev.js';
import * as GZ from './gezgin.js';
import * as AS from './asci.js';
import * as HI from './iksir.js';
import * as GQ from './grafik.js';
import * as AKIS from './akis.js';
import { hafifGolge } from './look.js';
import { tani, C as CIHAZ } from './cihaz.js';
import * as AZ from './azgin.js';
import * as HY from './hayvan.js';
import * as EC from './evcil.js';
import * as OA from './otoav.js';
import * as HD from './hediye.js';
import * as YT from './yetenek.js';
import * as KP from './kitap.js';
import * as KR from './kart.js';
import * as EV from './ev.js';
import * as TR from './tarih.js';
import * as YB from './yilbasi.js';
import * as US from './ustalik.js';
import * as SF from './sinif.js';
import * as IF from './infaz.js';
import { ICONS } from './icons.js';
import * as FT from './foto.js';
import * as KM from './kamera.js';
import * as UF from './ufalt.js';
import * as KN from './kanat.js';
import * as IS from './isilti.js';
import * as SN from './salon.js';
import { stud } from './kumas.js';
import { resting } from './guc.js';
import { makeNpc, MAKE, FILES } from './mobs.js';
import { ince, inceAk, INCE } from './canli.js';
import { EN, SIRA } from './yaratik.js';
import * as HU from './huy.js';
import * as QL from './quill.js';
import { merge } from './geo.js';
import * as EI from './esyaisci.js';
import { GEO as ZGEO } from './malzeme.js';
import * as HZR from './hazir.js';
import * as DL from './dolap.js';
import * as LN from './lanet.js';
import * as BS from './boss.js';
import * as AV from './bossavi.js';
import * as KL from './kelle.js';
import * as ZN from './zanaat.js';
import * as DG from './denge.js';
import * as OC from './ocak.js';
import * as IT from './itibar.js';
import * as MD from './maden.js';
import * as AR from './arastir.js';
import { buildWorld, stream, collide, blocked, solid, sdf, uni, H, G as WG, glowSprite, route, yolBoyu, zoneAt, roadDist, riverDist, terrain, surface, onBridge } from './world.js';
import { Fx, suste, fr } from './fx.js';
import { I, initInput, turn } from './input.js';
import * as A from './audio.js';
import { gait, heroGait, cadence, pace, runK } from './anim.js';
import * as UI from './ui.js';
import * as QS from './quest.js';
import * as KOY from './village.js';
import * as SD from './sandik.js';
import * as BN from './binek.js';
import { atYukle } from './zephyr.js';
import { YM, DOSYA, tazeleBeden } from './beden.js';
import { oyuncu } from './hareket.js';
import { TIP, tip, kiris, germe } from './silah.js';
import { tavir, tut, jest, SILK, silkinir } from './tavir.js';
import * as HM from './hamle.js';
import * as EL from './element.js';
import * as OT from './ortak.js';
import * as DY from './duyuru.js';
import * as MV from './mevsim.js';
import * as KD from './isinla.js';
import * as SR from './serit.js';
import * as YZ from './yazi.js';
import * as TU from './tus.js';
import * as HR from './harita.js';
import * as SE from './sefer.js';
import { kampYok } from './gok.js';
import { kiyiAdim } from './kiyi.js';
import { bossSay, craft, itemLvl, itemName, itemStat, mint, ONLY, onlyChance, rarOf, roll, score, scrapV, setCount } from './esya.js';

const KEY = 'eternal-quest-kayit', VER = 3;
const { sin, cos, atan2, hypot, min, max, random, PI, exp, abs } = Math;
const angD = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
const rnd = (a, b) => a + random() * (b - a), pick = (a) => a[random() * a.length | 0];
const BOSSQ = D.QUESTS.findIndex((q) => q.id === 'boss');

// mobs: haritadaki bütün yaratıklar. enemies: yakında olup modeli ve yapay zekâsı çalışanlar
export const G = { mode: 'title', time: 0, mobs: [], enemies: [], hazards: [], shots: [], loot: [], npcs: [], pools: [], ev: null, run: null, slow: 0, slowK: 1, shake: 0, zone: null };
// Savaşçının seçilebilir görünümleri. Görünüm gücü değiştirmez.
// Her görünüm bir sınıfa yakışır: [ad, yazı, sınıf]. Yaratırken önce sınıfınkiler gösterilir, isteyen hepsinden seçer
export const LOOKS = {
  savasci: ['Kuşatma Gazisi', 'Ironhart adını eski bir kuşatmada kazandı. Çelik omuzluğunu hiç çıkarmaz.', 'savasci'], genc: ['Sınır Genci', 'Rowan köyün sınırında büyüdü. Hafif kuşanır, tilki gibi az iz bırakır.', 'savasci'],
  bozkir: ['Bozkır Kızı', 'Gale rüzgârla yarışarak büyüdü. Saçını her yolculuktan önce annesinin bağıyla toplar.', 'savasci'], kale: ['Kale Muhafızı', 'Winter on iki kış aynı kapıyı tuttu. Zincir yakasını yazın bile çıkarmaz.', 'savasci'], usta: ['Yaşlı Usta', 'Greymane üç kuşağa dövüşmeyi öğretti. Son dersini kendisi verecek.', 'savasci'],
  izci: ['Orman İzcisi', 'Sylvan yaprağın sesinden kimin geçtiğini bilir. Yeşil atkısını orman halkı ördü.', 'okcu'], bozkirok: ['Bozkır Okçusu', 'Skylark at sırtında ok atmayı yürümeden önce öğrendi. Deri omuzluğu babasından.', 'okcu'], keskin: ['Sınır Keskincisi', 'Deadeye sınırda tek başına üç kış nöbet tuttu. Attığı ok hiç boşa gitmedi.', 'okcu'],
  kristal: ['Kristal Bilgesi', 'Whisper kristallerin fısıltısını küçükken duydu. Göğsündeki taş, o sustuğunda soğur.', 'buyucu'], run: ['Rün Ustası', 'Runeward cübbesindeki rünleri tek tek kendi işledi. Anlamlarını yalnız o bilir.', 'buyucu'], kor: ['Kor Büyücüsü', 'Ember ateşi yutmuş, ateş de onu yakmamış. Kollarındaki izler hâlâ sıcak.', 'buyucu'],
};
const fresh = () => ({ look: '', ad: '', renk: 0, sinif: 'savasci',
  v: VER, lvl: 1, xp: 0, pts: 0, tree: { off: 0, def: 0, mas: 0 }, gold: 0, iron: 0, hp: 9999, potions: 5, uid: 3,
  inv: [{ u: 1, id: 'eski_kilic', up: 0 }, { u: 2, id: 'tahta_kalkan', up: 0 }], eq: { weapon: 1, shield: 2 },
  q: 0, qid: 'wake', mq: { n: 0, g: [] }, sd: {}, sdn: [], trk: null, stat: {}, syf: [], sozb: {}, hz: [], fish: null, yem: null, hiz: 0, hizn: 2, hed: null, yr: null, efg: null, kn: null, kna: [], ach: [], title: '', dust: 0, rune: 0, sc: { n: 0, L: [], t: 0 }, at: null, rift: 0, par: 0, ust: {}, tod: 0.16, mev: { k: 0, d: 0 }, seen: {}, dark: false, chests: [], shr: [0], kc: {}, hc: {}, tut: 0, cp: 0, pos: [-1, 9.6], kills: 0, deaths: 0, time: 0, yer: 0, dis: {}, shards: 0, mlz: {}, ruh: {}, ars: {}, dmn: { x: 0, t: 0, z: 0 }, htr: {}, sec: {}, yrs: {}, krt: { s: {}, d: [] }, ev: { s: 0, d: 0, w: [] }, yb: { y: 0, n: 0, k: 0, d: 0, p: 0 },
  met: 0, rk: [], hzD: [], kid: '', dhd: {}, pst: [], gnm: { e: 0, m: 0 }, dlp: { g: {}, t: {} }, bav: {}, bvh: null, bvt: {}, kel: {}, krr: {}, ktp: {}, itb: {}, itr: {}, hft: null, vit: null, eskiAltin: 0, ock: { u: 0, f: [], o: [] }, mdn: { x: 0, t: {} }, din: 0, son: 0, eko: 2,
});
const POT = 5;
export const settings = { sfx: 80, mus: 50, adim: 60, ort: 40, assist: true, size: 100, alpha: 90, gfx: null, gfxOto: null, motor: 0, oto: true, parlak: 100, kenar: true, vib: true, tik: false, fps30: false, pil: true, keskin: true, fps: false, names: true, benAd: true, shake: 30, zoom: 80, kam: false, kamN: false, ayik: 0, gece: true, mevsim: 0, hava: true, tazi: true };
let S = (G.S = fresh());

// ---------- Kayıt ----------
let store; try { store = window.localStorage; } catch { store = null; }
const OLDQ = ['wake', 'boars', 'wolves', 'smith', 'crabs', 'camp', 'chief', 'shroom', 'skel', 'spider', 'golem', 'boss', 'end'];
// Dört savaşçılık yer: ilki eski tek kaydın anahtarını kullanır, böylece önceki sürümlerin kaydı birinci savaşçı olur
export const SLOTS = 4; const keyOf = (i) => KEY + (i ? '-' + (i + 1) : ''); let slot = 0; try { slot = min(SLOTS - 1, max(0, +store?.getItem(KEY + '-yuva') || 0)); } catch {}
// kid: savaşçının değişmeyen kimliği. Buluttaki yedek onunla eşleşir (hesap.js)
export const yeniKid = () => [...crypto.getRandomValues(new Uint8Array(12))].map((v) => (v % 36).toString(36)).join('');
export const slotNow = () => slot, newSave = () => ({ ...fresh(), kid: yeniKid() });
export function useSlot(i) { slot = i; try { store?.setItem(KEY + '-yuva', i); } catch {} }
export function writeSlot(i, s) { try { store.setItem(keyOf(i), JSON.stringify(s)); return true; } catch { return false; } }
export function dropSave(i) { try { store.removeItem(keyOf(i)); } catch {} }
export function loadSave(i = slot) {
  let s = null; try { s = JSON.parse(store?.getItem(keyOf(i)) || 'null'); } catch {}
  if (i === slot) s ??= window.claude?.hot?.data?.save ?? null; if (!s || s.v > VER) return null; const f = fresh();
  const eski = !(s.eko >= 2), bozuk = onar(s = { ...f, ct: undefined, ...s }, f); if (!s.ct) delete s.ct;
  // İlk sürümün kaydı: seviye, eşya ve altın korunur; konum ve görev yeni haritaya taşınır
  if (s.v === 1) { const id = ['wake', 'wolves', 'smith', 'camp', 'chief', 'boss', 'end'][s.q]; Object.assign(s, { v: 2, qn: 0, pos: f.pos, cp: 0, herbs: [], chests: [], shr: [0], potions: POT }); if (s.side === 1) s.side = 0; s.q = OLDQ.indexOf(id || 'son'); if (s.q < 0) s.q = OLDQ.length; }
  // İkinci sürüm: görev sırası değişti, kimliğe göre taşınır. Eski yan görev yeni düzene geçer
  if (s.v === 2) { Object.assign(s, { v: 3, qid: OLDQ[s.q] || 'mist', mq: { n: s.qn || 0, g: [] }, sd: s.side === 1 ? { herbs: { n: s.herbs.length, g: s.herbs, ok: s.herbs.length >= 5 ? 1 : 0 } } : {}, sdn: s.side === 2 ? ['herbs'] : [], stat: { big: (s.kc?.alpha || 0) + (s.kc?.chief || 0) + (s.kc?.boss || 0), stone: s.kc?.stone || 0 } }); s.stat.side = s.sdn.length; for (const k of ['side', 'herbs', 'qn']) delete s[k]; s.xp = min(s.xp, D.xpNeed(s.lvl) - 1); }
  { if (s.qid === 'bitti' && s.stat?.story3 && !s.stat.story5) s.qid = 'g_haber'; /* 13. bölümü bitirenler 14. bölüme geçer */ const i = D.QUESTS.findIndex((q) => q.id === s.qid); if (s.qid === 'bitti' && !s.stat?.story3) s.qid = 'devam'; if (s.qid === 'son' || s.qid === 'devam') { s.qid = s.qid === 'son' ? 'k5_haber' : 's_haber'; s.q = D.QUESTS.findIndex((q) => q.id === s.qid); s.mq = { n: 0, g: [] }; } else s.q = s.qid === 'bitti' ? D.QUESTS.length : max(0, i); }
  s = { ...f, ...s, tree: { ...f.tree, ...s.tree }, inv: (Array.isArray(s.inv) ? s.inv : f.inv).filter((i) => D.ITEMS[i?.id]) }; for (const k in s.eq) if (!s.inv.some((i) => i.u === s.eq[k])) delete s.eq[k]; 
  // 2.0 dengesi: seviye ve eşya aynen kalır; seviye içindeki pay yeni ihtiyaca oranlanır
  // 2.0 altını yeniden değerledi: eski on altın yeni bir altındır, bütün fiyatlar ve kazançlar da ona göredir
  if (eski) { s.eko = 2; if (s.gold > 0) { s.eskiAltin = s.gold; s.gold = Math.max(20, Math.round(s.gold / 10)); } if (s.lvl < D.CAP) s.xp = Math.round(min(0.99, s.xp / DG.olcu(s.lvl)) * D.xpNeed(s.lvl)); }
  if (!s.kid) { s.kid = yeniKid(); writeSlot(i, s); }
  if (bozuk.length) Object.defineProperty(s, 'bozuk', { value: bozuk, configurable: true }); return s;
}
export function save() {
  if (G.mode === 'title' || G.tur) return; S.kid ||= yeniKid(); S.pos = P.state === 'dead' || G.run ? D.SHRINES[S.cp].slice(0, 2) : [P.x, P.z]; S.hp = Math.round(P.hp); S.son = Date.now();
  try { store?.setItem(keyOf(slot), JSON.stringify(S)); } catch {}
}
// Harita değişirken her ülkenin kendine ait kaydı (yer, sunaklar, sandıklar, hazineler) kenara konur, ötekininki geri gelir
const KENDI = ['shr', 'cp', 'chests', 'sc', 'hz'];
export function yerDegis(y, pos) {
  const f = fresh(), eski = Object.fromEntries(KENDI.map((k) => [k, S[k]])), o = S.dis?.[y] || {}; (S.dis ??= {})[KIT] = eski; for (const k of KENDI) S[k] = o[k] ?? f[k]; delete S.dis[y];
  S.yer = y; S.pos = pos; S.trk = null; S.tod = GN.now.t; G.tur = 1; return writeSlot(slot, S); // G.tur: bu sayfa artık kayıt yazmaz
}
// Dışarıdan gelen kayıt: yalnızca beklenen alanlar, sayılar ve düz metin kabul edilir. Derinlik sınırı vitrindeki eşyanın efsun satırlarını (9) da taşır
export function validSave(s) {
  const f = { ...fresh(), ct: null }, clean = (v, d = 0) => d < 14 && (typeof v === 'string' ? v.length < 200 && !/[<>&"`]/.test(v) : typeof v === 'number' ? Number.isFinite(v) : v === null || typeof v === 'boolean' || (typeof v === 'object' && Object.entries(v).every(([k, x]) => clean(k, d) && clean(x, d + 1))));
  if (!s || typeof s !== 'object' || s.v !== VER || !clean(s) || !(s.lvl >= 1 && s.lvl <= D.CAP) || !Array.isArray(s.inv)) return false;
  for (const k in s) { if (!(k in f)) { delete s[k]; continue; } if (f[k] !== null && (typeof f[k] !== typeof s[k] || Array.isArray(f[k]) !== Array.isArray(s[k]) || s[k] === null)) return false; } return true;
}
// Koddan gelen savaşçı boş yere konur; yer yoksa seçili savaşçının yerine geçer (önce sorulur)
export const freeSlot = () => { for (let i = 0; i < SLOTS; i++) if (!loadSave(i)) return i; return -1; };
export function putSave(s) { const i = freeSlot(), n = i < 0 ? slot : i; if (!writeSlot(n, s)) return false; G.mode = 'title'; useSlot(n); return true; }
export function saveSettings() { try { store?.setItem(KEY + '-ayar', JSON.stringify(settings)); } catch {} applySettings(); }
try { Object.assign(settings, JSON.parse(store?.getItem(KEY + '-ayar') || '{}')); } catch {} GQ.fix();

// ---------- Nitelikler ----------
export const itemOf = (u) => S.inv.find((i) => i.u === u);
export function stats(eq = S.eq) {
  const l = S.lvl - 1, s = { hp: 120 + l * 17 + l * l * 0.45, atk: 12 + l * 2.4 + l * l * 0.03, def: 4 + l * 1.3, crit: 8, en: 6, spd: 0, ls: 0, cdr: 0, gf: 0, cd: 0, el: 0, xp: 0, rg: 0, dr: 0 };
  for (const k in eq) { const it = itemOf(eq[k]); if (it) for (const n in s) s[n] += itemStat(it, n); }
  const sp = { ap: 0, hv: 0, dp: 0 }, sc = setCount(eq); for (const k in sc) for (const n in D.SETS[k].b) if (sc[k] >= n) for (const x in D.SETS[k].b[n]) (x in sp ? sp : s)[x] += D.SETS[k].b[n][x];
  const ym = S.yem?.t > 0 && AS.MEAL[S.yem.k]?.[2]; for (const x in ym || {}) (x in sp ? sp : s)[x] += ym[x];
  ZN.nitelik(eq, s, sp); AR.nitelik(s, sp); KR.nitelik(s, sp); EV.nitelik(s); TR.nitelik(eq, s, sp); SF.nitelik(s); US.nitelik(s, sp); const pm = 1 + min(50, S.par) * 0.01; s.atk *= 1 + DG.yumusak(sp.ap, DG.VUR.enAp) / 100; s.hp *= 1 + (sp.hv + IT.canPay()) / 100; s.def *= 1 + sp.dp / 100; s.en *= 1 + S.tree.mas * 0.1; s.atk = Math.round(s.atk * pm); s.def = Math.round(s.def); s.hp = Math.round(s.hp * pm); s.crit = max(0, min(DG.VUR.enKrit, s.crit)); s.el = min(DG.VUR.enEl, s.el); s.ls = max(0, min(8, s.ls)); s.cdr = max(0, min(30, s.cdr)); s.dr = max(-20, min(25, s.dr)); s.cd = min(DG.VUR.enCd, s.cd); s.en = max(2, s.en); s.spd = max(-15, min(40, s.spd)); for (const k in sc) if (sc[k] >= 5) s.aura = D.SETS[k].c; return s;
}
// Tek sayıyla güç: HUD ve karakter ekranı
export const power = () => { const a = stats(); return Math.round(a.atk * 4 + a.def * 4 + a.hp * 0.6 + a.crit * 6 + a.en * 8 + a.spd * 2 + a.ls * 20 + a.cdr * 5 + a.gf + a.cd * 2.5 + a.el * 2 + a.xp + a.rg * 8 + a.dr * 14); };
let ST = stats();
// Görünüşe eklenenler: yükseltme basamağı (+4, +7, +10; göğüs, çizme, eldiven, baş) ve tamamlanan takımın adı
const basamak = (n) => (n >= 10 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0);
export const kusamEk = (o, eq = S.eq) => { const k = ['chest', 'boots', 'glove', 'head'].map((y) => basamak(itemOf(eq[y])?.up || 0)).join(''); if (k !== '0000') o.kd = k; const c = setCount(eq); for (const t in c) if (c[t] >= 5) o.tam = D.SETS[t].c; return o; };
const worn = () => { const o = {}; for (const k in S.eq) { const it = itemOf(S.eq[k]); if (it && k !== 'ring') o[k] = it.id; } const c = TR.centik(itemOf(S.eq.weapon)); if (c) o.cent = c; if (YB.pelerin()) o.pel = YB.pelerin(); return kusamEk(DL.giydir(o)); };
// İlk kez kuşanılan silah ya da kalkan ayrı çekirdekte yontulurken eskisi elde kalır; oyun donmaz. true: hemen giyildi
export function giydir(r, eq, bit) { r.ist = eq; if (G.mode !== 'play' || G.manual || !r.worn || !EI.isit(eq, () => { if (r.ist === eq) { try { r.dress(eq); } catch (e) { console.warn('kuşam', e); } bit?.(); } })) { r.dress(eq); return true; } return false; }
let yuzT = 0; export function restat() {
  const r = P.max ? P.hp / P.max : 1; ST = G.ST = stats(); HZR.tazele(); P.max = ST.hp; P.hp = min(P.max, Math.round(r * P.max));
  const w = itemOf(S.eq.weapon); P.wr = w ? rarOf(w) : 0; P.wid = w?.id; P.gid = DL.silahim(P.wid); P.wup = w?.up || 0; P.W = tip(P.wid); P.el = EL.silahEl(w); { if (P.fish) BL.stop(); const wn = worn(), k = JSON.stringify(wn); const yuz = () => { clearTimeout(yuzT); if (G.mode === 'play') yuzT = setTimeout(() => UI.face(), 40); else UI.face(); }, hemen = !P.rig || giydir(P.rig, wn, yuz); if (wn.tam && P.tamC !== wn.tam && G.mode === 'play' && P.tamC !== undefined && fx) fx.sus(() => { fx.topla(P.x, P.z, 3.4, wn.tam, 0.5); fx.ring(P.x, P.z, 3, wn.tam, 0.7); fx.flash(P.x, 1.1, P.z, wn.tam, 3.2); }); P.tamC = wn.tam || null; if (P.rig && k !== G.face) { G.face = k; if (hemen) yuz(); } } // yüz resmi dokunuşu bekletmez, sonraki karede çizilir
}
// Kılıç izinin rengi silaha göre değişir
// Kendi rengi olmayan silahın izi nadirliğinin rengindedir
const IZR = ['#ffd27a', '#8fe06a', '#4f9dff', '#a565ff', '#ffa52e'], izRengi = (id) => TRAIL[id] || IZR[D.ITEMS[id]?.r ?? 0];
const TRAIL = { keh_kilic: '#ffb84a', mor_kilic: '#b878ff', tur_kilic: '#6ff0ea', sus_kilic: '#e8eeff', yed_kilic: '#ffe89a', z_dis_balta: '#ffe0a8', z_cekirdek_topuz: '#ffb050', z_cadi_mizrak: '#b8f06a', z_gece_hancer: '#b070ff', kurt_disi: '#ff6a6a', hukumdar_kilici: '#c65aff', cehennem_kilici: '#ff5a1a', kristal_kilic: '#6dffae', kor_kilici: '#ff7a2a', buz_kilici: '#8fdcff', sef_kilici: '#c08aff', kemik_kilic: '#a8f0ff', goblin_satiri: '#e6ffb0', saz_kilic: '#ff7a5a', tuz_kilic: '#cfefff', cam_kilic: '#c8fff4', sek_kilic: '#ffd08a', adl_kilic: '#dff0ff', isi_kilic: '#ffe08a', avci_kilici: '#d6ffe0' };

// ---------- Sahne ----------
// RD dünyayı, ren simge ve portreleri çizer. Klasik motorda ikisi aynıdır
let ren, RD, scene, cam, sun, hemi, fx, W, ov, ox, vw = 1, vh = 1, dpr = 1, odpr = 1, frameN = 0, camD = 17, iconCam, iconScene, rt, gearMat;
const fireL = new T.PointLight('#ff8a35', 0, 11, 1.6), hitL = new T.PointLight('#ffffff', 0, 12, 1.6), V = { d: 17, w: 0.8, far: 14, near: 8 };
const camP = new T.Vector3(), tmp = new T.Vector3(), tmp2 = new T.Vector3(), sky = new T.Color(), skyT = new T.Color(), pool = {};
const P = (G.P = { x: 0, z: 0, y: 0, dir: PI, r: 0.42, hp: 1, max: 0, en: 100, ult: 0, state: 'idle', t: 0, combo: 0, comboT: 0, cd: { dodge: 0, bash: 0, spin: 0, potion: 0 }, inv: 0, walk: 0, buf: null, bufT: 0, vx: 0, vz: 0, hit: 0, W: TIP.kilic, el: null });

// Yeni grafik motoru (WebGPU) ayarlardan açılır. Telefon desteklemiyorsa ya da bir sorun çıkarsa oyun klasik motorla sürer
export const gpuVar = () => !!navigator.gpu;
let gpuEt = ''; async function yeniMotor(cv) {
  if (settings.motor !== 2) return null; const AC = (window.__ac ??= {}), don = (m, neden, yeniden) => { if (AC.gpuHata?.(AC.bitti ? 'oyun' : AC.yer, neden, m)) settings.motor = 0; if (yeniden) try { store?.setItem('eq-gpu-mola', 1); } catch {} };
  if (AC.mola) return null;
  if (AC.az) { don('Oyun geçen sefer tam açılamadı.', 'önceki açılış yarım kaldı'); return null; }
  AC.gpuAcik = 1; AC.iz?.('ekran kartı');
  try {
    const M = await import('./wgpu.js'), a = await Promise.race([M.ac(), new Promise((r) => setTimeout(r, 5000))]); if (!a) { don('Bu cihaz WebGPU desteklemiyor.', 'kart yok'); return null; } (window.__ac ??= {}).gpu = 1;
    let gorT = -1e9; document.addEventListener('visibilitychange', () => { if (!document.hidden) gorT = performance.now(); });
    const gl = M.kur(cv, a, (m, kayip) => {
      console.warn('WebGPU', m); G.lost = true; try { save(); } catch {}
      // Oyun arka plandayken telefon ekran kartını geri alabilir. Bu bir hata sayılmaz: öne gelince aynı motorla yeniden açılır. Art arda olursa klasiğe dönülür
      const arka = kayip && (document.hidden || performance.now() - gorT < 4000) && Date.now() - (+store?.getItem('eq-kayip') || 0) > 12e4; if (arka) { try { store.setItem('eq-kayip', Date.now()); } catch {} } else don('WebGPU bir hata verdi.', m, true);
      if (document.hidden) document.addEventListener('visibilitychange', () => location.reload(), { once: true }); else location.reload();
    }); gpuEt = SURUM + '|' + gl.etiket; ekOku('hat').then((q) => { if (q?.e === gpuEt) gl.onceden(q.L); }); return gl;
  } catch (e) { console.warn('WebGPU', e); don('WebGPU açılamadı.', e?.message || e, true); location.reload(); return new Promise(() => {}); }
}
// Yeni motordan geri dönüldüyse nedeni oyuna girince bir kez söylenir
export function motorNotu() { try { const m = store?.getItem('eq-motor'); if (m) { store.removeItem('eq-motor'); setTimeout(() => UI.toast(m), 1800); } } catch {} }
// Dünya ve modeller adım adım kurulur ki açılış ekranı donmasın. tick(oran) her adımda çağrılır
export async function init(tick = async () => {}) {
  const cv = document.getElementById('gl'), kr = (o) => { const r = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', ...o }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = 1; return r; };
  const gpu = await yeniMotor(cv); RD = kr(gpu ? { canvas: cv, context: gpu } : { canvas: cv }); ren = gpu ? kr({ canvas: document.createElement('canvas') }) : RD; if (gpu) { ren.setSize(1, 1, false); G.gpu = gpu; } tani(ren.getContext()); if (CIHAZ.guc < 2) hafifGolge();
  scene = new T.Scene(); scene.background = sky; scene.fog = new T.Fog('#86b8a8', 30, 60); cam = new T.PerspectiveCamera(40, 1, 1, 100); cam.layers.enable(CZ.DURAN); CZ.kur(RD);
  hemi = new T.HemisphereLight('#d6e8ff', '#7a7658', 1.75); scene.add(hemi); sun = new T.DirectionalLight('#ffdfa8', 2.9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 70 }); scene.add(sun, sun.target);
  // İki gezici ışık: en yakın ateş ve çarpışma parlaması. Sayıları sabit kaldığı için gölgelendirici yeniden derlenmez
  for (const l of [fireL, hitL]) { l.position.set(0, 3, 0); scene.add(l); }
  AK.ren = { extensions: { has: (n) => ren.extensions.has(n) && RD.extensions.has(n) } }; // Ses, harita, yazı tipi ve yüz resimleri dünya kurulurken arkada iner; hepsi hazır olmadan mühür açılmaz
  const yan = { ses: 0 }, onu = Promise.all([A.onyukle((q) => { yan.ses = q; }), HR.onyukle(), ...[...document.fonts].map((f) => f.load().catch(() => {})), ...Object.keys(LOOKS).map((k) => { const i = YUZ[k] = new Image(); i.src = `insan/yuz/${k}.webp`; return i.decode().catch(() => {}); })]);
  const looks = new Set(['savasci', 'genc']); for (let i = 0; i < SLOTS; i++) { const k = loadSave(i)?.look; if (LOOKS[k]) looks.add(k); } const models = Promise.all([loadAll([...looks, ...FILES.filter((k) => !LOOKS[k])], (q) => (models.n = q)), atYukle()]), dokular = loadTex(); dokular.catch(() => {}); models.then(() => (models.done = true), () => (models.done = true)); await tick(0.05); W = buildWorld(scene, EV.build); SM.bagla({ uH: { value: W.maps.hTex }, uD: uni.detail, uT: uni.t, uN: uni.nt, sis: () => sisli(), su: () => W.water.visible || uni.wet.value > 0.15 || !!KIT }); GN.init(scene, W); IZ.kur(scene); YA.kur(scene, W); G.gok = GN.now; await tick(0.35); fx = G.fx = new Fx(scene, W.maps, H); fx.flames(W.fires); EL.init(fx); SF.init(scene); SR.init(scene); G.scene = scene; fx.patlama = SR.patlama; fx.lit = (x, y, z, c, s) => { if (s < 2) return; hitL.position.set(x, y, z); hitL.color.set(c); hitL.intensity = min(17, 2 * s * s); }; gearMat = charMat();
  ov = document.getElementById('ov'); ox = ov.getContext('2d'); while (!models.done) await tick(0.35 + 0.1 * (models.n || 0)); await models; await dokular; barkIn(); for (const k of looks) raise(k); setLook('savasci');
  P.halo = glowSprite('#9fd8ff', 1.2); P.halo.material.opacity = 0; scene.add(P.halo);
  SE.init(scene); HU.init(scene); HU.agHazir(); QL.init(scene); for (const [k, n, x, z, d] of D.NPCS) { if (k === 'quill') continue; const r = initRig(makeNpc(k)); r.root.position.set(x, H(x, z), z); r.root.rotation.y = d; scene.add(r.root); G.npcs.push({ k, n, x, z, d, r }); }
  INCE.ac = () => GQ.at('doku') > 1; KOY.init(scene); G.kam = cam; EV.init(scene); YB.init(scene);
  await tick(0.45);
  SD.init(scene); BN.init(scene); GT.init(scene); HZ.init(scene); MD.init(scene); YO.init(scene); G.yl = YO.yl; BL.init(scene); YD.init(scene); SY.init(scene); BK.init(scene); GZ.init(scene); DV.init(); HY.init(scene); KN.init(); IS.init(); G.bk = BK.bk; G.cook = W.cook; G.gt = GT.gt; G.hurt = hurt; G.vib = vib;
  G.dummy = { k: 'dummy', lvl: 1, c: { name: 'Talim Kuklası', r: 0.4, h: 2.1, still: true, mat: 'wood', blood: '#d9b468' }, hp: 1e9, max: 1e9, x: 3.4, z: 9.4, hx: 3.4, hz: 9.4, dir: -0.6, st: 'idle', t: 0, flash: 0, kx: 0, kz: 0 }; solid(3.4, 9.4, 0.3);
  // Yaratık modelleri: ilk karşılaşmada takılma olmasın diye hepsi baştan yontulur
  const K = Object.keys(MAKE); let t0 = performance.now(); for (let i = 0; i < K.length; i++) { for (let n = POOL[K[i]] || (D.SOY[K[i]] ? 0 : 1); n--;) rigOf(K[i], true); if (performance.now() - t0 > 60) { await tick(0.45 + 0.5 * i / K.length); t0 = performance.now(); } }
  QS.init(scene); ren.shadowMap.autoUpdate = RD.shadowMap.autoUpdate = false; RD.info.autoReset = false; const gl = ren.domElement;
  gl.addEventListener('webglcontextlost', (e) => { e.preventDefault(); save(); G.lost = !gpu; }); gl.addEventListener('webglcontextrestored', async () => { if (!gpu) { let ok = false; try { ok = await Promise.race([Promise.all([tazele(), tazeleBeden(), tazeleDoku(), BE.geriYukle()]).then(() => true), new Promise((r) => setTimeout(r, 15000))]); } catch (e) { console.warn('kaplamalar', e); } if (!ok) return NB.yeniden('kaplamalar geri yüklenemedi'); CZ.kayboldu(); sun.shadow.map = null; G.lost = gl.getContext('webgl2').isContextLost(); if (!G.lost && G.mode === 'play') NB.basla(); } for (const k in icons) delete icons[k]; G.face = null; resize(); });
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 350)); SN.init({ G, scene, H, keys, el: cv }); SN.on(true); resize(); AKIS.kur(applySettings); applySettings(); initInput(press); initZoom(); KM.init(G, settings, P, cv); route(0, 0, 0, 6); FT.init(G, cv, { H, P, scene, resize, time: () => GN.now.t, setTime: (t) => { GN.now.t = t; }, shot: () => { const q = max(dpr, min(2, max(1.5, devicePixelRatio || 1))); RD.setPixelRatio(q); RD.setSize(vw, vh, false); CZ.boyut(cv.width, cv.height, 1); CZ.ciz(scene, cam); return cv; } }); await tick(0.95);
  const iz = (y) => window.__ac?.iz?.(y); iz('kaplamalar'); { let n = 0; const AC = window.__ac; for (const k in YM) RD.initTexture(YM[k].ekt); for (const k in MODEL) { RD.initTexture(MODEL[k].tex); if (G.gpu && ++n % 4 === 0) await G.gpu.hazir(); }
    // Klasik motorda tek seferde, WebGPU'da kartı bekleyerek
    if (!G.gpu) for (const q of prewarm()) await tick(0.95 + 0.04 * q); else { const yaz = (t) => { document.getElementById('load').textContent = t; }; yaz('WebGPU hazırlanıyor'); let w = -1; for (const q of prewarm()) { await G.gpu.hazir((k, h) => { if (h !== w) { w = h; AC.son = Date.now(); AC.iz?.('ilk çizim, hat ' + h); yaz(`WebGPU hazırlanıyor, ${h}`); } }); if (G.lost) return new Promise(() => {}); await tick(0.95 + 0.04 * q); } } } iz('ilk çizim bitti'); if (G.gpu) ekYaz('hat', { e: gpuEt, L: G.gpu.tarifler() }); portreIsit(); hafiflet(); await YZ.hazirla(odpr); { let s = 0; const bek = Promise.race([onu, new Promise((r) => setTimeout(r, 30000))]).then(() => { s = 1; }, () => { s = 1; }); while (!s) { await tick(0.95 + 0.05 * yan.ses); await Promise.race([bek, new Promise((r) => setTimeout(r, 90))]); } } await tick(1);
}
// Eşya simgeleri ana menüde boş anlarda parti parti çizilir, açılışı bekletmez. Oyuna girerken kalan varsa karartmanın altında en çok bir buçuk saniye
// çizilir, gerisi oyun sürerken dövüş dışında dörder dörder tamamlanır
let simL = null; const simge = () => { simL ??= [...Object.keys(D.ITEMS), ...Object.keys(D.MATS)].filter((k) => !icons[k]); if (simL.length && !G.lost) try { const L = simL.splice(0, G.mode === 'title' ? ATL * ATL : ATL).filter((k) => !icons[k]); if (L.length) drawIcons(L); } catch (e) { console.warn('simge', e); } if (!simL.length && !simS) { simS = 1; ekYaz('simge', { e: SIMGE, L: { ...icons } }); } return simL.length; };
// Çizilen simgeler cihazda saklanır: sonraki açılışlarda hiçbiri yeniden çizilmez, oyun içinde bu yüzden takılma olmaz
// SIMGE yalnız eşyaların görünüşü değişince artırılır; başka güncellemede simgeler yeniden çizilip telefonu yormaz
// İlk oynanışta simgeler hazır dosyadan gelir (araclar/simgeler.mjs üretir); telefon yalnız dosyada olmayanı kendisi çizer
const SIMGE = '2.9.1'; let simS = 0; const simDol = (L) => { for (const k in L) icons[k] ??= L[k]; return [...Object.keys(D.ITEMS), ...Object.keys(D.MATS)].every((k) => icons[k]); };
const simOku = ekOku('simge').then(async (q) => { if (q?.e === SIMGE && simDol(q.L)) { simS = 1; return; } const c = new AbortController(), t = setTimeout(() => c.abort(), 15000); try { const r = await fetch(`doku/simge.json?v=${SIMGE}`, { signal: c.signal }); if (r.ok && simDol(await r.json())) { simS = 1; ekYaz('simge', { e: SIMGE, L: { ...icons } }); } } catch { /* dosya inmezse simgeler eskisi gibi çizilir */ } clearTimeout(t); });
export function simgeler() { clearTimeout(simT); const go = () => { if (G.lost || G.hidden || G.foe || (G.mode === 'play' && !G.paused && P.state !== 'idle') || simge()) simT = setTimeout(go, G.mode === 'title' ? 140 : 500); }; simT = setTimeout(() => simOku.then(go), 700); }
export async function simgeBitir(ms = 1500) { clearTimeout(simT); const son = performance.now() + ms; await Promise.race([simOku, new Promise((r) => setTimeout(r, ms))]); while (!G.lost && performance.now() < son && simge()) await new Promise((r) => setTimeout(r)); }
let simT = 0;
// ---------- Karakterler ----------
// Açılışta yalnız kayıtlı savaşçıların modeli iner; öteki savaşçılar seçilince iner, dosyaları oyun açıldıktan sonra arkada hazırlanır (arkada)
const heroes = {}, boyu = {}, YUZ = {}, SES = { bozkir: 1.26, kale: 1.17, usta: 0.93, kristal: 1.3, run: 0.88, kor: 0.9, izci: 1.06, bozkirok: 1.24, keskin: 0.95 };
function raise(k) { const r = (heroes[k] = initRig(makeHero(k))), h = MODEL[k].h; r.dress({ weapon: 'eski_kilic', shield: 'tahta_kalkan' }); if (k !== 'savasci') boyu[k] = h.hip + h.J.head[1] + h.headbox[1][1] + 0.24; return r; }
export const lookReady = (k) => !!heroes[LOOKS[k] ? k : 'savasci'];
export const needLook = async (k) => { if (!LOOKS[k]) k = 'savasci'; if (heroes[k]) return; await loadModel(k); if (!heroes[k]) raise(k); };
// Savaşçıların dosyaları oyun sürerken tek tek iner ve tarayıcının önbelleğinde bekler; belleğe açılmazlar
export async function arkada() { await A.yakinSes(); await EC.indir(); await A.arkada(); for (const k of Object.keys(LOOKS)) if (!MODEL[k]) { try { await (await fetch(`insan/${DOSYA[k]}.k`)).blob(); } catch { return; } await new Promise((r) => setTimeout(r, 400)); } }
export function setLook(k) {
  if (!heroes[LOOKS[k] ? k : 'savasci']) needLook(k).then(() => { if ((S.look || 'savasci') === k) { setLook(k); if (G.mode === 'title') preview(S); } }, () => {});
  const r = heroes[k] || P.rig || heroes.savasci; if (heroes[k]) A.setVoice(SES[k] || 1); A.setSinif(S.sinif); SN.dye(r, S.renk); if (P.rig === r) return; if (P.rig) scene.remove(P.rig.root); P.rig = r; r.root.scale.setScalar(1); scene.add(r.root); G.face = null; if (G.mode === 'play') restat();
}
export const setHero = (k) => { S.look = k; const q = setLook(k); save(); return q; }, setDye = (i) => { S.renk = i; SN.dye(P.rig, i); G.face = null; if (G.mode === 'play') { restat(); save(); } };
// Ana menü: kayıttaki savaşçı kendi eşyalarıyla mührün ortasında belirir
export function preview(s, hail) { S = G.S = s ?? fresh(); setLook(S.look || 'savasci'); P.rig.dress(worn()); P.wid = P.gid = worn().weapon; P.W = tip(P.wid); sheathe(P.rig, !!P.W.sirt); SN.shards(S.shards || 0); if (hail) SN.greet(); }
// Aynı anda görülebilecek sürü kadar model hazır bekler
const POOL = { boar: 9, wolf: 10, frostw: 8, crab: 8, scout: 8, guard: 8, shaman: 4, shroom: 9, skel: 9, skelm: 5, spider: 12, golem: 6, iceg: 6, imp: 10, stone: 2, goktas: 1, rift: 3, bandit: 7, archer: 5, leech: 7, toad: 6, drowned: 7, witch: 4, root: 4, wisp: 7, bat: 8, shadow: 7, sazpusu: 8, fenerci: 5, cancrab: 8, karga: 9, tuzheykel: 8, korsan: 6, cantas: 1, leviathan: 1, camyuru: 1, camyuva: 1, camkarinca: 11, aynapence: 5, zincirmaymun: 4, yildirimkeci: 4, boszirh: 4, zirhkol: 3, zirhbas: 3, bulutvatoz: 0, karkurt: 4, yagmurcu: 3, firtina: 3 };
export function rigOf(k, store) { if (!MAKE[k]) k = KIT ? 'korsan' : 'wolf'; const L = (pool[k] ??= []); if (!store && L.length) return L.pop(); const r = initRig(MAKE[k]()); r.boy = r.root.scale.x; r.root.visible = true; if (store) L.push(r); return r; } // boy: türün kendi ölçeği
// Isınma çiziminde amaç derletmek ve veriyi karta göndermektir. Her ağdan tek üçgen çizmek ikisine de yeter; bütün dünyanın köşeleri boş yere hesaplanmaz
function kisalt(gl) {
  const { drawElements: a, drawElementsInstanced: b, drawArrays: c, drawArraysInstanced: d } = gl; gl.drawElements = (m, n, t, o) => a.call(gl, m, min(n, 3), t, o); gl.drawElementsInstanced = (m, n, t, o, k) => b.call(gl, m, min(n, 3), t, o, min(k, 1)); gl.drawArrays = (m, f, n) => c.call(gl, m, f, min(n, 3)); gl.drawArraysInstanced = (m, f, n, k) => d.call(gl, m, f, min(n, 3), min(k, 1));
  return () => { for (const k of ['drawElements', 'drawElementsInstanced', 'drawArrays', 'drawArraysInstanced']) delete gl[k]; };
}
// Bütün gölgelendiriciler birlikte derlemeye verilir, tarayıcı onları arkada koşut derler. Tek tek beklenmez, ekran donmaz
function* derle() {
  const x = RD.extensions.get('KHR_parallel_shader_compile'), gl = RD.getContext(); if (!x) return; CZ.hedef(); const L = new Set(); for (const m of RD.compile(scene, cam)) { const p = RD.properties.get(m).currentProgram?.program; if (p) L.add(p); } RD.setRenderTarget(null);
  const n = L.size, son = performance.now() + 12000; while (L.size && performance.now() < son) { for (const p of L) if (gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR)) L.delete(p); if (L.size) yield 0.9 * (1 - L.size / n); }
}
// Gölgelendiricileri açılışta derletir. WebGPU'da dünya parça parça çizilir ve her parçadan sonra kart beklenir (yield)
function* prewarm() {
  sky.set('#86b8a8'); const r = ['wolf', KIT ? 'golem' : 'boss', 'stone'].map((k) => pool[k][0].root); for (const o of r) { o.position.set(0, 0, 6); scene.add(o); } const m = lootMesh({ id: 'kristal_kilic' }), h = fx.warn({ kind: 'circle', x: 0, z: 6, r: 1, dur: 0.001 }); fx.flash(0, 1, 6, '#ffffff'); if (G.gpu) fx.slash(0, 6, 0, 1, 3, 1, '#ffffff'); for (const s of fx.st) s.visible = true;
  // Bütün dünya parçaları ve yaratıklar bir kez çizilir: yolda yükleme ve derleme takılması kalmaz
  const all = [], cull = []; for (const k in pool) for (const q of pool[k]) if (!q.root.parent) { q.root.position.set(0, 0, 4); scene.add(q.root); all.push(q.root); }
  { const g = SD.warm(); g.position.set(0, 0, 4); scene.add(g); all.push(g); }
  stream(W, 0, 4, V, true); for (const k in W.inst) W.inst[k].count ||= 1; scene.traverse((o) => { if (o.isMesh || o.isSprite || o.isPoints || o.isLine || !o.visible) { cull.push([o, o.frustumCulled, o.visible]); o.frustumCulled = false; o.visible = true; } }); const lm = lootMesh(); cam.updateMatrixWorld(); let tam = () => {}; if (!G.gpu) { yield* derle(); tam = kisalt(RD.getContext()); } const kare = () => { RD.shadowMap.needsUpdate = true; CZ.yenile(); CZ.ciz(scene, cam); };
  if (!G.gpu) for (let i = 0; i < 3; i++) kare(); else {
    const L = cull.map((c) => c[0]).filter((o) => o.isMesh || o.isSprite || o.isPoints || o.isLine), M = L.map((o) => o.layers.mask), n = 140; for (const o of L) o.layers.mask = 0;
    for (let i = 0; i < L.length; i += n) { for (let j = i; j < i + n && j < L.length; j++) L[j].layers.mask = M[j]; kare(); yield min(1, (i + n / 2) / L.length); kare(); yield min(1, (i + n) / L.length); for (let j = i; j < i + n && j < L.length; j++) L[j].layers.mask = 0; }
    L.forEach((o, i) => { o.layers.mask = M[i]; });
  }
  scene.updateMatrixWorld(); SR2.topla(scene, cam, sun.shadow.camera, SR2.ornek(Object.values(pool).map((L) => L[0]).filter((q) => q?.root.parent)), 1); const toplu = () => { RD.shadowMap.needsUpdate = true; CZ.ciz(scene, cam); }; if (SM.duzey.v > 1) { const d = SM.duzey.v; SM.duzey.v = 1; toplu(); if (G.gpu) yield 1; SM.duzey.v = d; } toplu(); if (G.gpu) { yield 1; toplu(); yield 1; } SR2.birak(); tam();
  for (const [o, c, v] of cull) { o.frustumCulled = c; o.visible = v; } for (const q of all) scene.remove(q); scene.remove(lm); W.sx = null; RD.shadowMap.needsUpdate = true; render(0); if (G.gpu) yield 1; for (const o of r) scene.remove(o); scene.remove(m); fx.end(h); fx.update(1);
}
// Her ağ bir kez çizildi: ana bellekteki ikinci kopyalar bırakılır
function hafiflet() { BE.topla([scene, ...Object.values(pool).flat().map((r) => r.root)]); for (const t of [W.maps.hTex, W.maps.cTex, W.maps.wTex, W.maps.dt]) BE.dokuBirak(t); W.maps.col = null; modelBirak((k) => LOOKS[k]); }
const $o = document.getElementById('olcu'); export const size = () => [vw, vh];
export function resize() {
  if (!RD) return; G.frames = (G.frames || 0) + 1; // güç yönetimi bir sonraki kareyi atlamasın
  { const r = $o.getBoundingClientRect(); vw = Math.round(r.width) || innerWidth; vh = Math.round(r.height) || innerHeight; } dpr = min(devicePixelRatio || 1, window.__ac?.az ? 1.25 : CZ.duzMu() ? 1.5 : 9, GQ.v(GQ.DPR, 'coz'));
  RD.setPixelRatio(dpr); RD.setSize(vw, vh, false); const wd = dpr * olcek(); CZ.boyut(RD.domElement.width, RD.domElement.height, wd / dpr); const od = min(devicePixelRatio || 1, CIHAZ.guc < 2 ? 1.5 : 2); if (od !== odpr || ov.width !== Math.floor(vw * od) || ov.height !== Math.floor(vh * od)) { odpr = od; ov.width = vw * od; ov.height = vh * od; }
  cam.near = 1; cam.aspect = vw / vh; camD = min(25, max(16.5, 12.6 / cam.aspect)) * settings.zoom / 100; V.d = camD; V.w = 0.364 * cam.aspect; { const k = max(1, GQ.v(GQ.FAR, 'uzak')); scene.fog.near = camD * 1.05 * k; scene.fog.far = camD * 3 * k; cam.far = scene.fog.far + 6; } cam.fov = 40; if (KM.on()) KM.lens(cam, scene.fog, GQ.v(GQ.FAR, 'uzak')); else KM.off(); G.fog0 = [scene.fog.near, scene.fog.far]; cam.updateProjectionMatrix(); fx.mat.uniforms.h.value = vh * wd * 0.51 / Math.tan(cam.fov * PI / 360); W.sx = null;
}
// Dünyanın tuvale göre çizim oranı: "Keskin büyütme" açıksa noktaların yarısı çizilir, gerisini süzgeç tamamlar. Kare hızı düşünce akış denetimi (akis.js) oranı daha da indirir
function olcek() { if (CZ.duzMu()) return 1; const a = (settings.keskin === false ? 1 : 0.66) * AKIS.Y.oran; return min(1, max(0.8 * AKIS.Y.oran / dpr, a)); }
// Kare süresi akış denetimine yalnız gerçekten oynanırken gider; pencere, dinlenme ve ölçüm sırasında sayım durur
export function quality(ms, is) { if (G.tur || G.mode !== 'play' || G.paused || !settings.oto || resting()) return AKIS.ara(); AKIS.ekle(ms, is, settings.fps30 ? 33.4 : AKIS.Y.yari ? AKIS.Y.rit : 16.7); }
// Kamera yakınlığı: tekerlek, iki parmak ya da ayarlardaki sürgü
let zmT; export function zoomBy(k) { settings.zoom = max(60, min(115, settings.zoom * k)); resize(); clearTimeout(zmT); zmT = setTimeout(saveSettings, 400); }
function initZoom() {
  addEventListener('wheel', (e) => { if (G.mode !== 'play' || G.paused || e.target.closest?.('#panel,#duzen')) return; zoomBy(e.deltaY > 0 ? 1.05 : 0.952); }, { passive: true });
  let d0 = 0; const two = (e) => { const t = [...e.touches].filter((q) => !q.target.closest?.('button,#joyzone,#panel,#duzen')); return t.length === 2 ? hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) : 0; };
  addEventListener('touchstart', (e) => { d0 = two(e); }, { passive: true }); addEventListener('touchmove', (e) => { const d = two(e); if (!d || !d0 || G.mode !== 'play' || G.paused) return; if (abs(d / d0 - 1) > 0.02) { zoomBy(d0 / d); d0 = d; } }, { passive: true });
}
function applySettings() {
  A.setVol({ sfx: settings.sfx / 100, mus: settings.mus / 100, adim: settings.adim / 60, ort: settings.ort / 100 }); const st = document.documentElement.style; st.setProperty('--btn', settings.size / 100); st.setProperty('--alpha', settings.alpha / 100);
  document.getElementById('vig').hidden = !settings.kenar; if (!RD) return; const sh = GQ.v(GQ.SHADOW, 'golge'), c = GQ.at('coz'); { const q = GQ.at('isik'); SM.duzey.v = min(q, AKIS.Y.isik); } kab.value = GQ.at('kap'); RD.toneMappingExposure = settings.parlak / 100; fx.q = GQ.v(GQ.FX, 'efekt') * AKIS.Y.fx;
  sun.castShadow = sh > 0 && sadeN < 2; if (sh && sun.shadow.mapSize.x !== sh) { sun.shadow.mapSize.set(sh, sh); sun.shadow.map?.dispose(); sun.shadow.map = null; RD.shadowMap.needsUpdate = true; }
  W.gk = GQ.v(GQ.GRASS, 'ot'); for (const g of W.grass) g.visible = W.gk > 0; { const z = c + '.' + settings.oto; if (z !== cozWas) { const o = cozWas; cozWas = z; if (o) AKIS.sifirla(); } } GQ.sharp(RD, scene); resize();
}
let cozWas = '', sadeN = 0;
// Nöbetçinin denediği sade yollar: 1 süzgeçsiz, 2 gölgesiz de, 3 toplu yaratık çizimi de kapalı
export function sade(n) { sadeN = n; CZ.duzle(n > 0); SR2.say.acik = n < 3; applySettings(); }
const vib = (G.vib = (n) => { if (settings.vib) try { navigator.vibrate?.(n); } catch {} });
// Yaratığın üstündeki hâlleri gösteren küçük simgeler
const yol = {}, hal = (n) => (yol[n] ??= new Path2D([...ICONS[n].matchAll(/ d='([^']+)'/g)].map((m) => m[1]).join(' ')));

// ---------- Eşya simgesi: gerçek model küçük bir tuvale çizilir ----------
const icons = {}, geos = {};
let matMat; const cr = (x, y, z, s, t, c = '#a56bff') => ['gem', [0.16 * s], c, [x, y, z], [t, x * 9, t * 0.6], [0.7, 1.9, 0.7], 1.5];
const MATGEO = { ...ZGEO,
  potion: [['ball', [0.32, 24], '#d8281e', [0, 0, 0], [0, 0, 0], 1, 1.25], ['ball', [0.345, 24], '#ff9a86', [0.06, 0.05, -0.02], [0, 0, 0], [0.99, 0.99, 0.94], 0.7], ['cyl', [0.11, 0.13, 0.26, 16], '#e8d6d0', [0, 0.38, 0]], ['tor', [0.125, 0.035, 18], '#c9a052', [0, 0.48, 0], [1.57, 0, 0]], ['cyl', [0.09, 0.1, 0.16, 14], '#8a5a30', [0, 0.56, 0]], ['ball', [0.07, 12], '#ffffff', [-0.12, 0.13, 0.28], [0, 0, 0], [1, 1.6, 0.5], 1.6]],
  iron: [[-0.2, 0, 0.1, 0.1], [0.24, 0, -0.04, -0.15], [0.02, 0.2, 0.02, 0.35]].flatMap(([x, y, z, a], i) => [['box', [0.62, 0.17, 0.27], i === 2 ? '#6f7e90' : '#4e5c6d', [x, y, z], [0, a, 0], 1, 1.1], ['box', [0.54, 0.03, 0.19], '#9fb0c2', [x, y + 0.09, z], [0, a, 0], 1, 1.15]]),
  rune: [['cyl', [0.3, 0.34, 0.2, 7], '#3f5a63', [0, 0, 0], [1.35, 0.2, 0], [1, 1, 1.12], 0.9], ['cyl', [0.24, 0.24, 0.03, 7], '#2c424b', [0, 0.03, 0.1], [1.35, 0.2, 0], [1, 1, 1.12]], ...[[0, 0.02, 0.32, 0], [-0.07, 0.1, 0.17, 0.75], [0.07, 0.1, 0.17, -0.75], [0.06, -0.06, 0.15, 0.75]].map(([x, y, l, a]) => ['box', [0.042, l, 0.04], '#6ff0dc', [x, y, 0.13], [-0.2, 0, a], 1, 2])],
  hzn: [['cyl', [0.13, 0.13, 0.86, 18], '#d9b77c', [0, 0.12, 0], [0, 0, 1.571], 1, 1.1], ['cyl', [0.1, 0.1, 0.88, 14], '#8a6438', [0, 0.12, 0], [0, 0, 1.571]], ['box', [0.8, 0.44, 0.02], '#e6c890', [0, -0.12, 0.1], [0.1, 0, 0], 1, 1.1], ['cyl', [0.09, 0.09, 0.84, 16], '#d2ad70', [0, -0.36, 0.12], [0, 0, 1.571], 1, 1.05], ['box', [0.24, 0.05, 0.03], '#c0281e', [0.16, -0.14, 0.115], [0.1, 0, 0.78], 1, 1.4], ['box', [0.24, 0.05, 0.03], '#c0281e', [0.16, -0.14, 0.117], [0.1, 0, -0.78], 1, 1.4], ['box', [0.09, 0.03, 0.02], '#6a4020', [-0.24, -0.06, 0.11], [0.1, 0, 0.5]], ['box', [0.09, 0.03, 0.02], '#6a4020', [-0.1, -0.1, 0.112], [0.1, 0, -0.3]]],
  dust: [cr(0, 0.12, 0, 1.5, 0.05), cr(-0.2, 0, 0.1, 1, 0.35, '#8a4fe8'), cr(0.2, 0.02, 0.06, 1.1, -0.3, '#c79aff'), cr(0.08, -0.08, 0.22, 0.75, -0.5, '#8a4fe8'), cr(-0.1, -0.1, 0.24, 0.65, 0.5, '#d9b8ff')],
};
const itemGeo = (id) => (geos[id] ??= (() => { if (id.startsWith('anahtar')) MATGEO[id] = SD.KEYGEO(+id[7]); if (MATGEO[id]) { const g = merge(MATGEO[id]); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3()), s = g.boundingBox.getSize(new T.Vector3()).length(); g.translate(-c.x, -c.y, -c.z); return [g, [0.32, -0.4, 0], 1 / s, matMat ??= new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.25 })]; } return EI.yont(id); })());
function iconInit(n) { rt = new T.WebGLRenderTarget(n, n, { samples: 4 }); iconScene = new T.Scene(); iconScene.add(new T.HemisphereLight('#e6f0ff', '#8a7a5a', 2)); const l = new T.DirectionalLight('#fff0d0', 2.8); l.position.set(3, 5, 6); iconScene.add(l); iconCam = new T.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10); iconCam.position.z = 5; }
// Kahramanın kendisi, üstündeki eşyalarla: karakter sayfası ve sol üstteki yüz resmi
let pRT, pCam; const POSE = { body: [0, 0, 0], torso: [0.02, 0.12, 0], head: [0, -0.05, 0], cape: [0.08, 0, 0], armR: [-0.12, 0, -0.16], armL: [-0.2, 0, 0.2], foreR: [-0.35, 0, 0], foreL: [-0.75, 0, 0], legR: [0.06, 0, -0.06], legL: [-0.1, 0, 0.07], shinR: [0.05, 0, 0], shinL: [0.12, 0, 0], weapon: [0.75, 0, 0], shield: [0, 0, 0] };
// Kendi resmin aynı kuşam ve aynı açıyla yeniden istenirse saklanan kopyası konur; büyük resim ekran kartını beklemeden, hazır olunca gelir
const portre = new Map(); export const heroPic = (cv, yaw = 0.35, bust = false) => {
  const r = P.rig, k = [r?.look, r?.worn, S.renk, P.gid, S.kn ? 1 : 0, cv.width, cv.height, bust ? 1 : 0, Math.round(yaw * 50)].join('|'), o = portre.get(k); if (o) { portre.delete(k); portre.set(k, o); cv.bek = null; cv.getContext('2d').putImageData(o, 0, 0); return; }
  return picOf(r, cv, yaw, bust, undefined, (im) => { portre.set(k, im); if (portre.size > 6) portre.delete(portre.keys().next().value); });
}, denePic = (cv, yaw, it) => { // eşya takılmış gibi: kuşam bir resimlik değişir, sonra geri konur
  const r = P.rig, sl = D.ITEMS[it.id].slot, e0 = S.eq, w0 = r.worn, W0 = P.W, g0 = P.gid; if (!w0) return; try { S.eq = { ...e0, [sl]: it.u }; const o = worn(); o[sl] = it.id; r.dress(o); if (sl === 'weapon') { P.gid = it.id; P.W = tip(it.id); } cv.dogru = 1; heroPic(cv, yaw); } finally { S.eq = e0; P.W = W0; P.gid = g0; r.dress(JSON.parse(w0)); }
}, horsePic = (cv, yaw = 0.9) => picOf(BN.rigFor(), cv, yaw), dogPic = (cv, yaw = 0.9) => picOf(YD.kit(), cv, yaw);
// Portre ışığı oyunun ışığından farklıdır, gölgelendiricisi ayrıdır. Açılışta küçük birer resimle derletilir ki çanta ya da konuşma ilk açılışta takılmasın
function portreIsit() { try { const c = Object.assign(document.createElement('canvas'), { width: 8, height: 8 }), n = G.npcs.find((e) => e.r?.head); heroPic(c); if (n) picOf(n.r, c, 0.3, true); const y = pool.wolf?.[0] || pool.karga?.[0]; if (y) picOf(y, c, 0.9, false, [1, 0.6, 'isit']); } catch (e) { console.warn('portre', e); } }
// Konuşma penceresindeki yüz: köylünün kendi modeli
const faces = {};
export function npcPic(cv, k) { const n = G.npcs.find((e) => e.k === k); if (!n?.r?.head) return false; const x = cv.getContext('2d'); if (!faces[k]) { if (picOf(n.r, cv, 0.32, true) === false) return false; faces[k] = x.getImageData(0, 0, cv.width, cv.height); } else x.putImageData(faces[k], 0, 0); return true; }
// Yaratık defterindeki görünüş: havuzdan bir örnek alınır, dinlenme duruşuna getirilir, çizilince geri konur
const crop = {};
// Öteki haritanın yaratığı bellekte yoktur, hazır resmi çizilir. Resim daha inmediyse false döner, inince kendi çizer
let yarIm;
export function mobPic(cv, k, yaw, sonra) {
  const no = MAKE[k] ? -1 : [k, D.SOY[k], 'aldric'].map((q) => SIRA.indexOf(q)).find((i) => i >= 0); // resmi daha çizilmemiş tür, akrabasınınkini gösterir
  if (no >= 0) {
    if (!yarIm) { yarIm = new Image(); yarIm.src = 'doku/yaratik.webp'; } if (!yarIm.complete || !yarIm.naturalWidth) { yarIm.addEventListener('load', sonra || (() => mobPic(cv, k, yaw)), { once: true }); return false; }
    const x = cv.getContext('2d'), w = cv.width, h = cv.height, s = min(w, h); x.clearRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(yarIm, (no % 10) * EN, (no / 10 | 0) * EN, EN, EN, (w - s) / 2, h - s, s, s); return true;
  }
  const e = mobData(k, 1, P.x, P.z); e.st = 'idle'; e.dir = 0; e.sc = 1; wake(e); for (let i = 0; i < 8; i++) animEnemy(e, 0.05); if (e.c.peace) e.rig.body.rotation.x = 0.75; /* vatoz sırtını göstersin */ picOf(e.rig, cv, yaw, false, [e.c.h, e.c.r, k]); sleep(e); }
// Resmi ekran kartından beklemeden okur. three'nin kendi yolu okuma bitene dek ara belleği bağlı bırakıyor, o sırada istenen ikinci resim boş çıkıyordu;
// burada bağ hemen çözülür. Okunamazsa false döner
async function arkadanOku(R, w, h, px) {
  const gl = ren.getContext(), fb = ren.properties.get(R).__webglFramebuffer, b = gl.createBuffer(); if (!fb || !b) return false; let f = null;
  try { ren.state.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, w * h * 4, gl.STREAM_READ); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, 0); f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } finally { gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); }
  for (let i = 0; i < 250; i++) { await new Promise((q) => setTimeout(q, 4)); if (gl.isContextLost()) return false; const d = gl.clientWaitSync(f, 0, 0); if (d === gl.ALREADY_SIGNALED || d === gl.CONDITION_SATISFIED) break; if (d === gl.WAIT_FAILED) break; }
  gl.deleteSync(f); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); try { gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px); } finally { gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteBuffer(b); } return true;
}
function picOf(...a) { const o = UF.orta(); UF.kipi(false); try { return picCiz(...a); } finally { UF.kipi(o); } } // resimler yakından bakar: tam ayrıntı
function picCiz(r, cv, yaw, bust, fit, sakla) {
  if (!ren || (!fit && !r?.head)) return false; const sk = []; r.root.traverse((o) => o.isSkinnedMesh && sk.push(o.skeleton)); if (!iconScene) iconInit(160); const w = cv.width, h = cv.height, R = r.root, par = R.parent, sv = {}, ps = {}; for (const n in POSE) ps[n] = [...POSE[n]]; if (r === P.rig) { const g = heroGait(r, 0, 0, 0, 1); Object.assign(ps, g.p, g.legs, { off: [0.2, 0, 0] }); delete ps.phi; tut(r, P.W, ps, 0, 0, 0); kiris(r, P.gid, 0, false); } for (const n in ps) if (!fit && r[n] && !r.quad && !r.canli) { sv[n] = r[n].rotation.clone(); r[n].rotation.set(ps[n][0] || 0, ps[n][1] || 0, ps[n][2] || 0); }
  const bp = r.body.position.clone(), rp = R.position.clone(), rr = R.rotation.clone(), rs = R.scale.clone(), vis = R.visible, em = r.mat.emissiveIntensity; if (!fit) r.body.position.set(0, r.hip + (r === P.rig ? ground(r) : 0), 0); R.position.set(0, 0, 0); R.rotation.set(0, yaw, 0); R.scale.setScalar(fit && r.boy || 1); R.visible = true; r.mat.emissiveIntensity = 0; iconScene.add(R); R.updateMatrixWorld(true); const geri = r.beden?.surulen && r.beden.portre(); for (const k of sk) k.update();
  pCam ||= new T.PerspectiveCamera(26, 1, 0.1, 40); pCam.aspect = w / h; if (bust) { const c = (r.beden || r.canli).basYeri(new T.Vector3()), o = r === P.rig, q = o ? 1.25 : 1.04; c.y += o ? 0.085 : 0.01; pCam.position.set(c.x, c.y + 0.05, c.z + q); pCam.lookAt(c.x, c.y - 0.01, c.z); if (!o && r.weapon) { r.weapon.scale.setScalar(0.001); r.weapon.visible = false; R.updateMatrixWorld(true); for (const k of sk) k.update(); } } else if (fit) { const d = max(fit[0] * 4.2, fit[1] * 7.5) + fit[1]; pCam.position.set(0, fit[0] * 0.62 + d * 0.16, d); pCam.lookAt(0, fit[0] * 0.62, 0); } else if (r === YD.kit()) { const d = 3.5 * max(1, 1.2 * h / w); pCam.position.set(0, 0.85, d); pCam.lookAt(0, 0.5, 0); } else if (r.quad) { pCam.position.set(0, 1.65, 7.4); pCam.lookAt(0, 1.2, 0); } else { pCam.position.set(0, 1.35, r === P.rig && S.kn ? 6 : 4.75); pCam.lookAt(0, 0.97, 0); } pCam.updateProjectionMatrix(); pCam.updateMatrixWorld();
  if (!pRT || pRT.width !== w || pRT.height !== h) { pRT?.dispose(); pRT = new T.WebGLRenderTarget(w, h, { samples: 4 }); }
  const up = uni.up.value.clone(), f1 = uni.f1.value.w, f2 = uni.f2.value.w, st = stud.value; stud.value = 0; uni.up.value.set(0, 1, 0).transformDirection(pCam.matrixWorldInverse); uni.f1.value.w = uni.f2.value.w = 0; const px = new Uint8Array(w * h * 4), rc = ren.getClearAlpha(), au = ren.shadowMap.needsUpdate; ren.setClearAlpha(0); ren.shadowMap.needsUpdate = false; const arka = sakla && w * h > 40000 && !cv.dogru; let soz = null; const shot = () => { try { ren.setRenderTarget(pRT); ren.clear(); ren.render(iconScene, pCam); if (arka) soz = arkadanOku(pRT, w, h, px); else ren.readRenderTargetPixels(pRT, 0, 0, w, h, px); } catch (e) { console.warn('portre', e); } }; // portre çizilemezse oyun durmaz
  // Defterde her tür kareyi doldursun: ilk çizimde sınırları ölçülür, sonra o kesite yakınlaşılır
  if (fit) { const ck = `${fit[2]}.${w}.${h}`; let c = crop[ck]; if (!c) { let a = h, b = 0, q = 0; for (const s of [yaw, 1.57]) { R.rotation.y = s; R.updateMatrixWorld(true); for (const k of sk) k.update(); shot(); for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2) if (px[(j * w + i) * 4 + 3] > 40) { const y = h - 1 - j; a = min(a, y); b = max(b, y); q = max(q, abs(i - w / 2)); } } R.rotation.y = yaw; R.updateMatrixWorld(true); for (const k of sk) k.update(); const H2 = max((b - a) * 1.18, q * 2.12 * h / w, 20); c = crop[ck] = [w / 2 - H2 * w / h / 2, (a + b) / 2 - H2 / 2, H2 * w / h, H2]; } pCam.setViewOffset(w, h, ...c); }
  shot(); pCam.clearViewOffset(); ren.setRenderTarget(null); ren.setClearAlpha(rc); ren.shadowMap.needsUpdate = au; uni.up.value.copy(up); uni.f1.value.w = f1; uni.f2.value.w = f2; stud.value = st;
  if (r.weapon) { r.weapon.visible = true; if (bust && r !== P.rig) r.weapon.scale.setScalar(1); } iconScene.remove(R); if (par) par.add(R); for (const n in sv) r[n].rotation.copy(sv[n]); r.body.position.copy(bp); R.position.copy(rp); R.rotation.copy(rr); R.scale.copy(rs); R.visible = vis; r.mat.emissiveIntensity = em; R.updateMatrixWorld(true); geri?.(); for (const k of sk) k.update();
  const x = cv.getContext('2d'), bas = () => { const im = x.createImageData(w, h), D = im.data; for (let j = 0; j < h; j++) for (let i = 0, a = (h - 1 - j) * w * 4, b = j * w * 4; i < w; i++, a += 4, b += 4) { const al = px[a + 3]; if (!al) continue; if (al === 255) { D[b] = LUT[px[a]]; D[b + 1] = LUT[px[a + 1]]; D[b + 2] = LUT[px[a + 2]]; } else for (let k = 0; k < 3; k++) D[b + k] = LUT[min(255, Math.round(px[a + k] * 255 / al))]; D[b + 3] = al; } return im; };
  const dolu = (im) => { const D = im.data; for (let i = 3; i < D.length; i += 256) if (D[i] > 40) return true; return false; }; // boş çıkan resim saklanmaz
  // Boş çıkarsa eski resim yerinde kalır ve az sonra yeniden denenir
  const yine = () => { if ((cv.dene = (cv.dene || 0) + 1) > 4) { cv.dene = 0; return; } const b = (cv.bek = {}); setTimeout(() => { if (cv.bek === b && cv.isConnected && !G.lost && r === P.rig) { cv.dogru = 1; try { heroPic(cv, yaw, bust); } finally { cv.dogru = 0; } } }, 90 * cv.dene); };
  const koy = (im) => { if (sakla && !dolu(im)) return yine(); cv.dene = 0; x.putImageData(im, 0, 0); sakla?.(im); };
  if (!soz) { cv.bek = null; koy(bas()); return; } const bek = (cv.bek = {});
  soz.catch(() => false).then((ok) => { if (cv.bek !== bek || cv.width !== w || cv.height !== h || !cv.isConnected) return; ok ? koy(bas()) : yine(); }); // beklerken yenisi istendiyse eskisi basılmaz
}
const LUT = Uint8Array.from({ length: 256 }, (_, i) => 255 * (i / 255) ** 0.4545);
// Simgeler on altılı kümeler hâlinde tek hedefe çizilip bir kez okunur; tek tek okumak ekran kartını her seferinde bekletir
const ATL = 4, IC = 160;
function drawIcons(ids) {
  if (!rt) iconInit(IC); const k = ids.length > 1 ? ATL : 1, n = IC * k, R = k > 1 ? new T.WebGLRenderTarget(n, n, { samples: 4 }) : rt, px = new Uint8Array(n * n * 4), rc = ren.getClearAlpha(), au = ren.shadowMap.needsUpdate, [L0, L1] = iconScene.children;
  ren.setClearAlpha(0); ren.shadowMap.needsUpdate = false; ren.setRenderTarget(R); ren.clear(); const ac = ren.autoClear; ren.autoClear = false;
  try {
  ids.forEach((id, q) => {
    const [g, p, s, mt] = itemGeo(id), lit = mt ? 1.5 : 1, m = new T.Mesh(g, mt || gearMat), o = new T.Group(), w = p[3] === 'w'; o.rotation.order = w ? 'ZXY' : 'XYZ'; w ? o.rotation.set(-1.571, 0, -0.785) : o.rotation.set(p[0], p[1], p[2]); o.scale.setScalar(s * (w ? 1.2 * p[0] : 1.32)); if (w) { m.rotation.z = p[2]; m.position.z = -p[1] / s; } o.add(m); iconScene.add(o);
    R.viewport.set((q % k) * IC, ((q / k) | 0) * IC, IC, IC); ren.setRenderTarget(R); L0.intensity *= lit; L1.intensity *= lit; ren.render(iconScene, iconCam); L0.intensity /= lit; L1.intensity /= lit; iconScene.remove(o);
  });
  ren.readRenderTargetPixels(R, 0, 0, n, n, px);
  } finally { ren.autoClear = ac; R.viewport.set(0, 0, n, n); ren.setRenderTarget(null); ren.setClearAlpha(rc); ren.shadowMap.needsUpdate = au; iconScene.clear(); iconScene.add(L0, L1); if (k > 1) R.dispose(); } // hata olsa da dünyanın çizimi bozuk ayarla kalmaz
  const c = document.createElement('canvas'); c.width = c.height = IC; const x = c.getContext('2d', { willReadFrequently: true }), im = x.createImageData(IC, IC), d = im.data;
  ids.forEach((id, q) => { const X = (q % k) * IC, Y = ((q / k) | 0) * IC; for (let j = 0; j < IC; j++) for (let i = 0; i < IC; i++) { const a = ((Y + IC - 1 - j) * n + X + i) * 4, b = (j * IC + i) * 4, al = px[a + 3]; for (let e = 0; e < 3; e++) d[b + e] = al ? LUT[min(255, Math.round(px[a + e] * 255 / al))] : 0; d[b + 3] = al; } x.putImageData(im, 0, 0); icons[id] = c.toDataURL(); }); for (const id of ids) BE.birak(geos[id][0]);
}
export function icon(id) { if (!icons[id]) drawIcons([id]); return icons[id]; }

// ---------- Oyun başlatma ----------
// Seviyesi oyuncunun çok gerisinde kalan yaratık yeniden doğarken büyür
function buyut(e) { const l0 = (e.l0 ??= e.lvl), l = max(l0, S.lvl - DG.GERI); if (l <= e.lvl || e.minion || !D.ENEMIES[e.k]) return; if (e.az) AZ.roll(e, -1); const k = D.mobHp(e.k, l) / D.mobHp(e.k, e.lvl); e.max = e.hp = Math.round(e.max * k); e.dmg *= D.mobDmg(e.k, l) / D.mobDmg(e.k, e.lvl); e.lvl = l; }
function mobData(k, lvl, x, z, extra) { const c = D.ENEMIES[k]; if (!extra?.minion) lvl = max(lvl, S.lvl - DG.GERI); if (S.dark && !extra?.minion) lvl = max(lvl, S.lvl + (c.elite ? 1 : 0)); const hp = Math.round(D.mobHp(k, lvl) * (extra?.hpM || 1)); return { k, c, lvl, x, z, hx: x, hz: z, dir: rnd(0, 6), hp, max: hp, dmg: D.mobDmg(k, lvl) * (extra?.dmgM || 1), st: 'idle', t: rnd(0, 2), cd: rnd(0.4, 1.4), flash: 0, poise: 0, phase: 1, walk: rnd(0, 6), kx: 0, kz: 0, y: 0, vy: 0, fl: 0, fall: 0, idleT: rnd(2, 9), rig: null,
  // Oyun sürerken eklenen alanlar baştan yazılır: bütün yaratıklar aynı biçimde olunca tarayıcı alanlara tahminle değil doğrudan ulaşır
  minion: false, run: null, aggro: 0, yaw: 0, mb: 0, sr: -1, mv: 0, vx: 0, vz: 0, spd: 0, uz: 0, uzk: 0, kos: false, wd: null, dur: 0, at: null, snd: 0, did: false, roar: 0, inv: false, down: false, sers: 0, last: '', rage: false, called: false, hitT: -99, hitD: 0, armT: 0, cryT: 0, vp: null, hop: 0, hopQ: 0, h0: null, ox: 0, oz: 0, wy: null, fp: 1, dog: 0, spin: 0, bdt: 0, bek: 0, ad: 0,
  don: 0, usu: 0, yan: 0, isl: 0, kan: 0, crk: 0, crkT: 0, yanT: 0, kanT: 0, elk: null, sayT: 0, az: null, ln: null, sc: 1, xpM: 1, spM: 1, svT: null, q1: null, q2: null, q3: null, py: 0, pyT: -9, hs: -1, cnV: -1, cnM: 0, cnT: '', dar: 0,
  kuk: null, sah: 0, veril: 0, sn: 0, yolT: 0, tanT: 0, verT: 0, bekT: 0, olT: 0, yeniT: 0, hpO: null, teh: null, o0: null, katki: 0, kisi: 0, im: '', imza: '', ...extra }; }
// kal: dünya oyun sürerken yenileniyorsa gök taşı, dev, sandık muhafızı ve havanın yaratıkları yerinde kalır
function populate(kal) {
  const ozel = kal ? G.mobs.filter((e) => e.st !== 'dead' && (e.gok || e.dev || e.chest || e.hava)) : []; OT.sifir(); G.mobs.length = 0; G.mobs.push(...ozel); const dk = S.dark ? 'k' : 'n'; /* ok: yaratığın odadaki herkeste aynı olan kimliği */ kurulu = bolum(); const yeni = D.KAMP.filter((c) => kurulu >= c[7]);
  for (const z of D.ZONES) { z.lvl0 ??= z.lvl; z.lvl = z.lvl0; } for (const [id, b, t] of D.SEVIYE) if (kurulu >= b) { const z = D.ZONES.find((q) => q.id === id); z.lvl = `${z.lvl0} ve ${t}`; }
  for (const [k, a, b, n, cx, cz, sp] of [...D.CAMPS.filter((c) => !kampYok(c[4], c[5]) && !yeni.some((y) => hypot(y[4] - c[4], y[5] - c[5]) < 11)), ...yeni]) for (let i = 0; i < n; i++) { let x, z, t = 0; do { const an = i / n * 6.28 + rnd(-0.5, 0.5), r = sp * rnd(0.35, 1); x = cx + cos(an) * r; z = cz + sin(an) * r; } while (blocked(x, z, 1) && ++t < 30); if (t < 30) { const e = mobData(k, a + (random() * (b - a + 1) | 0), x, z, { ok: `${dk}${k}${Math.round(cx)}_${Math.round(cz)}_${i}` }); AZ.roll(e); G.mobs.push(e); } }
  for (const [k, l, x, z] of D.ELITES) G.mobs.push(mobData(k, l, x, z, { ok: `${dk}${k}${Math.round(x)}_${Math.round(z)}` })); G.mobs.push(mobData('chief', ...D.CHIEF, { dir: 0, ok: dk + 'chief' }), mobData('boss', ...D.BOSS, { dir: 0, ok: dk + 'boss' }));
  for (const [L, k] of [[D.STONES, 'stone'], [D.RIFTS, 'rift'], [kurulu >= 9 ? D.YARIK.map((y) => [...y, 'unutulan']) : [], 'rift']]) for (const [l, x, z, m] of L) { if (kampYok(x, z)) continue; const o = free(x, z, 2); G.mobs.push(mobData(k, l, o.x, o.z, { mob: m, dir: 0, th: [0.8, 0.55, 0.3], ok: `${dk}${k}${Math.round(x)}_${Math.round(z)}` })); }
  for (const [l, x, z] of D.YUVA) { const o = free(x, z, 1.6); G.mobs.push(mobData('camyuva', l, o.x, o.z, { mob: 'camkarinca', dir: 0, th: [0.66, 0.33], th0: [0.66, 0.33], ok: `${dk}camyuva${Math.round(x)}_${Math.round(z)}` })); }
  echo();
}
// İstenen noktaya en yakın engelsiz yer
export function free(x, z, r) { for (let i = 0; i < 90; i++) { const a = i * 2.4, d = 0.75 * i ** 0.5, o = { x: x + cos(a) * d, z: z + sin(a) * d }; if (!blocked(o.x, o.z, r)) return o; } const o = { x, z }; collide(o, r * 0.6); return o; }
// Yankı yalnızca görevi sırasında tapınakta belirir, o sırada Muhafız geri çekilir
function echo() {
  const on = QS.mainQ()?.id === 'echo', B = G.mobs.find((e) => e.k === 'boss'), E = G.mobs.find((e) => e.k === 'echo' && !e.minion); if (on && !E) { G.mobs.push(mobData('echo', 21, D.ARENA[0], D.ARENA[1], { dir: 0 })); if (B) { if (B.rig) sleep(B); G.mobs.splice(G.mobs.indexOf(B), 1); } }
  if (!on && !B) G.mobs.push(mobData('boss', ...D.BOSS, { dir: 0, st: 'dead', t: 0, ok: (S.dark ? 'k' : 'n') + 'boss' }));
}
// Bölüm değişince yeni kamplar kurulur, eskiler yerinde kalır
export const bolum = () => D.QUESTS[S.q]?.act ?? (S.q > 0 ? D.ACTS.length - 1 : 0);
let kurulu = -1;
export const worldReset = () => { QL.yerles(); if (kurulu !== bolum()) { clearField(); populate(true); } else echo(); };
export function setDark(v) { S.dark = v; clearField(); populate(true); UI.banner(v ? 'Karanlık Asterra' : 'Asterra', v ? 'Bütün yaratıklar senin seviyene yükseldi' : 'Dünya eski hâline döndü'); save(); }
// Bir hesap sayı üretmezse sayaç korunur, kaynağı Ayarlar, Görüntü sayfasındaki sorun satırına yazılır
let bzN = 0; const bozukSayi = (k, e) => { if (bzN++ < 3) { console.error('bozuk sayı', k, e.stack); NB.kareHatasi((e.stack || '').split('\n').slice(1, 6).map((q) => q.trim().replace(/https?:\/\/[^/]+\/|\?v=\w+/g, '')).join(' < ')); NB.ariza('bozuk sayı: ' + k); } };
export function start(s) {
  s ??= fresh(); const bz = s.bozuk ?? onar(s, fresh()); S = G.S = zirh(s, fresh(), bozukSayi); if (bz.length) { const a = adlar(bz); NB.ariza('kayıt onarıldı: ' + bz.slice(0, 12).join(' ')); delete s.bozuk; setTimeout(() => UI.toast(a ? `Kaydın onarıldı. Bozulan sayaç: ${a}${bz.includes('gold') ? `. Kesene ${S.gold} altın kondu` : ''}` : 'Kaydındaki bozuk bir bilgi onarıldı', 7000), 2500); }
  DL.esitle(); S.yer = KIT; D.dalla(S.sec); SE.basla(); SN.on(false); setLook(S.look || 'savasci'); G.mode = 'play'; P.max = 0; P.worn = null; [P.x, P.z] = S.pos?.every?.((v) => typeof v === 'number' && Number.isFinite(v)) ? S.pos : D.SHRINES[S.cp] || D.SHRINES[0]; if (blocked(P.x, P.z, 0)) collide(P, P.r); P.dir = PI; P.state = 'idle'; P.en = 100; P.ult = 0; restat(); P.hp = min(P.max, max(1, S.hp)); camP.set(P.x, H(P.x, P.z), P.z);
  for (const e of [...G.enemies]) sleep(e); G.hazards.length = G.shots.length = 0; for (const l of G.loot) scene.remove(l.g); G.loot.length = 0; populate(); QL.yerles(); wake(G.dummy); W.sx = null; G.pools.length = 0; KL.sifirla(); QS.reset(); QS.sync(); QS.contracts();
  S.stat.chest ??= S.chests.length; SD.start(); GT.reset(); HZ.reset(); MD.reset(); OC.onar(); dinlen(); YO.reset(); BK.reset(); GZ.reset(); DV.reset(); BL.stop(); MV.temizle(); HD.reset(); OA.toggle(false);
  safe[0] = P.x; safe[1] = P.z; G.zone = null; zT = 0; UI.sync(); UI.quest(); if (!S.tut) G.tut = { i: 0, n: 0, x: P.x, z: P.z }; else G.tut = null; UI.tutorial(G.tut); G.near = null;
  { const n = KR.esitle(); if (n) setTimeout(() => UI.toast(`Av ustalığın sayesinde ${n} yaratık kartın hazır: Karakter, Kartlar`, 6000), 4000); }
}
// Oyundan uzakta geçen süre avda harcanacak bir dinlenme payı biriktirir; yarım seviyeyi geçmez
function dinlen() { const h = S.son ? max(0, Date.now() - S.son) / 36e5 : 0, x = D.xpNeed(S.lvl); if (h > 1 && S.lvl > 2 && S.lvl < D.CAP) { S.din = min(x * DG.DIN.tavan, S.din + x * DG.DIN.saat * h); setTimeout(() => G.mode === 'play' && UI.toast('Dinlenmiş döndün: bir süre avdan %50 fazla deneyim kazanırsın', 4600), 5200); } S.son = Date.now(); if (IT.hazir()) setTimeout(() => G.mode === 'play' && UI.toast('Haftalık kasan hazır. Görevler, Kasa ve itibar sekmesinden seçimini yap', 5200), 11500); if (S.eskiAltin) { const a = S.eskiAltin; S.eskiAltin = 0; setTimeout(() => UI.toast(`Altın artık çok daha değerli: ${a.toLocaleString('tr')} eski altının ${S.gold.toLocaleString('tr')} yeni altın etti. Fiyatlar da aynı ölçüyle yenilendi`, 9000), 6500); } }
function wake(e) { e.rig = rigOf(e.k); e.rig.body.rotation.set(0, 0, 0); e.rig.canli?.sifir(); e.rig.root.scale.setScalar(e.rig.boy * (e.sc || 1)); e.yaw = e.dir; e.mb = 0; e.rig.root.visible = e.st !== 'dead'; scene.add(e.rig.root); G.enemies.push(e); place(e); }
// Uyuyan yaratığın kemik dokusu karttan bırakılır, uyanınca kendiliğinden yeniden yüklenir. Havuz türün olağan sayısını epey aşarsa fazlası tutulmaz: uzun oturumda bellek büyümez
function havuzaKoy(k, r) { const L = (pool[k] ??= []), i = r.canli?.isk; i?.boneTexture?.dispose(); if (r.canli && L.length >= (POOL[k] || 1) + 14) { r.canli.birak(); r.mmat?.dispose(); return; } L.push(r); }
export function sleep(e) { cancel(e); OT.uyudu(e); HU.birak(e); SD.gone(e); e.rig.root.scale.setScalar(e.rig.boy); scene.remove(e.rig.root); isit(e.rig.mat, '#000000'); e.rig.root.position.y = 0; havuzaKoy(e.k, e.rig); e.rig = null; G.enemies.splice(G.enemies.indexOf(e), 1); if (e.st !== 'dead') reset(e); }
function reset(e) { if (e.k === 'dummy') return; if (e.eh) { [e.hx, e.hz] = e.eh; e.eh = null; } BS.birak(e); buyut(e); Object.assign(e, { x: e.hx, z: e.hz, hp: e.max, st: 'idle', t: 0, phase: 1, poise: 0, aggro: 0, rage: false, called: false, inv: false, y: 0, vy: 0, fall: 0, kx: 0, kz: 0, hop: 0 }); if (e.th) e.th = [...(e.th0 || [0.8, 0.55, 0.3])]; AZ.roll(e); OT.yenilendi(e); }
export const dirilt = reset, birakTeh = (e) => cancel(e), ses = (e, a) => cry(e, a), turu = (k) => D.ENEMIES[k], uyari = (e) => A.play('bigwarn', e.x, e.z), at = (e) => shoot(e);
const ATN = new Map(); export const atAdi = (a) => { if (!ATN.size) for (const k in AT) ATN.set(AT[k], k); return ATN.get(a) || ''; }, atBul = (k) => (k && Object.hasOwn(AT, k) ? AT[k] : null);
const WAKE = 34;
let actT = 0;
function activate(dt) {
  if ((actT -= dt) > 0) return; actT = 0.25; let woke = 0;
  for (const e of G.mobs) { const d = hypot(e.x - P.x, e.z - P.z);
    // Geride kalan çağrılmış yardımcılar dağılır, dünyada birikmez
    if (e.minion && !e.kuk && !e.run && e.st === 'idle' && d > 30 && !G.ev && !G.bk?.s && !G.run) { e.st = 'dead'; e.t = 2.7; }
    if (e.st === 'dead') { if (e.rig && e.t > 2.6) sleep(e); if (e.chest || e.gok || e.dev || e.hava || e.hik) { if (!e.rig) e.out = true; } else if (e.t > (e.c.elite || e.k === 'boss' || e.th ? 150 : 38) && hypot(e.hx - P.x, e.hz - P.z) > (e.t > 55 ? 11 : 17) && !OT.tut(e)) { reset(e); e.dog = 0.7; } } else if ((G.run?.av || G.ev?.bos) && !e.run && !e.minion) continue; else if (!e.rig && d < WAKE) { if (woke++ < 2) wake(e); else actT = 0; } else if (e.rig && d > WAKE + 6) sleep(e); }
  if (G.mobs.some((e) => e.out)) G.mobs = G.mobs.filter((e) => !e.out);
}
export const guardian = (k, l, x, z, o) => { const e = mobData(k, l, x, z, o); G.mobs.push(e); return e; };
export function spawnMinion(k, lvl, x, z, opt) { const o = { x, z }; collide(o, 0.8); const e = mobData(k, lvl, o.x, o.z, { minion: true, aggro: 9, y: 0.01, vy: 5, ...opt }); G.mobs.push(e); wake(e); fx.spark(o.x, 0.6, o.z, '#c9a4ff', 14, 2.5, 0.2, 3, 0.6, 1); return e; }
// Uzaktaki ya da ekranın kenarındaki yaratık yürürken ve beklerken kemikleri iki ya da üç karede bir hesaplanır; yeri ve yönü her karede akar
const SAKIN = new Set(['idle', 'chase', 'back']);
function place(e) { const r = e.rig.root; r.position.set(e.x + (e.ox || 0), (e.yy ?? H(e.x, e.z)) + (e.y || 0) - (e.gom || 0), e.z + (e.oz || 0)); r.rotation.y = e.dir; }
const Q = () => D.QUESTS[S.q]; G.quest = Q; G.spawn = spawnMinion; G.kill = kill; G.start = start;

// ---------- Girdi ----------
export function press(a) {
  A.initAudio(); if (G.mode !== 'play' || G.paused) return; if (a === 'use') return G.near?.fn(); if (a === 'potion') return potion(); if (a === 'haste') return HI.drink(); if (a === 'mount') return BN.toggle(); if (a === 'isin') return KD.basla(); if (G.tame) return; if (P.fish) BL.stop(); if (a === 'dodge' && BN.mounted()) return BN.spur(); if (a !== 'dodge') G.auto = null; P.buf = a; P.bufT = a === 'bash' || a === 'spin' || a === 'ult' ? 0.9 : 0.36;
}
// Dokunulmazlık arka arkaya tam süreyle verilmez: kısa ara ile gelen ikinci pay küçülür
export function bagisik(t) { const k = G.time - (P.bgT ?? -9) < DG.BEK.yorgun ? DG.BEK.yorgunK : 1, s = t * k; P.bgT = G.time + s; return s; }
function potion() {
  if (P.state === 'dead' || S.potions < 1 || P.cd.potion > 0 || P.hp >= P.max) { TU.olmaz('potion'); return A.play('no'); }
  S.potions--; P.psn = 0; P.cd.potion = DG.BEK.iksir; P.drink = 0.6; heal(P.max * 0.45); A.play('potion'); fx.spark(P.x, 1, P.z, '#7dffa0', 18, 1.6, 0.18, 3, 0.8, 1);
}
export function heal(n) { n = Math.round(min(n, P.max - P.hp)); if (n > 0) { P.hp += n; fx.text(P.x, 2, P.z, '+' + n, 'sifa', 24); } }

// ---------- Oyuncu ----------
// Vuruş dizileri silah türüne göre silah.js içinde
const goS = (s, x = {}) => { if (s === 'bash' || s === 'spin' || s === 'ult') P.syt = [s, G.time]; P.state = s; P.t = 0; P.did = 0; Object.assign(P, x); }, foes = () => G.enemies.filter((e) => e.st !== 'dead' && !e.inv && !e.bag);
export { foes };

// Yön yardımı tek yaratığa kilitlenmez: menzildeki sürüyü en iyi kapsayan yönü seçer.
// Çubuk itiliyorsa yön oyuncunundur, yardım yalnızca küçük bir düzeltme yapar. Son vurulmayan yaratıklar öncelik kazanır.
// Fareyle vururken yön, imlecin yerdeki izdüşümüdür
const cRay = new T.Raycaster(), cPl = new T.Plane(new T.Vector3(0, 1, 0)), cV = new T.Vector3();
function cursorDir() { cPl.constant = -H(P.x, P.z) - 0.6; cRay.setFromCamera({ x: I.mx / vw * 2 - 1, y: 1 - I.my / vh * 2 }, cam); return cRay.ray.intersectPlane(cPl, cV) && hypot(cV.x - P.x, cV.z - P.z) > 0.3 ? atan2(cV.x - P.x, cV.z - P.z) : null; }
function aim(reach = 4.8, r = 2.4, ang = 2.7) {
  if (P.W.uzak) return aimFar(P.W.erim + 3);
  const c = I.mouse ? cursorDir() : null, m = c !== null || hypot(I.x, I.z) > 0.2; if (m) P.dir = c ?? atan2(I.x, I.z); P.aimD = 9; if (!settings.assist) return;
  const L = []; for (const e of foes()) { const d = hypot(e.x - P.x, e.z - P.z) - e.c.r, a = atan2(e.x - P.x, e.z - P.z), o = abs(angD(a, P.dir)); if (d < reach && !(m && o > 1.25)) L.push({ e, d, a, o }); }
  if (!L.length) return; const N = L.filter((q) => q.d < r), h = ang / 2;
  if (!N.length) { let b = L[0]; for (const q of L) if (q.d + q.o * 1.2 < b.d + b.o * 1.2) b = q; P.dir = b.a; P.aimD = b.d; return; }
  const C = N.map((q) => q.a); for (let i = 0; i < N.length; i++) for (let k = i + 1; k < N.length; k++) C.push(N[i].a + angD(N[k].a, N[i].a) / 2);
  let best = P.dir, bs = -1e9; for (const c of C) { let v = -abs(angD(c, P.dir)) * (m ? 1.1 : 0.12); for (const q of N) { const o = abs(angD(q.a, c)); if (o < h) v += (1 - 0.45 * o / h) * (1.4 - 0.4 * max(0, q.d) / r) * (q.e.c.big ? 1.6 : G.time - (q.e.hitT ?? -9) > 1.1 ? 1.6 : 1); } if (v > bs) { bs = v; best = c; } }
  P.dir = best; P.aimD = 0;
}
// Yay ve asa: yön en yakın tehlikeye döner, çubuk yalnızca yürütür. Fareyle nişan imlecin yönündedir
function aimFar(reach) { const c = I.mouse ? cursorDir() : null; if (c !== null) P.dir = c; const e = settings.assist || c !== null ? HM.nisan(reach, c ?? P.dir, c !== null) : null; P.tgt = e; P.aimD = 0; if (e) P.dir = atan2(e.x - P.x, e.z - P.z); else if (c === null && hypot(I.x, I.z) > 0.2) P.dir = atan2(I.x, I.z); }
// Kılıçta diziyi kesmeden sürdüren savaşçı hızlanır (akış). Başka hızlandırmalar da buradan geçer
const hizla = (a, k) => (k === 1 ? a : { ...a, dur: a.dur * k, hit: a.hit * k });
function act(a) {
  const W = P.W;
  // Attan inerek saldırı: koşarken inilirse sıçrayıp ağır vuruşla iner
  if (P.at && P.at.s !== 'off') { const run = BN.mounted() && (P.at.m || 0) > 0.5 && (a === 'atk' || a === 'heavy'); BN.off(run); if (run) { aim(6, W.agir.r, W.agir.ang); goS('atk', { a: { ...W.agir, dur: 0.72, hit: 0.32, fin: true, mul: W.agir.mul * (BN.bond() >= 5 ? 2 : 1.25) } }); P.combo = 0; return true; } }
  if (a === 'dodge') {
    if (P.cd.dodge > 0) return false; if (P.nef < 1) { if (P.bufT < 0.05) TU.olmaz('dodge'); return false; } P.nef--; const m = hypot(I.x, I.z) > 0.2; P.roll = m ? atan2(I.x, I.z) : P.dir; if (m) P.dir = P.roll;
    P.cd.dodge = DG.BEK.ara; goS('dodge', { perf: false, bgS: bagisik(DG.BEK.kacis) }); A.play('dodge'); fx.spark(P.x, 0.15, P.z, '#b9a37c', 7, 2.4, 0.22, 1, 0.4, 2); return true;
  }
  if (a === 'atk') {
    const n = P.comboT > 0 ? P.combo % W.dizi.length : 0, q = W.dizi[n]; if (!n) { if (W.akis && G.time - (P.akT ?? -9) < 1) P.akis = min(2, (P.akis || 0) + 1); else P.akis = 0; if (P.akis) fx.text(P.x, 2.3, P.z, P.akis > 1 ? 'Akış II' : 'Akış', '#cfe6ff', 13); }
    aim(max(4.8, q.r + 1.8), q.r, q.ang); P.combo = n + 1; goS('atk', { a: hizla(q, (1 - 0.08 * (P.akis || 0)) * SF.hizK()) }); if (W === TIP.yay) A.play('draw'); return true;
  }
  if (a === 'heavy') { const av = IF.hazir(); if (av && IF.basla(av)) return true; const h = W.agir, f = P.comboT > 0 && P.combo >= 2; aim(max(4.8, h.r + 1.4), h.r, min(3, h.ang)); goS('atk', { a: hizla(f ? { ...h, dur: h.dur * 0.77, hit: h.hit * 0.62, fin: true } : h, SF.hizK()) }); P.combo = 0; P.akis = 0; if (W === TIP.yay) A.play('draw'); if (!f) fx.spark(P.x, 1.7, P.z, '#ffd27a', 6, 1.2, 0.14, 1, 0.4, 0); return true; }
  const k = SF.yetenek(a), ozel = SF.benim(); if (!k) return true; if (S.lvl < k.lvl) { UI.toast(`${k.name} ${k.lvl}. seviyede açılır`); A.play('no'); return true; }
  if (a === 'ult') { if (P.ult < 100) { UI.toast('Nihai yetenek henüz dolmadı'); TU.olmaz(a); A.play('no'); return true; } P.ult = 0; P.cd.ult = DG.BEK.ultAra; if (ozel) { aim(9, 3, 2); SF.basla(a); fx.topla(P.x, P.z, 4.2, S.sinif === 'okcu' ? '#ffcf6a' : '#6fa8ff', 0.6); goS('yet'); if (S.sinif === 'okcu') A.play('draw'); return true; } goS('ult'); fx.topla(P.x, P.z, 6.4, '#8f5bff', 0.45); fx.rune(P.x, P.z, 6, '#a24bff', 1.35); fx.rune(P.x, P.z, 3, '#6fb8ff', 1); A.play('ult'); return true; }
  // Bekleme bitmek üzereyse basış unutulmaz, süre dolunca kendiliğinden işler
  const [enj, bek] = YT.bedel(a, k); if (P.cd[a] > 0 && P.cd[a] < P.bufT && P.en >= enj) return false;
  if (P.cd[a] > 0 || P.en < enj) { A.play('no'); TU.olmaz(a); if (P.en < enj) { UI.toast('Enerji yetersiz'); UI.enerji(); } return true; }
  P.en -= enj; P.cd[a] = bek * max(DG.BEK.enAz, (1 - ST.cdr / 100) * (S.tree.mas >= 6 ? 0.8 : 1)); if (ozel) { if (a !== 'bash' || S.sinif === 'okcu') aim(9, 3, 2); SF.basla(a); goS('yet'); A.play('skill'); return true; } if (a === 'bash') aim(6, 1.2, 1.2); goS(a); A.play('skill'); return true;
}
// Hasar yöne göre yayılır: tam karşıdaki %100, yayın kenarındaki yaklaşık %55 alır
export function strike(a, x = P.x, z = P.z) {
  const L = [], h = a.ang / 2 + 0.15; for (const e of foes()) { const dx = e.x - x, dz = e.z - z, d = hypot(dx, dz) - e.c.r, o = abs(angD(atan2(dx, dz), P.dir)); if (d < a.r && (a.ang > 6 || d < 0.2 || o < h)) L.push([e, a.ang > 6 ? d : o, a.ang > 6 ? 1 : 1 - 0.45 * min(1, o / h)]); }
  L.sort((p, q) => p[1] - q[1]).forEach(([e, , k], n) => hitEnemy(e, k < 1 ? { ...a, mul: a.mul * k } : a, n)); return L.length;
}
export function hitEnemy(e, a, nth = 0) {
  const from = atan2(P.x - e.x, P.z - e.z), front = abs(angD(from, e.dir)) < 1.15, sx = sin(from), sz = cos(from); let mul = a.mul * (1 + S.tree.off * DG.VUR.dal) * (P.fury > 0 ? 1.3 : 1) * rnd(0.93, 1.07); if (!nth) { G.foe = e; G.foeT = 5; } e.hitT = G.time; const el = a.el === undefined ? P.el : a.el, W = P.W, sirt = W.arka && !a.uz && abs(angD(from, e.dir)) > 1.9;
  mul *= EL.once(e, a, el) * KP.vurus(a); if (sirt) mul *= W.arka; const crit = random() * 100 < ST.crit + (W.crit || 0) + SF.kritK() + (sirt ? 10 : 0); if (crit) mul *= DG.VUR.krit + (S.tree.off >= 6 ? DG.VUR.kritDal : 0) + ST.cd / 100; if (e.c.elite || e.c.boss || e.th) mul *= 1 + ST.el / 100; if (e.st === 'stun') mul *= 1.2; if (a.yk && e.yan > 0) mul *= 1.4; mul *= KR.vurus(e); { const q = HU.vur(e, a, front, nth); if (!q) return; mul *= q; } if (e.ln) mul *= LN.vur(e, a); if (e.c.boss) mul *= AV.vurusK(); if (e.c.big) mul *= HZR.kararV(e); mul *= (1 + (S.hc[e.k] || 0) * 0.02) * ZN.avGucu(ST, e); const hx = e.x + sx * e.c.r * 0.7, hz = e.z + sz * e.c.r * 0.7, hy = min(1.5, e.c.h * 0.5);
  if (e.k === 'guard' && front && !a.heavy && !a.brk && !a.fin && !a.kir && !a.uz && (e.st === 'chase' || e.st === 'idle')) { e.hp -= 1; e.aggro = 6; A.hit('armor', e.x, e.z, false, nth); fx.flash(hx, 1, hz, '#ffe9b0', 1.1); fx.spark(hx, 1, hz, '#ffe9b0', 8, 3, 0.1); fx.text(e.x, 2, e.z, 'BLOK', 'blok', 24); e.kx = -sx * 2; e.kz = -sz * 2; return; }
  const dmg = max(1, Math.round(ST.atk * mul * (1 - min(0.35, max(0, e.lvl - S.lvl) * 0.05)))), strong = crit || a.heavy || a.fin; e.hp -= dmg; HU.yedi(e, dmg); BS.yedi(e, dmg); if (ST.ls && e.k !== 'dummy' && P.hp < P.max) { const n = min(dmg * ST.ls / 100, P.lsB ?? P.max, P.max - P.hp); P.hp += n; P.lsB = (P.lsB ?? P.max * DG.BEK.emEn) - n; } e.flash = 0.11; e.aggro = 7; e.fl = strong ? 1.4 : 1; e.hitD = angD(from, e.dir);
  P.en = min(100, P.en + (a.noen || nth ? 0 : 4)); if (e.k !== 'dummy') P.ult = min(100, P.ult + (S.lvl >= 4 ? (a.noult || P.cd.ult > 0 ? 0 : DG.BEK.ult * a.mul * (S.tree.mas >= 10 ? 1.4 : 1)) : 0));
  // Vuruş hissi: yüzeye göre ses, kısa donma, yön boyunca savrulan parçacık ve parıltı
  if (nth < 3) { A.hit(e.c.mat, e.x, e.z, strong, nth, P.wid, { tek: crit ? 'crit' : a.fin || a.heavy ? 'son' : null, el, uz: a.uz });
    // Yaratık her darbede değil, ağır darbede ya da yarım saniyede bir bağırır
    if (e.k !== 'dummy' && e.hp > 0 && (strong || G.time > (e.cryT || 0))) { e.cryT = G.time + 0.55; cry(e, 'hurt'); } }
  vib(strong ? 28 : 12); // Sıradan vuruşta kamera ve zaman hiç oynamaz; yalnızca ağır ve bitirici vuruş kısa, yumuşak bir itme verir
  if (a.heavy || a.fin) { if (!nth) { G.slow = max(G.slow, 0.045); G.slowK = 0.4; G.kick = [-sx * 0.3, -sz * 0.3]; } G.shake = max(G.shake, 0.24); }
  fx.flash(hx, hy, hz, crit ? '#fff0a0' : el ? EL.EL[el].c : izRengi(P.gid), strong ? 2.1 : 1.3); fx.spark(hx, hy, hz, e.c.blood, strong ? 16 : 9, 1.8, 0.17, 2.6, 0.45, 11, -sx * 4.5, -sz * 4.5); if (el && nth < 4) suste(() => fx.spark(hx, hy, hz, EL.EL[el].c, strong ? 12 : 5, el === 'simsek' ? 7 : 3.2, el === 'ates' ? 0.26 : 0.15, el === 'ates' ? 3.4 : 2, el === 'buz' ? 0.6 : 0.4, el === 'ates' ? -1.5 : 8)); fx.spark(hx, hy, hz, '#ffc24a', strong ? 9 : 4, 5, 0.08, 2, 0.25, 6);
  crit ? fx.text(e.x, e.c.h + 0.25, e.z, dmg, 'krit', nth ? 32 : 42, { ust: nth ? '' : 'KRİTİK' }) : fx.text(e.x, e.c.h + 0.1, e.z, dmg, 'vur', a.heavy || a.fin ? 31 : 25);
  if (e.k !== 'dummy' && !e.th) { EL.sonra(e, a, el, dmg, nth); KR.vurdu(e, crit); if (P.yuk > 0 && a.uz && !a.noen && !nth && e.st !== 'dead') EL.carp(e, dmg, false); } if (e.st === 'dead') return;
  if (e.k === 'dummy') { if (G.tut) G.tut[a.heavy ? 'heavy' : 'atk'] = (G.tut[a.heavy ? 'heavy' : 'atk'] || 0) + 1; return; }
  if (e.th) { if (!e.kuk && e.hp > 0 && e.th.length && e.hp < e.max * e.th[0]) { e.th.shift(); cagir(e); } if (e.hp <= 0) kill(e, a); return; }
  if (e.hp <= 0) return kill(e, a); const kb = (a.uz ? (a.heavy || a.fin ? 5 : 1.1) : a.heavy ? 9 : a.fin ? 8 : a.push ? 4.5 : 2.6) * (e.don > 0 ? 0 : 1) / (e.c.big ? 7 : e.c.solid ? 2.6 : 1); e.kx = -sx * kb; e.kz = -sz * kb; e.poise += (a.brk ? 6 : a.heavy ? 5 : a.fin ? 3 : a.uz ? 0.7 : 1) * (a.kir ? 1.7 : 1); if (e.don > 0) return;
  if (e.sers && e.st === 'stun') return;
  if (e.c.big) { if (e.poise > IF.sinir(e) && e.st !== 'stun') IF.bozul(e, 3); }
  else if (IF.sars(e, (a.brk ? 5 : a.heavy ? 4.5 : a.fin ? 3 : a.uz ? 0.9 : 1) * (a.kir ? 1.6 : 1) * (nth ? 0.7 : 1))) return;
  else if (e.c.solid) { if (a.heavy || a.brk) stun(e, 1.1); else if (e.poise > 9) stun(e, 0.8); }
  else if (a.fin || a.heavy) { stun(e, 1.15); e.down = true; e.vy = 5.6; e.y = max(e.y, 0.01); } else if (a.brk) stun(e, 1.7); else if (e.st !== 'wind' && e.st !== 'act' && e.st !== 'stun' && G.time > (e.armT || 0)) { stun(e, 0.24); e.armT = G.time + 1.5; e.cd = min(e.cd, 0.3); }
}
// Dikilitaş ve yarık, canı azaldıkça canavar çağırır
export function cagir(e) { A.play('slam', e.x, e.z); G.shake = 0.4; fx.ring(e.x, e.z, 6, '#b88aff', 0.6); UI.toast(e.c.cagri || `${e.c.name} canavar çağırdı!`); const n = 3 + (e.lvl > 6); for (let i = 0; i < n; i++) { const t = random() * 6.3; spawnMinion(e.mob, max(1, e.lvl - 1), e.x + cos(t) * 3.4, e.z + sin(t) * 3.4); } }
// Aynı türün her üyesi biraz pes ya da tiz bağırır
const cry = (e, a) => A.mob(e.k, a, e.x, e.z, e.vp ??= (0.9 + (abs(e.hx * 7.3 + e.hz * 3.1) % 1) * 0.2) * (e.minion && !e.run ? 1.06 : 1), e.c.big);
const elOf = (e) => (e.k === 'imp' || e.k === 'lord' || e.k === 'cehennem' ? 'fire' : e.c.fx === 'don' || e.k === 'skelm' ? 'ice' : e.c.fx === 'zehir' || e.k === 'spider' || e.k === 'queen' ? 'poison' : 'magic');
const slamOf = (h) => { const k = D.SOY[h.src.k] || h.src.k; return h.fire ? 'fire' : h.ice || k === 'iceg' || k === 'warden' ? 'iceslam' : h.pool || k === 'toad' || k === 'king' ? 'splat' : k === 'golem' ? 'debris' : k === 'root' || k === 'boss' ? 'vines' : 'slam'; };
export function stun(e, t) { if (e.kuk) OT.sersem(e, t); cancel(e); e.st = 'stun'; e.t = 0; e.dur = t; e.poise = 0; e.down = false; }
function cancel(e) { e.hop = 0; for (const h of G.hazards) if (h.src === e && h.bound) { fx.end(h.fx); h.dead = true; } }
export function kill(e, a = {}) {
  if (e.kuk) return OT.olecek(e); // başka oyuncunun yürüttüğü yaratığın ölümüne o karar verir
  cancel(e); OT.oldu(e); (a.ort && e.k === 'boszirh' ? HU.birak(e) : HU.oldu(e)); LN.oldu(e); BS.oldu(e); KL.oldu(e); e.st = 'dead'; e.t = 0; e.hp = 0; S.kills++; cry(e, 'die'); A.yendi(e.x, e.z, e.c.big); const f = atan2(P.x - e.x, P.z - e.z), kb = e.c.big ? 0 : a.fin || a.heavy ? 11 : 7; e.kx = -sin(f) * kb; e.kz = -cos(f) * kb; e.vy = e.c.big ? 0 : a.fin || a.heavy ? 6 : 3.6; e.y = max(e.y || 0, 0.01); e.spin = rnd(-1, 1); e.dir = f;
  e.olR = EL.EL[a.el || P.el]?.c || izRengi(P.gid); fx.iz(e.x, e.z, e.olR); fx.spark(e.x, 0.8, e.z, e.c.blood, e.c.big ? 60 : 16, 3.5, 0.2, 3, 0.8, 5); fx.sus(() => { fx.spark(e.x, 0.7, e.z, e.olR, e.c.big ? 34 : 8, 2.6, 0.17, 3.6, 0.9, 1.5); if (e.c.big) { fx.topla(e.x, e.z, 5, e.olR, 0.5); fx.flash(e.x, 1.2, e.z, e.olR, 7); fx.scar(e.x, e.z, 3.4, 7); } }); if (e.c.big) { if (!a.inf) { G.slow = 0.35; G.slowK = 0.2; G.shake = 0.7; } fx.ring(e.x, e.z, 6, '#ffd76a'); A.play('slam'); }
  // Av serisi: sekiz saniye ara vermeden yenilen her yaratık deneyimi %1 artırır, en çok %15
  { const q = (G.seri ??= { n: 0, t: 0 }); q.n = G.time - q.t < 8 && q.t <= G.time ? q.n + 1 : 1; q.t = G.time; if (q.n === 3 || (q.n > 4 && q.n % 5 === 0)) { fx.text(P.x, 2.6, P.z, 'x' + q.n, YZ.kademe(q.n), min(46, 34 + q.n * 0.6), { alt: `+%${min(15, q.n)} deneyim` }); if (q.n > (S.stat.seri || 0)) S.stat.seri = q.n; } }
  const sm = G.seri.n > 2 ? 1 + min(15, G.seri.n) / 100 : 1;
  gainXp(e.minion && !e.run ? Math.round(D.mobXp(e.k, e.lvl) / 2) : Math.round(D.mobXp(e.k, e.lvl) * sm * (e.xpM || 1) * (G.gece ? 1.1 : 1) * DG.geride(S.lvl - e.lvl)), e); drop(e);
  if (e.c.boss) { G.hazards.forEach((h) => { h.dead = true; fx.end(h.fx); }); G.slow = 1.1; G.slowK = 0.25; if (!a.inf) G.shake = 1; UI.boss(null); G.bossT = S.time - (G.boss0 || S.time); if (e.k === 'boss' && !S.shards) { S.shards = 1; UI.banner('Yeşil Kristal', 'Yedi parçanın ilki sende'); } }
  if (e.az) { S.stat.az = (S.stat.az || 0) + 1; QS.did('az'); fx.ring(e.x, e.z, 4.5, e.az.c, 0.8); A.play('rare'); }
  YD.payAl(e); KR.yendi(e); TR.yendi(e); YB.yendi(e); QS.onKill(e); if (e.minion) return; S.kc[e.k] = (S.kc[e.k] || 0) + 1; if (S.krr[e.k]) delete S.krr[e.k]; const hl = D.HUNTS[e.k], ti = S.hc[e.k] || 0; if (hl && S.kc[e.k] === D.HUNT[ti]) { UI.toast(`Av hedefi doldu: ${e.c.name}. Ödülü Av penceresinden al.`, 3600); UI.sync(); }
}
export function claim(k) { const i = S.hc[k] || 0; if (i >= D.HUNT.length || (S.kc[k] || 0) < D.HUNT[i]) return; const p = D.huntPay(k, i, D.HUNTS[k]); S.hc[k] = i + 1; QS.pay(p, 'Av ödülü'); if (i === 2) KR.ver(k); UI.sync(); save(); }
export function gainXp(n, at) {
  if (at && ST.xp) n = max(1, Math.round(n * (1 + ST.xp / 100))); if (at) n = Math.round(n * DY.kat('xp')); // süren etkinlik
  // Dinlenmiş savaşçı avdan daha çok öğrenir; pay bitince olağan hıza döner
  if (at && S.din > 0 && S.lvl < D.CAP) { const q = min(S.din, Math.ceil(n * DG.DIN.kat)); S.din -= q; n += q; }
  if (S.lvl >= D.CAP) { S.xp += n; if (at) fx.text(at.x, at.c.h + 0.5, at.z, `+${n} DP`, '#b8a0ff', 15); const q = US.gerek(); if (S.xp >= q) { S.xp -= q; const yeni = S.par < US.TAVAN; if (yeni) S.par++; S.dust += 3; restat(); A.play('level'); G.lvT = 1.2; fx.ring(P.x, P.z, 5, '#c9a4ff', 0.8); UI.banner(`Ustalık ${S.par}`, yeni ? `${S.par <= 50 ? 'Can ve saldırı %1 arttı, ' : ''}bir ustalık puanı kazandın` : '+3 kristal tozu'); UI.sync(); } return; } S.xp += n; if (at) fx.text(at.x, at.c.h + 0.5, at.z, `+${n} DP`, '#b8a0ff', 15); let up = false;
  while (S.lvl < D.CAP && S.xp >= D.xpNeed(S.lvl)) { S.xp -= D.xpNeed(S.lvl); S.lvl++; S.pts++; up = true; }
  if (up) { QS.seviye(); restat(); P.hp = P.max; P.en = 100; A.play('level'); G.lvT = 1.2; fx.ring(P.x, P.z, 5, '#ffd76a', 0.8); fx.ring(P.x, P.z, 3, '#fff4c0', 0.5); fx.spark(P.x, 0.4, P.z, '#ffd76a', 60, 2.2, 0.18, 8, 1.1, 5); const k = Object.values(SF.yetenekler()).find((s) => s.lvl === S.lvl); UI.banner(`Seviye ${S.lvl}`, k ? `Yeni yetenek açıldı: ${k.name}` : 'Bir yetenek puanı kazandın'); UI.sync(); }
}
// Savunma, vuranın seviyesine göre değer kaybeder: eski zırh ileride yetmez
export const dr = (l = S.lvl) => { const k = 95 + l * 9; return k / (k + ST.def * 2.3); };
// how: yaranın sesi (diş, kılıç, ok, ateş...)
export function hurt(dmg, x, z, src, how = 'blunt') {
  if (P.state === 'dead' || P.inv > 0 || G.mode !== 'play') return false; if (src?.hayal) { HU.kir(src); return false; } /* yansımanın vuruşu boştur */ if (src?.kuk) src.katki = 1;
  if (P.state === 'dodge' && P.t < P.bgS) {
    if (!P.perf) { P.perf = true; const tam = G.time > (P.pfT || 0); if (tam) { P.pfT = G.time + DG.BEK.kusursuz; P.en = min(100, P.en + 18); } P.ult = min(100, P.ult + (S.lvl >= 4 ? 6 : 0)); QS.stat('dodge'); KR.kacti(); fx.text(P.x, 2.1, P.z, 'KAÇINDIN', 'kacin', 30); A.play('perfect'); G.slow = 0.22; G.slowK = 0.45; if (tam && S.tree.mas >= 3) for (const k of ['bash', 'spin']) P.cd[k] = max(0, P.cd[k] - 2); }
    return false;
  }
  if (P.state === 'inf' || G.tame) return false; const ZS = P.state === 'yet' && P.yt.a === 'ult' ? 'ult' : P.state, zrh = DG.BEK.zirh[ZS]; if (zrh) dmg *= zrh; if (KR.cevir(src)) return 'parry'; if (P.buzz > 0 && src && !src.c.big) src.usu = max(src.usu || 0, 3); const a = atan2(x - P.x, z - P.z); if (!G.auto) BN.hit(); if (src) { G.foe = src; G.foeT = 5; }
  if (P.state === 'block' && abs(angD(a, P.dir)) < 1.45) {
    P.dir = a; fx.spark(P.x + sin(a) * 0.6, 1, P.z + cos(a) * 0.6, '#cfe8ff', 14, 4, 0.13); fx.flash(P.x + sin(a) * 0.6, 1, P.z + cos(a) * 0.6, '#cfe8ff', 1.6);
    if (P.t < 0.24 && P.kb) { A.play('parry'); QS.stat('parry'); fx.text(P.x, 2.1, P.z, 'KUSURSUZ BLOK', 'blok', 30); P.en = min(100, P.en + 22); G.slow = 0.14; G.slowK = 0.1; G.shake = 0.25; fx.ring(P.x, P.z, 2.6, '#8fd6ff'); if (S.tree.def >= 3) heal(P.max * 0.08); if (src && !src.c.big) stun(src, 1.6); else if (src) src.poise += 9; return 'parry'; }
    A.guard(how, S.eq.shield == null || itemOf(S.eq.shield)?.id === 'tahta_kalkan'); vib(20); G.shake = max(G.shake, 0.14); { const fr = S.tree.def >= 6; dmg *= fr || P.en >= 10 ? SF.blokK() : 0.6; if (!fr) P.en = max(0, P.en - 10); } fx.text(P.x, 2.1, P.z, 'BLOK', 'blok', 24);
  } else { P.hit = 0.25; A.wound(how, x, dmg * dr(src?.lvl) / P.max); vib(40); G.shake = max(G.shake, 0.26); UI.hurt(); fx.flash(P.x + sin(a) * 0.3, 1.1, P.z + cos(a) * 0.3, '#ff8a70', 1.5); fx.spark(P.x, 1.1, P.z, '#d8402c', 9, 2, 0.14, 2.4, 0.4, 10, -sin(a) * 3, -cos(a) * 3); if (G.auto) { P.vx = -sin(a) * 1.2; P.vz = -cos(a) * 1.2; } else { if (P.state !== 'atk' && !zrh) goS('hit'); const it = zrh ? 1.5 : 5; P.vx = -sin(a) * it; P.vz = -cos(a) * it; } } // yolda yürürken yara yürüyüşü kesmez
  if (how === 'fire') dmg *= EL.sonuk(P); // yağmurda ve suda alev güçsüzdür
  dmg = max(1, Math.round(dmg * dr(src?.lvl) * (1 - S.tree.def * 0.03) * (1 - ST.dr / 100) * YT.guard() * HZR.hasarK(src) * HZR.kararA(src) * (src?.c.boss ? AV.zirhK() : 1) * rnd(0.92, 1.08))); { const q = YT.em(dmg); if (q < dmg) fx.text(P.x, 2.25, P.z, 'EMİLDİ', 'blok', 20); dmg = q; } P.hp -= dmg; P.inv = 0.35; if (dmg > 0) fx.text(P.x, 1.9, P.z, '-' + dmg, 'yara', 28); KR.yaralandi(src);
  if (src?.c.fx === 'zehir' && P.state !== 'block' && !KR.zehirsiz()) { P.psn = 4; P.psd = dmg * 0.09; } if (src?.c.fx === 'don' && P.state !== 'block') { if (!(P.sl > 0)) fx.text(P.x, 2.3, P.z, 'DONDU', '#9fe4ff', 16); P.sl = MV.kar(P.x, P.z) > 0.4 ? 2.2 : 1.6; }
  if (P.hp <= 0 && S.tree.def >= 10 && S.time > (P.save || 0)) { P.save = S.time + 120; P.hp = Math.round(P.max * 0.35); P.inv = 1.6; fx.ring(P.x, P.z, 5, '#ffd76a', 0.8); fx.text(P.x, 2.4, P.z, 'DİRENDİN', 'seri', 30); A.play('level'); return true; }
  if (P.hp <= 0) dus(); return true;
}
/** Zırhın kesmediği ezici darbe: en çok canın bir payı kadar. Kaçınma ve blok işlemez, yalnız kalkan emer */
export function ezici(pay, src) {
  if (P.state === 'dead' || G.mode !== 'play') return; if (src) { G.foe = src; G.foeT = 5; } const n = YT.em(Math.round(P.max * pay)); P.hp -= n; P.hit = 0.3; UI.hurt(); vib(60); G.shake = max(G.shake, 0.6); fx.text(P.x, 2, P.z, '-' + n, 'yara', 34); fx.flash(P.x, 1, P.z, '#ff7050', 3); A.wound('blunt', P.x, pay); if (P.hp <= 0) dus(); else if (P.state !== 'inf') goS('hit');
}
function dus() { { UI.azim(HZR.dustu()); P.hp = 0; G.auto = null; goS('dead'); OT.cekil(); S.deaths++; A.play('dead'); G.slow = 0.6; G.slowK = 0.3; G.deadT = 1.5; UI.boss(null); } }
export function clearField() { for (const h of G.hazards) fx.end(h.fx); G.hazards.length = 0; for (const s of G.shots) scene.remove(s.m); G.shots.length = 0; HM.temizle(); EL.temizle(); YT.temizle(); SF.temizle(); for (const e of [...G.enemies]) if (e !== G.dummy && e.st !== 'dead') sleep(e); G.mobs = G.mobs.filter((e) => !e.minion); G.foe = null; G.pools.length = 0; UI.boss(null); actT = 0; }
/** Arkadaş kaldırdı: düştüğü yerde, canının bir bölümüyle ayağa kalkar */
export function kalk(k = 0.4) { if (P.state !== 'dead') return false; P.hp = Math.round(P.max * k); P.en = 60; P.psn = P.sl = 0; goS('idle'); P.inv = 2.2; G.mode = 'play'; fx.ring(P.x, P.z, 4, '#8dffa8', 0.8); fx.spark(P.x, 0.3, P.z, '#8dffa8', 40, 2, 0.18, 6, 1, 4); A.play('level'); UI.sync(); return true; }
export function respawn() { G.auto = null; UI.auto(false); QS.reset(); BN.clear(); YD.clear(); P.psn = P.sl = P.ruz = P.goz = P.yuk = P.buzz = 0; [P.x, P.z] = D.SHRINES[S.cp]; P.z += 1.8; P.hp = P.max; P.en = 100; S.potions = max(S.potions, POT); goS('idle'); P.inv = 1.5; camP.set(P.x, H(P.x, P.z), P.z); clearField(); G.mode = 'play'; UI.sync(); save(); }
// Sunaklar arası yolculuk
export function travel(i) { if (!S.shr.includes(i) || P.state === 'dead') return; if (G.enemies.some(pesinde)) return UI.toast('Savaştayken yolculuk edemezsin'); if (G.run || G.ev?.npc || G.ev?.ward) return UI.toast('Önce süren görevi bitir'); return git(i); }
// Sunağın yanına taşır; koşulları çağıran denetler
export function git(i) { const [x, z] = D.SHRINES[i]; fx.ring(P.x, P.z, 3, '#8fd6ff'); BN.clear(); YD.clear(); P.x = x; P.z = z + 1.8; collide(P, P.r); P.dir = 0; goS('idle'); G.auto = null; camP.set(P.x, H(P.x, P.z), P.z); clearField(); A.play('portal'); fx.ring(P.x, P.z, 4, '#8fd6ff', 0.8); fx.spark(P.x, 0.4, P.z, '#8fd6ff', 40, 1.6, 0.18, 6, 1, 3); save(); return true; }
export function travelTo(x, z) { BN.clear(); YD.clear(); P.x = x; P.z = z; P.dir = PI; goS('idle'); G.auto = null; G.near = null; camP.set(x, H(x, z), z); W.sx = null; actT = 0; fx.ring(x, z, 4, '#c08aff', 0.8); fx.spark(x, 0.4, z, '#c08aff', 40, 1.6, 0.18, 6, 1, 3); save(); }
// Dövüşmeyen figür: yaratık modeliyle duran biri (Aldric gibi). Adımını çağıran yer oynatır
export function figur(k, x, z, dir) { const e = mobData(k, 1, x, z); e.st = 'idle'; e.dir = dir; wake(e); G.enemies.splice(G.enemies.indexOf(e), 1); return e; }
export const figurAdim = (e, dt) => animEnemy(e, dt);
export const healBy = (n) => heal(n);
// Göreve otomatik yürüme: yol bulma haritasını izler, dokunuşla iptal olur
export function autoGo(to) { if (!to || !Number.isFinite(to[0]) || !Number.isFinite(to[1])) to = null; if (G.mode !== 'play' || G.paused || G.run) return; if (G.auto && !to) { G.auto = null; return UI.auto(false); } const t = to || target(); if (!t) return UI.open('map'); G.auto = { t: 0, x: P.x, z: P.z, s: 0, k: 0, to }; UI.auto(true); A.play('ui'); if (hypot(t[0] - P.x, t[1] - P.z) > 40 && BN.can()) BN.toggle(true); }

// Zeminin etkisi: yokuş yukarı yavaşlatır, yokuş aşağı biraz hızlandırır, sığ su ayağı ağırlaştırır
function footing(dt) {
  const l = hypot(P.mx || 0, P.mz || 0), ux = l > 0.1 ? P.mx / l : sin(P.dir), uz = l > 0.1 ? P.mz / l : cos(P.dir), h = H(P.x, P.z), s = (H(P.x + ux * 0.7, P.z + uz * 0.7) - H(P.x - ux * 0.3, P.z - uz * 0.3)) / 1.0;
  P.slope = (P.slope || 0) + (max(-1, min(1, s)) - (P.slope || 0)) * (1 - exp(-10 * dt)); P.wade = onBridge(P.x, P.z) ? 0 : max(0, -0.5 - h);
  P.gk = (P.slope > 0 ? 1 / (1 + P.slope * 0.75) : 1 - P.slope * 0.12) * (1 - 0.42 * min(1, P.wade / 0.55));
}
// Oyuncuyla dövüşen düşman: gezginlerin avladığı yaratıklar ve uzakta kalanlar sayılmaz
const pesinde = (e) => (e.st === 'chase' || e.st === 'wind' || e.st === 'act') && !e.duel && e.k !== 'dummy' && (e.c.big || hypot(e.x - P.x, e.z - P.z) < 16);
const WALK = 3.5, MARCH = 4.5, HASTE = 1.35;
function updPlayer(dt) {
  P.lsB = min(P.max * DG.BEK.emEn, (P.lsB ?? 0) + P.max * DG.BEK.em * dt); // can çalma saniyede sınırlı bir pay verir
  for (const k in P.cd) P.cd[k] = max(0, P.cd[k] - dt); P.t += dt; P.inv = max(0, P.inv - dt); P.hit = max(0, P.hit - dt); P.comboT = max(0, P.comboT - dt); P.en = min(100, P.en + ST.en * dt * (P.state === 'block' ? 0.3 : 1)); P.nef = min(DG.BEK.hak, (P.nef ?? DG.BEK.hak) + dt / (DG.BEK.nefes * (P.W.kacis ? 0.8 : 1))); P.fury = max(0, (P.fury || 0) - dt); P.sl = max(0, (P.sl || 0) - dt); if (P.sl > 0 && random() < dt * 14) fx.spark(P.x, 1, P.z, '#c8f0ff', 1, 0.6, 0.16, 0.6, 0.6, 1);
  if (P.psn > 0 && P.state !== 'dead') { P.psn -= dt; if ((P.pst = (P.pst || 0) - dt) <= 0) { P.pst = 0.5; const d = max(1, Math.round(P.psd)); P.hp = max(1, P.hp - d); fx.text(P.x, 1.9, P.z, '-' + d, '#a8f04a', 16); fx.spark(P.x, 1, P.z, '#a8f04a', 4, 1, 0.16, 1.6, 0.6, 1); } }
  const calm = !G.enemies.some(pesinde); G.calm = calm ? (G.calm || 0) + dt : 0; if (G.calm > 5 && P.hp < P.max && P.state !== 'dead') P.hp = min(P.max, P.hp + P.max * 0.03 * dt); if (ST.rg && P.state !== 'dead' && P.hp < P.max) P.hp = max(1, min(P.max, P.hp + ST.rg * dt));
  if (P.state === 'dead') return; if (P.buf && (P.bufT -= dt) <= 0) P.buf = null; if (!P.buf && I.held.atk) { P.buf = 'atk'; P.bufT = 0.05; }
  const s = P.state, free = s === 'idle' || s === 'block' || (s === 'atk' && P.t >= P.a.dur * 0.8) || (s === 'atk' && P.buf === 'dodge' && !(P.a.heavy && P.t < P.a.hit && P.t > 0.3)) || (s === 'atk' && P.did && (P.buf === 'bash' || P.buf === 'spin' || P.buf === 'ult')) || ((s === 'spin' || (s === 'yet' && P.yt.a === 'spin')) && P.buf === 'dodge' && P.t > 0.3) || (s === 'hit' && (P.buf === 'dodge' || P.t > 0.24));
  if (P.ag > 0 && P.buf === 'atk') { HU.agKes(); P.buf = null; I.held.atk = false; }
  if (P.buf && P.buf !== 'block' && free) { const b = P.buf; if (act(b)) P.buf = null; }
  HU.oyuncu(dt); if (I.jx || I.jz) turn(); let mx = I.x, mz = I.z, ml = min(1, hypot(mx, mz));
  if (OA.active() && !P.fish) { const v = OA.steer(ml, dt, free, (a) => { if (a === 'potion') potion(); else if (!P.buf) { P.buf = a; P.bufT = 0.2; } }); if (v) { [mx, mz] = v; ml = hypot(mx, mz); } }
  if (G.auto) { if (ml > 0.2) { G.auto = null; UI.auto(false); } else { const a = G.auto, t = a.to ? SE.yonel(a.to) : target(), q = a.to ? null : QS.tracked()?.q; if (!t || (a.to && a.s > 9) || hypot(t[0] - P.x, t[1] - P.z) < (q?.kill && !QS.tracked().s.ok ? 6.5 : 1.3)) { G.auto = null; UI.auto(false); } else { const w = hypot(t[0] - P.x, t[1] - P.z) < 5 ? t : route(t[0], t[1], P.x, P.z); let an = atan2(w[0] - P.x, w[1] - P.z); if ((a.t += dt) > 0.6) { if (hypot(P.x - a.x, P.z - a.z) < 1.2) { a.s++; a.k = 2; } else if (a.k-- <= 0) a.s = 0; a.x = P.x; a.z = P.z; a.t = 0; } if (a.s) an += (Math.ceil(a.s / 2) % 2 ? 1 : -1) * min(2.2, 0.8 + a.s * 0.2); mx = sin(an); mz = cos(an); ml = 1; } } } else UI.auto(false);
  if (G.tame || SE.ucus(dt)) return; const on = BN.riding(); if (on && BN.bond() >= 4) P.gk0 = 1; else P.gk0 = 0;
  const mv = ml > 0.15; footing(dt); if (P.gk0) P.gk = max(P.gk, 0.94); P.jog = (P.jog || 1) + ((G.calm > 3 ? 1.18 : 1) - (P.jog || 1)) * (1 - exp(-2 * dt)); P.war = (P.war || 0) + ((G.calm > 2 ? 0 : 1) - (P.war || 0)) * (1 - exp(-3 * dt));
  // Yaya savaşçı ağır yürür, düşman yakındayken adımlarını sıklaştırır; hız iksiri ikisini de artırır
  let sp = (on ? 6 * BN.factor() * P.jog : WALK + (MARCH - WALK) * P.war) * P.gk * (P.sl > 0 ? 0.62 : 1) * (HU.bagli() ? 0.06 : 1) * (1 + ST.spd / 100) * (!on && S.hiz > 0 ? HASTE : 1) * (on ? 1 : SF.yurK()), vx = 0, vz = 0;
  // Hız anında değil kısa bir ivmeyle değişir; yön değişimleri ve otomatik yürüyüş pürüzsüz akar
  { const q = 1 - exp(-(on ? (mv ? 4.5 : 5.5) : mv ? 17 : 22) * dt), st = P.state === 'idle' || P.state === 'block' || P.state === 'atk' || P.state === 'spin' || P.state === 'yet'; P.mx = (P.mx || 0) + ((mv && st ? mx : 0) - (P.mx || 0)) * q; P.mz = (P.mz || 0) + ((mv && st ? mz : 0) - (P.mz || 0)) * q; if (hypot(P.mx, P.mz) < 0.02) P.mx = P.mz = 0; }
  if (P.state === 'idle' || P.state === 'block') {
    if (I.held.block && P.state !== 'block') { BN.off(); goS('block', { kb: G.time - (P.blE ?? -9) > DG.BEK.blokAra }); G.auto = null; if (settings.assist && !mv) aim(5, 3.5, 2.9); } else if (!I.held.block && P.state === 'block') { if (P.t > 0.26) { P.blE = G.time; goS('idle'); } }
    if (P.state === 'block') { sp *= 0.38; if (G.tut) G.tut.block = (G.tut.block || 0) + dt; }
    vx = P.mx * sp; vz = P.mz * sp; if (mv) { P.dir += angD(atan2(on ? P.mx : mx, on ? P.mz : mz), P.dir) * (1 - exp(-(on ? 9 : 15) * dt)); const w0 = P.walk; P.walk += dt * pace(sp * ml, P.rig); void w0; if (!on && P.adimAt) { P.adimAt = false; A.step(P.state === 'block' ? 0.5 : 1); if (P.wade > 0.06) { fx.splash(P.x, P.z, 0.5 + P.wade); } else if (G.zone?.id !== 'gol' || random() < 0.5) fx.spark(P.x, 0.06, P.z, G.zone?.id === 'buz' ? '#fffffe' : '#a58d66', 2, 0.7, 0.13, 0.8, 0.32, 1); } }
    P.moving = mv ? ml : 0;
  } else P.moving = 0;
  if (P.state === 'atk') {
    const a = P.a, W = P.W; if (a.atis) { const e = P.tgt; if (e && e.st !== 'dead' && e.rig && P.t < a.hit) P.dir += angD(atan2(e.x - P.x, e.z - P.z), P.dir) * (1 - exp(-16 * dt)); if (mv) { const k = a.heavy ? 0.3 : 0.55; vx = P.mx * sp * k; vz = P.mz * sp * k; P.walk += dt * pace(sp * k, P.rig) * (abs(angD(atan2(P.mx, P.mz), P.dir)) > 1.9 ? -1 : 1); } }
    else if (mv && P.t < a.hit) P.dir += angD(atan2(mx, mz), P.dir) * (1 - exp(-7 * dt)); // savururken de çubuk yön verir
    if (a.adim && P.t > a.hit * 0.45 && P.t < a.hit + (a.gec ? 0.13 : 0.05)) { vx = sin(P.dir) * a.adim; vz = cos(P.dir) * a.adim; if (a.gec) P.inv = max(P.inv, 0.12); }
    else if (!a.atis && P.t < a.hit && P.aimD > (a.sap ? 1.8 : 0.9)) { const k = a.fin ? 8 : 5.5; vx = sin(P.dir) * k; vz = cos(P.dir) * k; if (P.aimD < 9) P.aimD -= k * dt; else { vx *= 0.35; vz *= 0.35; } }
    if (!P.sw && P.t >= a.hit - 0.09) { P.sw = 1; if (!a.atis) A.swing(P.wid, a.heavy || a.fin ? 3 : (P.combo + 3) % 4, a.heavy || a.fin); }
    if (!P.did && P.t >= a.hit) {
      P.did = 1; const leg = P.wr >= 4, son = P.combo === W.dizi.length, col = P.el ? EL.EL[P.el].c : izRengi(P.gid); if (a.atis) HM.atis(a); else { HM.vur(a, col); if (a.fin || a.heavy) G.shake = max(G.shake, 0.14); }
      P.comboT = a.heavy || son ? 0 : a.dur + 0.45; if (son) { P.combo = 0; P.akT = G.time + a.dur; }
      if (a.fin && !a.atis && (S.tree.off >= 3 || leg)) { fx.ring(P.x, P.z, 4.4, leg ? col : '#ffc46a', 0.4); strike({ mul: 0.7, r: 3.8, ang: 7, noen: true }); }
    }
    if (P.did && mv && !a.atis) { vx += P.mx * sp * 0.45; vz += P.mz * sp * 0.45; P.walk += dt * pace(sp * 0.45, P.rig); } if (P.t >= a.dur) goS('idle');
  }
  if (P.state !== 'atk' || P.t < 0.05) P.sw = 0;
  if (P.state === 'dodge') { const k = max(0, 1 - P.t / 0.42), v = 14 * (0.35 + k * 0.65); if (P.t < 0.36) { vx = sin(P.roll) * v; vz = cos(P.roll) * v; } if (random() < dt * 40) fx.spark(P.x, 0.6, P.z, '#7fd8ff', 1, 0.4, 0.34, 0.2, 0.3, 0); if (P.t > 0.42) { goS('idle'); if (G.tut) G.tut.dodge = 1; } }
  if (P.state === 'bash' && YT.hucum()) { const h = YT.hucum(); if (!P.did) { P.did = 1; P.hvr = null; } if (P.t > 0.06 && P.t < 0.06 + h) { vx = sin(P.dir) * 16; vz = cos(P.dir) * 16; YT.hucumVur(HM.cizgi, dt); } else if (P.t >= 0.06 + h) { if (P.did < 2) { P.did = 2; YT.hucumSon(strike, stun); } if (P.t > 0.16 + h) goS('idle'); } }
  else if (P.state === 'bash') { if (P.t > 0.08 && P.t < 0.3) { vx = sin(P.dir) * 15; vz = cos(P.dir) * 15; if (!P.did && strike({ mul: 1.8, r: 1.3, ang: 2.4, brk: true })) { P.did = 1; A.guard(); YT.bash(strike, stun); fx.ring(P.x, P.z, 3, '#8fd6ff'); fx.rune(P.x + sin(P.dir) * 0.8, P.z + cos(P.dir) * 0.8, 1.9, '#5a9bff', 0.6); fx.shards(P.x + sin(P.dir) * 1.1, P.z + cos(P.dir) * 1.1, 1, 7, '#6fb0ff', 0.5, 0.6); G.shake = 0.35; P.t = 0.3; } } if (P.t > 0.46) goS('idle'); }
  if (P.state === 'spin') { if (P.rn && P.t < 0.9) { P.rn.m.position.x = P.x; P.rn.m.position.z = P.z; } if (mv) { vx = P.mx * sp * 0.75; vz = P.mz * sp * 0.75; P.walk += dt * pace(sp * 0.75, P.rig); } if (P.did < YT.turns() && P.t > 0.12 + P.did * 0.19) { P.did++; if (P.did === 1) { P.rn = fx.rune(P.x, P.z, 3.3, '#a24bff', 1.05); fx.shards(P.x, P.z, 2.9, 12, '#9a5bff', 0.95, 0.85); } YT.spin(strike({ mul: 0.95, r: 3, ang: 7, noen: true, fin: P.did === YT.turns(), ...YT.alevli() }), strike); fx.slash(P.x, P.z, P.did * 1.7, 3.3, 5.6, 1, '#b478ff', 0, 0.6 + P.did * 0.15, 0.3); A.swing(P.wid, (P.did - 1) % 4, P.did === YT.turns()); } if (P.t > 0.12 + YT.turns() * 0.19) goS('idle'); }
  if (P.state === 'ult') { if (P.t < 0.45) { if (random() < dt * 60) { const a = random() * 6.3; fx.spark(P.x + cos(a) * 2, 0.3, P.z + sin(a) * 2, '#8fe0ff', 1, 0.3, 0.25, 4, 0.5, 0); } } else if (!P.did) { P.did = 1; fx.shards(P.x, P.z, 4.6, 22, '#9a5bff', 1.1, 1.5); fx.shards(P.x, P.z, 2.4, 10, '#9a5bff', 0.9, 1.1); fx.ring(P.x, P.z, 7.5, '#6fd0ff', 0.7); fx.ring(P.x, P.z, 5, '#c9a4ff', 0.5); fx.flash(P.x, 1, P.z, '#bfeaff', 9); fx.scar(P.x, P.z, 4.6, 6); fx.puff(P.x, 0.2, P.z, '#a8946c', 14, 1.6, 5, 0.5, 1.2); fx.spark(P.x, 0.5, P.z, '#9fe0ff', 70, 9, 0.22, 6, 0.8); vib(120); if (S.tree.off >= 10) P.fury = 6; strike({ mul: 6.5, r: 6.2, ang: 7, brk: true, fin: true, noult: true, noen: true }); YT.ult(stun); G.shake = 0.9; heal(P.max * 0.2); } if (P.t > 0.95) goS('idle'); }
  if (P.state === 'inf') { vx = vz = 0; if (IF.sur(dt)) goS('idle'); }
  if (P.state === 'yet') { const [v, k, son] = SF.sur(dt); if (v) [vx, vz] = v; else if (mv && k) { vx = P.mx * sp * k; vz = P.mz * sp * k; P.walk += dt * pace(sp * k, P.rig); } if (son) goS('idle'); }
  if (P.state === 'hit' && P.t > 0.32) goS('idle'); P.vx *= exp(-9 * dt); P.vz *= exp(-9 * dt); if (P.state === 'dodge' || P.state === 'bash') { vx *= P.gk; vz *= P.gk; } P.x += (vx + P.vx) * dt; P.z += (vz + P.vz) * dt;
  for (const e of G.enemies) if (e.st !== 'dead' && P.state !== 'dodge' && !(P.state === 'atk' && P.a.gec) && !(e.fall > 0.4)) { const dx = P.x - e.x, dz = P.z - e.z, d = hypot(dx, dz), m = e.c.r * 0.85 + P.r; if (d < m && d > 0.01) { const o = min((m - d) * min(1, dt * 15), dt * (P.state === 'atk' ? 2.2 : 7)), k = e.c.big || e.c.still || e.c.solid ? 0 : (G.auto ? 0.92 : 0.6) * (DURAN.has(e.st) ? 0.35 : 1); P.x += dx / d * o * (1 - k); P.z += dz / d * o * (1 - k); e.x -= dx / d * o * k; e.z -= dz / d * o * k; } }
  if (WG.sealed && abs(hypot(P.x - D.ARENA[0], P.z - D.ARENA[1]) - D.ARENA[2]) < 1.6 && !(G.gateMsg > 0)) { G.gateMsg = 6; UI.toast('Mühürlü tapınak: önce Taştan Anahtar görevini bitir'); const q = G.auto && (G.auto.to || target()); if (q && hypot(q[0] - D.ARENA[0], q[1] - D.ARENA[1]) < D.ARENA[2]) { G.auto = null; UI.auto(false); } } collide(P, P.r);
}
// Anahtar kareli duruşlar: [zaman, duruş] dizisinde yumuşak geçiş. Eksik eklem temel duruştan gelir
const ez = (q) => q * q * (3 - 2 * q), ZERO = [0, 0, 0];
export function keys(p, t, K) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [t0, a] = K[i], [t1, b] = K[i + 1], q = ez(max(0, min(1, (t - t0) / (t1 - t0)))), o = {};
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = a[n] || p[n] || ZERO, B = b[n] || p[n] || ZERO; o[n] = [0, 1, 2].map((c) => (A[c] || 0) + ((B[c] || 0) - (A[c] || 0)) * q); } return Object.assign(p, o);
}
// Dövüş duruşu: silahınki, üstüne karakterin tavrı. Uzaktan vuranlarda ve mızrakta yalnız gövde ve baş değişir, nişan bozulmaz
const gardOf = (W, V) => { const M = (W.gk ??= new Map()); let g = M.get(V); if (!g) { g = {}; for (const n in W.gard) g[n] = [0, 1, 2].map((i) => W.gard[n][i] || 0); const tam = !W.uzak && !W.tas && !W.sirt; for (const n in V.g) if (tam || n === 'head') g[n] = [0, 1, 2].map((i) => (g[n]?.[i] || 0) + (V.g[n][i] || 0)); if (!tam) { const q = V.g.torso?.[0] || 0; g.torso[0] += q; for (const n of ['armR', 'armL']) if (g[n]) g[n][0] -= q; } if (tam) g.weapon[0] -= (V.g.torso?.[0] || 0) + (V.g.armR?.[0] || 0) + (V.g.foreR?.[0] || 0); M.set(V, g); } return g; };
// Uzun duruşta karakterin kendi hareketi, dövüş bitince silahını silkmesi. Araya bir iş girerse yarıda bırakıp yumuşakça döner
const BUYU = new Set(['kor', 'kristal', 'run']); // öteki karakterlerin bekleyişi gerçek hareket kayıtlarından gelir
function bekleyis(r, W, p, dt, ok) {
  const J = (P.js ??= { t: 0, w: 0, b: 4, j: null, sav: 0 }); if (P.foeK > 0.9) J.sav = 1; ok &&= !BN.riding() && !P.fish && !G.dig && !G.tame && !W.sirt && !(P.drink > 0) && !(P.grab > 0) && G.mode === 'play' && P.hit <= 0;
  if (!ok) J.b = max(J.b, 3.5); else if (!J.j) { if (J.sav) { J.sav = 0; if (silkinir(W) && !P.combo) { J.j = SILK; J.t = 0; } J.b = 6; } else if ((J.b -= dt) <= 0) { J.j = jest(r, W); J.t = 0; J.b = 11 + random() * 9; if (!BUYU.has(J.j.n)) J.j = null; else if (J.j.n === 'run') fx.rune(P.x, P.z, 1.5, '#e8b04a', 3.2); } }
  if (!J.j) return; J.t += dt; J.w += ((ok ? 1 : 0) - J.w) * (1 - exp(-(ok ? 20 : 12) * dt)); if (J.t > J.j.s || (!ok && J.w < 0.04)) { J.j = null; J.w = 0; return; }
  const q = keys({ ...p }, J.t, J.j.K); for (const n in q) if (n !== 'phi') p[n] = [0, 1, 2].map((i) => { const a = p[n]?.[i] || 0; return a + ((q[n][i] || 0) - a) * J.w; });
  if (ok && (J.j.n === 'kor' || J.j.n === 'kristal') && J.t > 0.7 && J.t < 2.8 && random() < dt * 26) { r.off.getWorldPosition(tmp); const k = J.j.n === 'kor'; fx.spark(tmp.x, tmp.y + 0.1 - P.y, tmp.z, k ? pick(['#ff9a3a', '#ffd06a', '#ff5a20']) : pick(['#9fe8ff', '#d8f6ff', '#7fc4ff']), 1, k ? 0.25 : 0.5, k ? 0.13 : 0.09, k ? 1 : 0.4, 0.5, k ? -1.4 : -0.3); }
}
function animPlayer(dt) {
  const W = P.W, r = P.rig, V = tavir(r), GUARD = gardOf(W, V),  s = P.state, bl = (n) => 1 - exp(-n * dt), k = bl(s === 'atk' || s === 'yet' || s === 'inf' ? 34 : s === 'idle' ? 20 : 24);
  // Bacaklar isteğe değil gerçek hıza bakar: duvara yaslanınca ya da kayarak dururken adımlar havada kalmaz
  const v = dt > 0 ? min(8, hypot(P.x - (P.lx ?? P.x), P.z - (P.lz ?? P.z)) / dt) : 0; P.lx = P.x; P.lz = P.z; const roll = s === 'dodge' || s === 'bash' || s === 'hit' || s === 'dead' || s === 'inf' || (s === 'yet' && !P.yt.k.hiz), want = roll ? 0 : min(1.28, max(v / WALK, (P.moving || 0) * 0.3)), m0 = P.mb || 0; P.mb = m0 + (want - m0) * bl(want > m0 ? 16 : 11);
  const m = P.mb, w = sin(P.walk), rn = (P.rn2 = (P.rn2 || 0) + ((roll ? 0 : runK(v)) - (P.rn2 || 0)) * bl(7)), acc = max(-0.16, min(0.16, (want - m) * 0.3)), still = max(0, 1 - m * 2.5);
  P.foeK = (P.foeK || 0) + ((G.calm < 1.6 && s === 'idle' ? 1 : 0) - (P.foeK || 0)) * bl(6); const gk = P.foeK * (1 - rn), look = sin(G.time * 0.55) * sin(G.time * 0.23) * 0.55 * still * (1 - P.foeK);
  const hg = heroGait(r, P.walk, m, G.time, still, rn); let p = { ...hg.p, ...hg.legs }, by = hg.up, bx = 0, bz = hg.rz, sx = hg.sx, air = false; p.head[1] += look; p.torso[0] += acc; if (!BN.riding()) tut(r, W, p, P.walk, m, rn, G.time);
  if (gk > 0.02) { for (const n in GUARD) { const o = p[n] || ZERO; p[n] = [0, 1, 2].map((c) => (o[c] || 0) + ((GUARD[n][c] || 0) - (o[c] || 0)) * gk); } if (!W.tas && !W.uzak) p.weapon[1] -= sin(gk * PI) * 0.9 * min(1, m); if (m > 0.05) { const c2 = cos(P.walk) * m * gk; p.torso[1] += c2 * 0.08; p.armR[0] += c2 * 0.06; p.armL[0] -= c2 * 0.05; } const g = gk * still; p.legR[0] += 0.16 * g; p.legL[0] -= 0.17 * g; p.shinR[0] += 0.24 * g; p.shinL[0] += 0.2 * g; const [ac, co] = V.gb; for (const [n, q] of [['R', -1], ['L', 1]]) { p['leg' + n][2] += ac * q * gk; p['leg' + n][0] -= co * gk; p['shin' + n][0] += co * 1.8 * gk; } }
  bekleyis(r, W, p, dt, s === 'idle' && still > 0.95 && P.foeK < 0.03);
  const rd = BN.riding(); if (rd) { BN.ride(p, P.at.m || 0, G.time); by = 0; air = true; p.phi = null; }
  if (P.fish) BL.pose(p); if (G.dig) (G.dig.mad ? MD : HZ).pose(p, G.dig.t);
  if (s === 'block') { Object.assign(p, { torso: [0.2, 0.3 + m * w * 0.1], head: [-0.1, -0.25], armL: [-1.25, -0.9], foreL: [-0.6], armR: [-0.35, -0.5, -0.3], foreR: [-0.9], weapon: [0.8] }, W.blok); p.legR[0] += 0.25 * still; p.legL[0] -= 0.4 * still; p.shinR[0] += 0.35 * still; p.shinL[0] += 0.4 * still; }
  if (s === 'atk') {
    const a = P.a, h = a.hit, two = a.heavy, S0 = a.p, base = { ...p, ...GUARD }, [vt, ve, vs] = V.vur, K = [[0, base], [h * 0.62, S0.a], [h * 0.8, S0.a], [h + (a.sap ? 0.04 : 0.025), S0.b], [h + 0.13, S0.c], [max(h + 0.2, a.dur * 0.72), S0.c], [a.dur + 0.06, base]];
    keys(p, P.t, K.slice(P.t < h * 0.8 ? 0 : 2)); if (!a.sap) { p.torso[1] *= W.uzak ? 1 : vt; p.torso[0] += ve * sin(min(1, P.t / a.dur) * PI); }
    // Dururken öne adım atar, yürürken adımlarını bozmadan vurur
    const st = (1 - min(1, m * 1.3)) * (P.t < h ? ez(P.t / h) : 1 - ez(max(0, min(1, (P.t - a.dur * 0.7) / (a.dur * 0.3))))) * vs, sd = a.dir; p.legR[0] += (sd > 0 ? 0.5 : -0.6) * st; p.legL[0] += (sd > 0 ? -0.65 : 0.45) * st; p.shinR[0] += (sd > 0 ? 0.25 : 0.55) * st; p.shinL[0] += (sd > 0 ? 0.6 : 0.2) * st; by += (P.t < h && (a.fin || two) ? 0.05 : 0) * st; p.cape = [0.25 + m * 0.4, S0.b.torso[1] * -0.4]; p.head = [(p.head[0] || 0) - p.torso[0] * 0.35, -p.torso[1] * 0.78, 0]; // gövde savrulsa da gözü hedefte
  }
  if (s === 'dodge') { air = true; const q = min(1, P.t / 0.4); bx = ez(q) * PI * 2; Object.assign(p, q < 0.78 ? { torso: [1.05], head: [0.6], legR: [-1.95], legL: [-1.8], shinR: [2.15], shinL: [2.05], armR: [-1, 0, -0.25], armL: [-1.1, 0, 0.1], foreR: [-1.1], foreL: [-1.2], weapon: [0, -1.5], cape: [0.3] } : { torso: [0.5], head: [-0.2], legR: [-1], legL: [0.3], shinR: [1.1], shinL: [0.9], armR: [-0.3, 0, -0.5], armL: [-0.6, 0, 0.5], weapon: [0.1, -1] }); }
  if (s === 'bash') keys(p, YT.hucum() ? min(P.t, 0.06 + YT.hucum() > P.t ? 0.3 : 0.48) : P.t, [[0, { armL: [-0.7, -1.1], foreL: [-1.3], torso: [0.1, -0.5], legR: [-0.3], legL: [0.4], shinR: [0.7], shinL: [0.6], armR: [0.35, 0, -0.45], foreR: [-0.4], weapon: [2.2, -0.7] }], [0.13, { armL: [-1.55, -0.7], foreL: [-0.15], torso: [0.45, 0.6], legR: [0.8], legL: [-0.95], shinR: [0.35], shinL: [0.7], armR: [0.6, 0, -0.55], foreR: [-0.35], weapon: [2.15, -0.6] }], [0.34, { armL: [-1.5, -0.6], foreL: [-0.15], torso: [0.4, 0.5], legR: [0.7], legL: [-0.8], shinR: [0.35], shinL: [0.75], armR: [0.5, 0, -0.5], foreR: [-0.35], weapon: [2.1, -0.6] }], [0.48, { ...GUARD }]]);
  if (s === 'spin') { Object.assign(p, { armR: [-1.5, -1.2], foreR: [-0.05], weapon: [1.5], torso: [0.12, 0, -0.1], armL: [-1.35, 1], foreL: [-0.1], cape: [1.1] }); const g = 1 - min(1, m); p.legR = [p.legR[0] - 0.25 * g, 0, -0.3 * g]; p.legL = [p.legL[0] + 0.3 * g, 0, 0.3 * g]; p.shinR[0] += 0.5 * g; p.shinL[0] += 0.45 * g; by = abs(sin(P.t * 8.5)) * 0.04; }
  if (s === 'ult') { keys(p, P.t, [[0, { armR: [-0.4], legR: [0], legL: [0] }], [0.3, { armR: [-3.05], foreR: [-0.1], weapon: [1.5], torso: [-0.22], head: [-0.35], armL: [-0.3, 0, 0.9], legR: [-0.55], shinR: [1.05], legL: [0.25], shinL: [1.1] }], [0.42, { armR: [-3.1], foreR: [-0.6], weapon: [1.2], torso: [-0.3], head: [-0.3], armL: [-0.5, 0, 1], legR: [0.35], legL: [-0.7], shinL: [1] }], [0.5, { armR: [-0.75], foreR: [-0.05], weapon: [1.55], torso: [0.68], head: [-0.4], armL: [0.6, 0, 0.7], legR: [0.55], legL: [-1.15], shinR: [0.9], shinL: [1.15] }], [0.78, { armR: [-0.7], foreR: [-0.05], weapon: [1.55], torso: [0.62], head: [-0.35], armL: [0.5, 0, 0.6], legR: [0.5], legL: [-1.1], shinR: [0.9], shinL: [1.1] }], [0.98, { ...GUARD }]]); by = P.t < 0.45 ? sin(P.t / 0.45 * PI) * 0.42 : 0; }
  if (s === 'yet' || s === 'inf') { const q = s === 'inf' ? IF.su() : P.yt.k; keys(p, P.t, q.K); if (q.hop) { const [t0, t1, h] = q.hop, u = (P.t - t0) / (t1 - t0); if (u > 0 && u < 1) { air = true; by = sin(u * PI) * h; } } p.head = [(p.head[0] || 0) - p.torso[0] * 0.35, -p.torso[1] * 0.78, 0]; p.cape = [0.35 + m * 0.4]; }
  if (s === 'hit') keys(p, P.t, [[0, { torso: [-0.55, 0.4], head: [0.3, -0.3], armR: [-0.45, 0, -0.75], armL: [-0.6, 0, 0.7], legR: [-0.42], legL: [0.36], shinR: [0.3], shinL: [0.24], weapon: [0.7, -0.5] }], [0.12, { torso: [-0.34, 0.3], head: [0.12, -0.2], armR: [-0.4, 0, -0.6], armL: [-0.6, 0, 0.55], legR: [-0.34], legL: [0.46], shinR: [0.36], shinL: [0.34], weapon: [0.75, -0.5] }], [0.32, { ...GUARD }]]);
  if (s === 'dead') { air = true; const q = min(1, P.t * 1.7), f = q * q; bx = -f * 1.54; Object.assign(p, q < 0.42 ? { torso: [0.35, 0.25], head: [0.4], armR: [-0.15, 0, -0.5], foreR: [-0.3], armL: [-0.35, 0, 0.45], foreL: [-0.5], legR: [-0.75], legL: [-0.35], shinR: [1.35], shinL: [1.25], weapon: [0.6, -1.2] } : { torso: [0.04], head: [-0.05, 0.5], armR: [-0.12, 0, -1.1], foreR: [-0.15], armL: [-0.1, 0, 0.95], foreL: [-0.3], legR: [-0.06, 0, -0.2], legL: [-0.42, 0, 0.14], shinR: [0.08], shinL: [0.8], weapon: [0.05, -1.35] }); }
  // İksir içme ve yerden alma, yürürken de üst gövdede oynar
  P.drink = max(0, (P.drink || 0) - dt); P.grab = max(0, (P.grab || 0) - dt); const sw = !!(P.fish || G.dig || W.sirt || rd); if (!r.sheathed !== !sw) sheathe(r, sw); p.shield = sw ? [0, 1.571, 0.2] : [0, 0, 0]; if (P.drink > 0 && (s === 'idle' || s === 'block')) { if (W === TIP.yay) { p.armR = [-1.5, 0.5]; p.foreR = [-2]; } else { p.armL = [-1.5, -0.5]; p.foreL = [-2]; } if (!sw) p.shield = [0, -1.1, 0]; p.head = [-0.35]; p.torso = [-0.08 + m * 0.12, 0.1]; } if (P.grab > 0 && s === 'idle') { const g = sin(P.grab / 0.55 * PI); p.torso[0] += 0.75 * g; p.armR = [-1.3 * g, 0.2]; p.foreR = [-0.2]; p.legL[0] -= 0.75 * g; p.shinL[0] += 1.1 * g; p.legR[0] += 0.3 * g; p.shinR[0] += 0.9 * g; }
  // Dönüşte içe yatma ve yumuşak gövde dönüşü
  P.yaw ??= P.dir; const dy = angD(P.dir, P.yaw); P.yaw += dy * bl(s === 'atk' || s === 'bash' || s === 'yet' ? 40 : 26); P.lean = (P.lean || 0) + (max(-0.22, min(0.22, dy * 0.9)) * m - (P.lean || 0)) * bl(9); bz = roll ? 0 : -P.lean * (rd ? 0.6 : 1) + (G.tame ? P.tz || 0 : 0); if (!roll && !rd) { p.torso[0] += (P.slope || 0) * 0.22 * m; p.head[0] -= (P.slope || 0) * 0.14 * m; }
  const loco = s === 'idle' || s === 'block' ? bl(48) : k, lg = {}; for (const n of ['legR', 'legL', 'shinR', 'shinL', 'weapon']) if (p[n]) { lg[n] = p[n]; delete p[n]; } const phi = m > 0.2 && !roll && s !== 'ult' && !air ? p.phi : null; delete p.phi; pose(r, p, k); for (const n in lg) { const a = lg[n], o = r[n].rotation; if (abs(a[0] - o.x) > 4.7) o.x += Math.round((a[0] - o.x) / (2 * PI)) * 2 * PI; o.x += (a[0] - o.x) * loco; o.y += ((a[1] || 0) - o.y) * loco; o.z += ((a[2] || 0) - o.z) * loco; } ankle(r, phi);
  // Taban hep yerde: gövde yüksekliği eklemlerin o anki açısından çıkar, elle ayar gerekmez
  { r.body.rotation.x = bx; r.body.rotation.z = bz; const y = s === 'dodge' || s === 'dead' ? rest(r) : air ? by : ground(r) + by, d = y - (P.by || 0); P.by = (P.by || 0) + d * (abs(d) < 0.06 ? 1 : bl(45)); } r.body.position.x += ((air || roll ? 0 : sx) - r.body.position.x) * bl(20); r.body.position.y = r.hip + P.by; const gy = H(P.x, P.z); P.y += (gy - P.y) * min(1, dt * 18); if (abs(gy - P.y) > 1.5) P.y = gy;
  P.lift = BN.height(dt) + SE.yuksek(); r.root.position.set(P.x, P.y + P.lift, P.z); r.root.rotation.y = P.yaw + (s === 'spin' ? ez(min(1, P.t / YT.donus()[0])) * PI * 2 * YT.donus()[1] : s === 'atk' && P.a.tur ? ez(max(0, min(1, (P.t - P.a.hit * 0.75) / 0.34))) * PI * 2 : s === 'inf' ? IF.don() : 0); r.mat.emissive.set(P.hit > 0.12 ? '#a02018' : '#000000'); uni.hero.value.set(P.x, P.y, P.z);
  oyuncu(P, dt, { rd, bak: look, hava: air && by > 0.02, kaz: !!G.dig, oyun: G.mode === 'play', jest: P.js?.j && P.js.j !== SILK ? P.js.w : 0, sil: P.js?.j ? P.js.w : 0 });
  P.halo.position.set(P.x, P.y + 1 + P.lift, P.z); G.lvT = max(0, (G.lvT || 0) - dt); P.halo.material.opacity = s === 'ult' || (s === 'yet' && P.yt.a === 'ult') ? 0.45 : G.lvT > 0 ? G.lvT * 0.6 : 0; P.halo.scale.setScalar(s === 'ult' ? 3 + P.t * 5 : 5); P.halo.material.color.set(G.lvT > 0 ? '#ffd76a' : '#9fd8ff');
  // Kılıç şeridi ve yüksek seviyeli silahların parıltısı
  IS.sync(P.wup, W); IS.akan(r); if (P.tamC && s !== 'dead' && fr() < dt * 5) fx.sus(() => { const a = fr() * 6.28; fx.spark(P.x + cos(a) * 0.55, 0.15 + fr() * 1.1, P.z + sin(a) * 0.55, P.tamC, 1, 0.12, 0.1, 0.9, 0.9, -0.5); }); /* takımı tamamlanan kahramanın çevresinde ışık yükselir */ { const y = W === TIP.yay, ye = s === 'yet' ? P.yt.k.g : s === 'inf' && IF.su().g, g = s === 'atk' ? germe(P.a, P.t) : ye ? ye(P.t) : 0; kiris(r, P.gid, g, y && ((s === 'atk' && P.t < P.a.hit && P.t > P.a.hit * 0.12) || (ye && g > 0.1))); } r.root.updateMatrixWorld(); BL.draw(); const iz = W.iz, ro = s === 'atk' && P.a.sol ? r.off : r.weapon, on = !!iz && ((s === 'atk' && !P.a.sap && P.t > P.a.hit - 0.12 && P.t < P.a.hit + (P.a.tur ? 0.24 : 0.14)) || (s === 'spin' && P.t > 0.1) || (s === 'inf' && P.t > 0.38 && P.t < 0.6)); if (on || P.wup >= 3 || P.wr === 4) { const hz = iz || W.isik, hr = W === TIP.yay ? r.off : ro; tmp.set(0, 0, hz[0]); hr.localToWorld(tmp); tmp2.set(0, 0, hz[1]); hr.localToWorld(tmp2); if ((P.wup >= 3 || P.wr === 4) && random() < dt * (P.wup > 4 ? 7 : 5 + P.wup * 3)) { const q = random(); fx.spark(tmp.x + (tmp2.x - tmp.x) * q, tmp.y + (tmp2.y - tmp.y) * q - gy, tmp.z + (tmp2.z - tmp.z) * q, IS.tint || izRengi(P.gid), 1, 0.15, 0.16, 0.5, 0.5, -0.5); } }
  // Yerde sürüklenen kılıcın ucu arada bir taşa değer
  if (V.kes === 'surukle' && silkinir(W) && s === 'idle' && m > 0.6 && gk < 0.2 && rn < 0.3 && !rd && r.boy && random() < dt * 4) { tmp.set(0, 0, r.boy[1]); r.weapon.localToWorld(tmp); const u = tmp.y - H(tmp.x, tmp.z); if (u < 0.16 && P.wade < 0.05) fx.spark(tmp.x, max(0.03, u), tmp.z, '#ffcf8a', 2, 0.7, 0.06, 1.1, 0.24, 5); }
  fx.trail(on, tmp, tmp2, IS.tint || izRengi(P.gid), dt);
}

// ---------- Düşmanlar ----------
const AT = {
  ag: { p: 'shoot', kind: 'rect', len: 9, w: 0.8, wind: 0.9, rec: 0.9, shoot: 'ag', mul: 0.25, snd: 'throw' }, kanca: { p: 'shoot', kind: 'rect', len: 9, w: 0.5, wind: 0.8, rec: 0.9, shoot: 'kanca', mul: 0.6, snd: 'throw' }, isir: { p: 'lunge', id: 'isir', kind: 'cone', r: 10.5, ang: 0.62, wind: 1.05, rec: 1.1, big: 1, mul: 1.15 },
  tosla: { p: 'lunge', kind: 'rect', len: 9.4, w: 1.6, wind: 0.95, rec: 0.9, lunge: 0.62 }, kap: { p: 'stab', kind: 'cone', r: 2.2, ang: 1.7, wind: 0.55, rec: 0.6, mul: 0.7 },
  bite: { p: 'lunge', kind: 'rect', len: 5, w: 1.4, wind: 0.62, rec: 0.85, lunge: 0.24 }, claw: { p: 'stab', kind: 'cone', r: 2.2, ang: 1.9, wind: 0.5, rec: 0.6, mul: 0.8 },
  ram: { p: 'lunge', kind: 'rect', len: 6.5, w: 1.3, wind: 0.8, rec: 1.1, lunge: 0.42 }, gore: { p: 'stab', kind: 'cone', r: 1.9, ang: 1.5, wind: 0.55, rec: 0.8, mul: 0.8 }, pinch: { p: 'pinch', kind: 'cone', r: 2.5, ang: 1.6, wind: 0.62, rec: 0.9 },
  shot: { p: 'shoot', kind: 'rect', len: 10, w: 0.55, wind: 0.8, rec: 0.7, shoot: 'stone', snd: 'bow' }, orb: { p: 'shoot', kind: 'rect', len: 11, w: 0.7, wind: 0.95, rec: 0.9, shoot: 'orb', snd: 'cast' }, fire: { p: 'shoot', kind: 'rect', len: 10, w: 0.7, wind: 0.75, rec: 0.7, shoot: 'orb', snd: 'fire' }, spit: { p: 'shoot', kind: 'rect', len: 8, w: 0.7, wind: 0.7, rec: 0.7, shoot: 'orb', snd: 'spit' }, spit3: { p: 'shoot', kind: 'cone', r: 9, ang: 1.1, wind: 0.95, rec: 0.9, shoot: 'fan', snd: 'spit', big: 1, mul: 0.8 },
  stab: { p: 'stab', kind: 'cone', r: 1.9, ang: 1.5, wind: 0.5, rec: 0.7, mul: 0.8 }, chop: { p: 'sweep', kind: 'cone', r: 2.7, ang: 1.8, wind: 0.66, rec: 1.0 }, spore: { p: 'puff', kind: 'circle', off: 0, r: 2.7, wind: 0.85, rec: 1.1, snd: 'puff', spore: 1 }, stomp: { p: 'slam', kind: 'circle', off: 1.3, r: 2.6, wind: 0.95, rec: 1.2 },
  cslam: { p: 'slam', kind: 'circle', off: 2.3, r: 2.8, wind: 0.9, rec: 1.1, big: 1 }, csweep: { p: 'sweep', kind: 'cone', r: 4.1, ang: 2.7, wind: 0.8, rec: 0.95, mul: 0.8, big: 1 },
  slam: { p: 'slam', kind: 'circle', off: 2.8, r: 3.5, wind: 1.0, rec: 1.3, mul: 1.1, big: 1 }, sweep: { p: 'sweep', kind: 'cone', r: 5.2, ang: 2.6, wind: 0.9, rec: 1.05, mul: 0.9, big: 1 }, roots: { p: 'slam', wind: 1.15, rec: 1.2, multi: 'roots', big: 1 }, rain: { p: 'cast', wind: 1.0, rec: 1.5, multi: 'rain', big: 1 }, charge: { p: 'lunge', kind: 'rect', len: 11, w: 2.8, wind: 1.05, rec: 1.5, lunge: 0.5, mul: 1.1, big: 1 },
  arrow: { p: 'bow', kind: 'rect', len: 11, w: 0.5, wind: 0.85, rec: 0.7, shoot: 'arrow', snd: 'bow' }, bite2: { p: 'stab', kind: 'cone', r: 1.8, ang: 1.6, wind: 0.5, rec: 0.7 }, pool: { p: 'shoot', kind: 'circle', at: 1, r: 1.7, wind: 0.95, rec: 0.9, pool: 5, mul: 0.7, snd: 'spit' }, hex: { p: 'shoot', kind: 'rect', len: 11, w: 0.7, wind: 0.95, rec: 1, shoot: 'orb', snd: 'cast', alt: 'pool' },
  hop: { p: 'hop', kind: 'circle', at: 1, r: 2.1, wind: 1, rec: 0.95, hop: 6.5 }, gulp: { p: 'gulp', kind: 'cone', r: 2.3, ang: 1.4, wind: 0.55, rec: 0.8, mul: 0.9 }, rootline: { p: 'slam', kind: 'rect', len: 7, w: 1.4, wind: 1.05, rec: 1.2, root: 1 }, frost: { p: 'cast', kind: 'circle', off: 0, r: 2.8, wind: 0.9, rec: 1, ice: 1 },
  dive: { p: 'lunge', kind: 'rect', len: 6.4, w: 1.3, wind: 0.65, rec: 0.9, lunge: 0.3 }, blink: { p: 'stab', kind: 'cone', r: 2.3, ang: 1.7, wind: 0.62, rec: 0.9, blink: 1, mul: 1.1 },
  firenova: { p: 'slam', kind: 'circle', off: 0, r: 6, wind: 1.25, rec: 1.3, big: 1, fire: 1 }, firefan: { p: 'slam', wind: 1.05, rec: 1.2, multi: 'fan', big: 1 },
  kinghop: { p: 'hop', kind: 'circle', at: 1, r: 3.8, wind: 1.25, rec: 1.1, hop: 11, big: 1, mul: 1.15 }, gulpbig: { p: 'gulp', kind: 'cone', r: 4.4, ang: 1.5, wind: 0.8, rec: 1, big: 1 }, pools: { p: 'gulp', wind: 1.1, rec: 1.2, multi: 'pools', big: 1 }, nova: { p: 'cast', kind: 'circle', off: 0, r: 5.6, wind: 1.25, rec: 1.4, big: 1, ice: 1 }, blinkbig: { p: 'sweep', kind: 'cone', r: 4, ang: 2.4, wind: 0.75, rec: 1, blink: 1, big: 1 },
};
function choose(e, d) {
  { const q = HU.sec(e, d); if (q) return q; }
  if (e.k !== 'boss') { const [f, n] = e.c.at, p = e.c.pat; if (p) { const o = [...(d > 5 ? p.far : p.near), ...(e.phase === 2 ? p.p2 : [])]; let a; do a = pick(o); while (a === e.last && random() < 0.8); return (e.last = a); } if (e.c.big) return e.k === 'chief' || e.k === 'queen' ? (random() < 0.5 ? f : n) : d < 2.6 ? n : f; const a = d < 2.2 + e.c.r * 0.4 ? n : f; return AT[a].alt && random() < 0.4 ? AT[a].alt : a; }
  const o = d > 5 ? ['charge', 'roots', 'roots'] : ['slam', 'sweep', 'roots', 'slam', 'sweep']; if (e.phase === 2) o.push('rain', 'rain'); let a; do a = pick(o); while (a === e.last && random() < 0.8); return (e.last = a);
}
export function hazard(h) { OT.tehlike(h); h.t = 0; h.fx = h.yans ? HU.iz(h) : fx.warn(h); G.hazards.push(h); return h; }
export const tehlike = (h) => hazard(h);
// Huyu olan yaratıkların kendi zamanında başlattığı saldırı; null: hazırdaki atışı bırakır
export const saldir = (e, id) => (id ? begin(e, id) : shoot(e));
function begin(e, id) {
  const a = AT[id]; if (a.blink) blink(e); const q = e.c.boss && e.phase === 2 ? 0.86 : e.rage ? 0.88 : 1; e.at = a; e.st = 'wind'; e.t = 0; e.snd = 0; e.dur = a.wind * q; e.dir = atan2(P.x - e.x, P.z - e.z); if (a.big) A.play('bigwarn', e.x, e.z); else if (a.shoot === 'arrow') A.play('draw', e.x, e.z); else if (a.shoot === 'orb') A.charge(elOf(e), e.x, e.z); else A.play('warn', e.x, e.z);
  const dmg = e.dmg * (a.mul || 1) * (e.rage ? 1.15 : 1), b = { src: e, dmg, dur: e.dur, dir: e.dir, big: a.big, spore: a.spore, yans: HU.yansir(e, a) };
  if (a.multi === 'roots') { const n = e.phase === 2 ? 5 : 3; for (let i = 0; i < n; i++) hazard({ ...b, kind: 'rect', x: e.x, z: e.z, dir: e.dir + (i - (n - 1) / 2) * 0.52, len: 12, w: 1.5, bound: true, root: true }); }
  // Asanın vurduğu yerden yayılan ateş yolları: önce ortadaki, sonra yanlardakiler patlar
  else if (a.multi === 'fan') { const n = e.phase === 2 ? 7 : 5; for (let i = 0; i < n; i++) { const j = i - (n - 1) / 2; hazard({ ...b, kind: 'rect', x: e.x, z: e.z, dir: e.dir + j * 0.42, len: 13, w: 1.6, dur: e.dur + abs(j) * 0.22, fire: true, line: true, dmg: dmg * 0.85 }); } }
  else if (a.multi === 'rain') for (let i = 0; i < 7; i++) { const r = i ? rnd(1.2, 5) : 0, t = random() * 6.3; hazard({ ...b, kind: 'circle', x: P.x + cos(t) * r, z: P.z + sin(t) * r, r: 1.8, dur: e.dur + i * 0.24, drop: true, fire: e.k === 'lord' || e.k === 'cehennem', ice: e.c.fx === 'don', dmg: dmg * 0.8 }); }
  else if (a.multi === 'pools') for (let i = 0; i < 5; i++) { const r = i ? rnd(2, 5.5) : 0, t = random() * 6.3; hazard({ ...b, kind: 'circle', x: P.x + cos(t) * r, z: P.z + sin(t) * r, r: 2, dur: e.dur + i * 0.15, pool: 7, dmg: dmg * 0.7 }); }
  else if (a.at) { const d = min(hypot(P.x - e.x, P.z - e.z), a.hop || 9), o = { x: e.x + sin(e.dir) * d, z: e.z + cos(e.dir) * d }; if (a.hop) { collide(o, e.c.r); e.h0 = [e.x, e.z, o.x, o.z]; } hazard({ ...b, kind: 'circle', x: o.x, z: o.z, r: a.r, bound: true, pool: a.pool }); }
  else hazard({ ...b, at: id, kind: a.kind, root: a.root, ice: a.ice, fire: a.fire, x: e.x + sin(e.dir) * (a.off || 0), z: e.z + cos(e.dir) * (a.off || 0), r: a.r * (e.k === 'queen' ? 1.25 : 1), ang: a.ang, len: a.len, w: a.w, bound: true, passive: a.lunge || a.shoot });
}
// Gölge avcısı: duman olup arkanda belirir
export function blink(e) { const a = P.dir + PI + rnd(-0.5, 0.5), r = e.c.r + 1.2 + (e.c.big ? 1 : 0), o = { x: P.x + sin(a) * r, z: P.z + cos(a) * r }; if (blocked(o.x, o.z, 0.3)) return; for (const [x, z] of [[e.x, e.z], [o.x, o.z]]) { fx.spark(x, 1, z, e.c.blood, 20, 2.4, 0.26, 2, 0.6, 1); fx.puff(x, 0.6, z, '#2a2038', 8, 1.1, 1.4, 0.5, 0.7, 0.55); } A.play('dodge', o.x, o.z); e.x = o.x; e.z = o.z; e.yaw = atan2(P.x - o.x, P.z - o.z); }
// Zehir birikintisi: içinde durdukça can götürür
function pool2(x, z, r, t, dmg) { G.pools.push({ x, z, r, t, dmg, k: 0 }); }
function updPools(dt) { for (const p of G.pools) { p.t -= dt; if ((p.k -= dt) <= 0) { p.k = 0.5; fx.ring(p.x, p.z, p.r, '#8fd43a', 0.75); if (hypot(P.x - p.x, P.z - p.z) < p.r && P.state !== 'dodge' && P.state !== 'dead' && P.state !== 'ult') { P.psn = max(P.psn || 0, 1.6); P.psd = p.dmg; } } if (random() < dt * 16) { const a = random() * 6.3, d = p.r * random() ** 0.5; fx.spark(p.x + cos(a) * d, 0.08, p.z + sin(a) * d, '#a8f04a', 1, 0.2, 0.22, 1.3, 0.8, -0.4); } } ayikla(G.pools, bitik); }
function inside(h, x, z, r = 0.25) {
  const dx = x - h.x, dz = z - h.z, d = hypot(dx, dz);
  if (h.kind === 'circle') return d < h.r + r; if (h.kind === 'cone') return d < h.r + r && (d < 0.6 || abs(angD(atan2(dx, dz), h.dir)) < h.ang / 2 + 0.08);
  const f = dx * sin(h.dir) + dz * cos(h.dir), s = dx * cos(h.dir) - dz * sin(h.dir); return f > -r && f < h.len + r && abs(s) < h.w / 2 + r;
}
function updHazards(dt) {
  for (const h of G.hazards) {
    if (h.dead) continue; h.t += dt; if (h.t < h.dur) continue; h.dead = true; if (h.passive) continue; const dc = h.renk || (h.fire ? '#ff8a2a' : h.ice ? '#a8e8ff' : h.src.c.shot || '#8dff7a'); if (h.pool) { pool2(h.x, h.z, h.r, h.pool, max(1, h.dmg * dr(h.src.lvl) * 0.12)); }
    if (h.spore) { A.play('puff', h.x, h.z); fx.ring(h.x, h.z, h.r * 1.2, '#d59aff'); fx.spark(h.x, 0.7, h.z, '#d59aff', 34, 3.2, 0.42, 1.6, 0.9, 0.6); }
    else if (h.kind === 'circle') { fx.ring(h.x, h.z, h.r * 1.25, h.drop ? dc : '#ffb070'); fx.spark(h.x, 0.2, h.z, h.drop ? dc : '#c9a572', h.drop ? 14 : 26, 5, 0.24, 5, 0.6); A.play(slamOf(h), h.x, h.z); G.shake = max(G.shake, h.drop ? 0.12 : h.big ? 0.45 : 0.28); fx.scar(h.x, h.z, h.r * 0.9, h.big ? 5 : 3); if (h.fire) fx.flash(h.x, 0.6, h.z, '#ff9a4a', 2.6); if (h.ice) fx.spark(h.x, 0.3, h.z, '#d5f3ff', 30, 5, 0.2, 5, 0.7, 6); }
    else if (h.root) { for (let i = 1; i < 9; i++) fx.spark(h.x + sin(h.dir) * i * 1.4, 0.1, h.z + cos(h.dir) * i * 1.4, h.src.k === 'warden' ? '#c8f0ff' : h.src.k === 'echo' ? '#b07aff' : i % 2 ? '#7fd45a' : '#a98052', 4, 1.6, 0.28, 6, 0.5); A.play(h.src.k === 'warden' ? 'iceslam' : 'vines', h.x, h.z); G.shake = max(G.shake, 0.3); }
    else if (h.line) { for (let i = 1; i < 9; i++) { const x = h.x + sin(h.dir) * i * 1.55, z = h.z + cos(h.dir) * i * 1.55; fx.spark(x, 0.1, z, h.renk || (i % 2 ? '#ffb04a' : '#ff5a1a'), 6, 2.2, 0.34, 7, 0.6, -1); fx.puff(x, 0.4, z, '#3a2a26', 1, 0.8, 1.2, 0.4, 0.9, 0.5); if (i % 3 === 0) fx.scar(x, z, 0.8, 3); } fx.flash(h.x + sin(h.dir) * 4, 0.6, h.z + cos(h.dir) * 4, h.renk || '#ff9a4a', 2.2); A.play('fire', h.x + sin(h.dir) * 4, h.z + cos(h.dir) * 4); G.shake = max(G.shake, 0.18); }
    else { fx.slash(h.x, h.z, h.dir, h.r + 0.3, h.ang + 0.2, 1, '#ff8a6a', 0, h.big ? 1.2 : 0.8); A.strike(h.src.k, h.at, h.x, h.z, h.big); if (h.big) G.shake = max(G.shake, 0.2); }
    if (inside(h, P.x, P.z)) { const r = hurt(h.dmg, h.src.x, h.src.z, h.src, h.fire ? 'fire' : h.ice ? 'ice' : h.spore || h.pool ? 'poison' : h.kind === 'cone' ? A.woundOf(h.src.k, h.at) : 'blunt'); if (r === true) h.vurunca?.(); }
  }
  ayikla(G.hazards, olu);
}
const arrowG = merge([['cyl', [0.022, 0.022, 0.95, 6], '#8a6238', [0, 0, 0], [1.571, 0, 0]], ['cone', [0.055, 0.17, 6], '#c9d2dc', [0, 0, 0.55], [1.571, 0, 0], 1, 1], ...[0, 1, 2].map((i) => ['box', [0.012, 0.1, 0.2], '#c8452f', [Math.sin(i * 2.09) * 0.04, Math.cos(i * 2.09) * 0.04, -0.4], [0, 0, -i * 2.09]])]);
const ball = merge([['rock', [0.17, 2, 1], '#8f98a3']]), orbGeo = merge([['ball', [0.2, 12], '#ffffff', [0, 0, 0], [0, 0, 0], 1, 2]]);
function shoot(e) {
  const a = e.at, fan = a.shoot === 'fan' ? [-0.4, 0, 0.4] : [0], col = e.c.shot; for (const o of fan) { const d = e.dir + o; let m; if (col) { m = glowSprite(col, 1.5); m.material.opacity = 1; m.add(new T.Mesh(orbGeo, propMat)); m.children[0].scale.setScalar(0.62); } else { m = new T.Mesh(a.shoot === 'arrow' ? arrowG : ball, propMat); if (a.shoot === 'arrow') { m.rotation.y = d; m.arrow = 1; m.scale.setScalar(1.35); } } scene.add(m); G.shots.push({ m, col, x: e.x + sin(d) * (e.c.r + 0.3), z: e.z + cos(d) * (e.c.r + 0.3), vx: sin(d) * (m.arrow ? 15 : 11.5), vz: cos(d) * (m.arrow ? 15 : 11.5), t: 0, dmg: e.dmg * (a.mul || 1), src: e, tur: a.shoot === 'ag' || a.shoot === 'kanca' ? a.shoot : null, el: a.shoot === 'arrow' ? 'arrow' : a.shoot === 'stone' ? 'stone' : elOf(e) }); }
  OT.atis(e); if (a.shoot === 'arrow') A.play('bow', e.x, e.z); else if (a.shoot === 'stone') A.play('throw', e.x, e.z); else A.cast(elOf(e), e.x, e.z);
}
function updShots(dt) {
  for (const s of G.shots) {
    s.t += dt; s.x += s.vx * dt; s.z += s.vz * dt; s.m.position.set(s.x, H(s.x, s.z) + 0.95, s.z); if (s.m.arrow) s.m.rotation.y = atan2(s.vx, s.vz); else if (!s.col) s.m.rotation.x += dt * 12; if (random() < dt * 34) fx.spark(s.x, 0.95, s.z, s.mine ? '#8fd6ff' : s.col || '#ffb070', 1, 0.3, s.col ? 0.26 : 0.12, 0.3, 0.3, 0);
    if (s.mine) { for (const e of foes()) if (hypot(e.x - s.x, e.z - s.z) < e.c.r + 0.4) { hitEnemy(e, { mul: 2, brk: true }); A.land(s.el, s.x, s.z); s.t = 9; s.hit = 1; break; } }
    else if (hypot(P.x - s.x, P.z - s.z) < 0.6 && P.state !== 'dead') { if (P.state === 'dodge') hurt(s.dmg, s.x, s.z); else { const r = hurt(s.dmg, s.x - s.vx, s.z - s.vz, s.src, s.el); if (r === 'parry') { s.mine = true; s.vx *= -1.4; s.vz *= -1.4; s.t = 0; } else { s.t = 9; s.hit = 1; if (r && s.tur && P.state !== 'block') HU.isabet(s); } } }
    // Iskalayan atış yanından geçerken duyulur
    if (!s.mine && !s.by && s.t < 5) { const d = hypot(P.x - s.x, P.z - s.z); if (d < 2.8 && d > (s.pd ?? 99)) { s.by = 1; A.play('flyby', s.x, s.z); } s.pd = d; }
    if (s.t > 1.5 || blocked(s.x, s.z, 0)) { if (!s.hit) A.land(s.el, s.x, s.z); if (s.col) fx.spark(s.x, 0.95, s.z, s.col, 9, 2, 0.2, 1.5, 0.35, 2); scene.remove(s.m); s.dead = true; }
  }
  ayikla(G.shots, olu);
}

// Kalabalıkta herkes herkesi iter: yerler sayı dizisine alınır ki yüz yaratıkta on bin karşılaştırma ucuz kalsın. Ölüler itmez
const KY = { n: 0, x: new Float64Array(256), z: new Float64Array(256), r: new Float64Array(256) };
// Kalabalıkta itişme: vuruş hazırlayan, vuran ya da sersemleyen yaratık ayaklarını yere basar, ötekiler adım atarak yer açar
const DURAN = new Set(['wind', 'act', 'rec', 'stun']);
function itil(e, x, z, dt) { const d = DURAN.has(e.st), u = hypot(x, z) * (d ? 0.3 : 1); if (u < 1e-5) return; const v = min(u, (d ? 0.55 : 2.6) * dt), k = v / hypot(x, z); e.x += x * k; e.z += z * k; if (!d && v / dt > (e.spd || 0)) { e.spd = v / dt; if (e.rig) e.walk += v * cadence(e.k, e.rig, e.mb || 0) * 0.8; } }
function yerler() { let n = 0; for (const e of G.enemies) { e.sr = -1; if (n < 256) { e.sr = n; KY.x[n] = e.x; KY.z[n] = e.z; KY.r[n++] = e.st === 'dead' ? -1e6 : e.c.r; } } KY.n = n; }
// Aynı anda vurmaya hazırlanan yaratıkların sayısı: hepsi birden saldırmasın
const mesgul = (e) => { let n = 0; for (const o of G.enemies) if (o !== e && (o.st === 'wind' || o.st === 'act')) n++; return n; };
function updEnemy(e, dt) {
  const c = e.c, dx = P.x - e.x, dz = P.z - e.z, d = hypot(dx, dz), to = atan2(dx, dz); e.t += dt; e.flash = max(0, e.flash - dt); e.aggro = max(0, (e.aggro || 0) - dt); e.fl = max(0, (e.fl || 0) - dt * 6.5);
  // Havalanma ve yere düşme
  if (e.y > 0) { e.vy -= 19 * dt; e.y += e.vy * dt; if (e.y <= 0) { e.y = 0; if (e.st === 'dead' || e.down) { A.fall(c.mat, e.x, e.z, c.big); fx.spark(e.x, 0.1, e.z, '#a58d66', 8, 2, 0.26, 1.2, 0.45, 2); if (e.vy < -4.5 && e.st === 'dead') { e.y = 0.01; e.vy = 1.9; } } } }
  if (e.st === 'dead') { e.kx *= exp(-3.2 * dt); e.kz *= exp(-3.2 * dt); e.x += e.kx * dt; e.z += e.kz * dt; if (e.rig && !c.big) collide(e, 0.4); return; }
  if (e.kuk && OT.kukla(e, dt, d)) return;
  if (c.still) { if (e.k === 'dummy') return; if (d < 8 && random() < dt * 3) fx.spark(e.x + rnd(-1, 1), rnd(0.3, 2), e.z + rnd(-1, 1), '#c9a4ff', 1, 0.3, 0.18, 1.2, 1, 0); if (e.aggro <= 0 && e.hp < e.max && d > 12) { e.hp = e.max; e.th = [...(e.th0 || [0.8, 0.55, 0.3])]; } return; }
  if (e.c.huy && HU.adim(e, dt, d, to)) return; if (e.c.boss && BS.adim(e, dt, d)) return; if (e.ln) LN.adim(e, dt, d); if (e.duel && GZ.duel(e, dt)) return; if (e.kac && YB.kac(e, dt)) return;
  if ((e.idleT -= dt) <= 0) { e.idleT = rnd(4, 11); if (e.st === 'idle' && d < 15) cry(e, 'idle'); }
  const alive = P.state !== 'dead', off = hypot(e.x - e.hx, e.z - e.hz), boss = !e.run && (e.k === 'boss' || (e.k === 'echo' && !e.minion)), inA = !boss || hypot(P.x - D.ARENA[0], P.z - D.ARENA[1]) < D.ARENA[2] - 1.5; let vx = 0, vz = 0; e.mv = 0;
  if (e.st === 'idle') {
    const see = c.sight * (e.lvl < S.lvl - 3 ? 0.55 : 1); if (alive && inA && (d < see || e.aggro > 0)) {
      e.st = 'chase'; e.cd = max(e.cd, 0.45); cry(e, 'aggro'); for (const o of G.enemies) if (o !== e && o.st === 'idle' && !o.c.big && !o.c.still && hypot(o.x - e.x, o.z - e.z) < 5) o.aggro = max(o.aggro || 0, 2);
      if (c.big) { G.shake = 0.5; G.boss0 = S.time; if (c.boss) UI.banner(c.name, 'Kırmızı alanlardan kaçın, açığını kolla'); }
    } else if (e.t > 2.5) { e.t = 0; e.wd = random() < 0.55 ? random() * 6.3 : null; if (off > 4) e.wd = atan2(e.hx - e.x, e.hz - e.z); }
    if (e.st === 'idle' && e.wd != null && !c.big && e.t < 1.6) { e.dir += angD(e.wd, e.dir) * dt * 4; vx = sin(e.dir) * 1.2; vz = cos(e.dir) * 1.2; e.mv = 0.35; } if (e.hp < e.max) e.hp = min(e.max, e.hp + e.max * dt * 0.15);
  } else if (e.st === 'chase') {
    if (!alive || !inA || off > (e.minion ? 40 : c.big ? 26 : 22) || d > (e.minion ? 34 : 19)) { e.st = 'back'; if (boss) e.phase = 1; }
    // Ash'in üstüne atıldığı düşman bir süre ona döner, oyuncuya saldırmaz
    else if (e.oya > 0 && YD.yer()) { const q = YD.yer(), a = atan2(q.x - e.x, q.z - e.z), l = hypot(q.x - e.x, q.z - e.z); e.oya -= dt; e.dir += angD(a, e.dir) * min(1, dt * 9); if (l > c.r + 0.8) { vx = sin(e.dir) * c.speed * 0.8; vz = cos(e.dir) * c.speed * 0.8; e.mv = 1; } e.cd = max(e.cd, 0.5); }
    else {
      e.dir += angD(to, e.dir) * min(1, dt * (c.big ? 4 : 7)); e.cd -= dt; const sp = c.speed * (e.rage ? 1.25 : 1) * (e.phase === 2 ? 1.2 : 1) * (e.spM || 1), want = c.keep || c.range * (c.big ? 0.72 : 0.7) + (e.cd > 0.4 && !c.big ? 0.9 : 0);
      const go = d > want + (e.kos ? 0.15 : 0.75); e.kos = go; if (go) { vx = sin(e.dir) * sp; vz = cos(e.dir) * sp; e.mv = 1; } else if (d < want - 1.4 && !c.big) { vx = -sin(e.dir) * sp * 0.6; vz = -cos(e.dir) * sp * 0.6; e.mv = -0.6; } else if (!c.big && !c.solid) { const s = e.hx * 7 % 2 > 0 ? 1 : -1; vx = cos(e.dir) * s * 1.2; vz = -sin(e.dir) * s * 1.2; e.mv = 0.4; }
      if (c.call && !c.boss && !e.called && e.hp < e.max * 0.55) { e.called = e.rage = true; e.st = 'rec'; e.t = 0; e.dur = 1.3; e.roar = 1.2; cry(e, 'aggro'); G.shake = 0.6; UI.toast(`${c.name} öfkelendi ve yardım çağırdı!`); for (const q of [-1, 1]) spawnMinion(c.call, max(1, e.lvl - 1), e.x + q * 4, e.z - 2, e.run ? { run: 1 } : null); }
      else if (c.boss && e.phase === 1 && e.hp < e.max * 0.5) { if (c.call) for (const q of [-1, 1]) spawnMinion(c.call, max(1, e.lvl - 1), e.x + q * 4, e.z - 2); e.phase = 2; e.inv = true; e.st = 'rec'; e.t = 0; e.dur = 1.8; e.roar = 1.7; cry(e, 'aggro'); G.shake = 1; fx.ring(e.x, e.z, 9, c.shot || '#8dff7a', 0.9); UI.banner('İkinci faz', c.faz || { boss: 'Muhafız ormanı çağırıyor', king: 'Bataklık kabarıyor', warden: 'Zirve donuyor', lord: 'Vadi tutuşuyor', cehennem: 'Asanın ateşi kudurdu', echo: 'Gölgeler sahiplerine dönüyor' }[e.k]); }
      else if (e.cd <= 0 && d < c.range + (c.big ? 2.5 : 0) + (boss && random() < dt ? 7 : 0) && mesgul(e) < (c.big ? 9 : S.lvl < 4 ? 2 : 3) && P.inv <= 0.2) begin(e, choose(e, d));
    }
  } else if (e.st === 'back') { const a = atan2(e.hx - e.x, e.hz - e.z); e.dir += angD(a, e.dir) * dt * 6; vx = sin(e.dir) * c.speed; vz = cos(e.dir) * c.speed; e.mv = 1; e.hp = min(e.max, e.hp + e.max * dt * 0.4); if (off < 1.5 || e.t > 9) { if (off >= 1.5) { e.eh ??= [e.hx, e.hz]; if (d > 30) { e.x = e.hx; e.z = e.hz; } else { e.hx = e.x; e.hz = e.z; } } /* göz önünde yerine ışınlanmaz, durduğu yeri benimser */ e.st = 'idle'; e.t = 0; e.hp = e.max; e.aggro = 0; e.rage = e.called = false; e.phase = 1; } if (alive && d < c.sight * 0.6 && off < 12 && !boss) e.st = 'chase'; }
  else if (e.st === 'wind') { if (e.at.hop) { const T0 = e.at.big ? 0.62 : 0.46, q = min(1, max(0, (e.t - (e.dur - T0)) / T0)); if (q > 0) { const [x0, z0, x1, z1] = e.h0; e.x = x0 + (x1 - x0) * q; e.z = z0 + (z1 - z0) * q; e.hopQ = q; e.hop = sin(q * PI) * (e.at.big ? 3.4 : 1.9); } } if (!e.snd && e.t > e.dur - 0.2) { e.snd = 1; cry(e, 'atk'); } if (e.t >= e.dur) { e.hop = 0; if (e.at.lunge) { e.st = 'act'; e.t = 0; e.did = false; A.play('lunge', e.x, e.z); } else { if (e.at.shoot) shoot(e); e.st = 'rec'; e.t = 0; e.dur = e.at.rec; } } }
  else if (e.st === 'act') { const v = (e.at.len - 0.4) / e.at.lunge * PI / 2 * sin(PI * min(1, max(0, e.t - dt / 2) / e.at.lunge)); /* atılış hızlanıp yavaşlar, aldığı yol aynı */ vx = sin(e.dir) * v; vz = cos(e.dir) * v; if (!e.did && d < c.r + 0.75) { e.did = true; const w = A.woundOf(e.k); A.strike(e.k, null, e.x, e.z, c.big); hurt(e.dmg * (e.at.mul || 1), e.x, e.z, e, c.big ? 'blunt' : w); } if (random() < dt * 30) fx.spark(e.x, 0.2, e.z, '#a98052', c.big ? 3 : 1, 1.6, 0.26, 1.5, 0.45); if (e.t >= e.at.lunge && e.st === 'act') { e.st = 'rec'; e.t = 0; e.dur = e.at.rec; } }
  else if (e.st === 'rec') { e.roar = max(0, (e.roar || 0) - dt); if (e.t >= e.dur) { e.inv = false; e.st = 'chase'; e.t = 0; e.cd = c.cool * rnd(0.6, 1.3) * (e.phase === 2 ? 0.7 : 1); } }
  else if (e.st === 'stun' && e.t >= e.dur) { e.st = 'chase'; e.down = false; e.sers = 0; e.cd = max(e.cd, 0.2); }
  const kd = exp(-(e.y > 0 ? 2 : 8) * dt); e.kx *= kd; e.kz *= kd; { const q = e.st === 'act' ? 1 : 1 - exp(-10 * dt); e.vx = (e.vx || 0) + (vx - (e.vx || 0)) * q; e.vz = (e.vz || 0) + (vz - (e.vz || 0)) * q; const yv = EL.yavas(e); vx = e.vx * yv; vz = e.vz * yv; } e.x += (vx + e.kx) * dt; e.z += (vz + e.kz) * dt; { const v = hypot(vx, vz); e.spd = v; if (e.rig) e.walk += dt * min(e.rig.heavy ? 9 : 17, v * cadence(e.k, e.rig, e.mb || 0)) * (e.mv < 0 ? -1 : 1); }
  if (!boss) { const itk = min(0.3, dt * 9); let x = e.x, z = e.z; for (let i = 0; i < KY.n; i++) { const m = c.r + KY.r[i], ax = x - KY.x[i], az = z - KY.z[i]; if (ax >= m || ax <= -m || az >= m || az <= -m || i === e.sr) continue; const l = Math.sqrt(ax * ax + az * az); if (l < m && l > 0.01) { x += ax / l * (m - l) * itk; z += az / l * (m - l) * itk; } } itil(e, x - e.x, z - e.z, dt); } { const x = e.x, z = e.z; collide(e, c.r * 0.8); const kx = x - e.x, kz = z - e.z, u = hypot(kx, kz), s = max(0.05, dt * 5); if (u > s) { const q = min(1, 1.6 / u) * (1 - s / u); e.ox = (e.ox || 0) + kx * q; e.oz = (e.oz || 0) + kz * q; } if (e.ox || e.oz) { const q = exp(-9 * dt); e.ox *= q; e.oz *= q; if (hypot(e.ox, e.oz) < 0.01) e.ox = e.oz = 0; } } if (e.sr >= 0) { KY.x[e.sr] = e.x; KY.z[e.sr] = e.z; }
}
// Işıma rengi yalnız değiştiğinde yazılır, renk yazısı bir kez çözülür
const RNK = {}, isit = (m, c) => { if (m.sonI !== c) { m.sonI = c; m.emissive.copy(RNK[c] ??= new T.Color(c)); } }, BAK = { t: 0, bx: 0, bz: 0, d: 0 };
function animEnemy(e, dt) {
  const r = e.rig, w = sin(e.walk), cw = cos(e.walk), m = (e.mb = (e.mb || 0) + ((e.st === 'chase' || e.st === 'idle' || e.st === 'back' ? min(1, ((e.spd || 0) / (e.c.speed || 1)) ** 0.7) : 0) - (e.mb || 0)) * (1 - exp(-9 * dt))), k = 1 - exp(-14 * dt), pre = e.st === 'wind', post = (e.st === 'rec' && e.t < 0.5 && !e.roar) || e.st === 'act', ph = e.at?.p, wq = pre ? min(1, e.t / e.dur) : 0; e.yaw ??= e.dir; { const a = angD(e.dir, e.yaw) * (1 - exp(-(e.st === 'dead' ? 30 : 13) * dt)), s = 9 * dt; e.yaw += e.st === 'dead' ? a : max(-s, min(s, a)); } place(e); if (e.dog > 0) { if (e.dog === 0.7) fx.puff(e.x, 0.3, e.z, '#b8a47c', 7, 1.2, 1.6, 0.4, 0.8); e.dog = max(0, e.dog - dt); r.root.scale.setScalar(r.boy * (e.sc || 1) * (1 - e.dog / 0.7 * 0.9)); } r.root.rotation.y = e.yaw; if (e.wy == null || abs(r.root.position.y - e.wy) > 1.2) e.wy = r.root.position.y; const b = r.body;
  isit(r.mat, e.flash > 0 ? '#ffcfa0' : pre ? '#5a1208' : EL.RENK(e) || (e.st === 'stun' && e.dur > 1.2 ? '#1c3c66' : '#000000')); r.mat.emissiveIntensity = e.flash > 0 ? 0.12 + e.flash * 2.6 : pre ? 0.4 + 0.6 * sin(e.t * 22) ** 2 : 0.8;
  if (e.k === 'dummy') { b.rotation.z = sin(G.time * 34) * e.fl * 0.2; b.rotation.x = -cos(e.hitD || 0) * e.fl * 0.25; return; }
  if (e.th) { if (e.k === 'rift' && e.st !== 'dead') b.scale.x = 1 + sin(G.time * 2.4 + e.hx) * 0.03; if (e.st === 'dead') { const q = min(1, e.t / 0.7); r.root.visible = q < 1; b.scale.set(1 + q * 0.3, 1 - q, 1 + q * 0.3); if (random() < dt * 60) fx.spark(e.x + rnd(-1, 1), rnd(0.2, 2), e.z + rnd(-1, 1), '#d9b8ff', 3, 3, 0.22, 4, 0.7); } else { b.scale.setScalar(1 + e.fl * 0.04); b.rotation.z = sin(G.time * 46) * e.fl * 0.05; } return; }
  if (r.canli) {
    const c = r.canli; if (e.st === 'dead') { /* Beden toprağa karışırken ışığı yükselir */ if (e.t > 1 && e.t < 2.3 && fr() < dt * (e.c.big ? 70 : 22)) suste(() => fx.spark(e.x + (fr() - 0.5) * 2 * e.c.r, 0.1 + fr() * 0.5, e.z + (fr() - 0.5) * 2 * e.c.r, e.olR || '#ffd9a0', 1, 0.15, 0.13, 1.3, 0.95, -0.9)); if (r.fly && random() < dt * 30) fx.spark(e.x + rnd(-0.3, 0.3), 0.6 + e.t, e.z + rnd(-0.3, 0.3), e.c.blood, 1, 0.6, 0.2, 1.5, 0.7, -1); r.root.position.y -= max(0, e.t - (e.c.big ? 2 : 1.7)) * 1.7; r.root.visible = e.t < 2.5; }
    else { ince(r.look); if (r.heavy && m > 0.4 && c.adim) { const sd = (e.ad = -(e.ad || 1)), g = e.c.r * 0.45; fx.puff(e.x + cos(e.yaw) * sd * g, 0.05, e.z - sin(e.yaw) * sd * g, '#a08a68', 3, 0.8, 1.1, 0.15, 0.7, 0.3); if (e.c.big || random() < 0.6) A.stomp(e.x, e.z, e.c.big ? 1 : 0.5); } }
    c.adim = false; BAK.t = G.time; BAK.bx = P.x; BAK.bz = P.z; BAK.d = hypot(P.x - e.x, P.z - e.z); c.dusman(e, dt, BAK); return;
  }
  const flyR = r.wing || r.fly, low = r.quad || r.crawl || r.slug, seed = e.hx * 1.7 + e.hz;
  if (e.st === 'dead') {
    const f = min(1, e.t * (e.c.big ? 1.3 : 3.4)), g = f * f;
    if (r.crawl) { b.rotation.z = f * 2.9; b.position.y = r.hip * (1 - f * 0.35); for (const [u, d] of r.legs) { u.rotation.x += (-0.9 - u.rotation.x) * k; d.rotation.x += (1.6 - d.rotation.x) * k; } }
    else if (r.slug) { b.rotation.z = f * 2.6; b.position.y = r.hip * (1 - f * 0.2); pose(r, { head: [0.5, 0.6], tail: [0.4, 0.9], tail2: [0.3, 0.9] }, k); }
    else if (r.wing) { b.rotation.x = f * 1.2; b.rotation.z = e.spin * e.t * 5 * (1 - g * 0.6); b.position.y = r.hip * (1 - g) + 0.16; pose(r, { armR: [0, 0, 0.9], armL: [0, 0, -0.9], foreR: [0, 0, 0.8], foreL: [0, 0, -0.8] }, k); }
    else if (r.fly) { const q = 1 - min(1, e.t / 0.8); b.position.y = r.hip + 0.3 + e.t * 0.9; b.scale.set(0.4 + q * 0.6, 1 + (1 - q) * 0.7, 0.4 + q * 0.6); if (random() < dt * 40) fx.spark(e.x + rnd(-0.3, 0.3), 1 + e.t, e.z + rnd(-0.3, 0.3), e.c.blood, 1, 0.6, 0.2, 1.5, 0.7, -1); r.root.visible = q > 0.02; return; }
    else if (r.quad) { b.rotation.z = f * 1.5 * (e.spin > 0 ? 1 : -1); b.position.y = r.hip * (1 - f * 0.62); pose(r, { armR: [-0.5], armL: [-0.2], legR: [0.5], legL: [0.2], foreR: [0.9], foreL: [0.5], shinR: [-0.5], shinL: [-0.8], head: [0.4], torso: [0], tail: [0] }, k); }
    else { b.rotation.x = -f * 1.5; b.rotation.z = e.spin * f * 0.4; b.position.y = r.hip * (1 - f * 0.78); pose(r, { armR: [-2.4, 0, -0.6], armL: [-2.2, 0, 0.7], legR: [-0.3, 0, -0.2], legL: [-0.6, 0, 0.2], head: [-0.3], torso: [-0.1] }, k); }
    const sink = max(0, e.t - (e.c.big ? 1.1 : 0.95)); r.root.position.y -= sink * 2; if (e.t > 1.6) r.root.visible = false; return;
  }
  e.fall += ((e.st === 'stun' && e.down && e.t < e.dur - 0.28 ? 1 : 0) - e.fall) * min(1, dt * 13); const fj = e.fl * 0.42, stunned = e.st === 'stun';
  const g = gait(e.k, r, e.walk, m, G.time, seed, e.fall, pre), p = g.p, L = g.legs; let by = g.by, rx = g.rx, sy = g.sq || 1, sz = g.sz || 1;
  // Ağır yaratıkların adımı yeri döver
  if (r.heavy && m > 0.4 && g.foot < (e.fp ?? 1) - 0.4) { const sd = sin(e.walk) > 0 ? 1 : -1; fx.puff(e.x + cos(e.yaw) * sd * 0.4, 0.05, e.z - sin(e.yaw) * sd * 0.4, '#a08a68', 3, 0.8, 1.1, 0.15, 0.7, 0.3); if (e.c.big || random() < 0.6) A.stomp(e.x, e.z, e.c.big ? 1 : 0.5); } e.fp = g.foot;
  if (r.crawl) {
    for (const [u, d] of r.legs) for (const o of [u, d]) { const t = o.userData.t, q = 1 - exp(-32 * dt); o.rotation.x += (t[0] - o.rotation.x) * q; o.rotation.y += (t[1] - o.rotation.y) * q; }
    if (pre) p.torso = [-0.4]; else if (post) p.torso = [0.3]; if (r.armR) { const q = pre ? -0.9 : post ? 0.35 : sin(G.time * 2.4 + e.hx) * 0.14 - m * 0.25, o = post ? 0.5 : pre ? -0.2 : sin(G.time * 1.7 + seed) * 0.12; p.armR = [q, o]; p.armL = [q, -o]; } by += pre ? -0.07 : post ? 0.06 : 0;
  } else if (r.slug) {
    if (pre) { p.head = [-0.75 * wq, sin(e.t * 26) * 0.05]; p.torso = [-0.3 * wq]; p.tail = [0.1, 0.1]; sz = 1 - wq * 0.15; } else if (post) { p.head = [0.35]; p.torso = [0.12]; sz = 1.18; } if (stunned) p.head = [0.5, sin(e.t * 9) * 0.4];
  } else if (r.wing) {
    if (pre) { by += 0.25 * wq; p.torso = [-0.35]; p.head = [0.4]; } else if (post) { p.torso = [1.25]; p.head = [-0.9]; p.armR = [0, 0.5, 0.5]; p.armL = [0, -0.5, -0.5]; p.foreR = [0, 0, 0.3]; p.foreL = [0, 0, -0.3]; by -= 0.55; } if (stunned) { by -= 0.5; p.torso = [0.4, 0, sin(e.t * 12) * 0.5]; }
  } else if (r.hop) {
    if (e.hop > 0) { const q = e.hopQ, u = 1 - 2 * q; Object.assign(L, { armR: [-1], armL: [-1], legR: [1.3], legL: [1.3], shinR: [0.7], shinL: [0.7] }); p.torso = [-u * 0.4]; by = 0; sy = 1.06; } else if (pre) { by = -0.12 * wq; p.torso = [-0.12]; p.head = [-0.2 - 0.2 * wq]; sy = 1 - 0.14 * wq; } else if (post) { p.head = ph === 'gulp' ? [0.35] : [0.1]; p.torso = [0.12]; by = -0.08; sy = 0.86; } if (stunned) { p.torso = [0, 0, sin(e.t * 7) * 0.15]; p.head = [0.4]; }
  } else if (r.quad) {
    if (pre) { by = -0.17; p.torso = [0.16]; p.head = [-0.35, sin(e.t * 20) * 0.04]; const paw = ph === 'lunge' && e.at.len > 5.5 ? max(0, sin(e.t * 13)) * 0.7 : 0; Object.assign(L, { armR: [-0.65 + paw], armL: [-0.65], legR: [0.6], legL: [0.6], foreR: [0.1 + paw], foreL: [0.1], shinR: [-0.3], shinL: [-0.3] }); }
    if (ph === 'cast' && (pre || post)) { by = pre ? 0.3 * wq : -0.05; rx = pre ? -0.55 * wq : 0.05; p.head = pre ? [-0.4] : [0.4]; Object.assign(L, { armR: [pre ? -1.2 : -0.2], armL: [pre ? -0.9 : -0.2], foreR: [1.1], foreL: [0.9], legR: [0.45], legL: [0.45] }); }
    else if (post && ph === 'stab') { p.torso = [-0.35]; p.head = [0.35]; L.armR = [-1.1]; L.armL = [-0.9]; }
    if (e.st === 'act') { const q = gait(e.k, r, e.t * 26, 1, G.time, seed); Object.assign(L, q.legs); rx = q.rx * 1.4; by = q.by + 0.04; p.torso = [0.1]; p.head = [e.at.len > 5.5 ? 0.45 : -0.3]; if (e.at.len <= 5.5) { by = 0.28; Object.assign(L, { armR: [-1.35], armL: [-1.35], legR: [1.2], legL: [1.2] }); } }
    if (stunned) { p.torso = [0, 0, 0.25]; p.head = [0.5]; }
  } else {
    if (pre) Object.assign(p, ph === 'slam' ? { armR: [-2.9, 0.15], armL: [-2.9, -0.15], torso: [-0.3], weapon: [1.2] } : ph === 'sweep' ? { armR: [-1.45, -1.7], torso: [0.1, -0.7], weapon: [1.4] } : ph === 'cast' ? { armR: [-2.6, 0, -0.7], armL: [-2.6, 0, 0.7], torso: [-0.25], head: [-0.4] } : ph === 'bow' ? { armL: [-1.5, 0.75, 0], foreL: [-0.05], armR: [-1.35, 0.5 - wq * 1.1, 0], foreR: [-1.2 - wq * 0.75], torso: [0.02, -0.75], head: [0, 0.65], weapon: [0.2] } : ph === 'shoot' ? (e.c.shot ? { armR: [-2.3, 0, -0.3], armL: [-1.3, 0.3], torso: [-0.15, -0.2], weapon: [1.9] } : { armR: [-1.55, 0.2], armL: [-1.4, -0.5], torso: [0, -0.35], weapon: [0.2] }) : ph === 'lunge' ? { torso: [0.5], armR: [0.7], armL: [0.7], head: [-0.4] } : ph === 'puff' ? { torso: [-0.12], head: [-0.25, 0, sin(e.t * 34) * 0.08], armR: [-0.4, 0, -0.9], armL: [-0.4, 0, 0.9] } : { armR: [-0.9, -0.8], torso: [0, -0.4], weapon: [0.8] });
    if (pre && ph === 'puff') by = -0.05 + sin(e.t * 30) * 0.02; if (post) Object.assign(p, ph === 'slam' ? { armR: [-0.75, 0.2], armL: [-0.75, -0.2], torso: [0.6], weapon: [1.2] } : ph === 'sweep' ? { armR: [-1.4, 1.2], torso: [0.15, 0.7], weapon: [1.4] } : ph === 'bow' ? { armL: [-1.5, 0.7, 0], foreL: [-0.05], armR: [-0.7, -1.1, -0.2], foreR: [-0.9], torso: [0.02, -0.6], head: [0, 0.55] } : ph === 'cast' ? { armR: [-0.9, 0, -0.9], armL: [-0.9, 0, 0.9], torso: [0.35], head: [0.2] } : ph === 'lunge' ? { torso: [0.6], armR: [-1.4], armL: [-1.4] } : ph === 'puff' ? { torso: [0.3], head: [0.35] } : { armR: [-1.5, 0.4], torso: [0.2, 0.3], weapon: [1] });
    if (e.roar > 0) Object.assign(p, { armR: [-1.4, -1.3], armL: [-1.4, 1.3], torso: [-0.3 + sin(e.t * 40) * 0.04], head: [-0.5] }); if (stunned && !e.down) Object.assign(p, { torso: [0.35, sin(e.t * 5) * 0.2, sin(e.t * 6) * 0.12], head: [0.4], armR: [0.1], armL: [0.1] }); if (e.down) { Object.assign(p, { armR: [-2.2, 0, -0.6], armL: [-2, 0, 0.6] }); L.legR = [-0.5]; L.legL = [-0.2]; }
    if (!r.fly && (ph === 'stab' || ph === 'sweep' || ph === 'slam' || ph === 'bow') && !e.roar && (pre || post)) { const q = r.heavy ? 0.5 : 1; if (pre) { L.legR = [0.45 * q]; L.legL = [-0.4 * q]; L.shinR = [0.5 * q]; L.shinL = [0.4 * q]; by = -0.09 * q; } else if (ph !== 'bow') { L.legR = [-0.65 * q]; L.legL = [0.55 * q]; L.shinR = [0.45 * q]; L.shinL = [0.35 * q]; by = -0.13 * q; } }
  }
  // Saldırı hazırlığı donuk durmaz: gerilerek büyür, vuruştan hemen önce titrer
  if (pre && !r.crawl && !r.slug && ph !== 'bow') { const q = 0.5 + 0.6 * ez(wq), sh = wq > 0.6 ? sin(e.t * 55) * 0.03 : 0; for (const n of ['torso', 'head', 'armR', 'armL']) if (p[n]) p[n] = p[n].map((v, i) => v * q + (n === 'torso' && i < 2 ? sh : 0)); }
  const kl = pre || post ? 1 - exp(-20 * dt) : 1 - exp(-38 * dt); pose(r, p, post ? 1 - exp(-30 * dt) : flyR ? kl : k); if (L.legR || L.armR) for (const n in L) { const o = r[n]?.rotation, a = L[n]; if (o) { o.x += (a[0] - o.x) * kl; o.y += ((a[1] || 0) - o.y) * kl; o.z += ((a[2] || 0) - o.z) * kl; } } if (r.footR) ankle(r, L.phi);
  // Yediği vuruşun yönüne doğru sarsılır, yere düşünce sırtüstü yatar
  const f = e.fall, q = min(1, dt * 26), hopY = e.hop || 0; b.rotation.x += ((low || flyR ? rx : rx - f * 1.45) - cos(e.hitD || 0) * fj * (e.c.big ? 0.25 : 1) - b.rotation.x) * q; b.rotation.z += ((r.quad ? f * 1.4 : r.crawl || r.slug ? f * 2.6 : 0) + (g.rz || 0) * (1 - f) - sin(e.hitD || 0) * fj * (e.c.big ? 0.2 : 0.8) - b.rotation.z) * q;
  e.by = (e.by || 0) + (by - (e.by || 0)) * kl; b.position.y = r.hip * (1 - f * (r.quad ? 0.55 : low ? 0.25 : flyR ? 0.8 : 0.72)) * (r.hop ? sy : 1) + e.by + hopY / r.root.scale.y; b.scale.set(r.hop ? 2 - sy : 1, sy, sz);
}

// ---------- Ganimet ----------
const coin = merge([['cyl', [0.17, 0.17, 0.05, 16], '#ffc93c', [0, 0, 0], [1.57, 0, 0], 1, 1.7], ['tor', [0.15, 0.025, 18], '#fff0a0', [0, 0, 0], [0, 0, 0], 1, 1.8]]);
function lootMesh(it) {
  const g = new T.Group(); if (it) { const c = D.RARITY[rarOf(it)].color, o = new T.Group(), b = glowSprite(c, 1), koy = ([q, p, s]) => { const m = new T.Mesh(q, gearMat); m.scale.setScalar(s * 1.05); if (p[3]) m.rotation.set(-1.1, 0, 0.5); m.castShadow = true; o.add(m); }; if (geos[it.id] || MATGEO[it.id] || it.id.startsWith('anahtar')) koy(itemGeo(it.id)); else EI.sonra(it.id, (r) => koy((geos[it.id] ??= r))); // ilk kez düşen eşya ayrı çekirdekte yontulur, o sırada ışığı görünür
  b.scale.set(0.7, 5.5, 1); b.position.y = 1.9; b.material.opacity = 0.85; const h = glowSprite(c, 1.9); h.position.y = 0.1; g.add(o, b, h); g.userData.o = o; } else g.add(new T.Mesh(coin, propMat)); scene.add(g); return g;
}
// Yerde dönen parça: eşyalar dışındaki şeyler (anahtar) için
export function itemMesh(id, c) { const g = new T.Group(), [q, , s, m] = itemGeo(id), o = new T.Group(), k = new T.Mesh(q, m || gearMat), b = glowSprite(c, 1), h = glowSprite(c, 2); k.scale.setScalar(s * 0.95); k.rotation.z = 0.5; o.add(k); b.scale.set(0.8, 6, 1); b.position.y = 2; h.position.y = 0.1; g.add(o, b, h); g.userData.o = o; return g; }
// Sandıktan saçılan ganimet
export function spill(x, z, items, gold) {
  for (let i = 0; i < 9; i++) { const v = max(1, Math.ceil(gold / (9 - i))); gold -= v; G.loot.push({ gold: v, g: lootMesh(), x, z, vx: rnd(-3.4, 3.4), vz: rnd(-1, 4), y: 0.8, vy: rnd(5, 8), t: 0 }); }
  items.forEach((it, i) => { const a = (i - (items.length - 1) / 2) * 0.9; G.loot.push({ it, g: lootMesh(it), x, z, vx: sin(a) * 4, vz: cos(a) * 4, y: 0.9, vy: 7.5, t: -0.3 }); if (rarOf(it) >= 3) fx.ring(x, z, 4, D.RARITY[rarOf(it)].color, 0.9); });
}
function drop(e) {
  if (e.chest) SD.dropKey(e); if (e.gok) GT.broken(e); if (e.dev) DV.fallen(e); HZ.chance(e); HI.chance(e);
  const st = !!e.th, L = st ? e.mob : D.HAVA[e.k] ? (e.lvl < 6 ? 'wolf' : e.lvl < 9 ? 'guard' : e.lvl < 14 ? 'skel' : 'frostw') : e.k; const zen = e.c.big || st || e.az, para = zen || random() < DG.PARA; let gold = DG.kese(e.lvl, rnd(0.7, 1.3) * (e.k === 'boss' ? 15 : e.c.elite ? 7 : st ? 5 : e.az ? 4 : e.minion ? 0.3 : 1) * (1 + ST.gf / 100) * DY.kat('gold')); const n = !para ? 0 : e.c.big ? min(8, gold) : e.minion ? 1 : 2;
  for (let i = 0; i < n; i++) { const v = Math.ceil(gold / (n - i)); if (v < 1) break; gold -= v; G.loot.push({ gold: v, g: lootMesh(), x: e.x, z: e.z, vx: rnd(-3, 3), vz: rnd(-3, 3), y: 0.6, vy: 5, t: 0 }); } if (e.minion) return;
  { const t = OC.kademeOf(e.lvl), tas = e.c.mat === 'stone' || e.c.mat === 'crystal', n = e.c.big ? 2 + (e.c.boss ? 2 : 0) : random() < (tas ? 0.4 : 0.12) ? 1 : 0; if (n) { const q = random() < 0.5 ? t : max(0, t - 1); OC.cevherEkle(q, n); fx.text(e.x, 1.4, e.z, `+${n} ${OC.adi(q)}`, '#c8d2dc', 15); } }
  if (e.c.big) { const du = e.c.boss ? 2 : e.k === 'rift' ? 1 : e.lvl > 7 && random() < 0.5 ? 1 : 0; if (du) { S.dust += du; fx.text(e.x, 1.9, e.z, `+${du} toz`, '#d9b8ff', 16); } }
  G.dry = (G.dry || 0) + 1; const items = [], hard = e.dev ? 3 : e.c.boss ? 2 : e.c.elite || st || e.az ? 1 : 0, kad = e.kad || 0, ilk = e.c.big && !S.kc[e.k] && e.lvl >= 8; if (hard > 1) bossSay(kad);
  { const n = hard > 1 ? 2 : hard ? +(random() < 0.6) : e.lvl >= 5 && random() < 0.02 ? 1 : 0; if (n && e.lvl >= 5) { S.rune += n; fx.text(e.x, 2.3, e.z, `+${n} efsun taşı`, '#7fe8d8', 16); } }
  ZN.duser(e, hard); KP.duser(e); IT.oldu(e);
  if (e.avB) return; // boss avında ganimet sandıktan çıkar
  if (hard > 1 && e.lvl >= 14 && random() < 0.4) { ZN.ekle('kivilcim'); fx.text(e.x, 3.6, e.z, '+1 Mistik Kıvılcım', '#ff9ad0', 18); }
  // İlk av her zaman eşya düşürür; uzun şanssızlık serileri engellenir. Patron ilk yenilişte iki kristal parçayı da verir
  if (S.kills === 1) items.push('deri_zirh'); else if (e.k === 'boss') items.push(...(S.kc.boss ? [roll('boss')] : D.LOOT.boss)); else if (e.c.boss) { items.push(roll(L, 3), roll(L, 2.4)); if (random() < 0.4) items.push(roll(L, 2.2)); } else if (hard) { items.push(roll(L, e.az ? 1.8 : 2.2)); if (random() < (e.az ? 0.2 + 0.15 * (e.ln?.length || 0) : 0.6)) items.push(roll(L, 1.5)); } else if (random() < D.DROP * DY.kat('sans') || G.dry > 14) { items.push(roll(L)); G.dry = 0; }
  if (ONLY[e.k] && random() < onlyChance(e.k)) items.unshift(SF.esle(ONLY[e.k][0]));
  // Bir boss'u ilk kez devirmek boşa gitmez: ilk parça en az Destansı, on altıncı seviyeden sonra Efsanevi
  for (const id of items) { const it = mint(id, e.lvl, hard, kad, ilk && id === items[0] ? (e.c.boss && e.lvl >= 16 ? 3 : 2) : 0); G.loot.push({ it, g: lootMesh(it), x: e.x, z: e.z, vx: rnd(-2.5, 2.5), vz: rnd(-2.5, 2.5), y: 0.6, vy: 6.5, t: 0 }); if (rarOf(it) >= 3) { A.play('rare'); fx.ring(e.x, e.z, 3.5, D.RARITY[rarOf(it)].color, 0.8); } }
}
export const BAG = 60; // çantanın aldığı eşya sayısı
export const bagCount = () => S.inv.length - Object.keys(S.eq).length;
// Yerden alma: ayıklama açıksa seçilen nadirliğe kadar olan ve işe yaramayan eşya hemen demire döner
export function take(it) {
  if (settings.ayik > rarOf(it) && !it.lock && itemLvl(it) <= S.lvl && !better(it)) { const n = scrapV(it).iron; S.iron += n; fx.text(P.x, 2.1, P.z, `+${n} demir`, '#c8d2dc', 14); A.play('item'); UI.sync(); return true; } return give(it);
}
// odul: emekle kazanılmış ödül (görev, zindan, hediye). Çanta doluysa kaybolmaz, sınırın üstünde de konur
export function give(id, o = {}) {
  if (bagCount() >= BAG) { if (!o.odul) { UI.toast('Çantan dolu. Çantayı açıp "Yer aç" düğmesine bas'); return false; } setTimeout(() => UI.toast('Çantan doldu taştı. Ödülün yine de konuldu, yer açmayı unutma', 3600), 3200); }
  const it = typeof id === 'string' ? craft(id, o.l) : id; S.inv.push(it); DL.bul(it.id); A.play(rarOf(it) >= 3 ? 'rare' : 'item'); UI.loot(it, better(it)); UI.sync(); return true;
}
export const better = (it) => itemLvl(it) <= S.lvl && SF.uygun(it.id) && S.eq[D.ITEMS[it.id].slot] !== it.u && score(it) > score(itemOf(S.eq[D.ITEMS[it.id].slot]));
export function equip(u) { const it = itemOf(u), d = D.ITEMS[it.id]; if (!SF.uygun(it.id)) return UI.toast(`Bunu yalnız ${SF.kimin(it.id)} kullanabilir`); if (itemLvl(it) > S.lvl) return UI.toast(`${itemLvl(it)}. seviye gerekir`); S.eq[d.slot] = u; it.nw = 0; restat(); A.kusan(it.id); fx.spark(P.x, 1, P.z, D.RARITY[rarOf(it)].color, 22, 1.8, 0.16, 3, 0.7, 2); UI.sync(); save(); }
function updLoot(dt) {
  for (const l of G.loot) {
    l.t += dt; l.vy -= 16 * dt; l.y = max(0.35, l.y + l.vy * dt); l.vx *= exp(-3 * dt); l.vz *= exp(-3 * dt); l.x += l.vx * dt; l.z += l.vz * dt; if (abs(l.vx) + abs(l.vz) > 0.2) { const o = { x: l.x, z: l.z }; collide(o, 0.3); l.x = o.x; l.z = o.z; }
    const d = hypot(P.x - l.x, P.z - l.z); if (l.t > 0.6 && P.state !== 'dead' && d < (l.it || l.key ? 1.5 : 3.6)) { if (l.key) { l.dead = true; SD.takeKey(l.key); } else if (l.it) { if (l.t > (l.wait || 0) && (take(l.it) ? (l.dead = true) : ((l.wait = l.t + 3), false))) save(); } else { l.x += (P.x - l.x) * dt * 11; l.z += (P.z - l.z) * dt * 11; if (d < 0.7) { S.gold += l.gold; l.dead = true; A.play('coin'); UI.sync(); } } } if (l.t > 180) l.dead = true;
    l.g.position.set(l.x, H(l.x, l.z) + l.y + (l.it || l.key ? 0.3 + sin(l.t * 3) * 0.08 : 0), l.z); (l.g.userData.o || l.g).rotation.y = l.t * (l.it || l.key ? 1.6 : 2.6); if (l.dead) scene.remove(l.g);
  }
  if (G.loot.some((l) => l.dead)) G.loot = G.loot.filter((l) => !l.dead);
}

// ---------- Etkileşim ----------
const talkTo = (n) => QS.talk(n);
function interact(dt) {
  let b = null, bd = 2.6; const t = (x, z, label, fn, r = 0, on = 0) => { const d = hypot(P.x - x, P.z - z) - r; if (d < 2.6 && d - on < bd) { bd = d - on; b = { label, fn, x, z }; } }; // on: görevi olan, yanındaki sıradan işin önüne geçer
  if (P.fish) { const l = BL.label(); G.near = { label: l, fn: BL.pull }; return UI.use(l); }
  IF.spots(t); SE.spots(t); if (KIT) HU.spots(t); QS.spots(t); if (!G.run) for (const n of G.npcs) if (!(n.busy > 0)) t(n.x, n.z, { borin: 'Demirci', silahci: 'Silah satıcısı', zirhci: 'Zırh satıcısı', efsuncu: 'Efsuncu', otto: 'Gemi ustası, demirci', hugo: 'Cam ve efsun ustası', corvin: 'Liman Beyi', maeve: 'Kaçakçı' }[n.k] || 'Konuş', () => talkTo(n), n.k === 'quill' ? 0.6 : 0, abs(P.x - n.x) < 4 && abs(P.z - n.z) < 4 && QS.mark(n) ? 2.4 : 0);
  G.odaYer?.(t); SD.spots(t); BN.spots(t); BL.spots(t); SY.spots(t); AS.spots(t); HZ.spots(t); MD.spots(t); YO.spots(t); GZ.spots(t); EV.spots(t); YB.spots(t);
  D.SHRINES.forEach(([x, z, name], i) => { const d = hypot(P.x - x, P.z - z); if (d < 2.6) { if (G.atShrine !== i) { G.atShrine = i; const nw = !S.shr.includes(i), n = nw || S.cp !== i || P.hp < P.max || S.potions < POT; S.cp = i; heal(P.max); S.potions = max(S.potions, POT); if (nw) { S.shr.push(i); UI.banner('Sunak bulundu', `${name}: artık buraya yolculuk edebilirsin`); A.play('quest'); } else if (n && S.time > 4) { UI.toast(`${name}: can ve iksirler yenilendi`); A.play('potion'); } if (n) fx.ring(x, z, 3.5, '#5fc8ff', 0.7); UI.sync(); save(); } if (S.shr.length > 1) t(x, z, 'Yolculuk', () => UI.open('map'), 0.3); } else if (G.atShrine === i && d > 3.2) G.atShrine = null; });
  G.near = b; UI.use(b?.label);
}
const TUT = [
  ['Joystick ile yürü', 'Ekranın sol altına dokun ve sürükle', (t) => hypot(P.x - t.x, P.z - t.z) > 2.5, 'joy', 'Yürü', 'WASD ya da ok tuşlarını kullan'],
  ['Kuklaya üç kez vur', 'Saldırı düğmesine art arda bas, vuruşlar birbirine bağlanır', (t) => t.atk >= 3, 'atk', 0, 'Farenin sol tuşu ya da J. İmlecin yönüne vurursun'],
  ['Ağır saldırı dene', 'Yavaştır ama kalkan kırar ve sersemletir', (t) => t.heavy >= 1, 'heavy', 0, 'Farenin sağ tuşu ya da K. Kalkan kırar ve sersemletir'],
  ['Kaçın', 'Tam vuruş anında kaçınırsan enerji kazanırsın', (t) => t.dodge, 'dodge', 0, 'Boşluk tuşu. Tam vuruş anında kaçınırsan enerji kazanırsın'],
  ['Blok yap', 'Düğmeyi basılı tut. Son anda basarsan kusursuz blok olur', (t) => t.block > 0.35, 'block', 0, 'Shift tuşunu basılı tut. Son anda basarsan kusursuz blok olur'],
];
G.TUT = TUT;
function updTut() { const t = G.tut; if (!t) return; if (TUT[t.i][2](t)) { t.i++; Object.assign(t, { x: P.x, z: P.z, atk: 0, heavy: 0, dodge: 0, block: 0 }); A.play('coin'); if (t.i >= TUT.length) endTut(); else UI.tutorial(t); } }
export function endTut() { G.tut = null; S.tut = 1; UI.tutorial(null); UI.quest(); save(); }


export function target() { if (G.ev?.t === 'race') return BN.gateAt(); if (G.run) { let b = null, bd = 1e9; if (G.run.chest) return [G.run.chest.x, G.run.chest.z]; for (const e of G.run.L) { const d = hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; b = [e.x, e.z]; } } return b; } return SE.yonel(QS.targetOf(QS.tracked())); }
export function waypoint() { const t = target(); if (!t) return null; return G.run || hypot(t[0] - P.x, t[1] - P.z) < 9 ? t : route(t[0], t[1], P.x, P.z); }

// ---------- Döngü ----------
// Listeyi yerinde ayıklar: silinecek yoksa hiçbir şey ayrılmaz
function ayikla(L, sil) { let n = 0; for (let i = 0; i < L.length; i++) { const e = L[i]; if (!sil(e)) { if (n !== i) L[n] = e; n++; } } if (n !== L.length) L.length = n; return L; }
const olu = (h) => !!h.dead, bitik = (p) => !(p.t > 0);
let saveT = 0, zT = 0, lsT = 0;
const AIR = { leaf: ['#c8e86a', 1.6, -0.25], leafA: ['#ffa04a', 2.4, 0.3], fly: ['#fff0a0', 1.4, 0], spore: ['#a8ffe8', 2.2, -0.2], snow: ['#ffffff', 9, 0.75], ember: ['#ff8a3a', 4.5, -0.9], dust: ['#e8d8a8', 1.8, 0] };
// Huzmelerin gücü: sabah, akşam ve sisli bölgede belirgin, öğlen ince
const sisli = () => { const n = GN.now; return (0.16 + 0.34 * max(0, 1 - n.h) + 0.02 * n.n + ({ bog: 0.16, mantar: 0.12, orman: 0.08, orumcek: 0.14, tapinak: 0.1, sazlik: 0.12, fener: 0.1 }[G.zone?.id] || 0)) * (1 - 0.6 * n.rain) * (1 - 0.75 * n.n); };
const gokIsik = (dt) => GN.update(dt, { on: settings.gece || !!G.foto, wet: settings.hava, kis: MV.M.k === 0, fp: MV.FP[MV.M.k], fixed: G.mode === 'title' ? SN.TAN : G.zone?.id === 'yarik', zone: G.zone?.id }, { sun, hemi, sky, fog: scene.fog.color, cam: camP, glows: W.glows, low: GQ.at('efekt') === 0 });
const skyM = new T.Color();
// Bölge adı: sınırda gidip gelirken yazı yinelenmez. Yeni bölgede kısa süre kalınca, ya da o bölgeden epey uzaklaşıp dönünce çıkar
const BZ = { bek: null, t: 0, gor: new Map() };
function bolge(z, first) {
  if (first) { BZ.gor.clear(); BZ.bek = null; return; }
  if (!BZ.bek) BZ.gor.set(G.zone.id, { x: P.x, z: P.z, uzak: 0 });
  BZ.bek = z; BZ.t = 1.2;
}
function bolgeYaz() {
  for (const g of BZ.gor.values()) g.uzak = max(g.uzak, hypot(P.x - g.x, P.z - g.z));
  if (!BZ.bek || (BZ.t -= 0.4) > 0 || G.mode !== 'play') return;
  const z = BZ.bek, g = BZ.gor.get(z.id); BZ.bek = null; if (z.id !== 'orman' && (!g || g.uzak > 24)) UI.zone(z);
}
function atmosphere(dt) {
  if ((zT -= dt) <= 0) { zT = 0.4; const z = zoneAt(P.x, P.z); if (z !== G.zone) { const first = !G.zone; bolge(z, first); G.zone = z; skyT.set(z.sky); if (first) { MV.gok(skyT, skyM); sky.copy(skyM); } } bolgeYaz(); }
  if (GN.now.own !== S) { GN.now.own = S; GN.now.t = S.tod ?? 0.16; } MV.update(dt); MV.gok(skyT, skyM); SE.gok(skyM); sky.lerp(skyM, min(1, dt * (G.eski > 0 ? 2.4 : 0.9))); gokIsik(dt); SE.isik(sun, hemi);
  // Sabah sisi ve yağmur pusu: uzaklık yumuşakça kısalır
  if (G.fog0 && !G.foto) { const q = ((GN.now.t + 0.48) % 1) - 0.5, on = G.mode === 'play' && settings.gece && G.zone?.id !== 'yarik', m = on ? max(max(0, 1 - abs(q) / 0.085), GN.now.rain * 0.55, GN.now.kar * 0.45 + (GN.now.kar > 0.1 ? GN.now.fir * 0.45 : 0)) : 0; G.mist = (G.mist || 0) + (m - (G.mist || 0)) * min(1, dt * 0.6); scene.fog.near = G.fog0[0] * (1 - 0.42 * G.mist); scene.fog.far = G.fog0[1] * (1 - 0.24 * G.mist); }
  S.tod = GN.now.t; { const g = GN.now.n > 0.8; if (g !== G.gece) { if (g && G.mode === 'play' && G.gece === false) UI.toast('Gece çöktü. Gece avında deneyim %10 artar.'); G.gece = g; } } W.water.material.uniforms.fc.value.copy(scene.fog.color); W.water.material.uniforms.ff.value.set(scene.fog.near, scene.fog.far);
  IZ.adim(dt, G, camP); YA.adim(dt, camP, G.zone?.id, G.mode === 'play', KM.on(), sun.color, scene.fog.color); const nt = GN.now.n > 0.6 && !['snow', 'ember', 'spore'].includes(G.zone?.air), a = AIR[nt ? 'fly' : G.zone?.air] || AIR.leaf; if (random() < dt * a[1] * 6 * GQ.v(GQ.LIFE, 'canli')) { const up = G.zone.air === 'snow' || G.zone.air === 'leafA' ? rnd(4, 7) : rnd(0.3, 2.8); fx.spark(camP.x + rnd(-13, 13), up, camP.z + rnd(-13, 9), a[0], 1, 0.5, G.zone.air === 'snow' ? 0.14 : 0.12, 0.3, 3, a[2]); }
  { const id = G.zone?.id, q = id === 'bog' ? '#aebf9c' : id === 'yarik' ? '#7d5cc4' : 0; if (q && random() < dt * 5) fx.puff(camP.x + rnd(-14, 14), 0.4, camP.z + rnd(-14, 9), q, 1, 5, 0.35, 0.05, 4.5, 0.2); } // yere yakın sis
  if ((lsT -= dt) <= 0) { lsT = 0.2; const id = G.zone?.id, w = max(0, 1 - max(0, riverDist(P.x, P.z) - 4) / 12, 1 - max(0, hypot(P.x - D.LAKE[0], P.z - D.LAKE[1]) - D.LAKE[2]) / 14), f = W.fires.reduce((m, q) => max(m, 1 - hypot(q[0] - P.x, q[2] - P.z) / 7), 0); A.setGok(GN.now.n, GN.now.rain, GN.now.fir, MV.M.k === 0); A.listen(P.x, P.z, surface(P.x, P.z, id), GN.now.kar > 0.3 && id !== 'koy' ? 'snow' : G.zone?.air, w, f, new Set(G.enemies.filter((e) => e.st !== 'dead' && hypot(e.x - P.x, e.z - P.z) < 42).map((e) => e.k))); }
}
const tmpC = new T.Color(), bitmis = (e) => e.minion && e.st === 'dead' && e.t > 2.6;
let etkT = 0; // çevredeki işler saniyede on iki kez aranır
// Emniyet: konum bir hatayla sayı olmaktan çıkarsa son sağlam yere döner, dünya ekrandan silinmez
const safe = [0, 9]; function sound() {
  if (Number.isFinite(P.x + P.z + P.dir)) { safe[0] = P.x; safe[1] = P.z; } else { for (const k in P) if (Number.isNaN(P[k])) P[k] = 0; [P.x, P.z] = safe; P.dir = PI; P.gk = P.jog = 1; G.auto = null; UI.auto(false); }
  if (!Number.isFinite(camP.x + camP.y + camP.z)) { camP.set(P.x, H(P.x, P.z), P.z); G.lkx = G.lkz = 0; KM.reset(); }
}
// Kalabalıkta yalnız en yakındaki yaratıklar tam ayrıntıyla çizilir, arkadakiler sade hâliyle: altmış yaratıkta karta giden üçgen yarıdan aza iner
const kalU = []; let kalN = 0, kalY = 15; function kalabalik(lod) {
  if (kalN-- > 0) return kalY; kalN = 7; kalU.length = 0; for (const e of G.enemies) if (e.rig && !e.c.big && e.st !== 'dead') { const u = hypot(e.x - P.x, e.z - P.z); if (u < 15) kalU.push(u); }
  const n = max(5, Math.round(12 * min(1.7, lod))), t = 15 * lod; if (kalU.length > n) { kalU.sort((a, b) => a - b); return (kalY = min(t, max(3.2, kalU[n]))); } return (kalY = t);
}
export function step(dt) {
  G.time += dt; G.cx = camP.x; G.cz = camP.z; uni.t.value = G.time % 3600; for (const k of W.spin) { k.rotation.y += dt; k.position.y = k.userData.y + sin(G.time * 1.6) * 0.09; } if (W.mill) W.mill.rotation.z += dt * 0.5; if (KIT) kiyiAdim(W, G.time);
  W.flick.forEach(([f, s], i) => f.visible && f.scale.setScalar(s * (0.92 + 0.12 * sin(G.time * 11 + i) * sin(G.time * 7.3)))); for (const [x, y, z, s] of W.fires) if (abs(x - camP.x) < 22 && abs(z - camP.z) < 22 && random() < dt * 6) fx.spark(x + rnd(-0.35, 0.35) * s, y - H(x, z), z + rnd(-0.35, 0.35) * s, pick(['#ff9a3a', '#ffd06a', '#ff5a20']), 1, 0.5, 0.1, 2.6, 1.1, -1.2);
  const gu = W.gate.material.uniforms.o; gu.value += ((WG.sealed ? 1 : 0) - gu.value) * min(1, dt * 2); W.gate.visible = gu.value > 0.02 && hypot(P.x - D.ARENA[0], P.z - D.ARENA[1]) < 60; atmosphere(dt);
  if (G.mode === 'title') { [P.x, P.z] = D.ARENA; SN.step(dt, P.rig); fx.update(dt); return; }
  const real = dt; if (G.slow > 0) { G.slow -= real; dt *= G.slowK; } S.time += real; G.gateMsg = max(0, (G.gateMsg || 0) - real); if (G.foe && ((G.foeT -= real) <= 0 || G.foe.st === 'dead' || !G.foe.rig)) G.foe = null;
  activate(real); updPlayer(dt); sound(); yerler(); for (const e of G.enemies) updEnemy(e, dt); for (const e of G.mobs) if (!e.rig && e.st === 'dead') e.t += dt; if (G.mobs.some(bitmis)) { for (const e of G.mobs) if (e.minion && e.st === 'dead' && e.t > 1.6 && e.rig) sleep(e); G.mobs = G.mobs.filter((e) => !(e.minion && e.st === 'dead' && !e.rig)); }
  updHazards(dt); updPools(dt); updShots(dt); HM.update(dt); KL.update(dt); EL.update(dt); SF.update(dt); KR.update(dt); EV.update(dt); YB.update(dt); updLoot(dt); QS.update(dt); SE.update(dt); QL.update(dt); SD.update(dt); BN.update(dt); GT.update(dt); HZ.update(dt); MD.update(dt); OC.update(dt); HI.update(dt); YO.update(dt); BL.update(dt); YD.update(dt); SY.update(dt); BK.update(dt); DV.update(dt); GZ.update(dt); AS.update(dt); AZ.update(dt); HY.update(dt); HD.update(dt); KD.update(dt); KM.update(dt, saveSettings); KN.update(dt); YT.update(dt, strike); if (G.mark && hypot(G.mark[0] - P.x, G.mark[1] - P.z) < 2.2) { G.mark = null; UI.toast('İşaretlediğin yere vardın'); }
  // Beş parçalık takım, takanın çevresinde kendi renginde ince bir ışıltı bırakır
  if (ST.aura && P.state !== 'dead' && random() < dt * 7) { const a = random() * 6.28, r = 0.35 + random() * 0.3; fx.spark(P.x + cos(a) * r, 0.2 + random() * 1.1, P.z + sin(a) * r, ST.aura, 1, 0.15, 0.13, 1.1, 0.9, 0); } if ((etkT -= real) <= 0 || P.fish) { etkT = 0.08; interact(dt); } KOY.update(dt); KOY.push(P); EC.push(P); inceAk(dt, !G.foe && P.state !== 'dead'); updTut(); animPlayer(dt); const lod = GQ.v(GQ.LOD, 'detay') * AKIS.Y.lod, yk = kalabalik(lod); for (const e of G.enemies) if (e.rig) { const dz = camP.z - e.z, seen = G.fr ? KM.seen(e.x, e.z, e.c.r) : dz < 34 && dz > -13 && abs(e.x - camP.x) < (camD + 2 + max(0, dz) * 0.7) * 0.37 * cam.aspect + 3; e.rig.root.visible = seen; { const u = hypot(e.x - P.x, e.z - P.z); e.uz = u; e.rig.far = !e.c.big && e !== G.foe && u > (e.rig.far ? 0.9 : 1) * yk; } if (!seen) place(e); else if (e.rig.far && e.uz > (AKIS.Y.cpu ? 17 : 25) && SAKIN.has(e.st) && !(e.flash > 0) && (e.bek = (e.bek || 0) + 1) < 2) { e.bdt = (e.bdt || 0) + dt; place(e); e.rig.root.rotation.y = e.yaw ?? e.dir; } else { animEnemy(e, dt + (e.bdt || 0)); e.bek = e.bdt = 0; } } fx.gor(camP.x, camP.z, V.w, camD, dt); fx.update(dt); SR.update(dt, cam);
  const boss = G.enemies.find((e) => e.c.big && e.st !== 'dead' && (e.c.still ? e.aggro > 0 : e.st !== 'idle' && e.st !== 'back')); G.big = boss; UI.boss(boss || G.bar); A.setMood(boss ? 'boss' : G.zone?.mood || 'calm'); if ((tehN -= real) <= 0) { tehN = 0.3; let v = 0; if (P.state !== 'dead' && !P.fish) for (const e of G.enemies) if (e.st !== 'dead' && e.k !== 'dummy') { const d = hypot(e.x - P.x, e.z - P.z); if (d < 14 && !e.duel && YD.dovuste(e)) { v = 2; break; } if (d < 14 && !e.c.peace) v = 1; } A.tehlike(v, boss && boss.hp / boss.max < 0.33); }
  if (P.state === 'dead' && (G.deadT -= real) <= 0 && G.mode === 'play') { if (YD.kaldir()) goS('idle'); else { G.mode = 'dead'; UI.dead(); } } if ((saveT += real) > 6) { saveT = 0; save(); }
}
// Ateş ışığı en yakın ateşe söner-yanar geçişle taşınır, çarpışma parlaması hızla söner
let fi = null, fiT = 0, tehN = 0;
function lights(dt) {
  if ((fiT -= dt) <= 0) { fiT = 0.3; let b = null, bd = 15; for (const f of W.fires) { const d = hypot(f[0] - P.x, f[2] - P.z) - (f === fi ? 1.5 : 0); if (d < bd) { bd = d; b = f; } } lights.want = b; }
  const w = lights.want; if (w !== fi) { fireL.intensity -= dt * 60; if (fireL.intensity <= 0 || !fi) { fi = w; fireL.intensity = 0; if (fi) fireL.position.set(fi[0], fi[1] + 1.1, fi[2]); } }
  if (fi && fi === w) { const t = (9 + 8 * min(1, uni.nt.value)) * min(1.4, fi[3]) * (0.9 + 0.1 * sin(G.time * 11) * sin(G.time * 7.3) + 0.06 * sin(G.time * 23)); fireL.intensity += (t - fireL.intensity) * min(1, dt * 8); }
  hitL.intensity = hitL.intensity < 0.05 ? 0 : hitL.intensity * exp(-7 * dt); const a = fireL.position, b = hitL.position; uni.f1.value.set(a.x, a.y, a.z, fireL.intensity * 0.8); uni.f2.value.set(b.x, b.y, b.z, hitL.intensity * 0.8); uni.hc.value.copy(hitL.color);
  for (const f of W.fires) if (abs(f[0] - camP.x) < 20 && abs(f[2] - camP.z) < 20 && random() < dt * 2.2) fx.puff(f[0], f[1] - H(f[0], f[2]) + 1.5 * f[3], f[2], '#4a4642', 1, 1.3 * f[3], 0.25, 0.9, 2.4, 0.26);
}
const SCR = [0, 0, 0], scr = (x, y, z) => { tmp.set(x, y, z).project(cam); if (tmp.z > 1) { SCR[0] = SCR[1] = -9999; SCR[2] = 2; } else { SCR[0] = (tmp.x * 0.5 + 0.5) * vw; SCR[1] = (-tmp.y * 0.5 + 0.5) * vh; SCR[2] = tmp.z; } return SCR; }; // hep aynı dizi döner: sonuç hemen okunur, saklanmaz
// Karsız mevsimde zeminin kar hesabı taşımayan kısa gölgelendiricisi kullanılır. Arkada derlenir, hazır olunca geçilir; kar başlarsa karlısı zaten hazırdır
let zemH = 0; function zeminBak() {
  const kr = uni.mv.value.x > 0.001 ? 1 : 0, Z = W.zemin; if (G.gpu || kr === Z.kr()) return; if (kr || zemH === 2) return Z.sec(kr); if (zemH || G.mode !== 'play') return; zemH = 1;
  const k = new T.Group(); for (const oz of [0, 1]) { const m = new T.Mesh(W.zy[0].geometry, Z.al(oz, 0)); m.receiveShadow = true; k.add(m); } const e = RD.toneMappingExposure; CZ.hedef(); const p = RD.compileAsync(k, cam, scene); RD.setRenderTarget(null); RD.toneMappingExposure = e; p.then(() => { zemH = 2; }, () => { zemH = 3; });
}
// Dünyanın çizimi: kemikler bir kez hesaplanır, aynı türden yaratıklar öbeklenir
// Görünmeyen köylü, at ve gezginlerin eklemleri çizim öncesinde hesaplanmaz; yeniden göründükleri karede hepsi baştan kurulur
let atla = false; { const O = T.Object3D.prototype, eski = O.updateMatrixWorld; O.updateMatrixWorld = function (f) { if (atla && !this.visible) { this.atl = true; return; } if (this.atl && atla) { this.atl = false; f = true; } eski.call(this, f); }; }
function ciz() { zeminBak(); atla = true; try { scene.updateMatrixWorld(); } finally { atla = false; } scene.matrixWorldAutoUpdate = false; try { SR2.topla(scene, cam, sun.castShadow ? sun.shadow.camera : null, EC.EKRAN.length ? G.enemies.concat(EC.EKRAN) : G.enemies); CZ.ciz(scene, cam); } finally { SR2.birak(); scene.matrixWorldAutoUpdate = true; } }
export function render(dt = 0.016) {
  const title = G.mode === 'title', la = title ? 0 : G.ucY != null ? 4 : G.foe ? 0.25 : P.at?.s === 'on' ? 1.2 + 2.6 * min(1, P.at.m || 0) : 1.2, k = 1 - exp((G.foe ? -5 : -7) * dt), wide = vw > vh; if (!title) { G.lkx = (G.lkx || 0) + (sin(P.dir) * la - (G.lkx || 0)) * (1 - exp(-3.5 * dt)); G.lkz = (G.lkz || 0) + (cos(P.dir) * la - (G.lkz || 0)) * (1 - exp(-3.5 * dt)); tmp.set(P.x + G.lkx, G.ucY ?? SE.ucuyor()?.abs ?? H(P.x, P.z), P.z + G.lkz); // ucY: rüzgârla uçarken kamera da yükselir
    if (G.big?.rig && G.big.st !== 'dead') { const dx = G.big.x - P.x, dz = G.big.z - P.z, l = hypot(dx, dz) || 1, m = min(3.6, l * 0.38); tmp.x += dx / l * m; tmp.z += dz / l * m; } camP.lerp(tmp, G.big ? k * 0.6 : k); }
  // Sarsıntı rastgele titremez: yavaş ve sönümlü bir salınımdır, bakış yönünü bozmaz. Şiddeti ayarlardan gelir
  G.shake = max(0, G.shake - dt * 1.7); const s = G.shake * G.shake * settings.shake / 100 * 0.55, kk = G.kick || [0, 0], ks = G.ks || [0, 0], kq = 1 - exp(-16 * dt), kv = settings.shake / 100, port = title ? 0 : wide ? 0.1 : 1.1; ks[0] += (kk[0] * kv - ks[0]) * kq; ks[1] += (kk[1] * kv - ks[1]) * kq; kk[0] *= exp(-9 * dt); kk[1] *= exp(-9 * dt); G.kick = kk; G.ks = ks;
  G.shT = (G.shT || 0) + dt; const ox = sin(G.shT * 29) * s * 0.7 + ks[0], oy = sin(G.shT * 24 + 1) * s, oz = ks[1];
  { const k = title ? 0 : EV.kad.v; cam.position.set(camP.x + ox, camP.y + camD * (0.69 - 0.28 * k) + oy, camP.z + camD * (0.724 - 0.12 * k) + port + oz); cam.lookAt(cam.position.x, camP.y + 0.6 + 0.55 * k + oy, camP.z + port + oz); } const fr = KM.on(); if (fr !== G.fr) { G.fr = fr; uni.cut.value = fr ? 1 : 0; resize(); } if (!fr && !title && G.gokAcik) { G.gokAcik = 0; FT.gok(cam, false); } if (fr) KM.place(cam, dt, H, { d: camD * 0.42 * (wide ? 1 : 1.2), x: ox * 0.5, y: oy * 0.5, z: oz * 0.5 });
  if (title) SN.view(cam, camP, wide); else stud.value = 0.42 * min(1, hemi.intensity * (hemi.color.r + hemi.color.g + hemi.color.b) / 3 / 1.6);
  if (title) { G.gokAcik = 1; FT.gok(cam, true); }
  { const sn = (q) => Math.round(q * 4) / 4, lc = fr ? KM.fwd(6) : [camP.x, camP.z]; CZ.gunes(sun, sn(lc[0]), sn(camP.y), sn(lc[1]), title ? [-9, 12, 11.5] : GN.sunPos(), W.sv); } if (G.foto) { gokIsik(1e-4); FT.cam(cam, dt); cam.near = 0.15; cam.far = 62; cam.fov = 40; scene.fog.near = 22; scene.fog.far = 56; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); V.far = title ? 34 : camD * 0.9 + 2; V.near = title ? 14 : camD * 0.373 + 1.6; V.g = null; V.all = title; let vx = camP.x, vz = camP.z; if (G.foto) { V.far = V.near = 30; V.d = 34; V.w = 0.5; V.g = [vx, vz, 42]; } else if (fr) { [vx, vz] = KM.fwd(9); V.far = V.near = 30 * max(1, GQ.v(GQ.FAR, 'uzak')); V.d = 34; V.w = 0.55; V.g = [...KM.fwd(13), 42]; } stream(W, vx, vz, V); lights(dt);
  uni.pl.value.set(P.x, P.y + 0.9, P.z).applyMatrix4(cam.matrixWorldInverse); { const m = cam.matrixWorldInverse.elements; uni.up.value.set(m[4], m[5], m[6]); }
  UF.kipi(!title && !fr && !G.foto && GQ.at('detay') < 3); // yakın kamerada ve fotoğrafta tam ayrıntı
  RD.info.reset(); // Savaşçı durup çevre sakinken gölgeler iki karede bir tazelenir; gözle ayırt edilmez, kart yarı yarıya az çalışır
  const sakin = !title && !G.foto && !G.foe && P.state === 'idle' && hypot(I.x, I.z) < 0.05 && !G.auto; G.kare = (G.kare || 0) + 1; if (sun.castShadow && !(G.kare % max(sakin ? 2 : 1, AKIS.Y.golge))) RD.shadowMap.needsUpdate = true; ciz(); overlay();
}
// Seviye farkına göre isim rengi
const lvCol = (l) => { const d = l - S.lvl; return d > 3 ? '#ff5a4a' : d > 1 ? '#ff9a4a' : d > -3 ? '#fff4dc' : '#b8c4b0'; };
export const plates = [];
const HAL = [['don', 'ice', '#d5f3ff'], ['usu', 'snow', '#9fe4ff'], ['yan', 'fire', '#ff9a4a'], ['isl', 'damla', '#6fc4ff'], ['kan', 'damla', '#ff6a5a']];
function halciz(c, e, x, y) { if (!(e.don > 0 || e.usu > 0 || e.yan > 0 || e.isl > 0 || e.kan > 0 || e.crk > 2)) return; let n = 0; const put = (ic, col) => { c.save(); c.translate(x + n++ * 14, y - 6.5); c.scale(13 / 512, 13 / 512); c.lineWidth = 90; c.strokeStyle = 'rgba(8,12,20,.8)'; const q = hal(ic); c.stroke(q); c.fillStyle = col; c.fill(q); c.restore(); }; for (const [k, ic, col] of HAL) if (e[k] > 0 && !(k === 'usu' && e.don > 0)) put(ic, col); if (e.crk > 2) put('kirik', '#ffcf8a'); }
function bitir(c, x, y, label, F) { const k = 1 + sin(G.time * 9) * 0.08; c.save(); c.translate(x, y - 8); c.scale(k, k); c.beginPath(); c.arc(0, -8, 15, 0, 7); c.fillStyle = 'rgba(60,32,6,.88)'; c.fill(); c.strokeStyle = '#ffd05a'; c.lineWidth = 2; c.stroke(); c.translate(-10, -18); c.scale(20 / 512, 20 / 512); c.fillStyle = '#ffe9b0'; c.fill(hal('infaz')); c.restore(); }
// Ekran dışından gelen saldırı: kenarda kırmızı ok belirir, saldırı yaklaştıkça dolar
function tehdit(c) {
  if (P.state === 'dead' || G.foto) return; let n = 0;
  for (const e of G.enemies) {
    if (e.st !== 'wind' || e.duel || n > 3) continue; const [x, y] = scr(e.x, e.rig.root.position.y + e.c.h * 0.5, e.z); if (x > 6 && x < vw - 6 && y > 6 && y < vh - 6) continue;
    const a = atan2(e.x - P.x, e.z - P.z), [x0, y0] = scr(P.x, P.y + 1, P.z), [x1, y1] = scr(P.x + sin(a), P.y + 1, P.z + cos(a)), q = atan2(y1 - y0, x1 - x0), k = min(1, e.t / (e.dur || 1)), hw = vw / 2 - 74, hh = vh / 2 - 46, r = 1 / Math.max(abs(cos(q)) / hw, abs(sin(q)) / hh); n++;
    let X = vw / 2 + cos(q) * r, Y = vh / 2 + sin(q) * r; if (vw > vh) { if (X > vw * 0.72 && Y > vh * 0.42) X = vw * 0.72; if (X < vw * 0.2 && Y > vh * 0.6) X = vw * 0.2; if (X < vw * 0.4 && Y < 122) Y = 122; } c.save(); c.translate(X, Y); c.rotate(q); c.scale(0.85 + 0.35 * k, 0.85 + 0.35 * k); c.globalAlpha = 0.55 + 0.45 * k; c.lineJoin = 'round'; c.beginPath(); c.moveTo(15, 0); c.lineTo(-9, -13); c.lineTo(-3, 0); c.lineTo(-9, 13); c.closePath(); c.lineWidth = 5; c.strokeStyle = 'rgba(30,4,4,.85)'; c.stroke(); c.fillStyle = k > 0.7 ? '#ffd9a0' : '#ff4a34'; c.fill(); c.restore();
  }
}
// Hedef en önde, ötekiler yakından uzağa; liste her karede yeniden dizildiği için yerine sokarak sıralanır
function yakinEkle(e) { let i = yakinL.length; const f = G.foe; if (e === f) i = 0; else while (i > 0 && yakinL[i - 1] !== f && yakinL[i - 1].uzk > e.uzk) i--; yakinL.push(e); for (let q = yakinL.length - 1; q > i; q--) yakinL[q] = yakinL[q - 1]; yakinL[i] = e; }
// Aynı türün adı yakında yazılmış mı (n: bu karede yer tutan etiket sayısı)
function adVar(n, k, x, y) { for (let i = 0; i < n; i++) { const u = KUL[i]; if (u[4] === k && abs(u[0] - x) < 105 && abs(u[1] - y) < 44) return true; } return false; }
const etiket = (c, q, x, y) => YZ.etBas(c, q, x - q.w / 2, y);
// Av serisi sayacı: yatayda görev kutusunun sağında, dikeyde haritanın altında durur
const seriYer = () => (vw > vh ? [max(236, vw * 0.29), 92] : [18, vh * 0.42]);
const yakinL = [], KUL = [], GEZ = [], BASLAR = ['700 14px "Fira Sans Condensed",sans-serif', '900 24px "Fira Sans Condensed",sans-serif'], AF = ['700 13px "Fira Sans Condensed",sans-serif', '700 15px "Fira Sans Condensed",sans-serif', '700 10px "Fira Sans Condensed",sans-serif', '700 11px "Fira Sans Condensed",sans-serif'];
let yolN = null, yolT = 0; // yön oku: yolu her karede değil, saniyede yedi kez arar
function overlay() {
  const c = ox, F = '"Fira Sans Condensed",sans-serif'; c.setTransform(odpr, 0, 0, odpr, 0, 0); c.clearRect(0, 0, vw, vh); if (G.mode === 'title') return; c.textAlign = 'center'; c.lineJoin = 'round'; plates.length = 0;
  YZ.etOlcek(odpr); YZ.etKare(); const label = (t, x, y, col, font, w) => etiket(c, YZ.et(t, col, font, w), x, y);
  // Yaratıkların üstünde ad, seviye ve can barı
  frameN++; let kn = 0; yakinL.length = 0; for (const e of G.enemies) if (e.st !== 'dead' && e.k !== 'dummy') { e.uzk = hypot(e.x - P.x, e.z - P.z); if (e.uzk < 15 || e.hp < e.max) yakinEkle(e); }
  for (const e of yakinL) { const d = e.uzk;
    if (e === G.big) { const [x, y] = scr(e.x, e.rig.root.position.y + e.c.h + 0.3, e.z); halciz(c, e, x - 8, y); if (e.sers && e.st === 'stun' && P.state !== 'inf') bitir(c, x, y - 8, label, F); continue; } // üstteki büyük çubuk zaten gösteriyor
    let [x, y] = scr(e.x, e.rig.root.position.y - (e.y || 0) * 0.6 + e.c.h + 0.35, e.z); const y0 = y; if (x < -40 || x > vw + 40 || y < 10 || y > vh) continue; const foe = e === G.foe, big = e.c.big, a = min(1, foe ? 1 : (15.5 - d) / 4); if (a <= 0 && e.hp >= e.max) continue; c.globalAlpha = max(0.35, a);
    const sayi = foe || big, w = big ? 104 : foe ? 72 : 54, h = big ? 10 : foe ? 8 : 4, k = max(0, e.hp / e.max), dolu = !sayi && e.hp >= e.max; // sayı yalnız hedefte ve güçlüde; canı tam olanda çubuk da yoktur
    // Kalabalıkta aynı türden yaratıkların adı bir kez yazılır, ötekiler yalnız can çubuğu gösterir; çubuklar üst üste binmez
    const f0 = big ? AF[1] : AF[0], nm = settings.names || foe; let q1 = null, q2 = null; if (nm) { q1 = e.q1 = YZ.etTut(e.q1, e.svT?.l === e.lvl ? e.svT.t : (e.svT = { l: e.lvl, t: `Sv ${e.lvl}` }).t, big ? '#ffe9b0' : '#9fd8ff', f0); q2 = e.q2 = YZ.etTut(e.q2, e.c.name, e.az ? e.az.c : big ? '#ffc95a' : lvCol(e.lvl), f0); } const tw = nm ? q1.w + 6 + q2.w : 0; if (nm && !foe && !big && !e.az && adVar(kn, e.k, x, y)) e.dar = G.time + 0.6; const dar = e.dar > G.time && !foe && nm; if (dolu && (dar || !nm)) { plates.push(e); if (e.st === 'wind') label('!', x, y - 8, '#ffcf3c', BASLAR[1], 5); continue; } const hw = max(w + 6, dar ? 0 : tw) / 2, tp = nm && !dar ? 18 : 4;
    for (let q = 0, m = 1; m && q < 6; q++) { m = 0; for (let i = 0; i < kn; i++) { const u = KUL[i]; if (abs(u[0] - x) < u[3] + hw - 4 && y - tp < u[1] + 11 && y + 11 > u[2]) { y = u[2] - 12; m = 1; } } } { const u = (KUL[kn++] ??= [0, 0, 0, 0, '']); u[0] = x; u[1] = y; u[2] = y - tp; u[3] = hw; u[4] = e.k; } { const w = y - y0; e.py = e.pyT === frameN - 1 ? e.py + (w - e.py) * 0.2 : w; e.pyT = frameN; y = y0 + e.py; } e.hs = e.hs == null || e.hs < k ? k : e.hs + (k - e.hs) * 0.12; plates.push(e);
    if (nm && !dar) { const x0 = x - tw / 2; YZ.etBas(c, q1, x0, y - 5); YZ.etBas(c, q2, x0 + q1.w + 6, y - 5); }
    if (!dolu) { c.fillStyle = sayi ? 'rgba(6,9,16,.9)' : 'rgba(6,9,16,.72)'; c.beginPath(); c.roundRect(x - w / 2 - (sayi ? 2 : 1), y - (sayi ? 2 : 1), w + (sayi ? 4 : 2), h + (sayi ? 4 : 2), sayi ? 3 : 2); c.fill(); c.fillStyle = '#ffe3a0'; c.fillRect(x - w / 2, y, w * e.hs, h); c.fillStyle = big ? '#d2551f' : '#c4302a'; c.fillRect(x - w / 2, y, w * k, h); c.fillStyle = big ? '#f58a42' : '#f2604c'; c.fillRect(x - w / 2, y, w * k, h * 0.45); } if (foe) { c.strokeStyle = '#ffd05a'; c.lineWidth = 1.4; c.strokeRect(x - w / 2 - 2, y - 2, w + 4, h + 4); }
    // Güçlü yaratığın denge çubuğu: dolunca bitiriş yapılabilir
    const gu = IF.guclu(e), dn = gu ? IF.denge(e) : 0; if (dn > 0.02) { c.fillStyle = 'rgba(6,9,16,.9)'; c.fillRect(x - w / 2 - 2, y + h + 2, w + 4, 5); c.fillStyle = dn >= 1 ? (sin(G.time * 14) > 0 ? '#fff6d8' : '#ffcf4a') : '#e8c15a'; c.fillRect(x - w / 2, y + h + 3, w * dn, 3); }
    halciz(c, e, x + w / 2 + 6, y + h / 2); if (e.sers && e.st === 'stun' && P.state !== 'inf') bitir(c, x, y - (nm && !dar ? 26 : 12), label, F);
    if (sayi) { const v = Math.ceil(e.hp); if (e.cnV !== v || e.cnM !== e.max) { e.cnV = v; e.cnM = e.max; e.cnT = `${v}/${e.max}`; } etiket(c, (e.q3 = YZ.etTut(e.q3, e.cnT, '#ffffff', big ? AF[3] : AF[2], 2.4)), x, y + h - (big ? 1 : 0.4)); } if (e.st === 'wind') label('!', x, y - (nm && !dar ? 20 : 8), '#ffcf3c', BASLAR[1], 5);
  }
  c.globalAlpha = 1; for (const l of G.loot) if (l.it && hypot(l.x - P.x, l.z - P.z) < 14) { const [x, y] = scr(l.x, l.g.position.y + 0.75, l.z), i = D.ITEMS[l.it.id]; label(i.name + (l.it.up ? ` +${l.it.up}` : ''), x, y, D.RARITY[rarOf(l.it)].color, BASLAR[0]); }
  if (settings.benAd && S.ad && P.state !== 'dead' && !G.foto) { const [x, y] = scr(P.x, P.rig.root.position.y + (P.at?.s === 'on' ? 2.9 : boyu[S.look] || 2.2), P.z); c.globalAlpha = G.foe ? 0.6 : 1; label(S.ad, x, y, '#ffe7a8', AF[0]); c.globalAlpha = 1; }
  for (const n of G.npcs) if (hypot(n.x - P.x, n.z - P.z) < 15) { const [x, y] = scr(n.x, n.r.root.position.y + 2.2, n.z); label(n.n, x, y, '#9fe8b0', BASLAR[0]); const m = QS.mark(n); if (m) { const b = sin(G.time * 4) * 3; label(m[0], x, y - 18 + b, m[1], '800 30px Grenze,serif', 6); } }
  // Gezginlerin adı ve konuşma balonu
  GEZ.length = 0; for (const h of GZ.crew) GEZ.push(h); if (YO.yl.h) GEZ.push(YO.yl.h); if (G.odaL) for (const h of G.odaL) GEZ.push(h);
  for (const h of GEZ) if (h.r?.root.visible && hypot(h.x - P.x, h.z - P.z) < (h.o ? 30 : 17)) { const [x, y] = scr(h.x, h.r.root.position.y + 2.15, h.z); label(h.dl == null ? h.name : `Sv ${GZ.lvl(h)}  ${h.name}`, x, y, h.grp > 0 ? '#8dffa8' : '#8fc8ff', AF[0]); if (h.msgT > 0 && h.msg) { c.globalAlpha = min(1, h.msgT * 3); c.font = `700 13px ${F}`; const w = c.measureText(h.msg).width + 18; c.fillStyle = 'rgba(12,18,30,.86)'; c.strokeStyle = 'rgba(214,170,96,.75)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(x - w / 2, y - 45, w, 24, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 5, y - 21.5); c.lineTo(x, y - 15.5); c.lineTo(x + 5, y - 21.5); c.fill(); c.fillStyle = '#ffeccb'; c.fillText(h.msg, x, y - 28); c.globalAlpha = 1; } }
  if (G.time > yolT || G.time < yolT - 1) { yolT = G.time + 0.14; yolN = G.tut ? null : waypoint(); } const t = yolN; if (t && hypot(t[0] - P.x, t[1] - P.z) > 3) { const a = atan2(t[0] - P.x, t[1] - P.z); G.wa = G.wa == null ? a : G.wa + angD(a, G.wa) * 0.12; const q = G.wa, [x, y] = scr(P.x + sin(q) * 1.7, P.y + 0.1, P.z + cos(q) * 1.7), [x0, y0] = scr(P.x, P.y + 0.1, P.z); c.save(); c.translate(x, y); c.rotate(atan2(y - y0, x - x0)); c.globalAlpha = 0.65 + sin(G.time * 5) * 0.25; c.fillStyle = '#ffd05a'; c.strokeStyle = '#3a2208'; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 0); c.lineTo(-7, -9); c.lineTo(-2, 0); c.lineTo(-7, 9); c.closePath(); c.stroke(); c.fill(); c.restore(); }
  tehdit(c); YZ.yaz(c, fx.texts, scr); { const q = G.seri, k = q ? 1 - (G.time - q.t) / 8 : 0; YZ.sayac(c, q && k <= 1 ? q.n : 0, k, ...seriYer(), G.time); }
}
G.gl = () => [RD, scene, cam]; G.res = () => `${RD.domElement.width}x${RD.domElement.height}`; G.info = () => RD.info.render; G.motorAdi = () => (G.gpu ? 'WebGPU' : 'klasik'); G.H = H; G.W = () => W; G.wg = WG; G.blocked = blocked; G.route = route;
