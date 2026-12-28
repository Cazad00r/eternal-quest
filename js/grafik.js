// Grafik ayarları: her ayrıntı 0-3 arası ayrı ayarlanır. 2 oyunun kendi görünümüdür, 3 güçlü telefonlar içindir.
import { settings } from './game.js';
import { otoAt, C, GUC } from './cihaz.js';

const SOLID = ['Düşük', 'Orta', 'Yüksek', 'En yüksek'], OFF = ['Kapalı', 'Az', 'Yüksek', 'En yüksek'];
// ad, açıklama, düzey adları, telefona bindirdiği yük (düzey başına)
export const LIST = {
  coz: ['Çözünürlük', 'Görüntünün keskinliği. Akıcılığı en çok bu etkiler.', SOLID, [0, 9, 20, 40]],
  golge: ['Gölgeler', 'Karakterlerin, ağaçların ve evlerin gölgesi.', OFF, [0, 8, 13, 20]],
  isik: ['Işık ve yansıma', 'Işık parlaması, köşelerde yumuşak gölge, suda yansıma. En yüksekte güneş huzmeleri de gelir.', OFF, [0, 5, 10, 18]],
  kap: ['Yüzey kabartması', 'Taş, ahşap, kar ve toprağın pürüzleri ışığı gerçekten yakalar. En yüksekte taş döşeme derinlik kazanır.', OFF, [0, 4, 6, 9]],
  ot: ['Çimen ve çiçek', 'Yerdeki bitki örtüsünün sıklığı.', OFF, [0, 5, 10, 16]],
  efekt: ['Savaş efektleri', 'Kıvılcım, toz ve büyü parçacıkları.', SOLID, [1, 3, 5, 8]],
  detay: ['Yaratık ayrıntısı', 'Uzaktaki yaratıkların ne kadar ayrıntılı çizileceği.', SOLID, [1, 3, 4, 8]],
  uzak: ['Görüş uzaklığı', 'Serbest kamerada ufkun ne kadar uzağa gideceği.', SOLID, [1, 2, 4, 9]],
  doku: ['Doku netliği', 'Yerin ve duvarların yatık açıdan keskinliği.', SOLID, [0, 1, 2, 5]],
  canli: ['Doğa hayatı', 'Kuşlar, tavşanlar, uçuşan yapraklar ve ateş böcekleri.', OFF, [0, 1, 2, 3]],
};
export const PRESET = ['Düşük', 'Orta', 'Yüksek', 'En yüksek'], KEYS = Object.keys(LIST);
export const DPR = [1, 1.5, 2, 3], SHADOW = [0, 512, 1024, 2048], GRASS = [0, 0.45, 1, 1.5], FX = [0.34, 0.67, 1, 1.35], LOD = [0.35, 0.7, 1, 2.2], FAR = [0.72, 0.86, 1, 1.3], LIFE = [0, 0.5, 1, 1.6];
export const base = () => Object.fromEntries(KEYS.map((k) => [k, 2]));
// Otomatik açıkken düzeyi telefonun gücü belirler (cihaz.js)
export const at = (k) => (settings.gfxOto ? otoAt(k) : settings.gfx?.[k] ?? 2), v = (T, k) => T[at(k)];
export const preset = () => { const a = at('coz'); return KEYS.every((k) => at(k) === a) ? a : -1; };
export const load = () => KEYS.reduce((a, k) => a + LIST[k][3][at(k)], 0) / KEYS.reduce((a, k) => a + LIST[k][3][3], 0);
export const simdiki = () => Object.fromEntries(KEYS.map((k) => [k, at(k)])), tanim = () => `${C.ad}${C.cekirdek ? `, ${C.cekirdek} çekirdek` : ''}: ${GUC[C.guc]} telefon`;
export function set(k, n) { settings.gfx = simdiki(); settings.gfxOto = k === 'hep' && n < 0; if (settings.gfxOto) return; if (k === 'hep') for (const q of KEYS) settings.gfx[q] = n; else settings.gfx[k] = n; }
// Eski "Düşük efekt" ayarı yeni düzene taşınır, bozuk değerler temizlenir
export function fix() {
  const secti = settings.low || (settings.gfx && KEYS.some((k) => (settings.gfx[k] ?? 2) !== 2)); settings.gfxOto = typeof settings.gfxOto === 'boolean' ? settings.gfxOto : !secti; // ayarına hiç dokunmamış oyuncu Otomatik'ten başlar, seçim yapmış olanınki korunur
  if (settings.low) settings.gfx = { ...base(), coz: 0, golge: 0, ot: 0, efekt: 0 }; delete settings.low; const g = settings.gfx || {}; settings.gfx = Object.fromEntries(KEYS.map((k) => [k, [0, 1, 2, 3].includes(g[k]) ? g[k] : k === 'isik' || k === 'kap' ? Math.min(2, g.coz ?? 2) : 2]));
}
// Yatık bakışta doku süzgeci: doku yeniden yüklenmeden ekran kartındaki ayarı değişir
export function sharp(ren, scene) {
  const gl = ren.getContext(), ext = gl.getExtension('EXT_texture_filter_anisotropic'), seen = new Set(), top = ren.capabilities.getMaxAnisotropy(), n = at('doku'); if (!ext) return;
  const one = (t) => { if (!t?.isTexture || seen.has(t) || !t.generateMipmaps) return; seen.add(t); const u = (t.userData.an ??= t.anisotropy), a = Math.min(top, n === 2 ? u : n < 2 ? Math.min(u, n + 1) : t.userData.en ? t.userData.en : u > 1 ? 8 : 2), h = ren.properties.get(t).__webglTexture; if (t.anisotropy === a) return; t.anisotropy = a; if (!h) return; const k = t.isDataArrayTexture ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D; ren.state.bindTexture(k, h); gl.texParameterf(k, ext.TEXTURE_MAX_ANISOTROPY_EXT, a); };
  scene.traverse((o) => { for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k]?.isTexture) one(m[k]); for (const k in m.uniforms || {}) one(m.uniforms[k].value); } }); return one;
}
