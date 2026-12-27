// Hesap ve bulutta kayıt. Hesapsız oyun aynen sürer; giriş yapılırsa savaşçılar sunucuda yedeklenir ve öteki cihazda açılır.
// Şifre bu cihazdan çıkmaz: 210 bin turla bir anahtara çevrilir, sunucuya yalnız o gider (sunucu/hesap.js).
// Bu cihazdaki kayıt kendiliğinden silinmez. İki yerde de oynanmışsa hangisinin kalacağını oyuncu seçer.
import { SUNUCU } from './sunucu.js';
import { adKimligi } from './kimlik.js';
import { G, SLOTS } from './game.js';
import * as Game from './game.js';
import * as UI from './ui.js';
import { play } from './audio.js';

const $ = (i) => document.getElementById(i), ANA = 'eq-hesap', BULUT = 'eq-bulut';
const oku = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, koy = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* saklama kapalı */ } };
let H = oku(ANA), B = oku(BULUT) || { kim: '', k: {}, sil: [] }; // H: { ad, jeton }  B.k: kid -> { rev, oz } ya da { ayri: 1 } (yalnız bu cihazda)
export const girili = () => !!H, hesapAdi = () => H?.ad || '', jeton = () => H?.jeton || '';
let basT = 0, durum = '', bulut = null, cakisma = new Map(), isler = null, sonT = 0, tazele = () => {};

// ---------- Sunucuyla konuşma ----------
class Hata extends Error { constructor(k, o) { super(k); this.k = k; this.o = o; } }
export async function iste(yol, { m = 'GET', b, ham, canli } = {}) {
  let r; try { r = await fetch(SUNUCU + yol, { method: m, cache: 'no-store', keepalive: !!canli, signal: AbortSignal.timeout?.(15000), headers: { ...(H ? { Authorization: 'Bearer ' + H.jeton } : {}), ...(ham ? { 'Content-Type': 'application/octet-stream' } : {}) }, body: b == null ? undefined : ham ? b : JSON.stringify(b) }); } catch { throw new Hata('ag'); }
  if (r.ok && r.headers.get('content-type')?.startsWith('application/octet')) return { rev: +r.headers.get('X-Rev'), veri: new Uint8Array(await r.arrayBuffer()) };
  let o = {}; try { o = await r.json(); } catch { /* gövdesiz yanıt */ } if (r.ok) return o; if (o.hata === 'oturum') { H = null; koy(ANA, null); } throw new Hata(o.hata || 'sunucu', o);
}
const YAZI = { ag: 'Sunucuya ulaşılamadı. İnternetini kontrol edip tekrar dene.', yanlis: 'Ad ya da şifre yanlış.', alinmis: 'Bu ad alınmış. Başka bir ad dene.', ad: 'Ad 3 ile 16 karakter olmalı. Harf, rakam ve alt çizgi kullanabilirsin.', oturum: 'Oturumun kapanmış. Yeniden giriş yap.', sunucu: 'Sunucu şu an yanıt vermiyor. Biraz sonra tekrar dene.' };
const anlat = (e) => (e.k === 'bekle' ? `Çok deneme yapıldı. ${e.o.sn > 90 ? Math.ceil(e.o.sn / 60) + ' dakika' : 'Bir dakika'} sonra tekrar dene.` : YAZI[e.k] || YAZI.sunucu);
const kod64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function anahtar(ad, sifre) { const T = new TextEncoder(), k = await crypto.subtle.importKey('raw', T.encode(sifre.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']); return kod64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: T.encode('asterra:' + adKimligi(ad)), iterations: 210000 }, k, 256)); }
const cihaz = () => (/iPhone/.test(navigator.userAgent) ? 'iPhone' : /iPad/.test(navigator.userAgent) ? 'iPad' : /Android/.test(navigator.userAgent) ? 'Android' : 'Bilgisayar');

// ---------- Kayıt paketi ----------
const akit = async (b, D) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(D)).arrayBuffer());
const paketle = async (s) => { const b = new TextEncoder().encode(JSON.stringify(s)); try { return await akit(b, new CompressionStream('gzip')); } catch { return b; } };
async function ac(v) { if (v[0] === 0x1f && v[1] === 0x8b) v = await akit(v, new DecompressionStream('gzip')); const s = JSON.parse(new TextDecoder().decode(v)); if (!Game.validSave(s)) throw new Hata('bozuk'); return s; }
// Yalnız ilerleme sayılır: konum, can ve saat değişti diye kayıt gönderilmez
const oz = (s) => { const { son, pos, hp, tod, time, cp, ...k } = s, t = JSON.stringify(k, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v)); let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return a.toString(36) + b.toString(36); };
const yerel = () => { const L = new Map(); for (let i = 0; i < SLOTS; i++) { const s = Game.loadSave(i); if (!s) continue; if (L.has(s.kid)) { if (G.mode !== 'title') continue; s.kid = Game.yeniKid(); Game.writeSlot(i, s); } L.set(s.kid, { i, s }); } return L; };
const bosYer = () => { for (let i = 0; i < SLOTS; i++) if (!Game.loadSave(i)) return i; return -1; };

