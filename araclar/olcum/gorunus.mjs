// Görünüş karşılaştırması: iki sürüm aynı sahnede aynı kareyi çizer, ekran görüntüleri nokta nokta karşılaştırılır.
// A=taban B=yeni CIKTI=/tmp/gorunus node araclar/olcum/gorunus.mjs
import { ac, gir, sabitle, kalabalik, DOVUS, YURU, kisa } from './ortak.mjs'; import { spawnSync } from 'node:child_process'; import { createRequire } from 'node:module';
const C = process.env.CIKTI || '/tmp/gorunus', SAH = ['koy', 'kalabalik', 'gece'];
if (process.argv[2]) {
  const { b, p } = await ac({ kayit: { say: 1, sessiz: 1 } }); await p.evaluate(() => { __O.bos = 1; }); await gir(p, 5000, true);
  await p.addStyleTag({ content: '*{visibility:hidden!important}#gl,#ov{visibility:visible!important}' }); // bildirimlerin geçişi gerçek saatle akar; yalnız dünya ve etiketler karşılaştırılır
  for (const s of SAH) {
    await sabitle(p); if (s === 'kalabalik') await kalabalik(p, 60); const yap = s === 'kalabalik' ? DOVUS : YURU;
    await p.evaluate((yap, gece) => { const f = new Function('i', yap); for (let i = 0; i < 206; i++) { __O.bos = i < 200 ? 1 : 0; if (gece && i === 0) EQ.G.gok.t = 0.85; __O.sanal += 1000 / 60; f(i); EQ.Game.step(1 / 60); EQ.Game.render(1 / 60); EQ.UI.frame(1 / 60); } document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.cancel(); } }); }, yap, s === 'gece');
    await p.screenshot({ path: `${process.argv[2]}-${s}.png` }); await p.evaluate(() => { __O.bos = 1; });
  }
  console.log('hatalar', [...new Set(p.hatalar)].slice(0, 3)); await b.close(); process.exit(0);
}
for (const [ad, k] of [['a', process.env.A || 'http://localhost:8019/'], ['b', process.env.B || 'http://localhost:8011/']]) if (!(ad === 'a' && process.env.HAZIR)) { const r = spawnSync('node', [process.argv[1], `${C}-${ad}`], { env: { ...process.env, KOK: k }, stdio: 'inherit', timeout: 250000 }); if (r.status) throw new Error(k); }
const sharp = createRequire(import.meta.url)('sharp');
for (const s of SAH) { const [a, b] = await Promise.all(['a', 'b'].map((x) => sharp(`${C}-${x}-${s}.png`).removeAlpha().raw().toBuffer())); let n = 0, en = 0, t = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); t += d; if (d > 8) n++; if (d > en) en = d; } console.log(`${s}: ortalama fark ${kisa(t / a.length, 4)} / 255, belirgin farklı nokta %${kisa(n / a.length * 100, 3)}, en çok ${en}`); }
