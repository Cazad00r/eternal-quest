// Yönetim: duyurular, etkinlikler, oyun içi yazılar, hediyeler, oyuncu listesi ve uzaklaştırma. Tek bir Durable Object'tir.
// Yönetici, hesabıyla girer ve bir kez kullanılan sahiplenme koduyla yetki alır (kodun yalnız özeti wrangler.jsonc içindedir).
import { DurableObject } from 'cloudflare:workers';
import { adKimligi } from '../js/kimlik.js';

const BOS = { v: 0, duyuru: [], etkinlik: [], metin: [], hediye: [] }, GUN = 864e5;
const yazi = (v, n) => (typeof v === 'string' ? [...v.normalize('NFC').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')].slice(0, n).join('').trim() : ''), say = (v, a, b, y = a) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : y; }, kim_ = (v) => (typeof v === 'string' && /^[a-z0-9]{1,24}$/.test(v) ? v : crypto.randomUUID().replace(/-/g, '').slice(0, 12)), dizi = (v, n) => (Array.isArray(v) ? v.slice(0, n).filter((q) => q && typeof q === 'object') : []);
const MAL = ['iron', 'dust', 'rune', 'potions'];
/** Hediye ya da geri alma: altın, malzeme ve eşya. Eksi sayı geri alır */
export function paket(q) { const o = { gold: Math.round(say(q.gold, -1e9, 1e9, 0)) }; for (const k of MAL) { const n = Math.round(say(q[k], -1e5, 1e5, 0)); if (n) o[k] = n; } if (!o.gold) delete o.gold; if (typeof q.esya === 'string' && /^[a-z0-9_]{2,40}$/.test(q.esya)) { o.esya = q.esya; o.nad = Math.round(say(q.nad, 0, 5, 0)); if (q.al) o.al = 1; } return o; }
function temizle(b) {
  return { duyuru: dizi(b.duyuru, 12).map((q) => ({ id: kim_(q.id), baslik: yazi(q.baslik, 60), yazi: yazi(q.yazi, 600), bas: say(q.bas, 0, 9e15, 0), bit: say(q.bit, 0, 9e15, 0) })).filter((q) => q.baslik),
    etkinlik: dizi(b.etkinlik, 12).map((q) => ({ id: kim_(q.id), ad: yazi(q.ad, 40), xp: say(q.xp, 1, 5, 1), gold: say(q.gold, 1, 5, 1), sans: say(q.sans, 1, 3, 1), bas: say(q.bas, 0, 9e15, 0), bit: say(q.bit, 0, 9e15, 0) })).filter((q) => q.ad && q.bit),
    metin: dizi(b.metin, 200).map((q) => ({ eski: yazi(q.eski, 600), yeni: yazi(q.yeni, 600) })).filter((q) => q.eski.length > 2 && q.yeni),
    hediye: dizi(b.hediye, 12).map((q) => ({ id: kim_(q.id), ad: yazi(q.ad, 60), lvl: Math.round(say(q.lvl, 1, 100, 1)), bas: say(q.bas, 0, 9e15, 0), bit: say(q.bit, 0, 9e15, 0), ...paket({ ...q, al: 0 }) })).filter((q) => q.ad) };
}

export class Yonetim extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS oyuncu (kim TEXT PRIMARY KEY, ad TEXT, acilis INTEGER, son INTEGER, sav TEXT, lvl INTEGER DEFAULT 0, sure INTEGER DEFAULT 0, engel INTEGER DEFAULT 0); CREATE INDEX IF NOT EXISTS oyuncu_son ON oyuncu(son); CREATE TABLE IF NOT EXISTS kutuk (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, kim TEXT, ne TEXT)');
  }
  // ---------- Hesaplardan gelen haberler ----------
  kaydet(o) { const n = Date.now(); this.sql.exec('INSERT INTO oyuncu (kim, ad, acilis, son, sav, lvl, sure) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(kim) DO UPDATE SET ad = excluded.ad, son = excluded.son, sav = COALESCE(NULLIF(excluded.sav, \'\'), sav), lvl = MAX(lvl, excluded.lvl), sure = MAX(sure, excluded.sure)', o.kim, o.ad, n, n, o.sav || '', o.lvl || 0, o.sure || 0); }
  sil(kim) { this.sql.exec('DELETE FROM oyuncu WHERE kim = ?', kim); }
  async bilgi() { const b = (await this.ctx.storage.get('bilgi')) || BOS, n = Date.now(), a = (q) => !q.bit || q.bit > n; return { ...b, duyuru: b.duyuru.filter(a), etkinlik: b.etkinlik.filter(a), hediye: b.hediye.filter(a) }; }
  async yetkili(kim) { return !!kim && (await this.ctx.storage.get('sahip')) === kim; }
  async sahiplen(kim, ozet) { if (await this.ctx.storage.get('sahip')) return false; if (!this.env.SAHIP || ozet !== this.env.SAHIP) return false; await this.ctx.storage.put('sahip', kim); this.yazK(kim, 'Yönetimi aldı'); return true; }
  yazK(kim, ne) { this.sql.exec('INSERT INTO kutuk (t, kim, ne) VALUES (?, ?, ?)', Date.now(), kim, ne.slice(0, 200)); this.sql.exec('DELETE FROM kutuk WHERE id <= (SELECT MAX(id) FROM kutuk) - 500'); }

  // ---------- Panel ----------
  async is(kim, yol, m, q, g) {
    const n = Date.now(), H = (k) => this.env.HESAP.get(this.env.HESAP.idFromName(k)), bir = (s, ...a) => this.sql.exec(s, ...a).one();
    if (yol === 'ozet') return { toplam: bir('SELECT COUNT(*) n FROM oyuncu').n, gun: bir('SELECT COUNT(*) n FROM oyuncu WHERE son > ?', n - GUN).n, hafta: bir('SELECT COUNT(*) n FROM oyuncu WHERE son > ?', n - 7 * GUN).n, yeni: bir('SELECT COUNT(*) n FROM oyuncu WHERE acilis > ?', n - 7 * GUN).n, simdi: bir('SELECT COUNT(*) n FROM oyuncu WHERE son > ?', n - 16 * 60e3).n, engel: bir('SELECT COUNT(*) n FROM oyuncu WHERE engel = 1').n };
    if (yol === 'oyuncular') { const a = adKimligi(q.ara || '') || String(q.ara || '').toLowerCase().replace(/[^a-z0-9_]/g, ''), s = Math.round(say(q.sayfa, 0, 1e4)), sira = { son: 'son DESC', lvl: 'lvl DESC', yeni: 'acilis DESC', sure: 'sure DESC' }[q.sira] || 'son DESC'; return { L: this.sql.exec(`SELECT * FROM oyuncu WHERE instr(kim, ?) > 0 OR ? = '' ORDER BY ${sira} LIMIT 13 OFFSET ?`, a, a, s * 12).toArray() }; }
    if (yol === 'kutuk') return { L: this.sql.exec('SELECT t, kim, ne FROM kutuk ORDER BY id DESC LIMIT 60').toArray() };
    if (yol === 'bilgi' && m === 'GET') return (await this.ctx.storage.get('bilgi')) || BOS;
    if (yol === 'bilgi' && m === 'PUT') { const o = (await this.ctx.storage.get('bilgi')) || BOS; if (g.v !== o.v) return { hata: 'eski' }; const b = { ...temizle(g), v: o.v + 1 }; if (JSON.stringify(b).length > 90000) return { hata: 'boyut' }; await this.ctx.storage.put('bilgi', b); this.yazK(kim, `${{ duyuru: 'Duyuruları', etkinlik: 'Etkinlikleri', metin: 'Yazıları', hediye: 'Hediyeleri' }[g.ne] || 'Oyun bilgisini'} değiştirdi`); return b; }
    const hedef = adKimligi(g?.kim || q.kim || ''); if (!hedef) return { hata: 'yol' };
    if (yol === 'oyuncu') { const r = await H(hedef).incele(); return r || { hata: 'yok' }; }
    if (m !== 'POST') return { hata: 'yol' };
    if (yol === 'engel') { if (hedef === kim) return { hata: 'kendin' }; const gun = say(g.gun, 0, 3650, 0), r = await H(hedef).engelle(yazi(g.neden, 120) || 'Oyun kurallarına uyulmadı', gun ? n + gun * GUN : 0); if (!r) return { hata: 'yok' }; this.sql.exec('UPDATE oyuncu SET engel = 1 WHERE kim = ?', hedef); this.yazK(kim, `${hedef} hesabını ${gun ? gun + ' gün' : 'süresiz'} uzaklaştırdı`); return { tamam: true }; }
    if (yol === 'engelkaldir') { if (!(await H(hedef).engelle(null))) return { hata: 'yok' }; this.sql.exec('UPDATE oyuncu SET engel = 0 WHERE kim = ?', hedef); this.yazK(kim, `${hedef} hesabının uzaklaştırmasını kaldırdı`); return { tamam: true }; }
    if (yol === 'posta') { const p = paket(g); if (!Object.keys(p).some((k) => k !== 'al' && k !== 'nad')) return { hata: 'bos' }; const r = await H(hedef).postaKoy({ ...p, id: kim_(), yazi: yazi(g.yazi, 160), kid: /^[a-z0-9]{8,24}$/.test(g.kid || '') ? g.kid : '', t: n }); if (!r) return { hata: 'yok' }; this.yazK(kim, `${hedef}: ${Object.entries(p).filter(([k]) => k !== 'nad' && k !== 'al').map(([k, v]) => `${k} ${v}`).join(', ')}${p.al ? ' (geri alındı)' : ''}`); return { tamam: true }; }
    return { hata: 'yol' };
  }
}

