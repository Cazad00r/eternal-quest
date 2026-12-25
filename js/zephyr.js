// Atlar: Zephyr, köy ve yarış atları. Beden ve yürüyüş 0 A.D. oyununun açık at modelinden (Wildfire Games, CC BY-SA 3.0) işlendi;
// don renkleri, yele, kuyruk, eyer takımı ve yüzeyler bu oyun için yapıldı. Bütün atlar aynı köşe dizilerini paylaşır.
import * as T from '../vendor/three.module.min.js';
import { atCoz } from './paket.js';
import { ISIK, temel, bag, kitMat, ekDoku } from './kumas.js';
import { uni } from './models.js';

const { sin, cos, min, max, abs, exp, random, hypot, floor, PI } = Math, yum = (t) => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); };
// Donlar: [dosya, yele ve kuyruk rengi, topuk tüyü rengi]
export const DON = [['doru', [0.030, 0.022, 0.020], [0.045, 0.034, 0.030]], ['al', [0.62, 0.40, 0.20], [0.80, 0.74, 0.66]], ['yagiz', [0.022, 0.022, 0.028], [0.030, 0.028, 0.032]], ['kir', [0.74, 0.76, 0.80], [0.26, 0.27, 0.30]], ['kula', [0.040, 0.030, 0.026], [0.050, 0.038, 0.032]], ['alaca', [0.80, 0.76, 0.70], [0.82, 0.79, 0.74]]];
let D = null, bekle = null, uN, uT, uK; const tex = {}, NOR = { mat: { emissive: new T.Color(0), emissiveIntensity: 0 } };
const doku = async (ad, renk, tekrar) => tex[ad] ??= await new Promise((ok, no) => { const m = new Image(); m.onload = () => { const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); const t = new T.CanvasTexture(c); if (renk) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (tekrar) t.wrapS = t.wrapT = T.RepeatWrapping; ok(t); }; m.onerror = () => no(new Error(ad)); m.src = `doku/at-${ad}.webp`; });
export function atYukle() {
  return (bekle ??= (async () => {
    const [d, n, t, k] = await Promise.all([fetch('insan/zephyr.k').then((r) => { if (!r.ok) throw new Error('at ' + r.status); return r.arrayBuffer(); }).then((b) => atCoz(new Uint8Array(b))), doku('nor'), doku('tuy', false, true), doku('kil'), ekDoku()]); uN = { value: n }; uT = { value: t }; uK = { value: k };
    for (const g of ['G', 'S', 'K']) { const q = d[g], b = (q.geo = new T.BufferGeometry()), A = (ad, a, s, z) => b.setAttribute(ad, new T.BufferAttribute(a, s, z)); A('position', q.p, 3); A('normal', q.n, 4, true); A('skinIndex', q.b, 4); A('skinWeight', q.w, 4, true); if (g === 'K') { A('kuv', q.u, 2); A('bc', q.c, 4, true); A('bd', q.d, 4); } else { A('auv', q.u, 2); A('ae', q.e, 4); } b.setIndex(new T.BufferAttribute(q.i, 1)); b.boundingSphere = new T.Sphere(new T.Vector3(0, 1.1, 0.2), 2.2); b.userData.tut = true; }
    D = d; return d;
  })().catch((e) => { bekle = null; throw e; }));
}
// Gövde: don resmi, kas kabartması, akan kısa tüy ve parlak kıl örtüsü. Gözler ayrı parlar
function tuyMat(o) {
  const m = temel(NOR); m.side = T.FrontSide; m.onBeforeCompile = (s) => {
    bag(s); Object.assign(s.uniforms, { uDon: o.uDon, uN, uTy: uT });
    s.vertexShader = 'attribute vec2 auv;attribute vec4 ae;varying vec2 vU;varying vec4 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=auv/8192.;vP=vec4(position,min(ae.x*.005,1.));');
    s.fragmentShader = 'uniform sampler2D uDon,uN,uTy;varying vec2 vU;varying vec4 vP;\n' + s.fragmentShader.replace('void main() {', ISIK + '\nvoid main() {')
      .replace('#include <color_fragment>', `float goz=step(vU.x,-.5);vec3 al=texture2D(uDon,vU).rgb,nr=texture2D(uN,vU).rgb;float ao=vP.w,b=smoothstep(1.02,.82,vP.y),bs=smoothstep(1.2,1.45,vP.z);
        vec2 k0=vec2(-vP.z,vP.y)*4.2+vec2(0.,vP.x*.9),k1=vec2(vP.y,vP.z+vP.x)*4.6,k2=k0*1.7;vec2 kk=b>.5?k1:(bs>.5?k2:k0);float ty=texture2D(uTy,kk).r-.5,t2=texture2D(uTy,kk*.37+.3).r-.5;
        float ty0=(ty*.8+t2*.45)*(1.-smoothstep(6.,14.,length(vViewPosition)));al*=1.+ty0*.62;diffuseColor.rgb=vec3(1.);float ro=clamp(nr.b+.02+ty0*.35,.3,.95);`)
      .replace('#include <normal_fragment_maps>', `if(goz<.5){ normal=kabart(normal,(nr.rg*2.-1.)*vec2(1.,-1.)*.8,dFdx(vU),dFdy(vU));normal=normalize(normal-ty0*.16*vec3(dFdx(vP.y)+1e-6,dFdy(vP.y),0.)/length(vec2(dFdx(vP.y),dFdy(vP.y))+1e-6)); }`)
      .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition),Ld=reflectedLight.directDiffuse,Li=reflectedLight.indirectDiffuse;float nv=max(dot(normal,V),0.);
        if(goz>.5){ vec2 e=(vU-vec2(-1.5,.5))*4.;float r=length(e*vec2(.62,1.15));al=mix(vec3(.030,.013,.006),vec3(.004),smoothstep(.36,.28,r));al=mix(al,vec3(.012,.008,.007),smoothstep(.55,.72,length(e)));outgoingLight=al*(Ld+Li)+parla(vec3(.05),.10,normal,V,Ld,1.)*1.5; }
        else { float a2=ao*ao*(1.5-.5*ao);outgoingLight=al*(Ld*mix(1.,ao,.35)+Li*a2)+dolgu(al,normal,V)*ao;
          // kıl örtüsü: parlaklık yüzey boyunca yayılır ve don renginden pay alır
          outgoingLight+=parla(mix(vec3(.045),al*.55+.02,.55),ro,normal,V,Ld,ao)*.62*(1.+ty0*1.4)+al*(Ld+Li)*pow(1.-nv,3.)*.45*ao; } }
        outgoingLight+=totalEmissiveRadiance;
        #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'at22'; return m;
}
// Yele, kuyruk, perçem, topuk tüyü: saydam kenarlı tutamlar. Uçları koşunun rüzgârıyla savrulur
function kilMat(o) {
  const m = temel(NOR); m.alphaTest = 0.36; m.onBeforeCompile = (s) => {
    bag(s); Object.assign(s.uniforms, { uKl: uK, uSal: o.uSal, uYel: o.uYel, uAy: o.uAy });
    s.vertexShader = 'attribute vec2 auv;attribute vec4 ae;varying vec2 vU;varying vec3 vE;uniform vec3 uSal;uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{float sw=ae.y/160.,k=ae.z*.01;vU=auv/8192.;vE=vec3(ae.x*.005,k,1.-vU.y);vec3 sl=uSal*sw*(k>.5&&k<1.5?.95:1.);float f=length(uSal);sl.x+=sin(uT*(2.2+f*14.)+position.z*9.+position.y*7.)*sw*(.018+f*.16);sl.y+=cos(uT*(1.7+f*11.)+position.z*13.)*sw*f*.12;transformed+=sl;}');
    s.fragmentShader = 'uniform sampler2D uKl;uniform vec3 uYel,uAy;varying vec2 vU;varying vec3 vE;\n' + s.fragmentShader.replace('void main() {', ISIK + '\nvoid main() {')
      .replace('#include <map_fragment>', 'vec4 kl=texture2D(uKl,vU);diffuseColor.a=kl.g*(1.+max(0.,length(fwidth(vU))*70.));')
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nvec3 c0=vE.y>1.5?uAy:uYel;float ao=clamp(vE.x,0.,1.)*(.45+.55*kl.b);vec3 al=c0*(.22+1.35*kl.r)*(1.+.28*smoothstep(.3,1.,vE.z));diffuseColor.rgb=vec3(1.);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize(faceDirection*normal+vec3((kl.r-.6)*.5,0.,0.));')
      .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition),Ld=reflectedLight.directDiffuse,Li=reflectedLight.indirectDiffuse;outgoingLight=al*(Ld*mix(1.,ao,.6)+Li*ao)+dolgu(al,normal,V)*ao;
        vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 a=dFdx(vU),b=dFdy(vU);vec3 tg=normalize(q0*b.x-q1*a.x+1e-7);
        #if NUM_DIR_LIGHTS > 0
        vec3 H=normalize(directionalLights[0].direction+V);float th=dot(tg,H),sn=sqrt(max(0.,1.-th*th)),g=clamp(dot(Ld,vec3(1.))/(dot(directionalLights[0].color,vec3(1.))*.3183+.004),0.,1.);
        outgoingLight+=directionalLights[0].color*.3183*g*(pow(sn,70.)*vec3(.10)+pow(sn,18.)*(al*.55+.012))*(.3+kl.r)*ao;
        #endif
        outgoingLight+=totalEmissiveRadiance; }
        #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'kil22'; return m;
}
class Kemik extends T.Skeleton { constructor(y, n) { super([], []); this.y = y; this.boneMatrices = new Float32Array(n * 16); this.bones = { length: n }; } calculateInverses() {} pose() {} update() { if (this.boneTexture && this.y.yeni) { this.boneTexture.needsUpdate = true; this.y.yeni = false; } } }

