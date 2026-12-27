// Kare başına işlemci süresi, ayrılan bellek ve karta giden iş. Aynı tohum, aynı sahne, aynı kareler.
// SAHNE=koy,kalabalik,kamp  N=20 (listelenecek işlev)  TUR=3
import { ac, gir, sabitle, kalabalik, DOVUS, YURU, orta, kisa } from './ortak.mjs';
const SAH = (process.env.SAHNE || 'koy,kalabalik').split(','), N = +(process.env.N || 22), TUR = +(process.env.TUR || 3), KS = +(process.env.KARE || 240);
const { b, p } = await ac({ kayit: { say: 1 }, gpu: !!process.env.GPU, ayar: process.env.GPU ? { motor: 2 } : null, dsf: +(process.env.DSF || 1) }); console.log('açılış sn (ilk, ikinci)', p.acilis.map((x) => kisa(x / 1000, 1)).join(' ')); await gir(p, 6000); await p.evaluate(() => { __O.bos = 1; });
const c = await p.createCDPSession(); await c.send('HeapProfiler.enable'); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 250 });
const kos = (n, yap) => p.evaluate((n, yap) => { const f = new Function('i', yap), A = [], B = [], C = [], q = __O.now; let u = 0; for (const k in __N) __N[k] = 0; for (let j = 0; j < n; j++) { const i = (window.SAY = (window.SAY || 0) + 1); __O.sanal += 1000 / 60; f(i); const a = q(); EQ.Game.step(1 / 60); const b = q(); EQ.Game.render(1 / 60); const c = q(); EQ.UI.frame(1 / 60); const d = q(); A.push(b - a); B.push(c - b); C.push(d - c); u += EQ.G.info().triangles; } const s = {}; for (const k in __N) s[k] = __N[k] / n; return { A, B, C, s, u: u / n, d: EQ.G.enemies.filter((e) => e.st !== 'dead').length }; }, n, yap);
const ad = (f) => (f.functionName || '(adsiz)') + ' ' + f.url.split('/').pop().split('?')[0] + ':' + (f.lineNumber + 1);
for (const sah of SAH) {
  await sabitle(p, sah === 'kamp' ? { yer: [45, 45] } : {}); if (sah === 'kalabalik') await kalabalik(p, 60); const yap = sah === 'koy' ? YURU : DOVUS; await kos(180, yap);
  const T = []; for (let t = 0; t < TUR; t++) T.push(await kos(KS, yap)); const j = (k) => T.flatMap((t) => t[k]), s = T.at(-1);
  console.log(`== ${sah}: yaratık ${s.d}, üçgen ${Math.round(s.u)} | adım ${kisa(orta(j('A')))} (%95 ${kisa(orta(j('A'), 0.95))}) çizim ${kisa(orta(j('B')))} (%95 ${kisa(orta(j('B'), 0.95))}) arayüz ${kisa(orta(j('C')))} ms | ` + Object.entries(s.s).map(([k, v]) => k + ' ' + Math.round(v)).join(', '));
  if (!process.env.HIZLI) {
    await c.send('Profiler.start'); await kos(KS, yap); const { profile } = await c.send('Profiler.stop'); { const by = {}, M = new Map(profile.nodes.map((n) => [n.id, n])); profile.samples.forEach((s, i) => { const k = ad(M.get(s).callFrame); by[k] = (by[k] || 0) + profile.timeDeltas[i]; }); const L = Object.entries(by).filter(([k]) => !/^\((idle|program|root)/.test(k)).sort((a, b) => b[1] - a[1]), t = L.reduce((a, v) => a + v[1], 0); console.log('  işlemci, kare başına ms', kisa(t / 1000 / KS)); console.log(L.slice(0, N).map(([k, v]) => `   ${kisa(v / 1000 / KS, 3)} ${k}`).join('\n')); }
    await c.send('HeapProfiler.collectGarbage'); await c.send('HeapProfiler.startSampling', { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }); await kos(KS, yap); const { profile: h } = await c.send('HeapProfiler.stopSampling'); { const by = {}; let t = 0; (function gez(n) { const v = n.selfSize; if (v) { const k = ad(n.callFrame); by[k] = (by[k] || 0) + v; t += v; } n.children.forEach(gez); })(h.head); console.log('  bellek, kare başına KB', kisa(t / 1024 / KS, 1)); console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, N).map(([k, v]) => `   ${kisa(v / 1024 / KS, 1)} ${k}`).join('\n')); }
  }
  if (process.env.RESIM) await p.evaluate(() => { __O.bos = 0; CIZ(); }),  await p.screenshot({ path: `${process.env.RESIM}-${sah}.png` });
}
console.log('hatalar', [...new Set(p.hatalar)].slice(0, 5)); await b.close(); process.exit(0);
