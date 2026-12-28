// 14. ve 15. bölümün işleyişi: üç adanın kararla değişen hâli, rüzgâr uçuşu, çöken geçitten kaçış, bulutun üstündeki dövüş alanları,
// son kuşatmaya gelen köylüler ve iki son. Metin ve görevler bolum3.js, patronların hareketi perde.js içindedir.
// Kayıt: S.sec.ada1-3 (onar | birak), S.sec.son (kir | bekci), S.stat.story5 (hikâye bitti), S.stat.story6 (son sahne görüldü)
import * as T from '../vendor/three.module.min.js';
import { V } from './yer.js';
import * as D from './data.js';
import * as B from './bolum3.js';
import { ISLE } from './kita.js';
import { DON, temizle } from './perde.js';
import { G, clearField, ezici, figur, figurAdim, free, give, healBy, save, sleep, travelTo } from './game.js';
import { H, blocked, collide, engel, glowSprite } from './world.js';
import { merge } from './geo.js';
import { propMat, initRig } from './models.js';
import { makeNpc } from './mobs.js';
import { ekranda } from './suru.js';
import { I } from './input.js';
import { craft } from './esya.js';
import * as SV from './sinav.js';
import * as BN from './binek.js';
import * as QS from './quest.js';
import * as UI from './ui.js';
import * as A from './audio.js';

const { sin, cos, hypot, atan2, abs, min, max, random, floor, exp, PI } = Math, TAU = PI * 2, rnd = (a, b) => a + random() * (b - a), [IX, IZ, IR] = ISLE;
const near = (x, z) => hypot(x - G.P.x, z - G.P.z), S = () => G.S, sec = (k) => S().sec?.[k], angD = (a, b) => atan2(sin(a - b), cos(a - b)), gun = () => floor(Date.now() / 864e5 + 0.125);
let sc = null;
const ag = (L, golge = true) => { const m = new T.Mesh(merge(L), propMat); m.castShadow = golge; m.receiveShadow = true; return m; };
const sil = (g) => { if (!g) return; sc.remove(g); g.traverse((o) => { if (o.isMesh) o.geometry.dispose(); else if (o.isSprite) o.material.dispose(); }); };
export function init(s) { sc = s; }

// ---------- Üç ada ----------
// Yapıların yeri adanın ortasına göre: [x, z, dönüş]. Rüzgâr duraklarından ve görev noktalarından uzakta durur
const EVLER = { ada1: [[-1, -7.4, 0.1], [5.6, 8.1, 2.6], [8, 1.6, -1.7]], ada2: [[-6.2, -3.4, 1], [0.6, -7, 0.1], [-7.2, 2.8, 1.6]], ada3: [[7.8, -0.4, -1.6], [-7.4, -0.4, 1.6], [3.4, -8, 0]] };
const CATI = { ada1: ['#7f8f4a', '#97a85a'], ada2: ['#8a4a3a', '#a65e48'], ada3: ['#4a6a94', '#5f82b0'] };
const ev = ([c, c2]) => [['box', [3.5, 0.5, 2.9], '#8d958f', [0, 0.1, 0]], ['box', [3.2, 1.9, 2.6], '#e4dcc6', [0, 1.2, 0]], ...[-1.6, 1.6].flatMap((x) => [-1.3, 1.3].map((z) => ['box', [0.18, 2, 0.18], '#6a4a2c', [x, 1.2, z]])), ['box', [3.3, 0.16, 0.14], '#6a4a2c', [0, 2.1, 1.33]], ['box', [3.9, 0.16, 1.95], c, [0, 2.75, 0.82], [0.72, 0, 0]], ['box', [3.9, 0.16, 1.95], c2, [0, 2.75, -0.82], [-0.72, 0, 0]], ['box', [3.95, 0.14, 0.2], '#5f4a30', [0, 3.42, 0]], ['box', [0.8, 1.5, 0.12], '#6a4528', [0, 0.95, 1.34]], ['box', [0.55, 0.55, 0.1], '#ffd98a', [1.05, 1.35, 1.32], [0, 0, 0], 1, 1.7], ['box', [0.55, 0.55, 0.1], '#ffd98a', [-1.05, 1.35, 1.32], [0, 0, 0], 1, 1.7], ['box', [0.5, 1.1, 0.5], '#8d958f', [1.1, 3.3, -0.6]], ['ball', [0.24, 9], '#c86a8a', [-1.5, 0.45, 1.6]], ['ball', [0.2, 9], '#e8c85a', [1.5, 0.42, 1.62]]];
const enkaz = ([c]) => [['box', [3.4, 0.9, 0.35], '#a8a294', [0, 0.2, -0.9], [0.2, 0, 0.14]], ['box', [0.35, 1.3, 2], '#b4ac9c', [-1.5, 0.4, 0], [0, 0, 0.25]], ['box', [3.4, 0.16, 1.7], c, [0.5, 0.5, 0.6], [0.35, 0.3, 0.28]], ['box', [0.16, 2.2, 0.16], '#4a3626', [1.3, 0.7, -0.6], [0.4, 0, -0.5]], ['box', [0.16, 1.9, 0.16], '#4a3626', [-0.6, 0.5, 0.9], [1.2, 0.5, 0]], ...[0, 1, 2, 3].map((i) => ['rock', [0.4 + i * 0.08, i + 2], i % 2 ? '#8d958f' : '#7a837e', [-1.4 + i * 0.9, 0.12, 1.3 - (i % 2) * 0.7]])];
const zincirK = (n, y0, eg, c = '#6a7280', y = 0.3) => Array.from({ length: n }, (_, k) => ['tor', [0.42, 0.11, 14], c, [k * eg, y0 + k * 0.88, 0], k % 2 ? [0, 0, 0] : [0, 1.571, 0], [0.75, 1.25, 1], y]);
const kule = (c, sag) => [['cyl', [1.0, 1.25, 0.6, 14], '#8d958f', [0, 0.25, 0]], ['cyl', [0.7, 0.9, 0.5, 14], '#a4aca4', [0, 0.75, 0]], ['tor', [0.55, 0.14, 18], '#59616c', [0, 1.35, 0], [0, 0.4, 0], [1, 1.15, 1], 0.7], ...(sag ? zincirK(11, 2, 0.05, c, 0.8) : [...zincirK(3, 1.9, 0.24, c), ...[0, 1, 2, 3].map((i) => ['tor', [0.42, 0.11, 14], c, [1.1 + i * 0.6, 0.14, 0.5 - (i % 2) * 0.5], [1.4, i, 0], [0.75, 1.25, 1], 0.3])])];
const sofra = [['cyl', [0.9, 0.9, 0.1, 16], '#9b6c3c', [0, 0.72, 0]], ['cyl', [0.12, 0.2, 0.7, 8], '#6a4a2c', [0, 0.36, 0]], ['ball', [0.24, 12], '#3a3f46', [0.1, 0.95, 0], [0, 0, 0], [1, 0.8, 1]], ['cyl', [0.12, 0.09, 0.1, 10], '#c9a572', [-0.45, 0.82, 0.2]], ['cyl', [0.12, 0.09, 0.1, 10], '#c9a572', [0.4, 0.82, 0.45]], ['ball', [0.13, 9], '#d8a45a', [-0.2, 0.84, -0.45], [0, 0, 0], [1.4, 0.7, 1]], ...[0, 2.09, 4.19].map((a) => ['cyl', [0.24, 0.26, 0.42, 10], '#7a5430', [cos(a) * 1.35, 0.21, sin(a) * 1.35]])];
const girdap = [['tor', [1.5, 0.16, 32], '#8d958f', [0, 0.1, 0], [1.571, 0, 0]], ...[1.25, 0.9, 0.55].map((r, i) => ['tor', [r, 0.07, 28], ['#7fb0ff', '#b8d4ff', '#ffffff'][i], [0, 0.22 + i * 0.05, 0], [1.571, 0, 0], 1, 1.8]), ...Array.from({ length: 7 }, (_, i) => ['rock', [0.34, i], '#7a837e', [cos(i * 0.9) * 1.75, 0.1, sin(i * 0.9) * 1.75]])];
const SOFRA = { ada1: [-3.6, 0.4], ada2: [4.2, 4], ada3: [0.4, 2.2] }, KULE = { ada1: [6.6, -6.8], ada2: [4.6, -5.2], ada3: [-4.6, -7.6] };
const adalar = {}; // ad -> { g, d, solids, isik }
const durum = (k) => sec(k) || (QS.mainDone('g_haber') ? 'bekle' : '');
function adaKur(k) {
  const d = durum(k), o = (adalar[k] ??= { g: null, d: '', K: [], parla: [] }); if (o.d === d) return; sil(o.g); for (const q of o.K) q[0] = 1e6; o.g = null; o.K = []; o.parla = []; o.d = d; if (!d) return;
  const [, , cx, cz] = B.ADALAR.find((a) => a[0] === k), g = (o.g = new T.Group()), koy = (L, x, z, a = 0, r = 0, dy = 0, eg = 0) => { const m = ag(L); m.position.set(x, H(x, z) + dy, z); m.rotation.set(eg, a, eg * 0.7); g.add(m); if (r) o.K.push(engel(x, z, r)); return m; }, isik = (x, y, z, c, s) => { const p = glowSprite(c, s); p.position.set(x, H(x, z) + y, z); g.add(p); o.parla.push(p); };
  for (const [x, z, a] of EVLER[k]) { const X = cx + x, Z = cz + z; if (d === 'birak') koy(enkaz(CATI[k]), X, Z, a, 1.5, -0.15, 0.06); else { koy(ev(CATI[k]), X, Z, a, 1.95, 0, d === 'bekle' ? 0.05 : 0); if (d === 'onar') isik(X + sin(a) * 1.6, 1.5, Z + cos(a) * 1.6, '#ffc070', 3); } }
  { const [x, z] = KULE[k]; koy(kule(d === 'onar' ? '#c9a45a' : '#6a7280', d === 'onar'), cx + x, cz + z, 0.6, 1.15); if (d === 'onar') isik(cx + x, 3.4, cz + z, '#ffe0a0', 5); }
  if (d === 'onar') { const [x, z] = SOFRA[k]; koy(sofra, cx + x, cz + z, 0.3, 0.9); isik(cx + x, 1.1, cz + z, '#ffc070', 2.4); }
  if (d === 'birak') { const m = koy(girdap, cx, cz, 0, 0); o.don = m; isik(cx, 0.8, cz, '#8fc0ff', 6); } else o.don = null;
  sc.add(g);
}
/** Kararı verilen adada eski kamp kalmaz: köy kurtulmuştur ya da ada gitmiştir */
export const kampYok = (x, z) => V && B.ADALAR.some(([k, , ax, az, r]) => sec(k) && hypot(x - ax, z - az) < r + 2);

