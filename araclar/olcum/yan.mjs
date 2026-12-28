// Yan yana görünüş: iki sürüm aynı tohumla aynı kareyi telefon çözünürlüğünde çizer. Fark sayıları ve yan yana görüntü yazılır (üst taban, alt yeni).
// A=http://localhost:8019/ B=http://localhost:8011/ GFX=2 CIKTI=/tmp/yan [HAZIR=1: tabanı yeniden çekme] node araclar/olcum/yan.mjs
import { ac, gir, sabitle, kalabalik, hazirla, kisa } from './ortak.mjs'; import { spawnSync } from 'node:child_process'; import { createRequire } from 'node:module';
const n = +(process.env.GFX || 2), C = (process.env.CIKTI || '/tmp/yan') + n, gfx = Object.fromEntries('coz golge isik kap ot efekt detay uzak doku canli'.split(' ').map((k) => [k, n])), W = 844, H = 390, D = 2;
const SAH = [['koy', 2, 14, 0.35, 2], ['cayir', 12, 60, 0.4, 2], ['gol', -128, 30, 0.62, 3], ['gece', 2, 14, 0.9, 2], ['kar', 2, 14, 0.4, 1], ['surus', 12, 60, 0.4, 4]].filter((s) => !process.env.SAHNE || process.env.SAHNE.split(',').includes(s[0]));
if (process.argv[2]) {
  let mev = 0, b, p; for (const [ad, x, z, t, m] of SAH) {
    if (m !== mev) { await b?.close(); ({ b, p } = await ac({ en: W, boy: H, dsf: D, gpu: !!process.env.GPU, kayit: { say: 1, sessiz: 1 }, ayar: { motor: process.env.GPU ? 2 : 0, mevsim: m, gfxOto: false, oto: false, gfx } })); mev = m; await p.evaluate(() => { __O.bos = 1; }); await gir(p, 5000, true); await p.addStyleTag({ content: '*{visibility:hidden!important}#gl,#ov{visibility:visible!important}' }); }
    const kur = async () => { await sabitle(p, { yer: [x, z] }); if (ad === 'surus') await kalabalik(p, 24, [x, z]); await p.evaluate((t) => { EQ.G.gok.t = t; }, t); }; await kur(); await hazirla(p); await kur();
    await p.evaluate((t) => { for (let i = 0; i < 126; i++) { __O.bos = i < 120 ? 1 : 0; EQ.G.gok.t = t; EQ.G.P.inv = 99; __O.sanal += 1000 / 60; EQ.Game.step(1 / 60); EQ.Game.render(1 / 60); } }, t); await p.screenshot({ path: `${process.argv[2]}-${ad}.png` }); await p.evaluate(() => { __O.bos = 1; });
  }
  console.log('hatalar', [...new Set(p.hatalar)].slice(0, 3)); await b.close(); process.exit(0);
}
for (const [ad, k] of [['a', process.env.A || 'http://localhost:8019/'], ['b', process.env.B || 'http://localhost:8011/']]) if (!(ad === 'a' && process.env.HAZIR)) { const r = spawnSync('node', [process.argv[1], `${C}-${ad}`], { env: { ...process.env, KOK: k }, stdio: 'inherit', timeout: 290000 }); if (r.status) throw new Error(k); }
const sharp = createRequire(import.meta.url)('sharp');
for (const [s] of SAH) { const L = ['a', 'b'].map((x) => `${C}-${x}-${s}.png`), [a, b] = await Promise.all(L.map((f) => sharp(f).removeAlpha().raw().toBuffer())), [ka, kb] = await Promise.all(L.map((f) => sharp(f).removeAlpha().resize(W / 2, H / 2, { kernel: 'cubic' }).raw().toBuffer())); let t = 0, t2 = 0, q = 0; for (let i = 0; i < a.length; i++) t += Math.abs(a[i] - b[i]); for (let i = 0; i < ka.length; i++) { const d = Math.abs(ka[i] - kb[i]); t2 += d; if (d > 24) q++; }
  console.log(`${s.padEnd(6)} ortalama fark ${kisa(t / a.length)} / 255, küçültülmüşte ${kisa(t2 / ka.length)}, belirgin %${kisa(q / ka.length * 100)}`); await sharp({ create: { width: W * D, height: H * D * 2, channels: 3, background: '#000' } }).composite([{ input: L[0], top: 0, left: 0 }, { input: L[1], top: H * D, left: 0 }]).jpeg({ quality: 88 }).toFile(`${C}-yan-${s}.jpg`); }
