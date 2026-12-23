// Karakter yüzeyleri: her malzeme türü (ten, kumaş, deri, metal, zincir, kürk, taş, kemik, saç, pul, ıslak deri) için
// kendi kabartma dokusu ve ışık tepkisi. Doku, modelin duruş öncesi konumuna üç yönden yansıtılır; açılım (UV) gerekmez.
import * as T from '../vendor/three.module.min.js';
import { KIND } from './geo.js';
const { sin, cos, min, max, floor, PI, abs, sqrt, hypot } = Math, N = 256, LAY = Object.keys(KIND).length;

// Kenarı dikişsiz gürültü
let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const lattice = (fx, fy) => { const g = Float32Array.from({ length: fx * fy }, rnd), s = (v) => v * v * (3 - 2 * v); return (u, v) => { const a = u * fx, b = v * fy, i = floor(a), j = floor(b), p = s(a - i), q = s(b - j), G = (x, y) => g[((y % fy) + fy) % fy * fx + ((x % fx) + fx) % fx]; return (G(i, j) * (1 - p) + G(i + 1, j) * p) * (1 - q) + (G(i, j + 1) * (1 - p) + G(i + 1, j + 1) * p) * q; }; };
// Dikişsiz hücre deseni: [en yakın, ikinci yakın, hücre değeri]
const cells = (n, jit = 0.85) => { const P = Array.from({ length: n * n }, () => [rnd() * jit + (1 - jit) / 2, rnd() * jit + (1 - jit) / 2, rnd()]); return (u, v) => { const a = u * n, b = v * n, i = floor(a), j = floor(b); let d1 = 9, d2 = 9, id = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const q = P[(((j + y) % n) + n) % n * n + (((i + x) % n) + n) % n], d = hypot(i + x + q[0] - a, j + y + q[1] - b); if (d < d1) { d2 = d1; d1 = d; id = q[2]; } else if (d < d2) d2 = d; } return [d1, d2, id]; }; };
const ss = (v, a, b) => { v = max(0, min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

// Her katman (u, v) için [yükseklik, renk çarpanı (0.5 etkisiz), pürüz farkı] döndürür
function layers() {
  const n4 = lattice(4, 4), n8 = lattice(8, 8), n16 = lattice(16, 16), n32 = lattice(32, 32), n64 = lattice(64, 64), sx = lattice(5, 90), sy = lattice(60, 6), sy2 = lattice(110, 10), sy3 = lattice(28, 3), c10 = cells(10), c22 = cells(22), c7 = cells(7), T2 = PI * 2;
  return {
    s: (u, v) => { const p = n64(u, v), b = n8(u, v); return [p * 0.06 + n16(u, v) * 0.12, 0.47 + b * 0.04 + n16(u, v) * 0.02, b * 0.3]; },
    c: (u, v) => { const a = u * 40, b = v * 40, o = (floor(a) + floor(b)) & 1, th = o ? abs(sin(a * PI)) : abs(sin(b * PI)), f = n4(u, v), g = n8(u, v); return [th * 0.05 + f * 1.8 + g * 0.8, 0.41 + th * 0.015 + f * 0.13 + g * 0.06 + n32(u, v) * 0.05, 0.6 + th * 0.2]; },
    l: (u, v) => { const [d1, d2] = c22(u, v), cr = ss(d2 - d1, 0.02, 0.22), w = n8(u, v), sc = ss(n16(v + 0.3, u), 0.72, 0.84); return [cr * 0.13 + w * 0.9 + sc * 0.2, 0.4 + cr * 0.02 + w * 0.13 + sc * 0.1, 0.3 + w * 0.5]; },
    m: (u, v) => { const [d1] = c10(u, v), br = sx(u, v), de = ss(d1, 0, 0.55), sp = ss(n8(u, v) * 0.6 + n32(u, v) * 0.4, 0.56, 0.72); return [de * 0.5 + br * 0.22 - sp * 0.12, 0.47 + br * 0.06 - sp * 0.07, 0.15 + br * 0.25 + sp * 0.5]; },
    z: (u, v) => { const r = 16, j = floor(v * r), a = (u * r + (j & 1) * 0.5) % 1 - 0.5, b = (v * r) % 1 - 0.5, d = hypot(a, b * 0.9), k = max(0, 1 - abs(d - 0.36) / 0.17); return [sqrt(k) * 1.5, 0.12 + sqrt(k) * 0.46, 0.2]; },
    f: (u, v) => { const w = u + sin(v * T2 * 2) * 0.012, a = sy(w, v), b = sy2(w, v), c = sy3(w, v); return [a * 1.1 + b * 0.5 + c * 1.1, 0.26 + a * 0.22 + b * 0.12 + c * 0.16, 0.7]; },
    r: (u, v) => { const [d1, d2, id] = c7(u, v), cr = ss(d2 - d1, 0, 0.12), g = n16(u, v), h = n64(u, v); return [cr * 1.1 + g * 1.2 + h * 0.4, 0.3 + cr * 0.12 + g * 0.1 + id * 0.08, 0.8]; },
    b: (u, v) => { const a = sy(u, v), p = ss(n32(u, v), 0.7, 0.85), c = n8(u, v); return [a * 0.45 - p * 0.5 + c * 0.5, 0.42 + a * 0.08 - p * 0.14 + c * 0.05, 0.35]; },
    h: (u, v) => { const w = u + sin(v * T2) * 0.02, a = sy(w, v), b = sy2(w, v), c = sy3(w, v); return [a * 0.9 + b * 0.5 + c * 1.6, 0.27 + a * 0.16 + b * 0.16 + c * 0.16, 0.3 + b * 0.3]; },
    k: (u, v) => { const r = 11, j = floor(v * r), a = ((u * r + (j & 1) * 0.5) % 1) - 0.5, b = (v * r) % 1, d = hypot(a * 1.1, b * 0.8), e = ss(d, 0.62, 0.3); return [e * 1.1 + (1 - b) * 0.5, 0.3 + e * 0.17 + n8(u, v) * 0.09, 0.15]; },
    w: (u, v) => { const [d1, , id] = c10(u, v), wa = ss(d1, 0.42 * (0.5 + id * 0.7), 0.02); return [wa * 1.4 + n16(u, v) * 0.7, 0.38 + wa * 0.13 + n8(u, v) * 0.13, 0.05]; },
  };
}
const REP = { s: 2.4, c: 3.2, l: 5, m: 2.2, z: 5, f: 2.6, r: 1.7, b: 3, h: 3.4, k: 3.4, w: 2.2 }, BUMP = { s: 0.35, c: 0.75, l: 0.55, m: 0.32, z: 1, f: 1, r: 1.3, b: 0.6, h: 0.9, k: 0.9, w: 0.8 };
export const skinTex = (() => {
  const L = layers(), D = new Uint8Array(N * N * 4 * LAY), H = new Float32Array(N * N), at = (i, j) => H[((j + N) % N) * N + (i + N) % N];
  for (const k in KIND) {
    const f = L[k], o = KIND[k] * N * N * 4; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = f(i / N, j / N), a = j * N + i; H[a] = q[0]; D[o + a * 4 + 2] = 255 * max(0, min(1, q[1])); D[o + a * 4 + 3] = 255 * max(0, min(1, q[2])); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = o + (j * N + i) * 4; D[a] = max(0, min(255, 128 + (at(i + 1, j) - at(i - 1, j)) * 260 * BUMP[k])); D[a + 1] = max(0, min(255, 128 + (at(i, j + 1) - at(i, j - 1)) * 260 * BUMP[k])); }
  }
  const t = new T.DataArrayTexture(D, N, N, LAY); t.format = T.RGBAFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();
const arr = (o) => `float[${LAY}](${Object.keys(KIND).map((k) => o[k].toFixed(3)).join()})`;
// ro: pürüz, sp: parlama gücü, en: çevre yansıması, ri: kenar ışığı, sh: kumaş ve kürkte kadifemsi parıltı
const RO = { s: 0.5, c: 0.85, l: 0.42, m: 0.34, z: 0.3, f: 0.75, r: 0.8, b: 0.5, h: 0.4, k: 0.3, w: 0.16 }, SP = { s: 0.22, c: 0.05, l: 0.3, m: 0.9, z: 0.9, f: 0.1, r: 0.12, b: 0.25, h: 0.22, k: 0.5, w: 1.1 }, SH = { s: 0.1, c: 0.32, l: 0.08, m: 0, z: 0, f: 0.42, r: 0.08, b: 0.1, h: 0.1, k: 0.12, w: 0.2 };

export function skinShader(s, U) {
  s.uniforms.uSk = { value: skinTex }; s.uniforms.uUp = U.up; s.uniforms.uSky = U.sky;
  s.vertexShader = 'attribute vec4 kd;varying vec3 vBp,vBn;varying float vCu;varying vec2 vSt;flat varying float vKi;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBp=position;vBn=normal;vCu=kd.y/255.;vKi=kd.x;vSt=kd.zw/255.;');
  s.fragmentShader = `precision highp sampler2DArray;uniform sampler2DArray uSk;uniform vec3 uUp,uSky;varying vec3 vBp,vBn;varying float vCu;varying vec2 vSt;flat varying float vKi;
    const float kRep[${LAY}]=${arr(REP)};const float kRo[${LAY}]=${arr(RO)};const float kSp[${LAY}]=${arr(SP)};const float kSh[${LAY}]=${arr(SH)};\n` + s.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
      int ki=int(vKi+.5);float glowK=step(1.5,vColor.a);vec3 bw=pow(abs(normalize(vBn)),vec3(5.));bw/=bw.x+bw.y+bw.z;vec3 bp=vBp*kRep[ki];
      vec4 tx=texture(uSk,vec3(bp.zy,vKi)),ty=texture(uSk,vec3(bp.xz,vKi)),tz=texture(uSk,vec3(bp.xy,vKi)),tt=tx*bw.x+ty*bw.y+tz*bw.z;
      if(vSt.x>.002){ vec2 su=vec2(vSt.x*.42+floor(vBp.x*9.)*.0,vSt.y*.35);tt=mix(tt,texture(uSk,vec3(su,vKi)),.9);tx=ty=tz=vec4(.5,.5,tt.zw); } // tutam boyunca uzanan teller
      vec3 bg=vec3(0.,tx.y-.5,tx.x-.5)*bw.x+vec3(ty.x-.5,0.,ty.y-.5)*bw.y+vec3(tz.x-.5,tz.y-.5,0.)*bw.z;
      float edge=smoothstep(.54,.8,vCu),dent=smoothstep(.5,.2,vCu),isM=step(2.5,vKi)*step(vKi,4.5);
      if(glowK<.5){diffuseColor.rgb*=mix(1.,tt.z*2.,.95)*(1.-dent*(ki==0?.25:.62));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.55+.035,edge*(isM>.5?.55:ki==2?.4:ki==0?.08:.24));
      // Boyama parlaklığı yerine kullanılmış malzeme: metal koyulaşır ve kir tutar, kumaş solar
      float gr=texture(uSk,vec3(vBp.xy*.7+vBp.z*.5,6.)).z*.6+texture(uSk,vec3(vBp.zy*1.9,2.)).z*.9;float lu=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lu)*vec3(1.03,1.,.95),isM>.5?.26:ki==0?.0:.2)*mix(1.,isM>.5?.5:.78,ki==0?0.:1.)*mix(1.,.45+gr,ki==0?.15:.75);}`)
    .replace('#include <normal_fragment_maps>', `{ vec3 pv=-vViewPosition,sX=dFdx(pv),sY=dFdy(pv),aX=dFdx(vBp),aY=dFdy(vBp),R1=cross(sY,normal),R2=cross(normal,sX);float dt=dot(sX,R1),fw=1./(1.+3500.*dot(aX,aX));
      vec2 dh=vec2(dot(bg,aX),dot(bg,aY))*.95*fw*(1.-glowK);normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*R1+dh.y*R2)); }`)
    .replace('#include <opaque_fragment>', `
    { vec3 V=normalize(vViewPosition),Nn=normal;float nv=max(dot(Nn,V),0.),up=dot(Nn,uUp),mt=clamp(vColor.a,0.,1.)*(1.-glowK);mt=max(mt,isM*.5);
      float ro=clamp(kRo[ki]+(tt.w-.4)*.35,.08,1.),fr=pow(1.-nv,4.);vec3 sky=uSky*1.1+vec3(.12,.15,.2),gnd=vec3(.2,.17,.11);
      // Metal: ufuk çizgisi belirgin, sahte ama kararlı çevre yansıması
      vec3 Rr=reflect(-V,Nn);float ry=dot(Rr,uUp),sf=mix(.12,.75,ro);vec3 env=mix(gnd,sky*1.15,smoothstep(-sf,sf,ry-.05))+vec3(1.,.95,.85)*.5*smoothstep(sf,0.,abs(ry-.28))*(1.-ro*.7);
      vec3 base=diffuseColor.rgb;outgoingLight=mix(outgoingLight,outgoingLight*.42+base*env*.95,mt);
      // Kameradan yumuşak dolgu: yüz ve göğüs gölgede kalsa da biçim okunur
      #if NUM_DIR_LIGHTS > 0
      { float rl=dot(Nn,directionalLights[0].direction);outgoingLight*=mix(mix(vec3(.74,.78,.9),vec3(1.06,1.04,1.),smoothstep(-.12,.3,rl)),vec3(1.),mt*.5); } // ışık ve gölge sınırı belirgin
      #endif
      float fl=max(dot(Nn,normalize(V+uUp*.55)),0.);outgoingLight+=base*vec3(1.,.97,.93)*fl*fl*.26*(1.-mt*.4);
      #if NUM_DIR_LIGHTS > 0
      vec3 L=directionalLights[0].direction,Hh=normalize(L+V);float nl=dot(Nn,L),nh=max(dot(Nn,Hh),0.),pw=2./(ro*ro*ro+.004);
      outgoingLight+=mix(vec3(1.,.93,.8),base*2.2,mt*.7)*directionalLights[0].color*pow(nh,pw)*kSp[ki]*(pw+8.)*.012*smoothstep(-.1,.25,nl)*(.4+.6*vCu*1.4);
      if(ki==0)outgoingLight+=base*vec3(.62,.16,.08)*smoothstep(-.45,.1,nl)*smoothstep(.55,.05,nl)*.28; // ışık tenin içinden süzülür
      #endif
      float rim=pow(1.-nv,2.6);outgoingLight+=(sky*.55+base*.7)*rim*kSh[ki]+vec3(1.,.88,.64)*rim*smoothstep(-.1,.7,up)*.42*(1.-glowK);outgoingLight+=sky*fr*mt*.5;
      if(glowK>.5){ outgoingLight=vColor.rgb*(.72+.95*nv*nv)+vColor.rgb*vColor.rgb*.35+vec3(.9)*pow(max(dot(reflect(-V,Nn),normalize(uUp+vec3(.25,0.,.2))),0.),14.)*.6+vColor.rgb*pow(1.-nv,3.)*.8; } }
    #include <opaque_fragment>`);
}