// ---------- Adalılar: aynı anda en çok üç kişi görünür, üç model aralarında dolaşır ----------
const HALK = { ada1: [[-3.2, 3.4, 2], [3.4, 1, -1.2], [-5.6, -1.4, 1]], ada2: [[2.4, 1.6, -0.6], [-1.6, 3, 0.8], [-2.4, -3.6, 0.2]], ada3: [[2.6, 3.6, -2.4], [-2.4, 0.6, 1.2], [1.6, -3.4, 0.4]] }, LIMAN_YER = { ada1: [-10.6, 2.6, 1.2], ada2: [11.4, 18.6, -2.4], ada3: [-3.4, 15.6, 0.4] }, BEKLE = ['Yer her gece biraz daha eğiliyor. Bardakları artık masaya koymuyoruz.', 'Adımı sorma, ayıp olur. Bende yok.', 'Işık gelince pencereyi kapat. Kibar konuşur, o yüzden tehlikeli.'];
const MODEL = [['nell', [0.9, 1, 0.86]], ['otto', [0.86, 0.95, 1.1]], ['greta', [1.05, 0.9, 1.05]]], rig = [], halk = []; let halkT = 0, yakinK = [];
function halkKur() {
  halk.length = 0; for (const [k, , cx, cz] of B.ADALAR) { const d = durum(k); if (!d) continue; if (d === 'birak') { const [ad, soz] = B.ADALI.birak[k], [x0, z0, y] = LIMAN_YER[k], o = free(x0, z0, 0.6); halk.push({ x: o.x, z: o.z, d: y, ad, soz: [soz], m: k === 'ada2' ? 2 : k === 'ada3' ? 0 : 1, b: 1 }); continue; }
    HALK[k].forEach(([x, z, y], i) => { const o = free(cx + x, cz + z, 0.5), [ad, soz] = B.ADALI.onar[k][i]; halk.push({ x: o.x, z: o.z, d: y, ad, soz: d === 'onar' ? [soz] : [BEKLE[i]], m: i, b: k === 'ada3' && i < 2 ? 0.7 : 1 }); }); }
}
function halkAdim(dt) {
  if ((halkT -= dt) <= 0) { halkT = 0.5; const L = G.run || G.ev?.bos ? [] : halk.filter((h) => near(h.x, h.z) < 34), eski = yakinK; yakinK = L.slice(0, 3); for (const h of eski) if (!yakinK.includes(h) && h.r) { h.r.root.visible = false; h.r.bos = true; h.r = null; } for (const h of yakinK) if (!h.r) { const [k, c] = MODEL[h.m]; let r = rig.find((q) => q.bos && q.kk === k); if (!r) { r = initRig(makeNpc(k)); r.kk = k; r.mmat.color.setRGB(...c); r.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); sc.add(r.root); rig.push(r); } r.bos = false; r.root.visible = true; r.root.scale.setScalar(h.b); h.r = r; h.y = h.d; r.canli.sifir?.(); r.root.scale.setScalar(h.b); } }
  for (const h of yakinK) { const r = h.r; if (!r) continue; const d = near(h.x, h.z), a = d < 4.5 ? atan2(G.P.x - h.x, G.P.z - h.z) : h.d; h.y += angD(a, h.y) * min(1, dt * 4); r.root.position.set(h.x, H(h.x, h.z), h.z); r.root.rotation.y = h.y; r.far = d > 13; if (ekranda(r.root.position)) r.canli.koylu(dt, { v: 0 }); }
}

