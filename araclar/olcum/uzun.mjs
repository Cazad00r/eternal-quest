// Uzun oturum: dünya turu, dövüş, ölüm ve pencereler defalarca yinelenir. Her turda çöp toplanıp bellek, ağ, doku ve belge düğümü sayılır; sayılar durulmalıdır.
import { ac, gir, sabitle, kisa } from './ortak.mjs';
const { b, p } = await ac({ kayit: { say: 1, sessiz: 1, yer: process.env.KITA ? 1 : 0 } }); await p.evaluate(() => { __O.bos = 1; }); await gir(p, 5000, true); await sabitle(p); const c = await p.createCDPSession(); const TUR = +(process.env.TUR || 9), L = [];
for (let t = 0; t < TUR; t++) {
  const o = await p.evaluate(async (t) => {
    const D = await import('./js/data.js'), { G, Game, UI } = EQ, P = G.P, dur = () => new Promise((r) => setTimeout(r, 30)), kos = (n, f) => { for (let i = 0; i < n; i++) { __O.sanal += 1000 / 60; f?.(i); Game.step(1 / 60); Game.render(1 / 60); UI.frame(1 / 60); } };
    const K = Object.keys(D.ENEMIES).filter((k) => !D.ENEMIES[k].peace && k !== 'dummy');
    for (const z of D.ZONES) { P.x = z.x; P.z = z.z; P.hp = P.max; P.inv = 99; kos(30); for (let i = 0; i < 5; i++) try { G.spawn(K[(t * 7 + i * 3 + D.ZONES.indexOf(z) * 5) % K.length], 40, P.x + 3 + i, P.z + 2); } catch {} kos(70, (i) => { P.ult = P.en = 100; P.inv = 9; if (i % 12 === 0) { Game.press(['atk', 'heavy', 'spin', 'bash', 'ult', 'dodge'][(i / 12 | 0) % 6]); for (const e of G.enemies) if (!e.c.still && i > 40) e.hp = 1; } }); await dur(); }
    P.inv = 0; for (const x of ['bag', 'char', 'quest', 'map', 'set']) { UI.open(x); await dur(); UI.close(); } Game.clearField(); G.S.inv.length = Math.min(G.S.inv.length, 30); kos(20); P.hp = 0; P.x = 2; P.z = 14; kos(60); const r = G.gl()[0].info; return { ag: r.memory.geometries, doku: r.memory.textures, prog: r.programs.length, sahne: G.gl()[1].children.length, yaratik: G.mobs.length };
  }, t);
  await c.send('HeapProfiler.collectGarbage'); const m = await p.metrics(); Object.assign(o, { MB: kisa(m.JSHeapUsedSize / 1048576, 1), dugum: m.Nodes, dinleyici: m.JSEventListeners }); L.push(o); console.log(t + 1, JSON.stringify(o));
}
const s = L.at(-1), a = L[TUR >> 1]; console.log('ikinci yarıda artış:', Object.keys(s).map((k) => `${k} ${kisa(s[k] - a[k], 1)}`).join(', ')); console.log('hatalar', [...new Set(p.hatalar)].slice(0, 5)); await b.close(); process.exit(0);
