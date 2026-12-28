// Asterra dengesi: ilerleme hızı, dövüş süresi, maden, demirci ve efsun sayılarının tamamı buradadır. Yalnız sayı ve kural, içinde oyun nesnesi yoktur.
// Hedef: günde iki saat oynayan biri 10. seviyeye iki günde, 30. seviyeye üç dört haftada, 50. seviyeye iki üç ayda gelir.
const { min, max, round, floor } = Math;
/** Eşiği aşan pay yarı değerinde sayılır: üst üste binen yüzdeler gücü patlatmaz */
export const yumusak = (v, s) => (v <= s ? v : s + (v - s) * 0.5);

// ---------- Seviye ----------
// Eski ihtiyaç görev ödüllerinin ölçüsü olarak kalır; yeni ihtiyaç bunun hiz(l) katıdır
export const killsFor = (l) => 3.5 + 2.6 * l ** 1.27;
export const olcu = (l) => round((7 + 4.2 * l) * killsFor(l));
export const hiz = (l) => min(6.5, 1.4 + (l - 1) * 0.6);
export const xpNeed = (l) => round(olcu(l) * hiz(l) / 5) * 5;
// Seviyenin çok altındaki yaratık az öğretir
export const geride = (d) => (d <= 4 ? 1 : d <= 7 ? 0.35 : d <= 12 ? 0.15 : 0.05);
// Geride kalan bölgeler de oyuncuyla güçlenir: hiçbir yaratık senden GERI seviyeden daha geride kalmaz
export const GERI = 7;
// Ana görev, seviyesi gelmeden açılmaz. İlk dört seviyede kapı yoktur
export const KAPI = 4;
// Dinlenme: oyundan uzakta geçen her saat, avdan %50 fazla deneyim getiren bir pay biriktirir
export const DIN = { saat: 0.02, tavan: 0.5, kat: 0.5 };

// ---------- Dövüş ----------
export const VUR = { krit: 1.5, kritDal: 0.25, dal: 0.025, enKrit: 45, enCd: 80, enEl: 30, enAp: 20 };
// Artının ana değere katkısı: ilk basamaklar ölçülü, son üç basamak büyük
export const ARTI = [0, 0.04, 0.08, 0.12, 0.17, 0.22, 0.28, 0.35, 0.43, 0.52, 0.64];
export const arti = (u) => ARTI[max(0, min(10, u | 0))];
// İlk seviyelerde yumuşak başlar, onuncu seviyede tam ağırlığına ulaşır
export const CAN = { sira: 1.42, seckin: 2.05, boss: 2.5 }, HASAR = { sira: 1.1, seckin: 1.42, boss: 1.5 };
const isin = (l, a, b) => a + (b - a) * min(1, max(0, l - 1) / 9);
export const canK = (t, l) => isin(l, { sira: 1.12, seckin: 1.9, boss: 1.75 }[t], CAN[t]), hasarK = (t, l) => isin(l, { sira: 1, seckin: 1.32, boss: 1.28 }[t], HASAR[t]);
// Hazırlık: donanımı yetmeyen oyuncu daha çok hasar alır. Tavanlar: sıradan %35, seçkin %50, boss %70
// basamak: [yaratık seviyesi bundan küçükse, beklenen nadirlik, artı, efsun satırı, beceri puanı]
export const HAZIR = { esik: 0.12, pay: 5, sira: 0.35, seckin: 0.5, boss: 0.7, agirlik: { zirh: 0.45, silah: 0.15, run: 0.2, beceri: 0.2 }, basamak: [[8, 0, 0, 0, 3], [14, 1, 1, 5, 7], [20, 1, 2, 9, 12], [28, 2, 3, 13, 18], [36, 2, 4, 17, 26], [46, 3, 5, 21, 34], [58, 3, 6, 25, 42], [999, 3, 7, 30, 50]] };
// Hikâyenin sonuna doğru teçhizat hızlı büyür; boss'lar da onunla birlikte sertleşir (yirminci seviyeden sonra)
export const bossCan = (l) => canK('boss', l) * (1 + min(0.55, max(0, l - 20) * 0.018)), bossVur = (l) => 1 + min(0.18, max(0, l - 20) * 0.006);

// ---------- Altın ----------
// Altın az bulunur. Ölçü birimi sıradan bir yaratığın kesesidir; bütün gelirler onun katı olarak yazılır, l: seviye
export const kese = (l, kat = 1) => max(1, round((1 + 0.25 * l) * kat));
export const PARA = 0.4; // sıradan yaratığın üstünden para çıkma olasılığı
export const SATIS = [1, 2, 4.5, 10, 22]; // satış değerinin nadirlik katı

