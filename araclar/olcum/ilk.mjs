// İlk karşılaşma takılmaları: oyunda ilk kez yapılan her işte hangi gölgelendirici derleniyor, kare ne kadar sürüyor?
import { ac, gir, sabitle, kisa } from './ortak.mjs';
const { b, p } = await ac({ kayit: { say: 1, sessiz: 1 } }); await p.evaluate(() => { __O.bos = 1; }); await gir(p, 6000, true); await sabitle(p);
console.log(await p.evaluate(async () => {
  const { G, Game, UI } = EQ, P = G.P, q = __O.now, R = G.gl()[0], M = await import('./js/data.js'), out = []; let once = new Set(R.info.programs.map((x) => x.id)), tex = R.info.memory.textures;
  const kos = (ad, n, f) => { let en = 0, k = -1; const d0 = __N.derle, b0 = __N.bayt; for (let i = 0; i < n; i++) { __O.sanal += 1000 / 60; P.inv = 9; P.hp = P.max; P.en = 100; const a = q(); f?.(i); Game.step(1 / 60); Game.render(1 / 60); UI.frame(1 / 60); const t = q() - a; if (t > en) { en = t; k = i; } }
    const y = R.info.programs.filter((x) => !once.has(x.id)); y.forEach((x) => once.add(x.id)); const te = R.info.memory.textures; if (y.length || __N.derle > d0 || en > 25) out.push(`${ad.padEnd(26)} en uzun ${en.toFixed(0).padStart(4)} ms (${k}), derlenen ${__N.derle - d0}, doku +${te - tex}, yük ${((__N.bayt - b0) / 1048576).toFixed(1)} MB  ${y.map((x) => x.name + ':' + x.cacheKey.slice(0, 40).replace(/\s+/g, ' ')).join(' | ')}`); tex = te; };
  kos('köyde ilk 60 kare', 60); for (const a of ['atk', 'heavy', 'spin', 'bash', 'ult', 'dodge', 'potion', 'haste']) kos('hamle ' + a, 50, (i) => i === 0 && (P.ult = 100, Game.press(a)));
  for (const k in M.ENEMIES) kos('yaratık ' + k, 3, (i) => { if (!i) try { G.spawn(k, 40, P.x + 3, P.z + 2); } catch (e) { out.push(k + ' ' + e.message); } }); Game.clearField();
  for (const z of M.ZONES) kos('bölge ' + z.id, 40, (i) => { if (!i) { P.x = z.x; P.z = z.z; } if (i === 5) Game.press('atk'); }); P.x = 2; P.z = 14; kos('köye dönüş', 30);
  const tr = G.gok; for (const t of [0.6, 0.72, 0.85]) kos('saat ' + t, 30, (i) => { if (!i) tr.t = t; }); for (const k of ['rain', 'kar']) kos('hava ' + k, 30, () => { tr[k] = 1; });
  for (const x of ['bag', 'char', 'quest', 'map', 'set']) { for (const kez of [1, 2]) { const a = q(); UI.open(x); const t = q() - a; UI.close(); out.push(`pencere ${x} ${kez}. açılış ${t.toFixed(0)} ms`); await new Promise((r) => setTimeout(r, 300)); } } return out.join('\n');
})); console.log('hatalar', [...new Set(p.hatalar)].slice(0, 5)); await b.close(); process.exit(0);
