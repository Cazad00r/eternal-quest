// Kanatlar: büyük işlerin görünür ödülü. Yalnızca görünüştür, güç vermez. Tek çizimle, gölgelendiricide çırpılır.
import * as T from '../vendor/three.module.min.js';
import { G } from './game.js';
import { uni } from './models.js';
import * as UI from './ui.js';
import * as A from './audio.js';

const { sin, cos, min, max, random, hypot } = Math, st = (k) => G.S.stat[k] || 0;
// ad, şart, sayaç, eşik, biçim (0 tüy, 1 kristal, 2 alev), dip, uç, ışıltı
export const KIND = {
  kugu: ['Kuğu Kanadı', 'On başarım kazan', () => G.S.ach.length, 10, 0, '#857d6e', '#e6e0d4', '#9fc8ff'],
  kristal: ['Kristal Kanat', 'On iki günlük sayfasını bul', () => G.S.syf?.length || 0, 12, 1, '#1c5fae', '#7fd4f0', '#7fe0ff'],
  golge: ['Gölge Kanadı', 'Beş gece baskınını püskürt', () => st('bsk'), 5, 0, '#0d0a14', '#33244f', '#a066ff'],
  kor: ['Kor Kanadı', 'Yirmi seçilmiş yaratık yen', () => st('az'), 20, 2, '#1c0603', '#c23a12', '#ff9a3c'],
  bekci: ['Bekçi Kanadı', 'Hikâyeyi bitir', () => (st('story') ? 1 : 0), 1, 0, '#6d4210', '#dcb866', '#ffd060'],
};
export const got = (k) => KIND[k][2]() >= KIND[k][3];
let mesh, mat, ph = 0, op = 0, chk = 3;

