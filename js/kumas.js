// Yeni karakterlerin yüzeyleri. Zırh takımı ayrıntısını on malzemelik bir dizi kaplamadan (doku/zirh.webp), rengini köşelerden alır;
// metal çevreyi yansıtır, deri aşınır, kir girintilerde toplanır. Baş ve saç kendi kaplamasını kullanır.
import * as T from '../vendor/three.module.min.js';
import { uni } from './models.js';
// Katman sırası dosyadakiyle aynıdır
export const KAT = { celik: 0, eskicelik: 1, pirinc: 2, deri: 3, koyuderi: 4, kumas: 5, yun: 6, kapitone: 7, zincir: 8, ten: 9 };
const N = 10, KU = [3.2, 3, 5, 3.4, 4, 5, 6, 3.2, 11, 5], KN = [0.11, 0.1, 0.16, 0.42, 0.55, 0.75, 0.8, 1, 1.1, 0.3], KS = [0, 0, 0, 0.05, 0.03, 0.4, 0.45, 0.25, 0, 0.05], dz = (a) => `float[${N}](${a.map((v) => v.toFixed(3)).join()})`;
const uZ = { value: null }, uE = { value: null }, uO = { value: null }, resim = (u) => new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => no(new Error(u)); m.src = u; });
const piksel = (m, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
export async function ekDoku(yeniden) {
  if (uZ.value && !yeniden) return; const [z, e, w] = await Promise.all([resim('doku/zirh.webp'), resim('doku/cevre.png'), resim('doku/isleme.webp')]), S = z.width / 4, o = new Uint8Array(S * S * 4 * N), p = piksel(z, z.width, z.height);
  for (let l = 0, q = 0; l < N; l++) for (let j = 0; j < S; j++) { const r = (l * S + j) * S * 4; for (let i = 0; i < S; i++, q += 4) { const a = r + i; o[q] = p[a * 4]; o[q + 1] = p[(a + S) * 4]; o[q + 2] = p[(a + S * 2) * 4]; o[q + 3] = p[(a + S * 3) * 4]; } }
  const kur = (t) => { t.format = T.RGBAFormat; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.onUpdate = () => { if (window.__ac?.gpu) return; t.image.data = null; t.onUpdate = null; }; return t; };
  if (yeniden && uZ.value) { uZ.value.image.data = o; kur(uZ.value); uE.value.image.data = new Uint8Array(piksel(e, 256, 128)); kur(uE.value); uO.value.image.data = new Uint8Array(piksel(w, 512, 512)); kur(uO.value); return; }
  const t = kur(new T.DataArrayTexture(o, S, S, N)); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; const c = kur(new T.DataTexture(new Uint8Array(piksel(e, 256, 128)), 256, 128)); c.wrapS = T.RepeatWrapping; const s = kur(new T.DataTexture(new Uint8Array(piksel(w, 512, 512)), 512, 512)); s.wrapS = s.wrapT = T.RepeatWrapping; s.anisotropy = 4; uZ.value = t; uE.value = c; uO.value = s;
}
// Işık: yüzey beyazmış gibi hesaplanır, rengi ve parlaması burada eklenir. Güneşin ne kadarının gölgede kaldığı dağınık ışıktan anlaşılır
export const ISIK = `
  uniform sampler2D uE;uniform vec3 uUp;uniform float uT,uSn;
  vec3 cevre(vec3 R,float ro){ vec3 w=(vec4(R,0.)*viewMatrix).xyz;vec2 q=vec2(atan(w.z,w.x)*.15915494+.5,acos(clamp(w.y,-1.,1.))*.31830989);vec3 c=textureLod(uE,q,ro*6.).rgb;return c*c*5.1+.13; }
  vec3 parla(vec3 F0,float ro,vec3 n,vec3 V,vec3 Ld,float ao){
    float nv=clamp(dot(n,V),.02,1.);vec4 r=ro*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;vec2 ab=vec2(-1.04,1.04)*a4+r.zw;vec3 hc=vec3(.5),o=vec3(0.);
    #if NUM_HEMI_LIGHTS > 0
    hc=hemisphereLights[0].skyColor*.3183;
    #endif
    o=cevre(reflect(-V,n),ro)*hc*(1.+.7*smoothstep(.2,.6,F0.g))*(F0*ab.x+ab.y)*mix(ao,ao*ao,.5);
    #if NUM_DIR_LIGHTS > 0
    vec3 L=directionalLights[0].direction,H=normalize(L+V),sc=directionalLights[0].color;float nl=max(dot(n,L),0.),nh=max(dot(n,H),0.),vh=max(dot(V,H),0.),a=max(ro*ro,.02),a2=a*a,d=nh*nh*(a2-1.)+1.,D=a2/(3.1416*d*d),k=a*.5+.001,G=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k));
    float go=clamp(dot(Ld,vec3(1.))/(dot(sc,vec3(1.))*nl*.3183+.004),0.,1.);o+=sc*nl*go*min(D*G,14.)*(F0+(1.-F0)*pow(1.-vh,5.))*mix(1.,ao,.6);
    #endif
    return o; }
  vec3 kabart(vec3 n,vec2 t,vec2 s0,vec2 s1){ vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),p1=cross(q1,n),p0=cross(n,q0),X=p1*s0.x+p0*s1.x,Y=p1*s0.y+p0*s1.y;float d=max(dot(X,X),dot(Y,Y)),s=d<=0.?0.:inversesqrt(d);return normalize(n+(X*t.x+Y*t.y)*s*sign(dot(cross(q0,q1),n))); }
  vec3 dolgu(vec3 al,vec3 n,vec3 V){ float f=max(dot(n,normalize(V+uUp*.55)),0.),r=pow(1.-max(dot(n,V),0.),3.);return al*(f*f*.2+r*.25)+vec3(1.,.9,.72)*r*smoothstep(-.1,.7,dot(n,uUp))*.07+(uSn>0.?al*uSn*(vec3(1.,.93,.82)*max(dot(n,normalize(vec3(-.62,.55,.62))),0.)+vec3(.2,.24,.3)*max(n.z,0.)):vec3(0.)); }
`;
export const stud = { value: 0 }; // menüde savaşçının yüzüne vuran sahne ışığı
export const temel = (r) => { const m = new T.MeshLambertMaterial({ side: T.DoubleSide }); m.emissive = r.mat.emissive; Object.defineProperty(m, 'emissiveIntensity', { get: () => r.mat.emissiveIntensity, set() {} }); return m; }; export const bag = (s) => { s.uniforms.uE = uE; s.uniforms.uUp = uni.up; s.uniforms.uT = uni.t; s.uniforms.uSn = stud; };
// Zırh, giysi, silah
export function kitMat(r) {
  const m = temel(r); m.onBeforeCompile = (s) => {
    bag(s); s.uniforms.uZ = uZ; s.uniforms.uO = uO; s.uniforms.uKd = (r.susK ??= { value: new T.Vector4() }); s.uniforms.uAk = (r.susU ??= { value: new T.Color(0, 0, 0) }); s.uniforms.uSl = (r.susS ??= { value: new T.Color(0, 0, 0) }); s.uniforms.uSr = (r.susR ??= { value: new T.Color(0.6, 0.4, 0.12) }); s.uniforms.uAr = (r.susA ??= { value: new T.Vector4(0, 1.05, 2.6, 0) });
    s.vertexShader = 'attribute vec4 bc,bd;attribute vec2 kuv;varying vec4 vC;varying vec3 vD,vK3,vBp,vBn;flat varying float vKi;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=vec4(pow(bc.rgb,vec3(2.2)),bc.a);vD=bd.yzw/255.;vKi=bd.x>95.5?bd.x-96.:bd.x;if(bd.x>95.5)transformed-=normal*.016;vK3=kuv.x>32000.?vec3(0.,0.,1.):vec3(kuv/8192.,0.);vBp=position;vBn=normal;');
    s.fragmentShader = 'precision highp sampler2DArray;uniform sampler2DArray uZ;uniform sampler2D uO;uniform vec3 uSr,uSl,uAk;uniform vec4 uKd;uniform vec4 uAr;varying vec4 vC;varying vec3 vD,vK3,vBp,vBn;flat varying float vKi;\n' + s.fragmentShader.replace('void main() {', `${ISIK}
      const float kU[${N}]=${dz(KU)};const float kN[${N}]=${dz(KN)};const float kS[${N}]=${dz(KS)};
      void main() {`)
      .replace('#include <color_fragment>', `
        float sus=floor((vKi+.5)/16.),kf=vKi-sus*16.;int ki=int(kf+.5);vec2 k=vK3.xy,s0=dFdx(k),s1=dFdy(k);
        if(vK3.z>.5){ vec3 an=abs(vBn),dx=dFdx(vBp),dy=dFdy(vBp);if(an.x>an.y&&an.x>an.z){k=vBp.zy;s0=dx.zy;s1=dy.zy;}else if(an.y>an.z){k=vBp.xz;s0=dx.xz;s1=dy.xz;}else{k=vBp.xy;s0=dx.xy;s1=dy.xy;} }
        vec2 k0=k,z0=s0,z1=s1;float ku=kU[ki];k*=ku;s0*=ku;s1*=ku;vec4 tx=textureGrad(uZ,vec3(k,kf),s0,s1);float bu=textureGrad(uZ,vec3(k*.31+.37,kf),s0*.31,s1*.31).r;
        float isi=step(.9,vC.a),mt=isi>.5?0.:min(vC.a*1.275,1.),ao=clamp(vD.y,0.,1.),lk=tx.r*tx.r*4.,as=clamp(vD.z,0.,1.);bu=bu*bu*4.;
        float ga=smoothstep(.25,.75,as*(.55+1.1*clamp(bu*.8,0.,1.))+(as-.5)*.35)*(1.-isi);vec3 al=vC.rgb*mix(lk,1.,isi);
        al=mix(al,(mt>.5?vC.rgb*1.3+.12:vC.rgb*1.6+.025)*(.75+.4*lk),ga*.75);if(ki==9)al*=vec3(1.62,1.5,1.4);al*=mix(vec3(1.),vec3(.6,.53,.46),smoothstep(.75,.15,ao)*(1.-isi));
        { float lu=dot(al,vec3(.3,.59,.11));al*=mix((lu*.93+.076)/(lu+.012),1.,max(isi,step(3.5,sus)*.7));lu=dot(al,vec3(.3,.59,.11));al=max(mix(vec3(lu),al,1.+.1*(1.-isi)),vec3(0.)); } // koyu takım siyah lekeye dönmez: tonu korunarak açılır, doygunlaşır
        float ro=clamp(mix(tx.g*vD.x*2.,mt>.5?.3:.85,ga*.7)+(1.-ao)*.18,.12,1.);
        float yal=0.;if(sus>.5&&sus<3.5){
          // İşleme: 1 metale kakma dal, 2 pelerinde arma ve desen, 3 kumaşta dokuma desen
          float cz=0.,kn=0.;
          if(sus<1.5){ float w=textureGrad(uO,k0*2.1,z0*2.1,z1*2.1).r;cz=smoothstep(.46,.6,w)*.82;kn=smoothstep(.02,.4,w)-cz; }
          else { float w=textureGrad(uO,k0*2.4,z0*2.4,z1*2.4).b;al*=1.+.55*smoothstep(.4,.62,w)-.12;if(sus<2.5)al=mix(al,uSr*.62+al*.25,smoothstep(.0,.25,vBn.z)*.8); // astar süs renginde
           ro=mix(ro,.5,smoothstep(.4,.62,w)*.6);
            if(sus<2.5){ vec2 a=(vBp.xy-vec2(uAr.x,uAr.y))*vec2(-uAr.z,-uAr.z);vec2 q=a+.5,d0=dFdx(q)*.5,d1=dFdy(q)*.5;float ic=step(max(abs(a.x),abs(a.y)),.49)*step(vBn.z,.1);vec2 h=vec2(mod(uAr.w,2.),floor(uAr.w*.5));float e=textureGrad(uO,(clamp(q,0.,1.)+h)*.5,d0,d1).g*ic;cz=smoothstep(.44,.6,e);kn=smoothstep(.03,.4,e)-cz; } }
          al=mix(al*(1.-.55*kn),mix(uSr,uKd.rgb,sus<1.5?smoothstep(.4,.6,uKd.w)*.85:0.)*(.8+.35*lk),cz);mt=mix(mt,sus<1.5?1.:.75,cz);ro=mix(ro,.36,cz);yal=cz;
        }
        // Silah: ağız çeliği daha açık ve cilalı, bilenmiş kenarı ışığı tutar. Nadir silahın oluğunda yürüyen rünler yanar
        float run=0.;if(sus>3.5&&mt>.5){ float kes=smoothstep(.62,.9,as);al=min(al*1.18+.04+kes*.25,vec3(1.));ro=mix(ro*.72,.16,kes);
          if(sus<4.5){ float q=(vBp.z-.23)/.062,id=floor(q),h1=fract(sin(id*12.99+2.)*4375.8),h2=fract(sin(id*78.23+1.)*2375.3);vec2 c=vec2(fract(q)-.5,vBp.x/.024);float d=abs(c.x+.18-.36*step(.5,h2)),sn=step(abs(c.y),.92);
            d=min(d,abs(abs(c.x)-.5*abs(c.y-(h1-.5)))+step(.62,abs(c.y))*.2);if(h2>.35)d=min(d,abs(c.x*.8+(c.y+.4)*(h1>.5?.42:-.42))+step(.3,abs(c.x))*.3);
            run=smoothstep(.115,.05,d)*sn*step(0.,id)*step(id,9.5)*step(.7,abs(vBn.y));al*=1.-.5*run; } }
        if(isi>.5)ro=.14;ao=.24+.76*min(ao*ao*(.35+.65*ao)*1.12,1.);diffuseColor.rgb=vec3(1.);`)
      .replace('#include <normal_fragment_maps>', `normal=kabart(normal,(tx.ba*2.-1.)*kN[ki]*(1.-isi)*(1.-yal*.6),s0,s1);`)
      .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition),Ld=reflectedLight.directDiffuse,Li=reflectedLight.indirectDiffuse;float nv=max(dot(normal,V),0.);
        outgoingLight=al*mix(1.,.42,mt)*(Ld*mix(1.,ao,.45)+Li*ao)+parla(mix(vec3(.04),al,mt),ro,normal,V,Ld,ao)+dolgu(al*(1.-mt*.35),normal,V)*ao*1.15+(al*1.3+.05)*pow(1.-nv,2.6)*(Li*1.5+Ld*.5)*ao;
        outgoingLight+=(al*.8+.03)*kS[ki]*pow(1.-nv,3.)*(Ld+Li)*ao;
        if(isi>.5&&sus>3.5){ // kristal ağız: içi koyu ve doygun, yüzleri ayrı ışık alır, kenarı ve damarı yanar
          float kr=1.-nv,yz=.5+.5*dot(normal,normalize(uUp+V*.6)),dm=pow(.5+.5*sin(vBp.z*11.-uT*2.2+sin(vBp.z*31.+vBp.x*40.)*.9),6.);float so=min(vC.r,min(vC.g,vC.b))/max(vC.r,max(vC.g,vC.b));vec3 vr=mix(vC.rgb,uSl*.72,smoothstep(.45,.95,so)*.8),dk=vr*mix(vr,vec3(1.),.2);outgoingLight+=dk*(.2+.6*yz*yz)+vr*(kr*kr*.85+dm*.3)+cevre(reflect(-V,normal),.08)*.2; }
        else if(isi>.5){ float kr=1.-nv;outgoingLight+=vC.rgb*(.66+.12*sin(uT*2.1+vBp.y*9.))*(.42+1.25*kr*kr+.34*smoothstep(.1,.9,dot(normal,uUp)))+cevre(reflect(-V,normal),.12)*vC.rgb*.13; }if(sus>3.5){ float kn3=pow(1.-nv,2.);float w=sin(vBp.z*2.6+vBp.x*1.4-uT*1.5);w=w*w;w*=w;w*=w;w*=w;w*=w;outgoingLight+=(al*1.4+.25)*w*w*mt*(.35+.65*(1.-ro))*(Ld+Li)*1.6;outgoingLight+=uSl*smoothstep(.6,.95,as)*.36*mt;float ak=.5+.5*sin(vBp.z*10.-uT*5.5+vBp.x*14.);outgoingLight+=uAk*(ak*ak*ak*.8+.16)*smoothstep(.12,.24,vBp.z)*(.45+.9*kn3);outgoingLight+=uSl*run*(.55+.9*pow(.5+.5*sin(vBp.z*7.-uT*2.4),3.)); } // nadir silahın ağzından kayan ışık
        if(uKd.w>.01&&sus<3.5&&isi<.5){ // yükseltilmiş ya da takımı tamamlanmış zırh: işleme içten yanar, plaka kenarı ışır
          float kr=pow(1.-nv,2.4),nb=.62+.38*sin(uT*1.9-vBp.y*7.);outgoingLight+=uKd.rgb*uKd.w*(yal*(sus<1.5?1.:.55)*nb*.9+kr*mt*.3+smoothstep(.72,1.,as)*mt*.12); }
        outgoingLight+=totalEmissiveRadiance; }
        #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'kit42'; return m;
}
// Baş, boyun ve saç: ayrıntı resminde kabartma (iki kanal), pürüz ve saydamlık durur
export function basMat(r, D) {
  const m = temel(r); m.map = D.tex; m.alphaTest = 0.42; const ek = { value: D.ekt };
  m.onBeforeCompile = (s) => {
    bag(s); s.uniforms.uEk = ek;
    s.vertexShader = 'attribute vec4 ba;varying vec2 vA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=vec2(ba.x/255.,ba.y);');
    s.fragmentShader = 'uniform sampler2D uEk;varying vec2 vA;\n' + s.fragmentShader.replace('void main() {', ISIK + '\nvoid main() {')
      .replace('#include <map_fragment>', '#include <map_fragment>\nvec4 ek=texture2D(uEk,vMapUv);float sac=step(150.,vA.y),tn=step(vA.y,50.);if(sac>.5)diffuseColor.a=ek.a*(1.+max(0.,length(fwidth(vMapUv))*180.));')
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nvec3 al=diffuseColor.rgb;al=mix(al,mix(vec3(dot(al,vec3(.3,.59,.11))),al,1.02)*vec3(1.56,1.47,1.4),tn);al=mix(al,al*1.35+.012,sac);float ao=clamp(vA.x,0.,1.);ao=mix(ao,.45+.55*ao,sac);ao=ao*ao*(1.6-.6*ao);diffuseColor.rgb=vec3(1.);')
      .replace('#include <normal_fragment_maps>', 'if(sac>.5){ normal=normalize(vNormal);normal*=dot(normal,vViewPosition)<0.?-1.:1.; }normal=kabart(normal,(ek.rg*2.-1.)*vec2(1.,-1.)*(1.-sac*.4),dFdx(vMapUv),dFdy(vMapUv));')
      .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition),Ld=reflectedLight.directDiffuse,Li=reflectedLight.indirectDiffuse;float ro=clamp(ek.b,.3,1.);
        vec3 kan=mix(vec3(ao),vec3(1.),vec3(.25,.08,.05)*tn);outgoingLight=al*(Ld*mix(1.,ao,.4)+Li*kan)+parla(vec3(.035),mix(ro,.55,sac),normal,V,Ld,ao)*(1.+sac*.6)+dolgu(al,normal,V)*ao;
        #if NUM_DIR_LIGHTS > 0
        float nl=dot(normal,directionalLights[0].direction);outgoingLight+=tn*al*vec3(.10,.042,.028)*directionalLights[0].color*.3183*smoothstep(-.45,.05,nl)*smoothstep(.5,.05,nl);
        #endif
        if(sac>.5){ vec3 Tt=normalize(uUp-normal*dot(normal,uUp)+(ek.r-.5)*.35*normal);vec3 Hs=normalize(V+uUp*.75);float th=dot(Tt,Hs),b1=pow(sqrt(max(0.,1.-th*th)),70.),b2=pow(sqrt(max(0.,1.-(th+.16)*(th+.16))),26.);outgoingLight+=(vec3(1.,.95,.88)*b1*.34+al*b2*1.5)*(Li+Ld*.8)*ao; } // tellerin üstünde parlama bandı
        outgoingLight+=al*vec3(1.15,1.03,.96)*tn*Li*(.35+.65*ao)+totalEmissiveRadiance; }
        #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'bas26'; return m;
}
