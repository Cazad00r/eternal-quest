// Yönetim panelinden gelenler: duyuru, etkinlik (deneyim ve altın katı), herkese hediye, kişiye posta ve değiştirilen yazılar.
// Bilgi açılışta ve on beş dakikada bir istenir, internet yoksa son bilinen kullanılır. Süresi geçen kendiliğinden düşer.
import { SUNUCU } from './sunucu.js';
import * as D from './data.js';
import * as Oyun from './game.js';
import { G } from './game.js';
import * as UI from './ui.js';
import * as A from './audio.js';
import { mint } from './esya.js';

const $ = (i) => document.getElementById(i), oku = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, koy = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* saklama kapalı */ } };
let B = oku('eq-bilgi'), fark = 0, istT = 0, posta = [], bitir = null, sira = [], anons = '', bekT = 3;
const saat = () => Date.now() + fark, suren = (q) => (!q.bas || q.bas <= saat()) && (!q.bit || q.bit > saat());

// ---------- Etkinlikler ----------
/** Süren etkinliklerin en yüksek katları: xp, gold, sans (eşya düşme) */
export const kat = (k) => { let n = 1; for (const q of B?.etkinlik || []) if (suren(q)) n = Math.max(n, q[k] || 1); return n; };
const say = (n) => n.toLocaleString('tr', { maximumFractionDigits: 1 }), sure = (t) => (t > 1728e5 ? `${Math.round(t / 864e5)} gün` : t > 54e5 ? `${Math.round(t / 36e5)} saat` : `${Math.max(1, Math.round(t / 6e4))} dakika`);
const katYazi = (q) => [q.xp > 1 && `deneyim ${say(q.xp)} kat`, q.gold > 1 && `altın ${say(q.gold)} kat`, q.sans > 1 && `eşya düşme şansı ${say(q.sans)} kat`].filter(Boolean).join(', ');
export const etkinlikler = () => (B?.etkinlik || []).filter(suren).map((q) => ({ ad: q.ad, yazi: katYazi(q), kalan: sure(q.bit - saat()) }));

// ---------- Değiştirilen yazılar ----------
// Veri tablolarındaki (görev, konuşma, eşya, yer adı) birebir aynı yazı yenisiyle değişir. Kimliklere dokunulmaz
const KIMLIK = new Set(['id', 'k', 't', 'u', 'slot', 'ic', 'img', 'npc', 'mob']); let eskiler = [];
function yazilar() {
  for (const [o, k, v] of eskiler) o[k] = v; eskiler = []; const M = new Map((B?.metin || []).map((q) => [q.eski, q.yeni])); if (!M.size) return; const gor = new Set();
  const gez = (o, n) => { if (!o || typeof o !== 'object' || n > 7 || gor.has(o) || o.isObject3D || ArrayBuffer.isView(o)) return; gor.add(o); for (const k of Object.keys(o)) { let v; try { v = o[k]; } catch { continue; } if (typeof v === 'string') { if (!KIMLIK.has(k) && M.has(v) && /[\sA-ZÇĞİÖŞÜ.,!?]/.test(v)) try { o[k] = M.get(v); eskiler.push([o, k, v]); } catch { /* donmuş tablo */ } } else gez(v, n + 1); } };
  for (const k of Object.keys(D)) gez(D[k], 0);
}

// ---------- Hediye ve posta ----------
const AD = { gold: 'altın', iron: 'demir', dust: 'kristal tozu', rune: 'efsun taşı', potions: 'iksir' };
const icerik = (q) => { const L = Object.keys(AD).filter((k) => q[k]).map((k) => `${Math.abs(q[k]).toLocaleString('tr')} ${AD[k]}`); if (q.esya && D.ITEMS[q.esya]) L.push(D.ITEMS[q.esya].name); return L.join(', '); }, geriMi = (q) => q.al || Object.keys(AD).some((k) => q[k] < 0);
// Verir ya da geri alır. Çanta doluysa false döner ve hediye bekler
function ver(q) {
  const S = G.S; if (q.esya && D.ITEMS[q.esya]) { if (q.al) { const i = S.inv.findIndex((it) => it.id === q.esya); if (i >= 0) { const it = S.inv[i]; for (const k in S.eq) if (S.eq[k] === it.u) delete S.eq[k]; S.inv.splice(i, 1); Oyun.restat?.(); } } else { const it = mint(q.esya, S.lvl, 0, 0, q.nad || 0); if (!Oyun.give(it)) return false; } }
  for (const k in AD) if (q[k]) S[k] = Math.max(0, Math.min(k === 'potions' ? 99 : 1e12, (S[k] || 0) + q[k])); UI.sync(); Oyun.save(); return true;
}
/** Hesaptan gelen posta (hesap.js). al(id): sunucudan düşürür */
export function gelen(L, al) { posta = (L || []).filter((p) => !p.kid || p.kid === G.S?.kid); bitir = al; }

