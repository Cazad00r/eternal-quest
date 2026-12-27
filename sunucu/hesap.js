// Oyuncu hesabı ve buluttaki kayıtlar. Her hesap bir Durable Object'tir.
// Şifre buraya hiç gelmez: telefon onu 210 bin turla bir anahtara çevirir, burada o anahtarın da tuzlu özeti saklanır.
// E-posta ya da başka kişisel bilgi istenmez. Şifresini unutan, hesabı açarken aldığı kurtarma koduyla yenisini koyar.
import { DurableObject } from 'cloudflare:workers';
import { adKimligi } from '../js/kimlik.js';

const EN_KAYIT = 600 * 1024, EN_SAVASCI = 8, EN_OTURUM = 8, EN_YEDEK = 4, YEDEK_ARA = 20 * 60e3, KID = /^[a-z0-9]{8,24}$/, ANAHTAR = /^[A-Za-z0-9_-]{43}$/;
const kod64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), rasgele = (n) => kod64(crypto.getRandomValues(new Uint8Array(n)));
const ozet = async (t) => kod64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
// Anahtar zaten 256 bitlik ve telefonda gerildi; buradaki turlar veri tabanı sızarsa anahtarın doğrudan kullanılmasını önler
async function tuzla(anahtar, tuz) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(anahtar), 'PBKDF2', false, ['deriveBits']); return kod64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(tuz), iterations: 4000 }, k, 256)); }
const esit = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let f = 0; for (let i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i); return f === 0; };
const KH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', kurtarmaKodu = () => { let s = ''; while (s.length < 16) for (const x of crypto.getRandomValues(new Uint8Array(24))) if (s.length < 16 && x < 248) s += KH[x % 31]; return s; };
const say = (v, a, b) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : a; };
const yazi = (v, n) => (typeof v === 'string' ? [...v.normalize('NFC').replace(/[^\p{L}\p{N} _-]/gu, '')].slice(0, n).join('') : '');

const suren = (e) => (e && (!e.bit || e.bit > Date.now()) ? e : null); // süren uzaklaştırma

export class Hesap extends DurableObject {
  yonetim() { return this.env.YONETIM.get(this.env.YONETIM.idFromName('tek')); }
  baskasi(kim) { return this.env.HESAP.get(this.env.HESAP.idFromName(kim)); }
  al(k) { return this.ctx.storage.get(k); }
  koy(k, v) { return this.ctx.storage.put(k, v); }

  async ac(ad, anahtar, cihaz) {
    if (await this.al('hesap')) return { hata: 'alinmis' }; const tuz = rasgele(16), kod = kurtarmaKodu();
    await this.koy('hesap', { ad, tuz, sifre: await tuzla(anahtar, tuz), kurtar: await ozet(tuz + kod), an: Date.now() }); await this.koy('savasci', {}); this.ctx.waitUntil(this.yonetim().kaydet({ kim: adKimligi(ad), ad })); return { ad, jeton: await this.oturum(cihaz), kurtarma: kod };
  }
  async oturum(cihaz) { const g = rasgele(32), L = (await this.al('oturum')) || []; L.unshift({ h: await ozet(g), c: yazi(cihaz, 24), t: Date.now() }); await this.koy('oturum', L.slice(0, EN_OTURUM)); return g; }
  // Art arda yanlış denemede bekleme uzar: 8 yanlıştan sonra 1, 2, 4 ... en çok 30 dakika
  async bekle() { const k = await this.al('kilit'); return k?.son > Date.now() ? Math.ceil((k.son - Date.now()) / 1000) : 0; }
  async yanlis() { const k = (await this.al('kilit')) || { n: 0, son: 0 }; k.n++; if (k.n >= 8) k.son = Date.now() + Math.min(30, 2 ** (k.n - 8)) * 60e3; await this.koy('kilit', k); return { hata: 'yanlis' }; }

