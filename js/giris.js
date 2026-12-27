// Açılış mührü, ana menü (savaşçı seçme) ve savaşçı yaratma ekranı. Üç boyutlu sahne js/salon.js içinde.
import * as Game from './game.js';
import * as SN from './salon.js';
import { zoneAt } from './world.js';
import { ICONS } from './icons.js';
import { openNotes, notesOnce } from './notlar.js';
import { play, initAudio } from './audio.js';
import { askName } from './ad.js';
import { SINIF, sinif, kur } from './sinif.js';
import { V, AD, GEC } from './yer.js';
import { ag } from './indir.js';
import * as HS from './hesap.js';

const { G, LOOKS, SLOTS } = Game, $ = (i) => document.getElementById(i), svg = (n) => `<svg viewBox="0 0 512 512" aria-hidden="true">${ICONS[n]}</svg>`;
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; }, press = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };

// ---------- Açılış mührü: yükleme ilerledikçe yedi kristal yerine oturur ----------
const KR = ['Yeşil Kristal, ormanın nefesi', 'Mavi Kristal, bataklığın dibinde', 'Beyaz Kristal, buzun kalbinde', 'Kızıl Kristal, bir lordun göğsünde yanıyor', 'Mor Kristal, yeri unutuldu', 'Altın Kristal, yeri unutuldu', 'Yedincisi çatlak. O sende.'];
const TIPS = ['Tam vuruş anında kaçınırsan zaman yavaşlar ve enerji kazanırsın.', 'Kalkanı son anda kaldırırsan saldıranı sersemletirsin.', 'Ağır saldırı kalkan kırar.', 'Kırmızı alan nereye vurulacağını gösterir. Dolmadan çık.', 'Haritada bir yere dokun, savaşçın oraya kendisi yürür.', 'Hız iksiri üç dakika boyunca adımlarını hızlandırır.', 'Gezginlerden birini grubuna çağırabilirsin.', 'Gece yaratıklar daha çok deneyim verir.', 'Tuttuğun balığı ateş başında pişir, bir süre güçlenirsin.', 'Bir takımdan iki parça bile ek güç verir.', 'Efsuncu, eşyana yeni özellikler işler.', 'Eşyanı beşe çıkarınca silahın parlamaya başlar.', 'Her yetenek için iki rün yolundan birini seçebilirsin.', 'Sandığın anahtarı yalnız onu bekleyen muhafızdadır.', 'Ateş başında sabaha ya da geceye kadar dinlenebilirsin.', 'Düğmelerin yerini ve boyutunu ayarlardan değiştirebilirsin.'];
const M = $('muhur'), kr = [...M.querySelectorAll('.seal>i')], ln = [...M.querySelectorAll('.l')]; let lit = 0, tipT;
kr.forEach((e, i) => { e.style.setProperty('--c', SN.KRISTAL[i]); e.style.setProperty('--d', `${(i * 0.4).toFixed(1)}s`); });
// Gemi yolculuğu: yükleme ekranı üç gecelik sefere döner
const SEFER = GEC?.sefer, GECE = GEC?.y ? ['Birinci gece. Marlin\'in omurgası her dalgada biraz daha susuyor, demek alışıyor.', 'İkinci gece. Yıldızlar yer değiştirdi. Aldric\'in çizgilerinden biri tam başının üstünde.', 'Üçüncü gece. Uzakta bir çan. Bir daha. Sayıyor gibi.', 'Rüzgâr kesildi. Yelkeni toplama, bekle. Kıyı seni bulur.'] : ['Birinci gece. Limanın ışıkları geride kaldı, tuzun kokusu kalmadı.', 'İkinci gece. Bir balina gemiyle aynı yöne gidiyor, acelesi yok.', 'Üçüncü gece. Çam kokusu geldi. Demek kara yakın.', 'Sabah oldu. Gümüş Göl\'ün ağzında köyün dumanı görünüyor.'];
let zayif = false;
export function progress(k) { const z = ag.acik > 0 && ag.son > 0 && Date.now() - ag.son > 6000; if (z !== zayif) { zayif = z; $('tip').textContent = z ? 'İnternet bağlantısı zayıf. Kalan dosyalar bekleniyor, yeniden deneniyor.' : ''; } if (SEFER) { const i = Math.min(3, Math.floor(k * 3.6)); if ($('load').dataset.i !== String(i)) { $('load').dataset.i = i; $('load').textContent = GECE[i]; } M.style.setProperty('--p', k); return; } const n = Math.min(7, Math.floor(k * 7 + 0.02)); while (lit < n) { kr[lit].classList.add('on'); ln[lit].classList.add('on'); $('load').textContent = KR[lit]; lit++; } M.style.setProperty('--p', k); }
{ let i = Math.floor(Math.random() * TIPS.length); const next = () => { if (!zayif) $('tip').textContent = SEFER ? '' : TIPS[i++ % TIPS.length]; }; next(); tipT = setInterval(next, 4200); }
export function fail(t) { clearInterval(tipT); $('tip').textContent = t; $('load').textContent = 'Mühür açılmadı'; }

