// Ateş başı: tutulan balıklar kamp ateşinde pişirilir. Her yemek bir süre güç verir; aynı anda tek yemek etkilidir.
import * as A from './audio.js';
import * as UI from './ui.js';
import * as BL from './balik.js';
import * as QS from './quest.js';
import { G, heal, restat, save } from './game.js';

// balık > yemek adı, süre (sn), yüzde ve düz etkiler, açıklama. ap/hv/dp yüzde; diğerleri doğrudan eklenir
export const MEAL = {
  sazan: ['Közde Sazan', 480, { hv: 8 }, 'Biraz tuz, biraz sabır.'], alabalik: ['Tereyağlı Alabalık', 480, { spd: 6 }, 'Dere kadar çevik hissettirir.'], levrek: ['Otlu Levrek', 540, { dp: 12 }, 'Karnı tok olanın dizi titremez.'],
  yayin: ['Bataklık Güveci', 540, { hv: 14 }, 'Kokusuna aldırma, tadına bak.'], yilan: ['Gece Tütsüsü', 540, { crit: 8 }, 'Ay ışığında ağır ağır tütsülenir.'], turna: ['Fırtına Şişi', 540, { ap: 9 }, 'Yağmurun öfkesi içinde kalmış.'],
  kristal: ['Kristal Yahnisi', 720, { ap: 11, crit: 6 }, 'Tencere karanlıkta hafifçe parlıyor.'], hayalet: ['Hayalet Sofrası', 1200, { ap: 13, hv: 13, dp: 13 }, 'Kırk yılda bir pişer.'],
};
const NM = { ap: ['Saldırı', '%'], hv: ['Can', '%'], dp: ['Savunma', '%'], crit: ['Kritik', '%'], spd: ['Hız', '%'] };
export const text = (id) => Object.entries(MEAL[id][2]).map(([k, v]) => `${NM[k][0]} +${NM[k][1]}${v}`).join(', ');
export const basket = (id) => G.S.fish?.k?.[id] || 0, on = () => (G.S.yem?.t > 0 ? G.S.yem : null);
export function eat(id) {
  const S = G.S; if (!MEAL[id] || !basket(id)) return false; S.fish.k[id]--; S.yem = { k: id, t: MEAL[id][1] }; S.stat.yemek = (S.stat.yemek || 0) + 1; restat(); heal(G.P.max * 0.4);
  A.play('potion'); G.fx.ring(G.P.x, G.P.z, 2.6, '#ffc06a', 0.7); G.fx.spark(G.P.x, 1.2, G.P.z, '#ffd08a', 18, 1.4, 0.16, 2, 0.9, 1); UI.toast(`${MEAL[id][0]}: ${text(id)}`); QS.did('yemek'); UI.sync(); save(); return true;
}
export function update(dt) { const y = G.S.yem; if (!y || G.P.state === 'dead') return; y.t -= dt; if (y.t <= 0) { G.S.yem = null; restat(); UI.toast('Yemeğin etkisi geçti'); UI.sync(); } }
export function spots(t) { if (!G.run && BL.has() && G.cook) for (const [x, z, s] of G.cook) t(x, z, 'Balık pişir', () => UI.open('ates'), 0.7 * s); }
