// 14. ve 15. bölümün 21 görevini baştan sona oynatır: her karar yolu, iki son, sayfa yenileme, ölüm ve eski kayıtlar.
// Oyun açık olmalı (python3 -m http.server 8000), sonra: node araclar/dene-bolum.mjs [yol: a | b | eski | hepsi]
// OYUN adresi, CHROME tarayıcıyı, RESIM ekran görüntülerinin klasörünü değiştirir. Kare çizilmez, oyun saati elle ilerletilir
const { default: P } = await import(process.env.PUPPETEER || 'puppeteer-core');
const ADRES = process.env.OYUN || 'http://localhost:8000/', RESIM = process.env.RESIM, hangi = process.argv[2] || 'hepsi', bekle = (ms) => new Promise((r) => setTimeout(r, ms)); let kotu = 0;
const say = (ok, ad, ek = '') => { console.log(`${ok ? '  tamam' : '  HATA '}  ${ad}${ek ? ', ' + ek : ''}`); if (!ok) kotu++; };
const b = await P.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', protocolTimeout: 600000, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server', '--mute-audio'], defaultViewport: { width: 844, height: 390, isMobile: true, hasTouch: true } });
const p = await b.newPage(), hatalar = []; p.on('pageerror', (e) => hatalar.push('sayfa: ' + (e.stack || e.message).slice(0, 400))); p.on('console', (m) => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) hatalar.push('konsol: ' + m.text().slice(0, 400)); });
const surum = await (await fetch(ADRES + 'js/notlar.js')).text().then((t) => t.match(/v:\s*'([\d.]+)'/)?.[1] || t.match(/'(\d+\.\d+(?:\.\d+)?)'/)?.[1] || '');

