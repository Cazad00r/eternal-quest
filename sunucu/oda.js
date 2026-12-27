// Asterra çevrim içi sunucusu (Cloudflare Workers + Durable Objects).
// Her oda bir Durable Object'tir. Sunucu oyuncuları birbirine bağlar, gelen veriyi denetler ve ötekilere iletir;
// kayıtları, eşyaları ya da kişisel bilgileri saklamaz. Boş kalan oda yarım saat sonra silinir.
import { DurableObject } from 'cloudflare:workers';
import { Hesap, hesapYolu, jetonDogrula, jetonlu } from './hesap.js';
import { Yonetim, bilgiYolu, yonetimYolu } from './yonetim.js';
export { Hesap, Yonetim };

const SINIR = 4, SURUM = 1;
const HARF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', KOD = /^[A-HJKMNP-Z2-9]{5}$/, BOS_SURE = 30 * 60e3, SESSIZ = 45e3;
const DURUM = new Set(['i', 'a', 'k', 'b', 'd', 's', 'u', 'y', 'h', 'o']); // bekleme, saldırı, kaçınma, blok, darbe, dönüş, nihai, yetenek, isabet, ölü
const YUVA = ['weapon', 'shield', 'head', 'chest', 'boots', 'glove', 'neck', 'pel'];

const sayi = (v, a, b) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : null);
const kimlik = (v, n = 32) => (typeof v === 'string' && v.length <= n && /^[a-zA-Z0-9_-]+$/.test(v) ? v : null);

// Oyuncunun tanıtımı: yalnız bilinen alanlar geçer
function tanit(o) {
  if (!o || typeof o !== 'object') return null;
  const ad = typeof o.ad === 'string' ? [...o.ad.normalize('NFC').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 14).join('') : '';
  const look = kimlik(o.look, 16), eq = {}; if (!look) return null;
  if (o.eq && typeof o.eq === 'object') for (const y of YUVA) { const v = kimlik(o.eq[y]); if (v) eq[y] = v; }
  return { ad: ad || 'Adsız', look, renk: Math.round(sayi(o.renk, 0, 20) ?? 0), lvl: Math.round(sayi(o.lvl, 1, 999) ?? 1), at: Math.round(sayi(o.at, 0, 9) ?? 0), yer: o.yer === 1 ? 1 : 0, eq };
}
// Konum: [zaman, x, z, yön, durum, hamle sırası, hamle türü, can %, atta mı, hız x, hız z]. Eski sürümler hız göndermez
function konum(p) {
  if (!Array.isArray(p) || (p.length !== 9 && p.length !== 11) || !DURUM.has(p[4])) return null;
  const r = [sayi(p[0], 0, 1e13), sayi(p[1], -2000, 2000), sayi(p[2], -2000, 2000), sayi(p[3], -1000, 1000), p[4], sayi(p[5], 0, 1e9), sayi(p[6], 0, 9), sayi(p[7], 0, 100), p[8] ? 1 : 0]; if (p.length === 11) r.push(sayi(p[9], -40, 40), sayi(p[10], -40, 40));
  return r.includes(null) ? null : r;
}

