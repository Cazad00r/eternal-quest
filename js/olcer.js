// Hız ölçümü: oyun köyü, kalabalık bir goblin kavgasını ve bataklığı kendisi gezer, en yavaş yeri bulur,
// orada ayarları birer birer kapatıp hangisinin yük bindirdiğini ölçer. Sonuç kopyalanabilir bir metindir.
import { G, settings, resize, saveSettings, sleep } from './game.js';
import { I } from './input.js';
import * as GQ from './grafik.js';
import * as UI from './ui.js';
import * as CZ from './cizim.js';
import * as AKIS from './akis.js';
import { C } from './cihaz.js';
import { isciler } from './model.js';
import { SURUM } from './notlar.js';

const YER = [['Köy', 1, 7, 7], ['Kalabalık kavga', 74, -38, 5], ['Bataklık', -150, 158, 7]], $ = (i) => document.getElementById(i), wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Yüz yaratık: altı türden yüz yaratık savaşçının çevresini sarar, ölçüm bitince hepsi kaldırılır
const SURU = ['wolf', 'scout', 'skel', 'imp', 'spider', 'karkurt'], YUZ = ['Yüz yaratık', 20, 40, 5];
function sur() { const L = []; for (let i = 0; i < 100; i++) { const a = i * 2.4, d = 2.5 + 0.9 * Math.sqrt(i), e = G.spawn(SURU[i % 6], G.S.lvl, YUZ[1] + Math.cos(a) * d, YUZ[2] + Math.sin(a) * d); L.push(e); } return () => { const S = new Set(L); for (const e of L) if (e.rig) sleep(e); G.mobs = G.mobs.filter((e) => !S.has(e)); }; }
let kap = null, L = [], tut = false, dur = false;
export const acik = () => !!kap;
function pano() {
  kap = document.createElement('div'); kap.id = 'olcer'; kap.className = 'ovl'; kap.innerHTML = '<div class="pl"><h2>Hız ölçülüyor</h2><p id="olm"></p><div class="prog"><i id="olp"></i></div><p class="mute">Telefonuna dokunma, yaklaşık iki dakika sürer.</p><div class="acts"><button id="olv">Vazgeç</button></div></div>'; document.body.append(kap); $('olv').onclick = () => { dur = true; };
}
// Bir yerde n saniye dolaşıp kare sürelerini toplar
async function topla(ad, x, z, r, sn, kavga) {
  const P = G.P; P.x = x; P.z = z; let a = 0; L = []; tut = false; await wait(1400); L = []; tut = true; const t0 = performance.now(); let son = 0;
  while (performance.now() - t0 < sn * 1000 && !dur && !document.hidden) {
    a = (performance.now() - t0) / 1000 * 0.75; const X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r, dx = X - P.x, dz = Z - P.z, l = Math.hypot(dx, dz) || 1; if (l > r * 2.5) { P.x = x; P.z = z; } I.x = dx / l * 0.8; I.z = dz / l * 0.8; P.hp = P.max; P.inv = 1;
    if (kavga && a - son > 0.32) { son = a; G.fx.slash(P.x, P.z, P.dir, 2.4, 2.4, 1, '#ffe0a8'); for (const e of G.enemies.slice(0, 6)) { e.aggro = 8; G.fx.spark(e.x, 1, e.z, '#ffcf6a', 10, 4); } if (Math.random() < 0.3) G.fx.ring(P.x, P.z, 4, '#9fd8ff', 0.6); }
    await wait(40);
  }
  tut = false; I.x = I.z = 0; const n = L.length || 1, S = L.map((q) => q[0]).sort((p, q) => p - q), ort = S.reduce((p, q) => p + q, 0) / n, or = (k) => L.reduce((p, q) => p + q[k], 0) / n;
  return { ad, fps: L.length ? 1000 / ort : 0, yavas: S[Math.min(n - 1, Math.floor(n * 0.99))] || 0, tak: S.filter((v) => v > Math.max(34, ort * 1.9)).length, adim: or(1), ciz: or(2), cag: Math.round(or(3)), uc: Math.round(or(4) / 1000), n };
}
const f1 = (v) => v.toFixed(1).replace('.', ','), satir = (q) => `${q.ad}: ${f1(q.fps)} FPS, en yavaş kare ${Math.round(q.yavas)} ms, takılma ${q.tak}, oyun hesabı ${f1(q.adim)} ms, çizim hazırlığı ${f1(q.ciz)} ms, ${q.cag} çizim, ${q.uc} bin üçgen`;
export async function baslat(hiz = 1) {
  if (kap || G.mode !== 'play' || G.run) { if (G.run) UI.toast('Önce yarıktan çık'); return; }
  const P = G.P, S = G.S, kayit = JSON.stringify(S), yer = [P.x, P.z, P.hp, P.dir], ay = JSON.stringify(settings); G.tur = true; dur = false; pano(); G.auto = null; AKIS.sifirla(); settings.gfx = GQ.simdiki(); settings.gfxOto = false; settings.pil = false; settings.fps30 = false; resize();
  G.olc = (ms, a, c) => { if (!tut || ms > 400) return; const q = G.info(); L.push([ms, a, c, q.calls, q.triangles]); };
  const say = 4 * 17 + 4 * 8.5 + 8; let gec = 0; const de = (m, s) => { if ($('olm')) $('olm').textContent = m; if ($('olp')) { $('olp').style.transition = `width ${s}s linear`; $('olp').style.width = `${Math.min(100, (gec += s) / say * 100)}%`; } }, R = [], T = []; let son = null, kaldir = null, yuz = null;
  try {
    for (const [ad, x, z, r] of YER) { if (dur) break; de(`${ad} geziliyor`, 17); R.push(await topla(ad, x, z, r, 15.6 / hiz, r === 5)); }
    if (!dur) { de('Yüz yaratık çağrılıyor', 17); G.P.x = YUZ[1]; G.P.z = YUZ[2]; kaldir = sur(); yuz = await topla(...YUZ, 15.6 / hiz, false); kaldir(); kaldir = null; }
    if (!dur) {
      const k = R.reduce((p, q) => (q.fps < p.fps ? q : p)), Y = YER.find((q) => q[0] === k.ad), g0 = { ...settings.gfx }, ks = settings.keskin, D = [['Olduğu gibi', () => {}], [ks ? 'Keskin büyütme kapalı' : 'Keskin büyütme açık', () => { settings.keskin = !ks; }], ['Gölge kapalı', () => { settings.gfx.golge = 0; }], ['Çimen kapalı', () => { settings.gfx.ot = 0; }]];
      for (const [ad, f] of D) { if (dur) break; de(`En yavaş yer ${k.ad.toLocaleLowerCase('tr')}. Deneniyor: ${ad.toLocaleLowerCase('tr')}`, 8.5); settings.gfx = { ...g0 }; settings.keskin = ks; f(); saveSettings(); T.push(await topla(ad, Y[1], Y[2], Y[3], 7 / hiz, Y[3] === 5)); }
      settings.gfx = g0; settings.keskin = ks; if (!dur) { de('Köye dönülüyor, ısınma farkına bakılıyor', 8); son = await topla('Köy (ikinci)', YER[0][1], YER[0][2], YER[0][3], 6.5 / hiz); }
    }
  } finally {
    kaldir?.();     Object.assign(settings, JSON.parse(ay)); saveSettings(); const eski = JSON.parse(kayit); for (const k in S) delete S[k]; Object.assign(S, eski); [P.x, P.z, P.hp, P.dir] = yer; P.inv = 1.5; I.x = I.z = 0; G.olc = null; G.tur = false; resize(); UI.sync();
  }
  if (dur || R.length < 3 || !yuz || !son) { kap.remove(); kap = null; return UI.toast('Ölçüm yarıda bırakıldı'); }
  const kotu = R.reduce((p, q) => (q.fps < p.fps ? q : p)), en = T.slice(1).reduce((p, q) => (q.fps > p.fps ? q : p)), ios = navigator.userAgent.match(/OS (\d+[_\d]*) like Mac/)?.[1].replace(/_/g, '.');
  const yuk = GQ.KEYS.map((k) => `${k} ${GQ.at(k)}`).join(', '), M = [`ASTERRA HIZ ÖLÇÜMÜ, sürüm ${SURUM}`, `${ios ? 'iPhone, iOS ' + ios : navigator.userAgent.slice(0, 90)}; ekran ${screen.width}×${screen.height}, nokta oranı ${devicePixelRatio}`, `Grafik motoru ${G.motorAdi()}, tuval ${G.res()}, dünya oranı ${f1(CZ.oran() * 100)}%, çekirdek ${navigator.hardwareConcurrency || '?'}, model işçisi ${isciler()}`, `Tanınan güç ${C.guc}, kart ${C.kart || '?'}, bellek ${C.bellek || '?'}`, `Ayarlar: ${JSON.parse(ay).gfxOto ? 'otomatik, ' : ''}${yuk}, keskin ${settings.keskin ? 1 : 0}`, '', ...R.map(satir), satir(yuz), satir(son), '', `En yavaş yer: ${kotu.ad}`, ...T.map((q) => `  ${q.ad}: ${f1(q.fps)} FPS, en yavaş kare ${Math.round(q.yavas)} ms`), `Isınma farkı: ${f1(son.fps - R[0].fps)} FPS`].join('\n');
  const iyi = kotu.fps > 55 ? 'Oyun her yerde akıcı.' : kotu.fps > 40 ? `En yavaş yer ${kotu.ad.toLocaleLowerCase('tr')}, yine de oynanır.` : `${kotu.ad} telefonunu zorluyor.`, oner = en.fps > T[0].fps * 1.08 ? `Orada en çok işe yarayan: ${en.ad.toLocaleLowerCase('tr')} (${Math.round(T[0].fps)} yerine ${Math.round(en.fps)} FPS).` : 'Tek bir ayarı kapatmak belirgin fark yaratmıyor.';
  kap.innerHTML = `<div class="pl genis"><h2>Ölçüm bitti</h2><p>${iyi} ${oner}</p><table>${[...R, yuz, son].map((q) => `<tr><th>${q.ad}</th><td><b>${Math.round(q.fps)}</b> FPS</td><td>en yavaş ${Math.round(q.yavas)} ms</td><td>${q.tak} takılma</td></tr>`).join('')}</table><textarea id="olt" rows="4" readonly></textarea><p class="mute" id="olg">Sonucu kopyalayıp sohbete yapıştır, neyin yavaşlattığını oradan okurum.</p><div class="acts"><button id="olc" class="go">Sonucu kopyala</button><button id="olk">Kapat</button></div></div>`;
  $('olt').value = M; $('olk').onclick = () => { kap.remove(); kap = null; }; $('olc').onclick = async () => { const t = $('olt'); t.focus(); t.select(); t.setSelectionRange(0, M.length); let ok = false; try { await navigator.clipboard.writeText(M); ok = true; } catch { try { ok = document.execCommand('copy'); } catch { /* elle */ } } $('olg').textContent = ok ? 'Kopyalandı. Sohbete yapıştırabilirsin.' : 'Kopyalama izni yok. Metni elle seçip kopyala.'; };
}
