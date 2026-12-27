// Hesap adının kimliği. Oyun ve sunucu aynı kuralı kullanır: "Işık", "ışık" ve "Isik" aynı hesaptır, benzer adla başkasının yerine geçilemez.
export function adKimligi(ad) {
  if (typeof ad !== 'string') return null; const t = ad.normalize('NFC').trim(); if (!/^[A-Za-zÇĞİÖŞÜçğıöşü0-9_]{3,16}$/.test(t)) return null;
  return t.replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
// Şifre telefondan çıkmaz: 210 bin turla geri çevrilemeyen bir anahtara dönüşür, sunucuya yalnız o gider
const kod64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export async function anahtar(ad, sifre) { const T = new TextEncoder(), k = await crypto.subtle.importKey('raw', T.encode(sifre.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']); return kod64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: T.encode('asterra:' + adKimligi(ad)), iterations: 210000 }, k, 256)); }