// Ortak yaratık satırları (js/ortak.js): kısa sayı ve yazı dizileri. İçeriği alan telefon yorumlar, burada yalnız biçim ve boy denetlenir
const EK = { y: [24, 16], m: [24, 14], v: [24, 12], h: [16, 18], a: [12, 6] }, HUCRE = /^[\p{L}\p{N} ,.'#_-]{0,48}$/u;
function ekler(m, o) { for (const k in EK) { const L = m[k]; if (!Array.isArray(L)) continue; const [n, w] = EK[k], T = []; for (const r of L) { if (T.length >= n) break; if (Array.isArray(r) && r.length && r.length <= w && r.every((v) => (typeof v === 'number' ? Number.isFinite(v) && Math.abs(v) < 1e10 : typeof v === 'string' && HUCRE.test(v)))) T.push(r); } if (T.length) o[k] = T; } return o; }

export class Oda extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.son = new Map(); this.hiz = new WeakMap(); this.gorul = new WeakMap();
    // Nabız yanıtı odayı uyandırmadan verilir, ücretsiz süreyi harcamaz
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'o'));
  }

  async kur(kod) { if (await this.ctx.storage.get('kur')) return false; await this.ctx.storage.put({ kur: Date.now(), kod }); await this.ctx.storage.setAlarm(Date.now() + BOS_SURE); return true; }

  icerdekiler(haric) { const L = []; for (const ws of this.ctx.getWebSockets()) { if (ws === haric || ws.readyState !== WebSocket.OPEN) continue; const a = ws.deserializeAttachment(); if (a?.id) L.push([ws, a]); } return L; }
  yay(m, haric) { const t = JSON.stringify(m); for (const [ws] of this.icerdekiler(haric)) try { ws.send(t); } catch { /* kapanıyor */ } }
  reddet(ws, kod, neden) { try { ws.send(JSON.stringify({ t: 'hata', neden })); ws.close(kod, neden); } catch { /* zaten kapalı */ } }
  sonIz(ws, a) { return Math.max(a.gir || 0, this.gorul.get(ws) || 0, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() || 0); }

  async fetch() {
    const { 0: uc, 1: ws } = new WebSocketPair();
    if (this.ctx.getWebSockets().length >= SINIR * 3) { ws.accept(); this.reddet(ws, 4003, 'dolu'); return new Response(null, { status: 101, webSocket: uc }); }
    if (!(await this.ctx.storage.get('kur'))) { ws.accept(); this.reddet(ws, 4004, 'yok'); return new Response(null, { status: 101, webSocket: uc }); }
    this.ctx.acceptWebSocket(ws); return new Response(null, { status: 101, webSocket: uc });
  }

  async webSocketMessage(ws, veri) {
    if (typeof veri !== 'string' || veri.length > 9000) return this.reddet(ws, 4008, 'gecersiz');
    // Saniyede 40'tan fazla ileti atılır, 120'yi geçen bağlantı kapatılır
    const n = Date.now(), h = this.hiz.get(ws) || { t: n, n: 0 }; if (n - h.t > 1000) { h.t = n; h.n = 0; } h.n++; this.hiz.set(ws, h); this.gorul.set(ws, n); if (h.n > 120) return this.reddet(ws, 4008, 'hizli'); if (h.n > 40) return;
    let m; try { m = JSON.parse(veri); } catch { return; } const a = ws.deserializeAttachment(); if (!m || typeof m !== 'object') return;
    if (m.t === 'gir') return a?.id ? undefined : this.gir(ws, m); if (!a?.id) return;
    if (m.t === 'd') { const p = konum(m.p); if (!p) return; this.son.set(a.id, p); return this.yay(ekler(m, { t: 'd', id: a.id, p }), ws); }
    if (m.t === 'e') { const n = kimlik(m.n, 4); if (n) for (const [e, b] of this.icerdekiler(ws)) if (b.id === m.kime) try { e.send(JSON.stringify({ t: 'e', id: a.id, n })); } catch { /* kapanıyor */ } return; }
    if (m.t === 'k') { const o = tanit(m.o); if (!o) return; ws.serializeAttachment({ ...a, o }); return this.yay({ t: 'k', id: a.id, o }, ws); }
    if (m.t === 's') { const i = sayi(m.i, 0, 31); if (i !== null) this.yay({ t: 's', id: a.id, i: Math.round(i) }, ws); }
  }

  async gir(ws, m) {
    if (m.v !== SURUM) return this.reddet(ws, 4009, 'surum'); const o = tanit(m.o), kim = kimlik(m.kim, 40); if (!o || !kim) return this.reddet(ws, 4008, 'gecersiz');
    // Hesabı olan oyuncunun kimliği doğrulanır: arkadaş listesi ve uzaklaştırma buna dayanır. Hesap yanıt vermezse oyuncu yine de girer
    let hes = null; if (m.j) { try { hes = await jetonDogrula(m.j, this.env); } catch { hes = null; } if (hes?.engel) return this.reddet(ws, 4010, 'engel'); if (ws.readyState !== WebSocket.OPEN) return; }
    let L = this.icerdekiler(ws), id = 0;
    // Aynı cihaz kopup döndüyse eski bağlantının yerini alır
    for (const [e, a] of L) if (a.kim === kim) { id = a.id; this.cikar(e, 4001, 'yenilendi'); } L = L.filter(([, a]) => a.id !== id);
    // Oda doluysa uzun süredir ses vermeyen bağlantı yerini bırakır
    if (!id && L.length >= SINIR) for (const [e, a] of L) if (Date.now() - this.sonIz(e, a) > SESSIZ) { this.cikar(e, 4002, 'sessiz'); this.son.delete(a.id); this.yay({ t: 'gitti', id: a.id }, ws); }
    L = this.icerdekiler(ws).filter(([, a]) => a.id !== id); if (L.length >= SINIR) return this.reddet(ws, 4003, 'dolu');
    if (!id) { const D = new Set(L.map(([, a]) => a.id)); id = 1; while (D.has(id)) id++; this.son.delete(id); }
    ws.serializeAttachment({ id, kim, o, gir: Date.now(), ...(hes ? { h: hes.kim } : {}) });
    ws.send(JSON.stringify({ t: 'hos', id, sinir: SINIR, L: L.map(([, a]) => ({ id: a.id, o: a.o, p: this.son.get(a.id) || null })) })); this.yay({ t: 'geldi', id, o }, ws); await this.ctx.storage.deleteAlarm();
    if (hes) this.ctx.waitUntil(this.tanistir(hes, o, L).catch(() => {}));
  }
  hesap(kim) { return this.env.HESAP.get(this.env.HESAP.idFromName(kim)); }
  // Birlikte oynayanlar birbirinin arkadaş listesine girer
  async tanistir(hes, o, L) { await this.hesap(hes.kim).odada(await this.ctx.storage.get('kod'), o.ad, o.lvl); for (const [, a] of L) if (a.h && a.h !== hes.kim) { const q = this.hesap(a.h); await q.dostEkle(hes.kim, hes.ad); await this.hesap(hes.kim).dostEkle(a.h, a.h); } }
  uzaklastir(kim) { for (const [ws, a] of this.icerdekiler()) if (a.h === kim) { this.cikar(ws, 4010, 'engel'); this.son.delete(a.id); this.yay({ t: 'gitti', id: a.id }, ws); } }
  cikar(ws, kod, neden) { const a = ws.deserializeAttachment(); ws.serializeAttachment({ ...a, id: 0 }); try { ws.close(kod, neden); } catch { /* zaten kapalı */ } }

  async ayril(ws) {
    const a = ws.deserializeAttachment(); if (a?.id) { ws.serializeAttachment({ ...a, id: 0 }); this.son.delete(a.id); this.yay({ t: 'gitti', id: a.id }, ws); if (a.h && !this.icerdekiler(ws).some(([, b]) => b.h === a.h)) this.ctx.waitUntil(this.hesap(a.h).odada('').catch(() => {})); }
    if (!this.icerdekiler(ws).length) await this.ctx.storage.setAlarm(Date.now() + BOS_SURE);
  }
  async webSocketClose(ws, kod) { await this.ayril(ws); try { ws.close(kod === 1005 || kod === 1006 ? 1000 : kod); } catch { /* zaten kapalı */ } }
  async webSocketError(ws) { await this.ayril(ws); }
  async alarm() { if (this.icerdekiler().length) return; for (const ws of this.ctx.getWebSockets()) try { ws.close(4004, 'yok'); } catch { /* zaten kapalı */ } await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
}