// ---------- Pencere: dövüş ve konuşma yokken sırayla açılır ----------
const gorulen = () => oku('eq-duyuru') || [];
function siradaki() {
  const S = G.S; for (const q of B?.duyuru || []) if (suren(q) && !gorulen().includes(q.id)) return { baslik: q.baslik, yazi: q.yazi, dug: 'Tamam', ok: () => { koy('eq-duyuru', [q.id, ...gorulen()].slice(0, 60)); return true; } };
  for (const q of B?.hediye || []) if (suren(q) && S.lvl >= (q.lvl || 1) && !S.dhd?.[q.id] && icerik(q)) return { baslik: q.ad, yazi: `Sana bir hediye var: ${icerik(q)}`, dug: 'Al', ok: () => { if (!ver(q)) return false; (S.dhd ??= {})[q.id] = 1; Oyun.save(); A.play('quest'); return true; } };
  const p = posta.find((q) => !S.pst?.includes(q.id)); if (p) return { baslik: geriMi(p) ? 'Yönetimden bildirim' : 'Yönetimden hediye', yazi: [p.yazi, `${geriMi(p) ? 'Geri alınan' : 'Hediyen'}: ${icerik(p)}`].filter(Boolean).join('\n'), dug: geriMi(p) ? 'Tamam' : 'Al', ok: () => { if (!ver(p)) return false; S.pst = [p.id, ...(S.pst || [])].slice(0, 60); Oyun.save(); posta = posta.filter((q) => q !== p); bitir?.(p.id); A.play('quest'); return true; } };
  return null;
}
let acik = null; function ac(q) { acik = q; $('duyb').textContent = q.baslik; $('duyy').textContent = q.yazi; $('duyok').textContent = q.dug; $('duyuru').hidden = false; G.paused = true; A.play('ui'); }
function kapat() { if (!acik) return; if (!acik.ok()) { UI.toast('Önce çantanda yer aç'); bekT = 60; } acik = null; $('duyuru').hidden = true; G.paused = false; bekT = Math.max(bekT, 0.6); }
export function kare(dt) {
  if (G.mode !== 'play' || G.paused || !G.S?.tut || G.tut || G.auto || G.run || G.ev || G.bk?.s || (G.calm || 0) < 1.5) return; if ((bekT -= dt) > 0) return; bekT = 4; const q = siradaki(); if (q) return ac(q);
  const E = etkinlikler(), im = E.map((e) => e.ad).join(); if (im !== anons) { anons = im; for (const e of E) UI.toast(`${e.ad}: ${e.yazi}. ${e.kalan} sürer`, 6000); }
}

export async function yenile() {
  istT = Date.now(); try { const r = await fetch(SUNUCU + '/bilgi', { cache: 'no-store', signal: AbortSignal.timeout?.(9000) }); if (!r.ok) return; const j = await r.json(); fark = j.an - Date.now(); if (Math.abs(fark) < 60000) fark = 0; const m = JSON.stringify(B?.metin || []); B = j; delete B.an; koy('eq-bilgi', B); if (JSON.stringify(B.metin) !== m) yazilar(); } catch { /* internet yok: son bilinen sürer */ }
}
export function init() { yazilar(); if (!SUNUCU) return; $('duyok').onclick = kapat; $('duyuru').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') kapat(); }); yenile(); setInterval(() => { if (!document.hidden && Date.now() - istT > 900e3) yenile(); }, 60e3); }
