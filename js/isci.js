// Ayrı işlemci çekirdeği: model dosyalarını oyun akarken açar, sonucu kopyalamadan geri verir.
import { ac, acy, acCanli } from './paket.js';
onmessage = async ({ data: [id, z, kind, yalniz, yeni] }) => {
  try { const D = await (yeni === 'c' ? acCanli : yeni ? acy : ac)(z, kind, yalniz), S = new Set(); for (const k in D) if (ArrayBuffer.isView(D[k])) S.add(D[k].buffer); for (const m of D.mips) S.add(m.data.buffer); if (D.ek) S.add(D.ek.buffer); for (const a in D.klip || {}) S.add(D.klip[a].q.buffer).add(D.klip[a].r.buffer); for (const g of ['G', 'K']) for (const k in D[g] || {}) S.add(D[g][k].buffer); for (const f in D.F || {}) S.add(D.F[f].G.buffer); postMessage([id, D], [...S]); } catch (e) { postMessage([id, null, String(e)]); }
};
