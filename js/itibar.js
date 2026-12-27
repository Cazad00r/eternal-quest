// Bölge itibarı ve haftalık ödül kasası: emeğin birikip karşılık verdiği iki uzun yol.
// Kayıt: S.itb { bölge: puan }, S.itr { bölge: alınan rütbe ödülü }, S.hft { w: hafta, ilan, guc, av, L: [geçen haftanın seçenekleri] }
import * as D from './data.js';
import * as DG from './denge.js';
import { V } from './yer.js';
import { G, save, give, restat } from './game.js';
import { zoneAt } from './world.js';
import { craft } from './esya.js';
import { uygun } from './sinif.js';
import { VEREN } from './malzeme.js';
import * as ZN from './zanaat.js';
import * as A from './audio.js';
import * as UI from './ui.js';

const { max, min, random, floor, round } = Math, { ITIBAR, ITB, KASA } = DG, SON = ITIBAR.length - 1;
const kod = (z) => (V ? 'v_' : '') + z, P = () => (G.S.itb ??= {}), R = () => (G.S.itr ??= {});

// ---------- İtibar ----------
export const bolgeler = () => D.ZONES.filter((z) => z.id !== 'koy' && z.id !== 'yarik' && z.id !== 'bulut');
export const puan = (z) => P()[kod(z)] || 0;
export const rutbe = (z) => { const p = puan(z); let i = 0; while (i < SON && p >= ITIBAR[i + 1][1]) i++; return i; };
export const odulVar = (z) => (R()[kod(z)] || 0) < rutbe(z);
export const bekleyen = () => bolgeler().some((z) => odulVar(z.id));
const efsane = () => Object.values(P()).filter((p) => p >= ITIBAR[SON][1]).length;
export const canPay = () => efsane() * ITB.can;
function artir(z, n) {
  if (!z || z.id === 'koy' || z.id === 'yarik' || z.id === 'bulut') return; const a = rutbe(z.id); P()[kod(z.id)] = puan(z.id) + n; const b = rutbe(z.id); if (b === a) return;
  UI.banner(`${z.name}: ${ITIBAR[b][0]}`, b === SON ? `Bu toprakların efsanesisin. Canın kalıcı olarak %${ITB.can} arttı` : 'Ödülün Görevler, Kasa ve itibar sekmesinde'); A.play('rare'); if (b === SON) restat(); save();
}
export function odulAl(z) {
  const i = (R()[kod(z)] || 0) + 1; if (i > rutbe(z)) return null; const q = ITIBAR[i][2]; R()[kod(z)] = i; ver({ ...q, gold: DG.kese(G.S.lvl, q.kese) }); A.play('coin'); UI.sync(); save(); return i;
}
export const odulu = (z) => { const i = min(SON, (R()[kod(z)] || 0) + 1), q = ITIBAR[i][2]; return (R()[kod(z)] || 0) >= SON ? null : { ad: ITIBAR[i][0], gerek: ITIBAR[i][1], q: { ...q, gold: DG.kese(G.S.lvl, q.kese) } }; };
function ver(q) { if (q.gold) G.S.gold += q.gold; for (const k in q) if (D.MATS[k]) ZN.ekle(k, q[k]); }
export const yaz = (q) => [q.gold && `${q.gold.toLocaleString('tr')} altın`, ...Object.keys(q).filter((k) => D.MATS[k]).map((k) => `${q[k]} ${D.MATS[k].name}`)].filter(Boolean).join(', ');