  async gir(anahtar, cihaz) {
    const h = await this.al('hesap'); if (!h) return { hata: 'yanlis' }; const b = await this.bekle(); if (b) return { hata: 'bekle', sn: b };
    if (!esit(await tuzla(anahtar, h.tuz), h.sifre)) return this.yanlis(); await this.ctx.storage.delete('kilit'); const e = suren(h.engel); if (e) return { hata: 'engel', neden: e.neden, bit: e.bit }; return { ad: h.ad, jeton: await this.oturum(cihaz) };
  }
  async kurtar(kod, anahtar, cihaz) {
    const h = await this.al('hesap'); if (!h) return { hata: 'yanlis' }; const b = await this.bekle(); if (b) return { hata: 'bekle', sn: b };
    if (!esit(await ozet(h.tuz + kod), h.kurtar)) return this.yanlis(); const e = suren(h.engel); if (e) return { hata: 'engel', neden: e.neden, bit: e.bit }; return this.yenile(h, anahtar, cihaz);
  }
  // Yeni şifre bütün eski oturumları kapatır ve yeni bir kurtarma kodu verir
  async yenile(h, anahtar, cihaz) { const tuz = rasgele(16), kod = kurtarmaKodu(); await this.koy('hesap', { ...h, tuz, sifre: await tuzla(anahtar, tuz), kurtar: await ozet(tuz + kod) }); await this.ctx.storage.delete(['oturum', 'kilit']); return { ad: h.ad, jeton: await this.oturum(cihaz), kurtarma: kod }; }
  async kim(gizli) { if (!gizli) return null; const L = (await this.al('oturum')) || [], h = await ozet(gizli), i = L.findIndex((o) => esit(o.h, h)); if (i < 0) return null; if (Date.now() - L[i].t > 864e5) { L[i].t = Date.now(); await this.koy('oturum', L); } return h; }

  // ---------- Oda, arkadaşlar ve yönetim (öteki nesneler çağırır) ----------
  async dogrula(gizli) { if (!(await this.kim(gizli))) return null; const a = await this.al('hesap'); return { kim: adKimligi(a.ad), ad: a.ad, engel: !!suren(a.engel) }; }
  async gorundu(ek) { const g = (await this.al('gor')) || {}; if (ek || Date.now() - (g.t || 0) > 100e3) await this.koy('gor', { ...g, ...ek, t: Date.now() }); }
  async odada(kod, sav, lvl) { const g = (await this.al('gor')) || {}; if (kod) return this.gorundu({ oda: kod, sav, lvl }); if (g.oda) await this.gorundu({ oda: '' }); }
  async dostEkle(kim, ad) { const D = (await this.al('dost')) || {}, L = Object.keys(D); if (!(await this.al('hesap'))) return; if (D[kim] && Date.now() - D[kim].t < 36e5) return; D[kim] = { ad, t: Date.now() }; if (L.length >= 60) delete D[L.sort((a, b) => D[a].t - D[b].t)[0]]; await this.koy('dost', D); }
  async dostSil(kim) { const D = (await this.al('dost')) || {}; if (D[kim]) { delete D[kim]; await this.koy('dost', D); } }
  /** Yalnız iki taraf da listesindeyse görünür */
  async gorun(isteyen) { const D = (await this.al('dost')) || {}, a = await this.al('hesap'); if (!a || !D[isteyen]) return null; const g = (await this.al('gor')) || {}; return { ad: a.ad, son: g.t || 0, oda: g.oda || '', sav: g.sav || '', lvl: g.lvl || 0 }; }
  async dostlar() { const D = (await this.al('dost')) || {}, ben = adKimligi((await this.al('hesap')).ad), K = Object.keys(D).sort((a, b) => D[b].t - D[a].t).slice(0, 24); const R = await Promise.all(K.map(async (k) => { try { const r = await this.baskasi(k).gorun(ben); return r && { kim: k, birlikte: D[k].t, ...r }; } catch { return null; } })); return R.filter(Boolean); }
  async incele() { const a = await this.al('hesap'); if (!a) return null; const l = await this.liste(), g = (await this.al('gor')) || {}; return { ...l, acilis: a.an, engel: suren(a.engel), son: g.t || 0, oda: g.oda || '', posta: (await this.al('posta')) || [], dost: Object.keys((await this.al('dost')) || {}).length }; }
  async engelle(neden, bit) { const a = await this.al('hesap'); if (!a) return false; if (neden === null) delete a.engel; else a.engel = { neden, bit, an: Date.now() }; await this.koy('hesap', a); const g = (await this.al('gor')) || {}; if (a.engel && g.oda) try { await this.env.ODA.get(this.env.ODA.idFromName(g.oda)).uzaklastir(adKimligi(a.ad)); } catch { /* oda kapanmış */ } return true; }
  async postaKoy(p) { if (!(await this.al('hesap'))) return false; const L = (await this.al('posta')) || []; L.push(p); await this.koy('posta', L.slice(-40)); return true; }