// ---------- Soru kutusu ----------
function ask(b, t, ok, done) { $('sorb').textContent = b; $('sort').textContent = t; $('sorok').textContent = ok; $('sor').hidden = false; $('sorno').onclick = () => { $('sor').hidden = true; }; $('sorok').onclick = () => { $('sor').hidden = true; done(); }; }

// ---------- Savaşçı seçme ----------
let L = [], cur = 0, start = () => {};
const label = (s) => s.ad || 'Adsız savaşçı', dur = (t) => (t >= 3600 ? `${Math.floor(t / 3600)} sa ${Math.floor(t % 3600 / 60)} dk` : `${Math.max(1, Math.round(t / 60))} dk`), names = (but) => L.filter((s, i) => s && i !== but).map((s) => s.ad);
function rows() {
  $('yuvalar').replaceChildren(...L.flatMap((s, i) => { if (!s) return []; const b = el(`<button data-y="${i}"><canvas width="112" height="112"></canvas><span><b></b><small>Seviye ${s.lvl}<span class="lk">, ${SINIF[sinif(s)].ad}</span></small></span></button>`); b.querySelector('b').textContent = label(s); Game.preview(s); Game.heroPic(b.firstChild, 0.3, true); b.onclick = () => { if (cur !== i) { sel(i, true); play('ui'); } else SN.greet(); }; return [b]; }));
  const f = L.filter((s) => !s).length; $('new').hidden = !f; $('bos').textContent = f === SLOTS ? 'İlk savaşçını yarat' : `${f} boş yer`; $('salon').classList.toggle('bos', f === SLOTS);
}
function sel(i, hail) {
  cur = i; const s = L[i]; $('kim').hidden = $('cont').hidden = !s; for (const b of $('yuvalar').children) press(b, +b.dataset.y === i); Game.preview(s, hail); if (!s) return; Game.useSlot(i);
  const z = (s.yer || 0) !== V ? AD[s.yer || 0] : s.pos ? zoneAt(s.pos[0], s.pos[1]).name : 'Asterra Köyü'; $('kad').textContent = label(s); $('kunv').textContent = [`${s.lvl}. seviye ${SINIF[sinif(s)].ad.toLocaleLowerCase('tr')}`, s.title].filter(Boolean).join(', ');
  $('kbil').innerHTML = `<div><dt>Güç</dt><dd>${Game.power()}</dd></div><div><dt>Yer</dt><dd>${z}</dd></div><div><dt>Süre</dt><dd>${dur(s.time || 0)}</dd></div>`; $('kkr').innerHTML = SN.KRISTAL.map((c, k) => `<i style="--c:${k < (s.shards || 0) ? c : '#33475a'}"></i>`).join('');
}
function salon(hail) { $('pick').hidden = true; $('salon').hidden = false; $('start').classList.remove('yarat'); SN.zoom(false); L = Array.from({ length: SLOTS }, (_, i) => Game.loadSave(i)); rows(); const n = Game.slotNow(); sel(L[n] ? n : Math.max(0, L.findIndex(Boolean)), hail); }
// Buluttan kayıt gelince menü yeniden çizilir; savaşçı yaratılıyorsa dokunulmaz
export function tazele() { if (G.mode === 'title' && $('pick').hidden && !$('salon').hidden) salon(); }
function enter(s) { if (G.lost) return; const go = () => start(s); if (!s.look) return create(s); if (!s.ad) return askName({ v: '', go: 'Oyna', text: 'Artık her savaşçının bir adı var. Seninkinin adı ne olsun?', taken: names(cur), done: (ad) => { s.ad = ad; go(); } }); go(); }

