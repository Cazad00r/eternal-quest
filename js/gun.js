// Gün döngüsü ve hava: güneş, ay, alacakaranlık, yağmur. Işığın rengini ve gücünü değiştirir; ışık sayısı sabit kalır, gölgelendirici yeniden derlenmez.
import * as T from '../vendor/three.module.min.js';
import { uni } from './models.js';
import { SUN } from './look.js';
import * as AT from './atmosfer.js';
const KEYS = AT.KEYS;

export const DAY = 1080; // bir gün, saniye
// Saatin ışık ve renk anahtarları atmosfer.js içindedir
// rain yağmur, kar kar yağışı, fir fırtına (0..1), sim şimşek parıltısı
export const now = { t: 0.16, n: 0, rain: 0, kar: 0, fir: 0, sim: 0, wet: 0, h: 1, f: [1, 1, 1], want: 0, fw: 0, next: 45 };
const { min, max, random } = Math, mix = (a, b, k) => a + (b - a) * k, cA = new T.Color(), cB = new T.Color(), WHITE = new T.Color('#ffffff'), YER = new T.Color('#8a7a52'), KARY = new T.Color('#b9c6dc'), ORMAN = { orman: 0.5, kurt: 0.6, mantar: 1, orumcek: 1, bog: 1.6, tapinak: 0.8, sazlik: 1, fener: 0.8, mezar: 1 };
let rain, drops, flakes, uR, glowN = -1;

