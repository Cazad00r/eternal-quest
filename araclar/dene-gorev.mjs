// Bütün görevleri denetler: verisi tutarlı mı, hedefi dünyada var mı, ok doğru yeri gösteriyor mu, bitince ödül bir kez geliyor ve sıradaki açılıyor mu.
// Oyun açık olmalı (python3 -m http.server 8000), sonra: node araclar/dene-gorev.mjs [veri | ana | yan | hepsi] [yuru]
// yuru: hedefe ışınlanmak yerine otomatik yürüyüşle gidilir, yolun gerçekten açık olduğu görülür (uzun sürer). HEPSI=1 geçen denetimleri de yazar
import { ac, kayit, gir, gemi, say, bitir } from './dene-ortak.mjs';
const hangi = process.argv[2] || 'hepsi', yuru = process.argv.includes('yuru'), var_ = (k) => [k, 'hepsi'].includes(hangi), bas = +(process.env.BAS || 0), [b, p] = await ac();

/** Görevi oynatan yardımcılar sayfanın içine kurulur */
async function kur() {
  await p.evaluate((yuru) => {
    const T = DENE, { M, $ } = T, G = EQ.G, g = EQ.Game, Q = M.quest, D = M.data, I = M.input.I, d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), npc = (k) => G.npcs.find((n) => n.k === k);
    T.bul = (q) => Q.active().find((a) => a.q === q); T.bas = () => { const n = G.near; if (!n) return null; n.fn(); T.oku(); return n.label; };
    T.gece = (on) => { M.gun.now.t = G.S.tod = on ? 0.85 : 0.3; T.sim(1); };
    // Hedefe gider: ışınlanır ya da okun gösterdiği yere otomatik yürür
    T.var = (x, z) => { if (!yuru) return T.git(x, z); G.S.hiz = 999; let t = 0; for (let n = 0; n < 30 && d2([G.P.x, G.P.z], [x, z]) > 4; n++) { if (!G.auto) g.autoGo([x, z]); T.sim(8, () => { G.P.inv = 9; T.can(); t += 0.05; return !G.auto; }); } if (d2([G.P.x, G.P.z], [x, z]) > 4) { T.takildi = `${G.P.x.toFixed(0)},${G.P.z.toFixed(0)} noktasında kaldı, hedef ${x.toFixed(0)},${z.toFixed(0)}`; T.git(x, z); } };
    // Ok doğru yeri gösteriyor mu
    T.ok = (a) => { const q = a.q, t = Q.targetOf(a); if (!t || !Number.isFinite(t[0] + t[1])) return 'ok boş'; if (q.gece && !M.asci.night()) return null; if (a.s.ok) { const n = npc(q.npc); return n && d2(t, n.home || [n.x, n.z]) > 14 && d2(t, [n.x, n.z]) > 3 ? 'ok sahibini göstermiyor' : null; } const L = Q.noktalar(q); if (L.length && !q.ses && !L.some((o) => d2(o, t) < 1)) return `ok noktayı göstermiyor ${t}`; if (q.kill && q.t === 'kill') { const m = G.mobs.some((e) => e.st !== 'dead' && !e.minion && D.sayilir(q.kill, e.k) && Math.min(d2([e.x, e.z], t), d2([e.hx, e.hz], t)) < 3); if (!m && G.mobs.some((e) => e.st !== 'dead' && !e.minion && D.sayilir(q.kill, e.k))) return 'ok yaratığı göstermiyor'; } if (q.t === 'talk') { const n = npc(q.npc); if (!n) return 'köylü yok: ' + q.npc; if (d2(t, n.home || [n.x, n.z]) > 14 && d2(t, [n.x, n.z]) > 3) return 'ok köylüyü göstermiyor'; } if (G.blocked(t[0], t[1], 0) && !npc(q.npc) && !q.kill) return null; return null; };
    const bekle = (a) => !T.bul(a.q) || a.s.ok || (a.main && Q.mainQ() !== a.q);
    const nokta = (a) => { const q = a.q; if (q.gece) T.gece(1); for (let i = 0; i < 60 && !bekle(a); i++) { if (q.ayna && !(G.eski > 0)) { const [x, z] = M.sefer.enYakinAyna(); T.var(x, z + 1.2); T.sim(0.2); if (!/Ayna/.test(T.bas() || '')) return 'aynaya dokunulmadı'; T.sim(0.3); } const L = Q.noktalar(q); if (!L.length) return 'nokta yok'; const o = q.t === 'order' ? q.pts[q.sira[a.s.n]] : L[0], [x, z] = L.reduce((k, c) => (d2(c, o) < d2(k, o) ? c : k)), h = T.ok(a); if (h) return h; T.can(); T.var(x, z + 0.9); T.temiz(20); if (q.ayna) G.eski = 30; T.git(x, z + 0.9); const n0 = a.s.n; const l = T.bas(); if (!l) return `düğme yok ${x.toFixed(1)},${z.toFixed(1)}`; T.sim(0.8); T.temiz(20); T.sim(0.4); if (!bekle(a) && a.s.n <= n0) return `sayaç artmadı (${l}) ${a.s.n}/${q.n}`; } };
    const olay = (a, tur, kare, s = 90) => { const q = a.q; T.can(); T.var(q.at[0], q.at[1] + 0.6); T.temiz(16); T.sim(0.5); const l = T.bas(); if (G.ev?.t !== tur) return `${tur} başlamadı: ${l}`; T.sim(s, () => { T.can(); G.P.inv = 1; kare(); return bekle(a); }); if (G.ev) return 'olay bitmedi: ' + JSON.stringify([G.ev.t, G.ev.w, G.ev.hp, G.ev.p]); };
    const oldur = () => { const e = G.ev?.L?.find((m) => m.st !== 'dead' && m.rig); if (e && G.time % 1 < 0.06) G.kill(e); };
    T.tur = {
      talk(a) { const h = T.ok(a); if (h) return h; const n = npc(a.q.npc), t = Q.targetOf(a); T.var(...t); T.git(n.x + 1, n.z + 1); T.sim(0.3); Q.talk(n); T.oku(); },
      kill(a) { const q = a.q; if (q.gece) T.gece(1); for (let i = 0; i < 90 && !bekle(a); i++) { if (q.id === 'hava' && !G.mobs.some((m) => m.hava && m.st !== 'dead')) { T.git(-70, 100); T.sim(60, () => { T.can(); G.P.inv = 1; M.mevsim.zorla(1, 1); return G.mobs.some((m) => m.hava && m.st !== 'dead'); }); } const e = G.mobs.find((m) => m.st !== 'dead' && !m.minion && D.sayilir(q.kill, m.k)); if (!e) { const o = G.mobs.filter((m) => m.st === 'dead' && !m.minion && D.sayilir(q.kill, m.k)); if (!o.length) return 'yaratık yok: ' + q.kill; for (const m of o) m.t = 1e4; T.git(4, 12); T.sim(1); T.bekledi = 1; continue; } const h = T.ok(a); if (h) return h; T.can(); i || T.var(...Q.targetOf(a)); T.git(e.x, e.z + 2); T.sim(0.4, () => { G.P.inv = 1; }); const n0 = a.s.n; let v = 0; for (const m of [...G.enemies]) if (m.st !== 'dead' && !m.minion && D.sayilir(q.kill, m.k) && !bekle(a)) { G.kill(m); v++; } if (v && !bekle(a) && a.s.n !== n0 + v) return `sayaç yanlış ${n0}+${v}=${a.s.n}`; T.sim(0.3); } },
      upgrade(a) { const n = npc('borin'), S = G.S; T.var(...Q.targetOf(a)); T.git(n.x + 1, n.z + 1); Q.talk(n); T.oku(); if ($('panel').hidden) return 'demirci açılmadı'; EQ.UI.close(); const it = g.itemOf(S.eq.weapon), h = M.ocak.engel(it); if (h) return 'güçlendirme kapalı: ' + h; M.ocak.basla(it); },
      defend: (a) => olay(a, 'defend', oldur, 150), hold: (a) => olay(a, 'hold', oldur, 120),
      escort(a) { const n = npc(a.q.npc); T.var(...Q.targetOf(a)); T.git(n.x + 1, n.z + 1); T.sim(0.3); Q.talk(n); T.oku(); if (G.ev?.t !== 'escort') return 'eşlik başlamadı'; T.sim(150, () => { T.can(); G.P.inv = 1; if (d2([G.P.x, G.P.z], [n.x, n.z]) > 5) { G.P.x = n.x + 1; G.P.z = n.z + 1; } oldur(); return bekle(a); }); if (G.ev) return 'eşlik bitmedi'; },
      duel(a) { const l = olay(a, 'duel', () => { const e = G.ev?.L?.[0]; if (!e || e.st === 'dead') return; if (G.time % 0.5 < 0.05) { const H = G.enemies.find((n) => n.minion && n.st !== 'dead'); if (H) G.kill(H); if (!e.inv && !e.bag) { if (d2([e.x, e.z], [G.P.x, G.P.z]) > 4) { G.P.x = e.x; G.P.z = e.z + 2; } g.hitEnemy(e, { mul: 0.04 * e.max / Math.max(1, G.ST.atk) }); if (e.k === 'leviathan' && G.time % 4 < 0.6) { M.input.I.x = 0; } } } }, 300); return l; },
      zindan(a) { const q = a.q; T.var(q.at[0], q.at[1] + 0.6); T.temiz(16); T.sim(0.5); const l = T.bas(); if (!G.run) return 'zindan başlamadı: ' + l; T.sim(120, () => { T.can(); G.P.inv = 1; for (const e of G.run?.L || []) if (e.st !== 'dead' && e.rig) G.kill(e); return !!G.run?.chest; }); if (!G.run?.chest) return 'sandık çıkmadı'; T.git(G.run.chest.x, G.run.chest.z + 1); if (!T.bas()) return 'sandık açılmadı'; T.sim(1); if (G.run) return 'zindandan çıkılmadı'; },
      feat(a) { const q = a.q; for (let i = 0; i < q.n + 2 && !bekle(a); i++) Q.stat(q.key === 'perfect' ? (i % 2 ? 'dodge' : 'parry') : q.key); },
      fish(a) { const q = a.q; if (q.fish) { T.gece(1); } T.var(...Q.targetOf(a)); for (let i = 0; i < 80 && !bekle(a); i++) { T.git(...q.at); T.temiz(30); T.sim(3); if (!G.P.fish) { if (!/Olta/.test(G.near?.label || '')) return 'olta düğmesi yok: ' + G.near?.label; T.bas(); } if (q.fish) { if (M.balik.has() && i < 1) M.balik.FISH[q.fish][7] = () => 1e6; } T.sim(30, () => { const f = G.P.fish; if (!f) return true; if (f.s === 'bite') M.balik.pull(); if (f.s === 'reel' && f.b < -0.1 && f.v < 0.5) M.balik.pull(); }); } },
      courier(a) { const n = npc(a.q.to), S = G.S; if (!n) return 'alıcı yok: ' + a.q.to; if (G.ev?.t !== 'time') return 'süre başlamadı'; const t = Q.targetOf(a); if (d2(t, n.home || [n.x, n.z]) > 14 && d2(t, [n.x, n.z]) > 3) return 'ok alıcıyı göstermiyor'; if (yuru) { const s0 = G.ev.left; T.var(...t); if (!G.ev) return `yürüyerek yetişmedi (${a.q.time} sn)`; T.kalan = G.ev.left; } T.git(n.x + 1, n.z + 1); T.sim(0.3); Q.talk(n); T.oku(); },
      tame(a) { T.var(...Q.targetOf(a)); T.temiz(20); T.sim(0.6); const w = M.binek.wildAt(); if (!w) return 'at yok'; T.git(w.x + 1.5, w.z); T.temiz(20); T.sim(0.5); if (!/atla/.test(T.bas() || '')) return 'ata atlanmadı'; T.sim(25, () => { const t = G.tame; if (!t) return true; I.x = Math.max(-1, Math.min(1, -(t.b * 3 + t.v * 1.4 + t.f * 0.35))); }); I.x = 0; },
      race(a) { const q = a.q, L = q.path; T.git(...L[0]); T.sim(3); M.binek.toggle(); T.sim(5); if (!M.binek.mounted()) return 'ata binilmedi'; G.P.x = L[0][0]; G.P.z = L[0][1]; T.sim(0.3); if (!/Yarış/.test(T.bas() || '')) return 'yarış başlamadı: ' + G.near?.label; const s0 = G.ev.left; T.sim(q.time + 2, () => { if (G.ev?.t !== 'race') return true; const [x, z] = L[G.ev.i], w = G.route(x, z, G.P.x, G.P.z), t = d2([x, z], [G.P.x, G.P.z]) < 6 ? [x, z] : w, h = Math.atan2(t[0] - G.P.x, t[1] - G.P.z); I.x = Math.sin(h); I.z = Math.cos(h); T.kalan = G.ev.left; if (G.P.en > 40) M.binek.spur(); T.can(); }); I.x = I.z = 0; if (G.ev) return 'yarış bitmedi'; },
      say(a) { const q = a.q, k = q.key, S = G.S; for (let i = 0; i < 12 && !bekle(a); i++) {
        if (k === 'yemek') { ((S.fish ??= { c: {}, b: {} }).k ??= {}).sazan = 2; T.var(...q.at); T.git(q.at[0], q.at[1]); T.sim(0.3); if (!M.asci.eat('sazan')) return 'yemek pişmedi'; }
        else if (k === 'syf') { const t = Q.targetOf(a); T.var(...t); T.git(t[0], t[1] + 1); T.sim(0.3); if (!T.bas()) return 'sayfa düğmesi yok'; EQ.UI.close(); T.sim(0.6); }
        else if (k === 'hzn') { T.sim(2); const m = M.hazine.at(); if (!m) return 'harita verilmedi'; const t = Q.targetOf(a); if (d2(t, [m.x, m.z]) > 1) return 'ok gömüyü göstermiyor'; T.var(m.x, m.z); T.temiz(20); T.git(m.x, m.z + 1); T.sim(1.2); if (G.near?.label !== 'Kaz') return 'Kaz düğmesi yok: ' + G.near?.label; T.bas(); T.sim(4); }
        else if (k === 'bsk') { T.git(4, 13); T.gece(1); if (!M.baskin.bk.s && !M.baskin.open()) return 'baskın açılmadı'; const o = M.baskin.bk, t = Q.targetOf(a); if (d2(t, [o.x, o.z]) > 1) return 'ok kapıyı göstermiyor'; T.git(o.x, o.z + 6); T.sim(90, () => { T.can(); G.P.inv = 1; for (const e of o.L) if (e.st !== 'dead' && e.rig) G.kill(e); return !o.s; }); if (o.s) return 'baskın bitmedi'; }
        else if (k === 'dev') { T.git(40, 60); if (!M.dev.open('boar', [40, 78]) && !M.dev.open()) return 'dev açılmadı'; const v = G.dev, t = Q.targetOf(a); if (d2(t, [v.x, v.z]) > 3) return 'ok devi göstermiyor'; T.git(v.x, v.z + 6); T.sim(1); G.kill(v.e); T.sim(8); if (v.s) return 'dev bitmedi ' + v.s; }
        else if (k === 'gok') { T.git(-60, 90); T.temiz(60); M.goktasi.fall([-52, 100]); T.sim(4.2); const o = G.gt; if (!o.e) return 'taş düşmedi'; if (d2(Q.targetOf(a), [o.x, o.z]) > 1) return 'ok taşı göstermiyor'; T.git(o.x, o.z + 3); T.sim(0.6); G.kill(o.e); T.sim(1); }
        else if (k === 'az') { const e = G.mobs.find((m) => m.st !== 'dead' && !m.minion && !m.c.big && !m.th && m.k !== 'dummy'); T.git(e.x, e.z + 2); T.sim(0.4); e.az = { n: 0, c: '#fff' }; G.kill(e); T.sim(0.3); }
        else Q.did(k); } },
    };
    for (const k of ['track', 'purify', 'gather', 'order', 'rescue']) T.tur[k] = nokta;
    T.oyna = (a) => { T.soz = []; T.takildi = null; const h = T.tur[a.q.t] ? T.tur[a.q.t](a) : 'bilinmeyen tür ' + a.q.t; T.can(); T.sim(4, () => { G.P.inv = 1; }); if (T.gece && a.q.gece) T.gece(0); return h || T.takildi || (bekle(a) ? null : `bitmedi ${a.s.n}/${a.q.n}`); };
  }, yuru);
}

