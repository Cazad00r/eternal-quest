// Oynanış eşdeğerliği: aynı tohumla iki sürümü kare kare oynatır; yaratıkların yeri, canı, durumu ve oyuncunun hâli karşılaştırılır.
// A=http://localhost:8019/ B=http://localhost:8011/ KARE=1500 SAHNE=kalabalik,kamp,koy node araclar/olcum/esdeger.mjs
import { ac, gir, sabitle, kalabalik, DOVUS } from './ortak.mjs'; import { spawnSync } from 'node:child_process'; import { readFileSync, writeFileSync } from 'node:fs';
const KARE = +(process.env.KARE || 1500), SAH = (process.env.SAHNE || 'kalabalik,kamp,koy').split(',');
if (process.argv[2]) { // tek sürümü oynat, izi dosyaya yaz
  const { b, p } = await ac({ kayit: { say: 1, sessiz: 1 } }), S = {}; await p.evaluate(() => { __O.bos = 1; }); await gir(p, 5000, true);
  for (const s of SAH) {
    await sabitle(p, s === 'kamp' ? { yer: [45, 45] } : {}); if (s === 'kalabalik') await kalabalik(p, 60);
    const yap = s === 'kalabalik' ? DOVUS : s === 'kamp' ? `EQ.G.P.hp=EQ.G.P.max;EQ.G.P.en=100;EQ.G.P.ult=100;if(i%60===0)for(const e of EQ.G.enemies)if(!e.c.still&&e.hp>1)e.hp=1;if(i%300===299){const e=EQ.G.mobs.find((q,k)=>k>i/9&&!q.minion&&q.st==='idle'&&!q.c.still);if(e){EQ.G.P.x=e.x+3;EQ.G.P.z=e.z}}if(i%25===0)EQ.Game.press(['atk','atk','dodge','heavy','spin','bash','atk','ult'][(i/25|0)%8]);` : `EQ.G.P.inv=9;{const a=i*0.004;EQ.G.P.x+=Math.cos(a)*0.12;EQ.G.P.z+=Math.sin(a)*0.12}if(i%200===50)EQ.Game.press('atk');`;
    S[s] = await p.evaluate((n, yap) => { const f = new Function('i', yap), I = [], q = (v) => (typeof v === 'number' ? v : v == null ? -1 : 0); for (let i = 0; i < n; i++) { __O.sanal += 1000 / 60; f(i); EQ.Game.step(1 / 60); EQ.Game.render(1 / 60); EQ.UI.frame(1 / 60); if (i % 30 === 29) { const P = EQ.G.P; I.push([P.x, P.z, P.dir, P.hp, P.en, P.ult, q(EQ.G.S.xp), q(EQ.G.S.gold), __O.tohum, EQ.G.hazards.length, EQ.G.S.kills, EQ.G.loot.length, EQ.G.S.inv.length, q(P.combo), ...EQ.G.enemies.flatMap((e) => [e.x, e.z, e.dir, e.hp, e.t, q(e.walk), 'idle chase back wind act rec stun dead'.split(' ').indexOf(e.st), e.lvl])]); } } return I; }, KARE, yap);
  }
  writeFileSync(process.argv[2], JSON.stringify({ S, h: [...new Set(p.hatalar)] })); await b.close(); process.exit(0);
}
const kos = (kok, d) => { const r = spawnSync('node', [process.argv[1], d], { env: { ...process.env, KOK: kok }, stdio: 'inherit', timeout: 280000 }); if (r.status) throw new Error(kok + ' koşusu bitmedi'); return JSON.parse(readFileSync(d)); };
const da = process.env.IZ || '/tmp/iz-a.json', A = process.env.HAZIR ? JSON.parse(readFileSync(da)) : kos(process.env.A || 'http://localhost:8019/', da), B = kos(process.env.B || 'http://localhost:8011/', da.replace(/\.json$/, '') + '-b.json'); let kotu = 0;
for (const s of SAH) { const a = A.S[s], c = B.S[s]; let ilk = -1, en = 0; a.forEach((v, i) => { const w = c[i]; let m = v.length === w.length ? 0 : 1e9; if (!m) for (let k = 0; k < v.length; k++) m = Math.max(m, Math.abs((v[k] ?? 0) - (w[k] ?? 0))); if (m > 0 && ilk < 0) { ilk = i; } en = Math.max(en, m); }); { const v = a.at(-1); console.log(`   ${s}: can ${Math.round(v[3])}, deneyim ${v[6]}, altın ${v[7]}, öldürme ${v[10]}, yerde ${v[11]}, çanta ${v[12]}`); } console.log(`${s}: ${a.length} kesit, ${a.at(-1).length} sayı, ` + (ilk < 0 ? 'birebir aynı' : `ilk fark ${(ilk + 1) * 30}. karede, en büyük ${en}`)); if (ilk >= 0) kotu = 1; }
console.log('hatalar', A.h.slice(0, 3), B.h.slice(0, 3)); process.exit(kotu);
