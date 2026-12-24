// Gölgelendirici çevirmeni: oyunun WebGL için yazılmış (GLSL ES 3.00) gölgelendiricilerini WebGPU'nun diline (WGSL) çevirir.
// Önce önişlemci yönergeleri açılır, sonra metin söz dizimi ağacına ayrılır, türler izlenerek yalnız kullanılan işlevler yazılır.
// Tanımadığı bir şeyle karşılaşırsa hata verir; o zaman oyun klasik motorla sürer.

// ---------- Önişlemci ----------
const LX = /[ \t\r\f]+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|\\\r?\n|(\n)|(0[xX][0-9a-fA-F]+[uU]?|(?:\d+\.\d*|\.\d+|\d+)(?:[eE][+-]?\d+)?[fFuU]?|[A-Za-z_]\w*|<<=|>>=|\+\+|--|<<|>>|<=|>=|==|!=|&&|\|\||\^\^|[-+*/%&|^]=|[^\s])/gy;
function lex(s) { const o = []; let m; LX.lastIndex = 0; while ((m = LX.exec(s))) { if (m[1]) o.push('\n'); else if (m[2]) o.push(m[2]); } return o; }
const KIM = /^[A-Za-z_]/;
function expand(L, M, gizli) {
  const o = []; for (let i = 0; i < L.length; i++) {
    const t = L[i], d = KIM.test(t) && !gizli?.has(t) ? M.get(t) : null; if (!d) { o.push(t); continue; }
    if (!d.p) { o.push(...expand(d.b, M, new Set(gizli).add(t))); continue; }
    let j = i + 1; while (L[j] === '\n') j++; if (L[j] !== '(') { o.push(t); continue; }
    const A = [[]]; let n = 0; for (j++; j < L.length; j++) { const q = L[j]; if (q === '\n') continue; if (q === '(' || q === '[') n++; else if (q === ')' || q === ']') { if (n === 0) break; n--; } if (q === ',' && n === 0) A.push([]); else A[A.length - 1].push(q); }
    const X = A.map((a) => expand(a, M, gizli)), b = []; for (const q of d.b) { const k = d.p.indexOf(q); if (k < 0) b.push(q); else b.push(...(X[k] || [])); } o.push(...expand(b, M, new Set(gizli).add(t))); i = j;
  } return o;
}
function kosul(L, M) {
  const a = []; for (let i = 0; i < L.length; i++) if (L[i] === 'defined') { const p = L[i + 1] === '(', n = L[i + (p ? 2 : 1)]; a.push(M.has(n) ? '1' : '0'); i += p ? 3 : 1; } else a.push(L[i]);
  const T = expand(a, M); let i = 0; const S = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']];
  const tek = () => { const t = T[i++]; if (t === '!') return tek() ? 0 : 1; if (t === '-') return -tek(); if (t === '(') { const v = ikili(0); i++; return v; } return KIM.test(t) ? 0 : Number(t); };
  const ikili = (k) => { if (k === S.length) return tek(); let v = ikili(k + 1); while (S[k].includes(T[i])) { const o = T[i++], w = ikili(k + 1); v = o === '||' ? +(v || w) : o === '&&' ? +(v && w) : o === '==' ? +(v === w) : o === '!=' ? +(v !== w) : o === '<' ? +(v < w) : o === '>' ? +(v > w) : o === '<=' ? +(v <= w) : o === '>=' ? +(v >= w) : o === '+' ? v + w : o === '-' ? v - w : o === '*' ? v * w : o === '/' ? Math.trunc(v / w) : v % w; } return v; };
  return ikili(0);
}
export function onisle(src) {
  const L = lex(src), M = new Map([['GL_ES', { b: ['1'] }], ['__VERSION__', { b: ['300'] }]]), out = [], S = []; let bol = [], acik = true, bas = true;
  const bosalt = () => { if (bol.length) { out.push(...expand(bol, M)); bol = []; } };
  for (let i = 0; i < L.length; i++) {
    const t = L[i]; if (t === '\n') { bas = true; continue; } if (!(bas && t === '#')) { bas = false; if (acik) bol.push(t); continue; }
    let j = i + 1; while (j < L.length && L[j] !== '\n') j++; const D = L.slice(i + 1, j), k = D[0]; i = j; bas = true;
    if (k === 'if' || k === 'ifdef' || k === 'ifndef') { bosalt(); const v = acik && (k === 'if' ? !!kosul(D.slice(1), M) : M.has(D[1]) === (k === 'ifdef')); S.push([acik, v]); acik = acik && v; } else if (k === 'elif') { const s = S[S.length - 1]; bosalt(); const v = s[0] && !s[1] && !!kosul(D.slice(1), M); acik = v; s[1] ||= v; } else if (k === 'else') { const s = S[S.length - 1]; bosalt(); acik = s[0] && !s[1]; s[1] = true; } else if (k === 'endif') { bosalt(); acik = S.pop()[0]; } else if (!acik) continue;
    else if (k === 'define') { bosalt(); const n = D[1]; let p = null, b = D.slice(2); if (b[0] === '(' && bitisik(src, n)) { const e = b.indexOf(')'); p = b.slice(1, e).filter((q) => q !== ','); b = b.slice(e + 1); } M.set(n, { p, b }); } else if (k === 'undef') { bosalt(); M.delete(D[1]); } else if (k === 'error') throw new Error('#error ' + D.join(' '));
  }
  bosalt(); return out.filter((t) => t !== '\n');
}
// "#define X (…)" ile "#define X(…)" yalnız aradaki boşlukla ayrılır
const bitisik = (src, n) => new RegExp('#[ \\t]*define[ \\t]+' + n + '\\(').test(src);

// ---------- Türler ----------
const TW = { void: '', float: 'f32', int: 'i32', uint: 'u32', bool: 'bool', mat2: 'mat2x2<f32>', mat3: 'mat3x3<f32>', mat4: 'mat4x4<f32>' };
for (const [p, w] of [['', 'f32'], ['i', 'i32'], ['u', 'u32'], ['b', 'bool']]) for (const n of [2, 3, 4]) TW[p + 'vec' + n] = `vec${n}<${w}>`;
const ORN = { sampler2D: ['texture_2d<f32>', 'vec2'], sampler2DArray: ['texture_2d_array<f32>', 'vec3'], samplerCube: ['texture_cube<f32>', 'vec3'], sampler3D: ['texture_3d<f32>', 'vec3'] };
const boy = (t) => (/^[iub]?vec(\d)$/.exec(t) ? +t[t.length - 1] : 1), taban = (t) => (/^(vec|mat|float)/.test(t) ? 'float' : /^(ivec|int)/.test(t) ? 'int' : /^(uvec|uint)/.test(t) ? 'uint' : 'bool');
const vek = (b, n) => (n === 1 ? b : { float: '', int: 'i', uint: 'u', bool: 'b' }[b] + 'vec' + n), dizi = (t) => /^(.*)\[(\d+)\]$/.exec(t), mat = (t) => (/^mat[234]$/.test(t) ? +t[3] : 0);
const NIT = new Set(['const', 'in', 'out', 'inout', 'uniform', 'flat', 'smooth', 'centroid', 'invariant', 'highp', 'mediump', 'lowp']);

