// Ortak görünüm ayarları: renk eğrisi, gölge süzgeci, bulut gölgesi. three.js parçalarını malzemeler derlenmeden önce değiştirir.
import * as T from '../vendor/three.module.min.js';
const C = T.ShaderChunk;
const swap = (k, a, b) => { if (!C[k].includes(a)) console.error('parça bulunamadı', k, a.slice(0, 40)); C[k] = C[k].replace(a, b); };

// Film eğrisi: parlak yerler patlamadan yumuşar, gölgeler hafif soğur, ışıklar ısınır
export const GRADE = `vec3 grade(vec3 c){ c*=toneMappingExposure; float l=dot(c,vec3(.2126,.7152,.0722)); float gr=smoothstep(0.,.5,(c.g-max(c.r,c.b))/max(c.g,.02)); float yl=smoothstep(.5,.95,(min(c.r,c.g)-c.b)/max(c.g,.02))*smoothstep(.75,.95,c.g/max(c.r,.02)); c=max(vec3(0.),mix(vec3(l),c,1.06-.2*gr-.24*yl*(1.-gr*.5))); c.r+=l*gr*.05;
  c*=mix(vec3(.9,.98,1.1),vec3(1.05,1.,.93),smoothstep(.02,.45,l)); c=pow(c,vec3(1.1))*1.12; vec3 h=max(c-.62,0.); return min(c,vec3(.62))+.38*(1.-exp(-h/.38)); }`;
swap('tonemapping_pars_fragment', 'vec3 CustomToneMapping( vec3 color ) { return color; }', GRADE + '\nvec3 CustomToneMapping( vec3 color ) { return grade( color ); }');

// Gölge: 16 yerine 9 örnekle aynı yumuşaklık; kenarda kesilmeden silinir. SHADOW_FAST çimen için 4 örnek kullanır
{
  const s = C.shadowmap_pars_fragment, a = s.indexOf('vec2 texelSize', s.indexOf('SHADOWMAP_TYPE_PCF_SOFT )')), b = s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', a);
  C.shadowmap_pars_fragment = s.slice(0, a) + `vec2 ts = 1. / shadowMapSize; float sz = shadowCoord.z;
      #define SC(i,j) texture2DCompare( shadowMap, bs + vec2( i, j ) * ts, sz )
      #ifdef SHADOW_FAST
        vec2 uv = shadowCoord.xy * shadowMapSize - .5, f = fract( uv ), bs = ( floor( uv ) + .5 ) * ts;
        shadow = mix( mix( SC(0.,0.), SC(1.,0.), f.x ), mix( SC(0.,1.), SC(1.,1.), f.x ), f.y );
      #else
        vec2 uv = shadowCoord.xy * shadowMapSize, f = fract( uv ), g = 1. - f, bs = ( floor( uv ) + .5 ) * ts;
        shadow = ( g.y * ( g.x * SC(-1.,-1.) + SC(0.,-1.) + f.x * SC(1.,-1.) ) + g.x * SC(-1.,0.) + SC(0.,0.) + f.x * SC(1.,0.) + f.y * ( g.x * SC(-1.,1.) + SC(0.,1.) + f.x * SC(1.,1.) ) ) * .25;
      #endif
      vec2 ed = abs( shadowCoord.xy - .5 ) * 2.; shadow = mix( shadow, 1., smoothstep( .84, .99, max( ed.x, ed.y ) ) );
    ` + s.slice(b);
}

// Yavaş kayan bulut gölgeleri. q: dünya xz konumu, uT: zaman
export const CLOUD = `float cloud(vec2 w,float t){ vec2 q=w*.055+vec2(t*.05,t*.028); q+=vec2(sin(q.y*1.3+t*.02),cos(q.x*1.1))*.8; return smoothstep(-.55,.35,sin(q.x)*cos(q.y*.9)+.45*sin(q.x*2.1+q.y*1.7)); }`;
// Güneşin geldiği yön (dünya)
export const SUN = [-14, 20, -7.5];
// Yaprak ve çimende piksel başına nokta ışık hesabını atlar; çimen ateş ışığını köşe başına alır
export const noPoint = (f) => f.replace('#include <lights_fragment_begin>', C.lights_fragment_begin.replace('NUM_POINT_LIGHTS > 0', '0 > 1'));
