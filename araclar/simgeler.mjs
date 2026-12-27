// Eşya simgelerini önceden çizip doku/simge.json dosyasına yazar; oyun onları telefonda çizmek zorunda kalmaz.
// Eşyaların görünüşü değişince ya da yeni eşya eklenince çalıştırılır, ardından araclar/surum.mjs çalıştırılır.
// Gerekenler: Chrome, puppeteer-core ve 8000 kapısında oyun (python3 -m http.server 8000)
import { writeFileSync } from 'node:fs';
const { default: P } = await import(process.env.PUPPETEER || 'puppeteer-core');
const b = await P.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', protocolTimeout: 600000, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server', '--mute-audio'] });
const p = await b.newPage(); await p.setRequestInterception(true); p.on('request', (r) => (r.url().includes('/doku/simge.json') ? r.respond({ status: 404, body: '' }) : r.continue()));
await p.goto(process.env.OYUN || 'http://localhost:8000/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.EQ && !document.getElementById('bas').hidden, { timeout: 280000, polling: 500 });
const L = await p.evaluate(async () => {
  const D = await import('./js/data.js'), G = EQ.Game, o = {}; for (const id of [...Object.keys(D.ITEMS), ...Object.keys(D.MATS)]) {
    const m = new Image(); m.src = G.icon(id); await m.decode(); const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); o[id] = c.toDataURL('image/webp', 0.9);
  } return o;
});
await b.close(); const t = JSON.stringify(L); if (!Object.values(L).every((v) => v.startsWith('data:image/webp'))) throw new Error('webp yazılamadı'); writeFileSync(new URL('../doku/simge.json', import.meta.url), t); console.log(Object.keys(L).length, 'simge', (t.length / 1024).toFixed(0) + ' KB'); process.exit(0);