function geo() {
  const P = [], U = [], I = [], X = [], S = 6, B = [[0.05, 0, 0], [0.34, 0.36, -0.05], [0.8, 0.5, -0.1]], at = (t) => { const q = t < 0.45 ? [B[0], B[1], t / 0.45] : [B[1], B[2], (t - 0.45) / 0.55]; return [0, 1, 2].map((i) => q[0][i] + (q[1][i] - q[0][i]) * q[2]); };
  const F = (t, ang, len, w, z, layer) => { const o = at(t), dx = cos(ang), dy = sin(ang), n = P.length / 3, r = random(); for (let j = 0; j <= S; j++) { const v = j / S, L = len * v, bend = v * v * 0.12 * len, cx = o[0] + dx * L, cy = o[1] + dy * L - bend * 0.7, cz = o[2] + z - bend * 0.9; for (const u of [-1, 1]) { P.push(cx - dy * u * w, cy + dx * u * w, cz + u * 0.012); U.push(u, v); X.push(min(1, hypot(cx, cy) / 1.7), r, layer); } if (j < S) { const a = n + j * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } };
  for (let i = 0; i < 10; i++) { const k = i / 9; F(1 - k * 0.1, 1.05 - k * 2.2, 1.12 - k * 0.32 - (i < 2 ? (2 - i) * 0.1 : 0), 0.085, -0.03 - k * 0.012, 0); }
  for (let i = 0; i < 10; i++) { const k = i / 9; F(0.9 - k * 0.82, -1.15 - k * 0.42, 0.82 - k * 0.34, 0.085, -0.045 - k * 0.01, 0.35); }
  for (let i = 0; i < 12; i++) { const k = i / 11; F(1 - k * 0.94, 0.3 - Math.min(1, k * 2.2) * 1.5, 0.46 - k * 0.13, 0.072, -0.075, 0.7); }
  for (let i = 0; i < 12; i++) { const k = i / 11; F(1 - k * 0.97, 0.55 - Math.min(1, k * 2.4) * 1.55, 0.25 - k * 0.05, 0.06, -0.095, 1); }
  // İkinci kanat ilkinin aynasıdır
  const n = P.length / 3, m = I.length; for (let i = 0; i < n; i++) { P.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); U.push(U[i * 2], U[i * 2 + 1]); X.push(X[i * 3], X[i * 3 + 1], X[i * 3 + 2]); } for (let i = 0; i < m; i++) I.push(I[i] + n);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('aX', new T.Float32BufferAttribute(X, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(Float32Array.from({ length: n * 2 }, (_, i) => (i < n ? 1 : -1)), 1)); g.setIndex(I); return g;
}
export function init() {
  mat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uF: { value: 0 }, uO: { value: 0 }, uK: { value: 0 }, uA: { value: new T.Color() }, uB: { value: new T.Color() }, uC: { value: new T.Color() }, uT: uni.t, uG: uni.gun },
    vertexShader: `attribute vec3 aX;attribute float aS;uniform float uF,uO,uT;varying vec2 q;varying vec3 x;varying float vz;
    void main(){ q=uv;x=aX;float s=aX.x,f=sin(uF-s*1.3),y=mix(1.02,.34,uO)-f*mix(.05,.34,uO)*(.45+s*.7),r=mix(-.2,.16,uO)+f*mix(.03,.3,uO)*(.35+s*.7);vec3 p=position;
    p.xy=mat2(cos(r),sin(r),-sin(r),cos(r))*p.xy;p.xz=mat2(cos(y),-sin(y),sin(y),cos(y))*p.xz;p.y+=sin(uT*2.2+aX.y*6.3)*.012*q.y;p.x*=aS;vz=p.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform vec3 uA,uB,uC,uG;uniform float uK,uT;varying vec2 q;varying vec3 x;varying float vz;
    float h(float n){return fract(sin(n*91.7)*4375.5);}
    void main(){ float u=q.x,v=q.y,a=abs(u),w,e;vec3 c;
    if(uK<.5){ float bz=sin(v*70.-a*16.+x.y*40.),nt=step(.93,h(floor(v*13.)+x.y*17.+step(0.,u)*5.))*.3;w=smoothstep(-.02,.1,v)*sqrt(max(0.,1.-pow(v,4.)))*(.86+.05*bz)-nt*smoothstep(.45,.6,a);if(a>w)discard;
      c=mix(uA,uB,smoothstep(.05,.8,v))*(.74+.12*bz*a+.26*(1.-a)*sign(u)*.5+.13)*(.8+.35*x.y);c=mix(c,uB*1.25,smoothstep(.09,.03,a)*.55);c+=uC*pow(v,5.)*.3; }
    else if(uK<1.5){ w=min(v*7.,(1.-v)*1.7);if(a>min(w,.92))discard;float s=sign(u);e=smoothstep(.16,.0,min(w,.92)-a);c=mix(uA,uB,v*.6+.2)*(.72+.4*s)+uC*(e*.75+smoothstep(.07,.0,a)*.5+pow(max(0.,sin(v*9.+uT*1.3+x.y*20.)),14.)*.7); }
    else { float n=sin(v*11.-uT*6.+x.y*30.)*.13+sin(v*23.-uT*9.+u*4.+x.y*9.)*.08;w=smoothstep(-.02,.14,v)*(1.-v*v)*(.95+n);if(a>w)discard;float t=clamp((w-a)*1.6+.12-v*.2,0.,1.);c=mix(uA,uB,smoothstep(0.,.5,t+v*.35));c=mix(c,uC*1.35,smoothstep(.55,1.05,t)*(1.-v*.8))+uB*.12; }
    c*=mix(.42,1.,smoothstep(.0,.42,v+x.z*.12))*mix(.78,1.12,x.x);vec3 lit=uK<.5?mix(uG,vec3(1.),.22):mix(uG,vec3(1.),.8);gl_FragColor=vec4(c*lit*1.1,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  mesh = new T.Mesh(geo(), mat); mesh.frustumCulled = false; mesh.visible = false; mesh.name = 'kanat'; paint('kugu'); seat();
}
function paint(k) { const [, , , , f, a, b, c] = KIND[k], u = mat.uniforms; u.uK.value = f; u.uA.value.set(a); u.uB.value.set(b); u.uC.value.set(c); mesh.k = k; }
// Görünüş değişince gövde yenilenir; kanat yeni gövdenin sırtına takılır
function seat() { const r = G.P.rig; if (!r?.torso || mesh.parent === r.torso) return; r.torso.add(mesh); const c = r.cape?.position; mesh.position.set(0, (c?.y ?? 0.45) - 0.1, (c?.z ?? -0.14) - 0.02); }
export function pick(k) { G.S.kn = G.S.kn === k || !got(k) ? null : k; sync(); }
export function sync() { const k = G.S?.kn; seat(); mesh.visible = !!k && !!KIND[k]; if (mesh.visible && mesh.k !== k) paint(k); }
export function update(dt) {
  if ((chk -= dt) <= 0) { chk = 2.5; const s = G.S; s.kna ||= []; for (const k in KIND) if (!s.kna.includes(k) && got(k)) { s.kna.push(k); if (!s.kn) s.kn = k; UI.banner(KIND[k][0], 'Yeni kanat açıldı. Karakter, Kanatlar sekmesinden takabilirsin.'); A.play('quest'); break; } sync(); }
  if (!mesh.visible) return; const P = G.P, sp = hypot(P.mx || 0, P.mz || 0), act = P.state !== 'idle' && P.state !== 'dead', want = act ? 1 : sp > 0.2 ? 0.55 : 0.12; op += (want - op) * (1 - Math.exp(-6 * dt)); ph += dt * (1.7 + op * 6.5); mat.uniforms.uF.value = ph; mat.uniforms.uO.value = op;
  if (random() < dt * (2 + op * 5)) { const a = P.yaw + Math.PI + (random() < 0.5 ? -1 : 1) * (0.5 + random() * 0.6), r = 0.5 + random() * 0.8; G.fx.spark(P.x + sin(a) * r, 0.9 + (P.lift || 0) + random() * 1.1, P.z + cos(a) * r, KIND[mesh.k][7], 1, 0.15, 0.1, 1.1, 0.7, mesh.k === 'kor' ? -0.7 : 0.25); }
}