// ---------- Kasa ----------
export const hafta = () => floor((Date.now() / 864e5 + 0.125 + 3) / 7); // pazartesi, Türkiye saatiyle 00.00
export const kacGun = () => max(1, Math.ceil(7 - ((Date.now() / 864e5 + 0.125 + 3) % 7)));
export const acilan = (k, n) => KASA[k].filter((q) => n >= q).length;
export const acik = () => { const h = kasa(); return Object.keys(KASA).reduce((a, k) => a + acilan(k, h[k]), 0); };
function parca(r) { const l = G.S.lvl, C = Object.keys(D.ITEMS).filter((id) => { const e = D.ITEMS[id]; return !e.only && !id.startsWith('z_') && uygun(id) && e.r >= 1 && e.r <= r && e.lvl <= l; }), en = max(...C.map((id) => D.ITEMS[id].lvl)), Y = C.filter((id) => D.ITEMS[id].lvl >= en - 14); return Y.length ? craft(Y[random() * Y.length | 0], l, { r, yv: r - 1 }) : null; }
function secenek(k, i) {
  const l = G.S.lvl;
  if (k === 'ilan') { const it = parca(min(l < 12 ? 2 : 3, 1 + i + (l > 29))); if (it) return { k, it }; }
  if (k === 'av') return { k, q: l >= DG.KITAP_LV - 2 && i ? { kitap: [0, 5, 9][i] } : { [DG.kulce(DG.kademe(l))]: [6, 12, 24][i] } };
  return { k, q: { muhur: [2, 4, 7][i], ...(l >= DG.DOKUM.lv && i ? { kivilcim: i * 4 } : {}), ...(i ? { tilsim: i } : {}), gold: DG.kese(l, [20, 45, 90][i]) } };
}
export function kasa() {
  const h = (G.S.hft ??= { w: 0, ilan: 0, guc: 0, av: 0, L: [] }), w = hafta(); if (!Array.isArray(h.L)) h.L = []; if (h.w === w) return h;
  // Açılan ama alınmayan kasa, yenisi daha dolu değilse yerinde kalır
  const L = Object.keys(KASA).flatMap((k) => KASA[k].map((q, i) => ((h[k] || 0) >= q ? secenek(k, i) : null)).filter(Boolean)); if (h.w && L.length && L.length >= h.L.length) h.L = L;
  h.w = w; h.ilan = h.guc = h.av = 0; return h;
}
export const hazir = () => kasa().L.length > 0;
export function sec(i) { const h = kasa(), q = h.L[i]; if (!q) return null; if (q.it) { if (!give(q.it)) return null; } else ver(q.q); h.L = []; G.S.stat.kasa = (G.S.stat.kasa || 0) + 1; A.play('rare'); UI.banner('Haftalık kasa', q.it ? D.ITEMS[q.it.id].name : yaz(q.q)); UI.sync(); save(); return q; }
function say(k) { const h = kasa(), a = acilan(k, h[k] || 0); h[k] = (h[k] || 0) + 1; if (acilan(k, h[k]) > a) UI.toast(`Haftalık kasada yeni bir seçenek açıldı (${acik()}/9)`, 4200); }

// ---------- Olaylar ----------
export function oldu(e) {
  if (e.minion || e.k === 'dummy') return; const S = G.S, z = zoneAt(e.x, e.z), guc = e.c.boss || e.c.elite || e.k === 'stone' || e.az || e.th, yakin = e.lvl >= S.lvl - DG.GERI;
  if (!yakin) return; artir(z, e.c.boss ? 25 : e.k === 'stone' ? 10 : guc ? 4 : 1); say(guc ? 'guc' : 'av');
  const r = z.id === 'koy' ? 0 : rutbe(z.id), k = VEREN[e.k]; if (r && k && random() < r * ITB.mlz) { ZN.ekle(k); G.fx.text(e.x, 3, e.z, `+1 ${D.MATS[k].name}, itibar payı`, '#9fe0a0', 14); }
}
export const ilan = () => say('ilan');
export const cevher = (x, z) => { const q = zoneAt(x, z); return q.id !== 'koy' && random() < rutbe(q.id) * ITB.maden ? 1 : 0; };
export const gorev = (x, z) => artir(zoneAt(x, z), 30);
export const yuzde = (z) => { const r = rutbe(z), a = ITIBAR[r][1], b = ITIBAR[min(SON, r + 1)][1]; return r >= SON ? 1 : (puan(z) - a) / (b - a); };
export const fayda = (r) => `Yaratıklardan ek malzeme %${round(r * ITB.mlz * 100)}, damardan ek cevher %${round(r * ITB.maden * 100)}`;
