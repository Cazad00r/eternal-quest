// Kalabalık çizimi: aynı türden yaratıklar tek seferde çizilir. Her yaratığın kemik duruşu küçük bir tabloya (doku) yazılır,
// ekran kartı ağı bir kez alıp tablonun her satırı için yeniden yerleştirir. Yüz yaratık, türü kadar çizim çağrısıyla görünür.
import * as T from '../vendor/three.module.min.js';
import { M as MODEL } from './model.js';
import * as UF from './ufalt.js';
// Gölge malzemesi: kemikli ve toplu ağlar ortak malzemeyi paylaşınca three her karede programını yeniden seçiyordu. İkisi kendi malzemesini alır (yaprak gibi delikli dokular dışında)
const golgeM = () => new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); T.SkinnedMesh.prototype.customDepthMaterial = golgeM(); export const topluGolge = golgeM();
// Kemikli ağlar: dört kemiğin payı bir kez toplanır, payı olmayan kemik hiç okunmaz (zırhın çoğu köşesi tek kemiğe bağlıdır). Konum ve yön aynı matrisi kullanır
{ const C = T.ShaderChunk, yaz = (k, a) => { C[k] = '#ifdef USE_SKINNING\n' + a + '\n#endif'; };
  yaz('skinbase_vertex', 'mat4 kemM = getBoneMatrix(skinIndex.x) * skinWeight.x; if (skinWeight.y > 0.) kemM += getBoneMatrix(skinIndex.y) * skinWeight.y; if (skinWeight.z > 0.) kemM += getBoneMatrix(skinIndex.z) * skinWeight.z; if (skinWeight.w > 0.) kemM += getBoneMatrix(skinIndex.w) * skinWeight.w; kemM = bindMatrixInverse * kemM * bindMatrix;');
  yaz('skinnormal_vertex', 'objectNormal = mat3(kemM) * objectNormal;'); yaz('skinning_vertex', 'transformed = (kemM * vec4(transformed, 1.)).xyz;'); }
const { min } = Math, EN = 128, ILK = 8, K = new T.Matrix4(), KB = new T.Matrix4(), FR = new T.Frustum(), FG = new T.Frustum(), PV = new T.Matrix4(), KU = new T.Sphere();
const OB = new Map(); let kok = null, gizli = []; export const say = { obek: 0, yaratik: 0, acik: true };