// ---------- Ayrıştırıcı ----------
const ONC = { '||': 1, '^^': 2, '&&': 3, '|': 4, '^': 5, '&': 6, '==': 7, '!=': 7, '<': 8, '>': 8, '<=': 8, '>=': 8, '<<': 9, '>>': 9, '+': 10, '-': 10, '*': 11, '/': 11, '%': 11 };
class Ayristir {
  constructor(T) { this.T = T; this.i = 0; this.yapi = new Map(); this.G = []; this.F = new Map(); while (this.i < T.length) this.ust(); }
  hata(m) { throw new Error('GLSL: ' + m + ' @ ' + this.T.slice(Math.max(0, this.i - 8), this.i + 8).join(' ')); }
  al(t) { if (this.T[this.i] === t) { this.i++; return true; } return false; } bek(t) { if (!this.al(t)) this.hata(t + ' bekleniyordu'); }
  tur(t = this.T[this.i]) { return t in TW || t in ORN || this.yapi.has(t); }
  nit() { const q = new Set(); for (;;) { const t = this.T[this.i]; if (t === 'layout') { this.i++; this.bek('('); while (!this.al(')')) this.i++; } else if (NIT.has(t)) { q.add(t); this.i++; } else return q; } }
  tamsayi() { const e = this.uclu(), h = (n) => (n.k === 'num' ? parseInt(n.v) : n.k === 'bin' ? { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b }[n.o](h(n.a), h(n.b)) : n.k === 'id' && this.sabit?.has(n.n) ? this.sabit.get(n.n) : this.hata('sabit sayı değil')); return h(e); }
  boyut(t) { while (this.al('[')) { if (this.al(']')) { t += '[?]'; continue; } t += `[${this.tamsayi()}]`; this.bek(']'); } return t; }
  turOku() { const t = this.T[this.i++]; if (!(t in TW || t in ORN || this.yapi.has(t))) this.hata('tür değil: ' + t); return this.boyut(t); }
  ust() {
    if (this.al(';')) return; if (this.al('precision')) { while (!this.al(';')) this.i++; return; } const q = this.nit();
    if (this.al('struct')) { const n = this.T[this.i++], A = []; this.bek('{'); while (!this.al('}')) { this.nit(); const t = this.turOku(); do { const a = this.T[this.i++]; A.push([a, this.boyut(t)]); } while (this.al(',')); this.bek(';'); } this.yapi.set(n, A); this.bek(';'); return; }
    if (this.al(';')) return; const t = this.turOku(), n = this.T[this.i++];
    if (this.al('(')) {
      const P = []; if (!this.al(')')) { do { const pq = this.nit(); if (this.T[this.i] === 'void') { this.i++; continue; } const pt = this.turOku(), ad = KIM.test(this.T[this.i]) ? this.T[this.i++] : '_' + P.length; P.push({ t: this.boyut(pt), n: ad, o: pq.has('out') || pq.has('inout') }); } while (this.al(',')); this.bek(')'); }
      if (this.al(';')) return; const b = this.blok(); if (!this.F.has(n)) this.F.set(n, []); this.F.get(n).push({ n, t, P, b }); return;
    }
    this.i--; do { const a = this.T[this.i++], at = this.boyut(t), e = this.al('=') ? this.atama() : null, d = { n: a, t: at, e, q }; if (q.has('const') && at === 'int' && e?.k === 'num') (this.sabit ??= new Map()).set(a, parseInt(e.v)); this.G.push(d); } while (this.al(',')); this.bek(';');
  }
  blok() { this.bek('{'); const L = []; while (!this.al('}')) L.push(this.deyim()); return { k: 'blok', L }; }
  deyim() {
    const T = this.T, t = T[this.i]; if (t === '{') return this.blok(); if (this.al(';')) return { k: 'bos' };
    if (this.al('if')) { this.bek('('); const c = this.ifade(); this.bek(')'); const a = this.deyim(), b = this.al('else') ? this.deyim() : null; return { k: 'if', c, a, b }; }
    if (this.al('for')) { this.bek('('); const a = this.al(';') ? null : this.basit(), c = this.al(';') ? null : this.ifade(); if (c) this.bek(';'); const s = T[this.i] === ')' ? null : this.ifade(); this.bek(')'); return { k: 'for', a, c, s, b: this.deyim() }; }
    if (this.al('while')) { this.bek('('); const c = this.ifade(); this.bek(')'); return { k: 'for', c, b: this.deyim() }; }
    if (this.al('do')) { const b = this.deyim(); this.bek('while'); this.bek('('); const c = this.ifade(); this.bek(')'); this.bek(';'); return { k: 'do', c, b }; }
    if (this.al('return')) { const e = T[this.i] === ';' ? null : this.ifade(); this.bek(';'); return { k: 'return', e }; }
    for (const k of ['break', 'continue', 'discard']) if (this.al(k)) { this.bek(';'); return { k }; } return this.basit();
  }
  basit() {
    const s = this.i, q = this.nit(); if (q.size || (this.tur() && this.T[this.i + 1] !== '(' && !(this.T[this.i + 1] === '[' && this.T.indexOf(']', this.i) + 1 < this.T.length && this.T[this.T.indexOf(']', this.i) + 1] === '('))) {
      const t = this.turOku(), D = []; do { const n = this.T[this.i++], at = this.boyut(t); D.push({ n, t: at, e: this.al('=') ? this.atama() : null }); } while (this.al(',')); this.bek(';'); return { k: 'tan', D, c: q.has('const') };
    } this.i = s; const e = this.ifade(); this.bek(';'); return { k: 'if1', e };
  }
  ifade() { const a = this.atama(); if (this.T[this.i] !== ',') return a; const L = [a]; while (this.al(',')) L.push(this.atama()); return { k: 'seq', L }; }
  atama() { const a = this.uclu(), o = this.T[this.i]; if (/^([-+*/%&|^]|<<|>>)?=$/.test(o)) { this.i++; return { k: 'asg', o: o.slice(0, -1), a, b: this.atama() }; } return a; }
  uclu() { const c = this.ikili(1); if (!this.al('?')) return c; const a = this.atama(); this.bek(':'); return { k: 'cond', c, a, b: this.atama() }; }
  ikili(p) { let a = this.tekli(); for (;;) { const o = this.T[this.i], q = ONC[o]; if (!q || q < p) return a; this.i++; a = { k: 'bin', o, a, b: this.ikili(q + 1) }; } }
  tekli() { const t = this.T[this.i]; if (t === '-' || t === '+' || t === '!' || t === '~') { this.i++; const a = this.tekli(); return t === '+' ? a : { k: 'un', o: t, a }; } if (t === '++' || t === '--') { this.i++; return { k: 'inc', o: t[0], a: this.tekli() }; } return this.son(this.ilk()); }
  ilk() {
    const t = this.T[this.i]; if (this.al('(')) { const e = this.ifade(); this.bek(')'); return e; } if (/^[\d.]/.test(t)) { this.i++; return { k: 'num', v: t }; } if (t === 'true' || t === 'false') { this.i++; return { k: 'bool', v: t }; }
    if (!KIM.test(t || '')) this.hata('beklenmeyen ' + t); this.i++; let n = t; if (this.tur(t)) n = this.boyut(t); if (this.al('(')) { const A = []; if (!this.al(')')) { do A.push(this.atama()); while (this.al(',')); this.bek(')'); } return { k: 'call', n, A }; } return { k: 'id', n };
  }
  son(a) { for (;;) { if (this.al('[')) { const i = this.ifade(); this.bek(']'); a = { k: 'idx', a, i }; } else if (this.al('.')) { const f = this.T[this.i++]; if (f === 'length' && this.al('(')) { this.bek(')'); a = { k: 'boy', a }; } else a = { k: 'fld', a, f }; } else if (this.T[this.i] === '++' || this.T[this.i] === '--') a = { k: 'inc', o: this.T[this.i++][0], a, son: 1 }; else return a; } }
}

