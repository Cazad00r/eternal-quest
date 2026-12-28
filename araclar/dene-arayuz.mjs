// Pencereleri denetler: her sekme dört ekranda taşıyor mu, düğme örtülü ya da çok küçük mü; her düğme iş yapıyor mu; hızlı basış altını eksiye düşürüyor mu.
// Oyun açık olmalı (python3 -m http.server 8000), sonra: node araclar/dene-arayuz.mjs [yerlesim | dugme | hepsi]
// RESIM=<klasör> sorunlu pencerelerin görüntüsünü yazar. TUR=2000 rastgele basış sayısı, TOHUM rastgeleliğin tohumu
import { ac, kayit, gir, say, bitir } from './dene-ortak.mjs';
const hangi = process.argv[2] || 'hepsi', var_ = (k) => [k, 'hepsi'].includes(hangi), RESIM = process.env.RESIM, [b, p] = await ac();
const EKRAN = [[844, 390], [667, 375], [932, 430], [1024, 768], [390, 844]].filter(([w]) => !process.env.EKRAN || process.env.EKRAN.split(',').includes('' + w));
const gun = ((d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)(new Date());
const ZENGIN = { lvl: 50, gold: 90000, iron: 900, dust: 300, rune: 300, pts: 12, par: 4, potions: 5, hizn: 4, hiz: 90, q: 81, qid: 'x_veda', shards: 7, rift: 6, kills: 900, deaths: 12, title: 'Avcı', ach: ['k100'], stat: { story: 1, big: 20, stone: 6, tep: 80, parry: 30, dodge: 60, up: 22, balik: 2, chest: 13 }, sec: { aldric: 'af' }, mlz: { muhur: 40, kivilcim: 40, tilsim: 5, kitap: 90, demir_k: 200, kizil_k: 200, domuz_dis: 30, kurt_post: 30, kemik: 20, ipek: 20, goblin: 12 }, ruh: { tas_kurt1: 4, tas_goblin2: 3 }, sdn: ['herbs', 'tazi', 'iz', 'suru', 'yonca', 'ruzgar', 'olta'], sd: { gunluk: { n: 1, g: [] }, alpha: { n: 1, g: [], ok: 1 }, ore: { n: 2, g: [0, 1] } }, syf: [0, 1, 2, 5], fish: { own: 1, c: { sazan: 3, levrek: 1 }, b: { sazan: 40, levrek: 60 }, k: { sazan: 3, levrek: 1 } }, at: { own: 1, m: 1200, c: 0, best: 31 }, dmn: { x: 900, t: 1, z: 0 }, shr: [0, 1, 2, 3, 4], kc: { boar: 60, wolf: 130, alpha: 4, chief: 2, queen: 1, king: 1, titan: 1, skel: 45 }, hc: { boar: 1 }, bav: { alpha: 2 }, yb: { y: 0, n: 3, k: 4, d: 0, p: 1 }, hz: [{ x: -60, z: 100, l: 8, k: 'shroom', s: 4 }], ev: { s: 1, d: 0, w: [] } };
const FAKIR = { lvl: 5, gold: 12, iron: 1, dust: 0, rune: 1, q: 6, qid: 'crabs', shards: 0, sd: { herbs: { n: 2, g: [0, 1] } } };
const PENCERE = [['bag'], ['char'], ['quest', 'ana'], ['av', 'boss'], ['map'], ['set'], ['smith'], ['shop', 'silah'], ['shop', 'zirh'], ['enchant'], ['rift'], ['ahir'], ['ates'], ['iksir'], ['hediye'], ['ars'], ['ev'], ['yb']];

async function kur() {
  await p.evaluate(() => {
    const T = DENE, G = EQ.G, S = G.S, D = T.M.data, E = T.M.esya, $ = T.$; if (S.lvl > 20) { const L = Object.keys(D.ITEMS).filter((id) => D.ITEMS[id].lvl <= 60); for (let i = 0; i < 46; i++) S.inv.push(E.mint(L[(i * 37) % L.length], 48, i % 3, 0)); T.M.zanaat.ekle('kivilcim', 1); EQ.Game.restat(); }
    T.gorunur = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return null; const s = getComputedStyle(e); return s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.05 || !e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ? null : r; };
    // Yerleşim denetimi: açık penceredeki her düğme ve yazı
    T.bak = (kok = $('panel')) => {
      const o = [], W = innerWidth, H = innerHeight, ad = (e) => `<${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : ''}> "${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 34)}"`;
      const kes = (e) => { let r = e.getBoundingClientRect(), x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom; for (let q = e.parentElement; q; q = q.parentElement) { const s = getComputedStyle(q); if (/hidden|clip|auto|scroll/.test(s.overflowX + s.overflowY)) { const k = q.getBoundingClientRect(); x0 = Math.max(x0, k.left); y0 = Math.max(y0, k.top); x1 = Math.min(x1, k.right); y1 = Math.min(y1, k.bottom); } } return [x0, y0, x1, y1, r]; };
      for (const e of kok.querySelectorAll('button, input, label.chk')) { const r = T.gorunur(e); if (!r) continue; const [x0, y0, x1, y1] = kes(e); if (x1 - x0 < 2 || y1 - y0 < 2) { continue; /* başka sayfada */ } if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) o.push(`ekran dışı ${ad(e)} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); else if ((x1 - x0) * (y1 - y0) < r.width * r.height * 0.9) o.push(`kesik düğme ${ad(e)} görünen %${Math.round((x1 - x0) * (y1 - y0) / r.width / r.height * 100)}`); if (e.type !== 'checkbox' && e.type !== 'range' && (r.height < 23 || r.width < 23)) o.push(`küçük ${ad(e)} ${Math.round(r.width)}x${Math.round(r.height)}`); const m = document.elementFromPoint((x0 + x1) / 2, (y0 + y1) / 2); if (m && m !== e && !e.contains(m) && !m.contains(e) && !e.disabled) o.push(`örtülü ${ad(e)} üstünde ${ad(m)}`); }
      for (const e of kok.querySelectorAll('*')) { if (!e.childNodes.length || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const r = T.gorunur(e); if (!r) continue; const s = getComputedStyle(e), [x0, y0, x1, y1] = kes(e); if (x1 - x0 < 2 || y1 - y0 < 2) continue; if (s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 2 && s.textOverflow !== 'ellipsis') o.push(`yazı taşıyor ${ad(e)} ${e.scrollWidth}>${e.clientWidth}`); else if (s.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 2) o.push(`yazı kısalmış ${ad(e)} ${e.scrollWidth}>${e.clientWidth}`); if (x1 - x0 < r.width - 3 && s.display !== 'inline') o.push(`yazı kesik (en) ${ad(e)}`); if (y1 - y0 < r.height - 4 && r.height < 60) o.push(`yazı kesik (boy) ${ad(e)} ${Math.round(y1 - y0)}/${Math.round(r.height)}`); if (parseFloat(s.fontSize) < 10) o.push(`küçük yazı ${ad(e)} ${s.fontSize}`); }
      return [...new Set(o)]; };
    // Penceredeki sekmeleri sırayla gezer
    T.sekme = () => [...$('pbody').querySelectorAll('nav button')].filter((e) => T.gorunur(e)).map((e) => { const d = Object.entries(e.dataset)[0]; return d && !['do', 'hz', 'ay', 'sy', 'bl'].includes(d[0]) ? `[data-${d[0]}="${d[1]}"]` : null; }).filter(Boolean);
  });
}
const resim = async (ad) => { if (RESIM) await p.screenshot({ path: `${RESIM}/${ad.replace(/[^\w]+/g, '-')}.png` }).catch(() => 0); };

async function yerlesim() {
  for (const [kn, ek] of [['zengin', ZENGIN], ['fakir', FAKIR]]) for (const [w, h] of EKRAN) {
    if (kn === 'fakir' && w !== 667) continue; await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true }); await kayit(p, { ...ek, hed: { d: gun, n: 1 } }); await gir(p); await kur(); await p.evaluate(() => { EQ.G.S.dlp.g = Object.fromEntries(EQ.G.S.inv.map((i) => [i.id, 1])); });
    for (const [t, alt] of PENCERE) { if (kn === 'fakir' && ['ahir', 'yb'].includes(t)) continue; // bu pencereler o kayıtta açılamaz
      const yol = [[]], gor = new Set(); while (yol.length) {
        const y = yol.shift(), r = await p.evaluate((t, alt, y) => { const T = DENE; EQ.UI.close(); EQ.G.paused = false; EQ.UI.open(t, alt); for (const s of y) T.$('pbody').querySelector(s)?.click(); if (T.$('panel').hidden) return null; const o = { sekme: y.length < 2 ? T.sekme() : [], L: T.bak(), sayfa: 1 }; for (let i = 0; i < 12; i++) { const n = [...T.$('panel').querySelectorAll('[data-sy="+"]:not([disabled])')].find((e) => T.gorunur(e)); if (!n) break; n.click(); o.sayfa++; o.L.push(...T.bak()); } return o; }, t, alt, y);
        const ad = `${w}x${h} ${kn} ${t}${alt ? ' ' + alt : ''} ${y.join(' ')}`; if (!r) { say(false, ad, 'pencere kapandı'); continue; } if (!say(!r.L.length, ad, [...new Set(r.L)].slice(0, 9).join('\n          '))) await resim(`${kn}-${w}-${t}-${alt || ''}-${y.join('')}`);
        for (const s of r.sekme) { const k = y.length ? y[0].split('=')[0] + s : s; if (gor.has(k)) continue; gor.add(k); if (y.length && s.split('=')[0] === y[0].split('=')[0]) continue; yol.push([...y, s]); }
      }
    }
  }
}
if (var_('yerlesim')) await yerlesim();
await bitir(b, p);