  async liste() { const h = await this.al('hesap'), s = (await this.al('savasci')) || {}; return { ad: h.ad, savasci: Object.entries(s).map(([kid, m]) => ({ kid, ...m, yedek: (m.yedek || []).map((y) => ({ n: y.n, an: y.an, lvl: y.lvl, sure: y.sure })) })) }; }
  async kayitAl(kid, yedek) { const m = ((await this.al('savasci')) || {})[kid]; if (!m) return null; const n = yedek ? m.yedek?.find((y) => y.n === yedek)?.n : m.rev; const v = n && (await this.al(`k:${kid}:${n}`)); return v ? { rev: n, veri: v } : null; }
  async kayitYaz(kid, taban, bilgi, veri) {
    const S = (await this.al('savasci')) || {}, m = S[kid]; if (!m && Object.keys(S).length >= EN_SAVASCI) return { hata: 'yer' }; if ((m?.rev || 0) !== taban) return { hata: 'cakisma', savasci: m ? { rev: m.rev, ad: m.ad, lvl: m.lvl, sure: m.sure, an: m.an, oz: m.oz } : null };
    const rev = (m?.rev || 0) + 1, simdi = Date.now(), yedek = [...(m?.yedek || [])], sil = [];
    // Eski kayıt hemen atılmaz: yirmi dakikada en çok bir yedek tutulur, en eskisi düşer
    if (m) { if (!yedek.length || simdi - yedek[0].an > YEDEK_ARA || bilgi.zorla) yedek.unshift({ n: m.rev, an: m.an, lvl: m.lvl, sure: m.sure }); else sil.push(`k:${kid}:${m.rev}`); while (yedek.length > EN_YEDEK) sil.push(`k:${kid}:${yedek.pop().n}`); }
    S[kid] = { rev, ad: yazi(bilgi.ad, 14), lvl: say(bilgi.lvl, 1, 999), sure: say(bilgi.sure, 0, 1e9), oz: yazi(bilgi.oz, 16), an: simdi, yedek }; await this.ctx.storage.put({ [`k:${kid}:${rev}`]: veri, savasci: S }); if (simdi - (this.habT || 0) > 600e3) { this.habT = simdi; const a = await this.al('hesap'); this.ctx.waitUntil(this.yonetim().kaydet({ kim: adKimligi(a.ad), ad: a.ad, sav: S[kid].ad, lvl: S[kid].lvl, sure: S[kid].sure })); } if (sil.length) await this.ctx.storage.delete(sil); return { rev, an: simdi };
  }
  async kayitSil(kid) { const S = (await this.al('savasci')) || {}, m = S[kid]; if (!m) return { tamam: true }; delete S[kid]; await this.koy('savasci', S); await this.ctx.storage.delete([`k:${kid}:${m.rev}`, ...(m.yedek || []).map((y) => `k:${kid}:${y.n}`)]); return { tamam: true }; }