// ---------- Veri: her görevin kişisi, yeri, yaratığı ve ödülü gerçekten var mı ----------
async function veri(yer) {
  await kayit(p, { lvl: 50 }, yer); await gir(p); const L = await p.evaluate(() => {
    const G = EQ.G, { data: D, quest: Q, world: W } = DENE.M, V = !!G.S.yer, o = [], kac = {}, h = (id, t) => o.push([id, t]), say = (L, a) => Object.keys(kac[a]).filter((m) => D.sayilir(L, m)).reduce((x, m) => x + kac[a][m], 0), B = [...[...D.ACTS.keys()].filter((a) => !V || a > 10), 'son']; // Vaelmoor'a 11. bölümün sonunda geçilir
    for (const a of B) { const i = a === 'son' ? D.QUESTS.length : D.QUESTS.findIndex((q) => q.act === a); G.S.q = i; G.S.qid = D.QUESTS[i]?.id || 'bitti'; EQ.Game.worldReset(); kac[a] = {}; for (const m of G.mobs) if (!m.minion) kac[a][m.k] = (kac[a][m.k] || 0) + 1; }
    const npc = new Set(D.NPCS.map((n) => n[0])), kim = new Set(); let lv = 0; for (const q of [...D.QUESTS, ...D.SIDES]) { if (kim.has(q.id)) h(q.id, 'aynı kimlik iki kez'); kim.add(q.id); }
    for (const q of D.QUESTS) { if (q.lv < lv) h(q.id, `seviyesi öncekinden düşük (${q.lv} < ${lv})`); lv = q.lv; }
    for (const q of [...D.QUESTS, ...D.SIDES]) {
      if (!!q.kita !== V) continue; const ana = D.QUESTS.includes(q), P = [q.at, ...(q.pts || []), ...(q.path || [])].filter(Boolean);
      if (q.npc && !npc.has(q.npc)) h(q.id, 'köylü yok: ' + q.npc); if (q.to && !npc.has(q.to)) h(q.id, 'alıcı yok: ' + q.to); if (q.boss && !D.ENEMIES[q.boss]) h(q.id, 'patron yok: ' + q.boss); if (q.item && !D.ITEMS[q.item]) h(q.id, 'eşya yok: ' + q.item);
      for (const k of [...(q.kill || []), ...[q.foes, q.foes2, q.foesSon, ...(q.waves || [])].filter(Boolean).flat().filter((x) => typeof x === 'string')]) if (!D.ENEMIES[k]) h(q.id, 'yaratık yok: ' + k);
      if (q.pts && ['gather', 'rescue', 'purify', 'track', 'order'].includes(q.t)) { if (q.pts.length < q.n) h(q.id, `nokta sayısı az ${q.pts.length}/${q.n}`); if (q.sira && (q.sira.length !== q.n || new Set(q.sira).size !== q.n || q.names?.length < q.n)) h(q.id, 'sıra bozuk'); } if (q.satir && q.satir.length < q.n) h(q.id, `satır az ${q.satir.length}/${q.n}`);
      if (q.req && !D.SIDES.some((s) => s.id === q.req)) h(q.id, 'önkoşul yok: ' + q.req); if (q.mq && !D.QUESTS.some((s) => s.id === q.mq)) h(q.id, 'ana görev önkoşulu yok: ' + q.mq); if (ana && !q.txt) h(q.id, 'yazısı yok'); if (!ana && !(q.say && q.end)) h(q.id, 'sözü yok');
      for (const [x, z] of P) { if (Math.abs(x) > 235 || Math.abs(z) > 235) h(q.id, `harita dışı ${x},${z}`); }
      if (q.kill) { const m0 = q.mq ? D.QUESTS.find((s) => s.id === q.mq).act : 0; for (const a of ana ? [q.act] : B.filter((a) => a === 'son' || a >= m0)) if (say(q.kill, a) < 1 && q.id !== 'echo' && q.id !== 'hava') h(q.id, `${a === 'son' ? 'hikâye bitince' : `${a + 1}. bölümde`} avlanacak ${q.kill} kalmıyor`); }
    }
    // Günlük ilanın istediği yaratık o sırada haritada yaşıyor mu
    for (const a of B) { const i = a === 'son' ? D.QUESTS.length : D.QUESTS.findIndex((q) => q.act === a), l0 = D.QUESTS[i]?.lv ?? 65; G.S.q = i; for (let l = l0; l < l0 + 6; l++) for (let g = 0; g < 12; g++) { G.S.lvl = l; G.S.ct = { k: g * 7 }; const d = Date.now; Date.now = d; for (const c of Q.contracts()) if (c.k && !kac[a][c.k]) h('ilan', `${a} bölüm, ${l}. seviye: ${c.k} yok`); } }
    return [...new Set(o.map((x) => x.join(': ')))];
  });
  say(!L.length, `${yer ? 'Vaelmoor' : 'Asterra'} görev verisi`, L.join('\n          '));
}

