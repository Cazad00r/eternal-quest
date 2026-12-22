// Yayından önce çalıştır: node araclar/surum.mjs
// Oyun dosyalarını listeler, içeriklerinden sürüm özeti çıkarır ve sw.js dosyasına yazar.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const kok = new URL('..', import.meta.url).pathname, uz = /\.(js|css|woff2|png)$/;
const L = ['index.html', 'manifest.webmanifest', ...['css', 'fonts', 'icons', 'js', 'vendor'].flatMap((d) => readdirSync(kok + d).filter((f) => uz.test(f)).sort().map((f) => `${d}/${f}`))];
const h = createHash('sha256'); for (const f of L) h.update(f).update(readFileSync(kok + f)); const s = h.digest('hex').slice(0, 12);
const w = readFileSync(kok + 'sw.js', 'utf8').replace(/^const SURUM = .*$/m, `const SURUM = '${s}';`).replace(/^const DOSYALAR = .*$/m, `const DOSYALAR = ${JSON.stringify(['./', ...L.slice(1)])};`);
writeFileSync(kok + 'sw.js', w); console.log(s, L.length, 'dosya');