  async fetch(istek) {
    const u = new URL(istek.url), yol = u.pathname.slice(6), y = (o, status = 200) => Response.json(o, { status }), hata = (r) => y(r, r.hata === 'bekle' ? 429 : r.hata === 'engel' ? 403 : r.hata === 'cakisma' ? 409 : r.hata === 'alinmis' ? 409 : r.hata === 'yer' ? 507 : 401), sonuc = (r) => (r.hata ? hata(r) : y(r));
    if (yol === '/ac' || yol === '/gir' || yol === '/kurtar') { const m = await istek.json(); return sonuc(yol === '/ac' ? await this.ac(m.ad, m.anahtar, m.cihaz) : yol === '/gir' ? await this.gir(m.anahtar, m.cihaz) : await this.kurtar(m.kod, m.anahtar, m.cihaz)); }
    const h = await this.kim(istek.headers.get('X-Gizli')); if (!h) return y({ hata: 'oturum' }, 401);
    { const e = suren((await this.al('hesap')).engel); if (e) return y({ hata: 'engel', neden: e.neden, bit: e.bit }, 403); }
    if (yol === '/ben') { await this.gorundu(); return y({ ...(await this.liste()), posta: (await this.al('posta')) || [] }); }
    if (yol === '/posta') { const m = await istek.json(), L = (await this.al('posta')) || []; await this.koy('posta', L.filter((p) => p.id !== m.id)); return y({ tamam: true }); }
    if (yol === '/dost' && istek.method === 'GET') return y({ L: await this.dostlar() });
    if (yol === '/dost') { const m = await istek.json(), k = adKimligi(m.kim), a = await this.al('hesap'); if (k) { await this.dostSil(k); await this.baskasi(k).dostSil(adKimligi(a.ad)); } return y({ tamam: true }); }
    if (yol === '/cik') { const L = (await this.al('oturum')) || []; await this.koy('oturum', L.filter((o) => o.h !== h)); return y({ tamam: true }); }
    if (yol === '/sifre') { const m = await istek.json(), a = await this.al('hesap'), b = await this.bekle(); if (b) return hata({ hata: 'bekle', sn: b }); if (!esit(await tuzla(m.eski, a.tuz), a.sifre)) return hata(await this.yanlis()); return y(await this.yenile(a, m.anahtar, m.cihaz)); }
    if (yol === '/kapat') { const m = await istek.json(), a = await this.al('hesap'), b = await this.bekle(); if (b) return hata({ hata: 'bekle', sn: b }); if (!esit(await tuzla(m.anahtar, a.tuz), a.sifre)) return hata(await this.yanlis()); for (const k of Object.keys((await this.al('dost')) || {})) await this.baskasi(k).dostSil(adKimligi(a.ad)); await this.yonetim().sil(adKimligi(a.ad)); await this.ctx.storage.deleteAll(); return y({ tamam: true }); }
    const kid = yol.startsWith('/kayit/') ? yol.slice(7) : ''; if (!KID.test(kid)) return y({ hata: 'yol' }, 404);
    if (istek.method === 'GET') { const r = await this.kayitAl(kid, say(u.searchParams.get('yedek'), 0, 1e9)); return r ? new Response(r.veri, { headers: { 'Content-Type': 'application/octet-stream', 'X-Rev': String(r.rev) } }) : y({ hata: 'yok' }, 404); }
    if (istek.method === 'DELETE') return y(await this.kayitSil(kid));
    if (istek.method === 'PUT') { const v = await istek.arrayBuffer(); if (v.byteLength < 20 || v.byteLength > EN_KAYIT) return y({ hata: 'boyut' }, 413); const q = u.searchParams; return sonuc(await this.kayitYaz(kid, say(q.get('taban'), 0, 1e9), { ad: q.get('ad') || '', lvl: q.get('lvl'), sure: q.get('sure'), oz: q.get('oz') || '', zorla: q.get('zorla') === '1' }, v)); }
    return y({ hata: 'yontem' }, 405);
  }
}