// ---------- Maden ----------
// Beş kademe: ham cevher ocakta külçe olur. s: bir külçenin ocakta kalma süresi (saniye)
export const MADEN = [
  { k: 'demir', ad: 'Demir', c: '#aeb6bf', ham: 4, s: 90, gold: 4, us: 0 },
  { k: 'gumus', ad: 'Gümüş', c: '#dfe9f2', ham: 4, s: 240, gold: 15, us: 2 },
  { k: 'kor', ad: 'Kor Çeliği', c: '#ff8a3a', ham: 5, s: 540, gold: 40, us: 4 },
  { k: 'ay', ad: 'Ay Gümüşü', c: '#9fc4ff', ham: 5, s: 1080, gold: 90, us: 7 },
  { k: 'yildiz', ad: 'Yıldız Demiri', c: '#d0a4ff', ham: 6, s: 1800, gold: 180, us: 10 },
];
export const kademe = (l) => (l < 10 ? 0 : l < 20 ? 1 : l < 35 ? 2 : l < 50 ? 3 : 4);
export const cevher = (t) => (t ? MADEN[t].k + '_c' : 'iron'), kulce = (t) => MADEN[t].k + '_k';
export const YIGIN = 10; // ocağın bir gözüne en çok kaç külçe konur
/** Eritme bedeli: ham cevher, bir alt kademeden külçe, altın */
export const erit = (t, n = 1) => ({ ham: MADEN[t].ham * n, alt: t ? n : 0, gold: MADEN[t].gold * n, s: MADEN[t].s * n });
// Kazma ustalığı
export const kazSv = (x) => min(20, floor((x / 12) ** 0.5)), kazX = (l) => 12 * l * l;

// ---------- Demirci ----------
export const UP_MAX = 10;
const K = [2, 3, 4, 5, 7, 9, 12, 15, 19, 24], G = [1, 1.6, 2.4, 3.6, 5.2, 7.5, 11, 16, 23, 33], M = [0, 0, 0, 4, 6, 8, 10, 12, 15, 18];
export const SANS = [1, 1, 1, 0.85, 0.7, 0.55, 0.42, 0.3, 0.2, 0.12];
export const SURE = [0, 0, 0, 120, 300, 900, 2400, 5400, 10800, 21600];
/** up'tan bir üst basamağa geçişin bedeli. l: eşyanın seviyesi */
export const dovme = (up, l) => ({ kulce: K[up], gold: round((18 + 8 * l + 0.15 * l * l) * G[up] / 5) * 5, mlz: M[up], mlz2: up >= 6 ? round(M[up] / 2) : 0, dust: up < 6 ? 0 : [3, 5, 8, 12][up - 6], muhur: up < 6 ? 0 : [1, 1, 2, 3][up - 6], s: SURE[up], sans: SANS[up], duser: up >= 6, gece: up >= 8 });
// Tutmayan her deneme, aynı basamaktaki sonraki denemenin şansını artırır
export const sebat = (up, f) => (SANS[up] >= 1 ? 1 : min(0.95, SANS[up] + f * max(0.04, SANS[up] * 0.3))); // ilk üç basamak kesindir
// Borin'in güveni: [ad, gereken puan, izin verdiği en yüksek artı]
export const RUTBE = [['Yabancı', 0, 4], ['Müşteri', 20, 6], ['Tanıdık', 90, 7], ['Çırak', 260, 8], ['Kalfa', 650, 9], ['Ocak Kardeşi', 1400, 10]];
export const rutbe = (p) => { let i = 0; while (i < RUTBE.length - 1 && p >= RUTBE[i + 1][1]) i++; return i; };
export const goz = (r) => (r >= 4 ? 4 : r >= 2 ? 3 : 2), ors = (r) => (r >= 3 ? 2 : 1); // ocak gözü ve örs sayısı

