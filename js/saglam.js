// Kayıt sağlığı. Bir sayaç bozulursa (sayı olmayan bir değer, kayda boş yazılır) oyuna giriş yarıda kalıyordu.
// onar: açılan kaydın bozuk alanlarını düzeltir. zirh: oyun sürerken sayaçlara sayı olmayan değer yazılmasını engeller.
const say = (v) => typeof v === 'number' && Number.isFinite(v), { max } = Math;
const TOP = ['tree', 'stat', 'kc', 'hc', 'mlz', 'ruh', 'ust', 'dmn', 'yb', 'mev', 'ev', 'mq', 'mdn', 'ktp', 'itb', 'itr', 'gnm', 'bav', 'kel', 'krr']; // içinde sayaç duran alanlar
const AD = { gold: 'altın', lvl: 'seviye', xp: 'deneyim', iron: 'demir', dust: 'yarık tozu', rune: 'efsun taşı', potions: 'iksir', pts: 'yetenek puanı' };
export const adlar = (L) => { const a = [...new Set(L.map((k) => AD[k]).filter(Boolean))]; return a.join(', '); };

// f: yeni bir savaşçının boş kaydı. Düzeltilen alanların adlarını döndürür, kaydı yerinde değiştirir
export function onar(s, f) {
  const L = [], nes = (v) => v && typeof v === 'object' && !Array.isArray(v);
  s.inv = (Array.isArray(s.inv) ? s.inv : f.inv).filter(nes);
  for (const i of s.inv) {
    if (!say(i.up)) { i.up = 0; L.push('esya'); } if ('l' in i && !say(i.l)) { delete i.l; L.push('esya'); }
    if (i.a) { const a = Array.isArray(i.a) ? i.a.filter((q) => Array.isArray(q) ? q.every((v) => v !== null && v === v) : nes(q)) : []; if (a.length !== i.a.length) { i.a = a; L.push('esya'); } }
    if (i.h !== undefined) { if (!nes(i.h)) { delete i.h; L.push('esya'); } else { for (const k of ['n', 'c', 's', 'l']) if (!say(i.h[k])) { i.h[k] = k === 'l' ? 1 : 0; L.push('esya'); } for (const k of ['k', 'b']) if (!nes(i.h[k])) i.h[k] = {}; else for (const q in i.h[k]) if (!say(i.h[k][q])) delete i.h[k][q]; } }
  }
  const lv = say(s.lvl) && s.lvl >= 1 ? s.lvl : max(1, ...s.inv.map((i) => i.l || 1));
  for (const k in f) {
    const a = f[k], v = s[k]; if (a === null || k === 'inv') continue;
    if (typeof a === 'number' ? say(v) : typeof v === typeof a && v !== null && Array.isArray(v) === Array.isArray(a)) continue;
    // Seviye eşyalardan bulunur; altının kaç olduğu bilinemez, yerine seviyeye göre bir kese verilir
    s[k] = k === 'lvl' ? lv : k === 'gold' ? 50 + 10 * lv : k === 'uid' ? 1 + max(3, ...s.inv.map((i) => i.u || 0)) : a; L.push(k);
  }
  for (const k of TOP) for (const q in s[k]) { const v = s[k][q]; if (v === null || (typeof v === 'number' && !say(v))) { if (say(f[k]?.[q])) s[k][q] = f[k][q]; else delete s[k][q]; L.push(k + '.' + q); } }
  for (const k in s.sd) if (!nes(s.sd[k])) { delete s.sd[k]; L.push('sd'); } else if ('n' in s.sd[k] && !say(s.sd[k].n)) { s.sd[k].n = 0; L.push('sd'); }
  if (s.ct && (!nes(s.ct) || [...(Array.isArray(s.ct.L) ? s.ct.L : [null]), s.ct.x].some((c) => c !== undefined && (!nes(c) || !['n', 'd', 'lv', 'w'].every((q) => say(c[q])))))) { delete s.ct; L.push('ct'); }
  return L;
}

// Sayaçlar yalnız sayı kabul eder; bozuk bir değer gelirse eski değer kalır ve nereden geldiği bir kez bildirilir
export function zirh(s, f, haber) {
  for (const k in f) if (typeof f[k] === 'number') { let v = say(s[k]) ? s[k] : f[k]; Object.defineProperty(s, k, { enumerable: true, configurable: true, get: () => v, set: (n) => { if (say(n)) v = n; else haber(k, new Error(k)); } }); }
  return s;
}
