// Vaelmoor: gemiyle varılan ikinci ülkenin haritası. data.js, V açıkken Asterra'nın verisi yerine bunları verir.
// Koordinatlar Asterra ile aynı: x doğu, z güney, liman (0, 0). Koy limanın hemen güneyinden denize açılır.
const { hypot, abs, min, max, sin } = Math;
const ns = (x, z) => sin(x * 0.31 + z * 0.17) * 0.5 + sin(x * 0.13 - z * 0.37 + 2) * 0.35 + sin(x * 0.83 + z * 0.71) * 0.15;
const kap = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return hypot(x - ax - dx * t, z - az - dz * t); };

export const ZONES = [
  { id: 'koy', name: 'Tuz Limanı', lvl: 'Güvenli', x: 0, z: 0, r: 27, g: ['#9aa66a', '#b9b483'], d: 0.3, f: 0.08, tr: { bush: 2, rock: 1 }, td: 0.12, sky: '#9fb9bd', air: 'fly', mood: 'liman' },
  { id: 'cayir', name: 'Tuz Çayırı', lvl: '50-52', x: 0, z: -6, r: 78, g: ['#9aa35a', '#c4bd84'], d: 0.75, f: 0.16, tr: { bush: 4, rock: 1.4, birch: 1.6, stump: 0.5 }, td: 0.26, sky: '#a3bcbc', air: 'dust', mood: 'kiyi' },
  { id: 'sazlik', name: 'Kızıl Sazlık', lvl: '52-55', x: -128, z: 62, r: 58, g: ['#8a4a30', '#a86a3c'], d: 0.5, f: 0.02, tr: { saz: 30, dead: 1, log: 0.6, bushD: 1 }, td: 1.5, sky: '#b0785c', air: 'fly', mood: 'sazlik' },
  { id: 'cam', name: 'Cam Kıyı', lvl: '56-60', x: 132, z: 66, r: 58, g: ['#cfd6c8', '#a8c8cc'], d: 0.05, f: 0, tr: { camk: 7, rock: 1.4, dead: 0.6 }, td: 0.3, sky: '#b4d6da', air: 'dust', mood: 'cam' },
  { id: 'asili', name: 'Asılı Adalar', lvl: '60-66', x: 108, z: -122, r: 66, g: ['#5fa06a', '#8cc27a'], d: 0.85, f: 0.4, tr: { blossom: 3, birch: 3, fern: 3, rock2: 1, bush: 2 }, td: 0.4, sky: '#c2d2ea', air: 'leaf', mood: 'asili' },
  { id: 'fener', name: 'Kara Fener', lvl: '65-70', x: -112, z: -130, r: 58, g: ['#3f4a4a', '#56605a'], d: 0.12, f: 0, tr: { dead: 4, rock2: 4, rock: 3, log: 0.5 }, td: 0.42, sky: '#3a4656', air: 'spore', mood: 'fener' },
  { id: 'bulut', name: 'Bulutun Üstü', lvl: 'Zindan', x: 196, z: -200, r: 30, g: ['#aab6c4', '#c4ccd8'], d: 0, f: 0, tr: { rock: 1 }, td: 0, sky: '#b4c4e2', air: 'dust', mood: 'asili' }, // zindan odaları ve gök dövüşleri (gok.js döşer)
  { id: 'kiyi', name: 'Rüzgârlı Kıyı', lvl: '53-60', x: 0, z: 0, r: 0, g: ['#7f9a56', '#a5ac6a'], d: 0.7, f: 0.1, tr: { pine: 3, pine2: 3, birch: 1.5, bush: 3, rock: 1.4, rock2: 0.6, fern: 1 }, td: 0.42, sky: '#8fb0b4', air: 'leaf', mood: 'kiyi' },
];
export const RIVER = [[20, -250], [24, -205], [28, -172], [28, -150], [28, -130], [38, -96], [40, -64], [39, -42], [39, -22], [44, -2], [42, 24], [36, 50]];
export const BRIDGES = [[39, -40.5], [28, -148.5]];
export const LAKE = [8, 120, 30], PONDS = [], HELL = [900, 900, 1], ISLE = [196, -200, 14], ARENA = [900, 900, 1];
export const ROADS = [
  [[0, 0], [2, 10], [4, 25]],
  [[0, 0], [-26, 6], [-54, 22], [-82, 44], [-106, 54], [-128, 64], [-150, 86]],
  [[-4, -6], [-24, -34], [-52, -62], [-78, -90], [-96, -112], [-112, -138], [-112, -152]],
  [[6, -6], [20, -28], [28, -40.5], [49, -40.5], [55, -60], [60, -82], [76, -98]],
  [[49, -40.5], [74, -22], [92, 10], [110, 40], [130, 64], [146, 90]],
  [[28, -40.5], [12, -78], [4, -116], [12, -147], [19, -148.5], [37, -148.5], [48, -147]],
  [[-128, 64], [-122, 104], [-112, 140], [-100, 164]],
  [[130, 64], [140, 104], [130, 144], [116, 168]],
  [[-96, -112], [-50, -128], [4, -116]],
];
export const RIDGES = [[-62, -14, -96, -30, 8], [-20, -84, -40, -98, 6], [66, 34, 78, 62, 7], [72, -56, 100, -44, 7], [-150, -20, -186, -8, 9], [160, 4, 190, 0, 8], [-60, -150, -30, -164, 8], [-150, 118, -176, 130, 7], [154, 122, 178, 130, 7], [-14, -168, -6, -196, 7]];
// Koy: limandan güneye açılan deniz. Artı değer suyun içidir
export const deniz = (x, z) => (z < 14 ? -9 : min(19 + max(0, z - 26) * 0.44 - abs(x - 8), z - 27) + ns(x * 0.5, z * 0.5) * 3);
// İskele ve güverteler: suyun üstünde yürünen dikdörtgenler [x, z, yarı en, yarı boy, yükseklik]
export const DOSEME = [[4, 38, 2.3, 14, 0.55], [4, 53, 11, 2.3, 0.55], [8, 118, 8, 15, 1.35]];
export const GUVERTE = [8, 118]; // Leviathan'ın çevresinde döndüğü gemi
// Asılı Adalar: boşluğun içindeki adalar [x, z, yarıçap] ve aralarındaki taş geçitler
export const BOSLUK = [108, -122, 60];
export const ADA = [[76, -99, 9.5], [105, -92, 11], [134, -103, 11], [106, -124, 15], [80, -139, 10], [116, -156, 12], [147, -135, 11]];
export const GECIT = [[60, -82, 76, -99], [76, -99, 106, -124], [106, -124, 134, -103], [106, -124, 116, -156]];
// Rüzgâr akıntıları: [bindiğin yer, indiğin yer]; iki yöne de taşır
export const RUZGAR = [[81, -93, 97, -91], [111, -96, 128, -99], [98, -133, 87, -137], [139, -109, 146, -127], [124, -151, 139, -140]];
const adaIci = (x, z) => { let d = 1e9; const n = ns(x * 1.6, z * 1.6) * 0.8; for (let i = 0; i < ADA.length; i++) { const q = ADA[i]; d = min(d, hypot(x - q[0], z - q[1]) - q[2] - n); } for (let i = 0; i < GECIT.length; i++) { const g = GECIT[i]; d = min(d, kap(x, z, g[0], g[1], g[2], g[3]) - 3.3); } return d; };
// Artı: boşlukta, ayak basılmaz
export const bosluk = (x, z) => { const v = BOSLUK[2] + ns(x * 0.4, z * 0.4) * 5 - hypot(x - BOSLUK[0], z - BOSLUK[1]); return v < -8 ? v : min(v, adaIci(x, z)); };
export const BATIK = [-138, -104, 20]; // sığ suyun altında kalan şehir
export const SHRINES = [[0, 6.8, 'Tuz Limanı'], [-86, 41, 'Kızıl Sazlık'], [-108, 136, 'Sazcı Kampı'], [96, 22, 'Cam Kıyı'], [128, 140, 'Kırık Omurga'], [57, -72, 'Asılı Adalar'], [106, -119, 'Gök Zinciri'], [-74, -80, 'Kara Fener'], [0, -108, 'Rüzgâr Kapısı']];
export const BOARD = [4, 13], PORTAL = [900, 905], CHIEF = [60, 900, -900], BOSS = [60, 905, -900];
export const NPCS = [['corvin', 'Liman Beyi Corvin', 2.6, -9.6, 0.15], ['greta', 'Hancı Greta', -8.2, 4.6, 1.25], ['otto', 'Gemi Ustası Otto', 14.6, 15.4, -2.3], ['hugo', 'Cam Ustası Hugo', 8.4, -4.6, -0.9], ['nell', 'Sazcı Nell', -7.6, 11.6, 2.2], ['maeve', 'Kaçakçı Maeve', -16.6, -9.4, 0.9], ['isolde', 'Isolde', 150, 92, -2.2]];
// Kamplar: [tür, en az seviye, en çok seviye, adet, x, z, yayılma]
export const CAMPS = [
  ['cancrab', 50, 51, 4, -36, 36, 6], ['karga', 50, 51, 4, -34, -14, 6], ['cancrab', 50, 52, 4, 24, -30, 5], ['karga', 51, 52, 4, 58, -20, 6], ['korsan', 51, 52, 3, -54, 38, 4], ['karga', 51, 52, 4, -14, -52, 6],
  ['sazpusu', 52, 53, 4, -102, 40, 6], ['fenerci', 52, 53, 3, -134, 42, 6], ['ksuluk', 53, 54, 4, -114, 78, 6], ['sazpusu', 53, 54, 4, -148, 60, 7], ['fenerci', 54, 55, 3, -160, 84, 5], ['sazpusu', 54, 55, 4, -136, 92, 6], ['ksuluk', 54, 55, 4, -168, 58, 5],
  ['karga', 53, 54, 5, -86, 116, 6], ['korsan', 54, 55, 3, -92, 146, 5], ['cancrab', 54, 55, 4, -124, 156, 6], ['korsan', 55, 56, 3, -128, 126, 5],
  ['cancrab', 55, 56, 4, 82, 2, 5], ['tuzheykel', 56, 57, 4, 112, 58, 6], ['camruh', 57, 58, 4, 142, 48, 6], ['tuzheykel', 57, 58, 4, 126, 86, 6], ['camyengec', 58, 59, 4, 160, 72, 6], ['camruh', 58, 60, 4, 152, 108, 5],
  ['korsan', 57, 58, 3, 122, 118, 5], ['camyengec', 57, 58, 4, 106, 140, 6], ['karga', 58, 59, 5, 138, 164, 6],
  ['korsan', 56, 57, 3, -38, -62, 5], ['karga', 57, 58, 4, 10, -90, 6], ['tuzheykel', 58, 59, 3, -44, -124, 5], ['gokgez', 59, 60, 3, 4, -140, 5], ['bkarga', 59, 60, 4, 52, -132, 5],
  ['ruzgar', 60, 62, 4, 108, -128, 7], ['bkarga', 61, 62, 4, 105, -92, 5], ['gokgez', 62, 63, 3, 134, -103, 5], ['ruzgar', 63, 64, 4, 80, -139, 5], ['gokgez', 64, 65, 3, 116, -156, 6], ['bkarga', 64, 66, 5, 147, -135, 5],
  // Cam Kıyı ve Asılı Adalar'ın altı yeni soyu (huy2.js)
  ['camkarinca', 56, 57, 8, 98, 84, 4], ['aynapence', 58, 59, 3, 112, 104, 5], ['camkarinca', 58, 59, 8, 168, 44, 4], ['aynapence', 59, 60, 3, 172, 92, 5],
  ['zincirmaymun', 59, 60, 3, 50, -90, 5], ['zincirmaymun', 60, 61, 3, 76, -97, 4], ['yildirimkeci', 61, 62, 3, 146, -68, 5], ['yildirimkeci', 62, 63, 3, 176, -118, 5], ['boszirh', 62, 63, 2, 58, -168, 4], ['boszirh', 63, 65, 3, 168, -158, 5],
  ['fbekci', 65, 66, 4, -84, -104, 5], ['dfener', 66, 67, 3, -130, -98, 6], ['fbekci', 66, 68, 4, -150, -110, 6], ['hkorsan', 67, 68, 3, -92, -142, 5], ['tuzlu', 68, 69, 4, -138, -142, 6], ['dfener', 68, 70, 3, -96, -166, 5], ['fbekci', 69, 70, 4, -128, -170, 6],
];
export const ELITES = [['sazana', 56, -152, 74], ['canbeyi', 60, 118, 158], ['gokbekci', 66, 116, -160], ['karafen', 70, -112, -160]];
export const STONES = [[52, -28, 54, 'cancrab'], [54, -146, 100, 'sazpusu'], [55, -110, 120, 'korsan'], [58, 128, 40, 'tuzheykel'], [59, 146, 128, 'camyengec'], [58, -20, -120, 'karga'], [64, 80, -130, 'ruzgar'], [68, -150, -132, 'fbekci']];
export const RIFTS = [];
// Cam Karıncaların yuvaları [seviye, x, z], Zincir Maymunlarının zulaları, Bulut Vatozlarının durak halkaları
export const YUVA = [[57, 98, 84], [59, 168, 44]], ZULA = [[43, -98], [80, -104]];
export const VATOZ = [[[60, -84], [103, -87], [131, -107], [101, -131]], [[111, -117], [78, -144], [111, -158], [144, -130]]];