const tm = new T.Vector3(), tq = new T.Quaternion(), tq2 = new T.Quaternion(), tp = new T.Vector3(), BIR = new T.Vector3(1, 1, 1), M4 = new T.Matrix4();
// Yürüyüşler: [bu hızın altında kalırsa bir alta iner, bu hızın üstünde bir üste çıkar]
const VITES = ['dur', 'yur', 'tir', 'don', 'dort'], ALT = [0, 0.12, 1.9, 4.2, 8.2], UST = [0.25, 2.3, 5, 9, 99], ADIM = [0, 1.75, 2.75, 4.3, 5.4];
export class At {
  // takim: 0 çıplak, 1 eyerli
  constructor(don = 0, takim = 1, olcek = 1.04) {
    if (!D) throw new Error('at modeli hazır değil'); const n = D.kemik.length; this.n = n; this.root = new T.Group(); this.root.scale.setScalar(olcek); this.olcek = olcek; this.isk = new Kemik(this, n); this.o = { uDon: { value: null }, uSal: { value: new T.Vector3() }, uYel: { value: new T.Color() }, uAy: { value: new T.Color() } };
    this.S = new Float32Array(n * 7); this.E = new Float32Array(n * 7); this.X = new Float32Array(n * 7); this.gT = 1; this.gS = 0.2; this.vit = 0; this.faz = random(); this.kt = 0; this.kl = 'dur'; this.v = 0; this.boyA = 0; this.boyY = 0; this.sal = new T.Vector3(); this.salV = new T.Vector3(); this.otur = { y: 0, z: 0, rx: 0, rz: 0 }; this.y0 = null; this.yeni = true; this.ayak = 0;
    this.M = {}; for (const [g, mat] of [['G', tuyMat(this.o)], ['S', kilMat(this.o)], ['K', (D.kmat ??= kitMat(NOR))]]) { const m = (this.M[g] = new T.SkinnedMesh(D[g].geo, mat)); m.bindMode = 'detached'; m.skeleton = this.isk; m.castShadow = true; m.receiveShadow = g !== 'S'; m.boundingSphere = D[g].geo.boundingSphere; m.frustumCulled = true; const [a, b] = D[g].l, ara = (u) => D[g].geo.setDrawRange(u ? a : 0, u ? b : a); m.onBeforeShadow = () => ara(1); m.onAfterShadow = () => ara(0); m.onBeforeRender = () => ara(this.uzak); this.root.add(m); }
    this.quad = true; this.head = true; this.body = new T.Object3D(); this.mat = NOR.mat; this.hip = 0; // portre çizimi öteki modellerle aynı adları bekler
    this.takim(takim); this.don(don); this.poz('dur', 0); this.S.set(this.X); this.isle();
  }
  takim(v) { this.M.K.visible = !!v; }
  don(i) { const q = DON[i] || DON[0]; this.i = i; this.o.uYel.value.setRGB(...q[1]); this.o.uAy.value.setRGB(...q[2]); if (tex[q[0]]) { this.o.uDon.value = tex[q[0]]; return Promise.resolve(); } this.o.uDon.value ??= tex.doru || tex.nor; return doku(q[0], true).then((t) => { if (this.i === i) this.o.uDon.value = t; }); }
  // Kaydın istenen anını X dizisine yazar
  poz(ad, f) { const c = D.klip[ad], a = c.a, W = this.n * 7, N = c.n - 1, u = max(0, min(N - 1e-4, f * N)), i = u | 0, k = u - i, A = i * W, B = A + W, X = this.X; for (let j = 0; j < W; j++) X[j] = a[A + j] + (a[B + j] - a[A + j]) * k; }
  gecis(sn) { this.E.set(this.S); this.gT = 0; this.gS = sn; }
  oyna(ad, sn = 0.25) { this.tek = ad; this.kt = 0; this.gecis(sn); } // bir kez oynanır (şahlanma)
  // Her kare: v gerçek hız; o: { otla, silkin, bak }. Adım sesi gerektiğinde 1 döner
  kare(dt, v, o = {}) {
    if (!Number.isFinite(v)) v = 0; this.v += (v - this.v) * min(1, dt * 9); const s = this.v; let g = this.vit; while (g < 4 && s > UST[g]) g++; while (g > 0 && s < ALT[g]) g--; if (g !== this.vit) { this.gecis(g && this.vit ? 0.28 : 0.32); if (!g) { this.kl = 'dur'; this.kt = 0; } this.vit = g; if (g) this.tek = null; }
    let ses = 0; if (this.tek) { const c = D.klip[this.tek]; this.kt += dt; this.poz(this.tek, this.kt / c.sn); if (this.kt > c.sn - 0.2) { this.tek = null; this.kl = 'dur'; this.kt = 0; this.gecis(0.3); } }
    else if (g) { const f = this.faz, h = min(2.4, s / ADIM[g]); this.faz += dt * h; const n = g > 2 ? 3 : g === 2 ? 2 : 4; if (floor(f * n) !== floor(this.faz * n)) ses = 1; this.faz -= floor(this.faz); this.poz(VITES[g], this.faz); }
    else { const c = D.klip[this.kl]; this.kt += dt; if (this.kt >= c.sn) { this.kt -= c.sn; const e = this.kl; this.kl = random() < 0.62 || o.otla ? 'dur' : 'dur' + (2 + (random() * 4 | 0)); if (this.kl !== e) this.gecis(0.35); } this.poz(this.kl, this.kt / c.sn); }
    if (this.gT < this.gS) { this.gT += dt; const w = 1 - yum(this.gT / this.gS), X = this.X, E = this.E; for (let b = 0, j = 0; b < this.n; b++, j += 7) { const d = X[j] * E[j] + X[j + 1] * E[j + 1] + X[j + 2] * E[j + 2] + X[j + 3] * E[j + 3] < 0 ? -1 : 1; for (let k = 0; k < 4; k++) X[j + k] += (E[j + k] * d - X[j + k]) * w; for (let k = 4; k < 7; k++) X[j + k] += (E[j + k] - X[j + k]) * w; } }
    this.S.set(this.X); const kk = 1 - exp(-dt * 2.6); this.boyA += ((o.otla ? 1 : 0) - this.boyA) * kk; this.boyY += (max(-0.7, min(0.7, o.bak || 0)) - this.boyY) * (1 - exp(-dt * 4)); this.boyun(this.boyA * 0.5 + (o.egil || 0), this.boyY * 0.27);
    if (o.silkin) this.boyun(0.12 + sin(uni.t.value * 9) * 0.1, sin(uni.t.value * 5) * 0.1);
    // Yele ve kuyruk: rüzgâr, sıçrama ve dönüş bir yay üzerinden gecikerek gelir
    const by = this.S[this.iB * 7 + 5] ?? 0, vy = this.y0 == null || dt <= 0 ? 0 : (by - this.y0) / dt, r = this.root.rotation.y, w = this.r0 == null || dt <= 0 ? 0 : Math.atan2(sin(r - this.r0), cos(r - this.r0)) / dt; this.y0 = by; this.r0 = r; const e = this.sal, y = this.salV, t = uni.t.value, d2 = min(dt, 0.033);
    tm.set(-max(-3, min(3, w)) * 0.09 + sin(t * 0.9) * 0.02, min(0.17, s * 0.017) - max(-1.4, min(1.4, vy)) * 0.11, -min(0.36, s * 0.036)).sub(e); y.addScaledVector(tm, 70 * d2).multiplyScalar(exp(-7 * d2)); e.addScaledVector(y, d2); this.o.uSal.value.copy(e); this.isle(); return ses;
  }
  // Boyun: her eklem bir öncekinin üstüne biner; a aşağı, y yana
  boyun(a, y) {
    if (abs(a) + abs(y) < 0.003) return; const S = this.S, Z = D.boyun; for (let k = 0; k < Z.length; k++) { const p = Z[k][0] * 7, px = S[p + 4], py = S[p + 5], pz = S[p + 6]; tq.setFromAxisAngle(tm.set(1, 0, 0), a * [1.25, 1, 0.7, 0.35][k]); tq2.setFromAxisAngle(tm.set(0, 1, 0), y); tq.premultiply(tq2); for (let c = k; c < Z.length; c++) for (const b of Z[c]) { const j = b * 7; tp.set(S[j + 4] - px, S[j + 5] - py, S[j + 6] - pz).applyQuaternion(tq); S[j + 4] = tp.x + px; S[j + 5] = tp.y + py; S[j + 6] = tp.z + pz; tq2.set(S[j], S[j + 1], S[j + 2], S[j + 3]).premultiply(tq); S[j] = tq2.x; S[j + 1] = tq2.y; S[j + 2] = tq2.z; S[j + 3] = tq2.w; } }
  }
  isle() {
    const S = this.S, B = this.isk.boneMatrices, P = D.bas; for (let b = 0, j = 0; b < this.n; b++, j += 7) { const x = S[j], y = S[j + 1], z = S[j + 2], w = S[j + 3], l = 2 / (x * x + y * y + z * z + w * w), a = b * 16, q = P[b], x2 = x * l, y2 = y * l, z2 = z * l, xx = x * x2, yy = y * y2, zz = z * z2, xy = x * y2, xz = x * z2, yz = y * z2, wx = w * x2, wy = w * y2, wz = w * z2; B[a] = 1 - yy - zz; B[a + 1] = xy + wz; B[a + 2] = xz - wy; B[a + 4] = xy - wz; B[a + 5] = 1 - xx - zz; B[a + 6] = yz + wx; B[a + 8] = xz + wy; B[a + 9] = yz - wx; B[a + 10] = 1 - xx - yy; for (let c = 0; c < 3; c++) B[a + 12 + c] = S[j + 4 + c] - B[a + c] * q[0] - B[a + 4 + c] * q[1] - B[a + 8 + c] * q[2]; B[a + 15] = 1; }
    this.yeni = true; const a = this.iB * 16; this.otur.y = B[a + 1] * 0 + B[a + 5] * OT[1] + B[a + 9] * OT[2] + B[a + 13]; this.otur.z = B[a + 6] * OT[1] + B[a + 10] * OT[2] + B[a + 14]; this.otur.rx = Math.asin(max(-1, min(1, B[a + 6])));
  }
  get iB() { return D.sirt; }
  birak() { this.root.removeFromParent(); this.isk.boneTexture?.dispose(); for (const g of ['G', 'S']) this.M[g].material.dispose(); }
}
export const OT = [0, 1.475, 0.04]; // eyerin oturağı, at ölçüsünde
export const atVeri = () => D;