// ---------- Kara Fener ve limandaki iz ----------
let kalan = null, kalanD = '';
const adTasi = () => [['cyl', [1.2, 1.4, 0.3, 18], '#8f97a1', [0, 0.12, 0]], ['box', [1.1, 2, 0.4], '#e4e8e2', [0, 1.25, 0]], ['cyl', [0.55, 0.55, 0.4, 20], '#e4e8e2', [0, 2.25, 0], [1.571, 0, 0]], ...[0, 1, 2, 3, 4, 5].map((i) => ['box', [0.78 - (i % 3) * 0.14, 0.055, 0.03], '#c9963c', [0, 2.2 - i * 0.24, 0.21], [0, 0, 0], 1, 1.4]), ['ball', [0.16, 9], '#c86a8a', [-0.8, 0.36, 0.6]], ['ball', [0.13, 9], '#e8c85a', [0.75, 0.34, 0.7]], ['ball', [0.12, 9], '#ffffff', [0.3, 0.33, 0.95]]];
const nobetTasi = () => [['cyl', [1.3, 1.5, 0.35, 20], '#39414f', [0, 0.15, 0]], ['box', [1.5, 0.22, 0.6], '#8b6239', [0, 0.75, -0.2]], ['box', [1.5, 0.7, 0.12], '#7a5430', [0, 1.15, -0.5], [-0.12, 0, 0]], ...[-0.6, 0.6].map((x) => ['box', [0.14, 0.5, 0.5], '#6a4a2c', [x, 0.5, -0.2]]), ['cyl', [0.05, 0.07, 1.9, 8], '#2c323c', [1.1, 1.1, 0.2]], ['ball', [0.2, 12], '#ffd98a', [1.1, 2.15, 0.2], [0, 0, 0], 1, 2], ['tor', [1.15, 0.05, 28], '#ffd98a', [0, 0.34, 0], [1.571, 0, 0], 1, 1.7]];
const TAS_YER = { kir: [-4.6, 7.6], bekci: [-105.6, -158.5] };
function sonKur() {
  const d = (S().stat.story6 && sec('son')) || ''; if (d === kalanD) return; kalanD = d; sil(kalan?.g); if (kalan) kalan.q[0] = 1e6; kalan = null; const K = G.W().kiyi, isik = G.W().glows.filter((g) => hypot(g.position.x + 112, g.position.z + 172) < 1);
  if (K?.isin) { K.isin.visible = d !== 'kir'; K.isin.material.color.set(d === 'bekci' ? '#ffd98a' : '#4a2f9a'); K.isin.material.opacity = d === 'bekci' ? 0.2 : 0.12; } for (const g of isik) { g.material.color.set(d === 'bekci' ? '#ffd98a' : d ? '#20283a' : '#7a4aff'); }
  if (!d) return; const [x0, z0] = TAS_YER[d], o = free(x0, z0, 1.3), g = new T.Group(), m = ag(d === 'kir' ? adTasi() : nobetTasi()), p = glowSprite('#ffe0a0', 3.4); g.position.set(o.x, H(o.x, o.z), o.z); g.rotation.y = d === 'kir' ? 0.3 : 0.4; p.position.y = 1.7; g.add(m, p); sc.add(g); kalan = { g, x: o.x, z: o.z, q: engel(o.x, o.z, d === 'kir' ? 0.75 : 1), d };
}
const gunluk = (k, ad) => { const s = S().stat, y = 'gnl_' + k; healBy(G.P.max); S().potions = max(S().potions, D.POT_MAX); A.play('potion'); if (s[y] === gun()) { UI.toast(`${ad}: can ve iksirler yenilendi`); UI.sync(); return save(); } s[y] = gun(); S().dust += 3; S().rune += 1; G.fx.ring(G.P.x, G.P.z, 3.4, '#ffe0a0', 0.8); A.play('rare'); UI.banner(ad, 'Can ve iksirler yenilendi, +3 toz, +1 efsun taşı'); UI.sync(); save(); };

