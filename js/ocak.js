// Borin'in ocağı ve örsü: ham cevher ocakta zamanla külçeye döner, eşya hazırlığı örste bekler. Süre oyun kapalıyken de işler.
// Kayıt: S.ock { u güven puanı, f ocak gözleri [{ t kademe, n külçe, b başlangıç, s süre }], o örsteki işler [{ u eşya, up, b, s, ti tılsım }] }. Eşyada it.dn: [basamak, tutmayan deneme]
import * as D from './data.js';
import * as DG from './denge.js';
import { G, itemOf, restat, save } from './game.js';
import { itemLvl } from './esya.js';
import * as ZN from './zanaat.js';
import * as QS from './quest.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import { night } from './asci.js';

const { min, max, random, round, ceil } = Math, S = () => G.S, O = () => S().ock;
const simdi = () => Date.now();
// Saat geri alınsa da iş başladığı süreden uzun beklemez
const kalan = (j) => max(0, min(j.s, j.s - (simdi() - j.b) / 1000)); export { kalan };
export const sureYazi = (s) => { s = ceil(s); if (s < 60) return `${s} sn`; const d = ceil(s / 60), h = Math.floor(d / 60); return h ? `${h} sa${d % 60 ? ` ${d % 60} dk` : ''}` : `${d} dk`; };

// ---------- Güven ----------
export const rutbe = () => DG.rutbe(O().u), izin = () => DG.RUTBE[rutbe()][2];
function guven(n) { const a = rutbe(); O().u += n; const b = rutbe(); if (b > a) { UI.banner(`Borin'in güveni: ${DG.RUTBE[b][0]}`, `Artık +${DG.RUTBE[b][2]} basamağına kadar dövüyor`); A.play('quest'); } }
export { guven };

// ---------- Cevher ----------
export const cevherSay = (t) => (t ? ZN.sayi(DG.cevher(t)) : S().iron);
export const cevherEkle = (t, n) => { if (t) ZN.ekle(DG.cevher(t), n); else S().iron += n; };
export const adi = (t) => (t ? D.MATS[DG.cevher(t)].name : 'Demir Cevheri');
// Bir yaratığın seviyesine göre taşıdığı cevher
export const kademeOf = (l) => DG.kademe(l);

// ---------- Ocak ----------
export const gozler = () => { const n = max(DG.goz(rutbe()), O().f.length); return Array.from({ length: n }, (_, i) => O().f[i] || null); };
/** Bu kademeden en çok kaç külçe eritilebilir */
export function enCok(t) { const c = DG.erit(t); return min(DG.YIGIN, Math.floor(cevherSay(t) / c.ham), t ? ZN.sayi(DG.kulce(t - 1)) : 99, Math.floor(S().gold / c.gold)); }
export function erit(t, n) {
  n = min(n, enCok(t)); if (n < 1 || O().f.length >= DG.goz(rutbe())) return false; const c = DG.erit(t, n); cevherEkle(t, -c.ham); if (t) ZN.ekle(DG.kulce(t - 1), -c.alt); S().gold -= c.gold;
  O().f.push({ t, n, b: simdi(), s: c.s }); A.play('smith'); UI.sync(); save(); return true;
}
/** Göz kaç külçe verdi, kaçı hâlâ pişiyor. Biten külçeler teker teker alınabilir */
export const piskin = (j) => min(j.n, Math.floor((j.s - kalan(j)) / (j.s / j.n) + 1e-6));
export function al(i) {
  const j = O().f[i]; if (!j) return 0; const n = piskin(j); if (!n) return 0; ZN.ekle(DG.kulce(j.t), n); guven(n * (j.t + 1)); S().stat.kul = (S().stat.kul || 0) + n;
  if (n >= j.n) O().f.splice(i, 1); else { const bir = j.s / j.n; j.n -= n; j.s -= bir * n; j.b += bir * n * 1000; } A.play('item'); UI.sync(); save(); return n;
}

