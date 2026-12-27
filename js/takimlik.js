// 1.0 takımlarının modelleri: her takım usta işi bir gövdeyi kendi renklerine boyar, üstüne kendi taşını ve süsünü çakar.
import { V3, sin, cos, PI, abs } from './kit.js';
import { WEAPONS, SHIELDS, RINGS, NECKS, horn, shard, polar } from './arms.js';
import { OUTFIT, BOOTS, HELM, GLOVE } from './outfit.js';
import { BOWTIP } from './silahlik.js';
import { boya, nal } from './zanaatlik.js';

const TAU = PI * 2;
// r: boya renkleri, t: taşın koyu ve açık rengi, sonra her parçanın gövdesi
const T = {
  keh: { r: { mat: ['#2a1808', '#9c6c38'], met: ['#3c2710', '#d9a65a'], isik: ['#ff8a10', '#ffe08a'] }, t: ['#d87a10', '#ffd070'], kilic: 'sef_kilici', yay: 'kusatma_yayi', asa: 'arma_asasi', kalkan: 'kabuk_kalkan', okluk: 'izci_oklugu', kitap: 'kadim_kitap', tac: 'goblin_migferi', zirh: 'demir_zirh', bot: 'sovalye_botu', yuzuk: 'kristal_yuzuk', kolye: 'kristal_kolye' },
  mor: { r: { mat: ['#160c26', '#6a4a9a'], met: ['#22143a', '#a486dc'], isik: ['#8a2aff', '#e6bcff'] }, t: ['#6a22d0', '#d8a6ff'], kilic: 'kemik_kilic', yay: 'hukumdar_yayi', asa: 'kemik_asa', kalkan: 'ay_kalkani', okluk: 'golge_oklugu', kitap: 'rune_kitabi', tac: 'kemik_tac', zirh: 'sovalye_zirhi', bot: 'iz_botu', yuzuk: 'orumcek_yuzuk', kolye: 'sovalye_kolye' },
  tur: { r: { mat: ['#062a30', '#3f9ea2'], met: ['#0e3c44', '#9fe6e2'], isik: ['#12c8d0', '#d0fffa'] }, t: ['#10a8b4', '#c0fff6'], kilic: 'buz_kilici', yay: 'ayaz_yayi', asa: 'ayaz_asasi', kalkan: 'yengec_kalkan', okluk: 'safak_oklugu', kitap: 'safak_kitabi', tac: 'ejder_migferi', zirh: 'kor_zirhi', bot: 'demir_cizme', yuzuk: 'kristal_yuzuk', kolye: 'kristal_kolye' },
  sus: { r: { mat: ['#20232e', '#a2a9bc'], met: ['#343a4a', '#e2e8f6'], isik: ['#9fb0e0', '#ffffff'] }, t: ['#8492c0', '#f4f8ff'], kilic: 'hukumdar_kilici', yay: 'nobet_yayi', asa: 'hukumdar_asasi', kalkan: 'ay_kalkani', okluk: 'golge_oklugu', kitap: 'ot_kitabi', tac: 'deri_baslik', zirh: 'avci_zirhi', bot: 'avci_botu', yuzuk: 'bakir_yuzuk', kolye: 'muhafiz_kolye' },
  yed: { r: { mat: ['#3a2c12', '#e8dcbc'], met: ['#6a4c14', '#ffe9ae'], isik: ['#ffd04a', '#ffffff'] }, t: ['#ffc83a', '#fffbe0'], kilic: 'kristal_kilic', yay: 'kristal_yay', asa: 'kristal_asa', kalkan: 'ay_kalkani', okluk: 'safak_oklugu', kitap: 'safak_kitabi', tac: 'ejder_migferi', zirh: 'kristal_zirh', bot: 'ejder_botu', yuzuk: 'kor_yuzuk', kolye: 'kor_kolye' },
  saz: { r: { mat: ['#2a1410', '#a8583a'], met: ['#3a2412', '#e0b070'], isik: ['#ff3a1a', '#ffb09a'] }, t: ['#d83a1c', '#ffa88a'], kilic: 'kemik_kilic', yay: 'kusatma_yayi', asa: 'kemik_asa', kalkan: 'yengec_kalkan', okluk: 'izci_oklugu', kitap: 'ot_kitabi', tac: 'goblin_migferi', zirh: 'avci_zirhi', bot: 'avci_botu', yuzuk: 'orumcek_yuzuk', kolye: 'kurt_kolye' },
  tuz: { r: { mat: ['#38505c', '#dfe8ea'], met: ['#4a606c', '#ffffff'], isik: ['#5fd0e0', '#ffffff'] }, t: ['#a8c8d0', '#ffffff'], kilic: 'buz_kilici', yay: 'ayaz_yayi', asa: 'ayaz_asasi', kalkan: 'kabuk_kalkan', okluk: 'safak_oklugu', kitap: 'rune_kitabi', tac: 'kemik_tac', zirh: 'demir_zirh', bot: 'sovalye_botu', yuzuk: 'kristal_yuzuk', kolye: 'muhafiz_kolye' },
  cam: { r: { mat: ['#104048', '#8fe0e6'], met: ['#1c5a68', '#d8ffff'], isik: ['#ff9ad0', '#ffffff'] }, t: ['#5fd8e8', '#ffe0f4'], kilic: 'kristal_kilic', yay: 'kristal_yay', asa: 'kristal_asa', kalkan: 'ay_kalkani', okluk: 'golge_oklugu', kitap: 'safak_kitabi', tac: 'ejder_migferi', zirh: 'kristal_zirh', bot: 'ejder_botu', yuzuk: 'kristal_yuzuk', kolye: 'kristal_kolye' },
  sek: { r: { mat: ['#10141e', '#4a5268'], met: ['#5a3a12', '#ffc87a'], isik: ['#ff8a1a', '#fff0b0'] }, t: ['#ff9a2a', '#fff0c0'], kilic: 'hukumdar_kilici', yay: 'hukumdar_yayi', asa: 'hukumdar_asasi', kalkan: 'ay_kalkani', okluk: 'safak_oklugu', kitap: 'kadim_kitap', tac: 'ejder_migferi', zirh: 'kor_zirhi', bot: 'ejder_botu', yuzuk: 'kor_yuzuk', kolye: 'kor_kolye' },
};
const YEDI = [['#1fae5c', '#a8ffcc'], ['#2a7aff', '#b8dcff'], ['#c8d4e4', '#ffffff'], ['#d8301c', '#ffb09a'], ['#ff9a1a', '#ffe08a'], ['#8a3aff', '#e0b8ff'], ['#18bcc4', '#c4fffa']];
for (const on in T) {
  const t = T[on], [k0, k1] = t.t, tas = (k, a, b, w, q) => shard(k, a, b, w, ...(q || [k0, k1]), { n: 6, m: 1.9 }), yed = on === 'yed';
  WEAPONS[`${on}_kilic`] = boya(WEAPONS[t.kilic], t.r, (k) => { for (const s of [1, -1]) { tas(k, [s * 0.05, 0, 0.1], [s * 0.15, 0, 0.19], 0.026); tas(k, [s * 0.035, 0, 0.13], [s * 0.085, 0, 0.26], 0.018); } if (yed) YEDI.forEach((q, i) => k.stud([0, 0.022, 0.2 + i * 0.085], 0.014, q[1], 1.95)); else for (let i = 0; i < 3; i++) k.stud([0, 0.022, 0.24 + i * 0.12], 0.013 - i * 0.002, k1, 1.95); tas(k, [0, 0, -0.12], [0, 0, -0.19], 0.02); });
  WEAPONS[`${on}_yay`] = boya(WEAPONS[t.yay], t.r, (k) => { k.blob([0, -0.045, 0], [0.024, 0.03, 0.05], { c: k1, m: 1.95, e: 1 }); for (const s of [1, -1]) for (let i = 0; i < 3; i++) tas(k, [0, -0.025, s * (0.16 + i * 0.13)], [0, -0.115 + i * 0.016, s * (0.22 + i * 0.14)], 0.024, yed ? YEDI[i + (s > 0 ? 0 : 3)] : null); }); BOWTIP[`${on}_yay`] = BOWTIP[t.yay];
  WEAPONS[`${on}_asa`] = boya(WEAPONS[t.asa], t.r, (k) => { polar(yed ? 7 : 5, (x, y, a, i) => tas(k, [x * 0.05, y * 0.05, 0.6], [x * 0.16, y * 0.16, 0.78 + (i % 2) * 0.07], 0.03, yed ? YEDI[i % 7] : null)); tas(k, [0, 0, 0.72], [0, 0, 1.0], 0.055); nal(k, 0.54, 0.034, 0.011, t.r.met[1]); });
  SHIELDS[`${on}_kalkan`] = boya(SHIELDS[t.kalkan], t.r, (k) => { k.blob([0.12, 0, 0], [0.05, 0.075, 0.09], { c: k1, m: 1.9, e: 1, n: 16, k: 10 }); polar(yed ? 7 : 6, (c, s, a, i) => tas(k, [0.07, c * 0.18, s * 0.18], [0.12, c * 0.33, s * 0.33], 0.03, yed ? YEDI[i % 7] : null)); });
  SHIELDS[`${on}_okluk`] = boya(SHIELDS[t.okluk], t.r, (k) => { for (let i = 0; i < 4; i++) k.stud([0, 0.075, 0.08 + i * 0.09], 0.016, yed ? YEDI[i][1] : k1, 1.95); });
  SHIELDS[`${on}_kitap`] = boya(SHIELDS[t.kitap], t.r, (k) => { for (const s of [1, -1]) k.blob([s * 0.05, 0, 0], [0.012, 0.024, 0.03], { c: k1, m: 1.95, e: 1, n: 10, k: 6 }); });
  RINGS[`${on}_yuzuk`] = boya(RINGS[t.yuzuk], t.r, (k) => { tas(k, [0, 0.36, 0], [0, 0.68, 0], 0.11); for (const s of [1, -1]) tas(k, [s * 0.1, 0.36, 0], [s * 0.22, 0.54, 0], 0.055); });
  NECKS[`${on}_kolye`] = boya(NECKS[t.kolye], t.r, (k) => { tas(k, [0, -0.03, 0.045], [0, -0.095, 0.05], 0.018); });
  const o = OUTFIT[t.zirh], y = (OUTFIT[`${on}_zirh`] = { ...o }); for (const n of ['torso', 'cape', 'arm', 'fore', 'leg']) if (typeof o[n] === 'function') y[n] = boya(o[n], t.r);
  { const b = y.torso; y.torso = (k, L) => { b(k, L); const p = k.hit(0, 0.33, 0.02), n = k.grad(p); k.blob(V3.add(p, n, 0.012), [0.024, 0.032, 0.014], { c: k1, m: 1.95, e: 1, n: 12, k: 8 }); for (const s of [1, -1]) for (let i = 0; i < 2; i++) { const q = k.hit(s * (0.2 + i * 0.16), 0.37 - i * 0.03, 0.02), m = k.grad(q); tas(k, q, V3.add(V3.add(q, m, 0.026), [s * 0.02, 0.05, 0], 1), 0.013); } }; }
  BOOTS[`${on}_bot`] = boya(BOOTS[t.bot], t.r); GLOVE[`${on}_eldiven`] = `${on}_zirh`;
  HELM[`${on}_tac`] = boya(HELM[t.tac], t.r, (k) => { tas(k, [0, 0.35, 0.135], [0, 0.46, 0.15], 0.022); for (const s of [1, -1]) { tas(k, [s * 0.06, 0.345, 0.12], [s * 0.085, 0.42, 0.135], 0.015, yed ? YEDI[s > 0 ? 1 : 4] : null); if (yed) tas(k, [s * 0.11, 0.33, 0.08], [s * 0.145, 0.4, 0.09], 0.014, YEDI[s > 0 ? 6 : 3]); } if (on === 'sus') k.tube((q) => { const a = q * TAU; return [sin(a) * 0.17, 0.25 + 0.01 * abs(sin(a * 9)), -0.02 + cos(a) * 0.185]; }, () => 0.006, { c: '#e2e8f6', m: 0.6, cl: true, n: 40, k: 5 }); if (on === 'mor') for (const s of [1, -1]) horn(k, [[s * 0.1, 0.36, 0], [s * 0.2, 0.44, -0.03], [s * 0.19, 0.58, -0.06]], 0.024, '#2a1648', '#a486dc', { m: 1, n: 10 }); });
}
// İki sonun silahları: Adların Sabahı açık mavi ve gümüş, Sekizinci Işık altın ve kor
const SON2 = {
  adl: { r: { mat: ['#16233f', '#6f98d8'], met: ['#2f456e', '#b4d0f8'], isik: ['#1f5fc0', '#8fc4ff'] }, t: ['#7fc4ff', '#ffffff'], kilic: 'buz_kilici', yay: 'hukumdar_yayi', asa: 'mese_asa' },
  isi: { r: { mat: ['#4a2408', '#e0963a'], met: ['#7a4c0c', '#ffe09a'], isik: ['#e07a10', '#ffd870'] }, t: ['#ffb430', '#fff2c0'], kilic: 'kristal_kilic', yay: 'kristal_yay', asa: 'hukumdar_asasi' },
};
for (const on in SON2) {
  const t = SON2[on], tas = (k, a, b, w, i = 0) => shard(k, a, b, w, ...(on === 'adl' ? YEDI[i % 7] : t.t), { n: 6, m: 1.95 });
  WEAPONS[`${on}_kilic`] = boya(WEAPONS[t.kilic], t.r, (k) => { for (const s of [1, -1]) { tas(k, [s * 0.05, 0, 0.09], [s * 0.2, 0, 0.2], 0.03, s > 0 ? 0 : 4); tas(k, [s * 0.04, 0, 0.12], [s * 0.11, 0, 0.3], 0.022, s > 0 ? 1 : 5); } if (on === 'adl') YEDI.forEach((q, i) => k.stud([0, 0.022, 0.2 + i * 0.09], 0.015, q[1], 1.98)); else for (let i = 0; i < 8; i++) k.stud([0, 0.023, 0.18 + i * 0.08], 0.009 + (i === 7 ? 0.012 : 0), '#fffbe0', 2); tas(k, [0, 0, -0.12], [0, 0, -0.22], 0.026, 6); });
  WEAPONS[`${on}_yay`] = boya(WEAPONS[t.yay], t.r, (k) => { k.blob([0, -0.045, 0], [0.028, 0.034, 0.055], { c: t.t[1], m: 1.98, e: 1 }); for (const s of [1, -1]) for (let i = 0; i < 4; i++) tas(k, [0, -0.025, s * (0.14 + i * 0.12)], [0, -0.13 + i * 0.016, s * (0.22 + i * 0.13)], 0.026, i + (s > 0 ? 0 : 3)); }); BOWTIP[`${on}_yay`] = BOWTIP[t.yay];
  WEAPONS[`${on}_asa`] = boya(WEAPONS[t.asa], t.r, (k) => { polar(on === 'adl' ? 7 : 8, (x, y, a, i) => tas(k, [x * 0.05, y * 0.05, 0.62], [x * 0.2, y * 0.2, 0.82 + (i % 2) * 0.09], 0.032, i)); tas(k, [0, 0, 0.74], [0, 0, 1.08], 0.06, 2); nal(k, 0.54, 0.036, 0.012, t.r.met[1]); });
}
