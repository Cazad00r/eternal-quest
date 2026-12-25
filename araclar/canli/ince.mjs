// 2048'lik kaplamaların en ince katını ayrı dosyaya alır: insan/<ad>.k küçülür, insan/ince/<ad>.d arkada iner. node ince.mjs <insan klasörü> [ad…]
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'; import { gzipSync, gunzipSync } from 'node:zlib';
const [d, ...L] = process.argv.slice(2); mkdirSync(d + '/ince', { recursive: true }); let a = 0, b = 0;
for (const k of L.length ? L : readdirSync(d).filter((f) => f.endsWith('.k')).map((f) => f.slice(0, -2))) {
  const z = gunzipSync(readFileSync(`${d}/${k}.k`)), n = z.readUInt32LE(0), h = JSON.parse(z.subarray(4, 4 + n)), D = z.subarray(4 + n); if (!h.tex || h.tex[1] < 2048 || h.ince || !h.kemik || h.yeni) continue; const [at, W, H, m] = h.tex, bl = (i) => Math.max(1, ((W >> i) + 3) >> 2) * Math.max(1, ((H >> i) + 3) >> 2);
  let N = 0; for (let i = 0; i < m; i++) N += bl(i); const u = bl(0), A = D.subarray(at, at + N * 4), B = D.subarray(at + N * 4, at + N * 8); if (at + N * 8 !== D.length) throw new Error(k + ' kaplama sonda değil');
  const yaz = (f, h, P) => { const j = Buffer.from(JSON.stringify(h)), s = Buffer.alloc(4); s.writeUInt32LE(j.length); const o = gzipSync(Buffer.concat([s, j, ...P]), { level: 9 }); writeFileSync(f, o); return o.length; };
  a += yaz(`${d}/${k}.k`, { ...h, tex: [at, W >> 1, H >> 1, m - 1], ince: [W, H] }, [D.subarray(0, at), A.subarray(u * 4), B.subarray(u * 4)]); b += yaz(`${d}/ince/${k}.d`, { tex: [0, W, H, m] }, [A, B]);
} console.log('ana', a / 1e6, 'ince', b / 1e6);