const tek = (env) => env.YONETIM.get(env.YONETIM.idFromName('tek'));
// Herkese açık bilgi: bir dakika bellekte tutulur, her oyuncu açılışta bir kez ister
let B = null, BT = 0;
export async function bilgiYolu(env, yanit) { if (!B || Date.now() - BT > 60e3) { B = await tek(env).bilgi(); BT = Date.now(); } return yanit({ ...B, an: Date.now() }); }
export async function yonetimYolu(istek, env, u, yanit, jetonlu) {
  const j = await jetonlu(istek, env); if (!j) return yanit({ hata: 'oturum' }, 401); if (j.engel) return yanit({ hata: 'yetki' }, 403); const yol = u.pathname.slice(9), Y = tek(env), g = istek.method === 'GET' ? null : await istek.json().catch(() => null); if (istek.method !== 'GET' && !g) return yanit({ hata: 'gecersiz' }, 400);
  if (yol === 'sahiplen') { const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(g?.kod || '').toUpperCase().replace(/[^A-Z0-9]/g, ''))))].map((x) => x.toString(16).padStart(2, '0')).join(''); return (await Y.sahiplen(j.kim, h)) ? yanit({ tamam: true }) : yanit({ hata: 'kod' }, 403); }
  if (!(await Y.yetkili(j.kim))) return yanit({ hata: 'yetki' }, 403);
  if (yol === 'kayit') { const kim = adKimligi(u.searchParams.get('kim') || ''), kid = u.searchParams.get('kid') || '', r = kim && /^[a-z0-9]{8,24}$/.test(kid) && (await env.HESAP.get(env.HESAP.idFromName(kim)).kayitAl(kid, 0)); return r ? yanit(r.veri, 200, { 'X-Rev': String(r.rev) }) : yanit({ hata: 'yok' }, 404); }
  const r = await Y.is(j.kim, yol, istek.method, Object.fromEntries(u.searchParams), g); if (yol === 'bilgi' && istek.method === 'PUT') BT = 0; return yanit(r, r.hata ? (r.hata === 'yok' ? 404 : r.hata === 'eski' ? 409 : 400) : 200);
}