async function yukari(kid, s, taban, zorla, canli) {
  const v = await paketle(s), o = oz(s), q = new URLSearchParams({ taban, ad: s.ad || '', lvl: s.lvl, sure: Math.round(s.time || 0), oz: o, ...(zorla ? { zorla: 1 } : {}) });
  const r = await iste(`/hesap/kayit/${kid}?${q}`, { m: 'PUT', b: v, ham: true, canli: canli && v.length < 60000 }); B.k[kid] = { rev: r.rev, oz: o }; koy(BULUT, B); return r.rev;
}
async function asagi(kid, i, yedek) { const r = await iste(`/hesap/kayit/${kid}${yedek ? '?yedek=' + yedek : ''}`), s = await ac(r.veri); s.kid = kid; if (G.mode !== 'title' || Date.now() - basT < 9000) throw new Hata('oyunda'); /* bu sırada oyuna girildiyse kaydın üstüne yazılmaz */ if (!Game.writeSlot(i, s)) throw new Hata('yer'); return { rev: r.rev, s: Game.loadSave(i) }; }

// Eşitleme. Oyun sürerken yalnız yukarı gönderilir; cihazdaki kayıt ancak ana menüde değişir
async function esitle() {
  const menu = G.mode === 'title'; let degisti = false; durum = 'Eşitleniyor'; ciz();
  for (const kid of [...B.sil]) { await iste('/hesap/kayit/' + kid, { m: 'DELETE' }); B.sil = B.sil.filter((k) => k !== kid); delete B.k[kid]; koy(BULUT, B); }
  if (!menu) Game.save(); bulut = (await iste('/hesap/ben')).savasci; const C = new Map(bulut.map((c) => [c.kid, c])), L = yerel(); cakisma.clear();
  for (const [kid, { i, s }] of L) {
    const c = C.get(kid), b = B.k[kid], o = oz(s); if (b?.ayri) continue;
    if (!c) { if (b) B.k[kid] = { ayri: 1 }; else await yukari(kid, s, 0).then((rev) => bulut.push({ kid, rev, ad: s.ad, lvl: s.lvl, sure: s.time, an: Date.now(), yedek: [] })); continue; }
    if (b?.rev === c.rev) { if (b.oz !== o) c.rev = await yukari(kid, s, c.rev), c.an = Date.now(), c.lvl = s.lvl; } else if (c.oz === o) B.k[kid] = { rev: c.rev, oz: o };
    else if (b && b.oz === o && menu) { const r = await asagi(kid, i); B.k[kid] = { rev: r.rev, oz: oz(r.s) }; degisti = true; } else if (!(b && b.oz === o)) cakisma.set(kid, { i, s, c });
  }
  if (menu) for (const c of bulut) { if (L.has(c.kid)) continue; const i = bosYer(); if (i < 0) break; const r = await asagi(c.kid, i); B.k[c.kid] = { rev: r.rev, oz: oz(r.s) }; degisti = true; }
  koy(BULUT, B); sonT = Date.now(); durum = cakisma.size ? 'Bir savaşçı iki cihazda da ilerlemiş' : 'Kayıtların bulutta güncel'; if (degisti && G.mode === 'title') tazele();
}
let bildirdi = false;
export function esit() {
  if (!H || !SUNUCU) return Promise.resolve(); return (isler ??= esitle().catch((e) => { if (!(e instanceof Hata)) console.error(e); durum = e.k === 'oturum' ? YAZI.oturum : e.k === 'ag' ? 'İnternet yok. Bağlanınca yedeklenecek.' : e.k === 'oyunda' ? 'Kayıtların bulutta' : e.k === 'cakisma' ? 'Kayıt öteki cihazda değişti. Yeniden eşitlenecek.' : e.k === 'bozuk' ? 'Buluttaki kayıt okunamadı. Oyunun yeni sürümünü aç.' : YAZI.sunucu; if (e.k === 'cakisma') sonT = 0; }).finally(() => { isler = null; ciz(); if (cakisma.size) { if (G.mode === 'title') { if ($('hesap').hidden && !$('salon').hidden) goster(true); } else if (!bildirdi) { bildirdi = true; UI.toast('Bu savaşçı başka bir cihazda da ilerlemiş. Ana menüde hangisinin kalacağını seç.', 6000); } } }));
}
// Oyna düğmesi: süren eşitleme kısa bir süre beklenir, seçilmemiş çakışma varsa önce o sorulur
export async function hazir(kid) { if (!H) return true; if (isler) await Promise.race([isler, new Promise((r) => setTimeout(r, 4000))]); if (cakisma.has(kid)) { goster(true); return false; } basT = Date.now(); return true; }
export function silindi(kid) { if (!kid) return; if (H && B.k[kid]?.rev) { B.sil.push(kid); } delete B.k[kid]; cakisma.delete(kid); koy(BULUT, B); esit(); }
export const buluttaMi = (kid) => !!(H && B.k[kid]?.rev);

