// Dosya indirme: bağlantı kopar ya da takılırsa beklemede kalmaz. Veri aktıkça süre yenilenir, yalnız hiç veri gelmeyen istek kesilip baştan istenir;
// yavaş ama süren indirme kesilmez. İnternet yoksa gelmesi beklenir
export const ag = { acik: 0, son: 0 };
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const cevrimici = () => (navigator.onLine === false ? Promise.race([new Promise((r) => addEventListener('online', r, { once: true })), bekle(20000)]) : null);
export async function indir(url, tur = 'veri', kez = 4) {
  ag.acik++; ag.son ||= Date.now(); try {
    for (let i = 0; ; i++) {
      const k = new AbortController(); let t = 0; const kur = () => { clearTimeout(t); t = setTimeout(() => k.abort(), 15000 + 5000 * i); }; kur();
      try {
        const r = await fetch(url, { signal: k.signal, ...(i ? { cache: 'reload' } : {}) }); if (!r.ok) throw new Error(url + ' ' + r.status); const o = r.body?.getReader?.(), P = []; let n = 0; if (!o) return tur === 'veri' ? await r.arrayBuffer() : await r.blob();
        for (;;) { const { done, value } = await o.read(); if (done) break; kur(); ag.son = Date.now(); P.push(value); n += value.length; }
        if (tur !== 'veri') return new Blob(P, { type: r.headers.get('Content-Type') || '' }); if (P.length === 1 && P[0].byteLength === P[0].buffer.byteLength) return P[0].buffer; const b = new Uint8Array(n); let q = 0; for (const p of P) { b.set(p, q); q += p.length; } return b.buffer;
      } catch (e) { if (i >= kez - 1) throw e; await cevrimici(); await bekle(500 * (i + 1)); } finally { clearTimeout(t); }
    }
  } finally { if (!--ag.acik) ag.son = 0; }
}
