// Akış denetiminin (js/akis.js) tarayıcısız denemesi: telefon taklidi ısınır, kısılır, soğur. Basamak kaç kez değişti, oyuncu ne kadar takılma gördü?
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; } };
const SEN = {
  'güçlü telefon': { kart: 6, islem: 4, isi: 0.2 },
  'ısınan telefon': { kart: 11, islem: 5, isi: 1.1 },
  'zayıf kart': { kart: 24, islem: 6, isi: 0.3 },
  'kalabalıkta zorlanan işlemci': { kart: 8, islem: 6, isi: 0.3, kalabalik: [120, 300, 16] },
  'düşük güç kipi (30 kare)': { kart: 7, islem: 5, isi: 0, taban: 33.3 },
  'çok zayıf': { kart: 46, islem: 14, isi: 0.2 },
  'sınırda gidip gelen': { kart: 13.5, islem: 5, isi: 0.45, dalga: 0.16 },
};
let tohum = 3; const R = () => ((tohum = (tohum * 16807) % 2147483647) / 2147483647); let kotu = 0;
for (const [ad, s] of Object.entries(SEN)) {
  localStorage.d = {}; const A = await import('../../js/akis.js?' + encodeURIComponent(ad)); const Y = A.Y; let deg = 0, once = 0, t = 0, isi = 0, takil = 0, yari = 0, otuz = 0; const iz = []; let sonD = -99, titre = 0, yon = 0; A.kur(() => {});
  while (t < 1800) { // yarım saat
    const kis = 1 + Math.max(0, isi - 0.45) * 1.5, dal = 1 + (s.dalga || 0) * Math.sin(t / 23), k = s.kalabalik && t > s.kalabalik[0] && t < s.kalabalik[1];
    const g = s.kart * (0.22 + 0.6 * Y.oran ** 2 + 0.1 / Y.golge + 0.08 * Y.isik / 3) * kis * dal, c = (s.islem + (k ? s.kalabalik[2] * (0.45 + 0.55 * Y.lod) * (Y.cpu ? 0.8 : 1) : 0)) * kis, is = c * (0.95 + R() * 0.1), ham = Math.max(g, c, s.taban || 0) * (0.96 + R() * 0.08), ms = Math.max(Y.yari ? 2 : 1, Math.ceil(ham / 16.67 - 0.02)) * 16.67;
    t += ms / 1000; isi += (s.isi * (g + c) / 33 - isi * 0.62) * ms / 1000 / 150; if (ms > (Y.yari ? 34 : 17)) takil += ms / 1000; A.ekle(ms, is, Y.yari ? 33.4 : 16.7); if (Y.yari) otuz += ms / 1000;
    const b = Y.kat + (Y.cpu ? 0.5 : 0) + (Y.yari ? 10 : 0); if (b !== once) { deg++; const y = Math.sign(b - once); if (yon && y !== yon && t - sonD < 30) titre++; yon = y; sonD = t; iz.push(`${Math.round(t)}sn:${once}→${b}`); once = b; } if (Y.kat > 3) yari += ms / 1000;
  }
  console.log(`${ad.padEnd(30)} değişim ${String(deg).padStart(3)}, 30 sn içinde geri dönüş ${titre}, 60 karenin altında geçen süre ${Math.round(takil)} sn, en alt basamaklarda ${Math.round(yari)} sn, 30 karede ${Math.round(otuz)} sn, son basamak ${once}\n     ${iz.slice(0, 14).join('  ')}${iz.length > 14 ? ' …' : ''}`);
}
