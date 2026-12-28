// Oyunda ilk kez yapılan her işin en uzun karesi. Makine paylaşıldığı için sayfa TUR kez açılır, her iş için en kısa ölçüm alınır. ESIK ms üstü basılır
import { ac, gir, sabitle, kisa } from './ortak.mjs';
const TUR = +(process.env.TUR || 3), ESIK = +(process.env.ESIK || 12), M = {}, D = {};
for (let t = 0; t < TUR; t++) {
  const { b, p } = await ac({ kayit: { say: 1, sessiz: 1 } }); await p.evaluate(() => { __O.bos = 1; }); await gir(p, 5000, true); await sabitle(p);
  const r = await p.evaluate(async () => {
    const { G, Game, UI } = EQ, P = G.P, q = __O.now, D = await import('./js/data.js'), o = [], dur = (ms) => new Promise((r) => setTimeout(r, ms));
    const kos = (ad, n, f) => { let en = 0, k = 0; const d0 = __N.derle; for (let i = 0; i < n; i++) { __O.sanal += 1000 / 60; P.inv = 9; P.hp = P.max; P.en = P.ult = 100; for (const x in P.cd) if (i === 0) P.cd[x] = 0; const a = q(); f?.(i); Game.step(1 / 60); Game.render(1 / 60); UI.frame(1 / 60); const t = q() - a; if (t > en) { en = t; k = i; } } o.push([ad, en, k, __N.derle - d0]); };
    const is = (ad, f) => { const a = q(); f(); o.push([ad, q() - a, 0, 0]); };
    kos('ısınma', 90); await dur(1500); for (const a of ['atk', 'heavy', 'spin', 'bash', 'ult', 'dodge', 'potion', 'haste']) { kos('hamle ' + a, 45, (i) => i === 0 && Game.press(a)); await dur(20); }
    const K = Object.keys(D.ITEMS), S = G.S; let u = 50; for (const y of ['kristal', 'kor', 'keh', 'mor']) for (const k of K.filter((k) => k.startsWith(y + '_') && D.ITEMS[k].slot).slice(0, 5)) { S.inv.push({ u, id: k, up: 0 }); const n = u++; S.lvl = 70; kos('kuşan ' + k, 4, (i) => { if (!i) try { Game.equip(n); } catch {} }); await dur(20); }
    for (const z of D.ZONES) { kos('bölge ' + z.id, 40, (i) => { if (!i) { P.x = z.x; P.z = z.z; } }); await dur(20); } P.x = 2; P.z = 14; kos('köye dönüş', 30);
    for (const k of ['wolf', 'boar', 'spider', 'golem', 'boss', 'imp', 'witch']) { kos('yaratık ' + k, 6, (i) => { if (!i) G.spawn(k, 40, P.x + 3, P.z); }); await dur(20); } Game.clearField();
    for (const x of ['bag', 'char', 'quest', 'map', 'set']) { is('pencere ' + x, () => UI.open(x)); await dur(500); is('pencere yeniden ' + x, () => { UI.close(); UI.open(x); }); UI.close(); await dur(100); } is('kayıt', () => Game.save()); return o;
  }); for (const [ad, ms, k, d] of r) { if (!(ad in M) || ms < M[ad][0]) M[ad] = [ms, k]; D[ad] = Math.max(D[ad] || 0, d); } if (p.hatalar.length) console.log([...new Set(p.hatalar)].slice(0, 2)); await b.close();
}
const L = Object.entries(M).sort((a, b) => b[1][0] - a[1][0]); console.log(L.filter(([k, v]) => v[0] > ESIK || D[k]).map(([k, v]) => `${kisa(v[0], 0).toString().padStart(5)} ms  ${k} (kare ${v[1]}${D[k] ? ', derlenen ' + D[k] : ''})`).join('\n')); process.exit(0);
