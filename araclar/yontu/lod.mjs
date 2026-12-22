import { readFileSync, writeFileSync } from 'fs'; import { MeshoptSimplifier as S } from './mo/package/meshopt_simplifier.js';
await S.ready; const [,, f, ...N] = process.argv, rd = (n, T) => { const b = readFileSync(`/tmp/glb/${f}.${n}`); return new T(b.buffer, b.byteOffset, b.byteLength / T.BYTES_PER_ELEMENT); };
const P = rd('p', Float32Array).slice(), A = rd('a', Float32Array).slice(); let I = rd('i', Uint32Array).slice(); const k = A.length / (P.length / 3), W = [1.2, 1.2, .35, .35, .35].slice(0, k);
for (const [q, n] of N.entries()) { const [J, e] = S.simplifyWithAttributes(I, P, 3, A, k, W, null, +n * 3, 0.2, []); console.log(f, n, J.length / 3, e.toFixed(5)); I = J; writeFileSync(`/tmp/glb/${f}.l${q}`, Buffer.from(J.buffer, J.byteOffset, J.byteLength)); }