const VS = (n) => `uniform highp sampler2D uKm;uniform int uKo,uKn;attribute vec4 skinIndex;attribute vec4 skinWeight;
mat4 kemik(float b){int y=gl_InstanceID+uKo,x=int(b)*3;vec4 p=texelFetch(uKm,ivec2(x,y),0),q=texelFetch(uKm,ivec2(x+1,y),0),r=texelFetch(uKm,ivec2(x+2,y),0);return mat4(p.x,q.x,r.x,0.,p.y,q.y,r.y,0.,p.z,q.z,r.z,0.,p.w,q.w,r.w,1.);}
mat4 durus(){mat4 m=kemik(skinIndex.x)*skinWeight.x;if(skinWeight.y>0.)m+=kemik(skinIndex.y)*skinWeight.y;if(skinWeight.z>0.)m+=kemik(skinIndex.z)*skinWeight.z;if(skinWeight.w>0.)m+=kemik(skinIndex.w)*skinWeight.w;return m;}
${n ? `flat varying vec3 vKe,vKr;\n` : ''}`;
// Yaratığın ışıması (vurulma, donma) ve tür rengi satırın son iki hücresinden okunur
function yama(s, o, renkli) {
  s.uniforms.uKm = o.tex; s.uniforms.uKo = o.ofs; s.uniforms.uKn = o.nb;
  s.vertexShader = VS(renkli) + s.vertexShader.replace('void main() {', `void main() {\nmat4 kM=durus();${renkli ? `{int y=gl_InstanceID+uKo;vKe=texelFetch(uKm,ivec2(uKn*3,y),0).rgb;vKr=texelFetch(uKm,ivec2(uKn*3+1,y),0).rgb;}` : ''}`)
    .replace('#include <skinnormal_vertex>', 'objectNormal=mat3(kM)*objectNormal;').replace('#include <skinning_vertex>', 'transformed=(kM*vec4(transformed,1.)).xyz;');
  if (renkli) s.fragmentShader = 'flat varying vec3 vKe,vKr;\n' + s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( vKr, opacity );').replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = vKe;');
}
class Obek {
  constructor(m) {
    const a = m.material, g = m.geometry, nb = (this.nb = m.skeleton.bones.length), w = nb * 3 + 2; this.w = w; this.ana = g; const tex = (this.tex = { value: null }); this.buyut(ILK); this.L = []; this.S = []; this.lod = g.userData.lod || MODEL[m.rk].h.lod; 
    // Yakın ve uzak ayrıntı iki ağdır; aynı köşeleri paylaşırlar. Gölgeyi yakın ağ, bütün satırlarla bir kez çizer
    this.ag = [0, 1].map((uzak) => {
      const o = { tex, nb: { value: nb }, ofs: { value: 0 } }, q = new T.InstancedBufferGeometry(), b = new T.MeshLambertMaterial({ map: a.map, side: a.side }); q.index = g.index; q.attributes = g.attributes; q.userData.tut = 1; q.boundingSphere = new T.Sphere(new T.Vector3(), 1);
      b.onBeforeCompile = (s) => { a.onBeforeCompile(s); yama(s, o, true); }; b.customProgramCacheKey = () => 'suru' + a.customProgramCacheKey();
      const h = new T.Mesh(q, b); h.frustumCulled = false; h.matrixAutoUpdate = false; h.o = o; h.castShadow = !uzak; q.setDrawRange(0, 0); q.instanceCount = 0;
      if (!uzak) { const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), k = { tex, nb: { value: nb }, ofs: { value: 0 } }; d.onBeforeCompile = (s) => yama(s, k, false); d.customProgramCacheKey = () => 'suruG'; h.customDepthMaterial = d;
        h.onBeforeShadow = () => { const [n0, n1, n2] = this.lod; q.setDrawRange(n0 + n1, n2); q.instanceCount = this.L.length; }; h.onAfterShadow = () => { this.yakinA(); q.instanceCount = this.yakin; }; }
      kok.add(h); return h;
    });
  }
  // Tablo görünen yaratık kadar yer tutar: her karede karta giden veri kalabalık kadardır. Yetmezse iki katına çıkar
  buyut(n) {
    this.tx?.dispose(); this.sat = n; this.D = new Float32Array(this.w * n * 4); const t = (this.tex.value = this.tx = new T.DataTexture(this.D, this.w, n, T.RGBAFormat, T.FloatType)); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false;
  }
  yakinA() { const o = this.ana.userData.orta, q = this.ag[0].geometry; if (q.index !== this.ana.index) for (const h of this.ag) h.geometry.index = this.ana.index; o && UF.orta() ? q.setDrawRange(o[0], o[1]) : q.setDrawRange(0, this.lod[0]); }
  // Sıra: yakındakiler, uzaktakiler, yalnız gölgesi ekrana düşenler
  yaz() {
    if (this.L.length > this.sat) this.buyut(min(EN, 2 ** Math.ceil(Math.log2(this.L.length)))); const L = this.L, SR = this.S, { D, w, nb } = this; let y = 0, u = 0, i = 0;
    for (let sr = 0; sr < 3; sr++) for (let k = 0; k < L.length; k++) {
      if (SR[k] !== sr) continue; const m = L[k], S = m.skeleton, B = S.bones, V = S.boneInverses, C = m.canli && S.boneMatrices; let o = i++ * w * 4; if (sr === 0) y++; else if (sr === 1) u++;
      for (let b = 0; b < nb; b++, o += 12) { const e = (C ? K.multiplyMatrices(m.matrixWorld, KB.fromArray(C, b * 16)) : K.multiplyMatrices(B[b].matrixWorld, V[b])).elements; D[o] = e[0]; D[o + 1] = e[4]; D[o + 2] = e[8]; D[o + 3] = e[12]; D[o + 4] = e[1]; D[o + 5] = e[5]; D[o + 6] = e[9]; D[o + 7] = e[13]; D[o + 8] = e[2]; D[o + 9] = e[6]; D[o + 10] = e[10]; D[o + 11] = e[14]; }
      const a = m.material, c = a.emissive, q = a.emissiveIntensity, r = a.color; D[o] = c.r * q; D[o + 1] = c.g * q; D[o + 2] = c.b * q; D[o + 4] = r.r; D[o + 5] = r.g; D[o + 6] = r.b;
    }
    this.tx.needsUpdate = true; this.yakin = y; const [A, Z] = this.ag; A.visible = L.length > 0; this.yakinA(); A.geometry.instanceCount = y; Z.visible = u > 0; Z.geometry.setDrawRange(this.lod[0], this.lod[1]); Z.geometry.instanceCount = u; Z.o.ofs.value = y;
  }
}
const kapat = (o) => { o.L.length = o.S.length = 0; for (const h of o.ag) h.visible = false; };
// Son çizilen karede görüş alanında mı? Pay, yeni giren canlının donuk yakalanmaması ve gölgesi içindir. Görünmeyenin kemikleri hesaplanmaz
let bakis = false; const KG = new T.Sphere(); export const ekranda = (p, r = 2.5) => { if (!bakis) return true; KG.center.set(p.x, p.y + 0.8, p.z); KG.radius = r; return FR.intersectsSphere(KG); };
const adet = new Map(), JM = [], JS = []; // her karede yeniden kullanılan listeler
// Çizimden hemen önce: ekrandaki yaratıklar türlerine göre öbeklenir. Tek kalan tür eski yoldan çizilir
export function topla(scene, cam, golge, L, en = 3) {
  if (!kok) { kok = new T.Group(); kok.matrixAutoUpdate = false; scene.add(kok); } for (const o of OB.values()) kapat(o); say.obek = say.yaratik = 0;
  PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); FR.setFromProjectionMatrix(PV); bakis = true; if (!say.acik) return; if (golge) FG.setFromProjectionMatrix(PV.multiplyMatrices(golge.projectionMatrix, golge.matrixWorldInverse)); adet.clear(); let n = 0;
  for (const e of L) {
    const r = e.rig, m = r?.sm ?? (r && (r.sm = bul(r))); if (!m || !r.root.visible || !r.root.parent) continue; const d = KU.copy(m.boundingSphere).applyMatrix4(r.root.matrixWorld), gor = en < 2 || FR.intersectsSphere(d); // ısınma çiziminde (en 1) bakış dışındaki örnek de derlenir
    if (!gor) { d.radius += 1; if (!golge || !FG.intersectsSphere(d)) continue; } const g = m.geometry.id; adet.set(g, (adet.get(g) || 0) + 1); JM[n] = m; JS[n++] = gor ? (r.far ? 1 : 0) : 2;
  }
  for (let i = 0; i < n; i++) { const m = JM[i], g = m.geometry.id; if (adet.get(g) < en) continue; let o = OB.get(g); if (!o) OB.set(g, (o = new Obek(m))); if (o.L.length >= EN) continue; o.L.push(m); o.S.push(JS[i]); m.visible = false; gizli.push(m); }
  for (const o of OB.values()) if (o.L.length) { o.yaz(); say.obek++; say.yaratik += o.L.length; }
}
// Yalnız ağını türdeşleriyle paylaşan, saydam olmayan tek parça yaratıklar öbeklenir
function bul(r) { let m = null, n = 0; r.root.traverse((o) => { if (o.isMesh) { n++; if (o.isSkinnedMesh && o.geometry.userData.shared && !o.material.transparent) m = o; } }); if (n !== 1 || !m) return false; m.rk = r.look; return m; }
export function birak() { for (const m of gizli) m.visible = true; gizli.length = 0; }
// Açılışta her malzeme türünden bir yaratık öbek olarak çizilir ki gölgelendirici savaşın ortasında derlenmesin
export function ornek(rigs) { const M = new Map(); for (const r of rigs) { const m = r.sm ?? (r.sm = bul(r)); if (m) M.set(m.material.customProgramCacheKey() + m.material.side + !!m.material.map, { rig: r }); } return [...M.values()]; }
