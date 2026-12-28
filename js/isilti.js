// Güçlendirme ışıltısı: +5 ve üstü silahların çevresinde artıya göre renk ve güç değiştiren akan bir ışık
import * as T from '../vendor/three.module.min.js';
import { G } from './game.js';
import { uni } from './models.js';

// en az artı: iç renk, dış renk, güç
const L = [[10, '#fff3c4', '#ffb020', 1], [9, '#ffd2b8', '#ff3a1a', 0.9], [8, '#ecd0ff', '#9a3cff', 0.8], [7, '#c8f0ff', '#1f8bff', 0.68], [5, '#dff2ff', '#7fc4e8', 0.36]];
let mesh, lv = -1;
export let tint = null;
export function init() {
  const P = [], U = [], I = [], Z0 = 0.14, Z1 = 1.34, W = 0.115; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, x = Math.cos(a) * W, y = Math.sin(a) * W, n = P.length / 3; P.push(-x, -y, Z0, x, y, Z0, -x, -y, Z1, x, y, Z1); U.push(-1, 0, 1, 0, -1, 1, 1, 1); I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
  mesh = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: uni.t, uA: { value: new T.Color() }, uB: { value: new T.Color() }, uK: { value: 0 } },
    vertexShader: 'varying vec2 q;varying float f;void main(){q=uv;vec4 v=modelViewMatrix*vec4(position,1.);f=pow(abs(normalize(normalMatrix*cross(vec3(position.xy,0.),vec3(0.,0.,1.))).z),1.5);gl_Position=projectionMatrix*v;}',
    fragmentShader: `uniform float uT,uK;uniform vec3 uA,uB;varying vec2 q;varying float f;float h(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.2);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);return mix(mix(h(i),h(i+vec2(1,0)),k.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),k.x),k.y);}
    void main(){float a=abs(q.x),z=n(vec2(q.x*2.2+4.,q.y*5.-uT*1.7))*.6+n(vec2(q.x*5.,q.y*11.-uT*3.1))*.4,w=(.3+.62*z)*smoothstep(0.,.14,q.y)*smoothstep(1.,.72,q.y),e=clamp(1.-a/max(w,.01),0.,1.);float b=e*e*(.55+.45*sin(uT*2.6));
    gl_FragColor=vec4((mix(uB,uA,pow(e,2.6))*(e*.62+b*.3))*uK*f,1.);}` })); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 4; seat();
}
// Işık, silahın ağzını kaplar: yeri ve boyu silah türünden gelir. Yay sol eldedir
let tur = null;
const el = () => (tur?.uzak && !tur.tas ? G.P.rig?.off : G.P.rig?.weapon);
function seat() { const w = el(); if (w && mesh.parent !== w) w.add(mesh); const [a, b] = tur?.isik || [0.14, 1.34], k = (b - a) / 1.2, q = Math.min(1, 0.55 + k * 0.45); mesh.scale.set(q, q, k); mesh.position.z = a - 0.14 * k; }
const AK = new T.Color(0, 0, 0); export const akan = (r) => { if (r?.susU) r.susU.value.copy(AK); }; // +7 ve üstünde çeliğin içinden akan ışık
export function sync(up, W) { if (!mesh) return; if (up === lv && W === tur && mesh.parent === el()) return; lv = up; tur = W; seat(); const q = L.find((k) => up >= k[0]), u = mesh.material.uniforms; mesh.visible = !!q; tint = q && up > 6 ? q[2] : null; AK.set(q && up > 6 ? q[2] : '#000').multiplyScalar(up > 6 ? 0.5 + (up - 6) * 0.22 : 0); if (q) { u.uA.value.set(q[1]); u.uB.value.set(q[2]); u.uK.value = q[3] * 0.62; } }