// ---------- Ganimet ----------
// Yaratığın bıraktığı eşyanın Efsanevi ve Mistik çıkma olasılığı. Sıra: sıradan, seçkin, boss, dünya devi. Sıradan yaratık Mistik bırakmaz
export const GAN = { efs: [0.004, 0.04, 0.15, 0.24], mis: [0, 0.0006, 0.004, 0.006], kefs: [0, 0.06, 0.12, 0.2, 0.3, 0.4], kmis: [0, 0.003, 0.007, 0.014, 0.024, 0.04], efSon: 9, misBas: 70, misArt: 0.025 };
// Uzun yol: zor boss'lar Mistik Kıvılcım bırakır. Yeterince birikince kuşandığın Efsanevi bir eşya Mistik olur
// ---------- Beceri kullanımı ----------
// Kaçınmanın iki hakkı vardır ve yavaş dolar. Art arda gelen dokunulmazlıklar kısalır: hiçbir beceri zinciri boss'un vuruşlarını sürekli boşa çıkaramaz
// Beceriler sürerken savaşçı dokunulmaz olmaz, aldığı hasar azalır (zirh). Beklemeler hiçbir bonusla enAz payının altına inmez. guc: seyrekleşen becerinin fazladan gücü
export const BEK = { hak: 2, nefes: 3.6, ara: 0.4, kacis: 0.27, sicra: 0.24, yorgun: 1.5, yorgunK: 0.4, zirh: { bash: 0.5, spin: 0.75, yet: 0.75, ult: 0.3 }, enAz: 0.55, guc: 1.3, ult: 1.7, ultAra: 12, iksir: 9, em: 0.012, emEn: 0.05, kusursuz: 4, blokAra: 0.7 };
// Boss'un topladığı gücü kırmak için beş saniyede verilmesi gereken hasar, saldırı gücünün katı
export const YET = { kir: 8.5 };
// Boss avı: beş kademenin can ve vuruş katı, dolu sandığın kıvılcımı ve mührü, günlük sandık hakkı, yıldız başına kalıcı güç
export const AV = { can: [1, 1.35, 1.8, 2.4, 3.2], vurus: [1, 1.15, 1.32, 1.5, 1.7], kiv: [1, 2, 4, 6, 9], muh: [0, 0, 1, 1, 2], hak: 3, hakEn: 6, vur: 0.003, vurEn: 0.2, zirh: 0.002, zirhEn: 0.14 };
export const KELLE = { av: 12, gun: 3, en: 9 };
export const DOKUM = { kivilcim: 200, muhur: 12, yildiz: 12, kese: 260, lv: 20 };

// ---------- Efsun ----------
export const EFS = [1, 0.7, 0.5, 0.32, 0.18], EFTAS = [1, 2, 4, 7, 11], EFTOZ = [0, 0, 1, 3, 6], EFSN = [0, 60, 600, 1800, 3600];
export const efSebat = (n, f) => min(0.95, EFS[n] + f * max(0.05, EFS[n] * 0.3));
export const SATIR = [2, 3, 3, 4, 5]; // nadirliğe göre en çok efsun satırı

// ---------- Beceri kitapları ----------
// Her satır bir ustalık basamağı. n: tutması gereken okuma, sans: ilk denemenin tutma olasılığı (tutmayınca artar), s: okumalar arası bekleme
export const KITAP_LV = 20;
export const KITAP = [
  ...Array.from({ length: 10 }, (_, r) => ({ n: 1 + floor(r / 2), kitap: 1, muhur: 0, kese: 4, sans: 0.5, s: 2 * 3600 })),
  ...Array.from({ length: 10 }, (_, r) => ({ n: 1 + floor(r / 3), kitap: 2, muhur: 1, kese: 10, sans: 0.4, s: 5 * 3600 })),
  { n: 5, kitap: 3, muhur: 3, kese: 25, sans: 0.35, s: 8 * 3600 },
];

// ---------- Bölge itibarı ve haftalık kasa ----------
// İtibar: [ad, gereken puan, ödül { kese, muhur, kitap, tilsim }]
export const ITIBAR = [['Yabancı', 0], ['Dost', 120, { kese: 15 }], ['Saygın', 450, { kese: 30, muhur: 1 }], ['Onurlu', 1400, { kese: 60, muhur: 2, kitap: 1 }], ['Efsane', 4000, { kese: 120, muhur: 4, kitap: 3, tilsim: 1 }]];
export const ITB = { mlz: 0.04, maden: 0.08, can: 0.5 }; // rütbe başına ek malzeme ve cevher olasılığı; Efsane olunan her bölgenin kalıcı can yüzdesi
// Haftalık kasa: her kolun üç eşiği bir seçenek açar, hafta dönünce açılanlardan biri alınır
export const KASA = { ilan: [4, 9, 15], guc: [8, 25, 60], av: [250, 800, 2000] };
/** Kararlılık: henüz yenilmemiş hikâye bossuna her yenilgide verilen küçük üstünlük */
export const KARAR = { en: 5, vur: 0.05, al: 0.05 };
