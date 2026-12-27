// Boss avı: yendiğin her boss, beş zorluk kademesinde yeniden avlanır. Kademe yükseldikçe boss sertleşir, lanet taşır ve ganimeti büyür.
// Kayıt: S.bav { boss: geçilen en yüksek kademe }, S.bvh { d: gün, h: kalan dolu sandık hakkı }
import { V } from './yer.js';
import * as D from './data.js';
import * as DG from './denge.js';
import { G, clearField, give, itemOf, restat, save, spill, travelTo } from './game.js';
import { efsSans, mint, misSans, rarOf, roll } from './esya.js';
import * as A from './audio.js';
import * as BN from './binek.js';
import * as DF from './defter.js';
import * as IT from './itibar.js';
import * as LN from './lanet.js';
import * as UI from './ui.js';
import * as ZN from './zanaat.js';
import { pay, prop, ring } from './quest.js';
import { SAHA } from './gok.js';

const { floor, max, min } = Math, { AV, DOKUM } = DG;
// Boss, avın açıldığı en düşük seviye. Leviathan yalnız açık denizde dövüşür, avı yoktur
const TUM = [['alpha', 6], ['chief', 7], ['queen', 10], ['boss', 12], ['stag', 13], ['king', 15], ['warden', 17], ['lord', 20], ['echo', 21], ['cehennem', 22], ['titan', 26], ['dokumaci', 31], ['gelgit', 36], ['sahte', 41], ['aldric', 46], ['cantas', 52]];
const TUM2 = [['sazana', 56], ['canbeyi', 60], ['camyuru', 62], ['stormwing', 65], ['gokbekci', 66], ['karafen', 70], ['isoldek', 70]];
export const LISTE = (V ? TUM2 : TUM).filter(([k]) => D.ENEMIES[k] && D.LOOT[k]), ROMA = ['I', 'II', 'III', 'IV', 'V'];
const YER = V ? [146, 82] : D.ISLE; // Vaelmoor'da av, cam ustasının açık alanında yapılır
const gun = () => floor(Date.now() / 864e5 + 0.125), Y = () => (G.S.bav ??= {});

export const yildiz = (k) => Y()[k] || 0;
export const toplam = () => Object.values(Y()).reduce((a, n) => a + n, 0);
export const taban = (k) => LISTE.find((q) => q[0] === k)?.[1] || 1;
export const acik = (k) => (G.S.kc[k] || 0) > 0;
/** Avın seviyesi: boss hiçbir zaman senden kolay kalmaz */
export const seviye = (k, z) => min(D.CAP + 4, max(taban(k), G.S.lvl - 1) + z);
export const girilir = (k, z) => acik(k) && z <= yildiz(k);
/** Haftanın bossu iki kat kıvılcım verir */
export const haftalik = () => LISTE[IT.hafta() % LISTE.length][0];
/** Dolu sandık hakkı: günde üç gelir, en çok altısı birikir */
export function hak() { const b = (G.S.bvh ??= { d: gun(), h: AV.hak }), n = gun() - b.d; if (n > 0) { b.h = min(AV.hakEn, (b.h || 0) + n * AV.hak); b.d = gun(); } else if (n < 0) b.d = gun(); return b.h || 0; }
export const vurusK = () => 1 + min(AV.vurEn, toplam() * AV.vur), zirhK = () => 1 - min(AV.zirhEn, toplam() * AV.zirh);
/** Av sırasında boss'un taşıyacağı lanetler; gün boyunca değişmez, önceden okunabilir */
export function lanetler(k, z) { let t = (gun() * 97 + taban(k) * 31 + z * 7) % 9973; return LN.sec(z, true, () => (t = (t * 211 + 37) % 9973) / 9973); }
export function odulu(k, z) { const h = k === haftalik() ? 2 : 1, n = 2 + (z > 1); return { parca: n, kivilcim: AV.kiv[z] * h, muhur: AV.muh[z], efs: 1 - (1 - efsSans(2, z)) ** n, mis: 1 - (1 - misSans(2, z)) ** n }; }