// ---------- WGSL yazıcı ----------
const AYNI = { sin: 0, cos: 0, tan: 0, asin: 0, acos: 0, sinh: 0, cosh: 0, tanh: 0, asinh: 0, acosh: 0, atanh: 0, exp: 0, log: 0, exp2: 0, log2: 0, sqrt: 0, inversesqrt: 'inverseSqrt', abs: 0, sign: 0, floor: 0, ceil: 0, fract: 0, trunc: 0, round: 0, roundEven: 'round', radians: 0, degrees: 0, normalize: 0, fwidth: 0, dFdx: 'dpdx', transpose: 0 };
const SKA = { length: 0, distance: 0, dot: 0, determinant: 0 }, GEN = { min: 0, max: 0, clamp: 0, step: 0, pow: 0 }, KAR = { lessThan: '<', lessThanEqual: '<=', greaterThan: '>', greaterThanEqual: '>=', equal: '==', notEqual: '!=' };
const xyzw = (f) => f.replace(/[rs]/g, 'x').replace(/[gt]/g, 'y').replace(/[bp]/g, 'z').replace(/[aq]/g, 'w');
const say = (v) => { if (/^0[xX]/.test(v)) return /[uU]$/.test(v) ? [v.toLowerCase(), 'uint'] : [v + 'i', 'int']; if (/[uU]$/.test(v)) return [v.toLowerCase(), 'uint']; if (/^\d+$/.test(v)) return [+v + 'i', 'int']; v = v.replace(/[fF]$/, ''); if (v[0] === '.') v = '0' + v; v = v.replace(/\.(?=$|[eE])/, '.0'); return [v, 'float']; };
export class Cevir {
  constructor(src, asama, B) { this.A = new Ayristir(onisle(src)); this.s = asama; this.B = B; this.out = []; this.yapildi = new Map(); this.K = [new Map()]; this.no = 0; this.attr = new Map(); this.vary = new Map(); this.gl = new Set(); this.bas = []; this.yard = new Set(); this.GL = new Map(this.A.G.map((g) => [g.n, g])); this.isl(this.A.F.get('main')[0]); }
  hata(m) { throw new Error('WGSL: ' + m); }
  wt(t) { const d = dizi(t); if (d) return `array<${this.wt(d[1])}, ${d[2]}>`; if (t in TW) return TW[t]; if (this.A.yapi.has(t)) { this.B.yapi(t, this.A.yapi.get(t), this); return t + '_'; } this.hata('tür ' + t); }
  gec(on = 'q') { return `${on}${++this.no}t`; }
  // Kullanılan genel ad ilk görüldüğünde yazılır
  ad(n) {
    for (let i = this.K.length - 1; i > 0; i--) { const s = this.K[i].get(n); if (s) return s; } const g0 = this.K[0].get(n); if (g0) return g0; let s;
    if (n.startsWith('gl_')) { const t = { gl_Position: 'vec4', gl_PointSize: 'float', gl_FragCoord: 'vec4', gl_FrontFacing: 'bool', gl_VertexID: 'int', gl_InstanceID: 'int', gl_PointCoord: 'vec2', gl_FragDepth: 'float' }[n]; if (!t) this.hata(n); this.gl.add(n); this.out.push(`var<private> ${n}: ${TW[t]};`); s = { w: n, t }; } else {
      const g = this.GL.get(n); if (!g) this.hata('bilinmeyen ad ' + n); const q = g.q; if (q.has('uniform')) s = this.B.uni(n, g.t, this); else if (q.has('const')) { const e = this.sabitIfade(g); const t = g.t.includes('?') ? e.t : g.t; if (e.sade) this.out.push(`const ${n}_: ${this.wt(t)} = ${e.s};`); else { this.out.push(`var<private> ${n}_: ${this.wt(t)};`); this.bas.push(...e.pre, `${n}_ = ${e.s};`); } s = { w: n + '_', t }; } else {
        this.out.push(`var<private> ${n}_: ${this.wt(g.t)};`); if (g.e) { const e = this.sabitIfade(g); this.bas.push(...e.pre, `${n}_ = ${e.s};`); } s = { w: n + '_', t: g.t }; const v = this.s === 'v'; if (q.has('in')) (v ? this.attr : this.vary).set(n, g.t); else if (q.has('out')) (v ? this.vary : (this.renk = n, this.attr)).set(n, g.t); if (q.has('flat')) s.flat = 1; g.flat = q.has('flat');
      }
    } this.K[0].set(n, s); return s;
  }
  sabitIfade(g) { const k = this.K, p = this.pre; this.K = [k[0]]; this.pre = []; const y = this.kirli; this.kirli = false; const e = this.x(g.e); const r = { ...e, pre: this.pre, sade: !this.kirli && !this.pre.length }; this.K = k; this.pre = p; this.kirli = y; return r; }
  yardim(n, kod) { this.kirli = true; if (!this.yard.has(n)) { this.yard.add(n); this.B.yard.set(n, kod); } return n; }
  isl(f) {
    const r = this.yapildi.get(f); if (r) return r; const L = this.A.F.get(f.n), ad = f.n + '_' + (L.length > 1 ? L.indexOf(f) : ''); this.yapildi.set(f, ad); const K0 = this.K, p0 = this.pre; this.K = [K0[0], new Map()]; this.pre = [];
    const deg = new Set(); this.degisen(f.b, deg); const P = [], O = [];
    for (const p of f.P) { const k = this.K[1]; if (p.t in ORN) { P.push(`${p.n}_: ${ORN[p.t][0]}, ${p.n}_s: sampler`); k.set(p.n, { w: p.n + '_', sm: p.n + '_s', t: p.t }); } else if (p.o) { P.push(`${p.n}_: ptr<function, ${this.wt(p.t)}>`); k.set(p.n, { w: `(*${p.n}_)`, t: p.t, ptr: p.n + '_' }); } else if (deg.has(p.n)) { P.push(`${p.n}_p: ${this.wt(p.t)}`); O.push(`var ${p.n}_ = ${p.n}_p;`); k.set(p.n, { w: p.n + '_', t: p.t, yer: 1 }); } else { P.push(`${p.n}_: ${this.wt(p.t)}`); k.set(p.n, { w: p.n + '_', t: p.t }); } }
    this.don = f.t; for (const d of f.b.L) this.deyim(d, O); if (f.t !== 'void' && f.b.L[f.b.L.length - 1]?.k !== 'return') O.push(`return ${this.wt(f.t)}();`);
    this.out.push(`fn ${ad}(${P.join(', ')})${f.t === 'void' ? '' : ' -> ' + this.wt(f.t)} {\n${O.join('\n')}\n}`); this.K = K0; this.pre = p0; return ad;
  }
  // Gövdede değiştirilen adlar: böyle bir girdi, WGSL'de değiştirilebilsin diye yerel kopyaya alınır
  degisen(n, S) {
    if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { for (const q of n) this.degisen(q, S); return; }
    if (n.k === 'asg' || n.k === 'inc') { let a = n.a; while (a.k === 'fld' || a.k === 'idx') a = a.a; if (a.k === 'id') S.add(a.n); } else if (n.k === 'call' && (n.n === 'modf' || this.A.F.get(n.n)?.some((f) => f.P.some((p) => p.o)))) for (let a of n.A) { while (a.k === 'fld' || a.k === 'idx') a = a.a; if (a.k === 'id') S.add(a.n); }
    for (const k in n) if (typeof n[k] === 'object') this.degisen(n[k], S);
  }
  // Bir ifadeyi, öncesinde çalışması gereken satırlarla birlikte yazar
  ile(O, f) { const p = this.pre; this.pre = []; const r = f(); O.push(...this.pre); this.pre = p; return r; }
  ic(n, O) { this.K.push(new Map()); if (n.k === 'blok') for (const d of n.L) this.deyim(d, O); else this.deyim(n, O); this.K.pop(); }
  deyim(n, O) {
    switch (n.k) {
      case 'bos': return; case 'blok': O.push('{'); this.ic(n, O); O.push('}'); return; case 'break': case 'continue': case 'discard': O.push(n.k + ';'); return;
      case 'tan': for (const d of n.D) { const e = d.e ? this.ile(O, () => this.x(d.e)) : null, t = d.t.includes('?') ? e.t : d.t, sb = n.c && e && !dizi(t); O.push(`${sb ? 'let' : 'var'} ${d.n}_: ${this.wt(t)}${e ? ' = ' + e.s : ''};`); this.K[this.K.length - 1].set(d.n, { w: d.n + '_', t, yer: sb ? 0 : 1 }); } return;
      case 'if1': this.ile(O, () => { const p = this.pre; this.yap(n.e); this.pre = p; }); return;
      case 'return': if (n.e) { const e = this.ile(O, () => this.x(n.e)); O.push(`return ${e.s};`); } else O.push('return;'); return;
      case 'if': { const c = this.ile(O, () => this.x(n.c)); O.push(`if (${c.s}) {`); this.ic(n.a, O); if (n.b) { O.push('} else {'); this.ic(n.b, O); } O.push('}'); return; }
      case 'do': { O.push('loop {'); this.ic(n.b, O); O.push('continuing {'); const c = this.ile(O, () => this.x(n.c)); O.push(`break if !(${c.s});`, '}', '}'); return; }
      case 'for': {
        this.K.push(new Map()); O.push('{'); if (n.a) this.deyim(n.a, O); const C = [], c = n.c ? this.ile(C, () => this.x(n.c)) : null, S = []; if (n.s) this.ile(S, () => this.yap(n.s));
        if (!C.length && S.length <= 1) { O.push(`for (; ${c ? c.s : ''}; ${(S[0] || '').replace(/;$/, '')}) {`); this.ic(n.b, O); O.push('}'); } else { O.push('loop {', ...C); if (c) O.push(`if (!(${c.s})) { break; }`); this.ic(n.b, O); if (S.length) O.push('continuing {', ...S, '}'); O.push('}'); }
        O.push('}'); this.K.pop(); return;
      }
    } this.hata('deyim ' + n.k);
  }
  // Değeri kullanılmayan ifade
  yap(n) {
    if (n.k === 'seq') { for (const q of n.L) this.yap(q); return; } if (n.k === 'asg') { this.ata(n); return; } if (n.k === 'inc') { this.ata({ a: n.a, o: n.o, b: { k: 'bir' } }); return; }
    if (n.k === 'call') { const e = this.x(n, true); if (e.s) this.pre.push(e.t === 'void' ? e.s + ';' : `_ = ${e.s};`); return; } this.x(n);
  }
  ata(n) {
    const L = this.sol(n.a); let b; if (n.b.k === 'bir') b = { s: taban(L.t) === 'float' ? '1.0' : taban(L.t) === 'uint' ? '1u' : '1i', t: taban(L.t) }; else b = this.x(n.b);
    if (!L.sw) { if (!n.o) this.pre.push(`${L.s} = ${b.s};`); else { const r = this.iki(n.o, { s: L.s, t: L.t }, b); this.pre.push(`${L.s} = ${r.s};`); } return L; }
    const t = this.gec(), v = n.o ? this.iki(n.o, { s: `${L.s}.${L.sw}`, t: L.t }, b) : b; this.pre.push(`let ${t} = ${v.s};`); [...L.sw].forEach((c, i) => this.pre.push(`${L.s}.${c} = ${t}.${'xyzw'[i]};`)); return L;
  }
  sol(n) {
    if (n.k === 'id') { const s = this.ad(n.n); return { s: s.w, t: s.t, sy: s }; }
    if (n.k === 'idx') { const a = this.sol(n.a), i = this.x(n.i), d = dizi(a.t); return { s: `${a.s}[${i.s}]`, t: d ? d[1] : mat(a.t) ? 'vec' + mat(a.t) : taban(a.t) }; }
    if (n.k === 'fld') { const a = this.sol(n.a), y = this.A.yapi.get(a.t); if (y) return { s: `${a.s}.${n.f}_`, t: y.find((q) => q[0] === n.f)[1] }; const f = xyzw(n.f); if (a.sw) this.hata('iç içe bileşen'); return f.length === 1 ? { s: `${a.s}.${f}`, t: taban(a.t) } : { s: a.s, sw: f, t: vek(taban(a.t), f.length) }; } this.hata('atanamaz ' + n.k);
  }
  iki(o, a, b) {
    if (o === '&&' || o === '||') return { s: `(${a.s} ${o} ${b.s})`, t: 'bool' }; if (o === '^^') return { s: `(${a.s} != ${b.s})`, t: 'bool' };
    if (o === '==' || o === '!=') { const n = boy(a.t); return { s: n > 1 ? `${o === '==' ? 'all' : 'any'}(${a.s} ${o} ${b.s})` : `(${a.s} ${o} ${b.s})`, t: 'bool' }; } if (/^[<>]=?$/.test(o)) return { s: `(${a.s} ${o} ${b.s})`, t: 'bool' };
    if (o === '<<' || o === '>>') return { s: `(${a.s} ${o} ${TW[vek('uint', boy(a.t))]}(${b.s}))`, t: a.t };
    const A = mat(a.t), B = mat(b.t); if (A && o === '/' && !B) return { s: `(${a.s} * (1.0 / ${b.s}))`, t: a.t }; if (A && B) { if (o === '/') this.hata('matris bölme'); return { s: `(${a.s} ${o} ${b.s})`, t: a.t }; } if ((A || B) && o !== '*') this.hata('matris işlemi'); if (A || B) return { s: `(${a.s} * ${b.s})`, t: A ? (boy(b.t) > 1 ? b.t : a.t) : boy(a.t) > 1 ? a.t : b.t };
    return { s: `(${a.s} ${o} ${b.s})`, t: boy(a.t) >= boy(b.t) ? a.t : b.t };
  }
  tut(e) { if (/^[\w.]+$/.test(e.s)) return e; const t = this.gec(); this.pre.push(`let ${t} = ${e.s};`); return { s: t, t: e.t }; }
  x(n, atilan) {
    switch (n.k) {
      case 'num': { const [s, t] = say(n.v); return { s, t }; } case 'bool': return { s: n.v, t: 'bool' };
      case 'id': { const s = this.ad(n.n); return { s: s.oku || s.w, t: s.t, sm: s.sm, sy: s }; }
      case 'un': { const a = this.x(n.a); return { s: `(${n.o}${a.s})`, t: a.t }; } case 'bin': return this.iki(n.o, this.x(n.a), this.x(n.b));
      case 'seq': { for (const q of n.L.slice(0, -1)) this.yap(q); return this.x(n.L[n.L.length - 1]); }
      case 'asg': { const L = this.ata(n); return { s: L.sw ? `${L.s}.${L.sw}` : L.s, t: L.t }; }
      case 'inc': { const L = this.sol(n.a); if (!n.son) { this.yap(n); return { s: L.s, t: L.t }; } const t = this.gec(); this.pre.push(`let ${t} = ${L.s};`); this.yap(n); return { s: t, t: L.t }; }
      case 'boy': { const a = this.x(n.a); return { s: dizi(a.t)[2] + 'i', t: 'int' }; }
      case 'idx': { const a = this.x(n.a); if (a.sy?.dz) { if (n.i.k !== 'num') this.hata('doku dizisi sabit sıra ister'); return a.sy.dz[parseInt(n.i.v)]; } const i = this.x(n.i), d = dizi(a.t); if (d) { this.kirli ||= false; return { s: `${a.s}[${i.s}]${a.sy?.pad || ''}`, t: d[1] }; } return { s: `${a.s}[${i.s}]`, t: mat(a.t) ? 'vec' + mat(a.t) : taban(a.t) }; }
      case 'fld': { const a = this.x(n.a), y = this.A.yapi.get(a.t); if (y) { const m = y.find((q) => q[0] === n.f); if (!m) this.hata('alan ' + n.f); return { s: `${a.s}.${n.f}_`, t: m[1] }; } if (boy(a.t) === 1) this.hata('bileşen ' + n.f + ' / ' + a.t); const f = xyzw(n.f); return { s: `${a.s}.${f}`, t: vek(taban(a.t), f.length) }; }
      case 'cond': {
        const c = this.x(n.c), p = this.pre; this.pre = []; const a = this.x(n.a), pa = this.pre; this.pre = []; const b = this.x(n.b), pb = this.pre; this.pre = p; const agir = pa.length || pb.length || /[a-zA-Z]_\w*\(|texture/.test(a.s + b.s);
        if (!agir && !dizi(a.t) && !mat(a.t) && !this.A.yapi.has(a.t)) return { s: `select(${b.s}, ${a.s}, ${c.s})`, t: a.t }; const t = this.gec(); this.pre.push(`var ${t}: ${this.wt(a.t)};`, `if (${c.s}) {`, ...pa, `${t} = ${a.s};`, '} else {', ...pb, `${t} = ${b.s};`, '}'); return { s: t, t: a.t };
      }
      case 'call': return this.cagri(n, atilan);
    } this.hata('ifade ' + n.k);
  }
  yay(e, t) { return boy(e.t) === boy(t) ? e.s : `${TW[t]}(${e.s})`; }
  cagri(n, atilan) {
    const f = n.n, d = dizi(f) || (f.endsWith('[?]') ? [0, f.slice(0, -3), n.A.length] : null); if (d) { const A = n.A.map((a) => this.x(a)), t = `${d[1]}[${d[2]}]`; return { s: `${this.wt(t)}(${A.map((a) => a.s).join(', ')})`, t }; }
    if (this.A.yapi.has(f)) return { s: `${this.wt(f)}(${n.A.map((a) => this.x(a).s).join(', ')})`, t: f }; const U = this.A.F.get(f); if (U) return this.kul(n, U, atilan); if (f in TW) return this.kur(f, n.A.map((a) => this.x(a))); return this.yerlesik(n);
  }
  kul(n, U, atilan) {
    this.kirli = true; const A = n.A.map((a) => this.x(a)), F = U.find((q) => q.P.length === A.length && q.P.every((p, i) => p.t === A[i].t)); if (!F) this.hata(`işlev ${n.n}(${A.map((a) => a.t)})`); const ad = this.isl(F), S = [], art = [];
    F.P.forEach((p, i) => { const a = A[i]; if (p.t in ORN) S.push(a.s, a.sm); else if (!p.o) S.push(a.s); else if (n.A[i].k === 'id' && a.sy.ptr) S.push(a.sy.ptr); else if (n.A[i].k === 'id' && a.sy.yer) S.push('&' + a.s); else { const t = this.gec(), L = this.sol(n.A[i]); this.pre.push(`var ${t}: ${this.wt(p.t)} = ${a.s};`); S.push('&' + t); if (L.sw) [...L.sw].forEach((c, j) => art.push(`${L.s}.${c} = ${t}.${'xyzw'[j]};`)); else art.push(`${L.s} = ${t};`); } });
    const s = `${ad}(${S.join(', ')})`; if (F.t === 'void') { this.pre.push(s + ';', ...art); return { s: '', t: 'void' }; } if (!F.P.some((p) => p.o)) return { s, t: F.t }; if (atilan) { this.pre.push(`_ = ${s};`, ...art); return { s: '', t: F.t }; } const t = this.gec(); this.pre.push(`let ${t} = ${s};`, ...art); return { s: t, t: F.t };
  }
  kur(f, A) {
    const w = TW[f], M = mat(f), b = taban(f), N = boy(f), ce = (a) => (taban(a.t) === b ? a.s : `${TW[vek(b, boy(a.t))]}(${a.s})`);
    if (M) {
      if (A.length === 1) { const m = mat(A[0].t); if (!m) { const s = this.tut(A[0]).s; return { s: `${w}(${Array.from({ length: M * M }, (_, i) => (i % (M + 1) ? '0.0' : s)).join(', ')})`, t: f }; } if (m === M) return { s: A[0].s, t: f }; const s = this.tut(A[0]).s, K = Array.from({ length: M }, (_, i) => (i < m ? (m > M ? `${s}[${i}].${'xyzw'.slice(0, M)}` : `vec${M}<f32>(${s}[${i}], ${Array.from({ length: M - m }, (_, j) => (i === m + j ? '1.0' : '0.0')).join(', ')})`) : `vec${M}<f32>(${Array.from({ length: M }, (_, j) => (i === j ? '1.0' : '0.0')).join(', ')})`)); return { s: `${w}(${K.join(', ')})`, t: f }; }
      if (A.every((a) => boy(a.t) === 1) || A.every((a) => boy(a.t) === M)) return { s: `${w}(${A.map(ce).join(', ')})`, t: f }; const T = []; for (const a of A) { const s = this.tut(a).s, k = boy(a.t); if (k === 1) T.push(s); else for (let i = 0; i < k; i++) T.push(`${s}.${'xyzw'[i]}`); } return { s: `${w}(${T.slice(0, M * M).join(', ')})`, t: f };
    }
    if (N === 1) { const a = A[0]; return { s: a.t === f ? a.s : `${w}(${boy(a.t) > 1 ? a.s + '.x' : a.s})`, t: f }; }
    if (A.length === 1) { const a = A[0], k = boy(a.t); if (mat(a.t)) this.hata('matristen vektör'); if (k === 1) return { s: `${w}(${ce(a)})`, t: f }; const s = k > N ? `${a.s}.${'xyzw'.slice(0, N)}` : a.s; return { s: taban(a.t) === b ? s : `${w}(${s})`, t: f }; }
    let kal = N; const S = []; for (const a of A) { const k = boy(a.t); if (kal <= 0) break; if (k > kal) S.push(ce({ s: `${a.s}.${'xyzw'.slice(0, kal)}`, t: vek(taban(a.t), kal) })); else S.push(ce(a)); kal -= k; } return { s: `${w}(${S.join(', ')})`, t: f };
  }
  yerlesik(n) {
    const f = n.n; if (/^texture|^texelFetch/.test(f)) return this.doku(f, n.A.map((a) => this.x(a)));
    if (f === 'modf') { const a = this.tut(this.x(n.A[0])), t = this.gec(), L = this.sol(n.A[1]); this.pre.push(`let ${t} = trunc(${a.s});`, `${L.s} = ${t};`); return { s: `(${a.s} - ${t})`, t: a.t }; }
    const A = n.A.map((a) => this.x(a)), t = A[0].t, W = A.reduce((p, a) => (boy(a.t) > boy(p) ? a.t : p), t), S = A.map((a) => a.s);
    if (f === 'atan') return A.length > 1 ? { s: `atan2(${S})`, t } : { s: `atan(${S})`, t }; if (f in AYNI) return { s: `${AYNI[f] || f}(${S[0]})`, t }; if (f === 'dFdy') return { s: `(U.sis_.y * dpdy(${S[0]}))`, t };
    if (f in SKA) return { s: f === 'dot' && boy(t) === 1 ? `(${S[0]} * ${S[1]})` : `${f}(${S.join(', ')})`, t: 'float' }; if (f in GEN) return { s: `${f}(${A.map((a) => this.yay(a, W)).join(', ')})`, t: W };
    if (f === 'mix') { if (taban(A[2].t) === 'bool') return { s: `select(${S[0]}, ${S[1]}, ${S[2]})`, t }; return { s: `mix(${this.yay(A[0], W)}, ${this.yay(A[1], W)}, ${S[2]})`, t: W }; }
    if (f === 'mod') { const w = TW[W]; return { s: `${this.yardim('mod_' + W, `fn mod_${W}(a: ${w}, b: ${w}) -> ${w} { return a - b * floor(a / b); }`)}(${A.map((a) => this.yay(a, W)).join(', ')})`, t: W }; }
    if (f === 'smoothstep') { const w = TW[W]; return { s: `${this.yardim('yum_' + W, `fn yum_${W}(a: ${w}, b: ${w}, x: ${w}) -> ${w} { let t = clamp((x - a) / (b - a), ${w}(0.0), ${w}(1.0)); return t * t * (3.0 - 2.0 * t); }`)}(${A.map((a) => this.yay(a, W)).join(', ')})`, t: W }; }
    if (f in KAR) return { s: `(${S[0]} ${KAR[f]} ${S[1]})`, t: vek('bool', boy(t)) }; if (f === 'not') return { s: `(!${S[0]})`, t }; if (f === 'any' || f === 'all') return { s: `${f}(${S[0]})`, t: 'bool' };
    if (f === 'cross' || f === 'reflect' || f === 'refract') return { s: `${f}(${S.join(', ')})`, t }; if (f === 'faceforward') return { s: `faceForward(${S.join(', ')})`, t };
    if (f === 'matrixCompMult') { const m = mat(t), a = this.tut(A[0]).s, b = this.tut(A[1]).s; return { s: `${TW[t]}(${Array.from({ length: m }, (_, i) => `${a}[${i}] * ${b}[${i}]`).join(', ')})`, t }; }
    if (f === 'inverse') { if (t === 'mat3') return { s: `${this.yardim('ters3', 'fn ters3(m: mat3x3<f32>) -> mat3x3<f32> { let a = cross(m[1], m[2]); let b = cross(m[2], m[0]); let c = cross(m[0], m[1]); return transpose(mat3x3<f32>(a, b, c)) * (1.0 / dot(m[0], a)); }')}(${S[0]})`, t }; if (t === 'mat2') return { s: `${this.yardim('ters2', 'fn ters2(m: mat2x2<f32>) -> mat2x2<f32> { return mat2x2<f32>(m[1].y, -m[0].y, -m[1].x, m[0].x) * (1.0 / determinant(m)); }')}(${S[0]})`, t }; }
    const bc = { floatBitsToInt: 'int', floatBitsToUint: 'uint', intBitsToFloat: 'float', uintBitsToFloat: 'float' }[f]; if (bc) { const r = vek(bc, boy(t)); return { s: `bitcast<${TW[r]}>(${S[0]})`, t: r }; }
    this.hata('yerleşik ' + f);
  }
  doku(f, A) {
    const [t, p, c, d] = A, s = t.sm, k = t.t, dz = k === 'sampler2DArray'; if (!(k in ORN)) this.hata('doku değil ' + k); this.kirli = true; if (f === 'texelFetch') { this.B.oku?.(t); const q = dz ? this.tut(p) : p; return { s: `textureLoad(${t.s}, ${dz ? `${q.s}.xy, ${q.s}.z` : q.s}, ${c.s})`, t: 'vec4' }; }
    if (f === 'textureSize') return dz ? { s: `vec3<i32>(vec2<i32>(textureDimensions(${t.s}, ${p.s})), i32(textureNumLayers(${t.s})))`, t: 'ivec3' } : { s: `vec2<i32>(textureDimensions(${t.s}, ${p.s}))`, t: 'ivec2' };
    let y = p.s; if (dz) { const q = this.tut(p).s; y = `${q}.xy, i32(floor(${q}.z + 0.5))`; } this.B.ornekle?.(t); const v = this.s === 'v';
    if (f === 'texture') return { s: v ? `textureSampleLevel(${t.s}, ${s}, ${y}, 0.0)` : c ? `textureSampleBias(${t.s}, ${s}, ${y}, ${c.s})` : `textureSample(${t.s}, ${s}, ${y})`, t: 'vec4' }; if (f === 'textureLod') return { s: `textureSampleLevel(${t.s}, ${s}, ${y}, ${c.s})`, t: 'vec4' }; if (f === 'textureGrad') return { s: `textureSampleGrad(${t.s}, ${s}, ${y}, ${c.s}, ${d.s})`, t: 'vec4' }; this.hata('doku işlevi ' + f);
  }
}

// ---------- Program: iki aşama tek bağlama düzeninde birleşir ----------
const HIZ = { float: [4, 4], int: [4, 4], uint: [4, 4], bool: [4, 4], mat2: [16, 8], mat3: [48, 16], mat4: [64, 16] }; for (const p of ['', 'i', 'u', 'b']) { HIZ[p + 'vec2'] = [8, 8]; HIZ[p + 'vec3'] = [12, 16]; HIZ[p + 'vec4'] = [16, 16]; }
const yuvar = (n, k) => Math.ceil(n / k) * k;
const GLT = { float: 0x1406, vec2: 0x8b50, vec3: 0x8b51, vec4: 0x8b52, int: 0x1404, ivec2: 0x8b53, ivec3: 0x8b54, ivec4: 0x8b55, uint: 0x1405, bool: 0x8b56, mat2: 0x8b5a, mat3: 0x8b5b, mat4: 0x8b5c, sampler2D: 0x8b5e, sampler3D: 0x8b5f, samplerCube: 0x8b60, sampler2DArray: 0x8dc1 };
const parca = (t, s) => { const d = dizi(t); if (d) return Array.from({ length: +d[2] }, (_, i) => parca(d[1], `${s}[${i}]`)).flat(); const m = mat(t); return m ? Array.from({ length: m }, (_, i) => [`${s}[${i}]`, 'vec' + m]) : [[s, t]]; };
export function cevir(vs, fs) {
  const Y = new Map(), alan = [], uni = new Map(), dok = [], B = {
    yard: new Map(), yapi(n, A, c) { if (Y.has(n)) return; Y.set(n, null); Y.set(n, `struct ${n}_ {\n${A.map(([a, t], i) => `${i ? '' : '@align(16) '}${a}_: ${c.wt(t)},`).join('\n')}\n}`); },
    olc(t, c) { const d = dizi(t); if (d) { const [s, a] = B.olc(d[1], c); return [yuvar(s, 16) * d[2], Math.max(16, a), yuvar(s, 16)]; } if (HIZ[t]) return HIZ[t]; let o = 0, al = 16; const Q = {}; for (const [a, q] of c.A.yapi.get(t)) { const [s, h] = B.olc(q, c); if (dizi(q)) c.hata('yapı içinde dizi'); o = yuvar(o, h); Q[a] = o; o += s; } return [yuvar(o, 16), al, 0, Q]; },
    uni(n, t, c) {
      const v = uni.get(n); if (v) { if (v.t !== t) c.hata('farklı tür ' + n); return v; } let s; const d = dizi(t), k = d ? d[1] : t;
      if (k in ORN) { const ek = (a) => { dok.push({ n: a, t: k, oku: false, orn: false }); return { s: a + '_', sm: a + '_s', t: k, d: dok[dok.length - 1] }; }; if (d) { const z = Array.from({ length: +d[2] }, (_, i) => ek(`${n}_${i}`)); s = { w: n, t, dz: z, bas: dok.length - z.length }; } else { const q = ek(n); s = { w: q.s, sm: q.sm, t, d: q.d, bas: dok.length - 1 }; } } else {
        const kucuk = d && k in HIZ && HIZ[k][0] < 12, w = k === 'bool' ? 'u32' : d ? (kucuk ? `array<vec4<${{ float: 'f32', int: 'i32', uint: 'u32' }[taban(k)]}>, ${d[2]}>` : c.wt(t)) : c.wt(t); if (d && k === 'bool') c.hata('mantık dizisi'); s = { w: 'U.' + n + '_', t, wt: w, L: B.olc(t, c), yp: c.A.yapi.get(k) }; if (kucuk) s.pad = boy(k) > 1 ? '.xy' : '.x'; if (k === 'bool') s.oku = `(U.${n}_ != 0u)`; alan.push([n, s]);
      } s.n = n; uni.set(n, s); return s;
    }
  };
  const V = new Cevir(vs, 'v', B), F = new Cevir(fs, 'f', B); for (const c of [V, F]) isaret(c, dok);
  // Tekdüze blok: sis_ = (dikey yön, türev yönü, tuval yüksekliği, boş), gor_ = görüntü alanı
  let ofs = 32; const U = ['sis_: vec4<f32>,', 'gor_: vec4<f32>,'], et = []; for (const [n, s] of alan) {
    const [sz, al, ad, Q] = s.L, d = dizi(s.t), k = d ? d[1] : s.t; ofs = yuvar(ofs, al); U.push(`${n}_: ${s.wt},`);
    if (s.yp) { const st = ad || 0, yk = d ? B.olc(k, V.A.yapi.has(k) ? V : F)[3] : Q; for (let i = 0; i < (d ? +d[2] : 1); i++) for (const [a, t] of s.yp) et.push({ name: `${n}${d ? `[${i}]` : ''}.${a}`, size: 1, type: GLT[t], gt: t, ofs: ofs + i * st + yk[a], adim: 0 }); } else et.push({ name: d ? n + '[0]' : n, size: d ? +d[2] : 1, type: GLT[k], gt: k, ofs, adim: ad || 0 }); ofs += sz;
  }
  for (const s of uni.values()) if (s.dz || s.sm) { const n = s.dz ? s.dz.length : 1, t = s.dz ? s.dz[0].t : s.t; et.push({ name: s.dz ? s.n + '[0]' : s.n, size: n, type: GLT[t], doku: s.bas }); }
  const bag = ['struct Blok {', ...U, '}', '@group(0) @binding(0) var<uniform> U: Blok;', ...dok.map((d, i) => `@group(0) @binding(${1 + i * 2}) var ${d.n}_: ${ORN[d.t][0]};\n@group(0) @binding(${2 + i * 2}) var ${d.n}_s: sampler;`)].join('\n');
  // Köşe aşamasından parça aşamasına yalnız okunanlar geçer
  const ara = [], nok = V.gl.has('gl_PointSize'); for (const [n, t] of F.vary) { const g = F.GL.get(n), gv = V.GL.get(n); if (!gv) throw new Error('WGSL: eksik geçiş ' + n); V.ad(n); for (const [a, q] of parca(t, n + '_')) ara.push([a, q, g.flat || gv.q.has('flat')]); }
  const ak = ara.map(([, q, f], i) => `@location(${i}) ${f ? '@interpolate(flat) ' : ''}a${i}: ${TW[q]},`), pc = F.gl.has('gl_PointCoord'); if (pc) ak.push(`@location(${ara.length}) nk: vec2<f32>,`);
  const gir = [], koy = [], attr = [], tip = []; let yer = 0; for (const [n, t] of V.attr) { attr.push({ name: n, type: GLT[t], size: 1, loc: yer, n: mat(t) || 1 }); for (const [a, q] of parca(t, n + '_')) { gir.push(`@location(${yer}) g${yer}: ${TW[q]}`); koy.push(`${a} = g${yer};`); tip.push(TW[q]); yer++; } }
  if (nok || V.gl.has('gl_VertexID')) gir.push('@builtin(vertex_index) vi: u32'); if (nok || V.gl.has('gl_InstanceID')) gir.push('@builtin(instance_index) ii: u32');
  if (V.gl.has('gl_VertexID')) koy.push(`gl_VertexID = i32(${nok ? 'ii' : 'vi'});`); if (V.gl.has('gl_InstanceID')) { if (nok) V.hata('noktada gl_InstanceID'); koy.push('gl_InstanceID = i32(ii);'); } V.ad('gl_Position');
  const ort = (c) => ['diagnostic(off, derivative_uniformity);', bag, ...Y.values(), ...[...c.yard].map((n) => B.yard.get(n)), ...c.out].join('\n');
  const vk = `${ort(V)}\nstruct Ara { @builtin(position) yer: vec4<f32>, ${ak.join(' ')} }\n@vertex fn vs(${gir.join(', ')}) -> Ara {\n${koy.join('\n')}\n${V.bas.join('\n')}\nmain_();\nvar o: Ara; var p = gl_Position;\n${nok ? `let ks = vec2<f32>(select(-1.0, 1.0, vi == 1u || vi == 2u || vi == 4u), select(-1.0, 1.0, vi == 2u || vi == 4u || vi == 5u)); p = vec4<f32>(p.xy + ks * gl_PointSize / U.gor_.zw * p.w, p.zw);\n${pc ? 'o.nk = vec2<f32>(ks.x * 0.5 + 0.5, 0.5 - ks.y * 0.5);\n' : ''}` : pc ? 'o.nk = vec2<f32>(0.5);\n' : ''}o.yer = vec4<f32>(p.x, p.y * U.sis_.x, (p.z + p.w) * 0.5, p.w);\n${ara.map(([a], i) => `o.a${i} = ${a};`).join('\n')}\nreturn o;\n}`;
  if (!F.renk) throw new Error('WGSL: renk çıkışı yok'); const fg = [`@builtin(position) yer: vec4<f32>`, ...ak.map((a) => a.slice(0, -1))], G = []; if (F.gl.has('gl_FrontFacing')) { fg.push('@builtin(front_facing) on: bool'); G.push('gl_FrontFacing = on;'); } if (F.gl.has('gl_FragCoord')) G.push('gl_FragCoord = yer; if (U.sis_.z > 0.0) { gl_FragCoord.y = U.sis_.z - yer.y; }'); if (pc) G.push('gl_PointCoord = nk;'); const dr = F.gl.has('gl_FragDepth');
  const fk = `${ort(F)}\nstruct Son { @location(0) renk: vec4<f32>, ${dr ? '@builtin(frag_depth) derin: f32, ' : ''}}\n@fragment fn fs(${fg.join(', ')}) -> Son {\n${G.join('\n')}\n${ara.map(([a], i) => `${a} = a${i};`).join('\n')}\n${F.bas.join('\n')}\nmain_();\nvar o: Son; o.renk = ${F.renk}_;${dr ? ' o.derin = gl_FragDepth;' : ''}\nreturn o;\n}`;
  return { vs: vk, fs: fk, uni: et, attr, tip, dok, boy: yuvar(ofs, 16), nokta: nok };
}
// Hangi doku süzülerek, hangisi nokta nokta okunuyor: 32 bitlik tablolar süzülemez
function isaret(c, dok) { const T = c.out.join('\n'); for (const d of dok) if (T.includes(d.n + '_s')) d.orn = true; }
