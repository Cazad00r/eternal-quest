// WebGPU motoru: three.js'in çizim çağrılarını WebGPU'ya aktaran ince katman. Çağrılar geçiş geçiş biriktirilir, kare sonunda tek seferde gönderilir;
// çok örnekli yüzeyler ekran kartının içinde çözülür, belleğe yazılmaz. Gölgelendiricileri wgsl.js çevirir.
// Yalnız oyunun kullandığı kadarını bilir. Bilmediği bir istek gelirse ya da kart hata verirse bozul() çağrılır ve oyun klasik motora döner.
import { cevir } from './wgsl.js';
const HEDEF = 16;
const FMT = { 32856: ['rgba8unorm', 4], 6408: ['rgba8unorm', 4], 35907: ['rgba8unorm-srgb', 4], 34836: ['rgba32float', 16], 34842: ['rgba16float', 8], 33321: ['r8unorm', 1], 33323: ['rg8unorm', 2], 33326: ['r32float', 4], 33325: ['r16float', 2],
  37492: ['etc2-rgb8unorm', 8, 4], 37493: ['etc2-rgb8unorm-srgb', 8, 4], 37496: ['etc2-rgba8unorm', 16, 4], 37497: ['etc2-rgba8unorm-srgb', 16, 4], 33777: ['bc1-rgba-unorm', 8, 4], 35917: ['bc1-rgba-unorm-srgb', 8, 4], 33776: ['bc1-rgba-unorm', 8, 4], 35916: ['bc1-rgba-unorm-srgb', 8, 4], 33779: ['bc3-rgba-unorm', 16, 4], 35919: ['bc3-rgba-unorm-srgb', 16, 4] };
const CARP = { 0: 'zero', 1: 'one', 768: 'src', 769: 'one-minus-src', 770: 'src-alpha', 771: 'one-minus-src-alpha', 772: 'dst-alpha', 773: 'one-minus-dst-alpha', 774: 'dst', 775: 'one-minus-dst', 776: 'src-alpha-saturated' }, DENK = { 32774: 'add', 32778: 'subtract', 32779: 'reverse-subtract', 32775: 'min', 32776: 'max' };
const KIYAS = ['never', 'less', 'equal', 'less-equal', 'greater', 'not-equal', 'greater-equal', 'always'], SEKIL = { 0: 'point-list', 1: 'line-list', 3: 'line-strip', 4: 'triangle-list', 5: 'triangle-strip' }, SAR = { 33071: 'clamp-to-edge', 10497: 'repeat', 33648: 'mirror-repeat' };
const BAYT = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4, 5131: 2 }, TIP = { 5120: ['sint8', 'snorm8'], 5121: ['uint8', 'unorm8'], 5122: ['sint16', 'snorm16'], 5123: ['uint16', 'unorm16'], 5125: ['uint32'], 5126: ['float32'], 5131: ['float16'] };
const DZ = 256, HALKA = 1 << 20, yuvar = (n, k) => Math.ceil(n / k) * k;
let no = 0;

export async function ac() {
  if (!navigator.gpu) return null; const kart = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!kart) return null;
  const oz = ['texture-compression-etc2', 'texture-compression-bc', 'float32-filterable'].filter((f) => kart.features.has(f)), l = kart.limits, sinir = {}; for (const k of ['maxTextureDimension2D', 'maxInterStageShaderVariables', 'maxSampledTexturesPerShaderStage', 'maxSamplersPerShaderStage', 'maxVertexAttributes', 'maxVertexBuffers']) if (l[k]) sinir[k] = l[k];
  const d = await kart.requestDevice({ requiredFeatures: oz, requiredLimits: sinir }); return { d, oz: new Set(oz), kart };
}