// ---------- Savaşçı yaratma ----------
// Yanında bulunanlar: küçük bir başlangıç farkı, sonradan herkes hepsine ulaşır
const ESYA = [['gold', 'Dolu bir kese', '40 altın', (s) => { s.gold += 40; }], ['iron', 'Demirci çekici', '8 demir', (s) => { s.iron += 8; }], ['haste', 'Avcı matarası', '4 hız iksiri', (s) => { s.hizn += 4; }], ['rune', 'Keşiş tespihi', '1 yetenek puanı', (s) => { s.pts += 1; }]];
// Yaratma ekranında ileride kuşanılacak takımın önizlemesi; kayda girmez
const VITRIN = { savasci: ['yed_kilic', 'ay_kalkani', 'sovalye_zirhi', 'sovalye_botu', 'sovalye_eldiven'], okcu: ['karaagac_yay', 'izci_oklugu', 'keh_zirh', 'keh_bot', 'keh_eldiven'], buyucu: ['kristal_asa', 'safak_kitabi', 'kristal_zirh', 'ejder_botu', 'kristal_eldiven'] };
const kusat = (s) => { s.inv = VITRIN[sinif(s)].map((id, i) => ({ u: i + 1, id, up: 0 })); s.eq = { weapon: 1, shield: 2, chest: 3, boots: 4, glove: 5 }; return s; };
let N = { look: 'savasci', renk: 0, es: 0, sinif: 'savasci' };
const ADYAZI = { savasci: 'Seni ormanın kıyısında bulduklarında kılıcının kabzasında bir ad kazılıydı.', okcu: 'Çınara saplı okun gövdesine ince bir uçla bir ad kazınmıştı.', buyucu: 'Kristali avucundan aldıklarında, içindeki ışık bir ad yazdı.' };
function create(old) {
  $('salon').hidden = true; $('pick').hidden = false; $('start').classList.add('yarat'); SN.zoom(true); $('pback').innerHTML = svg('back'); N = { look: old?.look || 'savasci', renk: old?.renk || 0, es: 0, sinif: sinif(old) };
  let zirhli = false; const zy = () => { press($('pzir'), zirhli); $('pzir').textContent = zirhli ? 'Başlangıç hâlini gör' : 'Zırhlı hâlini gör'; }; zy(); $('pzir').onclick = () => { zirhli = !zirhli; play('ui'); zy(); draw(1); };
  const draw = (hail) => { { const q = old ? { ...old, ...N } : { ...kur(Game.newSave(), N.sinif), look: N.look, renk: N.renk }; Game.preview(zirhli ? kusat(q) : q, hail); } for (const b of $('sinifs').children) press(b, b.dataset.s === N.sinif); $('shik').textContent = SINIF[N.sinif].hik; $('syaz').textContent = SINIF[N.sinif].yazi; $('gad').textContent = LOOKS[N.look][0]; $('pick').classList.toggle('bekle', !Game.lookReady(N.look)); Game.needLook(N.look).then(() => $('pick').classList.toggle('bekle', !Game.lookReady(N.look)), () => {}); $('gyaz').textContent = LOOKS[N.look][1]; for (const b of $('picks').children) press(b, b.dataset.k === N.look); for (const b of $('renk').children) press(b, +b.dataset.r === N.renk); for (const b of $('esya').children) press(b, +b.dataset.e === N.es); $('rad').textContent = SN.RENK[N.renk][0]; }, on = (b, f) => { b.onclick = () => { f(); draw(f.h); play('ui'); }; return b; };
  $('sinifs').replaceChildren(...Object.entries(SINIF).map(([k, c]) => on(el(`<button data-s="${k}">${svg(c.ic)}<b>${c.ad}</b><small>${c.kisa}</small></button>`), Object.assign(() => { N.sinif = k; }, { h: 1 })))); $('sinifk').hidden = !!old;
  // Sınıfa yakışan görünümler önde durur; son düğme hepsini açar. Resimler hazırdır, model seçilince yüklenir
  let hepsi = !!old && (LOOKS[N.look]?.[2] ?? 'savasci') !== N.sinif;
  const kart = () => { const K = Object.keys(LOOKS), own = K.filter((k) => LOOKS[k][2] === N.sinif), rest = K.filter((k) => LOOKS[k][2] !== N.sinif), b = el(`<button class="hep" aria-label="${hepsi ? 'Yalnız sınıfa yakışanlar' : 'Bütün görünümler'}">${hepsi ? 'Daha az' : `+${rest.length}`}</button>`); b.onclick = () => { hepsi = !hepsi; play('ui'); kart(); draw(); };
    $('picks').replaceChildren(...(hepsi ? [...own, ...rest] : own).map((k) => on(el(`<button data-k="${k}" aria-label="${LOOKS[k][0]}"><img src="insan/yuz/${k}.webp" alt="" width="96" height="96"></button>`), Object.assign(() => { N.look = k; }, { h: 1 }))), b); };
  for (const b of $('sinifs').children) { const f = b.onclick; b.onclick = (e) => { const d = b.dataset.s !== N.sinif; if (d) { const k = Object.keys(LOOKS).find((k) => LOOKS[k][2] === b.dataset.s); if (LOOKS[N.look][2] === N.sinif) N.look = k; } N.sinif = b.dataset.s; kart(); f(e); }; } kart();
  $('renk').replaceChildren(...SN.RENK.map(([n, c], i) => on(el(`<button data-r="${i}" aria-label="${n}" style="--c:${c}"></button>`), () => { N.renk = i; })));
  $('esya').replaceChildren(...ESYA.map(([ic, n, t], i) => on(el(`<button data-e="${i}">${svg(ic)}<span><b>${n}</b><small>${t}</small></span></button>`), () => { N.es = i; }))); $('esya').hidden = !!old; $('esya').previousElementSibling.hidden = !!old; draw(1);
  $('pback').onclick = () => salon(); $('pgo').onclick = () => askName({ v: old?.ad || '', go: 'Maceraya başla', text: ADYAZI[N.sinif], taken: names(old ? cur : -1), done: (ad) => {
    let s = old; if (s) Object.assign(s, { look: N.look, renk: N.renk, ad }); else { s = { ...kur(Game.newSave(), N.sinif), look: N.look, renk: N.renk, ad }; ESYA[N.es][3](s); const i = L.findIndex((x) => !x); Game.useSlot(cur = Math.max(0, i)); } start(s);
  } });
}

