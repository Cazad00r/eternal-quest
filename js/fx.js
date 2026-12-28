// Zemin uyarıları, kılıç izleri, çarpma parıltıları, parçacıklar ve ekran üstü yazılar.
import * as T from '../vendor/three.module.min.js';
import { OMUR } from './yazi.js';
import { uni } from './models.js';
// Toprak renkli parçacıklar parlamaz, toz bulutu olarak çizilir
const DUST = { '#b9a37c': '#a8946c', '#a58d66': '#9c8660', '#c9a572': '#b08f60', '#a98052': '#93714a', '#fffffe': '#e8f0fa' };

const quad = new T.PlaneGeometry(2, 2, 14, 14); quad.rotateX(-Math.PI / 2);
const vs = (m) => `uniform sampler2D uH;uniform float flat_;varying vec2 p;void main(){p=vec2(position.x,position.z);vec4 w=modelMatrix*vec4(position,1.);
 if(flat_<.5){float h=texture2D(uH,(w.xz-(${m.O.toFixed(1)})+.5)/${m.N.toFixed(1)}).r;w.y=max(h,w.y-.35)+.1;}gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z-=.0006*gl_Position.w;}`;
// kind: 0 daire, 1 koni, 2 şerit (uyarı) | 3 kılıç izi | 4 şok halkası
const FS = `uniform sampler2D uD;uniform float kind,ang,k,o,dir,pw;uniform vec2 sz;uniform vec3 c;varying vec2 p;
void main(){vec3 c0;float r=length(p),a=atan(p.x,p.y),al=0.,gn=1.;vec3 col=c;float ko=.25;{float lu=dot(c,vec3(.3,.59,.11));c0=max(mix(vec3(lu),c,1.32),vec3(0.));c0/=max(1.,max(c0.r,max(c0.g,c0.b)));}
 if(kind<2.5){float d,f,e;
  if(kind<.5){d=r;f=r;e=(1.-d)*sz.x;}
  else if(kind<1.5){d=max(r,1.+(abs(a)-ang)*r*.9);f=r;if(abs(a)>ang)discard;e=min((1.-r)*sz.x,(ang-abs(a))*r*sz.x);}
  else{f=p.y*.5+.5;e=min((1.-abs(p.x))*sz.x,(1.-abs(p.y))*sz.y);d=0.;}
  if(d>1.)discard;
  float nz=.5+.5*sin(p.x*sz.x*3.1+sin(p.y*sz.y*2.3)*1.6);al=.20+.05*nz+.30*smoothstep(.75,0.,e);if(f<k)al+=.20+.06*nz;al+=.40*smoothstep(.06,0.,abs(f-k));
  float ed=smoothstep(.13,.06,e),pu=.8+.2*sin(k*26.);al=mix(al,.98,ed);col=mix(mix(c,vec3(1.,.42,.06),smoothstep(.7,.05,e)*.75),vec3(1.,.86,.52),ed*.85*pu);
 }else if(kind<3.5){float s=a*dir/ang;if(abs(s)>1.||r>1.)discard;float h=mix(-1.,2.3,pow(k,.62)),tail=smoothstep(h-mix(1.5,2.3,pw),h-.1,s)*step(s,h),mid=1.-s*s;
  // Üç kat: gürültüyle yırtılan gövde, ince parlak ağız, öndeki kor. Işık yalnız ağızda ve önde yanar
  vec2 nq=vec2(a*dir*.62-k*.9,r*1.35);float n=texture2D(uD,nq*.55).r*.62+texture2D(uD,nq*vec2(1.5,.7)+.37).b*.38,sv=pow(max(mid,0.),.55),ro=mix(.90,1.,pow(max(mid,0.),.35)),inn=mix(ro-.02,.50-.10*pw,sv),q=clamp((r-inn)/(ro-inn),0.,1.);r=r+1.-ro;
  float yr=smoothstep(.30,.62,n+q*.34-.16-(1.-tail)*.42-k*.22),uc=smoothstep(0.,.3,mid),rim=smoothstep(.875,.955,r)*smoothstep(1.,.972,r)*tail*uc,bas=exp(-pow((s-h)*(5.-2.*pw),2.))*smoothstep(.45,.95,r)*step(s,h)*uc;
  float gv=smoothstep(0.,.5,q)*step(r,1.)*max(yr,.35*smoothstep(.55,.95,q))*tail,i3=smoothstep(.05,.0,abs(q-.42-.06*n))*yr*tail*uc;al=clamp(gv*(.86+.14*pw)+rim+bas*.6+i3*.5,0.,1.);vec3 ic=mix(c0,vec3(1.,.36,.05),pw*.22);col=mix(ic*ic*.45+ic*.05,ic*1.15,smoothstep(.05,.7,q));col+=ic*i3*.7+ic*smoothstep(.62,.9,q)*yr*.35;float ck=smoothstep(.935,.968,r)*smoothstep(.997,.98,r)*tail*uc*smoothstep(-1.6,.6,s-h+1.2);col=mix(col,pow(max(ic,vec3(.004)),vec3(.3)),clamp(ck*.95+bas*bas*.4,0.,1.));gn=1.+ck*.9+bas*.35;ko=.92;
 }else if(kind>5.5){float R=r,t=ang,g=0.;al=0.;float a2=a+t*.7,a3=a-t*1.1;
  g+=smoothstep(.015,.003,abs(R-.94))+smoothstep(.010,.002,abs(R-.80))*.8+smoothstep(.009,.002,abs(R-.46))*.8;
  float c1=floor(a2*3.8197),u=fract(a2*3.8197)-.5,v=(R-.87)/.055,rn=fract(sin(c1*37.7)*91.3);if(abs(v)<1.){vec2 z=vec2(u*3.2,v);g+=(smoothstep(.2,.08,abs(z.x))*step(.25,rn)+smoothstep(.2,.08,abs(z.y-z.x*(rn-.5)*3.))*step(abs(z.x),.75)+smoothstep(.2,.08,abs(z.y+.55))*step(abs(z.x),.6)*step(.55,rn))*.8;}
  vec2 w=vec2(sin(a3),cos(a3))*R;for(int i=0;i<2;i++){float o2=float(i)*1.0472;float m=-9.;for(int j=0;j<3;j++){float b2=o2+float(j)*2.0944;m=max(m,dot(w,vec2(sin(b2),cos(b2))));}g+=smoothstep(.010,.002,abs(m-.395))*.7;}
  float op=smoothstep(0.,.14,k)*smoothstep(1.,.62,k),ac=smoothstep(0.,.22,k)*1.02;g=clamp(g*(1.+.8*pow(.5+.5*cos(a-t*2.6),10.)),0.,1.6);
  float ze=smoothstep(1.,.93,R)*(.34+.16*smoothstep(.5,1.,R)),nb=texture2D(uD,vec2(a*.9+t*.2,R*1.6-k*1.3)).r,bu=smoothstep(.45,.75,nb)*smoothstep(1.,.75,R)*.3+smoothstep(.09,.0,abs(R-.94))*.35;
  al=clamp(g+ze+bu,0.,1.)*op;if(R>1.||R>ac)al=0.;col=mix(c0*.10,c0*1.1,clamp(g*1.2+bu,0.,1.));col=mix(col,vec3(1.),smoothstep(.95,1.5,g)*.55);col+=c0*1.6*smoothstep(.05,0.,abs(R-ac))*step(k,.24);ko=.88;gn=1.12;
 }else if(kind>4.5){float n=.5+.5*sin(a*7.+sin(a*3.+ang*9.)*2.3+ang*40.),cr=smoothstep(.028,.008,abs(fract(a*1.1141+ang+sin(r*11.+ang*20.)*.06+sin(r*27.+a*2.)*.025)-.5)*r)*smoothstep(.95,.3,r+n*.3);float N=texture2D(uD,p*sz*.16+ang).r*.6+texture2D(uD,p*sz*.4+ang*2.).b*.4,sc=smoothstep(.75,.25,k),kn=smoothstep(1.,.35,r+(N-.5)*.9),kz=cr*pw*smoothstep(.5,.0,k)*1.2;
  if(dir<.5||dir>2.5){ float yl=dir>2.5?1.:0.,ince=1.-smoothstep(.0,.05,abs(fract(a*.7958+ang+sin(r*17.+ang*9.)*.09*(1.-r)+sin(r*41.)*.03)-.5)*r);kz=mix(kz,ince*smoothstep(1.,.2,r)*smoothstep(.45,.0,k)*1.4,yl);al=max((kn*.34+max(cr*(1.-yl),ince*yl*smoothstep(1.,.4,r))*.6)*sc,clamp(kz,0.,1.));col=mix(vec3(.05,.036,.026),mix(c0*2.2,vec3(2.),smoothstep(.75,1.3,kz)*.6),clamp(kz*1.3,0.,1.)); }
  else if(dir<1.5){ float ko2=smoothstep(.46,.64,texture2D(uD,p*sz*.55-ang).r+.1*sin(k*30.+a*3.)),kr=smoothstep(.62,.05,k);al=kn*.8*sc;kz=ko2*kn*kr;col=mix(vec3(.028,.02,.017),mix(vec3(1.5,.22,.02),vec3(2.4,1.15,.25),smoothstep(.5,1.,kz)),clamp(kz,0.,1.)); }
  else { float fa=abs(sin(a*3.+ang*6.)),ig=smoothstep(.10,.0,abs(fract(r*2.6-fa*.42)-.5)*.9)*smoothstep(1.,.3,r)+smoothstep(.09,.0,abs(sin(a*3.+ang*6.))*r)*smoothstep(.95,.7,r),ka=smoothstep(.97,.86,r+(N-.5)*.35-fa*.08);al=ka*(.62+.3*ig)*sc;col=mix(mix(vec3(.12,.42,.78),vec3(.42,.78,1.),N),vec3(.92,.98,1.),clamp(ig*.8+smoothstep(.12,.0,abs(r+(N-.5)*.35-fa*.08-.9))*.7,0.,1.))*(1.+pw*.7*smoothstep(.2,0.,k)); }
 }else{float K=dir<0.?1.-k:k,so=dir<0.?smoothstep(0.,.25,k)*smoothstep(1.,.85,k):(1.-k)*sqrt(1.-k),n=texture2D(uD,vec2(a*.75+ang*3.,r*.9-K*.5)).r,b=smoothstep(K-.36,K,r)*step(r,K),e=smoothstep(.05,.006,abs(r-K*.965))*step(r,1.),ck=smoothstep(.016,.002,abs(r-K*.972)),i2=smoothstep(.022,.0,abs(r-K*.72))*.75+smoothstep(.014,.0,abs(r-K*.5))*.5,is=pow(.5+.5*sin(a*19.+n*9.),5.);
  float govde=b*b*(.3+.8*n)+b*is*.5;al=clamp(govde+e+i2,0.,1.)*so*1.15;col=mix(c0*c0*.45+c0*.1,c0*1.1,clamp(b*b*n*1.5+e+i2,0.,1.));col=mix(col,mix(c0,vec3(1.),.85),ck);gn=1.+ck*.9;ko=.8;}
 gl_FragColor=vec4(col,clamp(al,0.,1.)*o);
 #include <colorspace_fragment>
 if(kind>2.5&&(kind<4.5||kind>5.5))gl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a*gn,gl_FragColor.a*ko);
}`;
// Yeni süslerin rastlantısı kendine aittir: oyunun rastlantı sırası değişmez, aynı tohum aynı dövüşü verir
let tk = 7; export const fr = () => (tk = (tk * 16807) % 2147483647) / 2147483647; export const suste = (f) => { const e = Math.random; Math.random = fr; try { return f(); } finally { Math.random = e; } };
const RED = new T.Color('#ff2f1c'), hyp = Math.hypot;
const star = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); const g = x.createRadialGradient(0, 0, 0, 0, 0, 42); g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { x.save(); x.rotate(i * 0.698 + (i % 2) * 0.2); const l = i % 3 ? 40 : 63; x.beginPath(); x.moveTo(0, -4.5); x.lineTo(l, 0); x.lineTo(0, 4.5); x.fill(); x.restore(); } return new T.CanvasTexture(c); };

