// Hesap adının kimliği. Oyun ve sunucu aynı kuralı kullanır: "Işık", "ışık" ve "Isik" aynı hesaptır, benzer adla başkasının yerine geçilemez.
export function adKimligi(ad) {
  if (typeof ad !== 'string') return null; const t = ad.normalize('NFC').trim(); if (!/^[A-Za-zÇĞİÖŞÜçğıöşü0-9_]{3,16}$/.test(t)) return null;
  return t.replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