// ---------- Kayıt ve giriş ----------
async function kayit(ek = {}, yer = 1) {
  await p.goto(ADRES + 'manifest.webmanifest'); await p.evaluate((ek, yer, surum) => {
    localStorage.clear(); sessionStorage.clear(); let u = 1; const E = ['cam_kilic', 'cam_kalkan', 'cam_tac', 'cam_zirh', 'cam_bot', 'cam_eldiven', 'cam_yuzuk', 'cam_kolye'];
    localStorage.setItem('eternal-quest-kayit', JSON.stringify({ v: 3, eko: 2, ad: 'Ada', look: 'savasci', sinif: 'savasci', tut: 9, lvl: 60, xp: 0, pts: 0, tree: { off: 10, def: 10, mas: 10 }, gold: 900, iron: 50, dust: 80, rune: 20, hp: 99999, potions: 5, yer, pos: [4, 12], q: 0, qid: 'bitti', mq: { n: 0, g: [] }, tod: 0.3, time: 9000, stat: { story: 1, story2: 1, story3: 1 }, shards: 7, sec: { aldric: 'af', liman: 'maeve' }, shr: [0, 5, 6, 7], sdn: ['v_corba'], hed: { d: [new Date()].map((d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)[0], n: 1 }, inv: E.map((id) => ({ u: u++, id, up: 8, l: 64, a: [] })), uid: 9, eq: { weapon: 1, shield: 2, head: 3, chest: 4, boots: 5, glove: 6, ring: 7, neck: 8 }, ...ek }));
    localStorage.setItem('eternal-quest-notlar', surum); localStorage.setItem('eq-yer', '' + yer);
  }, ek, yer, surum);
}
async function gir() {
  await p.goto(ADRES, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.EQ && document.getElementById('bas') && !document.getElementById('bas').hidden, { timeout: 280000, polling: 300 });
  /* hidden: kare çizilmeyince nobet.js sayfayı yenilemesin */ await p.evaluate(() => { EQ.G.manual = EQ.G.hidden = true; document.getElementById('muhur').click(); }); await bekle(1000); await p.evaluate(() => { if (EQ.G.mode === 'title') document.getElementById('cont')?.click(); }); await p.waitForFunction(() => EQ.G.mode === 'play', { timeout: 90000, polling: 200 });
  await p.evaluate(async () => {
    EQ.UI.close(); const G = EQ.G, g = EQ.Game, $ = (i) => document.getElementById(i), M = {}; for (const k of ['quest', 'gok', 'bolum3', 'world', 'input', 'data', 'sinav']) M[k] = await import(`./js/${k}.js`); const { mainQ, noktalar, active, talk } = M.quest, { I } = M.input, D = M.data; G.paused = false;
    const T = (window.DENE = { karar: 0, soz: [], M });
    // Konuşmayı sonuna kadar okur; karar gelirse seçer (0 ilk düğme, 1 ikinci)
    T.oku = () => { let n = 0; while (!$('dialog').hidden && n++ < 40) { const son = $('dtext').textContent, sec = $('dskip').textContent !== 'Atla'; T.soz.push($('dwho').textContent + ': ' + son); if (sec) { T.sordu = $('dnext').textContent + ' / ' + $('dskip').textContent; T.karar ? $('dskip').click() : $('dnext').click(); } else $('dnext').click(); } if (!$('finish').hidden) { T.bitis = $('finish').querySelector('h2').textContent; $('goon').click(); } };
    T.sim = (t, f) => { for (let i = 0; i < t * 20; i++) { T.oku(); if (G.paused) { EQ.UI.close(); G.paused = false; } if (G.mode !== 'play') return false; if (f?.() === true) return true; g.step(0.05); } return true; };
    T.git = (x, z) => { g.travelTo(x, z); T.sim(0.4); }; T.kullan = () => { const n = G.near; if (!n) return null; n.fn(); return n.label; }; T.can = () => { G.P.hp = G.P.max; };
    T.temiz = (r = 40) => { for (const e of [...G.enemies]) if (e.st !== 'dead' && e.k !== 'dummy' && !e.c.boss && Math.hypot(e.x - G.P.x, e.z - G.P.z) < r) G.kill(e); };
    T.dur = () => { const q = mainQ(); return { id: q?.id || G.S.qid, n: G.S.mq.n, ev: G.ev?.t || null, run: !!G.run, mode: G.mode, x: +G.P.x.toFixed(1), z: +G.P.z.toFixed(1), lvl: G.S.lvl }; };
    // Olayı başlatan düğmeye basar
    T.basla = () => { const q = mainQ(); T.can(); T.git(q.at[0], q.at[1] + 0.6); T.temiz(16); T.sim(0.6); const l = T.kullan(); T.oku(); return l; };
    T.yurut = {
      talk(q) { const n = G.npcs.find((o) => o.k === q.npc); if (!n) return 'köylü yok: ' + q.npc; T.git(n.x + 1, n.z + 1); talk(n); T.oku(); },
      nokta(q) { for (let i = 0; i < 40 && mainQ() === q; i++) { const L = noktalar(q); if (!L.length) return 'nokta yok'; const o = q.t === 'order' ? q.pts[q.sira[G.S.mq.n]] : L[0], [x, z] = L.reduce((a, c) => (Math.hypot(c[0] - o[0], c[1] - o[1]) < Math.hypot(a[0] - o[0], a[1] - o[1]) ? c : a)); T.can(); T.git(x, z + 0.9); T.temiz(20); T.sim(0.3); if (!T.kullan()) return `düğme yok ${x},${z}`; T.sim(0.8); T.temiz(20); T.sim(0.5); } },
      kill(q) { for (let i = 0; i < 60 && mainQ() === q; i++) { const e = G.mobs.find((m) => m.st !== 'dead' && !m.minion && q.kill.includes(m.k)); if (!e) { for (const m of G.mobs) if (m.st === 'dead') m.t = 1e4; T.git(4, 12); T.sim(1); continue; } T.can(); T.git(e.x, e.z + 2); T.sim(0.4); for (const m of [...G.enemies]) if (m.st !== 'dead' && q.kill.includes(m.k) && !m.minion && mainQ() === q) G.kill(m); T.sim(0.3); } },
      defend(q) { const l = T.basla(); if (G.ev?.t !== 'defend') return 'savunma başlamadı: ' + l; T.dost = 0; for (let i = 0; i < 60 && mainQ() === q; i++) T.sim(3, () => { T.can(); T.enAz = Math.min(T.enAz ?? 100, G.ev?.hp ?? 100); if (Math.random() < 0.05) { const e = G.ev?.L?.find((m) => m.st !== 'dead' && m.rig); if (e) G.kill(e); } return mainQ() !== q; }); if (G.ev) return 'savunma bitmedi'; },
      duel(q) { const l = T.basla(); if (G.ev?.t !== 'duel') return 'dövüş başlamadı: ' + l; T.perde = []; T.sure = 0; let t = 0;
        for (let i = 0; i < 200 && mainQ() === q; i++) T.sim(2, () => { T.can(); T.sure += 0.05; const e = G.ev?.L?.[0]; if (!e || e.st === 'dead') return mainQ() !== q; const m = e.pr; if (m && T.perde.at(-1) !== m.p) T.perde.push(m.p); if (m?.h) { const o = m.h; G.P.x = o.x; G.P.z = o.z; } if ((t += 0.05) > 0.5) { t = 0; const H = m?.L?.find((n) => n.st !== 'dead') || G.enemies.find((n) => n.minion && n.st !== 'dead'); if (H) g.hitEnemy(H, { mul: 3 }); if (!e.inv && !e.bag) g.hitEnemy(e, { mul: 2.2 }); } return mainQ() !== q; }); if (mainQ() === q) return 'patron yenilmedi: ' + JSON.stringify({ hp: G.ev?.L?.[0]?.hp, p: T.perde }); },
      zindan(q) { const l = T.basla(); if (!G.run) return 'zindan başlamadı: ' + l; for (let i = 0; i < 80 && G.run && !G.run.chest; i++) T.sim(1, () => { T.can(); for (const e of G.run?.L || []) if (e.st !== 'dead' && e.rig) G.kill(e); }); if (!G.run?.chest) return 'sandık çıkmadı'; G.P.x = G.run.chest.x; G.P.z = G.run.chest.z + 1; T.sim(0.3); T.kullan(); T.sim(1); },
      ucus(q) { const l = T.basla(); if (G.ev?.t !== 'ucus') return 'uçuş başlamadı: ' + l; T.sim(60, () => { const o = M.gok.ucusDurum(); if (!o) return true; const d = o.hedef - o.u; I.x = -o.tz * Math.sign(d) * Math.min(1, Math.abs(d)); I.z = o.tx * Math.sign(d) * Math.min(1, Math.abs(d)); T.halka = o.n; }); I.x = I.z = 0; },
      kacis(q) { const l = T.basla(); if (G.ev?.t !== 'kacis') return 'kaçış başlamadı: ' + l; T.sure = 0; T.sim(70, () => { if (G.ev?.t !== 'kacis') return true; T.sure += 0.05; const [x, z] = M.gok.hedef(q), a = Math.atan2(x - G.P.x, z - G.P.z); I.x = Math.sin(a); I.z = Math.cos(a); }); I.x = I.z = 0; },
    };
    T.oyna = () => { const q = mainQ(); if (!q) return 'görev kapalı'; T.soz = []; T.sordu = null; T.enAz = 100; const h = T.yurut[{ track: 'nokta', purify: 'nokta', gather: 'nokta', order: 'nokta', rescue: 'nokta' }[q.t] || q.t](q); T.can(); T.sim(5); T.can(); return h || (mainQ() === q ? 'görev bitmedi' : null); };
    T.seviye = (l) => { if (G.S.lvl < l) { G.S.lvl = l; G.S.xp = 0; g.restat(); M.quest.seviye(); T.can(); } };
    T.ol = () => { G.P.inv = 0; g.ezici(9, null); T.sim(4); if (G.mode !== 'dead') return 'ölmedi: ' + G.mode + ' ' + G.P.state; $('again').click(); T.sim(1); return null; };
  });
}
const resim = async (ad) => { if (!RESIM) return; await p.evaluate(() => { for (let i = 0; i < 3; i++) EQ.Game.render(0.3); EQ.UI.frame?.(0.1); }); await p.screenshot({ path: `${RESIM}/${ad}.png` }); };
const sira = await (async () => { const B = await import(new URL('../js/bolum3.js', import.meta.url)); return B.QUESTS; })();

// ---------- Yol: kararlar ve son ----------
async function yol(ad, secim, { yenile = false, olum = false } = {}) {
  console.log(`\nYol ${ad}: ${Object.entries(secim).map(([k, v]) => k + ' ' + v).join(', ')}`); await kayit(); await gir();
  for (const q of sira) {
    let d = await p.evaluate((l) => { DENE.seviye(l); DENE.sim(0.3); return DENE.dur(); }, q.lv); if (d.id !== q.id) { say(false, q.id, `sıradaki görev ${d.id}`); break; }
    const yer = await p.evaluate(() => EQ.G.S.yer); if ((q.kita ? 1 : 0) !== yer) { await gemi(q.kita ? 1 : 0); }
    // Yarıda bırakma: ölünce ve sayfa yenilenince görev yeniden başlayabilmeli
    if (olum && ['defend', 'duel', 'zindan', 'ucus', 'kacis'].includes(q.t)) { const h = await p.evaluate((t) => { const l = DENE.basla(); DENE.sim(1.5); if (!EQ.G.ev && !EQ.G.run) return 'başlamadı: ' + l; if (t !== 'ucus') { const h = DENE.ol(); if (h) return h; } else { EQ.G.P.state = 'idle'; return null; } const d = DENE.dur(); return d.ev || d.run ? 'olay kapanmadı' : null; }, q.t); say(!h, `${q.id} yarıda kaldı`, h || ''); if (q.t !== 'ucus') { const h2 = await p.evaluate(() => { const l = DENE.basla(); DENE.sim(1); return EQ.G.ev || EQ.G.run ? null : 'yeniden başlamadı: ' + l; }); say(!h2, `${q.id} ölümden sonra yeniden başladı`, h2 || ''); } await p.evaluate(() => EQ.Game.save()); await gir(); d = await p.evaluate(() => { DENE.sim(1); return DENE.dur(); }); say(d.id === q.id && !d.ev && !d.run && Math.hypot(d.x - 196, d.z + 200) > 40, `${q.id} olayın ortasında yenilendi`, `yer ${d.x},${d.z}`); }
    const k = secim[q.sec], h = await p.evaluate((k) => { DENE.karar = k; return DENE.oyna(); }, k === 'birak' || k === 'bekci' ? 1 : 0), s = await p.evaluate(() => ({ perde: DENE.perde, sure: DENE.sure, halka: DENE.halka, enAz: DENE.enAz, sordu: DENE.sordu, soz: DENE.soz.length, son: DENE.soz.at(-1) }));
    say(!h, `${q.id} ${q.name}`, h || (q.t === 'duel' ? `perdeler ${s.perde.join(' ')}, ${s.sure.toFixed(0)} sn` : q.t === 'ucus' ? `${s.halka} halka` : q.t === 'kacis' ? `${s.sure.toFixed(0)} sn` : q.t === 'defend' ? `kalan ${s.enAz.toFixed(0)}` : q.secim ? s.sordu : '')); if (h) break;
    if (q.secim) { const v = await p.evaluate((a) => EQ.G.S.sec[a], q.sec); say(v === k, `${q.id} kararı kayda geçti`, `${v}`); }
    if (yenile) { await p.evaluate(() => EQ.Game.save()); await gir(); const r = await p.evaluate(() => { DENE.sim(1); return { id: EQ.G.S.qid, sec: EQ.G.S.sec }; }), bek = sira[sira.indexOf(q) + 1]?.id || 'bitti'; say(r.id === bek, `${q.id} sonrası yenileme`, r.id); }
  }
  const s = await p.evaluate(() => { DENE.sim(14); DENE.oku(); const S = EQ.G.S; return { qid: S.qid, son: S.sec.son, unvan: S.title, st: [S.stat.story5, S.stat.story6], silah: S.inv.filter((i) => /^(adl|isi)_/.test(i.id)).map((i) => i.id), bitis: DENE.bitis }; });
  say(s.qid === 'bitti' && s.son === secim.son && s.st.every(Boolean) && s.silah.length === 1 && s.silah[0].startsWith(secim.son === 'kir' ? 'adl' : 'isi'), `son: ${secim.son}`, JSON.stringify(s)); await resim('son-' + secim.son); return s;
}
// Gemiyle öteki ülkeye geçer; sayfa yeniden kurulur
async function gemi(y) { await p.evaluate(() => { EQ.G.manual = true; }); await Promise.all([p.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }), p.evaluate(async (y) => { (await import('./js/sefer.js')).git(y); }, y)]); await p.waitForFunction(() => window.EQ && document.getElementById('bas') && !document.getElementById('bas').hidden, { timeout: 280000, polling: 300 }); await p.evaluate(() => 0); await gir(); }