// İki kayıttan biri seçildi. Öteki de sunucuda yedek olarak kalır, oradan geri alınabilir
async function sec(kid, buluttaki) {
  const { i, s, c } = cakisma.get(kid); mesgul(true); try { const n = await yukari(kid, s, c.rev, true); if (buluttaki) { const r = await asagi(kid, i, c.rev); await yukari(kid, r.s, n, true); } cakisma.delete(kid); tazele(); await esit(); play('ui'); } catch (e) { yaz(anlat(e)); if (e.k === 'cakisma') esit(); } mesgul(false); ciz();
}
async function geriAl(kid, n) { const L = yerel().get(kid), c = bulut?.find((q) => q.kid === kid); if (!L || !c || G.mode !== 'title') return; mesgul(true); try { let rev = c.rev; if (B.k[kid]?.oz !== oz(L.s)) rev = await yukari(kid, L.s, rev, true); const r = await asagi(kid, L.i, n); await yukari(kid, r.s, rev, true); tazele(); yedek = ''; await esit(); yaz('Eski kayıt geri yüklendi.'); } catch (e) { yaz(anlat(e)); } mesgul(false); ciz(); }

// ---------- Pencere ----------
let kip = 'gir', kurtarma = '', yedek = '', is = false;
const el = (t, y, c) => { const e = document.createElement(t); if (y != null) e.textContent = y; if (c) e.className = c; return e; }, dug = (y, f, c) => { const b = el('button', y, c); b.type = 'button'; b.onclick = f; return b; };
const yaz = (t) => { $('hsms').textContent = t; }, mesgul = (v) => { is = v; for (const b of $('hsic').querySelectorAll('button')) b.disabled = v; };
const zaman = (t) => { const d = (Date.now() - t) / 60000; return d < 2 ? 'az önce' : d < 60 ? `${Math.round(d)} dakika önce` : d < 1440 ? `${Math.round(d / 60)} saat önce` : new Date(t).toLocaleDateString('tr', { day: 'numeric', month: 'long' }); }, sure = (t) => (t >= 3600 ? `${Math.floor(t / 3600)} sa ${Math.floor(t % 3600 / 60)} dk` : `${Math.max(1, Math.round((t || 0) / 60))} dk`);
function alan(id, ad, tur, tam, ek = {}) { const l = el('label', null, 'hsa'), i = document.createElement('input'); Object.assign(i, { id: 'hs-' + id, name: id, type: tur, autocomplete: tam, autocapitalize: 'off', spellcheck: false, ...ek }); i.setAttribute('autocorrect', 'off'); l.append(el('span', ad), i); if (tur === 'password') { const g = dug('Göster', () => { const a = i.type === 'password'; i.type = a ? 'text' : 'password'; g.textContent = a ? 'Gizle' : 'Göster'; }, 'hsgz'); l.append(g); } return l; }
function form(alanlar, ok, f) { const F = el('form'), b = el('button', ok, 'go'); b.type = 'submit'; F.append(...alanlar, b); F.onsubmit = async (e) => { e.preventDefault(); if (is) return; const v = Object.fromEntries(new FormData(F)); document.activeElement?.blur(); mesgul(true); yaz('Bağlanıyor'); try { await f(v); } catch (x) { if (!(x instanceof Hata)) console.error(x); yaz(anlat(x)); mesgul(false); } }; return F; }
const git = (k) => { kip = k; yaz(''); play('ui'); ciz(); }, denet = (v) => { if (!adKimligi(v.ad)) throw new Hata('ad'); };
const sifreDenet = (v) => { if ((v || '').length >= 8) return true; yaz('Şifre en az 8 karakter olmalı.'); mesgul(false); return false; };
function girdi(o) {
  const kim = o.jeton.split('.')[0]; if (B.kim !== kim) { const eski = B.kim ? B.k : {}; B = { kim, k: Object.fromEntries(Object.keys(eski).map((k) => [k, { ayri: 1 }])), sil: [] }; koy(BULUT, B); } // başka hesabın savaşçıları bu hesaba kendiliğinden eklenmez
  H = { ad: o.ad, jeton: o.jeton }; koy(ANA, H); kurtarma = o.kurtarma || ''; kip = 'gir'; is = false; bildirdi = false; yaz(''); play('level'); ciz(); return esit();
}
function kapali() {
  const ad = () => alan('ad', 'Hesap adı', 'text', 'username', { maxLength: 16, enterKeyHint: 'next' });
  if (kip === 'ac') return [el('p', 'Savaşçıların bulutta saklanır, telefonun değişse de kaldığın yerden sürer. E-posta gerekmez.'), form([ad(), alan('sifre', 'Şifre, en az 8 karakter', 'password', 'new-password', { maxLength: 100 })], 'Hesap aç', async (v) => { denet(v); if (sifreDenet(v.sifre)) await girdi(await iste('/hesap/ac', { m: 'POST', b: { ad: v.ad, anahtar: await anahtar(v.ad, v.sifre), cihaz: cihaz() } })); }), dug('Hesabım var', () => git('gir'))];
  if (kip === 'kurtar') return [el('p', 'Hesabı açarken aldığın kurtarma kodunu ve yeni şifreni yaz.'), form([ad(), alan('kod', 'Kurtarma kodu', 'text', 'off', { maxLength: 24, autocapitalize: 'characters' }), alan('sifre', 'Yeni şifre', 'password', 'new-password', { maxLength: 100 })], 'Şifreyi yenile', async (v) => { denet(v); if (!sifreDenet(v.sifre)) return; try { await girdi(await iste('/hesap/kurtar', { m: 'POST', b: { ad: v.ad, kod: v.kod, anahtar: await anahtar(v.ad, v.sifre), cihaz: cihaz() } })); } catch (e) { if (e.k !== 'yanlis') throw e; yaz('Ad ya da kurtarma kodu yanlış.'); mesgul(false); } }), dug('Geri', () => git('gir'))];
  return [el('p', 'Giriş yapınca savaşçıların bu cihaza gelir ve ilerlemen bulutta saklanır.'), form([ad(), alan('sifre', 'Şifre', 'password', 'current-password', { maxLength: 100 })], 'Giriş yap', async (v) => { denet(v); await girdi(await iste('/hesap/gir', { m: 'POST', b: { ad: v.ad, anahtar: await anahtar(v.ad, v.sifre), cihaz: cihaz() } })); }), grup(dug('Yeni hesap aç', () => git('ac')), dug('Şifremi unuttum', () => git('kurtar')))];
}
const grup = (...b) => { const d = el('div', null, 'hsg'); d.append(...b); return d; };
function kodKart() { const k = kurtarma.replace(/(.{4})(?=.)/g, '$1-'), d = el('div', null, 'hsk'); d.append(el('b', k)); return [el('h3', 'Kurtarma kodun'), el('p', 'Şifreni unutursan hesabına yalnız bu kodla dönersin. Ekran görüntüsünü al ya da bir yere yaz. Bir daha gösterilmez.'), d, grup(dug('Kopyala', async () => { try { await navigator.clipboard.writeText(`Asterra hesabı ${H.ad}, kurtarma kodu ${k}`); yaz('Kopyalandı.'); } catch { yaz('Kopyalanamadı, kodu elle yaz.'); } }), dug('Kaydettim', () => { kurtarma = ''; yaz(''); ciz(); }, 'go'))]; }
function cakismaKart() {
  const [kid, { s, c }] = [...cakisma][0], kart = (b, lvl, t, an, f) => { const d = el('div', null, 'hsk'); d.append(el('small', b), el('b', `${lvl}. seviye`), el('span', `Oyun süresi ${sure(t)}`), el('span', `Son kayıt ${zaman(an)}`), dug('Bunu seç', f, 'go')); return d; }, g = el('div', null, 'hs2'); g.append(kart('Bu cihazdaki', s.lvl, s.time, s.son || Date.now(), () => sec(kid, false)), kart('Buluttaki', c.lvl, c.sure, c.an, () => sec(kid, true)));
  return [el('h3', `${s.ad || 'Savaşçın'} iki yerde de ilerlemiş`), el('p', 'Hangisiyle devam edeceğini seç. Öteki silinmez, bulutta eski kayıt olarak durur.'), g];
}
function acik() {
  if (kurtarma) return kodKart(); if (cakisma.size && G.mode === 'title') return cakismaKart(); const menu = G.mode === 'title';
  if (kip === 'sifre') return [form([alan('kim', '', 'text', 'username', { value: H.ad, hidden: true }), alan('eski', 'Şimdiki şifre', 'password', 'current-password'), alan('sifre', 'Yeni şifre, en az 8 karakter', 'password', 'new-password', { maxLength: 100 })], 'Şifreyi değiştir', async (v) => { if (!sifreDenet(v.sifre)) return; try { await girdi(await iste('/hesap/sifre', { m: 'POST', b: { eski: await anahtar(H.ad, v.eski), anahtar: await anahtar(H.ad, v.sifre), cihaz: cihaz() } })); } catch (e) { if (e.k !== 'yanlis') throw e; yaz('Şimdiki şifren yanlış.'); mesgul(false); } }), el('p', 'Öteki cihazlardaki oturumların kapanır.', 'mute'), dug('Geri', () => git('gir'))];
  if (kip === 'kapat') return [el('p', 'Hesabın ve buluttaki bütün kayıtların kalıcı olarak silinir. Bu cihazdaki savaşçılar kalır.'), form([alan('sifre', 'Şifren', 'password', 'current-password')], 'Hesabı kalıcı olarak sil', async (v) => { try { await iste('/hesap/kapat', { m: 'POST', b: { anahtar: await anahtar(H.ad, v.sifre) } }); } catch (e) { if (e.k !== 'yanlis') throw e; yaz('Şifre yanlış.'); mesgul(false); return; } cikti('Hesabın silindi.', true); }), dug('Vazgeç', () => git('gir'))];
  const ul = el('ul', null, 'hsl'), L = yerel(), C = new Map((bulut || []).map((c) => [c.kid, c]));
  for (const kid of new Set([...L.keys(), ...C.keys()])) {
    const l = L.get(kid), c = C.get(kid), li = el('li'), b = B.k[kid], s = l?.s || c; li.append(el('b', s.ad || 'Adsız savaşçı'), el('small', `Seviye ${s.lvl}, ${!l ? 'bulutta, bu cihazda boş yer yok' : b?.ayri ? 'yalnız bu cihazda' : c ? `yedeklendi, ${zaman(c.an)}` : 'yedeklenecek'}`));
    if (l && b?.ayri) li.append(dug('Buluta ekle', () => { delete B.k[kid]; koy(BULUT, B); esit(); })); else if (l && menu && c?.yedek?.length) li.append(dug(yedek === kid ? 'Kapat' : 'Eskiler', () => { yedek = yedek === kid ? '' : kid; ciz(); })); ul.append(li);
    if (yedek === kid && menu) for (const y of c?.yedek || []) { const q = el('li', null, 'alt'); q.append(el('b', `${y.lvl}. seviye, ${sure(y.sure)}`), el('small', zaman(y.an)), dug('Geri yükle', () => geriAl(kid, y.n))); ul.append(q); }
  }
  const d = el('p', durum || 'Hazır', 'hsd'); return [el('h3', H.ad), d, ul, grup(dug('Şimdi eşitle', () => { play('ui'); esit(); }, 'go'), dug('Şifre değiştir', () => git('sifre')), dug('Çıkış yap', async () => { mesgul(true); await esit(); try { await iste('/hesap/cik', { m: 'POST' }); } catch { /* çevrimdışı çıkış da olur */ } cikti('Çıkış yaptın. Savaşçıların bu cihazda duruyor.'); }), dug('Hesabı sil', () => git('kapat'), 'bad'))];
}
function cikti(t, kapandi) { H = null; koy(ANA, null); bulut = null; cakisma.clear(); if (kapandi) { B = { kim: '', k: {}, sil: [] }; koy(BULUT, B); } kip = 'gir'; is = false; ciz(); yaz(t); }
export const bekleyen = () => is || !!isler;
export function ozet() { return H ? `${H.ad} hesabıyla giriş yaptın. ${sonT ? `Son yedek ${zaman(sonT)}.` : durum || 'Kayıtların buluta yedeklenir.'}` : 'Hesap açarsan savaşçıların bulutta saklanır ve öteki cihazında da açılır.'; }
function ciz() { const b = $('hsb'); if (!b) return; b.textContent = H ? `Hesap: ${H.ad}` : 'Giriş yap, buluta kaydet'; if ($('hesap').hidden) return; const odak = document.activeElement; if (!H && odak?.closest?.('#hsic form') && $('hsic').dataset.k === kip) return; $('hsic').dataset.k = H ? '' : kip; $('hsic').replaceChildren(...(H ? acik() : kapali())); if (is) mesgul(true); }
export function goster(on) { const w = $('hesap'); if (on !== w.hidden) return; if (on) { kip = 'gir'; yaz(''); w.hidden = false; $('hsic').dataset.k = '-'; ciz(); if (H && Date.now() - sonT > 20000) esit(); } else { if (kurtarma) return yaz('Önce kurtarma kodunu kaydet.'); document.activeElement?.blur(); w.hidden = true; } play('ui'); }

export function init(yenile) {
  if (!SUNUCU || !globalThis.crypto?.subtle) return; tazele = yenile; const b = $('hsb'); b.hidden = false; b.onclick = () => goster(true); $('hsx').onclick = () => goster(false); ciz();
  $('hesap').addEventListener('keydown', (e) => { if (e.key === 'Escape') goster(false); e.stopPropagation(); });
  esit(); setInterval(() => { if (H && !document.hidden && Date.now() - sonT > 170000 && G.mode !== 'dead' && !G.P?.savas) { sonT ||= 1; esit(); } }, 15000);
  // Oyundan çıkılırken son kayıt gönderilir. Küçük istek sayfa kapansa da tamamlanır
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (H && Date.now() - sonT > 60000) esit(); return; } if (!H || G.mode === 'title' || isler) return; Game.save(); const s = Game.loadSave(), k = s && B.k[s.kid]; if (k?.rev && !cakisma.has(s.kid) && k.oz !== oz(s)) isler = yukari(s.kid, s, k.rev, false, true).then(() => { sonT = Date.now(); }, () => { sonT = 0; }).finally(() => { isler = null; }); });
  addEventListener('online', () => esit());
}