// ---------- Bulutun üstü: dövüş ve zindan alanları ----------
// 1 dönen ada (Stormwing), 2 fenerin tepesi (Isolde), 3 bulut zindanı, 4 fenerin merdiveni
const cember = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i)), alanlar = {};
const doseme = (a, b, c, isik) => [['cyl', [IR + 0.3, IR - 0.4, 0.8, 48], a, [0, -0.36, 0]], ...cember(24, (q, i) => ['box', [1.5, 0.05, 2.5], i % 2 ? b : c, [cos(q) * (IR - 1.9), 0.05, sin(q) * (IR - 1.9)], [0, -q, 0]]), ...cember(12, (q, i) => ['box', [2.5, 0.05, 2.9], i % 2 ? c : b, [cos(q) * 6.5, 0.05, sin(q) * 6.5], [0, -q, 0]]), ['cyl', [3.1, 3.1, 0.06, 32], c, [0, 0.045, 0]], ['tor', [3.2, 0.09, 44], isik, [0, 0.09, 0], [1.571, 0, 0], 1, 1.6], ['tor', [9.4, 0.07, 64], isik, [0, 0.07, 0], [1.571, 0, 0], 1, 1.5]];
const KUR = {
  1: () => ({ d: [...doseme('#7a837e', '#9aa6a4', '#aebab6', '#9fd8ff'), ...cember(8, (q) => ['box', [0.12, 0.05, 6], '#9fd8ff', [cos(q) * 6.3, 0.07, sin(q) * 6.3], [0, -q + 1.571, 0], 1, 1.5]), ...cember(9, (q, i) => ['rock', [0.9 + (i % 3) * 0.25, i], i % 2 ? '#8d958f' : '#7a837e', [cos(q) * (IR + 0.3), 0.1, sin(q) * (IR + 0.3)], [0, i, 0], [1, 0.8 + (i % 3) * 0.4, 1]]), ...cember(3, (q) => ['cyl', [0.34, 0.5, 2.6, 10], '#8d958f', [cos(q + 0.5) * (IR + 0.6), 1.2, sin(q + 0.5) * (IR + 0.6)]])], s: [], c: '#9fd8ff' }),
  2: () => ({ d: doseme('#2c323c', '#4a5262', '#596274', '#ffd98a'), s: [...cember(32, (q) => ['cyl', [0.05, 0.05, 1.05, 6], '#c9963c', [cos(q) * (IR + 0.1), 0.5, sin(q) * (IR + 0.1)], [0, 0, 0], 1, 0.8]), ['tor', [IR + 0.1, 0.07, 72], '#c9963c', [0, 1.05, 0], [1.571, 0, 0], 1, 0.8], ...cember(8, (q) => ['cyl', [0.24, 0.32, 4.4, 10], '#39414f', [cos(q + 0.39) * (IR + 0.7), 2.1, sin(q + 0.39) * (IR + 0.7)]]).filter((p) => p[3][2] < 7), ...cember(7, (q, i) => ['gem', [0.34], ['#4fe08c', '#5f9fff', '#e8f2ff', '#ff6a4a', '#ffb52e', '#b26bff', '#5fe0e6'][i], [cos(q + PI + 0.05) * (IR + 1.3) * 1, 1.7, -abs(sin(q * 0.5)) * (IR + 0.9)], [0, q, 0], [0.7, 2, 0.7], 1.9])], c: '#ffd98a' }),
  3: () => ({ d: doseme('#8a94a4', '#b4bece', '#c6d0de', '#bcd8ff'), s: [...cember(10, (q, i) => ['rock', [1.1, i + 3], '#aab4c4', [cos(q) * (IR + 0.9), 0, sin(q) * (IR + 0.9)], [0, i, 0], [1, 0.7, 1]]), ...[2.6, 3.5, 4.4, 5.3].flatMap((q, k) => { const x = cos(q) * (IR + 0.5), z = sin(q) * (IR + 0.5); return [['cyl', [0.7, 0.7, 0.1, 14], '#59616c', [x, 1.2, z]], ['cone', [0.75, 0.6, 12], '#59616c', [x, 3.1, z]], ...cember(8, (a) => ['cyl', [0.03, 0.03, 1.6, 5], '#8b95a1', [x + cos(a) * 0.62, 2, z + sin(a) * 0.62], [0, 0, 0], 1, 0.7]), ['ball', [0.2, 10], '#fff0c0', [x, 1.9 + (k % 2) * 0.2, z], [0, 0, 0], 1, 1.9]]; })], c: '#cfe0ff' }),
  4: () => ({ d: doseme('#23282f', '#39414c', '#454e5a', '#9a7aff'), s: [...Array.from({ length: 26 }, (_, i) => { const q = 2.7 + i * 0.145; return ['box', [2.2, 0.32, 1.35], i % 2 ? '#4a5260' : '#565f6e', [cos(q) * (IR + 0.9), 0.2 + i * 0.3, sin(q) * (IR + 0.9)], [0, -q, 0]]; }).filter((p) => p[3][2] < 5), ...[3.4, 4.2, 5, 5.8].flatMap((q) => [['cyl', [0.07, 0.09, 1.9, 7], '#2c323c', [cos(q) * (IR - 0.7), 0.95, sin(q) * (IR - 0.7)]], ['ball', [0.2, 10], '#b8a0ff', [cos(q) * (IR - 0.7), 2.05, sin(q) * (IR - 0.7)], [0, 0, 0], 1, 1.9]])], c: '#9a7aff' }),
};
let alan = 0;
function alanSec() { const q = G.run?.q || G.ev?.q, k = G.run?.av?.k; return SN ? 2 : k ? SAHA[k] || 0 : G.run?.q ? q.alan || (q.id === 'f_merdiven' ? 4 : 3) : G.ev?.t === 'duel' && q?.saha ? q.saha : V && near(IX, IZ) < 32 ? alan || 3 : 0; }
export const SAHA = { stormwing: 1, isoldek: 2 };
function alanAdim(dt) {
  const n = V ? alanSec() : 0; if (n !== alan) { if (alanlar[alan]) alanlar[alan].g.visible = false; alan = n; if (n && !alanlar[n]) { const { d, s, c } = KUR[n](), g = new T.Group(), y = H(IX, IZ) + 0.02, disk = ag(d, false), p = glowSprite(c, 9); g.position.set(IX, y, IZ); g.add(disk); if (s.length) g.add(ag(s)); p.position.y = 1.2; p.material.opacity = 0.35; g.add(p); sc.add(g); alanlar[n] = { g, disk }; } if (n) alanlar[n].g.visible = true; else temizle(); }
  if (!alan) return; if (random() < dt * 5) { const a = rnd(0, TAU), r = rnd(IR + 2, IR + 9); G.fx.puff(IX + cos(a) * r, 1.6, IZ + sin(a) * r, alan === 4 ? '#5a5480' : '#eef4ff', 1, 4.4, 0.5, 0.1, 4, 0.24); }
  // Ada döner: üstünde duran her şeyi birlikte taşır
  if (alan === 1) { const o = alanlar[1]; o.w = (o.w || 0) + (DON.w - (o.w || 0)) * min(1, dt * 1.2); const t = o.w * dt; if (abs(t) < 1e-6) return; o.disk.rotation.y += t; const c = cos(t), s = sin(t), tasi = (e, d) => { const x = e.x - IX, z = e.z - IZ; if (hypot(x, z) > IR + 1) return; e.x = IX + x * c + z * s; e.z = IZ - x * s + z * c; if (d) e.dir += t; }; const p = G.P; if (p.state !== 'dead') { tasi(p, 1); if (p.yaw != null) p.yaw += t; } for (const e of G.enemies) if (e.st !== 'wind' && e.st !== 'act' && !(e.gom < -1)) { tasi(e, 1); e.hx = e.x; e.hz = e.z; } for (const l of G.loot) tasi(l); }
}
/** Dövüş alanına çıkar */
export const cik = () => travelTo(IX, IZ + 7);
/** Alandan görevin başladığı yere döner; yerde kalan ganimet de gelir */
export function don(q) { const [x, z] = q.at, o = free(x, z + 2, 0.6); for (const l of G.loot) if (hypot(l.x - IX, l.z - IZ) < 40) { l.x = o.x + rnd(-1.5, 1.5); l.z = o.z + rnd(-1.5, 1.5); } travelTo(o.x, o.z); }