if (['a', 'hepsi'].includes(hangi)) await yol('a', { ada1: 'onar', ada2: 'birak', ada3: 'onar', son: 'kir' }, { olum: true });
if (['b', 'hepsi'].includes(hangi)) await yol('b', { ada1: 'birak', ada2: 'onar', ada3: 'birak', son: 'bekci' }, { yenile: true });
if (['eski', 'hepsi'].includes(hangi)) {
  console.log('\nEski kayıtlar'); const B = [['13. bölümü bitirmiş, 60. seviye', { lvl: 60 }, 'g_haber'], ['13. bölümü bitirmiş, 70. seviye', { lvl: 70, par: 12 }, 'g_haber'], ['13. bölümün ortasında', { lvl: 58, qid: 'c_tas', q: 100, mq: { n: 2, g: [0, 1] }, stat: { story: 1, story2: 1 } }, 'c_tas'], ['Isolde\'nin önünde', { lvl: 60, qid: 'c_isolde', stat: { story: 1, story2: 1 } }, 'c_isolde'], ['iki sonu da görmüş', { lvl: 70, stat: { story3: 1, story5: 1, story6: 1 }, sec: { son: 'kir' } }, 'bitti'], ['sonu seçmiş, sahneyi görmemiş', { lvl: 70, stat: { story3: 1, story5: 1 }, sec: { son: 'bekci' } }, 'bitti'], ['karar beklerken kapanmış', { lvl: 62, qid: 'g_ocak', stat: { story3: 1 }, sec: {} }, 'g_ocak']];
  for (const [ad, ek, bek] of B) { await kayit(ek); await gir(); await bekle(1900); const r = await p.evaluate(() => { DENE.karar = 0; DENE.sim(16); const S = EQ.G.S; return { id: S.qid, q: S.q, n: S.mq.n, sec: S.sec, s6: S.stat.story6, lvl: S.lvl, par: S.par, inv: S.inv.length }; }); say(r.id === bek && (ad.startsWith('sonu') ? r.s6 === 1 : true) && (ad.startsWith('karar') ? r.sec.ada1 === 'onar' : true), ad, JSON.stringify(r)); }
}
console.log(hatalar.length ? '\nSayfa hataları:\n' + [...new Set(hatalar)].slice(0, 12).join('\n') : '\nSayfada hata yok'); console.log(kotu || hatalar.length ? `${kotu} sorun` : 'Hepsi tamam'); await b.close(); process.exit(kotu || hatalar.length ? 1 : 0);
