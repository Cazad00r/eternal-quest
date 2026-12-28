// dene-gorev.mjs ile dene-arayuz.mjs'nin ortak yanı: tarayıcıyı açar, kaydı kurar, oyuna girer ve saati elle ilerletir.
// OYUN adresi, CHROME tarayıcıyı, PUPPETEER puppeteer-core'un yerini değiştirir (klasör yolu ya da modül)
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const bul = () => { for (const k of [process.env.PUPPETEER, import.meta.url].filter(Boolean)) try { return createRequire(k.startsWith('file') ? k : pathToFileURL(k)).resolve('puppeteer-core'); } catch { /* sıradaki yer */ } throw new Error('puppeteer-core bulunamadı: npm install --no-save puppeteer-core ya da PUPPETEER=<klasör>/x.js'); };
const mod = await import(pathToFileURL(bul())), P = mod.default?.launch ? mod.default : mod;
export const ADRES = process.env.OYUN || 'http://localhost:8000/', bekle = (ms) => new Promise((r) => setTimeout(r, ms));
export const surum = await fetch(ADRES + 'js/notlar.js').then((r) => r.text()).then((t) => t.match(/v:\s*'([\d.]+)'/)?.[1] || t.match(/'(\d+\.\d+(?:\.\d+)?)'/)?.[1] || '');
export const sonuc = { kotu: 0, iyi: 0 }, say = (ok, ad, ek = '') => { if (!ok) sonuc.kotu++; else sonuc.iyi++; if (!ok || process.env.HEPSI) console.log(`${ok ? '  tamam' : '  HATA '}  ${ad}${ek ? ', ' + ek : ''}`); return ok; };

export async function ac({ en = 844, boy = 390 } = {}) {
  const b = await P.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', protocolTimeout: 900000, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server', '--mute-audio'], defaultViewport: { width: en, height: boy, isMobile: true, hasTouch: true } });
  const p = await b.newPage(); p.hatalar = []; p.on('pageerror', (e) => p.hatalar.push('sayfa: ' + (e.stack || e.message).slice(0, 500))); p.on('console', (m) => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) p.hatalar.push('konsol: ' + m.text().slice(0, 500)); });
  return [b, p];
}
/** Kaydı yazar. ek: fresh() alanlarının üstüne yazılanlar */
export async function kayit(p, ek = {}, yer = 0) {
  await p.goto(ADRES + 'manifest.webmanifest'); await p.evaluate((ek, yer, surum) => {
    localStorage.clear(); sessionStorage.clear(); const g = ((d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)(new Date());
    localStorage.setItem('eternal-quest-kayit', JSON.stringify({ v: 3, eko: 2, kid: 'deneme', ad: 'Ada', look: 'savasci', sinif: 'savasci', tut: 9, inv: [{ u: 1, id: 'eski_kilic', up: 0 }, { u: 2, id: 'tahta_kalkan', up: 0 }], eq: { weapon: 1, shield: 2 }, yer, pos: [4, 12], time: 9000, tod: 0.3, hed: { d: g, n: 1 }, ...ek }));
    localStorage.setItem('eternal-quest-notlar', surum); localStorage.setItem('eq-yer', '' + yer);
  }, ek, yer, surum);
}
/** Oyuna girer; kare çizilmez (hidden: nobet.js çizilmeyen sayfayı yenilemesin) */
export async function gir(p, git = true) {
  if (git) await p.goto(ADRES, { waitUntil: 'domcontentloaded' }); const hazir = () => p.waitForFunction(() => window.EQ && document.getElementById('bas') && !document.getElementById('bas').hidden, { timeout: 150000, polling: 300 });
  try { await hazir(); } catch { console.log('  açılış uzun sürdü:', await p.evaluate(() => [document.getElementById('load')?.textContent, !!window.EQ, document.readyState].join(' ')).catch((e) => e.message)); await p.goto(ADRES, { waitUntil: 'domcontentloaded' }); await hazir(); }
  await p.evaluate(() => { EQ.G.manual = EQ.G.hidden = true; document.getElementById('muhur').click(); }); await bekle(700); await p.evaluate(() => { if (EQ.G.mode === 'title') document.getElementById('cont')?.click(); }); await p.waitForFunction(() => EQ.G.mode === 'play', { timeout: 90000, polling: 200 });
  await p.evaluate(async () => {
    EQ.UI.close(); const G = EQ.G, g = EQ.Game, $ = (i) => document.getElementById(i), M = {}; for (const k of ['quest', 'sefer', 'world', 'input', 'data', 'sinav', 'gok', 'panel', 'esya', 'balik', 'binek', 'infaz', 'ocak', 'zanaat', 'asci', 'sayfa', 'hazine', 'baskin', 'goktasi', 'dev', 'element', 'gun', 'sandik', 'mevsim']) M[k] = await import(`./js/${k}.js`); G.paused = false;
    const T = (window.DENE = { M, karar: 0, soz: [], $ });
    T.oku = () => { let n = 0; while (!$('dialog').hidden && n++ < 60) { T.soz.push($('dtext').textContent); if ($('dskip').textContent !== 'Atla' && T.karar) $('dskip').click(); else $('dnext').click(); } if (!$('finish').hidden) { T.bitis = $('finish').querySelector('h2').textContent; $('goon').click(); } };
    T.sim = (t, f) => { for (let i = 0; i < t * 20; i++) { T.oku(); if (G.paused) { EQ.UI.close(); G.paused = false; } if (G.mode !== 'play') return false; if (f?.() === true) return true; g.step(0.05); } return true; };
    T.git = (x, z) => { g.travelTo(x, z); T.sim(0.4); }; T.can = () => { G.P.hp = G.P.max; G.P.en = 100; };
    T.temiz = (r = 40) => { for (const e of [...G.enemies]) if (e.st !== 'dead' && e.k !== 'dummy' && !e.c.boss && Math.hypot(e.x - G.P.x, e.z - G.P.z) < r) G.kill(e); };
    T.seviye = (l) => { if (G.S.lvl < l) { G.S.lvl = l; G.S.xp = 0; g.restat(); M.quest.seviye(); T.can(); } };
  });
}
/** Gemiyle öteki ülkeye geçer; sayfa yeniden kurulur */
export async function gemi(p, y) { await Promise.all([p.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 90000 }), p.evaluate(async (y) => { (await import('./js/sefer.js')).git(y); }, y)]); await gir(p, false); }
export async function bitir(b, p) { const L = [...new Set(p.hatalar)]; if (L.length) console.log('\nSayfa hataları:\n' + L.slice(0, 15).join('\n')); const k = sonuc.kotu + L.length; console.log(k ? `\n${sonuc.iyi} tamam, ${sonuc.kotu} sorun, ${L.length} sayfa hatası` : `\nHepsi tamam: ${sonuc.iyi} denetim`); await b.close(); process.exit(k ? 1 : 0); }