// ---------- Rüzgâr uçuşu ----------
const HAT = [[64, -86.5], [84, -76], [112, -70], [139, -82], [159, -106], [160, -134], [142, -157], [112, -172], [84, -161], [76, -141], [88, -122], [104, -117]];
const egri = (P) => { const L = []; for (let i = 0; i < P.length - 1; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; for (let k = 0; k < 14; k++) { const t = k / 14, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); L.push([f(0), f(1), 0]); } } L.push([...P[P.length - 1], 0]); for (let i = 1; i < L.length; i++) L[i][2] = L[i - 1][2] + hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return L; };
const nokta = (L, s) => { let i = 1; while (i < L.length - 1 && L[i][2] < s) i++; const a = L[i - 1], b = L[i], k = max(0, min(1, (s - a[2]) / (b[2] - a[2] || 1))), dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz) || 1; return { x: a[0] + dx * k, z: a[1] + dz * k, tx: dx / l, tz: dz / l }; };
let uc = null, halkaG = null, bulutG = null;
const yanU = [0, 3.4, -3.2, 1, 4.6, -1.4, -4.8, 2.4, 4.4, -2.6, -4.4, 0];
function ucusBasla(a) {
  const { q } = a; if (G.P.at) BN.off(); clearField(); const L = egri(HAT), uz = L[L.length - 1][2], g = new T.Group(), hal = [], bul = [];
  halkaG ??= merge([['tor', [2.1, 0.13, 40], '#ffe6a0', [0, 0, 0], [0, 0, 0], 1, 1.9], ['tor', [1.75, 0.05, 36], '#ffffff', [0, 0, 0], [0, 0, 0], 1, 1.8], ...cember(6, (t) => ['gem', [0.16], '#ffd070', [cos(t) * 2.1, sin(t) * 2.1, 0], [0, 0, t], [0.7, 1.7, 0.7], 1.9])]);
  bulutG ??= merge([['ball', [1.5, 16], '#4a5266', [0, 0, 0], [0, 0, 0], [1.2, 0.8, 1]], ['ball', [1.1, 14], '#5a6278', [1.2, 0.2, 0.3]], ['ball', [1.0, 14], '#424a5e', [-1.2, -0.1, -0.2]], ['ball', [0.9, 12], '#6a7288', [0.2, 0.7, -0.4]], ['gem', [0.3], '#dfeaff', [0.3, -1.1, 0.2], [0, 0, 0.3], [0.35, 2.4, 0.35], 1.9]]);
  const koy = (geo, s, u, y) => { const p = nokta(L, s), m = new T.Mesh(geo, propMat); m.position.set(p.x - p.tz * u, yer(p.x, p.z) + y, p.z + p.tx * u); if (geo === halkaG) m.lookAt(m.position.x + p.tx * 0.9, m.position.y + 0.55, m.position.z + p.tz * 0.9 + 0.6); /* kameraya biraz döner, yandan çizgi gibi görünmez */ else m.rotation.y = i0++; g.add(m); return m; }; let i0 = 0;
  for (let i = 0; i < q.halka; i++) { const s = 18 + (uz - 34) * i / (q.halka - 1), u = yanU[i % yanU.length]; hal.push({ s, u, m: koy(halkaG, s, u, 5.6) }); if (i && i % 2 === 0) { const s2 = s - (uz - 34) / (q.halka - 1) * 0.5, u2 = -yanU[i % yanU.length] * 0.5 + (i % 4 ? 1.6 : -1.6); bul.push({ s: s2, u: u2, m: koy(bulutG, s2, u2, 5.3) }); } }
  sc.add(g); uc = { q, L, uz, g, hal, bul, s: 0, u: 0, v: 0, n: 0, yv: 0, h: 9 }; G.ev = { t: 'ucus', a, q, x: q.at[0], z: q.at[1], bos: 1, L: [] }; G.P.x = q.at[0]; G.P.z = q.at[1]; A.play('dodge'); A.play('rare'); G.fx.ring(G.P.x, G.P.z, 4, '#d8f4ff', 0.7); UI.banner('Rüzgâr seni aldı', 'Sağa sola yönel, halkaların içinden geç');
}
const yer = (x, z) => max(-0.5, H(x, z));
const ucusBit = () => { G.ucY = null; if (!uc) return; const { g } = uc; sc.remove(g); uc = null; };
export const yuksek = () => (uc ? uc.y || 0 : 0);
/** Oyuncunun adımı yerine geçer (sefer.js ucus). true: uçuyor */
export function ucusAdim(dt) {
  if (!uc) return false; const p = G.P; if (G.ev?.t !== 'ucus') { ucusBit(); return false; } const o = nokta(uc.L, uc.s), k = uc.s / uc.uz; uc.h += ((uc.ya > 0 ? 7 : 13.4) - uc.h) * min(1, dt * 2); uc.ya = (uc.ya || 0) - dt; uc.s += uc.h * dt;
  const it = -I.x * o.tz + I.z * o.tx; uc.v += (it * 9.5 - uc.v) * min(1, dt * 6); uc.u = max(-6.4, min(6.4, uc.u + uc.v * dt)); const y0 = p.y, n = nokta(uc.L, uc.s); p.x = n.x - n.tz * uc.u; p.z = n.z + n.tx * uc.u; p.dir = atan2(n.tx - n.tz * uc.v * 0.06, n.tz + n.tx * uc.v * 0.06); p.inv = 0.4; p.mx = p.mz = 0; p.moving = 0; p.buf = null; if (p.state !== 'dead') { p.state = 'idle'; p.t = 0; }
  const hed = yer(p.x, p.z) + 4.6 * min(1, k * 14, (1 - k) * 14); uc.wy = uc.wy == null ? H(p.x, p.z) : uc.wy + (hed - uc.wy) * min(1, dt * 5); uc.y = uc.wy - y0; G.ucY = uc.wy - 0.4; // zemin inip çıksa da uçuş düz akar
  for (let i = 0; i < 2; i++) G.fx.spark(p.x + rnd(-0.7, 0.7), uc.y + rnd(0.1, 1.6), p.z + rnd(-0.7, 0.7), '#d8f4ff', 1, 0.3, 0.14, 0, 0.6, 0, -n.tx * 6, -n.tz * 6);
  for (const h of uc.hal) if (!h.g && uc.s > h.s) { h.g = 1; if (abs(uc.u - h.u) < 2.35) { uc.n++; h.m.scale.setScalar(1.35); h.al = 1; A.play('coin'); G.fx.text(p.x, uc.y + 2.6, p.z, `${uc.n}`, '#ffe6a0', 30); G.fx.flash(p.x, uc.y + 1, p.z, '#ffe6a0', 2.4); } else G.fx.text(p.x, uc.y + 2.6, p.z, 'KAÇTI', '#b9c6d2', 17); UI.quest(); }
  for (const b of uc.bul) if (!b.g && uc.s > b.s) { b.g = 1; if (abs(uc.u - b.u) < 1.7) { uc.ya = 1.1; uc.n = max(0, uc.n - 1); A.play('zap', p.x, p.z); G.shake = 0.5; p.hit = 0.25; G.fx.flash(p.x, uc.y + 1, p.z, '#dfeaff', 3); G.fx.text(p.x, uc.y + 2.6, p.z, 'YILDIRIM, BİR HALKA GİTTİ', '#9fd8ff', 19); UI.quest(); } }
  for (const h of uc.hal) { if (h.al) { h.al -= dt * 2.4; h.m.scale.setScalar(max(0.01, h.al * 1.35)); if (h.al <= 0) { h.al = 0; h.m.visible = false; } } else h.m.rotateZ(dt * 0.8); }
  if (uc.s < uc.uz) return true; const { n: say, q } = uc, a = G.ev.a; ucusBit(); G.fx.ring(p.x, p.z, 3, '#d8f4ff', 0.6); A.play('dodge'); if (say >= q.enAz) { G.ev = null; QS.count(a); return true; } QS.fail(`${say} halka topladın, en az ${q.enAz} gerek`); travelTo(...q.at); return true;
}