// ---------- Ana görevler ----------
const veriB = await p.goto(new URL('manifest.webmanifest', process.env.OYUN || 'http://localhost:8000/').href).then(() => p.evaluate(async () => { localStorage.clear(); const D = await import('./js/data.js'); return { ana: D.QUESTS.map((q) => ({ id: q.id, npc: q.npc, kita: q.kita ? 1 : 0, lv: q.lv, act: q.act })), yan: D.SIDES.map((q) => ({ id: q.id, kita: q.kita ? 1 : 0, lv: q.lv, need: q.need, req: q.req, mq: q.mq, sinif: q.sinif })) }; }));
async function ana() {
  const Q = veriB.ana, son = +(process.env.SON || Q.findIndex((q) => q.act > 12)); let yer = -1;
  for (let i = bas; i < son; i++) {
    const q = Q[i]; if (q.kita !== yer) { if (yer < 0) { await kayit(p, i ? { lvl: q.lv, q: i, qid: q.id, dmn: { x: 0, t: 0, z: 0 }, stat: { story: +(i > 33), story2: +(i > 81) }, shards: i > 57 ? 7 : 1 } : {}, q.kita); await gir(p); } else await gemi(p, q.kita); await kur(); yer = q.kita; }
    if (q.npc === 'quill') { await p.evaluate((l) => { DENE.seviye(l); DENE.sim(0.2); }, q.lv); await p.waitForFunction(() => EQ.G.npcs.some((n) => n.k === 'quill'), { timeout: 60000 }).catch(() => 0); } // modeli sırası gelince iner
    const r = await p.evaluate((id, lv) => {
      const G = EQ.G, S = G.S, T = DENE, Q = T.M.quest, D = T.M.data; T.seviye(lv); T.sim(0.4); const a = Q.active().find((o) => o.main); if (a?.q.id !== id) return { h: `sıradaki ${S.qid}, seviye ${S.lvl}` };
      const q0 = S.q, o = { gold: S.gold, dust: S.dust, top: S.xp }, p = D.questPay(a.q), t0 = performance.now(); let bitti = 0; T.karar = 0; const h = T.oyna(a); if (h) return { h, yer: [G.P.x, G.P.z], ev: G.ev?.t, mode: G.mode }; bitti = S.q - q0; return { h: bitti === 1 ? null : `${bitti} görev atladı`, altin: S.gold - o.gold, bek: p.gold, son: Q.siradaki()?.id, takili: !!(G.ev || G.run), sure: Math.round(performance.now() - t0) };
    }, q.id, q.lv).catch((e) => ({ h: 'çöktü: ' + e.message.slice(0, 200) }));
    say(!r.h && r.son === (Q[i + 1]?.id) && !r.takili, `${i + 1}. ${q.id}`, r.h ? JSON.stringify(r) : `sıradaki ${r.son}${r.takili ? ', olay açık kaldı' : ''} ${r.sure} ms`);
    if (r.h) { const s = Q[i + 1]; if (!s) break; if (s.kita !== yer) continue; await p.evaluate((i) => { const G = EQ.G; EQ.UI.close(); if (G.ev) DENE.M.quest.endEvent(); G.run = null; G.S.q = i; G.S.qid = DENE.M.data.QUESTS[i].id; G.S.mq = { n: 0, g: [] }; EQ.Game.worldReset(); DENE.M.quest.sync(); DENE.sim(0.5); }, i + 1); }
  }
}

