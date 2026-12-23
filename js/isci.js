// Ayrı işlemci çekirdeği: model dosyalarını oyun akarken açar, sonucu kopyalamadan geri verir.
import { ac } from './paket.js';
onmessage = async ({ data: [id, z, kind, yalniz] }) => {
  try { const D = await ac(z, kind, yalniz), S = new Set(); for (const k in D) if (ArrayBuffer.isView(D[k])) S.add(D[k].buffer); for (const m of D.mips) S.add(m.data.buffer); for (const f in D.F || {}) S.add(D.F[f].G.buffer); postMessage([id, D], [...S]); } catch (e) { postMessage([id, null, String(e)]); }
};