// ---------- Çöken geçit ----------
let kc = null; const tasG = () => (tasG.g ??= merge([['rock', [0.75, 3], '#8d958f', [0, 0, 0]], ['rock', [0.4, 7], '#7a837e', [0.6, 0.2, 0.2]]]));
function kacisBasla(a) {
  const { q } = a; if (G.P.at) BN.off(); clearField(); const L = egri(q.path); travelTo(...q.path[0]); G.P.dir = atan2(L[3][0] - L[0][0], L[3][1] - L[0][1]); kc = { q, L, uz: L[L.length - 1][2], f: -7, b: 1.6, k: 1.6, T: [], pk: 0, s: 0 }; G.ev = { t: 'kacis', a, q, x: q.path[0][0], z: q.path[0][1], bos: 1, L: [] }; UI.banner('Ada düşüyor', 'Koş, geçidin sonuna kadar durma'); A.play('bigwarn'); A.play('debris', G.P.x, G.P.z); G.shake = 1;
}
const kacisBit = () => { if (!kc) return; for (const t of kc.T) sc.remove(t.m); kc = null; };
const izS = (L, x, z) => { let b = 0, bd = 1e9; for (const [a, c, s] of L) { const d = hypot(a - x, c - z); if (d < bd) { bd = d; b = s; } } return b; };
function kacisAdim(dt, e) {
  const p = G.P, { L, uz, q } = kc; if (G.P.at) BN.off(); if (kc.b > 0) kc.b -= dt; else kc.f += 3.5 * q.hizi * (1 + 0.16 * min(1, max(0, kc.f) / uz)) * dt; const s = (kc.s = max(kc.s - 0.5, izS(L, p.x, p.z)));
  // Arkada çöken taşlar
  if (kc.f > -2 && random() < dt * 26) { const o = nokta(L, max(0, kc.f - random() * 5)), u = rnd(-3.4, 3.4), x = o.x - o.tz * u, z = o.z + o.tx * u; G.fx.puff(x, 0.3, z, '#b8c0bc', 2, 1.7, 1, 0.9, 1.1, 0.5); G.fx.spark(x, 0.3, z, '#8d958f', 3, 2.4, 0.22, 3, 0.7, 9); if (random() < 0.3) G.fx.scar(x, z, 1.4, 6); } if (kc.f > s - 7) G.shake = max(G.shake, 0.24);
  // Önüne düşen kayalar: gölgesi önce görünür
  if ((kc.k -= dt) <= 0 && s < uz - 7) { kc.k = 1.1; const i = random() < 0.62 ? 3.6 : rnd(5, 8), o = nokta(L, min(uz, s + i)), u = random() < 0.5 ? rnd(-0.8, 0.8) : rnd(-2.6, 2.6), x = o.x - o.tz * u, z = o.z + o.tx * u, m = new T.Mesh(tasG(), propMat); m.castShadow = true; m.scale.setScalar(rnd(1.1, 1.5)); sc.add(m); kc.T.push({ x, z, t: 0, m, a: random() * 6 }); G.fx.warn({ kind: 'circle', x, z, r: 1.75, dur: 1.05 }); A.play('warn', x, z); }
  for (const t of kc.T) { t.t += dt; const u = t.t / 1.05; if (u < 1) t.m.position.set(t.x, H(t.x, t.z) + 0.3 + 13 * (1 - u * u), t.z); else if (!t.d) { t.d = 1; t.m.position.y = H(t.x, t.z) + 0.25; G.fx.spark(t.x, 0.3, t.z, '#a8b0ac', 18, 4, 0.24, 4, 0.6); G.fx.ring(t.x, t.z, 2.2, '#c9d2ce'); A.play('debris', t.x, t.z); if (hypot(p.x - t.x, p.z - t.z) < 1.95 && p.state !== 'dodge' && p.state !== 'dead') { ezici(0.065, null); p.sl = max(p.sl || 0, 0.7); } } if (t.d) t.m.position.y -= max(0, t.t - 2) * dt * 5; t.m.rotation.set(t.a + (t.d ? 0 : t.t * 3), t.a, 0); }
  kc.T = kc.T.filter((t) => t.t < 4 || (sc.remove(t.m), false)); if (p.state === 'dead') return null;
  if (kc.f > s + 0.4) { G.fx.puff(p.x, 0.4, p.z, '#dfe8f4', 10, 1.6, 2, 1, 1); QS.fail('Geçit ayağının altından kaydı'); travelTo(...q.at); return null; }
  if (s > uz - 2.4) { kacisBit(); G.fx.ring(p.x, p.z, 5, '#ffe08a', 0.9); A.play('rare'); const a = e.a; G.ev = null; QS.count(a); return null; }
  return ['Çöken geçit', 100 * s / uz, `Sona ${Math.ceil(uz - s)} metre`];
}
export const TUR = { ucus: 1, kacis: 1 };
export const basla = (a) => (a.q.t === 'ucus' ? ucusBasla(a) : kacisBasla(a));
/** sinav.js çağırır: süren olayın çubuğu [ad, yüzde] ya da null */
export function olay(dt, e) { if (e.t === 'kacis') return kc ? kacisAdim(dt, e) : null; if (e.t === 'ucus') return uc ? ['Rüzgârın sırtında', 100 * uc.s / uc.uz, `Işık halkaları: ${uc.n}, en az ${uc.q.enAz}`] : null; return null; }
export const hedef = (q) => { if (kc && q === kc.q) { const o = nokta(kc.L, min(kc.uz, kc.s + 7)); return [o.x, o.z]; } return q.at; };
export const yazi = (q) => (uc?.q === q ? `Halkalardan geç: ${uc.n}/${q.enAz}` : kc?.q === q ? 'Koş, geçit arkandan çöküyor' : q.goal);

// ---------- Son kuşatma: yardım edilen köylüler ----------
const VUR = { stab: [['durt', 0.16, 0.26, 1], ['capraz', 0.2, 0.44, 1]], sweep: [['savur', 0.08, 0.2, 1]], slam: [['yarma', 0.3, 0.56, 1]], cast: [['buyu_at', 0.1, 0.3, 1]], x: [['kes', 0.19, 0.27, 1], ['capraz', 0.2, 0.44, 1], ['yarma', 0.3, 0.56, 1]] };
const YUZ = { ada1: ['otto', [0.8, 0.95, 0.8]], ada2: ['greta', [1.1, 0.85, 0.75]], ada3: ['nell', [0.8, 0.9, 1.15]] }; let ds = null;
// Köylü modellerinin dövüş kaydı yoktur, ortak insan kayıtlarından verilir
const donat = (r) => { const d = r.canli.D; d.h.vur ??= VUR; d.al = { kukre: 'kizgin', yere: 'olum3', olum: 'olum1', olum2: 'olum2', ...d.al }; return r; };
function dostKur(e) {
  const L = B.gelenler(S()); ds = L.map(([k, ad], i) => { const [m, c] = YUZ[k] || [k, null], r = donat(initRig(makeNpc(m))); if (c) r.mmat.color.setRGB(...c); const a = i / L.length * TAU, o = free(e.x + cos(a) * 4, e.z + sin(a) * 4, 0.5); r.root.position.set(o.x, H(o.x, o.z), o.z); sc.add(r.root); return { k, ad, r, x: o.x, z: o.z, ex: cos(a) * 4, ez: sin(a) * 4, dir: a, yaw: a, st: 'idle', t: 0, dur: 1, cd: rnd(0.3, 1.4), fl: 0, hx: i, c: { big: false, speed: 4, h: 2, r: 0.4 }, spin: 1, sifa: 8 }; });
  e.kor = max(0.4, 1 - 0.14 * B.zincirN(S()) - (sec('aldric') === 'af' ? 0.12 : 0)); L.slice(0, 9).forEach(([, ad], i) => setTimeout(() => { const h = ds?.[i]; if (h) G.fx.text(h.x, 2.3, h.z, ad, '#ffe9b0', 17); }, 500 + i * 320)); UI.toast(`Yanında ${L.length} kişi var. Ateşe yaklaşanı indirin`, 4200);
}
const dostBit = () => { if (!ds) return; for (const h of ds) { sc.remove(h.r.root); h.r.canli.birak(); } ds = null; };
function dostAdim(dt) {
  const e = G.ev; if (!e?.q?.dost) return dostBit(); if (!ds) dostKur(e); const p = G.P; if (random() < dt * 34) G.fx.spark(e.x + rnd(-0.45, 0.45), 1.1, e.z + rnd(-0.45, 0.45), random() < 0.5 ? '#ff9a3a' : '#ffd06a', 1, 0.6, 0.2, 3, 1.1, -1.4); // haber ateşi
  for (const h of ds) {
    h.t += dt; h.cd -= dt; let b = null, bd = 13; for (const m of e.L) if (m.rig && m.st !== 'dead' && hypot(m.x - e.x, m.z - e.z) < 16) { const d = hypot(m.x - h.x, m.z - h.z) + (m.dst && m.dst !== h ? 2.5 : 0); if (d < bd) { bd = d; b = m; } } if (b) b.dst = h; const kim = b || { x: e.x + h.ex, z: e.z + h.ez }, dx = kim.x - h.x, dz = kim.z - h.z, d = hypot(dx, dz), R = b ? b.c.r + 1.25 : 0.7, yon = b || d > R ? atan2(dx, dz) : atan2(h.ex, h.ez); h.dir = h.yaw += angD(yon, h.yaw) * min(1, dt * 8);
    if (h.st === 'wind') { if (h.t >= h.dur) { h.st = 'rec'; h.t = 0; h.dur = 0.55; h.cd = rnd(0.5, 1.1); if (b && d < R + 0.9) { const n = Math.ceil(b.max * (b.c.big ? 0.004 : 0.055)); b.hp -= n; b.fl = max(b.fl || 0, 0.5); b.aggro = max(b.aggro, 2); G.fx.spark((h.x + b.x) / 2, 1.1, (h.z + b.z) / 2, b.c.blood, 5, 2.4, 0.15, 2, 0.35, 5); G.fx.text(b.x, min(1.9, b.c.h), b.z, `${n}`, '#b9c6d2', 11); A.ally(b.c.mat, b.x, b.z); if (b.hp <= 0) G.kill(b); } } }
    else if (h.st === 'rec') { if (h.t >= h.dur) { h.st = b ? 'chase' : 'idle'; h.t = 0; } }
    else { h.st = b ? 'chase' : 'idle'; if (d > R) { const v = min(4.4, d * 4) * dt; h.x += dx / d * v; h.z += dz / d * v; collide(h, 0.4); } else if (b && h.cd <= 0) { h.st = 'wind'; h.t = 0; h.dur = 0.5; h.at = { p: random() < 0.3 ? 'sweep' : 'stab' }; } }
    if (h.k === 'greta' && (h.sifa -= dt) <= 0 && p.state !== 'dead' && p.hp < p.max * 0.8 && hypot(p.x - h.x, p.z - h.z) < 15) { h.sifa = 13; healBy(p.max * 0.14); G.fx.text(p.x, 2.5, p.z, 'GRETA\'NIN ÇORBASI', 'sifa', 17); G.fx.ring(p.x, p.z, 2, '#7dff9a', 0.7); A.play('potion'); }
    const r = h.r, u = hypot(h.x - p.x, h.z - p.z); r.far = u > 6; r.root.position.set(h.x, H(h.x, h.z), h.z); r.root.rotation.y = h.yaw; r.root.visible = true; if (ekranda(r.root.position)) r.canli.dusman(h, dt, { t: G.time, bx: b ? b.x : p.x, bz: b ? b.z : p.z, d: 4 });
  }
}

