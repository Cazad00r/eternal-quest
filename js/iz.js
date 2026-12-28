// Ayak izi ve temas gölgesi: hepsi tek çizim çağrısı. İzler karda kalır ve yavaşça silinir; her canlının dibinde yumuşak, koyu bir leke durur ki yere oturduğu görülsün.
import * as T from '../vendor/three.module.min.js';
import { uni } from './models.js';
import { H, depth, onBridge } from './world.js';
import { kar } from './mevsim.js';
import * as GQ from './grafik.js';
// Lekenin rengi karda mavi-mor, toprakta sıcak kahvedir
const { hypot, sin, cos, atan2, min, max, abs } = Math, IZ = 112, GO = 40, N = IZ + GO, OM = 26; // iz ve leke sayısı, izin ömrü (saniye)
let ag, A, B, u, sira = 0, say = 0; const SON = new WeakMap();
export function kur(scene) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1], 3)); g.setIndex([0, 2, 1, 1, 2, 3]);
  A = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); B = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); for (const a of [A, B]) a.setUsage(T.DynamicDrawUsage); g.setAttribute('aA', A); g.setAttribute('aB', B);
  u = { uH: uni.hm, uHk: uni.hk, uG: uni.gun, uZ: { value: 0 } };
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: u,
    vertexShader: `attribute vec4 aA,aB;uniform sampler2D uH;uniform vec2 uHk;uniform float uZ;varying vec2 q;varying float a,iz,kr;
      void main(){ q=position.xz;iz=step(0.,aB.w);kr=clamp(-1.-aB.w,0.,1.);a=iz>.5?aB.z*clamp((${OM}.-(uZ-aB.w))/${(OM * 0.6).toFixed(1)},0.,1.):aB.z;float c=cos(aA.w),s=sin(aA.w);vec2 o=position.xz*aB.xy;o=vec2(o.x*c+o.y*s,o.y*c-o.x*s);
        vec2 w=aA.xz+o;float h=texture2D(uH,(w+uHk.x)/uHk.y).r-texture2D(uH,(aA.xz+uHk.x)/uHk.y).r;vec4 v=viewMatrix*vec4(w.x,aA.y+clamp(h,-.6,.6)+.035,w.y,1.);if(a<.01)v.z=9.;gl_Position=projectionMatrix*v;gl_Position.z-=.0022*gl_Position.w; }`,
    fragmentShader: `uniform vec3 uG;varying vec2 q;varying float a,iz,kr;
      void main(){ if(iz>.5){ // topuk ve taban, ışığa bakan kıyısı parlak
          vec2 p=q*vec2(1.,1.35);float d=min(length((p-vec2(0.,.36))*vec2(1.65,1.05)),length((p+vec2(0.,.58))*vec2(1.95,1.45))),i=smoothstep(.92,.62,d),k=smoothstep(1.3,.95,d)*(1.-i)*smoothstep(-.2,.7,q.x+q.y*.5);float al=i*.62*a,ak=k*.4*a;if(al+ak<.01)discard;gl_FragColor=vec4(vec3(.05,.1,.22)*uG*al+vec3(.62,.63,.62)*uG*ak,al+ak); }
        else { float r=dot(q,q);if(r>1.)discard;r=1.-r;float al=r*r*(.35+.65*r)*a;gl_FragColor=vec4(mix(vec3(.075,.045,.022),vec3(.085,.11,.27),kr)*uG*al,al); } }` });
  ag = new T.Mesh(g, m); ag.frustumCulled = false; ag.renderOrder = 2; scene.add(ag);
}
const koy = (i, x, y, z, r, w, d, a, t) => { const p = A.array, q = B.array; i *= 4; p[i] = x; p[i + 1] = y; p[i + 2] = z; p[i + 3] = r; q[i] = w; q[i + 1] = d; q[i + 2] = a; q[i + 3] = t; };
// Yürüyen her canlı adım boyu kadar ilerleyince bir iz bırakır; sağ ve sol sırayla
function adimla(o, x, z, boy, en) {
  let s = SON.get(o); if (!s) return void SON.set(o, { x, z, s: 1 }); const dx = x - s.x, dz = z - s.z, d = hypot(dx, dz); if (d < boy) return; s.x = x; s.z = z; s.s = -s.s; if (d > boy * 5) return;
  const k = min(1, kar(x, z) * 1.3); if (k < 0.3 || depth(x, z) > -0.05 || onBridge(x, z)) return; const a = atan2(dx, dz), X = x + cos(a) * en * s.s, Z = z - sin(a) * en * s.s;
  koy(sira, X, H(X, Z), Z, a, 0.13 + en * 0.22, 0.24 + en * 0.25, k, u.uZ.value); sira = (sira + 1) % IZ; kirli = true;
}
let kirli = true;
/** Her karede: G oyun durumu, cam bakılan yer */
export function adim(dt, G, cam) {
  if (!ag) return; const P = G.P, z = (u.uZ.value += dt), ac = GQ.at('golge') > 0, yok = G.mode !== 'play'; if (z > 9000) { u.uZ.value = 0; for (let i = 0; i < IZ; i++) B.array[i * 4 + 2] = 0; }
  // Gölge haritası kapalıysa leke büyür ve güneşin ters yönüne uzar: en zayıf telefonda da kimse havada durmaz
  let n = 0; const leke = (x, y, zz, r, k) => { if (n >= GO || abs(x - cam.x) > 19 || abs(zz - cam.z) > 17) return; const s = ac ? 0 : r * 0.55; koy(IZ + n++, x + s * 0.88, y, zz + s * 0.47, ac ? 0 : 1.08, r * (ac ? 1.25 : 1.1), r * (ac ? 1.15 : 1.9), (ac ? 0.34 : 0.44) * k, -1 - min(1, kar(x, zz) * 1.4)); };
  if (!yok) {
    const havada = max(0, 1 - (P.lift || 0) * 0.5); if (P.state !== 'dead') { leke(P.x, P.y, P.z, P.at?.s === 'on' ? 1.15 : 0.56, havada); if (!(P.lift > 0.2) || P.at?.s === 'on') adimla(P, P.x, P.z, P.at?.s === 'on' ? 0.95 : 0.62, P.at?.s === 'on' ? 0.2 : 0.13); }
    for (const e of G.enemies) { if (e.st === 'dead' && e.t > 1) continue; const r = e.c?.r || 0.5; leke(e.x, H(e.x, e.z), e.z, min(2.6, r * 1.35), e.rig?.fly ? 0.45 : 1); if (!e.rig?.fly && r > 0.2 && e.st !== 'dead') adimla(e, e.x, e.z, 0.5 + r * 0.5, r * 0.32); }
    for (const q of G.npcs) leke(q.x, q.r?.root.position.y ?? H(q.x, q.z), q.z, 0.5, 1);
  }
  const son = say; say = n; for (let i = n; i < son; i++) B.array[(IZ + i) * 4 + 2] = 0; for (const a of [A, B]) { a.clearUpdateRanges(); if (kirli) a.addUpdateRange(0, N * 4); else a.addUpdateRange(IZ * 4, max(1, max(son, n)) * 4); a.needsUpdate = true; } kirli = false; ag.visible = !yok; ag.geometry.instanceCount = IZ + n;
}
export const temizle = () => { if (!B) return; for (let i = 0; i < IZ; i++) B.array[i * 4 + 2] = 0; kirli = true; };