// ---------- Yan görevler: köylüden al, bitir, teslim et ----------
async function yan(yer) {
  for (const sinif of yer ? ['savasci'] : ['savasci', 'okcu', 'buyucu']) {
    const L = veriB.yan.filter((q) => q.kita === yer && (sinif === 'savasci' ? !q.sinif || q.sinif === sinif : q.sinif === sinif)); if (process.env.YAN) L.splice(0, 99, ...L.filter((q) => process.env.YAN.split(',').includes(q.id)));
    await kayit(p, { lvl: 69, sinif, look: { savasci: 'savasci', okcu: 'izci', buyucu: 'kristal' }[sinif], q: 130, qid: 'bitti', stat: { story: 1, story2: 1, story3: 1, story5: 1, story6: 1 }, shards: 7, sec: { aldric: 'af', liman: 'maeve', ada1: 'onar', ada2: 'onar', ada3: 'onar', son: 'kir' } }, yer); await gir(p); await kur();
    for (const q of L) {
      const r = await p.evaluate((id, req, mq) => {
        const G = EQ.G, S = G.S, T = DENE, Q = T.M.quest, D = T.M.data, d = Q.sideQ(id), n = G.npcs.find((o) => o.k === d.npc); if (mq && !Q.mainDone(mq)) { S.q = D.QUESTS.length; S.qid = 'bitti'; EQ.Game.worldReset(); } if (req && !S.sdn.includes(req)) S.sdn.push(req); if (!n) return { h: 'köylü yok ' + d.npc };
        S.sozb = {}; S.rk = D.REACT.map((r) => r[0]); if (!Q.offers(d.npc).some((o) => o.id === id)) return { h: 'teklif edilmiyor' }; for (const o of D.SIDES) if (o.id !== id && o.npc === d.npc && !S.sdn.includes(o.id)) S.sdn.push('~' + o.id); const gizli = D.SIDES.filter((o) => o.id !== id && o.npc === d.npc && !S.sdn.includes(o.id)); for (const o of gizli) S.sdn.push(o.id);
        T.git(n.x + 1, n.z + 1); T.sim(0.3); Q.talk(n); T.oku(); S.sdn = S.sdn.filter((k) => !k.startsWith('~') && !gizli.some((o) => o.id === k)); const a = T.bul(d); if (!a) return { h: 'alınamadı' }; if (!T.bul(d)) return { h: 'listede yok' };
        const h = T.oyna(a); if (h) { Q.abandon(id); if (G.ev) Q.endEvent(); G.run = null; return { h }; }
        const g0 = S.gold, i0 = S.inv.length; if (T.bul(d)) { if (!a.s.ok) return { h: 'bitti sayılmadı' }; const e = T.ok(a); if (e) return { h: e }; if (Q.mark(n)?.[0] !== '?') return { h: 'köylüde işaret yok: ' + Q.mark(n) }; T.git(n.x + 1, n.z + 1); T.sim(0.3); Q.talk(n); T.oku(); T.sim(0.5); }
        const p = D.questPay(d); return { h: !Q.isDone(id) ? 'teslim edilemedi' : S.sd[id] ? 'listede kaldı' : S.sdn.filter((k) => k === id).length > 1 ? 'iki kez bitti' : null, altin: S.gold - g0, bek: p.gold, esya: S.inv.length - i0, bekE: +!!d.item + +!!d.gift, kur: d.t === 'courier', kalan: T.kalan };
      }, q.id, q.req, q.mq).catch((e) => ({ h: 'çöktü: ' + e.message.slice(0, 200) }));
      say(!r.h && (r.kur || (r.altin >= r.bek && r.esya === r.bekE)), `yan ${q.id}`, r.h ? r.h : `altın ${r.altin}/${r.bek}, eşya ${r.esya}/${r.bekE}${r.kalan ? `, kalan ${r.kalan.toFixed(0)} sn` : ''}`);
    }
  }
}
if (var_('veri')) { await veri(0); await veri(1); }
if (var_('ana')) await ana();
if (var_('yan')) { await yan(0); await yan(1); }
await bitir(b, p);
