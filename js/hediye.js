// Yolcu hediyesi: her gün ilk girişte bir hediye. Yedi günde bir döner, gün atlansa da sıra bozulmaz.
import * as A from './audio.js';
import * as UI from './ui.js';
import { gift as slotGift } from './quest.js';
import * as HI from './iksir.js';
import { mint } from './esya.js';
import { G, give, save } from './game.js';
import { kese } from './denge.js';

const day = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, gold = (k) => kese(G.S.lvl, 18 * k);
// simge, yazı, veriş
export const DAYS = [
  ['gold', () => `${gold(1)} altın`, (s) => { s.gold += gold(1); }], ['haste', () => '2 hız iksiri', (s) => { s.hizn = HI.count() + 2; }], ['dust', () => '2 toz', (s) => { s.dust += 2; }], ['rune', () => '3 efsun taşı', (s) => { s.rune += 3; }],
  ['gold', () => `${gold(2.2)} altın`, (s) => { s.gold += gold(2.2); }], ['dust', () => '4 toz', (s) => { s.dust += 4; }], ['chestbox', () => 'Nadir eşya', (s) => { give(mint(slotGift(3), s.lvl, 2), { odul: 1 }); }],
];
export const at = () => (G.S.hed?.n || 0) % 7, ready = () => G.S.tut && G.S.lvl > 1 && G.S.hed?.d !== day();
export function take() { const s = G.S; if (!ready()) return false; DAYS[at()][2](s); s.hed = { d: day(), n: (s.hed?.n || 0) + 1 }; A.play('quest'); G.fx.ring(G.P.x, G.P.z, 3, '#ffd76a', 0.8); UI.sync(); save(); return true; }
let wait = 3; export const reset = () => { wait = 3; };
// Dövüş ve konuşma yokken kendiliğinden açılır
export function update(dt) { if (wait <= 0 || G.tut || G.auto || G.run || G.ev || G.sahne || G.bk?.s || !ready() || (G.calm || 0) < 1.5) return; if ((wait -= dt) <= 0) UI.open('hediye'); }
