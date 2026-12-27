// Sunucunun denemesi. Önce başka bir pencerede: npm run sunucu. Sonra: npm run dene
const K = process.env.SUNUCU || 'http://localhost:8787', O = 'http://localhost:8000'; let hata = 0; const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (ad, v, ek = '') => { console.log(v ? 'tamam ' : 'HATA  ', ad, v ? '' : ek); if (!v) hata++; };
const kisi = (ad, ek = {}) => ({ ad, look: 'savasci', renk: 1, lvl: 5, at: 0, yer: 0, eq: { weapon: 'eski_kilic' }, ...ek }), yer = (x, d = 'i') => [Date.now(), x, 2, 0, d, 0, 0, 100, 0];
class U { constructor(kod, ad, kim = ad + '-kimlik', o) { this.L = []; this.ws = new WebSocket(`${K.replace('http', 'ws')}/oda/${kod}`, { headers: { Origin: O } }); this.ac = new Promise((r) => { this.ws.onopen = r; this.ws.onerror = r; }); this.kapan = new Promise((r) => { this.ws.onclose = (e) => { this.kod = e.code; r(e.code); }; }); this.ws.onmessage = (e) => this.L.push(e.data === 'o' ? { t: 'o' } : JSON.parse(e.data)); this.gir = this.ac.then(() => { this.yolla({ t: 'gir', v: 1, kim, o: o || kisi(ad) }); return bekle(120); }); } yolla(m) { this.ws.send(typeof m === 'string' ? m : JSON.stringify(m)); } al(t) { return this.L.filter((m) => m.t === t); } }
const oda = async () => (await (await fetch(K + '/oda', { method: 'POST', headers: { Origin: O } })).json()).kod;

ok('sağlık', (await (await fetch(K + '/saglik')).json()).tamam);
ok('yabancı site reddedilir', (await fetch(K + '/oda', { method: 'POST', headers: { Origin: 'https://kotu.example' } })).status === 403);
ok('oyunun adresi kabul edilir', (await fetch(K + '/oda', { method: 'POST', headers: { Origin: 'https://cazad00r.github.io' } })).headers.get('access-control-allow-origin') === 'https://cazad00r.github.io');
const kod = await oda(); ok('oda kodu', /^[A-HJKMNP-Z2-9]{5}$/.test(kod), kod);
{ const y = new U('ZZZZZ', 'Kayip'); ok('olmayan oda', (await y.kapan) === 4004, y.kod); }
const a = new U(kod, 'Ada'), _ = await a.gir, b = new U(kod, 'Bora'); await b.gir;
ok('ikinci oyuncu birinciyi görür', b.al('hos')[0]?.L[0]?.o.ad === 'Ada'); ok('birinci oyuncu ikinciyi görür', a.al('geldi')[0]?.o.ad === 'Bora');
b.yolla({ t: 'd', p: yer(12.5, 'a') }); await bekle(80); ok('hareket iletilir', a.al('d')[0]?.p[1] === 12.5 && a.al('d')[0].id === 2); ok('hareket sahibine dönmez', !b.al('d').length);
b.yolla({ t: 'd', p: [1, 'x', 2, 0, 'a', 0, 0, 100, 0] }); b.yolla({ t: 'd', p: yer(1, 'zzz') }); b.yolla('{bozuk'); await bekle(80); ok('bozuk veri iletilmez', a.al('d').length === 1);
b.yolla({ t: 'd', p: [...yer(13), 4.5, -999] }); await bekle(80); ok('hız iletilir ve sınırlanır', a.al('d')[1]?.p.length === 11 && a.al('d')[1].p[10] === -40); b.yolla({ t: 's', i: 3 }); await bekle(80); ok('hazır mesaj', a.al('s')[0]?.i === 3);
b.yolla({ t: 'k', o: kisi('<b>Bora</b>', { lvl: 6, eq: { weapon: '../x', chest: 'demir_zirh', yabanci: 'a' } }) }); await bekle(80); { const o = a.al('k')[0]?.o; ok('tanıtım süzülür', o?.lvl === 6 && !/[<>]/.test(o.ad) && !o.eq.weapon && o.eq.chest === 'demir_zirh' && !o.eq.yabanci, JSON.stringify(o)); }
b.yolla('p'); await bekle(80); ok('nabız', b.al('o').length === 1); ok('kimlik ötekilere gitmez', !JSON.stringify([a.L, b.L]).includes('kimlik'));
const c = new U(kod, 'Can'), d = new U(kod, 'Derya'); await c.gir; await d.gir; { const e = new U(kod, 'Efe'); ok('beşinci oyuncu giremez', (await e.kapan) === 4003, e.kod); }
{ const b2 = new U(kod, 'Bora'); await b2.gir; ok('kopan oyuncu aynı yerine döner', b2.al('hos')[0]?.id === 2 && (await b.kapan) === 4001, b.kod); ok('dönüş ayrılma sayılmaz', !a.al('gitti').length); b2.ws.close(1000); await bekle(150); ok('ayrılan bildirilir', a.al('gitti')[0]?.id === 2); }
{ for (let i = 0; i < 100; i++) d.yolla({ t: 'd', p: yer(i) }); await bekle(200); const n = a.al('d').length; ok('aşırı ileti kısılır', n <= 42, n); for (let i = 0; i < 60; i++) d.yolla({ t: 'd', p: yer(i) }); ok('sel gönderen kapatılır', (await Promise.race([d.kapan, bekle(1500)])) === 4008, d.kod); }
a.ws.close(1000); c.ws.close(1000); await bekle(200); { const g = new U(kod, 'Gece'); await g.gir; ok('boş oda yarım saat açık kalır', g.al('hos')[0]?.L.length === 0); g.ws.close(1000); }
console.log(hata ? `${hata} hata` : 'hepsi tamam'); process.exit(hata ? 1 : 0);
