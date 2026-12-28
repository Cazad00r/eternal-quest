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
void main(){float r=length(p),a=atan(p.x,p.y),al=0.,gn=1.;vec3 col=c;
 if(kind<2.5){float d,f,e;
  if(kind<.5){d=r;f=r;e=(1.-d)*sz.x;}
  else if(kind<1.5){d=max(r,1.+(abs(a)-ang)*r*.9);f=r;if(abs(a)>ang)discard;e=min((1.-r)*sz.x,(ang-abs(a))*r*sz.x);}
  else{f=p.y*.5+.5;e=min((1.-abs(p.x))*sz.x,(1.-abs(p.y))*sz.y);d=0.;}
  if(d>1.)discard;
  float nz=.5+.5*sin(p.x*sz.x*3.1+sin(p.y*sz.y*2.3)*1.6);al=.20+.05*nz+.30*smoothstep(.75,0.,e);if(f<k)al+=.20+.06*nz;al+=.40*smoothstep(.06,0.,abs(f-k));
  float ed=smoothstep(.13,.06,e),pu=.8+.2*sin(k*26.);al=mix(al,.98,ed);col=mix(mix(c,vec3(1.,.42,.06),smoothstep(.7,.05,e)*.75),vec3(1.,.86,.52),ed*.85*pu);
 }else if(kind<3.5){float s=a*dir/ang;if(abs(s)>1.||r>1.)discard;float h=mix(-1.,2.3,pow(k,.62)),tail=smoothstep(h-mix(1.5,2.3,pw),h-.1,s)*step(s,h),mid=1.-s*s;
  // Üç kat: gürültüyle yırtılan gövde, ince parlak ağız, öndeki kor. Işık yalnız ağızda ve önde yanar
  vec2 nq=vec2(a*dir*.62-k*.9,r*1.35);float n=texture2D(uD,nq*.55).r*.62+texture2D(uD,nq*vec2(1.5,.7)+.37).b*.38,inn=mix(.76,.42,mid*(.6+.4*pw)),q=clamp((r-inn)/(1.-inn),0.,1.);
  float yr=smoothstep(.30,.62,n+q*.34-.16-(1.-tail)*.42-k*.22),uc=smoothstep(0.,.3,mid),rim=smoothstep(.875,.955,r)*smoothstep(1.,.972,r)*tail*uc,bas=exp(-pow((s-h)*(5.-2.*pw),2.))*smoothstep(.45,.95,r)*step(s,h)*uc;
  al=clamp(q*q*yr*tail*(.6+.4*pw)+rim+bas*.55,0.,1.);vec3 ic=mix(c,vec3(1.,.36,.05),pw*.3);col=mix(ic*ic*.8+ic*.12,ic,smoothstep(.08,.7,q));col=mix(col,mix(ic,vec3(1.),.7),clamp(rim+bas*.55+pow(q,7.)*.4,0.,1.));gn=1.+rim*1.5+bas*.8;
 }else if(kind>5.5){float R=r,t=ang,g=0.;al=0.;float a2=a+t*.7,a3=a-t*1.1;
  g+=smoothstep(.015,.003,abs(R-.94))+smoothstep(.010,.002,abs(R-.80))*.8+smoothstep(.009,.002,abs(R-.46))*.8;
  float c1=floor(a2*3.8197),u=fract(a2*3.8197)-.5,v=(R-.87)/.055,rn=fract(sin(c1*37.7)*91.3);if(abs(v)<1.){vec2 z=vec2(u*3.2,v);g+=(smoothstep(.2,.08,abs(z.x))*step(.25,rn)+smoothstep(.2,.08,abs(z.y-z.x*(rn-.5)*3.))*step(abs(z.x),.75)+smoothstep(.2,.08,abs(z.y+.55))*step(abs(z.x),.6)*step(.55,rn))*.8;}
  vec2 w=vec2(sin(a3),cos(a3))*R;for(int i=0;i<2;i++){float o2=float(i)*1.0472;float m=-9.;for(int j=0;j<3;j++){float b2=o2+float(j)*2.0944;m=max(m,dot(w,vec2(sin(b2),cos(b2))));}g+=smoothstep(.010,.002,abs(m-.395))*.7;}
  float op=smoothstep(0.,.18,k)*smoothstep(1.,.62,k);g*=1.+1.3*pow(.5+.5*cos(a-t*2.6),10.);gn=1.35;al=clamp(g,0.,1.)*op+(smoothstep(.95,.2,R)*.16+smoothstep(.10,.0,abs(R-.94))*.22)*op;if(R>1.||R>smoothstep(0.,.22,k)*1.02)al=0.;col=mix(c,vec3(.93,.78,1.),clamp(g,0.,1.)*.45);
 }else if(kind>4.5){float n=.5+.5*sin(a*7.+sin(a*3.+ang*9.)*2.3+ang*40.),cr=smoothstep(.028,.008,abs(fract(a*1.1141+ang+sin(r*11.+ang*20.)*.06+sin(r*27.+a*2.)*.025)-.5)*r)*smoothstep(.95,.3,r+n*.3);float kz=cr*pw*smoothstep(.42,.0,k)+pw*.16*smoothstep(.6,.0,r)*smoothstep(.16,.0,k);al=max((smoothstep(.85,.05,r+n*.3)*.34+cr*.55)*(1.-smoothstep(.55,1.,k)),clamp(kz,0.,1.));col=mix(vec3(.05,.036,.026),c*2.2+.12,clamp(kz*1.3,0.,1.));
 }else{float n=texture2D(uD,vec2(a*.75+ang*3.,r*.9-k*.5)).r,b=smoothstep(k-.36,k,r)*step(r,k),e=smoothstep(.045,.004,abs(r-k*.975))*step(r,1.),i2=smoothstep(.03,.0,abs(r-k*.7))*.4,is=pow(.5+.5*sin(a*19.+n*9.),5.);al=(b*b*(.18+.75*n)+b*is*.45+e*.95+i2)*(1.-k)*sqrt(1.-k)*1.05;col=mix(c,vec3(1.),clamp(e*.6+is*b*.2,0.,1.));gn=1.1+e*1.1;}
 gl_FragColor=vec4(col,clamp(al,0.,1.)*o);
 #include <colorspace_fragment>
 if(kind>2.5&&(kind<4.5||kind>5.5))gl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a*gn*(kind>5.5?.62:1.),gl_FragColor.a*(kind>5.5?.5:kind<3.5?.5:.25));
}`;
const RED = new T.Color('#ff2f1c'), hyp = Math.hypot;
const star = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); const g = x.createRadialGradient(0, 0, 0, 0, 0, 42); g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); x.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { x.save(); x.rotate(i * 0.698 + (i % 2) * 0.2); const l = i % 3 ? 40 : 63; x.beginPath(); x.moveTo(0, -4.5); x.lineTo(l, 0); x.lineTo(0, 4.5); x.fill(); x.restore(); } return new T.CanvasTexture(c); };

export class Fx {
  constructor(scene, maps, H) {
    this.scene = scene; this.live = []; this.pool = []; this.q = 1; this.texts = []; this.H = H; this.uH = { value: maps.hTex }; this.vs = vs(maps);
    const N = (this.N = 460);
    this.pp = new Float32Array(N * 3); this.pc = new Float32Array(N * 4); this.ps = new Float32Array(N); this.pv = new Float32Array(N * 3); this.pd = Array.from({ length: N }, () => ({ l: 0, m: 1, vx: 0.1, vz: 0.1, vy: 0.1, g: 0.1, s: 0.1, y: 0.1 })); this.pi = 0;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.pp, 3)); g.setAttribute('pc', new T.BufferAttribute(this.pc, 4)); g.setAttribute('ps', new T.BufferAttribute(this.ps, 1)); g.setAttribute('pv', new T.BufferAttribute(this.pv, 3)); for (const k in g.attributes) g.attributes[k].setUsage(T.DynamicDrawUsage);
    this.mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { h: { value: 800 } },
      // Hızlı parçacıklar uçtukları yöne uzar
      vertexShader: 'attribute vec4 pc;attribute float ps;attribute vec3 pv;uniform float h;varying vec4 c;varying vec3 d;void main(){c=pc;vec4 m=modelViewMatrix*vec4(position,1.);vec2 v=(modelViewMatrix*vec4(pv,0.)).xy;float s=length(v),st=smoothstep(1.8,7.,s)*2.2;d=vec3(s>.01?v/s:vec2(1.,0.),1.+st);gl_PointSize=ps*h/-m.z*(1.+st);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying vec4 c;varying vec3 d;void main(){vec2 q=(gl_PointCoord-.5)*2.;q.y=-q.y;q=vec2(dot(q,d.xy),dot(q,vec2(-d.y,d.x))*d.z*(1.+(d.z-1.)*.35));float r=length(q);if(r>1.)discard;float k=1.-r;float ck=k*k*k;gl_FragColor=vec4(c.rgb*(1.05+(d.z-1.)*.5+ck*1.3)+ck*.55,c.a*k*(1.4-.4*r));}' });
    this.points = new T.Points(g, this.mat); this.points.frustumCulled = false; scene.add(this.points);
    // Toz ve duman: ışığı örten yumuşak bulutçuklar
    const D = (this.D = 90); this.dp = new Float32Array(D * 3); this.dc = new Float32Array(D * 4); this.ds = new Float32Array(D * 2); this.dd = Array.from({ length: D }, () => ({ l: 0, m: 1, vx: 0.1, vz: 0.1, vy: 0.1, s: 0.1, al: 0.1, w: 0.1 })); this.di = 0; const dg = (this.dg = new T.BufferGeometry());
    dg.setAttribute('position', new T.BufferAttribute(this.dp, 3)); dg.setAttribute('pc', new T.BufferAttribute(this.dc, 4)); dg.setAttribute('ps', new T.BufferAttribute(this.ds, 2)); for (const k in dg.attributes) dg.attributes[k].setUsage(T.DynamicDrawUsage);
    this.dust = new T.Points(dg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: this.mat.uniforms.h, uD: uni.detail },
      vertexShader: 'attribute vec4 pc;attribute vec2 ps;uniform float h;varying vec4 c;varying float a;void main(){c=pc;a=ps.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(ps.x*h/-m.z,300.);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'uniform sampler2D uD;varying vec4 c;varying float a;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;if(r>1.)discard;float s=sin(a),k=cos(a);q=mat2(k,s,-s,k)*q;float n=texture2D(uD,q*.42+a*.37).r,al=smoothstep(.0,.55,(1.-r)*(.35+n*1.1));gl_FragColor=vec4(c.rgb*(.72+.5*n-q.y*.0),c.a*al);\n#include <colorspace_fragment>\n}' }));
    this.dust.frustumCulled = false; this.dust.renderOrder = 2; scene.add(this.dust);
    // Çarpma parıltıları
    const tx = star(); this.st = Array.from({ length: 10 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: tx, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, transparent: true })); s.visible = false; s.renderOrder = 5; s.t = 9; scene.add(s); return s; }); this.si = 0;
    // Kristal kıymıkları: tek çizimde 40 adet
    const sg = new T.OctahedronGeometry(1, 0); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * 0.2, y > 0 ? y * 0.95 : y * 0.35, p.getZ(i) * 0.2); } sg.computeVertexNormals(); }
    this.sh = new T.InstancedMesh(sg, new T.MeshLambertMaterial({ color: '#9a5bff', emissive: '#5a1fd0', emissiveIntensity: 0.55, transparent: true, opacity: 0.93 }), 40);
    // Kristal: dibi koyu, ucu parlak; kenarlarda ışık kırılır, yüzeyde ince damarlar
    this.sh.material.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;'); s.fragmentShader = 'varying vec3 vL;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); float fr = pow(1. - abs(dot(normalize(vViewPosition), fn)), 2.2), hg = smoothstep(-.1, 1., vL.y), vn = smoothstep(.93, 1., sin(vL.y * 17. + vL.x * 31. + vL.z * 23.)); outgoingLight = outgoingLight * (.42 + hg * .85 + fn.x * .28 + fn.y * .3) + vec3(1.) * (fr * .85 + vn * .4 * hg + pow(hg, 6.) * .9) * mix(vec3(1.), emissive * 2.2 + .25, .55); diffuseColor.a = mix(.72, 1., fr);\n#include <opaque_fragment>'); }; this.sh.material.customProgramCacheKey = () => 'kristal'; this.sh.frustumCulled = false; this.sh.visible = false; this.shd = Array.from({ length: 40 }, () => ({ l: 0, t: 1 })); this.shi = 0; this.shc = new T.Color(); this.sho = new T.Object3D(); scene.add(this.sh);
    // Silah ucunun bıraktığı şerit
    const M = (this.M = 34); this.tp = new Float32Array(M * 6); this.ta = new Float32Array(M * 2); this.tl = []; const tg = new T.BufferGeometry(), ix = []; for (let i = 0; i < M - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    tg.setAttribute('position', new T.BufferAttribute(this.tp, 3)); tg.setAttribute('al', new T.BufferAttribute(this.ta, 1)); tg.setIndex(ix); this.tc = { value: new T.Color() };
    this.tr = new T.Mesh(tg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { c: this.tc, uD: uni.detail, t: uni.t }, vertexShader: 'attribute float al;varying float a,e,g;void main(){a=al;g=float(gl_VertexID/2);e=mod(float(gl_VertexID),2.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform sampler2D uD;uniform float t;varying float a,e,g;void main(){float n=texture2D(uD,vec2(g*.034-t*.7,e*.55)).r,uz=smoothstep(.86,.97,e),k=a*a*clamp(smoothstep(.1,1.,e)*smoothstep(.28,.62,n+a*.45-.12)+uz*a,0.,1.);vec3 q=mix(c*c+c*.15,c,smoothstep(.3,.8,e));gl_FragColor=vec4(mix(q,mix(c,vec3(1.),.75),uz)*(1.+uz*1.6*a),k*.9);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a,gl_FragColor.a*.5);}' })); this.tr.frustumCulled = false; this.tr.renderOrder = 4; scene.add(this.tr);
  }
  // a: kabza, b: uç (Vector3); on false olunca şerit söner
  trail(on, a, b, color, dt) {
    const L = this.tl; for (const q of L) q[6] -= dt * 5; while (L.length && L[L.length - 1][6] <= 0) L.pop(); if (on) { this.tc.value.set(color); L.unshift([a.x, a.y, a.z, b.x, b.y, b.z, 1]); if (L.length > 16) L.pop(); }
    this.tr.visible = L.length > 1; if (!this.tr.visible) return; // Az karede de yay gibi görünsün: örnekler arası eğriyle doldurulur
    const n = L.length - 1; for (let i = 0; i < this.M; i++) { const u = i / (this.M - 1) * n, k = Math.min(n - 1, u | 0), t = u - k, A = L[Math.max(0, k - 1)], B = L[k], C = L[k + 1], D = L[Math.min(n, k + 2)]; for (let j = 0; j < 6; j++) this.tp[i * 6 + j] = 0.5 * (2 * B[j] + (C[j] - A[j]) * t + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t * t + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t * t * t); this.ta[i * 2] = this.ta[i * 2 + 1] = Math.max(0, B[6] + (C[6] - B[6]) * t) * (1 - (i / (this.M - 1)) ** 3); } this.tr.geometry.attributes.position.needsUpdate = this.tr.geometry.attributes.al.needsUpdate = true;
  }
  flash(x, y, z, color, size = 1.6) { const s = this.st[this.si = (this.si + 1) % this.st.length]; s.position.set(x, this.H(x, z) + y, z); s.material.color.set(color); s.material.rotation = Math.random() * 6; s.size = size; s.t = 0; s.visible = true; this.iz(x, z, color); if (size >= 3 && this.q > 0.5) this.patlama?.(x, this.H(x, z) + y, z, color, size); this.lit?.(x, this.H(x, z) + y + 0.5, z, color, size); }
  // Son büyünün rengi: aynı yerde açılan yerdeki çatlak o renkle kızarıp soğur
  iz(x, z, c) { const q = (this.sr ??= { x: 0, z: 0, c: '', t: -9 }); q.x = x; q.z = z; q.c = c; q.t = uni.t.value; }
  quad(kind, x, z, y, sx, sz, rot, color, dur, o = {}) {
    let m = this.pool.pop();
    if (!m) { m = new T.Mesh(quad, new T.ShaderMaterial({ vertexShader: this.vs, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uD: uni.detail, uH: this.uH, flat_: { value: 0 }, kind: { value: 0 }, ang: { value: 1 }, k: { value: 0 }, o: { value: 1 }, sz: { value: new T.Vector2() }, dir: { value: 1 }, pw: { value: 0 }, c: { value: new T.Color() } } })); m.frustumCulled = false; this.scene.add(m); }
    const u = m.material.uniforms; u.kind.value = kind; u.flat_.value = kind === 3 ? 1 : 0; u.ang.value = o.ang ?? 3.15; u.k.value = 0; u.o.value = 1; u.sz.value.set(sx, sz); u.dir.value = o.dir ?? 1; u.pw.value = o.pw ?? 0; u.c.value.set(color);
    { const q = m.material, pre = kind > 2 && kind !== 5; q.blending = pre ? T.CustomBlending : T.NormalBlending; q.blendSrc = T.OneFactor; q.blendDst = T.OneMinusSrcAlphaFactor; } m.position.set(x, this.H(x, z) + y, z); m.rotation.set(o.tilt ?? 0, rot, 0, 'YXZ'); m.scale.set(sx, 1, sz); m.visible = true; m.renderOrder = kind === 5 ? 0 : kind > 2 ? 3 : 1;
    const e = { m, t: 0, dur, u }; this.live.push(e); return e;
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
  ring(x, z, r, color, dur = 0.45) { if (this.disi(x, z, r)) return; for (const e of this.live) if (e.u.kind.value === 4 && e.t < 0.05 && Math.abs(e.m.position.x - x) + Math.abs(e.m.position.z - z) < 0.6 && Math.abs(e.u.sz.value.x - r) < r * 0.35) return; if (color !== '#cfe9ea') this.iz(x, z, color); this.quad(4, x, z, 0.12, r, r, 0, color, dur, { ang: Math.random() }); }
  // Yerde kalan çatlak ve is izi
  scar(x, z, r, dur = 4) { if (this.disi(x, z, r) || this.live.some((e) => e.u.kind.value === 5 && Math.abs(e.m.position.x - x) + Math.abs(e.m.position.z - z) < r * 0.6 && e.u.sz.value.x >= r * 0.8 && e.t < e.dur * 0.5)) return; if (this.q <= 0.5) return; const s = this.sr, b = s && uni.t.value - s.t < 0.5 && Math.hypot(s.x - x, s.z - z) < r + 2; this.quad(5, x, z, 0.06, r, r, 0, b ? s.c : '#ff7a2a', dur, { ang: Math.random(), pw: b ? 1 : 0.45 }); }
  end(e) { e.t = 1e9; }
  // Üst üste binen saydam çizimleri sınırlar. Görüşün dışındaki efekt hiç doğmaz; kalabalıkta toz ve duman seyrelir,
  // aynı yerde aynı anda açılan halkalar tek halka olur. Uyarı işaretleri ve kılıç izleri hiçbir zaman eksiltilmez
  gor(x, z, w, d, dt) { this.gx = x; this.gz = z; this.gw = (d + 6) * w + 5; this.gd = d; let a = 0; for (let k = 0; k < this.D; k++) if (this.dd[k].l > 0) a += this.ds[k * 2] ** 2; for (const e of this.live) if (e.u.kind.value > 3) a += e.u.sz.value.x * e.u.sz.value.y * 0.35; this.yuk = (this.yuk || 0) + (a - (this.yuk || 0)) * Math.min(1, dt * 6); }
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
    const L = this.texts; if (L.length > 26) L.shift(); const oz = OMUR[st], soz = !oz || !/^[-+]?\d+$/.test(s); let kat = 0; if (soz) for (const t of L) if (t.soz && t.t < 0.45 && Math.abs(t.x - x) + Math.abs(t.z - z) < 1.2 && Math.abs(t.y0 - y) < 0.35) kat++;
    L.push({ x: soz ? x : x + (Math.random() - 0.5) * 0.5, y: y + this.H(x, z), y0: y, z, s: String(s), st, size, t: 0, om: oz || 0.95, kat: Math.min(3, kat), soz, rot: Math.random() * 6, dx: (soz ? 0 : (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 26)), ...o });
  }
  update(dt) {
    for (let i = this.live.length - 1; i >= 0; i--) { const e = this.live[i]; e.t += dt; const k = e.t / e.dur; if (k >= 1) { e.m.visible = false; this.pool.push(e.m); this.live.splice(i, 1); continue; } e.u.k.value = k; if (e.spin) e.u.ang.value += dt * e.spin; if (e.u.kind.value === 3) e.u.o.value = 1 - Math.max(0, k - 0.6) * 2.4; }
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