// ---------- Örs ----------
// Eşyanın hangi yaratık malzemelerini istediği seviyesine ve yerine göre sabittir
const AV = [['domuz_dis', 'kurt_post', 'kabuk', 'kumas', 'goblin'], ['spor', 'kemik', 'ipek', 'goblin', 'cekirdek'], ['kok', 'balcik', 'tuy', 'kor', 'golge'], ['cekirdek', 'golge', 'kemik', 'ipek', 'kor'], ['tuy', 'kabuk', 'kumas', 'cekirdek', 'golge']], YER = ['weapon', 'shield', 'head', 'chest', 'glove', 'boots', 'ring', 'neck'];
export function bedel(it) {
  const l = itemLvl(it), t = DG.kademe(l), c = DG.dovme(it.up, l), i = max(0, YER.indexOf(D.ITEMS[it.id].slot)), m = { [DG.kulce(t)]: c.kulce };
  if (c.mlz) m[AV[t][i % 5]] = c.mlz; if (c.mlz2) m[AV[t][(i + 2) % 5]] = c.mlz2; if (c.muhur) m.muhur = c.muhur;
  return { ...c, t, m, sans: DG.sebat(it.up, it.dn?.[0] === it.up ? it.dn[1] : 0) };
}
export const is = (it) => O().o.find((j) => j.u === it?.u);
/** Dövmeye engel olan ilk şart; yoksa boş yazı */
export function engel(it) {
  if (it.up >= DG.UP_MAX) return 'Bu eşya en yüksek basamakta'; const c = bedel(it), r = rutbe();
  if (is(it)) return ''; if (it.up + 1 > izin()) { const n = DG.RUTBE.findIndex((q) => q[2] > it.up); return `Borin +${it.up + 1} için sana henüz güvenmiyor. "${DG.RUTBE[n][0]}" olman gerekir`; }
  if (c.gece && !night()) return `+${it.up + 1} yalnız gece dövülür. Ateş başında geceye kadar dinlenebilirsin`;
  if (c.s && O().o.length >= DG.ors(r)) return 'Örs dolu. Önce bekleyen işi bitir'; if (S().gold < c.gold) return 'Altının yetmiyor'; if (S().dust < c.dust) return 'Yarık tozun yetmiyor'; if (!ZN.yeter(c.m)) return 'Malzemen eksik'; return '';
}
/** Malzemeyi verir. Kısa işler hemen, ötekiler süre dolunca vurulur. Dönüş: true sonuç hazır, 'bekle' örste */
export function basla(it, ti = false) {
  if (engel(it) || is(it)) return null; const c = bedel(it); if (ti && (!c.duser || ZN.sayi('tilsim') < 1)) ti = false; ZN.harca(c.m); if (ti) ZN.ekle('tilsim', -1); S().gold -= c.gold; S().dust -= c.dust; const j = { u: it.u, up: it.up, b: simdi(), s: c.s, ti: ti ? 1 : 0, h: c.sans }; it.dv = 1; O().o.push(j); if (c.s) { A.play('smith'); UI.sync(); save(); return 'bekle'; } return vur(it);
}
/** Son çekiç: tutarsa artı yükselir. Tutmazsa malzeme gider, bir sonraki şans artar; +8 ve üstünde tılsımsız eşya bir basamak iner */
export function vur(it) {
  const j = is(it); if (!j || kalan(j) > 0) return null; O().o.splice(O().o.indexOf(j), 1); delete it.dv; const c = DG.dovme(j.up, itemLvl(it)), ok = random() < j.h; guven((j.up + 1) * (ok ? 3 : 2)); let r;
  if (ok) { it.up = min(DG.UP_MAX, it.up + 1); if (it.dn?.[0] <= j.up) delete it.dn; r = { ok: 1, yazi: `Tuttu. Eşyan artık +${it.up}.` }; QS.upgraded(); }
  else { const f = it.dn?.[0] === j.up ? it.dn[1] + 1 : 1, g = max(1, round(c.kulce * 0.3)); it.dn = [j.up, f]; ZN.ekle(DG.kulce(DG.kademe(itemLvl(it))), g); S().stat.kir = (S().stat.kir || 0) + 1; const d = c.duser && !j.ti; if (d) it.up--; r = { ok: 0, yazi: `${d ? `Tutmadı, eşyan +${it.up} basamağına indi.` : j.ti ? 'Tutmadı. Tılsım kırıldı, artın yerinde.' : 'Tutmadı, eşyan sağlam.'} ${g} külçe geri çıktı, sonraki denemede şansın %${round(DG.sebat(j.up, f) * 100)}.` }; }
  restat(); A.play(ok ? 'smith' : 'no'); if (ok && it.up >= 7) A.play('rare'); UI.sync(); save(); return r;
}
export const hazir = () => O().o.some((j) => !kalan(j)) || O().f.some((j) => piskin(j) >= j.n);

// ---------- Tılsım ----------
export const tilsimBedel = () => ({ gold: 600 + 50 * S().lvl, dust: 6, m: { muhur: 2 } });
export function tilsim() { const c = tilsimBedel(); if (S().gold < c.gold || S().dust < c.dust || !ZN.yeter(c.m)) return false; ZN.harca(c.m); S().gold -= c.gold; S().dust -= c.dust; ZN.ekle('tilsim'); A.play('efsun'); UI.sync(); save(); return true; }

// ---------- Haber ----------
let ck = 5, soyle = 0;
export function update(dt) { if ((ck -= dt) > 0) return; ck = 3; const h = O().o.filter((j) => !kalan(j)).length * 100 + O().f.filter((j) => piskin(j) >= j.n).length; if (h > soyle && G.mode === 'play' && !G.run) UI.toast(h >= 100 && Math.floor(h / 100) > Math.floor(soyle / 100) ? 'Borin hazır: son çekici vurmak için seni bekliyor' : 'Ocaktaki külçelerin pişti', 3600); soyle = h; }
/** Açılışta: eşyası kalmamış işler silinir */
export function onar() { const o = O(); o.u = o.u > 0 ? o.u : 0; o.o = (o.o || []).filter((j) => itemOf(j.u)); o.f = (o.f || []).filter((j) => j.t in DG.MADEN && j.n > 0 && j.s > 0); for (const it of S().inv) if (it.dv && !is(it)) delete it.dv; }