// Yalnız oyunun kendi adreslerinden gelen istekler kabul edilir; başka siteler ücretsiz payı harcayamaz
const IZIN = new Set(['https://cazad00r.github.io', 'capacitor://localhost', 'https://localhost', 'http://localhost']);
const izinli = (kaynak, kendi) => { if (!kaynak) return false; if (kaynak === kendi || IZIN.has(kaynak)) return true; try { const u = new URL(kaynak); return u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1'); } catch { return false; } };
const yeniKod = () => { const b = crypto.getRandomValues(new Uint8Array(24)); let s = ''; for (const x of b) if (s.length < 5 && x < 248) s += HARF[x % 31]; return s; };
const kuran = new Map(); // adres başına dakikada en çok 12 oda
const cok = (ip) => { const n = Date.now(); if (kuran.size > 2000) kuran.clear(); const k = kuran.get(ip); if (!k || n - k.t > 60e3) { kuran.set(ip, { t: n, n: 1 }); return false; } return ++k.n > 12; };

export default {
  async fetch(istek, env) {
    const u = new URL(istek.url), kaynak = istek.headers.get('Origin'), tamam = izinli(kaynak, u.origin), bas = { 'Cache-Control': 'no-store', Vary: 'Origin', ...(tamam ? { 'Access-Control-Allow-Origin': kaynak } : {}) }, yanit = (o, status = 200, ek = {}) => (o instanceof ArrayBuffer ? new Response(o, { status, headers: { ...bas, ...ek, 'Content-Type': 'application/octet-stream', 'Access-Control-Expose-Headers': 'X-Rev' } }) : Response.json(o, { status, headers: { ...bas, ...ek } }));
    if (u.pathname === '/saglik') return yanit({ tamam: true, oyun: 'Asterra', surum: SURUM });
    if (u.pathname === '/bilgi') return tamam ? bilgiYolu(env, yanit) : yanit({ hata: 'izin' }, 403);
    if (u.pathname.startsWith('/hesap/') || u.pathname.startsWith('/yonetim/')) {
      if (!tamam) return yanit({ hata: 'izin' }, 403); if (istek.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...bas, 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400' } });
      return u.pathname.startsWith('/yonetim/') ? yonetimYolu(istek, env, u, yanit, jetonlu) : hesapYolu(istek, env, u, yanit);
    }
    if (u.pathname === '/oda' || u.pathname.startsWith('/oda/')) {
      if (!tamam) return yanit({ hata: 'izin' }, 403);
      if (istek.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...bas, 'Access-Control-Allow-Methods': 'POST' } });
      if (u.pathname === '/oda') {
        if (istek.method !== 'POST') return yanit({ hata: 'yontem' }, 405); if (cok(istek.headers.get('CF-Connecting-IP') || '')) return yanit({ hata: 'cok' }, 429);
        for (let i = 0; i < 6; i++) { const kod = yeniKod(); if (KOD.test(kod) && await env.ODA.get(env.ODA.idFromName(kod)).kur(kod)) return yanit({ kod }); } return yanit({ hata: 'kod' }, 503);
      }
      const kod = u.pathname.slice(5).toUpperCase(); if (!KOD.test(kod)) return yanit({ hata: 'kod' }, 400); if (istek.headers.get('Upgrade') !== 'websocket') return yanit({ hata: 'yontem' }, 426);
      return env.ODA.get(env.ODA.idFromName(kod)).fetch(istek);
    }
    return yanit({ hata: 'yok' }, 404);
  },
};