// Adres başına: saatte 10 yeni hesap, dakikada 20 giriş denemesi
const sayac = new Map(), asti = (k, n, sn) => { const t = Date.now(); if (sayac.size > 5000) sayac.clear(); const s = sayac.get(k); if (!s || t - s.t > sn * 1000) { sayac.set(k, { t, n: 1 }); return false; } return ++s.n > n; };
/** İstekteki oturumun hesabı: { kim, ad, engel } ya da null */
export async function jetonlu(istek, env) { return jetonDogrula((istek.headers.get('Authorization') || '').replace(/^Bearer /, ''), env); }
export async function jetonDogrula(j, env) { const [, kim, gizli] = /^([a-z0-9_]{3,16})\.([A-Za-z0-9_-]{43})$/.exec(typeof j === 'string' ? j : '') || []; return kim ? env.HESAP.get(env.HESAP.idFromName(kim)).dogrula(gizli) : null; }
export async function hesapYolu(istek, env, u, yanit) {
  const yol = u.pathname, ip = istek.headers.get('CF-Connecting-IP') || '', iletsene = (kim, r) => env.HESAP.get(env.HESAP.idFromName(kim)).fetch(r);
  if (yol === '/hesap/ac' || yol === '/hesap/gir' || yol === '/hesap/kurtar') {
    if (istek.method !== 'POST') return yanit({ hata: 'yontem' }, 405); if (yol === '/hesap/ac' ? asti('a' + ip, 10, 3600) : asti('g' + ip, 20, 60)) return yanit({ hata: 'bekle', sn: 60 }, 429); if (Number(istek.headers.get('Content-Length')) > 2000) return yanit({ hata: 'gecersiz' }, 413);
    let m; try { m = await istek.json(); } catch { return yanit({ hata: 'gecersiz' }, 400); } const kim = adKimligi(m?.ad); if (!kim) return yanit({ hata: 'ad' }, 400); if (!ANAHTAR.test(m.anahtar || '')) return yanit({ hata: 'gecersiz' }, 400);
    const kod = typeof m.kod === 'string' ? m.kod.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16) : ''; const r = await iletsene(kim, new Request(u.origin + yol, { method: 'POST', body: JSON.stringify({ ad: m.ad.normalize('NFC').trim(), anahtar: m.anahtar, cihaz: m.cihaz, kod }) })), o = await r.json(); if (o.jeton) o.jeton = kim + '.' + o.jeton; return yanit(o, r.status);
  }
  const [, kim, gizli] = /^Bearer ([a-z0-9_]{3,16})\.([A-Za-z0-9_-]{43})$/.exec(istek.headers.get('Authorization') || '') || []; if (!kim) return yanit({ hata: 'oturum' }, 401);
  if (yol === '/hesap/sifre' || yol === '/hesap/kapat') { if (asti('g' + ip, 20, 60)) return yanit({ hata: 'bekle', sn: 60 }, 429); let m; try { m = await istek.json(); } catch { return yanit({ hata: 'gecersiz' }, 400); } if (!ANAHTAR.test(m?.anahtar || '') || (yol === '/hesap/sifre' && !ANAHTAR.test(m.eski || ''))) return yanit({ hata: 'gecersiz' }, 400); const r = await iletsene(kim, new Request(u.origin + yol, { method: 'POST', body: JSON.stringify(m), headers: { 'X-Gizli': gizli } })), o = await r.json(); if (o.jeton) o.jeton = kim + '.' + o.jeton; return yanit(o, r.status); }
  if (Number(istek.headers.get('Content-Length')) > EN_KAYIT) return yanit({ hata: 'boyut' }, 413); const r = await iletsene(kim, new Request(u.origin + yol + u.search, { method: istek.method, headers: { 'X-Gizli': gizli }, body: istek.method === 'PUT' || istek.method === 'POST' ? await istek.arrayBuffer() : undefined }));
  if (r.headers.get('Content-Type')?.startsWith('application/octet')) return yanit(await r.arrayBuffer(), 200, { 'X-Rev': r.headers.get('X-Rev') }); return yanit(await r.json(), r.status);
}