// Yükleme bitti: kapı açılır. Menüden yeniden açıldıysa ya da test sırasında kapı beklenmez
export function open(begin) {
  start = begin; salon(); $('new').onclick = () => { play('ui'); create(); }; $('cont').onclick = async () => { initAudio(); play('ui'); const b = $('cont'); if (b.disabled) return; b.disabled = true; const ok = await HS.hazir(L[cur]?.kid); b.disabled = false; if (ok && L[cur]) enter(L[cur]); }; $('nts').onclick = () => openNotes(); $('adk').innerHTML = svg('pen'); $('sil').innerHTML = svg('trash');
  $('adk').onclick = () => askName({ v: L[cur].ad, taken: names(cur), done: (ad) => { L[cur].ad = ad; Game.writeSlot(cur, L[cur]); salon(); } });
  $('sil').onclick = () => { const s = L[cur]; ask(`${label(s)} silinsin mi?`, `${s.lvl}. seviyedeki bu savaşçı, eşyaları ve bütün ilerlemesi kalıcı olarak silinir.${HS.buluttaMi(s.kid) ? ' Buluttaki yedeği de silinir.' : ''} Geri alınamaz.`, 'Kalıcı olarak sil', () => { Game.dropSave(cur); HS.silindi(s.kid); salon(); }); };
  clearInterval(tipT); let back = false; try { back = sessionStorage.getItem('eq-salon') === '1'; sessionStorage.removeItem('eq-salon'); } catch {}
  const any = L.some(Boolean), go = () => { M.classList.add('ac'); SN.enter(); setTimeout(() => { M.hidden = true; }, 1100); if (any) { notesOnce(true); SN.greet(); } else { notesOnce(false); create(); } };
  // Harita değiştiyse menüye uğranmaz: karaya çıkılır. Düğme, tarayıcının sesi açması için gereken dokunuştur
  if (GEC && L[GEC.s]) { const s = L[GEC.s]; Game.useSlot(GEC.s); cur = GEC.s; M.classList.add('tam'); $('tip').hidden = true; $('load').textContent = SEFER ? GECE[3] : `${label(s)}, ${AD[V]}'da`; $('bas').textContent = SEFER ? 'Karaya çık' : 'Devam et'; $('bas').hidden = false; M.onclick = () => { M.onclick = null; initAudio(); play('level'); SN.skip(); $('bas').textContent = 'Başlamak için dokun'; start(s); }; if (Game.G.manual || window.__sefer) M.onclick(); return; }
  if (back) { M.hidden = true; SN.skip(); return; } M.classList.add('tam'); $('tip').hidden = true; $('bas').hidden = false; M.onclick = () => { M.onclick = null; initAudio(); play('level'); go(); };
}
