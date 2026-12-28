// Ölçümlerin ortak yanı: sabit tohumlu rastgelelik, elle ilerleyen saat, aynı kayıt, aynı sahne.
// Oyun döngüsü durdurulur (G.manual) ve kareler buradan tek tek sürülür; böylece iki sürüm birebir aynı sahnede karşılaştırılır.
// Kullanım: KOK=http://localhost:8011/ node araclar/olcum/kare.mjs. puppeteer-core başka klasördeyse PUPPETEER ile verilir
import { createRequire } from 'node:module'; import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { pathToFileURL } from 'node:url';
const bul = () => { for (const k of [process.env.PUPPETEER, import.meta.url, '/tmp/t-performans/x.js'].filter(Boolean)) try { return createRequire(k.startsWith('file') ? k : pathToFileURL(k)).resolve('puppeteer-core'); } catch { /* sıradaki yer */ } throw new Error('puppeteer-core bulunamadı: PUPPETEER=<klasör>/x.js ver'); };
const mod = await import(pathToFileURL(bul())), P = mod.default?.launch ? mod.default : mod;
export const bekle = (ms) => new Promise((r) => setTimeout(r, ms)), KOK = process.env.KOK || 'http://localhost:8011/';

export async function ac({ en = 844, boy = 390, dsf = 1, gpu = false, kayit = {}, ayar = null } = {}) {
  const b = await P.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', protocolTimeout: 300000, defaultViewport: { width: en, height: boy, deviceScaleFactor: dsf, isMobile: true, hasTouch: true },
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server', '--mute-audio', '--js-flags=--expose-gc' + (process.env.JSF ? ' ' + process.env.JSF : ''), `--window-size=${en},${boy}`, ...(gpu ? ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader', '--enable-features=Vulkan'] : [])] });
  const p = await b.newPage(); p.hatalar = []; p.on('pageerror', (e) => p.hatalar.push('PAGE ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') p.hatalar.push('CON ' + m.text()); });
  // YAMA='[["js/world.js","aranan","yerine"]]': dosyaya dokunmadan bir satırı değiştirip payını ölçmek için
  if (process.env.YAMA) { const Y = JSON.parse(process.env.YAMA); await p.setRequestInterception(true); p.on('request', async (r) => { const L = Y.filter((y) => r.url().includes('/' + y[0])); if (!L.length) return r.continue(); let s = await (await fetch(r.url())).text(); for (const [, x, z] of L) { if (!s.includes(x)) console.log('YAMA bulunamadı', x.slice(0, 60)); s = s.replace(x, z); } r.respond({ contentType: 'text/javascript', body: s }); }); }
  await p.evaluateOnNewDocument((kayit, ayar) => {
    // Tohumlu rastgelelik (mulberry32) ve istenince durdurulan saat
    const O = (window.__O = window.__O || { now: performance.now.bind(performance), date: Date.now, tohum: 1, sabit: 0, bos: 0, sanal: 0, bas: 0, d0: 0 });
    Math.random = () => { if (O.sabit) return 0.5; let t = (O.tohum = (O.tohum + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    performance.now = () => (O.sanal ? O.bas + O.sanal : O.now()); Date.now = () => (O.sanal ? Math.round(O.d0 + O.sanal) : O.date());
    O.dur = () => { O.bas = 1e5; O.d0 = 1798300800000; O.sanal = 1; };
    try { if (!localStorage.getItem('olcum')) { localStorage.setItem('olcum', '1'); localStorage.setItem('eternal-quest-notlar', '99'); if (ayar) localStorage.setItem('eternal-quest-kayit-ayar', JSON.stringify(ayar)); window.__kayit = kayit; if (kayit.yer) localStorage.setItem('eq-yer', '1'); } } catch {}
    if (kayit.sessiz) { let q; Object.defineProperty(window, 'EQ', { configurable: true, get: () => q, set: (v) => { q = v; v.G.manual = true; O.sabit = 1; } }); } // menüde de kare atılmaz, sayaçlar iki koşuda aynı kalır
    if (kayit.sessiz) window.AudioContext = window.webkitAudioContext = undefined; // ses dosyalarının iniş sırası rastgeleliği kaydırmasın
    // Karta giden iş: çizim çağrısı ve yüklenen bayt
    const N = (window.__N = { cizim: 0, bayt: 0, unif: 0, bag: 0, prog: 0, derle: 0, yukle: 0 }), g = WebGL2RenderingContext.prototype, sar = (ad, f) => { const e = g[ad]; g[ad] = function (...a) { f(a); return e.apply(this, a); }; }, boy = (d) => d?.byteLength || (typeof d === 'number' ? d : 0);
    if (window.__sayma !== 0 && kayit.say) { for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'multiDrawElementsWEBGL']) if (g[k]) { const e = g[k]; g[k] = function (...a) { N.cizim++; if (!O.bos) return e.apply(this, a); }; } // O.bos: kart taklidi yavaş olduğu için ölçümde çizim yapılmaz, yalnız sayılır
      for (const k of ['bufferData', 'bufferSubData']) sar(k, (a) => { N.yukle++; const d = a[k === 'bufferData' ? 1 : 2]; N.bayt += k === 'bufferSubData' && a[4] ? a[4] * (d.BYTES_PER_ELEMENT || 1) : boy(d); }); for (const k of ['texSubImage2D', 'texImage2D', 'texSubImage3D']) sar(k, (a) => { N.yukle++; N.bayt += boy(a[a.length - 1]) || boy(a[a.length - 2]); }); for (const k of Object.getOwnPropertyNames(g)) if (/^uniform(\d|Matrix)/.test(k)) sar(k, () => N.unif++); sar('bindTexture', () => N.bag++); sar('useProgram', () => N.prog++); sar('linkProgram', () => N.derle++); }
  }, kayit, ayar);
  const t0 = Date.now(), menu = () => p.waitForFunction(() => window.EQ && document.getElementById('bas') && !document.getElementById('bas').hidden, { timeout: 280000, polling: 250 });
  // Aynı kayıtla daha önce açıldıysa depo dosyadan verilir, oyun iki kez açılmaz (makine paylaşılıyor)
  const ek = `/tmp/olcum-kayit-${createHash('md5').update(JSON.stringify([kayit, ayar, 2])).digest('hex').slice(0, 10)}.json`; let hazir = null; if (!process.env.TAZE) try { hazir = JSON.parse(readFileSync(ek, 'utf8')); } catch { /* ilk koşu */ }
  if (hazir) await p.evaluateOnNewDocument((h) => { try { if (localStorage.getItem('olcum') !== '2') { for (const k in h) localStorage.setItem(k, h[k]); localStorage.setItem('olcum', '2'); } } catch {} }, hazir);
  await p.goto(KOK, { waitUntil: 'domcontentloaded' }); await menu(); p.acilis = [Date.now() - t0]; if (hazir) return { b, p };
  await p.evaluate((k) => { const g = EQ.Game, s = g.newSave(); Object.assign(s, { ad: 'Ada', look: 'bozkir', tut: true, kamN: true, kam: 0, lvl: 40, q: 60, qid: '', pos: [2, 14], tutor: 1, son: 0 }); s.qid = 'k5_haber'; s.inv = [{ u: 1, id: 'demir_kilic', up: 0 }, { u: 2, id: 'demir_zirh', up: 0 }, { u: 3, id: 'demir_migfer', up: 0 }]; s.eq = { weapon: 1, chest: 2, head: 3 }; delete k.say; delete k.sessiz; Object.assign(s, k); g.writeSlot(0, s); }, { ...kayit });
  writeFileSync(ek, JSON.stringify(await p.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k !== 'eq-gpu-mola')))));
  const t1 = Date.now(); await p.reload({ waitUntil: 'domcontentloaded' }); await menu(); p.acilis.push(Date.now() - t1); return { b, p };
}
// belirli: iki koşu birebir aynı olsun diye oyun döngüsü hiç kendi başına adım atmadan durdurulur
export async function gir(p, sur = 4000, belirli = false) {
  if (belirli) await p.evaluate(() => { __O.sabit = 1; EQ.G.manual = true; });
  await p.evaluate(() => document.getElementById('muhur').click()); await bekle(1800); await p.evaluate(() => document.getElementById('cont').click());
  await p.waitForFunction(() => EQ.G.mode === 'play', { timeout: 60000 }); await bekle(sur); if (belirli) await p.waitForNetworkIdle({ idleTime: 5000, timeout: 60000 }).catch(() => {});
}
// Sahneyi sabitle: döngü durur, saat elle ilerler, dünya aynı tohumla baştan kurulur
export const sabitle = (p, o = {}) => p.evaluate((o) => {
  const { G, Game, UI } = EQ, D = G.P; G.manual = true; UI.close(); G.paused = false; document.getElementById('notes')?.remove(); // açık pencere ölçümü ve ekran görüntüsünü örtmesin
  __O.sabit = 0; __O.tohum = o.tohum || 7; __O.dur(); const s = JSON.parse(JSON.stringify(G.S)); s.pos = o.yer || [2, 14]; s.hp = 1e9; s.tod = 0.3; Game.start(s); G.time = 100; D.inv = 0; if (!document.getElementById('panel').hidden || G.paused) throw new Error('pencere açık kaldı');
  window.KARE = (i, f) => { __O.sanal += 1000 / 60; f?.(i); Game.step(1 / 60); };
  window.CIZ = () => { Game.render(1 / 60); UI.frame(1 / 60); };
}, o);
// Altmış yaratıklı kalabalık. Yer sabittir; yaratık türleri karışıktır
export const kalabalik = (p, n = 60, yer = null) => p.evaluate((n, yer) => {
  const { G } = EQ, P = G.P; if (yer) [P.x, P.z] = yer; else { let b = null, bk = 1e9; for (const e of G.mobs) if (!e.c.big && e.st !== 'dead' && !e.minion) { const u = Math.hypot(e.hx - 45, e.hz - 45); if (u < bk) { bk = u; b = e; } } P.x = b.hx + 4; P.z = b.hz; } window.YER = [P.x, P.z];
  const K = ['wolf', 'boar', 'scout', 'skel', 'spider', 'imp']; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 3 + i * 0.16; G.spawn(K[i % 6], 40, P.x + Math.cos(a) * r, P.z + Math.sin(a) * r); }
}, n, yer);
// Odada üç arkadaş varmış gibi: ortak yaratık hesabı ve giden iletiler gerçek kodla çalışır, sunucu gerekmez
export const oda = (p) => p.evaluate(async () => { const O = await import('./js/ortak.js'), P = EQ.G.P, L = [2, 3, 4].map((id) => ({ id, var: 1, yer: EQ.G.S.yer ? 1 : 0, gel: performance.now(), x: P.x + id * 2 - 6, z: P.z + 4, s: 'i', can: 80 })); O.bagla(() => 1, L); window.__oda = (i) => { for (const u of L) { u.gel = performance.now(); u.x = EQ.G.P.x + Math.cos(i * 0.02 + u.id) * 5; u.z = EQ.G.P.z + Math.sin(i * 0.02 + u.id) * 5; } O.kare(); if (i % 6 === 0) window.__ileti = O.paket(); }; });
// Arkada hazırlanan orta ayrıntı ağları bitene kadar bekler (eski sürümde yoktur)
export const hazirla = async (p) => { const kare = () => p.evaluate(() => { const b = __O.bos; __O.bos = 1; for (let i = 0; i < 8; i++) { __O.sanal += 17; EQ.Game.step(1 / 60); EQ.Game.render(1 / 60); } __O.bos = b; }); for (let t = 0; t < 3; t++) { await kare(); await p.evaluate(async () => { try { const m = await import('./js/ufalt.js'); for (let i = 0; i < 300 && !m.bosta(); i++) await new Promise((r) => setTimeout(r, 50)); } catch { /* bu sürümde yok */ } }); } await kare(); };
// Kart taklidinin (gpu-process) harcadığı işlemci süresi, ms. Makine paylaşılırken duvar saatinden çok daha kararlıdır
export function kartSuresi(b) {
  const kok = b.process().pid, L = readdirSync('/proc').filter((k) => /^\d+$/.test(k)), ata = {}; for (const k of L) try { const t = readFileSync(`/proc/${k}/stat`, 'utf8'), a = t.slice(t.lastIndexOf(')') + 2).split(' '); ata[k] = [+a[1], +a[11] + +a[12]]; } catch { /* bitmiş süreç */ }
  const benim = (k) => { for (let i = 0; i < 12 && ata[k]; i++) { if (+k === kok) return true; k = ata[k][0]; } return false; }; for (const k of L) try { if (ata[k] && benim(k) && readFileSync(`/proc/${k}/cmdline`, 'utf8').includes('--type=gpu-process')) return ata[k][1] * 10; } catch { /* bitmiş süreç */ } return 0;
}
export const DOVUS = `EQ.G.P.inv=0;EQ.G.P.hp=EQ.G.P.max;EQ.G.P.en=100;for(const e of EQ.G.enemies)if(e.minion&&e.st!=='dead')e.hp=e.max;if(i%27===0)EQ.Game.press(['atk','atk','atk','heavy','spin','bash'][(i/27|0)%6]);`;
export const YURU = `EQ.G.P.inv=9;{const a=i*0.0067;EQ.G.P.x+=Math.cos(a)*0.08;EQ.G.P.z+=Math.sin(a)*0.08}`;
export const orta = (L, q = 0.5) => { const s = [...L].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, (s.length * q) | 0)] : 0; };
export const kisa = (n, k = 2) => +n.toFixed(k);