export function basla(k, z) {
  if (!girilir(k, z)) return false; if (G.run || G.ev) { UI.toast('Önce süren görevi bitir'); return false; } if (G.P.state === 'dead') return false; if (G.enemies.some((e) => e.st === 'chase' && e.k !== 'dummy')) { UI.toast('Savaştayken ava çıkamazsın'); return false; }
  if (G.P.at) BN.off(); const don = [G.P.x, G.P.z]; clearField(); const [x, z0] = V && SAHA[k] ? D.ISLE : YER; G.run = { av: { k, z }, t: z + 1, w: 0, gap: 2.4, L: [], t0: G.S.time, lvl: seviye(k, z), don, boss: k, mod: ['', '', {}], x, z: z0 };
  travelTo(x, z0 + 7); UI.banner(`${D.ENEMIES[k].name}, ${ROMA[z]}. kademe`, z ? `Lanetleri: ${lanetler(k, z).map((q) => LN.LANET[q][0]).join(', ')}` : `Seviye ${G.run.lvl}`); A.play('portal'); return true;
}
/** Yarık döngüsünden çağrılır */
export function adim(dt) {
  const r = G.run, { k, z } = r.av; if (G.P.state === 'dead' || r.chest) return; for (const m of r.L) m.aggro = max(m.aggro || 0, 2); if (r.L.some((m) => m.st !== 'dead') || (r.gap -= dt) > 0) return;
  if (!r.w) {
    r.w = 1; r.L = ring([k, 1], r.x, r.z, 7, r.lvl, { run: 1, minion: false, hik: 1, kad: z, avB: 1, hpM: AV.can[z], dmgM: AV.vurus[z] }); const e = r.L[0]; if (!e) return; if (z) { LN.ekle(e, lanetler(k, z)); if (e.lnS) e.c = { ...e.c, speed: e.c.speed * 1.15 }; }
    e.aggro = 9; r.gap = 1.6; G.fx.ring(e.x, e.z, 6, e.c.blood, 0.9); A.play('bigwarn'); UI.quest(); return;
  }
  r.chest = prop('reward', r.x, r.z); G.fx.ring(r.x, r.z, 5, '#ffe08a', 0.9); UI.banner('Av tamamlandı', 'Ganimet sandığını aç'); A.play('quest'); UI.quest();
}
export function sandik(r) {
  const S = G.S, { k, z } = r.av, dolu = hak() > 0, ilk = z >= yildiz(k), o = odulu(k, z), L = [];
  if (dolu || ilk) {
    if (!ilk) S.bvh.h--; for (let i = 0; i < o.parca + (ilk ? 1 : 0); i++) L.push(mint(roll(k, 2.2 + z * 0.3), r.lvl, 2, z, ilk && !i && r.lvl >= 14 ? 3 : 0));
    if (o.kivilcim) ZN.ekle('kivilcim', o.kivilcim * (ilk ? 2 : 1)); if (o.muhur + (ilk && z > 0)) ZN.ekle('muhur', o.muhur + (ilk && z > 0 ? 1 : 0));
  } else L.push(mint(roll(k, 1.8), r.lvl, 1));
  if (ilk) { Y()[k] = z + 1; restat(); } S.stat.bav = (S.stat.bav || 0) + 1; const son = ((S.bvt ??= {})[k] ??= {}), sn = Math.round(S.time - r.t0); if (!son[z] || sn < son[z]) son[z] = sn;
  const w = (dolu || ilk ? 0.12 : 0.04) * (1 + z * 0.35) * (ilk ? 1.8 : 1); pay({ ...D.questPay({ lv: min(D.CAP, max(1, min(r.lvl, S.lvl + 2))), w }), iron: 3 + z * 2, dust: 1 + z }, ilk ? `${ROMA[z]}. kademe ilk kez geçildi` : `${D.ENEMIES[k].name}, ${ROMA[z]}. kademe`, dolu || ilk ? (o.kivilcim ? `, +${o.kivilcim * (ilk ? 2 : 1)} Mistik Kıvılcım` : '') : '. Bugünkü dolu sandık hakların bitti');
  for (const it of L) if (!give(it)) spill(r.don[0], r.don[1], [it], 0);
  return L;
}

// ---------- Mistik Döküm ----------
/** Kuşanılmış Efsanevi eşyayı Mistik yapar. Uzun bir yolun sonudur: koşulların hepsi birden gerekir */
export const dokumler = () => Object.values(G.S.eq).map((u) => itemOf(u)).filter((it) => it && rarOf(it) === 3);
export const dokumKosul = () => { const S = G.S, g = DG.kese(S.lvl, DOKUM.kese); return [['kivilcim', 'Mistik Kıvılcım', S.mlz?.kivilcim || 0, DOKUM.kivilcim], ['muhur', 'Efendi Mührü', S.mlz?.muhur || 0, DOKUM.muhur], ['trophy', 'Boss avı yıldızı', toplam(), DOKUM.yildiz], ['gold', 'Altın', S.gold, g], ['up', 'Seviye', S.lvl, DOKUM.lv]]; };
export const dokumHazir = () => dokumKosul().every(([, , v, n]) => v >= n);
export function dok(u) {
  const S = G.S, it = itemOf(u); if (!it || rarOf(it) !== 3 || !dokumHazir()) return false; const k = dokumKosul(); S.gold -= k[3][3]; S.mlz.kivilcim -= DOKUM.kivilcim; S.mlz.muhur -= DOKUM.muhur; it.r = 4; if ((it.s?.length || 0) < 3) it.s = [...(it.s || []), ...Array(3).fill('')].slice(0, 3);
  S.stat.dokum = (S.stat.dokum || 0) + 1; restat(); A.play('rare'); G.fx.ring(G.P.x, G.P.z, 6, D.RARITY[4].color, 1.2); G.fx.spark(G.P.x, 1, G.P.z, D.RARITY[4].color, 70, 4, 0.22, 5, 1, 3); UI.banner('Mistik Döküm', `${D.ITEMS[it.id].name} artık Mistik`); UI.sync(); save(); return true;
}
/** Çantadaki uyarı noktası: bugün yapılacak av var mı */
export const bekleyen = () => LISTE.some(([k]) => acik(k)) && hak() > 0;
export const bilinen = (k) => DF.LORE[k];
