// Ortak görünüm ayarları: renk eğrisi, gölge süzgeci, bulut gölgesi. three.js parçalarını malzemeler derlenmeden önce değiştirir.
import * as T from '../vendor/three.module.min.js';
const C = T.ShaderChunk;
// Uzak birden beyaza boğulmaz: sis geç başlar, sonda yine tam kapanır
C.fog_fragment = C.fog_fragment.replace(/float fogFactor = smoothstep\( ?fogNear, fogFar, vFogDepth ?\);/, "float fogFactor = pow( smoothstep( fogNear, fogFar, vFogDepth ), 1.7 );");
const swap = (k, a, b) => { if (!C[k].includes(a)) console.error('parça bulunamadı', k, a.slice(0, 40)); C[k] = C[k].replace(a, b); };

// Film eğrisi: parlak yerler patlamadan yumuşar, gölgeler hafif soğur, ışıklar ısınır
export const GRADE = `vec3 grade(vec3 c){ c*=abs(toneMappingExposure); float l=dot(c,vec3(.2126,.7152,.0722)); float gr=smoothstep(0.,.5,(c.g-max(c.r,c.b))/max(c.g,.02)); float yl=smoothstep(.5,.95,(min(c.r,c.g)-c.b)/max(c.g,.02))*smoothstep(.75,.95,c.g/max(c.r,.02)); c=max(vec3(0.),mix(vec3(l),c,1.06-.2*gr-.24*yl*(1.-gr*.5))); c.r+=l*gr*.05;
  c*=mix(vec3(.94,.985,1.06),vec3(1.045,1.,.94),smoothstep(.02,.45,l)); c=pow(c,vec3(1.1))*1.12; if(toneMappingExposure<0.)return c; vec3 h=max(c-.62,0.); return min(c,vec3(.62))+.38*(1.-exp(-h/.38)); }`;
swap('tonemapping_pars_fragment', 'vec3 CustomToneMapping( vec3 color ) { return color; }', GRADE + '\nvec3 CustomToneMapping( vec3 color ) { return grade( color ); }');

// Pozlama eksiyse kare geniş aralıkta çizilir: film eğrisini sinema.js sonda uygular. Dolu yüzeyler alfaya kameraya uzaklığını yazar
export const UZAK = '\n#ifdef OPAQUE\ngl_FragColor.a = max(1.003, 1. / gl_FragCoord.w * (1. + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) * .0009));\n#ifdef YANSI\ngl_FragColor.a *= yansi;\n#endif\n#endif\n'; C.tonemapping_fragment += UZAK;

// Gölge: 16 yerine 9 örnekle aynı yumuşaklık; kenarda kesilmeden silinir. SHADOW_FAST çimen için 4 örnek kullanır
{
  // Örnek yerleri baştan hesaplı: her noktada kosinüs alınmaz. Çevresindeki altı örneğin altısı da gölgedeyse iç kısımdır, ikinci tur atlanır
  const TB = (n) => `vec2[${n}](${Array.from({ length: n }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n); return `vec2(${(Math.cos(a) * r).toFixed(6)},${(Math.sin(a) * r).toFixed(6)})`; }).join()})`;
  const s = C.shadowmap_pars_fragment.replace('#if NUM_SPOT_LIGHT_COORDS > 0', `const vec2 K6[6] = ${TB(6)}; const vec2 K7[7] = ${TB(7)};\n#if NUM_SPOT_LIGHT_COORDS > 0`), a = s.indexOf('vec2 texelSize', s.indexOf('SHADOWMAP_TYPE_PCF_SOFT )')), b = s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', a);
  C.shadowmap_pars_fragment = s.slice(0, a) + `vec2 ts = 1. / shadowMapSize; float sz = shadowCoord.z;
      #define SC(i,j) texture2DCompare( shadowMap, bs + vec2( i, j ) * ts, sz )
      #ifdef SHADOW_FAST
        vec2 uv = shadowCoord.xy * shadowMapSize - .5, f = fract( uv ), bs = ( floor( uv ) + .5 ) * ts;
        shadow = mix( mix( SC(0.,0.), SC(1.,0.), f.x ), mix( SC(0.,1.), SC(1.,1.), f.x ), f.y );
      #else
        // Yarı gölge: gölgeyi düşüren nesne ne kadar uzaksa kenar o kadar yumuşar
        float gz = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) * 6.2832, by = 0., bn = 0., ilk[ 6 ]; ilk[ 0 ] = ilk[ 1 ] = ilk[ 2 ] = ilk[ 3 ] = ilk[ 4 ] = ilk[ 5 ] = 0.; float ol = shadowMapSize.x / 1024.; vec2 gd = vec2( cos( gz ), sin( gz ) );
        for ( int i = 0; i < 6; i ++ ) { vec2 o = K6[ i ]; o = vec2( o.x * gd.x - o.y * gd.y, o.x * gd.y + o.y * gd.x ) * 4.2 * ol; float d = unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + o * ts ) ); if ( d < sz ) { by += d; bn += 1.; } else ilk[ i ] = 1.; }
        if ( bn < .5 ) return 1.; if ( bn > 5.5 ) shadow = 0.; else { float yr = clamp( ( sz - by / bn ) * 69. * .95, .85, 4.2 ) * ol; if ( yr > 1.5 * ol ) { float say = 7.; shadow = 0.; // ilk turun yarı gölge içine düşen örnekleri yeniden okunmaz, sayıma katılır
        for ( int i = 0; i < 6; i ++ ) if ( sqrt( ( float( i ) + .5 ) / 6. ) * 4.2 * ol <= yr * 1.02 ) { shadow += ilk[ i ]; say += 1.; }
        for ( int i = 0; i < 7; i ++ ) { vec2 o = K7[ i ]; o = vec2( o.y, - o.x ); shadow += texture2DCompare( shadowMap, shadowCoord.xy + vec2( o.x * gd.x - o.y * gd.y, o.x * gd.y + o.y * gd.x ) * yr * ts, sz ); } shadow /= say; } else {
        vec2 uv = shadowCoord.xy * shadowMapSize, f = fract( uv ), g = 1. - f, bs = ( floor( uv ) + .5 ) * ts;
        shadow = ( g.y * ( g.x * SC(-1.,-1.) + SC(0.,-1.) + f.x * SC(1.,-1.) ) + g.x * SC(-1.,0.) + SC(0.,0.) + f.x * SC(1.,0.) + f.y * ( g.x * SC(-1.,1.) + SC(0.,1.) + f.x * SC(1.,1.) ) ) * .25; } }
      #endif
      vec2 ed = abs( shadowCoord.xy - .5 ) * 2.; shadow = mix( shadow, 1., smoothstep( .84, .99, max( ed.x, ed.y ) ) );
    ` + s.slice(b);
}

