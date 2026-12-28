// Kayıp günlük: Altıncı Bekçi Quill'in dünyaya dağılmış on iki sayfası. Bulunan sayfa Görevler, Günlük sekmesinden okunur.
import { V } from './yer.js';
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import { merge } from './geo.js';
import { propMat } from './models.js';
import { H, glowSprite } from './world.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import { gift, did } from './quest.js';
import { G, gainXp, give, save } from './game.js';
import { mint } from './esya.js';

const { sin, cos, hypot, random } = Math;
// [x, z, başlık, bulunduğu yerin ipucu, metin]
export const PAGES = [
  [32.2, -23.9, 'Yemin günü', 'Köyün kuzeydoğusunda, ağaçların arasında', 'Bugün yedimiz de yemin ettik. Her birimize bir kristal, her birimize aynı arma. En gencimiz törende güldü, yaşlı Bekçi kızmadı. "Gülen biri lazım," dedi, "yol uzun."'],
  [-33, 48, 'Buğday tarlası', 'Güneş Çayırı\'nın batısında, açık otlakta', 'Yedinci ile çayırdan geçtik. Çocuklar peşimize takıldı, elindeki tahta kılıcı birine hediye etti. Asterra\'yı neden koruduğumuzu bana kimse o çocuk kadar iyi anlatmadı.'],
  [-52, -96, 'Taş çemberde gece', 'Kurt Tepeleri\'nin kuzey yamacında', 'Kurtlar bu gece bize yaklaşmadı, yalnız baktılar. Kristallerin sesi hayvanlara da ulaşıyor. Ulumaları eskiden şarkıya benzerdi. Şimdi biri onlara acı çektiriyor gibi.'],
  [-149.2, 85.3, 'Göldeki yansıma', 'Gümüş Göl\'ün güneybatı kıyısında', 'Suya baktım, arkamda kara zırhlı biri duruyordu. Döndüm, kimse yoktu. Yaşlı Bekçi bunu duyunca ilk kez korktuğunu gördüm. Bir isim söyledi: Nharos.'],
  [128, -40, 'Satılan sır', 'Goblin Toprakları\'nın doğu ucunda', 'Goblinler kendi başlarına bu kadar iyi silahlanamaz. Biri onlara mühürlerin yerini satmış. İçimizden biri mi? Bunu yazarken bile elim titriyor.'],
  [140, 70, 'İlk mezar', 'Unutulmuş Mezarlık\'ın ötesinde', 'Birinci Bekçi\'yi bugün gömdük. Kılıcı kınındaydı. Kendini savunmamış, demek ki geleni tanıyordu. Yedinci bütün gece mezarın başında oturdu, tek kelime etmedi.'],
  [34, 152, 'Ağların altındaki harita', 'Örümcek Vadisi\'nin doğusunda', 'Haritayı vadide sakladım. Ağların altına hiçbir insan isteyerek elini sokmaz. Nharos\'un askerleri maskelerinin altında insan değil zaten, umarım bu onları da durdurur.'],
  [-24, -150, 'Titanın nefesi', 'Titan Kayalıkları\'nın batısında', 'Golemler bizim için yapılmıştı. Artık bizi tanımıyorlar. Yaşlı Bekçi, kristal kirlenirse ona bağlı olan her şey kirlenir dedi. Biz de kristallere bağlıyız.'],
  [-60, 150, 'Mantar çayı', 'Mantar Korusu\'nun doğusunda', 'Üç gündür yaralı yatıyorum. Yedinci bana korudan mantar topladı, çay yaptı, tadı korkunçtu. "Sonunda ne olursa olsun," dedi, "kristalleri ona bırakmayacağım." Ne demek istediğini sormadım.'],
  [-183.8, 166.1, 'Sisin içinden', 'Sisli Bataklık\'ın batı kıyısında', 'Dört kişi kaldık. Fenwick adında bir keşiş bizi sisin içinden geçirdi. Nöbetçiler suya kendi istekleriyle indi. Mavi kristali son nefeslerine kadar bekleyecekler. Belki ondan da sonra.'],
  [-70, -184, 'Ayak izleri', 'Ayaz Zirvesi\'nin doğu sırtında', 'Yedinci dün gece kamptan ayrıldı. Karda tek bir iz var, ordunun önünde. Teslim olmaya gitmediğini biliyorum. Çekicini de götürmüş.'],
  [170, 123, 'Son sayfa', 'Kül Vadisi\'nin kuzeydoğusunda', 'Gökyüzü yeşil, mavi, beyaz ve kırmızı parladı. Kristaller kırıldı. O yaptı, biliyorum. Kimse anlamayacak, adını her taştan kazıyacaklar. Bunu bulan sensen, arkadaşım: ben seni hiç unutmadım. Quill.'],
];
const S = () => G.S, got = (i) => S().syf?.includes(i); let geo, scene, L = [];
export const count = () => S().syf?.length || 0;
export function init(sc) {
  G.sayfaAt = () => { if (V) return null; let b = null, bd = 1e9; PAGES.forEach(([x, z], i) => { const d = hypot(x - G.P.x, z - G.P.z); if (!got(i) && d < bd) { bd = d; b = [x, z]; } }); return b; };
  scene = sc; geo = merge([['cyl', [0.2, 0.26, 0.62, 8], '#7d838c', [0, 0.3, 0]], ['box', [0.62, 0.06, 0.46], '#5f3f26', [0, 0.68, 0], [0.42, 0, 0]], ['box', [0.5, 0.03, 0.36], '#efe2bd', [0, 0.73, 0.01], [0.42, 0, 0], [1, 1, 1], 0], ...[0, 1, 2, 3].map((i) => ['box', [0.36 - (i % 2) * 0.08, 0.012, 0.018], '#6a5236', [0, 0.785 - i * 0.03, -0.09 + i * 0.066], [0.42, 0, 0]])]);
  L = V ? [] : PAGES.map(([x, z], i) => { const g = new T.Group(), m = new T.Mesh(geo, propMat), s = glowSprite('#ffe6a0', 1.7); m.castShadow = true; s.position.y = 0.95; g.add(m, s); g.position.set(x, H(x, z), z); g.rotation.y = sin(i * 9.1) * 0.6; g.visible = false; scene.add(g); return { g, s, x, z }; });
}
export function spots(t) { if (!G.run) L.forEach((o, i) => got(i) || t(o.x, o.z, 'Sayfayı oku', () => take(i))); }
function take(i) {
  const s = S(), n = (s.syf ??= []).push(i), [x, z, name, , text] = PAGES[i]; s.stat.syf = n; A.play('page'); G.fx.spark(x, 1, z, '#ffe6a0', 22, 1.6, 0.14, 3, 0.8, 1); G.fx.ring(x, z, 2, '#ffe6a0', 0.6);
  UI.dialog([['Kayıp günlük', `${name}. ${text}`], ...(n === PAGES.length ? [['Sen', 'Quill... Bu adı hatırlıyorum. Çayın gerçekten korkunçtu.']] : [])], () => {
    gainXp(Math.round(D.mobXp('boar', s.lvl) * 6)); UI.banner(name, `Kayıp günlük ${n}/${PAGES.length}`); if (n === 6 || n === PAGES.length) give(mint(gift(n === 6 ? 2 : 4), s.lvl, n === 6 ? 1 : 2), { odul: 1 }); did('syf'); UI.sync(); save();
  });
}
export function update() { for (let i = 0; i < L.length; i++) { const o = L[i], v = !got(i) && !G.run && Math.abs(o.x - G.cx) < 34 && Math.abs(o.z - G.cz) < 34; o.g.visible = v; if (v) { o.s.material.opacity = 0.45 + 0.2 * sin(G.time * 2.4 + i); if (random() < 0.03) G.fx.spark(o.x + (random() - 0.5) * 0.7, 0.9, o.z, '#ffe6a0', 1, 0.2, 0.1, 0.7, 1, -0.3); } } }
export const near = () => L.filter((o, i) => !got(i) && hypot(o.x - G.P.x, o.z - G.P.z) < 22);