export function kur(cv, { d, oz }, bozul) {
  const Q = d.queue, G = {}; for (const k in WebGL2RenderingContext) if (typeof WebGL2RenderingContext[k] === 'number') G[k] = WebGL2RenderingContext[k];
  const cx = cv.getContext('webgpu'), CF = navigator.gpu.getPreferredCanvasFormat(); cx.configure({ device: d, format: CF, alphaMode: 'opaque' }); let bitti = false; const hata = (m, kayip) => { if (!bitti) { bitti = true; bozul(String(m?.message || m), kayip); } };
  let gidiyor = false; addEventListener('pagehide', () => { gidiyor = true; }); addEventListener('pageshow', () => { gidiyor = false; }); d.lost.then((i) => { if (!gidiyor) hata('kart kayboldu: ' + i.message, true); }); d.addEventListener('uncapturederror', (e) => hata(e.error?.message || 'bilinmeyen hata'));
  const olc = { cizim: 0, gecis: 0, hat: 0, gonder: 0, ceviri: 0, atla: 0 };

  // ---------- Hazırlık sırası ----------
  // Çizim hatları tek tek, beklemeden derletilir; hazır olmayan hattın çizimi o karede atlanır. iPhone kartın sırasındaki işler 15 saniyeyi aşarsa
  // bağlantıyı haber vermeden kesiyor: bu yüzden kart hiçbir zaman uzun bir iş yığınıyla baş başa bırakılmaz, her beklemenin de bir süresi vardır
  const uyu = (n) => new Promise((r) => setTimeout(r, n)), HQ = [], EL = /AppleWebKit/.test(navigator.userAgent) && !/Chrom/.test(navigator.userAgent) ? 1 : 3; let isci = 0, yeniH = false, bekleyen = 0, takili = 0, takT = 0;
  async function sureli(p, ms, ad) { let s = 0, v, h; p.then((x) => { v = x; s = 1; }, (e) => { h = e; s = 2; }); await Promise.race([p.catch(() => {}), uyu(250)]); for (let t = 250; !s; ) { await Promise.race([p.catch(() => {}), uyu(250)]); if (bitti) return null; if (!document.hidden) t += 250; if (!s && t > ms) throw new Error(ad + ' yanıt vermedi'); } if (s === 2) throw h; return v; }
  async function derle() { if (isci >= EL) return; isci++; try { while (HQ.length && !bitti) { const h = HQ.shift(), t = h.t; h.g = await sureli(d.createRenderPipelineAsync({ ...t.T, layout: plan(t.L).pl, vertex: { module: modul(t.v), entryPoint: 'vs', buffers: t.V }, fragment: { module: modul(t.f), entryPoint: 'fs', targets: [t.K] } }), 12000, `çizim hattı ${olc.hat} (${t.f.length})`); olc.hat++; yeniH = true; } } catch (e) { hata(e); } isci--; }
  const bosalt = () => sureli(Q.onSubmittedWorkDone(), 12000, 'ekran kartı');
  async function hazir(f) { try { gonder(); while (!bitti && (HQ.length || isci)) { f?.(HQ.length + isci, olc.hat); await uyu(12); } if (!bitti) await bosalt(); } catch (e) { hata(e); } }
  // Kart geride kaldıysa yeni kare verilmez: gecikme birikmez, dokunuşlar geç işlenmez
  function mesgul() { if (bekleyen < 3 || bitti) { takili = 0; return false; } const n = performance.now(); if (!takili++) takT = n; if (takili > 240 && n - takT > 9000) hata('ekran kartı yanıt vermiyor'); return true; }

  // ---------- Durum ----------
  const ac = new Set(), birim = Array.from({ length: 32 }, () => ({})); let akt = 0, prog = null, dizi = null, dizi0 = null, arr = null, okuFB = null, yazFB = null, rbo = null;
  const KYM = new Map(), kym = (k) => { let n = KYM.get(k); if (n === undefined) KYM.set(k, (n = KYM.size)); return n; }; let gor = [0, 0, 1, 1], kes = [0, 0, 1, 1], df = 515, dm = true, cm = 15, cf = 1029, ff = 2305, bs = [1, 0, 1, 0], be = [32774, 32774], sil = [0, 0, 0, 0], sd = 1, po = [0, 0], pix = {}, durNo = 0, durKirli = true, bsK = 0, poK = 0;
  const durum = () => { durKirli = true; };

  // ---------- Kare: geçişler ----------
  let kod = null, kare = 1, G0 = null, halka = [], hv = null, hu = null, ho = 0, hi = 0, bekle = false;
  const kodla = () => { if (!kod) { kod = d.createCommandEncoder(); if (!bekle) { bekle = true; queueMicrotask(() => { bekle = false; try { gonder(); } catch (e) { hata(e); } }); } } return kod; };
  function halkaAl(n) {
    if (hv && ho + n <= HALKA) { const o = ho; ho += yuvar(n, DZ); return o; } if (hv) { halka[hi].dolu = ho; hi++; } if (!halka[hi]) { const a = new ArrayBuffer(HALKA); halka[hi] = { b: d.createBuffer({ size: HALKA, usage: 64 | 8 }), a, u: new Uint8Array(a), no: ++no }; }
    hv = halka[hi]; ho = yuvar(n, DZ); return 0;
  }
  function gonder() {
    if (bitti) { kod = G0 = null; return; } bitir(); if (!kod) return; if (hv) { hv.dolu = ho; for (let i = 0; i <= hi; i++) Q.writeBuffer(halka[i].b, 0, halka[i].a, 0, yuvar(halka[i].dolu, 4)); } hv = null; ho = hi = 0; Q.submit([kod.finish()]); kod = null; kare++; olc.gonder++; if (tuvalG) { tuvalG = null; bekleyen++; Q.onSubmittedWorkDone().then(() => { bekleyen--; }, () => { bekleyen--; }); }
  }
  let tuvalG = null; const tuval = () => (tuvalG ??= cx.getCurrentTexture().createView());
  const gorunum = (a) => (a.rb ? (a.rb.v ??= a.rb.g.createView()) : (a.t.hv ??= a.t.g.createView({ baseMipLevel: 0, mipLevelCount: 1 })));
  // Geçiş: hedef yüzey + çizim listesi. Başlangıçta silme, sonunda çözme burada toplanır
  const LD = [], CD = [], listeAl = () => LD.pop() || []; let gk = null; // çizim kayıtları her karede yeniden kullanılır, çöp toplayıcıya iş çıkmaz
  const listeVer = (L) => { for (const q of L) { q.hat = q.bg = q.vb = q.ix = q.gv = q.kv = null; CD.push(q); } L.length = 0; LD.push(L); };
  function gecis() {
    if (G0 && G0.fb === yazFB) return G0; bitir(); const f = yazFB; if (f) { const c = f.c, s = c.rb || c.t; if (!s.g) kurGorsel(s); if (f.z && !f.z.rb.g) kurGorsel(f.z.rb); G0 = { fb: f, w: s.w, h: s.h, fm: s.fm, zf: f.z ? 'depth24plus' : '', ms: s.ms || 1, L: listeAl(), renk: null, der: null, coz: null, tur: 0 }; } else G0 = { fb: null, w: cv.width, h: cv.height, fm: CF, zf: '', ms: 1, L: listeAl(), renk: null, der: null, coz: null, tur: 0 }; G0.tur = kym(`g${G0.fm}|${G0.zf}|${G0.ms}|${G0.fb ? 1 : 0}`); return G0;
  }
  function bitir() {
    const g = G0; if (!g) return; G0 = null; if (!g.L.length && !g.renk && g.der === null && !g.coz) { listeVer(g.L); return; } const e = kodla(), f = g.fb, renk = { view: f ? gorunum(f.c) : tuval(), loadOp: g.renk ? 'clear' : 'load', storeOp: g.coz ? 'discard' : 'store' }; if (g.renk) renk.clearValue = g.renk; if (g.coz) renk.resolveTarget = g.coz; if (!f && !g.renk) { renk.loadOp = 'clear'; renk.clearValue = [0, 0, 0, 1]; }
    const p = { colorAttachments: [renk] }; if (g.zf) p.depthStencilAttachment = { view: gorunum(f.z), depthLoadOp: g.der !== null ? 'clear' : 'load', depthStoreOp: g.coz ? 'discard' : 'store', depthClearValue: g.der ?? 1 }; olc.gecis++;
    const r = e.beginRenderPass(p); let hat = null, bg = null, bo = -1, gs = null, ks = null, ix = null, ixt = ''; const VB = [];
    for (const q of g.L) {
      if (q.hat !== hat) r.setPipeline((hat = q.hat)); if (q.gv !== gs) { const v = (gs = q.gv); r.setViewport(v[0], v[1], v[2], v[3], 0, 1); } if (q.kv !== ks) { const v = (ks = q.kv); r.setScissorRect(v[0], v[1], v[2], v[3]); } if (q.bg !== bg || q.bo !== bo) { r.setBindGroup(0, (bg = q.bg), [(bo = q.bo)]); }
      const B = q.vb; for (let i = 0; i < B.length; i += 2) if (VB[i] !== B[i] || VB[i + 1] !== B[i + 1]) { VB[i] = B[i]; VB[i + 1] = B[i + 1]; r.setVertexBuffer(i >> 1, B[i], B[i + 1]); }
      if (q.ix) { if (q.ix !== ix || q.it !== ixt) { ix = q.ix; ixt = q.it; r.setIndexBuffer(ix, q.it); } r.drawIndexed(q.n, q.k, q.f, 0, 0); } else r.draw(q.n, q.k, q.f, q.fi || 0);
    } r.end(); listeVer(g.L);
  }
  const kullan = (o) => { if (o.kare === kare) gonder(); }; // bekleyen çizimlerde kullanılan bir kaynak değişecekse önce onlar gönderilir

  // ---------- Dokular ----------
  function kurGorsel(s) { if (s.g) eskit(s.g); s.g = d.createTexture({ size: [s.w, s.h], format: s.fm, sampleCount: s.ms || 1, usage: s.ms > 1 ? HEDEF : s.fm === 'depth24plus' ? HEDEF | 1 | 2 | TBAG : HEDEF | 1 | 2 | TBAG }); s.v = s.hv = s.gv = null; s.no = ++no; }
  const TBAG = 4, cop = []; const eskit = (g) => { gonder(); cop.push(g); while (cop.length > 4) cop.shift().destroy(); };
  const BT = { 3553: '2d', 35866: '2d-array', 34067: 'cube', 32879: '3d' }, bagli = (h) => birim[akt][h >= 34069 && h <= 34074 ? 34067 : h];
  // Eni boyu ikinin kuvveti olmayan dokuda three kat sayısını kesirli verir (768 için 10,58); WebGL gibi aşağı yuvarlanır
  function yap(t, h, f, w, y, k, n) { const F = FMT[f]; if (!F) throw new Error('doku biçimi ' + f); n |= 0; if (t.g) eskit(t.g); const zor = F[2] ? 0 : HEDEF; t.hd = h; t.w = w; t.h = y; t.F = F; t.fm = F[0]; t.kat = k; t.n = n; t.ms = 1; t.g = d.createTexture({ size: [F[2] ? yuvar(w, 4) : w, F[2] ? yuvar(y, 4) : y, k], format: F[0], mipLevelCount: n, dimension: h === 32879 ? '3d' : '2d', usage: TBAG | 2 | 1 | zor }); t.v = t.hv = null; t.no = ++no; }
  function yukle(t, sv, x, y, z, w, h, k, v) {
    kullan(t); const F = t.F; if (ArrayBuffer.isView(v)) { const b = F[1], s = w * b; let u = new Uint8Array(v.buffer, v.byteOffset, v.byteLength); if (pix[37440] && k === 1) { const c = new Uint8Array(s * h); for (let i = 0; i < h; i++) c.set(u.subarray((h - 1 - i) * s, (h - i) * s), i * s); u = c; } if (u.byteLength < s * h * k) throw new Error('doku verisi eksik'); Q.writeTexture({ texture: t.g, mipLevel: sv, origin: [x, y, z] }, u, { bytesPerRow: s, rowsPerImage: h }, [w, h, k]); } else { let c = v; if (typeof HTMLImageElement !== 'undefined' && v instanceof HTMLImageElement) { c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(v, 0, 0, w, h); } Q.copyExternalImageToTexture({ source: c, flipY: !!pix[37440] }, { texture: t.g, mipLevel: sv, origin: [x, y, z], premultipliedAlpha: !!pix[37441] }, [w, h]); }
  }
  // Küçültülmüş katlar ekran kartında üretilir
  const KH = new Map(); let KM, KS; function katlar(t) {
    if (t.n < 2) return; kullan(t); KM ??= d.createShaderModule({ code: '@group(0) @binding(0) var t: texture_2d<f32>; @group(0) @binding(1) var s: sampler; struct A { @builtin(position) p: vec4<f32>, @location(0) u: vec2<f32> } @vertex fn vs(@builtin(vertex_index) i: u32) -> A { var o: A; let q = vec2<f32>(f32((i << 1u) & 2u), f32(i & 2u)); o.p = vec4<f32>(q * 2.0 - 1.0, 0.0, 1.0); o.u = vec2<f32>(q.x, 1.0 - q.y); return o; } @fragment fn fs(a: A) -> @location(0) vec4<f32> { return textureSample(t, s, a.u); }' }); KS ??= d.createSampler({ minFilter: 'linear', magFilter: 'linear' });
    let p = KH.get(t.fm); if (!p) KH.set(t.fm, (p = d.createRenderPipeline({ layout: 'auto', vertex: { module: KM, entryPoint: 'vs' }, fragment: { module: KM, entryPoint: 'fs', targets: [{ format: t.fm }] }, primitive: { topology: 'triangle-list' } }))); const e = d.createCommandEncoder(), v = (l, k) => t.g.createView({ dimension: '2d', baseMipLevel: l, mipLevelCount: 1, baseArrayLayer: k, arrayLayerCount: 1 });
    for (let k = 0; k < t.kat; k++) for (let l = 1; l < t.n; l++) { const r = e.beginRenderPass({ colorAttachments: [{ view: v(l, k), loadOp: 'clear', storeOp: 'store' }] }); r.setPipeline(p); r.setBindGroup(0, d.createBindGroup({ layout: p.getBindGroupLayout(0), entries: [{ binding: 0, resource: v(l - 1, k) }, { binding: 1, resource: KS }] })); r.draw(3); r.end(); } Q.submit([e.finish()]);
  }
  const OR = new Map(); function ornekleyici(t) {
    if (t.o && !t.ok) return t.o; const P = t.p, mn = P[10241] ?? 9986, mg = P[10240] ?? 9729, su = t.fm.endsWith('32float') && !oz.has('float32-filterable'), lin = (q) => (su ? 'nearest' : q ? 'linear' : 'nearest'), a = { minFilter: lin(mn === 9729 || mn === 9985 || mn === 9987), magFilter: lin(mg === 9729), mipmapFilter: lin(mn === 9986 || mn === 9987), addressModeU: SAR[P[10242] ?? 10497], addressModeV: SAR[P[10243] ?? 10497], addressModeW: SAR[P[32882] ?? 10497], lodMaxClamp: mn < 9984 ? 0 : 32, maxAnisotropy: 1 };
    if (P[34046] > 1 && a.minFilter === 'linear' && a.magFilter === 'linear' && a.mipmapFilter === 'linear') a.maxAnisotropy = Math.min(16, P[34046]); const k = Object.values(a).join(); let s = OR.get(k); if (!s) { s = d.createSampler(a); s.no = ++no; OR.set(k, s); } t.ok = false; return (t.o = s);
  }

  // ---------- Köşe verileri ----------
  function tamponYaz(b, o, u) { const n = u.byteLength; if (!n) return; if (n % 4 === 0 && o % 4 === 0) { Q.writeBuffer(b.g, o, u.buffer, u.byteOffset, n); return; } const a = o & ~3, e = yuvar(o + n, 4), t = new Uint8Array(e - a); if (b.cp) t.set(b.cp.subarray(a, Math.min(e, b.cp.length))); t.set(u, o - a); Q.writeBuffer(b.g, a, t); }
  // Üç bileşenli kısa sayılar WebGPU'da yok: dörde tamamlanmış bir kopya hazırlanır
  function dortle(b, a) {
    const k = `${a.tip},${a.adim},${a.ofs}`; let c = (b.cv ??= new Map()).get(k); if (c) return c; if (!b.src) throw new Error('köşe kopyası yok'); const s = BAYT[a.tip], A = a.adim || s * a.n, N = Math.floor((b.src.byteLength - a.ofs + A - s * a.n) / A), y = yuvar(4 * s, 4), o = new Uint8Array(N * y); for (let i = 0; i < N; i++) for (let j = 0; j < s * a.n; j++) o[i * y + j] = b.src[a.ofs + i * A + j];
    c = d.createBuffer({ size: Math.max(16, o.length), usage: 32 | 8 }); Q.writeBuffer(c, 0, o); b.cv.set(k, c); return c;
  }
  let bosT = null; const bos = () => (bosT ??= (() => { const b = d.createBuffer({ size: 64, usage: 32 | 8 }); Q.writeBuffer(b, 0, new Float32Array([0, 0, 0, 1])); return b; })());
  const BIL = { 0x1406: 1, 0x8b50: 2, 0x8b51: 3, 0x8b52: 4, 0x8b5b: 3, 0x8b5c: 4 };
  // Köşe düzeni: program hangi girdiyi istiyorsa, geçerli diziden hangi tampondan ve nasıl okunacağı
  function duzen(p, V) {
    let y = V.D.get(p.no); if (y && y.sr === V.sr) return y; const L = [], vb = [], yer = [], tam = [], ek = p.C.nokta;
    for (const a of p.C.attr) for (let i = 0; i < a.n; i++) {
      const l = a.loc + i, q = V.A[l]; if (!q?.ac || !q.b?.g) { const b = bos(); L.push({ arrayStride: 0, stepMode: 'instance', attributes: [{ format: 'float32x' + (BIL[a.type] || 4), offset: 0, shaderLocation: l }].map((o) => (o.format === 'float32x1' ? { ...o, format: 'float32' } : o)) }); vb.push(b, 0); continue; }
      const T = TIP[q.tip], s = BAYT[q.tip]; let n = q.n, g = q.b.g, adim = q.adim || s * n, ofs = q.ofs; if (s < 4 && n === 3 || adim % 4 || s < 4 && n === 1) { g = dortle(q.b, q); n = 4; adim = yuvar(4 * s, 4); ofs = 0; }
      const f = (q.nor && T[1] ? T[1] : T[0]) + (n > 1 ? 'x' + n : ''), step = ek || q.div ? 'instance' : 'vertex'; if (/^[su]int/.test(f)) tam.push([l, f[0]]); const k = Math.floor(ofs / adim) * adim, j = yer.findIndex((r) => r.g === g && r.adim === adim && r.step === step && r.k === k); const at = { format: f, offset: ofs - k, shaderLocation: l };
      if (j >= 0) L[yer[j].i].attributes.push(at); else { yer.push({ g, adim, step, k, i: L.length }); L.push({ arrayStride: adim, stepMode: step, attributes: [at] }); vb.push(g, k); }
    } y = { L, vb, tam, sr: V.sr, k: JSON.stringify(L) }; y.kn = DK.get(y.k) ?? (DK.set(y.k, ++no), no); V.D.set(p.no, y); return y;
  } const DK = new Map();

  // ---------- Çizim ----------
  // Tamsayı saklanan köşe verisi (kemik sırası) WebGPU'da tamsayı okunur, gölgelendiricide ondalığa çevrilir
  function kose(p, tam) { const k = tam.join(';'); let s = p.vm.get(k); if (!s) { s = p.C.vs; for (const [l, q] of tam) { const t = q === 'u' ? 'u32' : 'i32'; s = s.replace(new RegExp(`@location\\(${l}\\) g${l}: (vec\\d<)?f32`), (_, v) => `@location(${l}) g${l}: ${v || ''}${t}`).replace(new RegExp(`= g${l};`), `= ${p.C.tip[l]}(g${l});`); } p.vm.set(k, s); } return s; }
  // Aynı metin ve aynı ayar bir kez derlenir. Tarifler cihazda saklanır, sonraki açılışta modeller inerken önceden derletilir
  const MD = new Map(), modul = (s) => { let m = MD.get(s); if (!m) { MD.set(s, (m = d.createShaderModule({ code: s }))); } return m; }, KN = new Map(), kno = (s) => KN.get(s) ?? (KN.set(s, ++no), no);
  const PL = new Map(), plan = (L) => { const k = JSON.stringify(L); let q = PL.get(k); if (!q) { const bl = d.createBindGroupLayout({ entries: L }); PL.set(k, (q = { bl, pl: d.createPipelineLayout({ bindGroupLayouts: [bl] }) })); } return q; };
  const HM = new Map(), hatAl = (t) => { const k = `${kno(t.v)}|${kno(t.f)}|${JSON.stringify([t.L, t.V, t.K, t.T])}`; let h = HM.get(k); if (!h) { HM.set(k, (h = { t, g: null, k: false })); HQ.push(h); derle(); } return h; };
  function hatta(p, g, y, mod) {
    if (durKirli) { durKirli = false; const kr = ac.has(3042); const z = ac.has(2929); durNo = ((((((((kr ? (bsK ||= 1 + kym('b' + bs + '/' + be)) : 0) * 16 + cm) * 16 + (z ? df - 511 : 0)) * 2 + (z && dm ? 1 : 0)) * 4 + (ac.has(2884) ? (cf === 1029 ? 1 : 2) : 0)) * 2 + (ff === 2305 ? 1 : 0)) * 128 + (ac.has(32823) ? (poK ||= 1 + kym('p' + po)) : 0)) * 2 + (ac.has(32926) ? 1 : 0)); }
    // Sık yol: aynı program aynı düzenle üst üste çizilir
    if (p.sd === durNo && p.sm === mod && p.sy === y.kn && p.sg === g.tur && p.sk === p.bk) return p.sh2; p.sd = durNo; p.sm = mod; p.sy = y.kn; p.sg = g.tur; p.sk = p.bk; return (p.sh2 = hattaBul(p, g, y, mod));
  }
  function hattaBul(p, g, y, mod) {
    const k = `${durNo}|${mod}|${y.kn}|${g.tur}|${p.bk}`; let h = p.H.get(k); if (h) return h; const kr = ac.has(3042), T = { format: g.fm, writeMask: cm }; if (kr) T.blend = { color: { srcFactor: CARP[bs[0]], dstFactor: CARP[bs[1]], operation: DENK[be[0]] }, alpha: { srcFactor: CARP[bs[2]], dstFactor: CARP[bs[3]], operation: DENK[be[1]] } };
    const on = (ff === 2305) !== !!g.fb ? 'ccw' : 'cw', D = { primitive: { topology: p.C.nokta ? 'triangle-list' : SEKIL[mod], frontFace: on, cullMode: !ac.has(2884) || p.C.nokta ? 'none' : cf === 1029 ? 'back' : 'front' }, multisample: { count: g.ms, alphaToCoverageEnabled: ac.has(32926) && g.ms > 1 } }; if (mod === 3 || mod === 5) D.primitive.stripIndexFormat = 'uint32';
    if (g.zf) { const de = ac.has(2929); D.depthStencil = { format: g.zf, depthWriteEnabled: de && dm, depthCompare: de ? KIYAS[df - 512] : 'always' }; if (ac.has(32823) && mod >= 4) { D.depthStencil.depthBias = Math.round(po[1]); D.depthStencil.depthBiasSlopeScale = po[0]; } } h = hatAl({ v: kose(p, y.tam), f: p.fs, L: p.bL, V: y.L, K: T, T: D }); h.k = true; p.H.set(k, h); return h;
  }
  function bagla(p) {
    const C = p.C.dok; if (p.sb && p.sv === hv.no) { let ay = true; for (let i = 0; i < C.length && ay; i++) { const t = birim[p.I[p.db[i]]][DH[C[i].t]]; if (t?.g && p.gt[i] === t && p.gn[i] === t.no && !t.ok) t.kare = kare; else ay = false; } if (ay) return p.sb; }
    let k = hv.no + '', tur = ''; const E = [{ binding: 0, resource: { buffer: hv.b, size: p.C.boy } }]; for (let i = 0; i < C.length; i++) { const t = birim[p.I[p.db[i]]][DH[C[i].t]]; if (!t?.g) throw new Error('boş doku ' + C[i].n); const o = ornekleyici(t); t.kare = kare; k += `,${t.no}.${o.no}`; tur += t.fm.endsWith('32float') && !oz.has('float32-filterable') || t.fm === 'rgba32float' && !C[i].orn ? 'u' : 'f'; p.gt[i] = t; p.gn[i] = t.no; p.go[i] = o; } p.sv = hv.no; p.sb = null;
    if (p.bk !== tur) { p.bk = tur; const L = [{ binding: 0, visibility: 3, buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: p.C.boy } }]; C.forEach((c, i) => { L.push({ binding: 1 + i * 2, visibility: 3, texture: { sampleType: tur[i] === 'u' ? 'unfilterable-float' : 'float', viewDimension: BT[DH[c.t]] } }); if (c.orn) L.push({ binding: 2 + i * 2, visibility: 3, sampler: { type: tur[i] === 'u' ? 'non-filtering' : 'filtering' } }); }); p.bL = L; p.bl = plan(L).bl; p.B.clear(); }
    let b = p.B.get(k); if (b) return (p.sb = b); if (p.B.size > 200) p.B.clear(); C.forEach((c, i) => { const t = p.gt[i]; E.push({ binding: 1 + i * 2, resource: (t.v ??= t.g.createView({ dimension: BT[t.hd] || '2d' })) }); if (c.orn) E.push({ binding: 2 + i * 2, resource: p.go[i] }); }); b = d.createBindGroup({ layout: p.bl, entries: E }); p.B.set(k, b); return (p.sb = b);
  } const DH = { sampler2D: 3553, sampler2DArray: 35866, samplerCube: 34067, sampler3D: 32879 };
  function ciz(mod, n, bas, ad, tip) {
    if (bitti || !n || !ad) return; try {
      const p = prog, g = gecis(), V = dizi || dizi0, y = duzen(p, V), s = p.F, tx = g.fb ? -1 : 1; if (s[0] !== tx || s[2] !== (g.fb ? 0 : g.h) || s[4] !== gor[0] || s[5] !== gor[1] || s[6] !== gor[2] || s[7] !== gor[3]) { s[0] = tx; s[1] = -tx; s[2] = g.fb ? 0 : g.h; s.set(gor, 4); p.kirli = true; }
      if (p.kirli || p.hk !== kare || p.hh !== hv) { p.ho = halkaAl(p.C.boy); hv.u.set(p.u8, p.ho); p.kirli = false; p.hk = kare; p.hh = hv; } const bg = bagla(p), hat = hatta(p, g, y, mod).g; if (!hat) { olc.atla++; return; } kodla(); const q = CD.pop() || {}; q.hat = hat; q.bg = bg; q.bo = p.ho; q.vb = y.vb; q.n = n; q.k = ad; q.f = 0; q.ix = null; q.it = ''; q.fi = 0;
      const mk = ac.has(3089); if (gk && gk.g === g && gk.gor === gor && gk.kes === kes && gk.mk === mk) { q.gv = gk.gv; q.kv = gk.kv; } else {
      const by = g.fb ? gor[1] : g.h - gor[1] - gor[3], x0 = Math.max(0, gor[0]), y0 = Math.max(0, by); q.gv = [x0, y0, Math.min(gor[2], g.w - x0), Math.min(gor[3], g.h - y0)]; if (mk) { const sy = g.fb ? kes[1] : g.h - kes[1] - kes[3], a = Math.min(g.w, Math.max(0, kes[0])), b = Math.min(g.h, Math.max(0, sy)); q.kv = [a, b, Math.max(0, Math.min(g.w - a, kes[2])), Math.max(0, Math.min(g.h - b, kes[3]))]; } else q.kv = [0, 0, g.w, g.h]; gk = { g, gor, kes, mk, gv: q.gv, kv: q.kv }; }
      for (const a of p.C.attr) for (let i = 0; i < a.n; i++) { const w = V.A[a.loc + i]; if (w?.b) w.b.kare = kare; }
      if (tip) { q.ix = V.ix.g; V.ix.kare = kare; q.it = tip === 5125 ? 'uint32' : 'uint16'; q.f = bas / BAYT[tip]; if (tip === 5121) throw new Error('8 bitlik sıra'); if ((mod === 3 || mod === 5) && tip !== 5125) throw new Error('şerit sırası'); } else q.f = bas; if (p.C.nokta) { if (tip) throw new Error('sıralı nokta'); q.k = n; q.fi = bas; q.f = 0; q.n = 6; } g.L.push(q); olc.cizim++;
    } catch (e) { hata(e); }
  }

  // ---------- WebGL2 yüzü ----------
  const u8 = (v, o = 0, n) => { if (v instanceof ArrayBuffer) return new Uint8Array(v); const b = v.BYTES_PER_ELEMENT || 1; return new Uint8Array(v.buffer, v.byteOffset + o * b, n ? n * b : v.byteLength - o * b); };
  const ENV = { 3379: 8192, 34930: 16, 35660: 16, 34076: 4096, 34921: 16, 36347: 1024, 36348: 16, 36349: 1024, 36183: 4, 35661: 32, 7938: 'WebGL 2.0 (WebGPU)', 35724: 'WebGL GLSL ES 3.00', 35375: 24, 34047: 16, 35738: 5121, 35739: 6408, 7936: 'WebGPU', 7937: 'WebGPU' };
  const EK = { EXT_texture_filter_anisotropic: { TEXTURE_MAX_ANISOTROPY_EXT: 34046, MAX_TEXTURE_MAX_ANISOTROPY_EXT: 34047 }, EXT_color_buffer_float: {}, EXT_color_buffer_half_float: {} }; if (oz.has('float32-filterable')) EK.OES_texture_float_linear = {}; if (oz.has('texture-compression-etc2')) EK.WEBGL_compressed_texture_etc = { COMPRESSED_RGB8_ETC2: 37492, COMPRESSED_SRGB8_ETC2: 37493, COMPRESSED_RGBA8_ETC2_EAC: 37496, COMPRESSED_SRGB8_ALPHA8_ETC2_EAC: 37497 }; if (oz.has('texture-compression-bc')) { EK.WEBGL_compressed_texture_s3tc = { COMPRESSED_RGB_S3TC_DXT1_EXT: 33776, COMPRESSED_RGBA_S3TC_DXT1_EXT: 33777, COMPRESSED_RGBA_S3TC_DXT5_EXT: 33779 }; EK.WEBGL_compressed_texture_s3tc_srgb = { COMPRESSED_SRGB_S3TC_DXT1_EXT: 35916, COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT: 35917, COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT: 35919 }; }
  const bagT = (h) => (h === 34963 ? (dizi || dizi0).ix : arr);
  const yz = (l, v, k) => { if (!l) return; const p = prog; if (l.dk !== undefined) { for (let i = 0; i < v.length; i++) p.I[l.dk + i] = v[i]; return; } const F = l.int ? p.J : p.F; let ay = true; const n = Math.min(l.n - l.i, v.length / k); for (let j = 0; j < n; j++) { const o = l.o + j * l.a; for (let i = 0; i < k; i++) if (F[o + i] !== v[j * k + i]) { F[o + i] = v[j * k + i]; ay = false; } } if (!ay) p.kirli = true; };
  const mt = (l, v, m) => { if (!l) return; const p = prog, F = p.F, a = m === 3 ? 4 : m, n = Math.min(l.n - l.i, v.length / (m * m)); for (let j = 0; j < n; j++) for (let c = 0; c < m; c++) for (let r = 0; r < m; r++) F[l.o + j * l.a + c * a + r] = v[j * m * m + c * m + r]; p.kirli = true; };
  Object.assign(G, {
    canvas: cv, olc, gonder, hazir, mesgul, etiket: `${CF}|${[...oz].sort()}`, tarifler: () => [...HM.values()].filter((h) => h.k).map((h) => h.t), onceden: (L) => { for (const t of L) hatAl(t); }, yeni: () => { const y = yeniH && !HQ.length && !isci; if (y) yeniH = false; return y; }, bozTest: () => d.destroy(), get drawingBufferWidth() { return cv.width; }, get drawingBufferHeight() { return cv.height; }, drawingBufferColorSpace: 'srgb',
    getContextAttributes: () => ({ alpha: false, depth: false, stencil: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false, xrCompatible: false }), isContextLost: () => bitti, getError: () => 0, getExtension: (n) => EK[n] || null, getSupportedExtensions: () => Object.keys(EK), getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }),
    getParameter: (n) => (n === 3088 ? new Int32Array(kes) : n === 2978 ? new Int32Array(gor) : ENV[n] ?? null), hint() {}, flush: gonder, finish: gonder, lineWidth() {}, sampleCoverage() {}, clearStencil() {}, stencilMask() {}, stencilFunc() {}, stencilOp() {}, readBuffer() {}, drawBuffers() {}, invalidateFramebuffer() {}, validateProgram() {}, bindAttribLocation() {}, detachShader() {}, bindBufferBase() {}, checkFramebufferStatus: () => 36053,
    enable: (k) => { ac.add(k); durum(); }, disable: (k) => { ac.delete(k); durum(); }, isEnabled: (k) => ac.has(k), depthFunc: (f) => { df = f; durum(); }, depthMask: (m) => { dm = m; durum(); }, colorMask: (r, g, b, a) => { cm = (r ? 1 : 0) | (g ? 2 : 0) | (b ? 4 : 0) | (a ? 8 : 0); durum(); }, cullFace: (f) => { cf = f; durum(); }, frontFace: (f) => { ff = f; durum(); }, polygonOffset: (f, u) => { po = [f, u]; poK = 0; durum(); },
    blendFunc: (s, h) => { bs = [s, h, s, h]; bsK = 0; durum(); }, blendFuncSeparate: (a, b, c, e) => { bs = [a, b, c, e]; bsK = 0; durum(); }, blendEquation: (e) => { be = [e, e]; bsK = 0; durum(); }, blendEquationSeparate: (a, b) => { be = [a, b]; bsK = 0; durum(); }, blendColor() {}, viewport: (...v) => { gor = v; }, scissor: (...v) => { kes = v; }, clearColor: (...v) => { sil = v; }, clearDepth: (v) => { sd = v; },
    clear(m) { if (bitti) return; try { let g = gecis(); if (g.L.length) { bitir(); g = gecis(); } if (m & 16384 && cm) g.renk = [...sil]; if (m & 256 && dm && g.zf) g.der = sd; } catch (e) { hata(e); } },
    // dokular
    createTexture: () => ({ p: {}, ok: true }), deleteTexture: (t) => { if (t?.g) { eskit(t.g); t.g = null; } }, activeTexture: (u) => { akt = u - 33984; }, bindTexture: (h, t) => { birim[akt][h] = t; if (t) t.hd ??= h; }, texParameteri: (h, k, v) => { const t = bagli(h); if (t.p[k] !== v) { t.p[k] = v; t.ok = true; } }, texParameterf: (h, k, v) => { const t = bagli(h); if (t.p[k] !== v) { t.p[k] = v; t.ok = true; } }, pixelStorei: (k, v) => { pix[k] = v; },
    texStorage2D: (h, n, f, w, y) => yap(bagli(h), h, f, w, y, h === 34067 ? 6 : 1, n), texStorage3D: (h, n, f, w, y, k) => yap(bagli(h), h, f, w, y, k, n),
    texImage2D(h, sv, f, ...r) { const t = bagli(h), [w, y, v] = r.length > 3 ? [r[0], r[1], r[5]] : [r[2].width, r[2].height, r[2]]; if (sv) throw new Error('kat kat yükleme'); const c = h >= 34069 && h <= 34074; if (!t.g || t.w !== w || t.h !== y || t.fm !== FMT[f]?.[0]) yap(t, c ? 34067 : h, f, w, y, c ? 6 : 1, 1); if (v) yukle(t, 0, 0, 0, c ? h - 34069 : 0, w, y, 1, v); },
    texImage3D(h, sv, f, w, y, k, b, x, z, v) { const t = bagli(h); yap(t, h, f, w, y, k, 1); if (v) yukle(t, 0, 0, 0, 0, w, y, k, v); },
    texSubImage2D(h, sv, x, y, ...r) { const t = bagli(h), [w, z, v] = r.length > 3 ? [r[0], r[1], r[4]] : [r[2].width, r[2].height, r[2]]; if (v) yukle(t, sv, x, y, h >= 34069 && h <= 34074 ? h - 34069 : 0, w, z, 1, v); }, texSubImage3D(h, sv, x, y, z, w, q, k, f, tp, v) { yukle(bagli(h), sv, x, y, z, w, q, k, v); },
    compressedTexSubImage2D(h, sv, x, y, w, z, f, v) { const t = bagli(h), b = t.F[1], W = yuvar(w, 4), H = yuvar(z, 4); kullan(t); const u = u8(v); Q.writeTexture({ texture: t.g, mipLevel: sv, origin: [x, y, 0] }, u, { bytesPerRow: W / 4 * b, rowsPerImage: H / 4 }, [W, H, 1]); }, generateMipmap: (h) => katlar(bagli(h)),
    // yüzeyler
    createFramebuffer: () => ({ fb: 1, c: null, z: null }), deleteFramebuffer() {}, createRenderbuffer: () => ({}), deleteRenderbuffer: (r) => { if (r?.g) { eskit(r.g); r.g = null; } }, bindRenderbuffer: (h, r) => { rbo = r; }, renderbufferStorage: (h, f, w, y) => G.renderbufferStorageMultisample(h, 1, f, w, y), renderbufferStorageMultisample(h, n, f, w, y) { const r = rbo; r.w = w; r.h = y; r.ms = n > 1 ? 4 : 1; r.fm = f === 33190 || f === 33189 || f === 36012 ? 'depth24plus' : FMT[f][0]; kurGorsel(r); },
    bindFramebuffer(h, f) { if (h !== 36008) yazFB = f; if (h !== 36009) okuFB = f; }, framebufferRenderbuffer(h, a, b, r) { const f = h === 36008 ? okuFB : yazFB; if (a === 36064) f.c = { rb: r }; else f.z = { rb: r }; }, framebufferTexture2D(h, a, th, t) { const f = h === 36008 ? okuFB : yazFB; if (a === 36064) f.c = t ? { t } : f.c; else throw new Error('derinlik dokusu'); },
    blitFramebuffer(a, b, c, e, f, g, h, i, m) {
      if (bitti) return; try {
        const O = okuFB, Y = yazFB, s = O.c.rb || O.c.t; if (s.ms > 1) { if (!(m & 16384)) return; const hv2 = gorunum(Y.c); if (G0?.fb === O) G0.coz = hv2; else { bitir(); G0 = { fb: O, w: s.w, h: s.h, fm: s.fm, zf: O.z ? 'depth24plus' : '', ms: s.ms, L: listeAl(), renk: null, der: null, coz: hv2, tur: 0 }; } bitir(); return; }
        bitir(); const k = kodla(), D = Y.c.rb || Y.c.t; if (m & 16384) k.copyTextureToTexture({ texture: s.g }, { texture: D.g }, [c, e]); if (m & 256 && O.z && Y.z) k.copyTextureToTexture({ texture: O.z.rb.g }, { texture: Y.z.rb.g }, [c, e]);
      } catch (q) { hata(q); }
    }, readPixels() { throw new Error('okuma yok'); },
    // tamponlar
    createBuffer: () => ({}), deleteBuffer: (b) => { if (b?.g) { const g = b.g; gonder(); g.destroy(); b.g = null; for (const c of b.cv?.values() || []) c.destroy(); b.cv = b.src = null; } }, bindBuffer: (h, b) => { if (h === 34963) (dizi || dizi0).ix = b; else arr = b; },
    bufferData(h, v) { const b = bagT(h), s = typeof v === 'number'; const u = s ? null : u8(v), n = s ? v : u.byteLength; if (b.g) { const g = b.g; gonder(); g.destroy(); for (const c of b.cv?.values() || []) c.destroy(); b.cv = null; for (const V of DL) V.sr = ++no; } b.g = d.createBuffer({ size: Math.max(16, yuvar(n, 4)), usage: 32 | 16 | 8 }); b.src = u && v.BYTES_PER_ELEMENT < 4 && h !== 34963 ? u : null; b.cp = u && n % 4 ? u : null; if (u) tamponYaz(b, 0, u); },
    bufferSubData(h, o, v, so = 0, n = 0) { const b = bagT(h), u = u8(v, so, n); kullan(b); if (b.cp) b.cp = u8(v); tamponYaz(b, o, u); if (b.cv) { for (const c of b.cv.values()) c.destroy(); b.cv = null; b.src = u8(v); for (const V of DL) V.sr = ++no; } },
    createVertexArray: () => { const V = { A: [], ix: null, D: new Map(), sr: ++no }; DL.add(V); return V; }, deleteVertexArray: (V) => { DL.delete(V); }, bindVertexArray: (V) => { dizi = V; }, enableVertexAttribArray: (i) => { const V = dizi || dizi0; (V.A[i] ??= {}).ac = true; V.sr = ++no; }, disableVertexAttribArray: (i) => { const V = dizi || dizi0; (V.A[i] ??= {}).ac = false; V.sr = ++no; }, vertexAttribDivisor: (i, n) => { const V = dizi || dizi0; (V.A[i] ??= {}).div = n; V.sr = ++no; }, vertexAttrib4fv() {}, vertexAttrib3fv() {}, vertexAttrib2fv() {}, vertexAttrib1fv() {},
    vertexAttribPointer(i, n, tip, nor, adim, ofs) { const V = dizi || dizi0; Object.assign((V.A[i] ??= {}), { b: arr, n, tip, nor, adim, ofs }); V.sr = ++no; }, vertexAttribIPointer() { throw new Error('tamsayı köşe'); },
    // programlar
    createShader: (t) => ({ t }), shaderSource: (s, k) => { s.k = k; }, compileShader() {}, getShaderInfoLog: () => '', getShaderParameter: () => true, getShaderSource: (s) => s.k, deleteShader() {}, createProgram: () => ({ no: ++no, sh: [], H: new Map(), B: new Map(), gt: [], gn: [], go: [], db: [] }), attachShader: (p, s) => p.sh.push(s), getProgramInfoLog: () => '', deleteProgram() {},
    linkProgram(p) {
      const t0 = performance.now(); try { const v = p.sh.find((s) => s.t === 35633).k, f = p.sh.find((s) => s.t === 35632).k, C = (p.C = cevir(v, f)); p.vm = new Map(); p.fs = C.fs; const b = new ArrayBuffer(C.boy); p.sb = null; p.F = new Float32Array(b); p.J = new Int32Array(b); p.u8 = new Uint8Array(b); p.I = new Int32Array(C.dok.length); p.db = C.dok.map((_, i) => i); p.kirli = true; } catch (e) { p.C = { uni: [], attr: [], dok: [], boy: 16 }; p.F = new Float32Array(8); p.I = []; hata(e); } olc.ceviri += performance.now() - t0;
    },
    getProgramParameter: (p, k) => (k === 35718 ? p.C.uni.length : k === 35721 ? p.C.attr.length : true), getActiveUniform: (p, i) => p.C.uni[i], getActiveAttrib: (p, i) => p.C.attr[i], getAttribLocation: (p, n) => p.C.attr.find((a) => a.name === n)?.loc ?? -1,
    getUniformLocation(p, ad) { p.L ??= new Map(p.C.uni.map((u) => [u.name.replace(/\[0\]$/, ''), u])); const m = /^(.*)\[(\d+)\]$/.exec(ad); let u = p.L.get(ad), i = 0; if (!u && m) { u = p.L.get(m[1]); i = +m[2]; } if (!u) return null; if (u.doku !== undefined) return { dk: u.doku + i }; const a = u.adim / 4; return { o: u.ofs / 4 + i * a, a, n: u.size, i, int: /^(i|u|b)/.test(u.gt) }; },
    useProgram: (p) => { prog = p; }, uniform1f: (l, x) => { if (!l) return; if (l.dk !== undefined || l.int) return yz(l, [x], 1); const p = prog, o = l.o; if (p.F[o] !== x) { p.F[o] = x; p.kirli = true; } }, uniform2f: (l, x, y) => yz(l, [x, y], 2), uniform3f: (l, x, y, z) => yz(l, [x, y, z], 3), uniform4f: (l, x, y, z, w) => yz(l, [x, y, z, w], 4), uniform1i: (l, x) => { if (l && l.dk !== undefined) prog.I[l.dk] = +x; else yz(l, [+x], 1); }, uniform2i: (l, x, y) => yz(l, [x, y], 2), uniform3i: (l, x, y, z) => yz(l, [x, y, z], 3), uniform4i: (l, x, y, z, w) => yz(l, [x, y, z, w], 4), uniform1ui: (l, x) => yz(l, [x], 1), uniformMatrix2fv: (l, t, v) => mt(l, v, 2), uniformMatrix3fv: (l, t, v) => mt(l, v, 3), uniformMatrix4fv: (l, t, v) => mt(l, v, 4),
    drawArrays: (m, f, n) => ciz(m, n, f, 1, 0), drawElements: (m, n, t, o) => ciz(m, n, o, 1, t), drawArraysInstanced: (m, f, n, k) => ciz(m, n, f, k, 0), drawElementsInstanced: (m, n, t, o, k) => ciz(m, n, o, k, t)
  }); for (const n of [1, 2, 3, 4]) { G[`uniform${n}fv`] = (l, v) => yz(l, v, n); G[`uniform${n}iv`] = (l, v) => yz(l, v, n); G[`uniform${n}uiv`] = (l, v) => yz(l, v, n); }
  // Bağlantı koptuysa kart nesne vermez ve bu çağrılar hata fırlatır: oyun yarıda kalmasın, klasik motora dönülsün
  for (const k of ['texStorage2D', 'texStorage3D', 'texImage2D', 'texImage3D', 'texSubImage2D', 'texSubImage3D', 'compressedTexSubImage2D', 'generateMipmap', 'renderbufferStorage', 'renderbufferStorageMultisample', 'bufferData', 'bufferSubData', 'deleteTexture', 'deleteBuffer', 'deleteRenderbuffer', 'gonder', 'flush', 'finish']) { const f = G[k]; G[k] = (...a) => { if (bitti) return; try { return f(...a); } catch (e) { hata(e); } }; }
  const DL = new Set(); dizi0 = G.createVertexArray(); return G;
}