// ---------- Kararlar ve sonlar ----------
const yaziK = { onar: 'Zincir gerildi, ada yerinde kaldı', birak: 'Zincir koptu, adlar geri döndü' };
/** quest.js: seçim yapıldığı an, kayıttan hemen önce */
export function kararAn(q, k) {
  const a = B.ADALAR.find((o) => o[0] === q.sec); if (a) { UI.banner(a[1], yaziK[k]); for (const e of [...G.mobs]) if (!e.minion && kampYok(e.hx, e.hz)) { if (e.rig) sleep(e); G.mobs.splice(G.mobs.indexOf(e), 1); } dunya(); G.shake = 1; A.play(k === 'onar' ? 'quest' : 'debris', a[2], a[3]); for (let i = 1; i < 4; i++) G.fx.ring(a[2], a[3], i * 4, k === 'onar' ? '#ffe0a0' : '#9fc8ff', 0.6 + i * 0.25); G.fx.spark(a[2], 1, a[3], k === 'onar' ? '#ffe0a0' : '#dfe8f4', 70, 7, 0.24, 5, 1.2, 2); return; }
  if (q.sec !== 'son') return; const s = S(), [on, basarim, unvan] = B.ODUL[k], ekip = give(craft(`${on}_kilic`, D.CAP, { r: 4 }), { odul: 1 }); s.title = unvan; if (!s.ach.includes(basarim)) s.ach.push(basarim); s.stat[basarim] = 1; if (ekip) UI.toast('Son silahın çantanda', 3000);
}
/** Seçimin ardından söylenen söz bitince */
export function kararSon(q, k) { if (q.sec === 'son') sahne(k); }
let SN = null, isoldeF = null;
export const sahnede = () => !!SN;
function sahne(k) { G.sahne = 1; SN = { k, i: 0, t: 0, d: 0 }; travelTo(IX, IZ + 3.4); G.P.dir = PI; alanAdim(0); if (!isoldeF) isoldeF = figur('isoldek', IX, IZ - 1.6, 0); else { isoldeF.x = IX; isoldeF.z = IZ - 1.6; isoldeF.dir = 0; sc.add(isoldeF.rig.root); } isoldeF.sc = 0.76; isoldeF.rig.root.scale.setScalar(isoldeF.rig.boy * 0.76); isoldeF.rig.root.visible = true; if (k === 'bekci' && !SN.isik) { /* karşılıklı iki ışık kolu */ const g = new T.BufferGeometry(), v = []; for (const [w0, w1, y] of [[0.5, 3.4, 0.2], [0.3, 1.9, 0.26], [0.12, 0.7, 0.32]]) for (const s of [1, -1]) v.push(-w0, y, 0, w0, y, 0, w1, y, 15 * s, -w0, y, 0, w1, y, 15 * s, -w1, y, 15 * s); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); SN.isik = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); SN.isik.position.set(IX, H(IX, IZ), IZ); sc.add(SN.isik); } }
function sahneAdim(dt) {
  const f = isoldeF, p = G.P, fx = G.fx, kir = SN.k === 'kir'; p.inv = 0.5; f.dir += angD(atan2(p.x - f.x, p.z - f.z), f.dir) * min(1, dt * 3); f.st = 'idle'; figurAdim(f, dt); const M = B.SAHNE[SN.k]; SN.t += dt;
  if (SN.d === 0 && SN.t > 1.1) { SN.d = 1; UI.dialog(M[0], () => { if (SN) { SN.d = 2; SN.t = 0; if (kir) { fx.shards(IX, IZ, 4, 26, '#cfe8ff', 1.4, 1.5); G.shake = 1; A.play('debris', IX, IZ); A.play('rare'); } else { A.play('level'); G.shake = 0.5; } } }); return; }
  if (SN.d === 2) { // sözlerin arasındaki görüntü
    const t = SN.t, C = ['#4fe08c', '#8fc0ff', '#ffffff', '#ff8a6a', '#ffc860', '#c89aff', '#7ff0ea']; if (kir) { for (let i = 0; i < 7; i++) if (random() < dt * 26) { const a = i / 7 * TAU + t * 0.5; fx.spark(IX + cos(a) * 1.4, 0.7 + random() * 1.4, IZ + sin(a) * 1.4, C[i], 1, 0.5, 0.26, 1.6, 2.2, -1.2, cos(a) * 5.5, sin(a) * 5.5); } if ((SN.r = (SN.r || 0) - dt) <= 0) { SN.r = 0.7; fx.ring(IX, IZ, 3 + t * 2.4, C[floor(t * 1.4) % 7], 1); } }
    else { const o = SN.isik; o.material.opacity = min(0.42, t * 0.16); o.rotation.y = -t * 0.8; if ((SN.r = (SN.r || 0) - dt) <= 0) { SN.r = 0.9; fx.ring(IX, IZ, 12, '#ffd98a', 1.3); } if (random() < dt * 40) { const a = random() * TAU; fx.spark(IX + cos(a) * 11, 0.3, IZ + sin(a) * 11, '#ffe6a8', 1, 0.3, 0.2, 2, 1.4, -0.6, -cos(a) * 5, -sin(a) * 5); } }
    if (t > 6) { SN.d = 3; UI.dialog(M[1], () => { if (SN) { SN.d = 4; SN.t = 0; } }); } return;
  }
  if (SN.d === 4 && SN.t > 1.2) { const k = SN.k; sahneBit(); S().stat.story6 = 1; don({ at: [B.FENER[0] + 4, B.FENER[1] + 3] }); dunya(); UI.sync(); save(); UI.finish(k === 'kir' ? 3 : 4); }
}
function sahneBit() { if (SN?.isik) { sc.remove(SN.isik); SN.isik.geometry.dispose(); SN.isik.material.dispose(); } SN = null; G.sahne = 0; if (isoldeF) sc.remove(isoldeF.rig.root); }