// Zayıf ekran kartında bütün gölgeler dört örnekli kısa yoldan okunur. Malzemeler derlenmeden önce çağrılır
export const hafifGolge = () => { C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('#ifdef SHADOW_FAST', '#if 1'); };
// Yavaş kayan bulut gölgeleri. q: dünya xz konumu, uT: zaman
export const CLOUD = `float cloud(vec2 w,float t){ vec2 q=w*.055+vec2(t*.05,t*.028); q+=vec2(sin(q.y*1.3+t*.02),cos(q.x*1.1))*.8; return smoothstep(-.55,.35,sin(q.x)*cos(q.y*.9)+.45*sin(q.x*2.1+q.y*1.7)); }`;
// Güneşin geldiği yön (dünya)
export const SUN = [-14, 20, -7.5];
// Işığı köşede hesaplanan küçük bitkiler (çimen, çiçek): güneş, gök, gölge ve film eğrisi köşe başına bir kez, noktada yalnız uzaklık sisi kalır.
// Yaprak birkaç noktalık olduğu için fark görünmez; ekran dolusu çimende kartın en pahalı işlerinden biri kalkar. r: köşenin rengi (vG)
export const KOSE_ISIK = `struct GunL{vec3 direction;vec3 color;};struct GokL{vec3 direction;vec3 skyColor;vec3 groundColor;};
uniform vec3 ambientLightColor;uniform float toneMappingExposure;
#if NUM_DIR_LIGHTS > 0
uniform GunL directionalLights[NUM_DIR_LIGHTS];
#endif
#if NUM_HEMI_LIGHTS > 0
uniform GokL hemisphereLights[NUM_HEMI_LIGHTS];
#endif
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
uniform sampler2D directionalShadowMap[NUM_DIR_LIGHT_SHADOWS];
float kGol(ivec2 p,float z){ return step(z,dot(texelFetch(directionalShadowMap[0],p,0),vec4(1.,1./256.,1./65536.,1./16777216.)*(255./256.))); }
float koseGolge(vec4 c,float bi,vec2 mz){ vec3 s=c.xyz/c.w;s.z+=bi;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.)return 1.;vec2 u=s.xy*mz-.5,f=fract(u);ivec2 b=ivec2(floor(u)),m=ivec2(mz)-1;float g=mix(mix(kGol(clamp(b,ivec2(0),m),s.z),kGol(clamp(b+ivec2(1,0),ivec2(0),m),s.z),f.x),mix(kGol(clamp(b+ivec2(0,1),ivec2(0),m),s.z),kGol(clamp(b+ivec2(1,1),ivec2(0),m),s.z),f.x),f.y);vec2 ed=abs(s.xy-.5)*2.;return mix(g,1.,smoothstep(.84,.99,max(ed.x,ed.y))); }
#endif
${GRADE}
vec3 koseRenk(vec3 r,vec3 yn){ vec3 l=ambientLightColor;
#if NUM_HEMI_LIGHTS > 0
l+=mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,.5*dot(yn,hemisphereLights[0].direction)+.5);
#endif
#if NUM_DIR_LIGHTS > 0
float g=1.;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
g=mix(1.,koseGolge(vDirectionalShadowCoord[0],directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowMapSize),directionalLightShadows[0].shadowIntensity);
#endif
l+=directionalLights[0].color*max(dot(yn,directionalLights[0].direction),0.)*g;
#endif
r=grade(r*l*.31830988618);return mix(1.055*pow(max(r,vec3(0.)),vec3(.41666))-.055,r*12.92,step(r,vec3(.0031308))); }\n`;
export const KOSE_NOKTA = `varying vec3 vG;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ gl_FragColor=vec4(vG,1.);${UZAK}#include <fog_fragment>\n}`;
// Yaprak ve çimende piksel başına nokta ışık hesabını atlar; çimen ateş ışığını köşe başına alır
export const noPoint = (f) => f.replace('#include <lights_fragment_begin>', C.lights_fragment_begin.replace('NUM_POINT_LIGHTS > 0', '0 > 1'));