export class Fx {
  constructor(scene, maps, H) {
    this.scene = scene; this.live = []; this.pool = []; this.pool2 = []; this.q = 1; this.texts = []; this.H = H; this.uH = { value: maps.hTex }; this.vs = vs(maps);
    const N = (this.N = 460);
    this.pp = new Float32Array(N * 3); this.pc = new Float32Array(N * 4); this.ps = new Float32Array(N); this.pv = new Float32Array(N * 3); this.pd = Array.from({ length: N }, () => ({ l: 0, m: 1, vx: 0.1, vz: 0.1, vy: 0.1, g: 0.1, s: 0.1, y: 0.1 })); this.pi = 0;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.pp, 3)); g.setAttribute('pc', new T.BufferAttribute(this.pc, 4)); g.setAttribute('ps', new T.BufferAttribute(this.ps, 1)); g.setAttribute('pv', new T.BufferAttribute(this.pv, 3)); for (const k in g.attributes) g.attributes[k].setUsage(T.DynamicDrawUsage);
    this.mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { h: { value: 800 } },
      // Hızlı parçacıklar uçtukları yöne uzar
      vertexShader: 'attribute vec4 pc;attribute float ps;attribute vec3 pv;uniform float h;varying vec4 c;varying vec3 d;void main(){c=pc;vec4 m=modelViewMatrix*vec4(position,1.);vec2 v=(modelViewMatrix*vec4(pv,0.)).xy;float s=length(v),st=smoothstep(1.8,7.,s)*2.2;d=vec3(s>.01?v/s:vec2(1.,0.),1.+st);gl_PointSize=ps*h/-m.z*(1.+st);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying vec4 c;varying vec3 d;void main(){vec2 q=(gl_PointCoord-.5)*2.;q.y=-q.y;q=vec2(dot(q,d.xy),dot(q,vec2(-d.y,d.x))*d.z*(1.+(d.z-1.)*.35));float r=length(q);if(r>1.)discard;float k=1.-r;float lu=dot(c.rgb,vec3(.3,.59,.11)),ck=smoothstep(.62,1.,k),al=c.a*smoothstep(0.,.45,k);vec3 q3=max(mix(vec3(lu),c.rgb,1.12),vec3(0.))*(1.1+(d.z-1.)*.35);float at=step(.95,c.r)*step(c.b,.35)*step(c.g,.62);if(at>.5){ q3=mix(vec3(.95,.13,.005),vec3(1.15,.46,.03),smoothstep(.12,.55,k));al*=.8; }gl_FragColor=vec4(mix(q3,pow(max(c.rgb,vec3(.004)),vec3(.33))*(at>.5?vec3(1.2,1.75,.75):vec3(1.25)),ck*.85)*al*(1.+ck*.7),al*.8);}' });
    this.points = new T.Points(g, this.mat); this.points.frustumCulled = false; scene.add(this.points);
    // Toz ve duman: ışığı örten yumuşak bulutçuklar
    const D = (this.D = 90); this.dp = new Float32Array(D * 3); this.dc = new Float32Array(D * 4); this.ds = new Float32Array(D * 2); this.dd = Array.from({ length: D }, () => ({ l: 0, m: 1, vx: 0.1, vz: 0.1, vy: 0.1, s: 0.1, al: 0.1, w: 0.1 })); this.di = 0; const dg = (this.dg = new T.BufferGeometry());
    dg.setAttribute('position', new T.BufferAttribute(this.dp, 3)); dg.setAttribute('pc', new T.BufferAttribute(this.dc, 4)); dg.setAttribute('ps', new T.BufferAttribute(this.ds, 2)); for (const k in dg.attributes) dg.attributes[k].setUsage(T.DynamicDrawUsage);
    this.dust = new T.Points(dg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: this.mat.uniforms.h, uD: uni.detail },
      vertexShader: 'attribute vec4 pc;attribute vec2 ps;uniform float h;varying vec4 c;varying float a;void main(){c=pc;a=ps.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(ps.x*h/-m.z,300.);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'uniform sampler2D uD;varying vec4 c;varying float a;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;if(r>1.)discard;float s=sin(a),k=cos(a);q=mat2(k,s,-s,k)*q;float n=texture2D(uD,q*.42+a*.37).r,al=smoothstep(.0,.55,(1.-r)*(.35+n*1.1));gl_FragColor=vec4(c.rgb*(.72+.5*n-q.y*.0),c.a*al);\n#include <colorspace_fragment>\n}' }));
    this.dust.frustumCulled = false; this.dust.renderOrder = 2; scene.add(this.dust);
    // Çarpma parıltıları
    const tx = star(); this.st = Array.from({ length: 10 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthWrite: false, depthTest: false, fog: false, transparent: true })); s.visible = false; s.renderOrder = 5; s.t = 9; s.material.onBeforeCompile = (q) => { q.fragmentShader = q.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ float ya = diffuseColor.a, lu = dot(diffuse, vec3(.3, .59, .11)); vec3 dk = max(mix(vec3(lu), diffuse, 1.45), vec3(0.)); diffuseColor.rgb = mix(dk * 1.25, pow(max(diffuse, vec3(.004)), vec3(.25)) * 1.5, smoothstep(.72, 1., ya)); }'); }; s.material.customProgramCacheKey = () => 'yildiz2'; scene.add(s); return s; }); this.si = 0;
    // Kristal kıymıkları: tek çizimde 40 adet
    const sg = new T.OctahedronGeometry(1, 0); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * 0.2, y > 0 ? y * 0.95 : y * 0.35, p.getZ(i) * 0.2); } sg.computeVertexNormals(); }
    this.sh = new T.InstancedMesh(sg, new T.MeshLambertMaterial({ color: '#9a5bff', emissive: '#5a1fd0', emissiveIntensity: 0.55, transparent: true, opacity: 0.93 }), 40);
    // Kristal: dibi koyu, ucu parlak; kenarlarda ışık kırılır, yüzeyde ince damarlar
    this.sh.material.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;'); s.fragmentShader = 'varying vec3 vL;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); float fr = pow(1. - abs(dot(normalize(vViewPosition), fn)), 2.2), hg = smoothstep(-.1, 1., vL.y), vn = smoothstep(.93, 1., sin(vL.y * 17. + vL.x * 31. + vL.z * 23.)); outgoingLight = outgoingLight * (.42 + hg * .85 + fn.x * .28 + fn.y * .3) + mix(emissive * 2.4, vec3(1.), .28) * (fr * .8 + vn * .4 * hg + pow(hg, 6.) * .8); { float lu = dot(outgoingLight, vec3(.3, .59, .11)); outgoingLight = max(mix(vec3(lu), outgoingLight, 1.35), vec3(0.)); } diffuseColor.a = mix(.88, 1., fr);\n#include <opaque_fragment>'); }; this.sh.material.customProgramCacheKey = () => 'kristal'; this.sh.frustumCulled = false; this.sh.visible = false; this.shd = Array.from({ length: 40 }, () => ({ l: 0, t: 1 })); this.shi = 0; this.shc = new T.Color(); this.sho = new T.Object3D(); scene.add(this.sh);
    // Silah ucunun bıraktığı şerit
    const M = (this.M = 34); this.tp = new Float32Array(M * 6); this.ta = new Float32Array(M * 2); this.tl = []; const tg = new T.BufferGeometry(), ix = []; for (let i = 0; i < M - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    tg.setAttribute('position', new T.BufferAttribute(this.tp, 3)); tg.setAttribute('al', new T.BufferAttribute(this.ta, 1)); tg.setIndex(ix); this.tc = { value: new T.Color() };
    this.tr = new T.Mesh(tg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { c: this.tc, uD: uni.detail, t: uni.t }, vertexShader: 'attribute float al;varying float a,e,g;void main(){a=al;g=float(gl_VertexID/2);e=mod(float(gl_VertexID),2.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform sampler2D uD;uniform float t;varying float a,e,g;void main(){float n=texture2D(uD,vec2(g*.034-t*.7,e*.55)).r,uz=smoothstep(.86,.97,e),k=a*a*clamp(smoothstep(.1,1.,e)*smoothstep(.28,.62,n+a*.45-.12)+uz*a,0.,1.);float lu=dot(c,vec3(.3,.59,.11)),in2=smoothstep(.94,.985,e);vec3 g2=max(mix(vec3(lu),c,1.55),vec3(0.)),q=mix(g2*g2*.5+g2*.1,g2*1.1,smoothstep(.2,.85,e));gl_FragColor=vec4(mix(q,mix(c,vec3(1.),.8),in2)*(1.+in2*.9*a),k*.95);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a,gl_FragColor.a*.85);}' })); this.tr.frustumCulled = false; this.tr.renderOrder = 4; scene.add(this.tr);
  }
  // a: kabza, b: uç (Vector3); on false olunca şerit söner
  trail(on, a, b, color, dt) {
    const L = this.tl; for (const q of L) q[6] -= dt * 5; while (L.length && L[L.length - 1][6] <= 0) L.pop(); if (on) { this.tc.value.set(color); L.unshift([a.x, a.y, a.z, b.x, b.y, b.z, 1]); if (L.length > 16) L.pop(); }
    this.tr.visible = L.length > 1; if (!this.tr.visible) return; // Az karede de yay gibi görünsün: örnekler arası eğriyle doldurulur
    const n = L.length - 1; for (let i = 0; i < this.M; i++) { const u = i / (this.M - 1) * n, k = Math.min(n - 1, u | 0), t = u - k, A = L[Math.max(0, k - 1)], B = L[k], C = L[k + 1], D = L[Math.min(n, k + 2)]; for (let j = 0; j < 6; j++) this.tp[i * 6 + j] = 0.5 * (2 * B[j] + (C[j] - A[j]) * t + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t * t + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t * t * t); this.ta[i * 2] = this.ta[i * 2 + 1] = Math.max(0, B[6] + (C[6] - B[6]) * t) * (1 - (i / (this.M - 1)) ** 3) * Math.min(1, 0.25 + i / 5); } this.tr.geometry.attributes.position.needsUpdate = this.tr.geometry.attributes.al.needsUpdate = true;
  }
  flash(x, y, z, color, size = 1.6) { const s = this.st[this.si = (this.si + 1) % this.st.length]; s.position.set(x, this.H(x, z) + y, z); s.material.color.set(color); s.material.rotation = Math.random() * 6; s.size = size; s.t = 0; s.visible = true; this.iz(x, z, color); if (size >= 3 && this.q > 0.5) this.patlama?.(x, this.H(x, z) + y, z, color, size); this.lit?.(x, this.H(x, z) + y + 0.5, z, color, size); }
  // Renkten iz türü: kızıl ve turuncu yanık, açık mavi buz, ak ve sarı yıldırım, ötekiler renkli çatlak
  tur(c) { const q = Fx.c.set(c), r = q.r, g = q.g, b = q.b, m = Math.max(r, g, b), d = (m - Math.min(r, g, b)) / (m + 1e-4); if (d < 0.32 || (r > 0.75 && g > 0.62 && b < 0.6)) return b > r + 0.05 ? (d > 0.22 ? 2 : 3) : 3; if (r === m && b < 0.35) return 1; if (b === m && g > r * 1.1) return 2; return 0; }
  // Hazırlık: güç merkeze toplanır, halkalar içe kapanır
  topla(x, z, r, color, dur) { this.sus(() => this.topla_(x, z, r, color, dur)); }
  // Süs efektleri ayrı havuzdan çizilir ve yoğunluk hesabına girmez: dövüşün akışı süssüz hâliyle aynı kalır
  sus(f) { const o = this.ekl; this.ekl = true; try { suste(f); } finally { this.ekl = o; } }
  topla_(x, z, r, color, dur) { for (let i = 0; i < 2; i++) { const e = this.quad(4, x, z, 0.12, r * (1 - i * 0.28), r * (1 - i * 0.28), 0, color, dur * (1 - i * 0.2), { ang: Math.random(), dir: -1 }); if (i) e.t = -dur * 0.2; } const n = Math.round(14 * Math.min(1.2, this.q)); for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = r * (0.7 + Math.random() * 0.4), v = d / dur * 0.95; this.spark(x + Math.cos(a) * d, 0.15 + Math.random() * 0.5, z + Math.sin(a) * d, color, 1, 0.05, 0.17, 0.9, dur, 0.4, -Math.cos(a) * v, -Math.sin(a) * v); } }
  // Son büyünün rengi: aynı yerde açılan yerdeki çatlak o renkle kızarıp soğur
  iz(x, z, c) { const q = (this.sr ??= { x: 0, z: 0, c: '', t: -9 }); q.x = x; q.z = z; q.c = c; q.t = uni.t.value; }
  quad(kind, x, z, y, sx, sz, rot, color, dur, o = {}) {
    let m = (this.ekl ? this.pool2 : this.pool).pop();
    if (!m) { m = new T.Mesh(quad, new T.ShaderMaterial({ vertexShader: this.vs, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uD: uni.detail, uH: this.uH, flat_: { value: 0 }, kind: { value: 0 }, ang: { value: 1 }, k: { value: 0 }, o: { value: 1 }, sz: { value: new T.Vector2() }, dir: { value: 1 }, pw: { value: 0 }, c: { value: new T.Color() } } })); m.frustumCulled = false; this.scene.add(m); }
    const u = m.material.uniforms; u.kind.value = kind; u.flat_.value = kind === 3 ? 1 : 0; u.ang.value = o.ang ?? 3.15; u.k.value = 0; u.o.value = 1; u.sz.value.set(sx, sz); u.dir.value = o.dir ?? 1; u.pw.value = o.pw ?? 0; u.c.value.set(color);
    { const q = m.material, pre = kind > 2 && kind !== 5; q.blending = pre ? T.CustomBlending : T.NormalBlending; q.blendSrc = T.OneFactor; q.blendDst = T.OneMinusSrcAlphaFactor; } m.position.set(x, this.H(x, z) + y, z); m.rotation.set(o.tilt ?? 0, rot, 0, 'YXZ'); m.scale.set(sx, 1, sz); m.visible = true; m.renderOrder = kind === 5 ? 0 : kind > 2 ? 3 : 1;
    const e = { m, t: 0, dur, u, ek: this.ekl }; this.live.push(e); return e;
  }
  // Tehlike uyarısı; h: {kind,x,z,dir,r,ang,len,w,dur}
  warn(h) {
    if (h.kind === 'rect') return this.quad(2, h.x + Math.sin(h.dir) * h.len / 2, h.z + Math.cos(h.dir) * h.len / 2, 0.1, h.w / 2, h.len / 2, h.dir, h.renk || RED, h.dur);
    return this.quad(h.kind === 'cone' ? 1 : 0, h.x, h.z, 0.1, h.r, h.r, h.dir || 0, h.renk || RED, h.dur, { ang: (h.ang || 6.3) / 2 });
  }
  slash(x, z, rot, r, ang, dir, color, tilt = 0, y = 0.95, pw = 0) { this.quad(3, x, z, y, r, r, rot, color, 0.22 + pw * 0.14, { ang: ang / 2, dir, tilt, pw }); }
  // Yetenek halkası: dönen rünler ve altı köşeli yıldız
  rune(x, z, r, color = '#a24bff', dur = 0.9) { const e = this.quad(6, x, z, 0.13, r, r, 0, color, dur, { ang: Math.random() * 6 }); e.spin = 1.6; return e; }
  // Yerden fışkıran kristal kıymıkları
  shards(x, z, r, n = 12, color = '#9a5bff', dur = 0.8, h = 1) {
    if (this.q !== 1) n = Math.ceil(n * (this.q < 1 ? 0.35 + this.q * 0.5 : 1.2)); this.shc.set(color); this.sh.material.color.copy(this.shc); this.sh.material.emissive.copy(this.shc).multiplyScalar(0.6); for (let i = 0; i < n; i++) { const q = this.shd[this.shi = (this.shi + 1) % this.shd.length], a = (i + Math.random() * 0.7) / n * 6.283, d = r * (0.72 + Math.random() * 0.36), X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; Object.assign(q, { l: dur * (0.8 + Math.random() * 0.4), t: -Math.random() * 0.1, x: X, z: Z, y: this.H(X, Z), a, s: (0.8 + Math.random() * 1) * h, k: 0.25 + Math.random() * 0.3 }); } this.sh.visible = true;
  }
  // Sığ suda adım: yüzeyde büyüyen halka ve sıçrayan damlalar
  splash(x, z, s = 0.7) { const y = -0.47 - this.H(x, z); if (y < 0) return; this.quad(4, x, z, y, 0.9 * s + 0.3, 0.9 * s + 0.3, 0, '#cfe9ea', 0.7); this.spark(x, y, z, '#dff3f4', Math.ceil(5 * s) + 2, 1.3, 0.09, 1.9, 0.4, 9); }
  ring(x, z, r, color, dur = 0.45) { if (this.disi(x, z, r)) return; for (const e of this.live) if (e.u.kind.value === 4 && !e.ek && e.t < 0.05 && Math.abs(e.m.position.x - x) + Math.abs(e.m.position.z - z) < 0.6 && Math.abs(e.u.sz.value.x - r) < r * 0.35) return; if (color !== '#cfe9ea') this.iz(x, z, color); this.quad(4, x, z, 0.12, r, r, 0, color, dur, { ang: fr() }); }
  // Yerde kalan çatlak ve is izi
  scar(x, z, r, dur = 4) { if (this.disi(x, z, r) || this.live.some((e) => e.u.kind.value === 5 && !e.ek && Math.abs(e.m.position.x - x) + Math.abs(e.m.position.z - z) < r * 0.6 && e.u.sz.value.x >= r * 0.8 && e.t < e.dur * 0.5)) return; if (this.q <= 0.5) return; const s = this.sr, b = s && uni.t.value - s.t < 0.5 && Math.hypot(s.x - x, s.z - z) < r + 2; this.quad(5, x, z, 0.06, r, r, 0, b ? s.c : '#ff7a2a', dur, { ang: Math.random(), pw: b ? 1 : 0.45, dir: b ? this.tur(s.c) : 0 }); }
  end(e) { e.t = 1e9; }
  // Üst üste binen saydam çizimleri sınırlar. Görüşün dışındaki efekt hiç doğmaz; kalabalıkta toz ve duman seyrelir,
  // aynı yerde aynı anda açılan halkalar tek halka olur. Uyarı işaretleri ve kılıç izleri hiçbir zaman eksiltilmez
  gor(x, z, w, d, dt) { this.gx = x; this.gz = z; this.gw = (d + 6) * w + 5; this.gd = d; let a = 0; for (let k = 0; k < this.D; k++) if (this.dd[k].l > 0) a += this.ds[k * 2] ** 2; for (const e of this.live) if (e.u.kind.value > 3 && !e.ek) a += e.u.sz.value.x * e.u.sz.value.y * 0.35; this.yuk = (this.yuk || 0) + (a - (this.yuk || 0)) * Math.min(1, dt * 6); }
  disi(x, z, r = 2) { return this.gw && (Math.abs(x - this.gx) > this.gw + r + Math.max(0, this.gz - z) * 0.6 || z - this.gz > 14 + r || this.gz - z > this.gd * 1.7 + r); }
  sik() { return !this.yuk || this.yuk < 26 ? 1 : Math.max(0.3, 26 / this.yuk); }
  // dx, dz: savrulma yönü (isteğe bağlı)
  spark(x, y, z, color, n = 8, sp = 4, size = 0.13, up = 2, life = 0.45, grav = 9, dx = 0, dz = 0) {
    if (this.q !== 1 && (n > 1 || this.q < 1)) { n *= this.q; n = Math.floor(n) + (Math.random() < n % 1); if (!n) return; } if (DUST[color]) return this.puff(x, y, z, DUST[color], Math.ceil(n * 0.45), size * 3.4, sp * 0.55, up * 0.22, life * 2); if (this.disi(x, z)) return; const c = Fx.c.set(color), gy = this.H(x, z);
    for (let i = 0; i < n; i++) {
      const k = this.pi = (this.pi + 1) % this.N, a = Math.random() * 6.283, s = sp * (0.4 + Math.random() * 0.6), f = 0.5 + Math.random();
      const d = this.pd[k]; d.l = life * (0.6 + Math.random() * 0.6); d.m = life; d.vx = Math.cos(a) * s + dx * f; d.vz = Math.sin(a) * s + dz * f; d.vy = up * (0.3 + Math.random()); d.g = grav; d.s = size * (0.6 + Math.random() * 0.8); d.y = gy + 0.05;
      this.pp[k * 3] = x; this.pp[k * 3 + 1] = gy + y; this.pp[k * 3 + 2] = z; this.pc[k * 4] = c.r; this.pc[k * 4 + 1] = c.g; this.pc[k * 4 + 2] = c.b; this.pc[k * 4 + 3] = 1;
    }
  }
  puff(x, y, z, color, n = 1, size = 0.7, sp = 0.5, up = 0.4, life = 0.9, al = 0.42) {
    if (this.disi(x, z)) return; const sk = this.sik(); if (sk < 1) { n *= sk; n = Math.floor(n) + (Math.random() < n % 1); if (!n) return; al = Math.min(0.6, al * (1.25 - sk * 0.25)); }
    const c = Fx.c.set(color), gy = this.H(x, z);
    for (let i = 0; i < n; i++) { const k = this.di = (this.di + 1) % this.D, a = Math.random() * 6.283, s = sp * (0.4 + Math.random() * 0.8), L = life * (0.7 + Math.random() * 0.6), t = 0.85 + Math.random() * 0.25; const d = this.dd[k]; d.l = d.m = L; d.vx = Math.cos(a) * s; d.vz = Math.sin(a) * s; d.vy = up * (0.5 + Math.random()); d.s = size * (0.7 + Math.random() * 0.6); d.al = al; d.w = (Math.random() - 0.5) * 1.2;
      const A = this.dp, C = this.dc, i3 = k * 3, i4 = k * 4; A[i3] = x + Math.cos(a) * 0.12; A[i3 + 1] = gy + y + 0.1; A[i3 + 2] = z + Math.sin(a) * 0.12; C[i4] = c.r * t; C[i4 + 1] = c.g * t; C[i4 + 2] = c.b * t; C[i4 + 3] = 0; this.ds[k * 2 + 1] = Math.random() * 6.28; }
  }
  // Ateşler: kameraya dönen, gürültüyle dalgalanan alev kartları (tek çizim). L: [x, y, z, ölçek]
  flames(L) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('f', new T.InstancedBufferAttribute(new Float32Array(L.flat()), 4)); g.instanceCount = L.length;
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uD: uni.detail, t: uni.t },
      vertexShader: 'attribute vec4 f;varying vec3 v;void main(){v=vec3(position.x+.5,position.y,f.x*.37+f.z*.21);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=normalize(vec3(viewMatrix[0][1],viewMatrix[1][1]*1.6,viewMatrix[2][1]));gl_Position=projectionMatrix*viewMatrix*vec4(f.xyz-vec3(0.,.22,0.)*f.w+(r*position.x*1.5+u*position.y*2.1)*f.w,1.);}',
      fragmentShader: 'uniform sampler2D uD;uniform float t;varying vec3 v;void main(){float y=v.y,n=texture2D(uD,vec2(v.x*.22+v.z,y*.2-t*.34)).r*.65+texture2D(uD,vec2(v.x*.5-v.z,y*.42-t*.62)).r*.35;float x=(v.x-.5)*2.+(n-.5)*1.3*y,w=.72*pow(1.-y,.7)*(.55+.9*smoothstep(0.,.18,y));float k=smoothstep(0.,.62,(1.-abs(x)/max(w,.02))*1.05+(n-.55)*1.5-y*.35)*smoothstep(0.,.06,y);if(k<.01)discard;vec3 c=mix(vec3(.9,.13,.01),vec3(1.,.5,.07),smoothstep(.15,.6,k));c=mix(c,vec3(1.,.9,.5),smoothstep(.65,1.,k*(1.15-y*.7)));gl_FragColor=vec4(c*1.15,k*.92);\n#include <colorspace_fragment>\n}' }));
    m.frustumCulled = false; m.renderOrder = 2; this.scene.add(m); return m;
  }
  text(x, y, z, s, st, size = 20, o = null) {
    // st: yazi.js'teki bir biçim adı ya da düz renk. Aynı yere üst üste gelen sözler kat kat dizilir
    const L = this.texts, oz = OMUR[st], num = /^\d+$/.test(s), soz = !oz || !/^[-+]?\d+$/.test(s), R = soz ? [0, Math.random()] : [Math.random(), Math.random(), Math.random(), Math.random()]; let kat = 0;
    // Aynı yaratığa art arda gelen sayılar tek sayıda toplanır; kalabalıkta sayılar küçülür ve en çok on ikisi durur
    if (num) { const hid = st === 'vur' || st === 'krit' ? 1 : 0; let n = 0, eski = null; for (const t of L) if (t.num) { n++; if (!eski && t.num > 0 && t.hid === hid && t.t < (hid ? 0.4 : 0.7) && Math.abs(t.x0 - x) + Math.abs(t.z - z) < 1.1) eski = t; }
      if (eski) { eski.num += +s; eski.s = String(eski.num); if (st === 'krit' && eski.st !== 'krit') { eski.st = 'krit'; eski.om = OMUR.krit; eski.ust = o?.ust; eski.size = size; eski.t = 0; } else { eski.t = Math.min(eski.t, 0.1); eski.size = Math.min(eski.size * 1.04, st === 'krit' ? 40 : 28); } return; }
      // Aynı vuruşta en çok beş sayı: beşinciden sonrası tek toplamda birikir
      if (hid) { let v = 0, top = null; for (const t of L) if (t.num && t.hid && t.t < 0.05) { v++; if (t.top) top = t; } if (top) { top.num += +s; top.s = String(top.num); return; } if (v >= 4) { st = 'son'; o = { ust: 'TOPLAM', top: 1, hid: 1, om: 1.25 }; size = 34; } }
      size *= (st === 'krit' || st === 'son' ? 0.94 : hid ? 0.8 : 0.85) * (n > 5 ? 0.78 : 1); if (n >= 12) { let i = L.findIndex((t) => t.num && t.st !== 'krit'); if (i < 0) i = L.findIndex((t) => t.num); if (st !== 'krit' && L[i].st === 'krit') return; L.splice(i, 1); } if (n > 3 && o?.ust) o = { ...o, ust: '' }; }
    if (L.length > 24) L.shift(); if (soz) for (const t of L) if (t.soz && t.t < 0.45 && Math.abs(t.x - x) + Math.abs(t.z - z) < 1.2 && Math.abs(t.y0 - y) < 0.35) kat++;
    L.push({ x: soz ? x : x + (R[0] - 0.5) * 0.5, y: y + this.H(x, z), y0: y, z, s: String(s), st, size, t: 0, om: oz || 0.95, kat: Math.min(3, kat), soz, num: num ? +s : 0, hid: st === 'vur' || st === 'krit' ? 1 : 0, x0: x, rot: R[1] * 6, dx: (soz ? 0 : (R[2] < 0.5 ? -1 : 1) * (14 + R[3] * 26)), ...o });
  }
  update(dt) {
    for (let i = this.live.length - 1; i >= 0; i--) { const e = this.live[i]; e.t += dt; const k = e.t / e.dur; if (k >= 1) { e.m.visible = false; (e.ek ? this.pool2 : this.pool).push(e.m); this.live.splice(i, 1); continue; } e.u.k.value = Math.max(0, k); if (e.spin) e.u.ang.value += dt * e.spin; if (e.u.kind.value === 3) e.u.o.value = 1 - Math.max(0, k - 0.6) * 2.4; }
    if (this.sh.visible) { let on = false; const o = this.sho; this.shd.forEach((q, i) => { if (q.t < q.l) { q.t += dt; on = true; const k = Math.max(0, q.t) / q.l, g = k < 0.16 ? 1 - (1 - k / 0.16) ** 3 : k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1; o.position.set(q.x, q.y + 0.1 * g, q.z); o.rotation.set(Math.cos(q.a) * q.k, 0, -Math.sin(q.a) * q.k); o.scale.setScalar(Math.max(0.0001, q.s * g)); } else o.scale.setScalar(0.0001); o.updateMatrix(); this.sh.setMatrixAt(i, o.matrix); }); this.sh.instanceMatrix.needsUpdate = true; this.sh.visible = on; }
    for (const s of this.st) if (s.visible) { s.t += dt; const k = s.t / 0.13; if (k >= 1) s.visible = false; else { const b = Math.min(s.size, 2.2 + s.size * 0.32); s.scale.setScalar(b * (0.55 + 0.65 * k)); s.material.opacity = (1 - k * k) * (s.size > 3 ? 0.72 : 0.9); } }
    for (let k = 0; k < this.N; k++) { const d = this.pd[k]; if (d.l <= 0) { this.ps[k] = 0; continue; } d.l -= dt; d.vy -= d.g * dt; this.pp[k * 3] += d.vx * dt; this.pp[k * 3 + 1] = Math.max(d.y, this.pp[k * 3 + 1] + d.vy * dt); this.pp[k * 3 + 2] += d.vz * dt; this.pv[k * 3] = d.vx; this.pv[k * 3 + 1] = d.vy; this.pv[k * 3 + 2] = d.vz; this.pc[k * 4 + 3] = Math.min(1, d.l / d.m * 1.6); this.ps[k] = d.s; }
    const put = (g, L) => { for (const a of L) g.attributes[a].needsUpdate = true; };
    let on = false; for (let k = 0; k < this.N; k++) if (this.ps[k]) { on = true; break; } if (on || this.points.visible) put(this.points.geometry, ['position', 'pc', 'ps', 'pv']); this.points.visible = on;
    on = false; for (let k = 0; k < this.D; k++) { const d = this.dd[k]; if (d.l <= 0) { this.ds[k * 2] = 0; continue; } on = true; d.l -= dt; const q = 1 - Math.max(0, d.l) / d.m, f = Math.exp(-2.2 * dt); d.vx *= f; d.vz *= f; this.dp[k * 3] += d.vx * dt; this.dp[k * 3 + 1] += d.vy * dt; this.dp[k * 3 + 2] += d.vz * dt; this.ds[k * 2] = d.s * (0.55 + q * 1.1); this.ds[k * 2 + 1] += d.w * dt; this.dc[k * 4 + 3] = d.al * Math.min(1, q * 9) * (1 - q); }
    if (on || this.dust.visible) put(this.dg, ['position', 'pc', 'ps']); this.dust.visible = on;
    for (let i = this.texts.length - 1; i >= 0; i--) if ((this.texts[i].t += dt) > this.texts[i].om) this.texts.splice(i, 1);
  }
}
Fx.c = new T.Color();