// ---------- Ortak ----------
const ILKSOZ = {};
/** Dünyayı kayıttaki kararlara uydurur */
export function dunya() {
  if (!V || !sc) return; for (const [k] of B.ADALAR) adaKur(k); for (const h of yakinK) if (h.r) { h.r.root.visible = false; h.r.bos = true; h.r = null; } yakinK = []; halkT = 0; halkKur(); sonKur();
  const d = S().stat.story6 && sec('son'); for (const k in B.SOZ.kir) { ILKSOZ[k] ??= D.IDLE[k]; D.IDLE[k] = d ? B.SOZ[d][k] || ILKSOZ[k] : ILKSOZ[k]; }
}
/** Isolde Cam Kıyı'dan yalnız 15. bölüm sürerken ayrılır */
export const isoldeEvde = () => !QS.mainDone('f_haber') || !!S().stat.story6;
let eskiQ = -2, sonT = 0;
export function sifirla() {
  ucusBit(); kacisBit(); dostBit(); sahneBit(); temizle(); eskiQ = -2; if (!V || G.mode !== 'play') return; const p = G.P;
  if (p.state !== 'dead' && (near(IX, IZ) < 40 || blocked(p.x, p.z, -0.2))) { const s = D.SHRINES[S().cp] || D.SHRINES[0]; travelTo(s[0], s[1] + 1.8); } // sayfa dövüşün ya da uçuşun ortasında yenilendi: yer sunağa taşınır
  sonT = sec('son') && !S().stat.story6 ? 1.8 : 0; // son seçilmiş ama sahnesi görülmemiş
}
export function spots(t) {
  if (!V || G.run || G.ev || SN) return; for (const h of yakinK) if (h.r) t(h.x, h.z, h.ad, () => { h.i = ((h.i ?? -1) + 1) % h.soz.length; UI.dialog([[h.ad, h.soz[h.i]]]); }, 0);
  for (const [k, ad, cx, cz] of B.ADALAR) if (near(cx, cz) < 14) { if (sec(k) === 'onar') { const [x, z] = SOFRA[k]; t(cx + x, cz + z, 'Adalıların sofrası', () => gunluk(k, 'Adalıların sofrası'), 0.8); } else if (sec(k) === 'birak') { const h = S().htr?.['enkaz_' + k], w = h == null ? 0 : max(0, h + 600 - S().time); t(cx, cz, w ? `Enkaz duruluyor, ${Math.ceil(w / 60)} dk` : `Enkaza in: ${ad}`, () => (w ? UI.toast('Girdap daha açılmadı') : enkazaIn(k, ad, cx, cz)), 0.8); } }
  if (kalan) t(kalan.x, kalan.z, kalan.d === 'kir' ? 'Ad taşına dokun' : 'Nöbet tut', () => gunluk('son', kalan.d === 'kir' ? 'Ad taşı' : 'Fenerin nöbeti'), 0.9);
}
// Düşen adanın yerindeki zindan: on dakikada bir girilir, seninle birlikte güçlenir
const ENKAZ = { ada1: [['bkarga', 5], ['bkarga', 4, 'ruzgar', 2], ['gokgez', 2, 'bkarga', 3], ['gokbekci', 1]], ada2: [['ruzgar', 5], ['gokgez', 3], ['ruzgar', 3, 'gokgez', 2], ['gokbekci', 1]], ada3: [['bkarga', 3, 'ruzgar', 3], ['gokgez', 2, 'ruzgar', 3], ['bkarga', 7], ['gokbekci', 1]] };
function enkazaIn(k, ad, x, z) { const q = { id: 'enkaz_' + k, t: 'zindan', kita: 1, name: `${ad} Enkazı`, yer: `${ad} Enkazı`, waves: ENKAZ[k], lv: max(63, S().lvl), at: [x, z + 1], alan: 3, n: 1, w: 0.2 }; SV.zindan({ q, s: null }); }
/** Enkaz zindanının sandığı açılınca (quest.js) */
export function enkazOdul(q) { if (!q.id?.startsWith('enkaz_')) return; (S().htr ??= {})[q.id] = S().time; QS.pay({ ...D.questPay({ lv: min(D.CAP, q.lv), w: q.w }), iron: 8, dust: 4 }, `${q.name} temizlendi`); }
export function update(dt) {
  if (!V || G.mode !== 'play') return; if (eskiQ !== S().q) { eskiQ = S().q; dunya(); }
  if (!uc && G.ev?.t === 'ucus') G.ev = null; if (uc && !G.ev) ucusBit(); if (kc && G.ev?.t !== 'kacis') kacisBit(); alanAdim(dt); halkAdim(dt); dostAdim(dt); if (SN) sahneAdim(dt); else if (sonT > 0 && (sonT -= dt) <= 0 && G.P.state !== 'dead' && !G.run && !G.ev) sahne(sec('son'));
  for (const [k, , cx, cz] of B.ADALAR) { const o = adalar[k]; if (!o?.g) continue; const y = near(cx, cz) < 62; o.g.visible = y; if (!y) continue; if (o.don) { o.don.rotation.y -= dt * 0.9; if (random() < dt * 9) { const a = random() * TAU; G.fx.spark(cx + cos(a) * 1.6, 0.3, cz + sin(a) * 1.6, '#b8d4ff', 1, 0.2, 0.17, 1.8, 0.9, -0.5, -sin(a) * 2, cos(a) * 2); } if (random() < dt * 1.6) G.fx.puff(cx + rnd(-9, 9), 0.4, cz + rnd(-9, 9), '#e4ecf8', 1, 3.4, 0.4, 0.08, 3.6, 0.3); } }
  if (kalan) kalan.g.visible = near(kalan.x, kalan.z) < 50;
}
/** Deneme betiği için uçuşun durumu: sıradaki halkanın yeri ve oyuncunun yanal konumu */
export const ucusDurum = () => { if (!uc) return null; const h = uc.hal.find((o) => o.s > uc.s), n = nokta(uc.L, uc.s); return { u: uc.u, hedef: h ? h.u : 0, n: uc.n, tx: n.tx, tz: n.tz }; };