// Hazır dokulu modeller: renk dokudan gelir. Metal, dokunun doygunluğundan ve parlaklığından anlaşılır; kabartma dokunun açıklık farkından çıkar.
// Kumaş boyası: savaşçının zeytin rengi kumaşı (deri: göğüs ve etekteki koyu deri de) seçilen renge döner.
// dye: { value: Vector4(renk, güç) }, box: Vector2(boyun yüksekliği, deri payı)
export function dyeShader(s, dye, box, key) {
  s.uniforms.uDy = dye; s.uniforms.uDb = { value: box }; s.vertexShader = 'varying vec2 vDy;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvDy = position.xy;'); if (key) s.uniforms.uDk = { value: key };
  s.fragmentShader = 'uniform vec4 uDy;uniform vec2 uDb;varying vec2 vDy;\n' + (key ? 'uniform vec3 uDk;\n' : '') + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    if (uDy.a > .01) { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(.3, .59, .11)), ${key ? `ml = dot(uDk, vec3(.3, .59, .11)), k = smoothstep(.17, .09, distance(c / (c.r + c.g + c.b + .004), uDk / (uDk.r + uDk.g + uDk.b))) * smoothstep(ml * 5., ml * 2.4, l); l *= clamp(.11 / ml, .8, 2.6);`
    : `q = c.g / (c.r + .002), k = smoothstep(.75, .84, q) * smoothstep(1.02, .9, c.b / (c.g + .002)); k = max(k, uDb.y * smoothstep(.76, .68, q) * smoothstep(.2, .1, l) * smoothstep(.34, .27, abs(vDy.x)));`}
      diffuseColor.rgb = mix(c, uDy.rgb * l * (1.9 + uDb.y) + c * .1, k * smoothstep(uDb.x + .01, uDb.x - .03, vDy.y) * uDy.a); }`);
}
export function modelShader(s, lava, own) {
  s.uniforms.uUp = SU.up; s.uniforms.uSky = SU.sky; s.uniforms.uT = SU.t;
  if (own) s.vertexShader = 'attribute vec2 aM;varying vec2 vM;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;');
  s.fragmentShader = (own ? 'varying vec2 vM;' : '') + 'uniform vec3 uUp,uSky;uniform float uT;\n' + s.fragmentShader
    .replace('#include <normal_fragment_maps>', `vec3 tc=diffuseColor.rgb;float lu=dot(tc,vec3(.3,.59,.11)),mx=max(tc.r,max(tc.g,tc.b)),mn=min(tc.r,min(tc.g,tc.b)),sa=(mx-mn)/(mx+.02),mt=${own ? 'vM.x*smoothstep(.55,.2,sa)' : 'smoothstep(.42,.12,sa)*smoothstep(.02,.12,lu)'};
      { vec3 pv=-vViewPosition,sX=dFdx(pv),sY=dFdy(pv);${own ? 'vec3 gN=normalize(cross(sX,sY)),gV=normalize(vViewPosition);normal=normalize(mix(normal,gN,smoothstep(.2,.65,dot(gN,gV)-dot(normal,gV))));' : ''}vec3 R1=cross(sY,normal),R2=cross(normal,sX);float dt=dot(sX,R1),h=sqrt(lu);vec2 dh=clamp(vec2(dFdx(h),dFdy(h)),-.12,.12)*.010*clamp(1.6-length(sX)*180.,0.,1.);normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*R1+dh.y*R2)); }`)
    .replace('#include <opaque_fragment>', `
    { vec3 V=normalize(vViewPosition),Nn=normal,base=diffuseColor.rgb;float nv=max(dot(Nn,V),0.),up=dot(Nn,uUp),ro=mix(.62,.36,mt),fr=pow(1.-nv,4.);vec3 sky=uSky*1.1+vec3(.12,.15,.2),gnd=vec3(.2,.17,.11);
      vec3 Rr=reflect(-V,Nn);float ry=dot(Rr,uUp),sf=mix(.12,.75,ro);vec3 env=mix(gnd,sky*1.15,smoothstep(-sf,sf,ry-.05));outgoingLight=mix(outgoingLight,outgoingLight*.72+base*env*.8,mt*.8);
      #if NUM_DIR_LIGHTS > 0
      vec3 L=directionalLights[0].direction,Hh=normalize(L+V);float nl=dot(Nn,L),nh=max(dot(Nn,Hh),0.),pw=2./(ro*ro*ro+.004);
      outgoingLight*=mix(vec3(.8,.83,.92),vec3(1.05,1.03,1.),smoothstep(-.12,.3,nl));
      outgoingLight+=mix(vec3(1.,.93,.8)*.10,vec3(1.,.95,.88)*(.25+lu*1.6),mt)*directionalLights[0].color*pow(nh,pw)*(pw+8.)*.012*smoothstep(-.1,.25,nl);
      #endif
      float fl=max(dot(Nn,normalize(V+uUp*.55)),0.);outgoingLight+=base*vec3(1.,.97,.93)*fl*fl*.32;
      float rim=pow(1.-nv,2.6);outgoingLight+=(sky*.5+base*.6)*rim*.16+vec3(1.,.88,.64)*rim*smoothstep(-.1,.7,up)*.34+sky*fr*mt*.35;
      ${own ? 'outgoingLight+=tc*vM.y*(1.5+.35*sin(uT*2.3+vViewPosition.y*3.));' : ''}${lava ? 'float hot=smoothstep(.45,.75,sa)*smoothstep(.22,.6,tc.r)*smoothstep(.04,.2,tc.r-tc.b);outgoingLight+=tc*vec3(1.9,1.15,.7)*hot*(1.5+.5*sin(uT*2.3+vViewPosition.y*3.));' : ''} }
    #include <opaque_fragment>`);
}
const SU = {}; export const linkSkin = (U) => Object.assign(SU, U);