// Lambaların, kristallerin ve ateşlerin yere düşen ışığı bir kez dokuya işlenir; gece zemin ve yapılar bununla aydınlanır
function lightmap(W) {
  const n = 480, O = W.maps.O, B = new Float32Array(n * n * 3), c = new T.Color();
  for (const g of W.glows) {
    const s = g.scale.x, r = min(9, 2.4 + s * 1.25), px = g.position.x - O - 0.5, pz = g.position.z - O - 0.5; c.copy(g.material.color); const mor = c.b > c.g * 1.6 && c.b > c.r, sicak = c.r > c.b * 2, k = min(1, 0.45 + s * 0.16) * (mor ? 0.12 : 1); if (sicak) c.setRGB(1, max(c.g, 0.42), min(c.b, 0.1)); // alev ışığı mavi karda pembeye, mor ışık bütün meydana dönmesin
    
    for (let j = max(0, Math.floor(pz - r)); j <= min(n - 1, pz + r); j++) for (let i = max(0, Math.floor(px - r)); i <= min(n - 1, px + r); i++) { const d = Math.hypot(i - px, j - pz) / r; if (d >= 1) continue; const v = (1 - d) ** 2 * k, q = (j * n + i) * 3; B[q] += c.r * v; B[q + 1] += c.g * v; B[q + 2] += c.b * v; }
  }
  const D = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { for (let j = 0; j < 3; j++) D[i * 4 + j] = 255 * Math.sqrt(min(1, B[i * 3 + j])); D[i * 4 + 3] = 255; }
  const t = new T.DataTexture(D, n, n, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; uni.lmap.value = t;
}

export function init(scene, W) {
  lightmap(W); uR = { uT: uni.t, uP: { value: new T.Vector3() }, uK: { value: 0 }, uH: { value: W.maps.hTex }, uW: { value: 0 }, uF: { value: new T.Vector2() } };
  const N = 520, tohum = (n) => Float32Array.from({ length: n * 4 }, random), hA = tohum(N);
  const G = (p, ix, h = hA) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.setAttribute('aR', new T.InstancedBufferAttribute(h, 4)); return g; }, Q = [-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], I = [0, 1, 2, 1, 3, 2];
  const M = (vs, fs) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: uR, vertexShader: 'attribute vec4 aR;uniform float uT,uK,uW;uniform vec2 uF;uniform vec3 uP;uniform sampler2D uH;varying vec2 q;varying float a;\n' + vs, fragmentShader: 'uniform float uK;varying vec2 q;varying float a;\n' + fs });
  // Damlalar: hız yönünde ince çizgiler
  rain = new T.Mesh(G(Q, I, tohum(840)), M(`void main(){ vec2 L=vec2(30.,24.); float sp=.95+aR.w*.35; vec3 c; c.xz=uP.xz+(fract(aR.xz-uP.xz/L+vec2(uT*.02,0.))-.5)*L; float y=fract(aR.y-uT*sp); c.y=uP.y-1.+y*13.; c.x-=y*(1.4+uW*4.2);
    vec3 d=normalize(vec3(-.107-uW*.32,1.,0.)),s=normalize(cross(d,cameraPosition-c)); vec3 w=c+d*position.y*(.55+aR.w*.4)+s*position.x*.014; q=position.xy; a=step(aR.w,uK*1.05)*smoothstep(0.,.06,y); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
  'void main(){ gl_FragColor=vec4(.72,.82,.95,a*.5*(1.-abs(q.x))*smoothstep(0.,.3,q.y)*smoothstep(1.,.7,q.y)); if(gl_FragColor.a<.01)discard; }'));
  // Yere düşen damlanın halkası
  drops = new T.Mesh(G([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1], I), M(`void main(){ float n=1.6+aR.w,ph=uT*n+aR.y*7.,c0=floor(ph),k=fract(ph); vec2 L=vec2(26.,20.),r=fract(aR.xz+c0*vec2(.754877,.56984)); vec2 b=uP.xz+(fract(r-uP.xz/L)-.5)*L;
    float hh=max(-.5,texture2D(uH,(b-(${W.maps.O.toFixed(1)})+.5)/${W.maps.N.toFixed(1)}).r); q=position.xz; a=step(aR.w,uK*1.05)*(1.-k); vec4 v=viewMatrix*vec4(b.x+position.x*(.05+k*.2),hh+.05,b.y+position.z*(.05+k*.2),1.); gl_Position=projectionMatrix*v; gl_Position.z-=.002*gl_Position.w; }`,
  'void main(){ float r=length(q); float al=a*smoothstep(1.,.86,r)*smoothstep(.55,.86,r)*.5; if(al<.01)discard; gl_FragColor=vec4(.8,.88,.95,al); }'));
  // Kar taneleri: savrularak iner, tipide yana uçar
  flakes = new T.Mesh(G([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], I, tohum(960)), M(`void main(){ vec2 L=vec2(28.,22.); float y=fract(aR.y-uF.x*(.8+aR.w*.5)); vec3 c; c.xz=uP.xz+(fract(aR.xz-uP.xz/L+vec2(uF.y*(.75+aR.w*.5),uF.y*.18)+vec2(sin(uT*1.1+aR.w*40.),cos(uT*.9+aR.y*40.))*.012)-.5)*L; c.y=uP.y-1.+y*12.;
    q=position.xy; a=step(fract(aR.w*7.31),uK*1.05)*smoothstep(0.,.05,y)*smoothstep(1.,.9,y); vec4 v=viewMatrix*vec4(c,1.); vec2 yn=normalize((viewMatrix*vec4(1.,-.32,.18,0.)).xy+vec2(.0001)); float bo=.022+aR.w*.03; v.xy+=(yn*q.x*(1.+uW*2.6)+vec2(-yn.y,yn.x)*q.y*(1.-uW*.25))*bo; a*=smoothstep(1.2,3.,-v.z); gl_Position=projectionMatrix*v; }`,
  'void main(){ float al=a*(1.-smoothstep(.25,1.,length(q)))*.92; if(al<.01)discard; gl_FragColor=vec4(.95,.97,1.,al); }'));
  for (const m of [rain, drops, flakes]) { m.frustumCulled = false; m.visible = false; m.renderOrder = 6; scene.add(m); } drops.geometry.instanceCount = 170;
}
const KARG = new T.Color('#f4f2ff'); // karlı günde güneş solgundur
const at = (t) => { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= t) i++; const a = KEYS[i], b = KEYS[i + 1]; let k = (t - a.t) / (b.t - a.t); k = k * k * (3 - 2 * k); return [a, b, k]; };
// o: { on: döngü açık, wet: yağmur açık, fixed: bölge kendi ışığında (yarık, başlık ekranı), zone }
export function update(dt, o, L) {
  const S = now; if (o.on) S.t = (S.t + dt / DAY) % 1; const t = o.fixed ? (o.fixed === true ? 0.3 : o.fixed) : !o.on ? 0.3 : S.t, [a, b, k] = at(t), dry = o.fixed || o.zone === 'kul' || !o.wet, buz = o.zone === 'buz', kar = buz || o.kis;
  if ((S.next -= dt) <= 0) { S.fw = !S.want && random() < o.fp ? 1 : 0; S.want = S.want ? 0 : S.fw ? 0.85 + random() * 0.15 : 0.45 + random() * 0.55; S.next = S.want ? 80 + random() * 80 : 200 + random() * 260; }
  S.kar += ((dry || !kar ? 0 : max(S.want, buz ? 0.3 : 0)) - S.kar) * min(1, dt * 0.3); if (S.kar < 0.004) S.kar = 0; S.fir += ((dry ? 0 : S.fw) - S.fir) * min(1, dt * 0.22); if (S.fir < 0.004) S.fir = 0;
  S.rain += ((dry || kar ? 0 : S.want) - S.rain) * min(1, dt * 0.35); if (S.rain < 0.004) S.rain = 0; S.wet += ((S.rain > 0.15 ? 1 : 0) - S.wet) * min(1, dt * (S.rain > 0.15 ? 0.12 : 0.03)); const r = max(S.rain, S.kar * 0.5) + S.fir * 0.25, n = (S.n = mix(a.n, b.n, k));
  S.h = mix(a.h, b.h, k); uni.sn.value.set(SUN[0], SUN[1] * S.h, SUN[2]);
  L.sun.color.copy(cA.copy(a.a).lerp(b.a, k)); if (uni.mv.value.x > 0.01) L.sun.color.lerp(KARG, uni.mv.value.x * 0.75 * (1 - n)); L.sun.intensity = mix(a.ai, b.ai, k) * (1 - 0.45 * r);
  L.hemi.color.copy(cA.copy(L.sky).lerp(WHITE, 0.72)).multiply(cB.copy(a.b).lerp(b.b, k)).multiplyScalar(1.12); if (L.hemi.groundColor) L.hemi.groundColor.copy(YER).lerp(KARY, uni.mv.value.x * 0.8).multiply(cA.copy(a.a).lerp(b.a, k)).multiplyScalar(1 - 0.55 * n); L.hemi.intensity = mix(a.bi, b.bi, k) * (1 - 0.1 * r);
  // Yerden seken ışık zeminin ve güneşin rengindedir (groundColor). Kendi ışığında duran bölgede ufuk bölgenin rengidir
  if (o.fixed) L.fog.copy(L.sky).multiplyScalar(o.fixed === true ? 0.92 : 0.36); else AT.ufuk(a, b, k, L.sky, 1 - 0.3 * r, L.fog); AT.guncelle(a, b, k, L.sky, S, L.sun, { kar: uni.mv.value.x, orman: ORMAN[o.zone] || 0 }); if (o.fixed) { const A = AT.A; A.pus.set(L.fog.r, L.fog.g, L.fog.b); A.sis.x *= 0.45; A.sis.z *= 0.5; A.sis.w *= 0.5; } uni.nt.value = n; uni.wet.value = S.wet; uni.gun.value.setRGB(mix(1, 0.2, n), mix(1, 0.27, n), mix(1, 0.42, n));
  if (S.sim > 0) { L.sun.intensity += S.sim * (1.1 + n * 0.9); L.hemi.intensity += S.sim * (0.9 + n * 0.9); }
  if (Math.abs(n - glowN) > 0.02) { glowN = n; for (const g of L.glows) g.material.opacity = 0.62 + 0.38 * n; }
  const v = S.rain > 0.01 && !L.low; rain.visible = drops.visible = v; if (v) { uR.uP.value.copy(L.cam); uR.uK.value = S.rain; rain.geometry.instanceCount = Math.floor(120 + 400 * S.rain + 320 * S.fir); }
  const w = S.kar > 0.01 && !L.low; flakes.visible = w; uR.uW.value = S.fir; if (w) { uR.uP.value.copy(L.cam); if (!v) uR.uK.value = S.kar; uR.uF.value.x += dt * (0.11 + S.fir * 0.2); uR.uF.value.y += dt * (0.012 + S.fir * 0.34); flakes.geometry.instanceCount = Math.floor(120 + 400 * S.kar + 420 * S.fir); }
  return S;
}
export const sunPos = () => [SUN[0], SUN[1] * now.h, SUN[2]];
export const phase = () => (now.t < 0.07 ? 'Şafak' : now.t < 0.55 ? 'Gündüz' : now.t < 0.66 ? 'İkindi' : now.t < 0.74 ? 'Akşam' : 'Gece');
