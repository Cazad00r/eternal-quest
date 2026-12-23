// Yayından önce çalıştır: node araclar/surum.mjs
// Oyun dosyalarını listeler, içeriklerinden sürüm özeti çıkarır ve sw.js dosyasına yazar.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const kok = new URL('..', import.meta.url).pathname, uz = /\.(js|css|woff2|png|webp|m)$/, eski = /^(icon-|apple-touch)/; // eski simgeler önbelleğe girmez
const L = ['index.html', 'manifest.webmanifest', ...['css', 'doku', 'fonts', 'icons', 'insan', 'insan/yuz', 'js', 'logo', 'vendor'].flatMap((d) => readdirSync(kok + d).filter((f) => uz.test(f) && !eski.test(f)).sort().map((f) => `${d}/${f}`))];
// Bütün kod dosyaları sayfa açılır açılmaz birlikte istenir; içe aktarma zinciri sırayla beklenmez
{ const f = kok + 'index.html', on = [...readdirSync(kok + 'js').filter((k) => k.endsWith('.js')).sort().map((k) => 'js/' + k), 'vendor/three.module.min.js'].map((k) => `<link rel="modulepreload" href="${k}">`).join(''); writeFileSync(f, readFileSync(f, 'utf8').replace(/<!--on-->.*?<!--\/on-->\n|(?=<link rel="stylesheet" href="css\/fonts\.css">)/s, `<!--on-->${on}<!--/on-->\n`)); }
const h = createHash('sha256'); for (const f of L) h.update(f).update(readFileSync(kok + f)); const s = h.digest('hex').slice(0, 12);
const S = readdirSync(kok + 'ses').filter((f) => /\.(mp3|json)$/.test(f)).sort().map((f) => `ses/${f}`), hs = createHash('sha256'); for (const f of S) hs.update(f).update(readFileSync(kok + f)); const ss = hs.digest('hex').slice(0, 12);
const w = readFileSync(kok + 'sw.js', 'utf8').replace(/^const SURUM = .*$/m, `const SURUM = '${s}';`).replace(/^const DOSYALAR = .*$/m, `const DOSYALAR = ${JSON.stringify(Object.fromEntries(L.map((f) => [f === 'index.html' ? './' : f, createHash('sha256').update(readFileSync(kok + f)).digest('hex').slice(0, 8)])))};`).replace(/^const SESSURUM = .*$/m, `const SESSURUM = '${ss}';`).replace(/^const SESLER = .*$/m, `const SESLER = ${JSON.stringify(S)};`);
writeFileSync(kok + 'sw.js', w); console.log(s, L.length, 'dosya', ss, S.length, 'ses');
