// Yayından önce çalıştır: node araclar/surum.mjs
// Oyun dosyalarını listeler, içeriklerinden sürüm özeti çıkarır ve sw.js dosyasına yazar.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const kok = new URL('..', import.meta.url).pathname, uz = /\.(js|css|woff2|png|webp|m|k)$/, eski = /^(icon-|apple-touch)/; // eski simgeler önbelleğe girmez
const L = ['index.html', 'manifest.webmanifest', ...['css', 'doku', 'fonts', 'icons', 'insan', 'insan/yuz', 'js', 'logo', 'vendor'].flatMap((d) => readdirSync(kok + d).filter((f) => uz.test(f) && !eski.test(f)).sort().map((f) => `${d}/${f}`))];
// Bütün kod dosyaları sayfa açılır açılmaz birlikte istenir; içe aktarma zinciri sırayla beklenmez.
// Her dosyanın adresinde içeriğinin özeti vardır (importmap): tarayıcının önbelleği eski bir dosyayı yeni sürüme karıştıramaz
{ const f = kok + 'index.html', oz = (k) => createHash('sha256').update(readFileSync(kok + k)).digest('hex').slice(0, 8), J = [...readdirSync(kok + 'js').filter((k) => k.endsWith('.js')).sort().map((k) => 'js/' + k), 'vendor/three.module.min.js'], v = (k) => `${k}?v=${oz(k)}`;
  const on = `<script type="importmap">${JSON.stringify({ imports: Object.fromEntries(J.map((k) => ['./' + k, './' + v(k)])) })}</script>` + J.map((k) => `<link rel="modulepreload" href="${v(k)}">`).join('');
  writeFileSync(f, readFileSync(f, 'utf8').replace(/<!--on-->.*?<!--\/on-->\n/s, `<!--on-->${on}<!--/on-->\n`).replace(/(href|src)="((?:css|js)\/[\w-]+\.(?:css|js))(?:\?v=\w+)?"(?=>)/g, (m, a, k) => (m.includes('modulepreload') ? m : `${a}="${v(k)}"`))); }
const h = createHash('sha256'); for (const f of L) h.update(f).update(readFileSync(kok + f)); const s = h.digest('hex').slice(0, 12);
const S = readdirSync(kok + 'ses').filter((f) => /\.(mp3|json)$/.test(f)).sort().map((f) => `ses/${f}`), hs = createHash('sha256'); for (const f of S) hs.update(f).update(readFileSync(kok + f)); const ss = hs.digest('hex').slice(0, 12);
const hi = createHash('sha256'); for (const f of readdirSync(kok + 'insan/ince').sort()) hi.update(f).update(readFileSync(kok + 'insan/ince/' + f));
const w = readFileSync(kok + 'sw.js', 'utf8').replace(/^const INCESURUM = .*$/m, `const INCESURUM = '${hi.digest('hex').slice(0, 12)}';`).replace(/^const SURUM = .*$/m, `const SURUM = '${s}';`).replace(/^const DOSYALAR = .*$/m, `const DOSYALAR = ${JSON.stringify(Object.fromEntries(L.map((f) => [f === 'index.html' ? './' : f, createHash('sha256').update(readFileSync(kok + f)).digest('hex').slice(0, 8)])))};`).replace(/^const SESSURUM = .*$/m, `const SESSURUM = '${ss}';`).replace(/^const SESLER = .*$/m, `const SESLER = ${JSON.stringify(S)};`);
writeFileSync(kok + 'sw.js', w); console.log(s, L.length, 'dosya', ss, S.length, 'ses');
