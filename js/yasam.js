// Yaşayan hava: güneşte süzülen toz, dönerek düşen yaprak, gece yanıp sönen ateş böcekleri, bacalardan tüten duman ve gökte dönen kuşlar.
// Hepsi tek çizim çağrısıdır ve hareketi ekran kartı hesaplar; işlemciye yalnız birkaç sayı düşer. Sayısı "Doğa hayatı" ayarından gelir.
import * as T from '../vendor/three.module.min.js';
import { uni } from './models.js';
import * as GQ from './grafik.js';
import { now } from './gun.js';
const { max, min } = Math, SAYI = [0, 70, 150, 260], N = 260;
let ag, u; export const baca = [];
// Bölgeye göre [yaprak, ateş böceği, toz] payı ve yaprak rengi
const Y = { koy: [0.6, 1, 1], orman: [1, 1, 0.9], bog: [0.5, 1.3, 0.3], buz: [0, 0, 0], kul: [0, 0, 0], yarik: [0, 0, 0], mantar: [0.5, 1.2, 0.7], sazlik: [0.8, 1, 0.8] }, VAR = [0.55, 0.7, 0.8];
export function kur(scene, W) {
  const g = new T.InstancedBufferGeometry(), o = new Float32Array(N * 4); let a = 7; const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
  // Tür sayının içindedir: her on parçadan üçü yaprak, üçü böcek, ikisi toz, ikisi duman ya da kuş. Böylece az parça çizilirken de oran bozulmaz
  for (let i = 0; i < N; i++) { const d = i % 10, t = d < 3 ? 0 : d < 6 ? 1 : d < 8 ? 2 : i % 40 === 9 ? 4 : 3; o.set([r(), r(), r(), t + r() * 0.99], i * 4); }
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setAttribute('aR', new T.InstancedBufferAttribute(o, 4)); g.setIndex([0, 1, 2, 1, 3, 2]);
  u = { uT: uni.t, uP: { value: new T.Vector3() }, uH: uni.hm, uHk: uni.hk, uMv: uni.mv, uG: uni.gun, uK: { value: new T.Vector4() }, uB: { value: Array.from({ length: 4 }, () => new T.Vector4(0, -99, 0, 0)) }, uF: { value: new T.Color() }, uS: { value: new T.Color() } };
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: u,
    vertexShader: `attribute vec4 aR;uniform float uT;uniform vec3 uP,uF,uS,uG;uniform vec2 uHk;uniform vec4 uMv,uK,uB[4];uniform sampler2D uH;varying vec2 q;varying vec4 vR;varying float vT,vA;
      void main(){ float t=floor(aR.w),w=fract(aR.w),al=0.,bo=.02,ay=0.,en=1.;vec3 c=uP;vec4 re=vec4(1.);vec2 L=vec2(24.,20.);q=position.xy;
        if(t<2.5){ // kamerayla birlikte yürüyen kutuda dolaşır
          float hz=t<.5?.055+w*.03:.012;vec2 su=t<.5?vec2(uT*(.02+uMv.y*.06)+sin(uT*.6+aR.x*40.)*.018,sin(uT*.5+aR.z*40.)*.02):vec2(sin(uT*.21+aR.x*40.)*.05,cos(uT*.17+aR.z*50.)*.05);
          c.xz=uP.xz+(fract(aR.xz-uP.xz/L+su)-.5)*L;float ye=max(-.5,texture2D(uH,(c.xz+uHk.x)/uHk.y).r),k=t<.5?fract(aR.y-uT*hz):aR.y;c.y=ye+(t<.5?k*6.5:.25+k*(t<1.5?1.9:3.4)+sin(uT*.7+w*50.)*.25);
          vec2 kn=abs(c.xz-uP.xz)/L;en=smoothstep(.5,.4,max(kn.x,kn.y));
          if(t<.5){ al=step(w,uK.x)*smoothstep(0.,.05,k)*smoothstep(1.,.9,k);bo=.07+w*.045;ay=uT*(1.4+w*2.)+aR.x*30.;q.y=position.y;float tk=fract(aR.x*17.);vec3 yz=mix(tk<.5?vec3(.24,.33,.07):vec3(.36,.36,.09),tk<.35?vec3(.62,.2,.03):tk<.7?vec3(.68,.36,.04):vec3(.45,.09,.03),uMv.z);re=vec4(mix(yz,vec3(.85,.46,.55),uMv.w*step(.4,tk))*uG*1.25,1.); }
          else if(t<1.5){ float ya=max(0.,sin(uT*(.9+w)+aR.x*60.));al=step(w,uK.y)*ya*(.3+.7*ya);bo=.17;re=vec4(mix(vec3(1.25,1.45,.28),vec3(.5,1.5,.9),step(.8,aR.y)),0.); }
          else { al=step(w,uK.z)*(.35+.65*pow(.5+.5*sin(uT*.8+w*70.),2.))*.55;bo=.014+w*.014;re=vec4(uS,0.); } }
        else if(t<3.5){ // baca dumanı: yükseldikçe yayılır, rüzgâra yatar
          vec4 b=w<.25?uB[0]:w<.5?uB[1]:w<.75?uB[2]:uB[3];float k=fract(aR.y+uT*.075);c=b.xyz+vec3(k*k*(1.3+uMv.y*2.6)+sin(k*7.+aR.x*9.)*.16*k,k*3.4,k*.7+(aR.z-.5)*.5*k);bo=.2+k*.8;al=b.w*smoothstep(0.,.08,k)*(1.-k)*sqrt(1.-k)*.95;ay=aR.x*6.+uT*.15;re=vec4(uF,1.); }
        else { float f=uT*(.045+w*.02)+aR.x*6.28,R=17.+aR.z*12.;c=vec3(uP.x+cos(f)*R,uP.y+11.+aR.y*4.+sin(uT*.3+w*20.)*.8,uP.z+sin(f)*R-14.);bo=.42;al=uK.w;re=vec4(uF*.12,1.);q.y=position.y*1.; }
        vec4 v=viewMatrix*vec4(c,1.);vec2 o=position.xy*bo;if(t<.5)o.y*=.35+.65*abs(cos(ay*.8+1.));float cs=cos(ay),sn=sin(ay);o=vec2(o.x*cs-o.y*sn,o.x*sn+o.y*cs);
        al*=en*smoothstep(.8,2.4,-v.z);vA=al;vR=re;vT=t+(t>3.5?.5+.45*sin(uT*(7.+w*4.)):.5);if(al<.004)v.z=9.;v.xy+=o;gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec2 q;varying vec4 vR;varying float vT,vA;
      void main(){ float t=floor(vT),r=length(q),a;vec3 c=vR.rgb;
        if(t<.5){ float g=abs(q.y)-(1.-q.x*q.x)*.62;a=smoothstep(.06,-.06,g);c*=.75+.45*smoothstep(.0,.12,abs(q.y)); }
        else if(t<1.5){ float e=max(0.,1.-r);a=e*e*e*.55+smoothstep(.2,.06,r)*1.6; }
        else if(t<2.5)a=smoothstep(1.,.1,r);
        else if(t<3.5){ a=max(0.,1.-r);a=a*a*(1.3-.3*a); }
        else { float k=(fract(vT)-.5)*1.5,x=abs(q.x),y=q.y-k*x*(1.35-x*.75);a=smoothstep(.09,.03,abs(y)-.075*(1.-x))*step(x,.96);a=max(a,smoothstep(.13,.07,length(q*vec2(1.3,.75)))); }
        a*=vA;if(a<.004)discard;gl_FragColor=vec4(c*a,a*vR.a); }` });
  ag = new T.Mesh(g, m); ag.frustumCulled = false; ag.visible = false; ag.renderOrder = 6; scene.add(ag);
}
const F1 = new T.Color('#d8dce4'); let bT = 0;
/** Her karede: cam bakılan yer, zone bölge, oyun açık mı. Bacalar iki saniyede bir yakınlığa göre seçilir */
export function adim(dt, cam, zone, ac, serbest, gunes, sis) {
  if (!ag) return; const n = ac ? GQ.v(SAYI, 'canli') | 0 : 0; ag.visible = n > 0; if (!n) return; ag.geometry.instanceCount = min(N, n); u.uP.value.copy(cam);
  const q = Y[zone] || VAR, ger = now.n, yag = 1 - min(1, now.rain * 1.6 + now.kar), g = uni.mv.value; u.uK.value.set(q[0] * (0.7 + 0.6 * g.z + 0.3 * g.w) * (1 - g.x), q[1] * max(0, ger * 1.5 - 0.5) * yag * (1 - g.x), q[2] * (1 - ger) * yag * (1 - g.x), serbest && ger < 0.5 && q[2] ? yag * 0.9 : 0);
  u.uS.value.copy(gunes).multiplyScalar(0.75); u.uF.value.copy(F1).lerp(sis, 0.45).multiply(uni.gun.value);
  if ((bT -= dt) <= 0) { bT = 2; const L = baca.map((b) => [Math.hypot(b[0] - cam.x, b[2] - cam.z), b]).filter((b) => b[0] < 34).sort((a, b) => a[0] - b[0]); for (let i = 0; i < 4; i++) { const b = L[i]?.[1]; b ? u.uB.value[i].set(b[0], b[1], b[2], 1) : u.uB.value[i].set(0, -99, 0, 0); } }
}
