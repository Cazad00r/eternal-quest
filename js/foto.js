// Fotoğraf modu: oyun durur, kamera savaşçının çevresinde serbestçe döner. Işık ve renk seçilir, kare paylaşılır ya da kaydedilir.
import * as T from '../vendor/three.module.min.js';
import * as A from './audio.js';
import { now, sunPos } from './gun.js';
import { pose, settle } from './models.js';
import { heroGait } from './anim.js';

const { sin, cos, min, max, hypot } = Math, $ = (i) => document.getElementById(i), clamp = (v, a, b) => max(a, min(b, v));
// Renkler: sıcaklık [r, g, b], doygunluk, karşıtlık, parlaklık. Önizleme ve kayıt aynı matrisi kullanır.
const LOOK = { dogal: ['Doğal', [1, 1, 1], 1, 1, 1], sicak: ['Sıcak', [1.1, 1.01, 0.86], 1.12, 1.06, 1.02], soguk: ['Soğuk', [0.88, 1, 1.14], 0.94, 1.08, 1.02], destan: ['Destan', [1.05, 1, 0.92], 0.72, 1.24, 1.04], eski: ['Eski', [1.12, 0.98, 0.76], 0.38, 0.96, 1.05], gri: ['Siyah beyaz', [1, 1, 1], 0, 1.18, 1.03] };
// Kasvetli bölgelerde gök mavisi yerini bölgenin sisine bırakır
const SKYW = { kul: 0.9, bog: 0.75, mezar: 0.6, orumcek: 0.6, tapinak: 0.5, mantar: 0.5, yarik: 0.6 };
const LIGHT = [['Şu an', null], ['Şafak', 0.03], ['Gündüz', 0.3], ['Akşam', 0.685], ['Gece', 0.85]];
// Duruşlar: [ad, eklemler, gövdenin alçalması]. Eklem yönleri oyundaki savaşçıyla aynıdır
const POSE = {
  asil: ['Olduğu gibi'],
  zafer: ['Zafer', { armR: [-2.95, 0, -0.22], foreR: [-0.12], weapon: [1.5], head: [-0.22, 0.1], armL: [-0.35, 0, 0.35], foreL: [-0.6], torso: [-0.1, 0.12], legR: [-0.28, 0, -0.1], legL: [0.24, 0, 0.1], shinR: [0.16], shinL: [0.12] }],
  selam: ['Selam', { armL: [-2.6, 0, 0.42], foreL: [-0.55], head: [-0.05, 0.18, 0.06], torso: [0, 0.12] }],
  savas: ['Savaş', { armR: [-0.75, -0.25, -0.2], foreR: [-0.75], weapon: [0.95], armL: [-1.05, -0.55, 0.15], foreL: [-0.95], torso: [0.22, 0.34], head: [-0.12, -0.3], legR: [0.5, 0, -0.1], legL: [-0.62, 0, 0.08], shinR: [0.42], shinL: [0.62] }, 0.1],
  diz: ['Diz çök', { armR: [-0.95, -0.1, -0.1], foreR: [-0.75], weapon: [1.85], armL: [0.12, 0, 0.3], foreL: [-0.35], torso: [0.3], head: [0.32], legR: [-1.42], shinR: [1.5], legL: [0.22], shinL: [1.72] }, 0.44],
  hamle: ['Hamle', { armR: [-1.5, 0.35], foreR: [-0.05], weapon: [1.5], armL: [0.55, 0, 0.7], foreL: [-0.3], torso: [0.3, 0.55], head: [-0.2, -0.45], legR: [0.75, 0, -0.05], shinR: [0.3], legL: [-0.95, 0, 0.05], shinL: [0.85] }, 0.17],
  nobet: ['Nöbet', { armR: [-0.5, -0.3, 0.05], foreR: [-0.6], weapon: [3.2], armL: [0.08, 0, 0.26], foreL: [-0.35], head: [-0.1, 0.22], torso: [-0.05, 0.05], legR: [0.05, 0, -0.13], legL: [-0.05, 0, 0.13], shinR: [0.05], shinL: [0.08] }],
};
let G, gl, api, dome, F = null, url = '', file = null;

function matrix(k) {
  const [, t, s, c, b] = LOOK[k], w = [0.2126, 0.7152, 0.0722], o = (0.5 - 0.5 * c), M = [];
  for (let i = 0; i < 3; i++) M.push(...w.map((v, j) => (v * (1 - s) + (i === j ? s : 0)) * t[i] * c * b), 0, o);
  return M;
}
// o: { step(ışığı tazeler), time, setTime, shot(sığa göre çizer), resize, H, P }
export function init(g, canvas, o) {
  G = g; gl = canvas; api = o; const el = $('foto'), pts = new Map(); let pd = 0;
  $('flook').innerHTML = Object.entries(LOOK).map(([k, v]) => `<button data-fl="${k}">${v[0]}</button>`).join(''); $('fpose').innerHTML = Object.entries(POSE).map(([k, v]) => `<button data-fp="${k}">${v[0]}</button>`).join(''); $('flight').innerHTML = LIGHT.map((v, i) => `<button data-fi="${i}">${v[0]}</button>`).join('');
  const span = () => { const [a, b] = [...pts.values()]; return b ? hypot(a[0] - b[0], a[1] - b[1]) : 0; };
  const pad = $('fpad');
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, [e.clientX, e.clientY]); pd = span(); });
  pad.addEventListener('pointermove', (e) => {
    const q = pts.get(e.pointerId); if (!q || !F) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY;
    if (pts.size > 1) { const d = span(); if (pd && d) F.d = clamp(F.d * pd / d, 2, 13); pd = d; } else { F.yaw -= dx * 0.0075; F.pit = clamp(F.pit + dy * 0.005, -0.12, 1.35); }
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, (e) => { pts.delete(e.pointerId); pd = 0; });
  el.addEventListener('wheel', (e) => { if (F) F.d = clamp(F.d * (e.deltaY > 0 ? 1.08 : 0.925), 2, 13); }, { passive: true });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !F) return; const d = b.dataset;
    if (d.fl) { F.look = d.fl; A.play('ui'); mark(); } else if (d.fi) { F.li = +d.fi; api.setTime(LIGHT[F.li][1] ?? F.t0); A.play('ui'); mark(); }
    else if (d.fp) { F.pose = d.fp; A.play('ui'); stand(); mark(); } else if (b.id === 'fshot') shoot(); else if (b.id === 'fx') $('fprev').hidden ? close() : hidePrev(); else if (b.id === 'fagain') hidePrev(); else if (b.id === 'fshare') share();
  });
  addEventListener('keydown', (e) => { if (F && e.key === 'Escape') { e.stopImmediatePropagation(); $('fprev').hidden ? close() : hidePrev(); } }, true);
}
// Duruş ilk açılıştaki eklemlerin üstüne kurulur; kanat, pelerin ve kuşanılanlar gövdeyle birlikte gelir
function stand() {
  const r = api.P.rig, [, p] = POSE[F.pose]; F.j ??= Object.keys(r).filter((n) => r[n]?.isObject3D && n !== 'root').map((n) => [r[n], r[n].rotation.clone(), r[n].position.clone()]);
  for (const [o, q, v] of F.j) { o.rotation.copy(q); o.position.copy(v); } if (!p) return; const g = heroGait(r, 0, 0, 0, 1), t = { ...g.p, ...g.legs }; for (const n in p) t[n] = p[n]; delete t.cape; if (p.legR || p.legL) delete t.phi; r.phiR = r.phiL = 0; r.body.position.x = 0; r.body.rotation.set(0, 0, 0); for (let i = 0; i < 6; i++) pose(r, t, 1); settle(r);
}
function mark() {
  for (const b of $('foto').querySelectorAll('[data-fl],[data-fi],[data-fp]')) b.classList.toggle('on', b.dataset.fp ? b.dataset.fp === F.pose : b.dataset.fl ? b.dataset.fl === F.look : +b.dataset.fi === F.li);
  const m = matrix(F.look); $('fmat').setAttribute('values', [...m, 0, 0, 0, 1, 0].map((v) => +v.toFixed(4)).join(' ')); gl.style.filter = F.look === 'dogal' ? '' : 'url(#ffil)';
}
// Oyunun kamerası göğü görmez; fotoğrafta ufuktan yukarı açılan bir gök, bulutlar, güneş ya da ay ve yıldızlar çizilir
function skyDome() {
  const m = new T.Mesh(new T.SphereGeometry(50, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { f: { value: new T.Color() }, n: { value: 0 }, k: { value: 0 }, w: { value: 0 }, s: { value: new T.Vector3() } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 f,s;uniform float n,k,w;varying vec3 d;float h(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.2);return fract(p.x*p.y);}
    float v(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
    void main(){vec3 r=normalize(d);float y=max(r.y,0.);vec3 top=mix(mix(vec3(.2,.43,.76),vec3(.3,.26,.5),k)*(1.-w)+f*vec3(.5,.52,.62)*w,vec3(.02,.04,.1),n*(1.-k*.7));vec3 c=mix(f,top,smoothstep(0.,.5,y));c=mix(c,vec3(1.,.52,.3),k*.62*smoothstep(0.,.07,y)*smoothstep(.55,.07,y));
    float a=max(dot(r,s),0.);vec3 lit=mix(vec3(1.,.93,.78),vec3(.8,.88,1.),n);c+=lit*(pow(a,24.)*.2*(1.-n*.6)+smoothstep(.9993,.9997,a)*mix(1.,.9,n));
    vec2 p=r.xz/(y+.22)*1.5;float b=v(p)*.5+v(p*2.1+3.)*.27+v(p*4.3+7.)*.15+v(p*8.7)*.08;b=smoothstep(.47,.76,b)*smoothstep(.03,.24,y);c=mix(c,mix(mix(mix(f,vec3(1.),.72),vec3(1.,.68,.55),k*.7),f*1.5+.03,n),b*mix(.82,.5,n));
    vec2 g=r.xz/(y+.35)*46.,i=floor(g);float e=h(i);vec2 o=fract(g)-.5-(vec2(h(i+3.),h(i+9.))-.5)*.6;c+=n*(1.-b)*smoothstep(.05,.2,y)*step(.86,e)*smoothstep(.13,.0,length(o))*(.35+.65*h(i+5.));vec2 o1=normalize(r.xz);float m1=.02+.13*v(o1*3.1+4.)*v(o1*3.1+4.)+.035*v(o1*11.)+.012*v(o1*31.),m2=.012+.075*v(o1*4.7+19.)+.022*v(o1*17.+5.);
    c=mix(c,mix(f*vec3(.86,.93,1.05),top,.2),smoothstep(.004,-.002,y-m1)*(1.-.5*k)*.8*smoothstep(-.02,.05,y+.02));c=mix(c,mix(f*vec3(.74,.83,.92),top,.12),smoothstep(.003,-.002,y-m2)*.75*smoothstep(-.01,.06,y+.02));gl_FragColor=vec4(c,1.);}` }));
  m.renderOrder = -5; m.frustumCulled = false; m.visible = false; return m;
}
export const on = () => !!F;
export function open() {
  if (G.mode !== 'play' || F) return false; G.auto = null; const P = api.P;
  F = { yaw: P.dir + 0.5, pit: 0.2, d: 4.6, look: 'dogal', pose: 'asil', li: 0, t0: api.time() }; F.c = { ...F }; G.foto = F; G.paused = true; document.body.classList.add('foto'); $('foto').hidden = false; $('fprev').hidden = true; mark(); return true;
}
export function close() {
  if (!F) return; if (F.j) { F.pose = 'asil'; stand(); } api.setTime(F.t0); F = G.foto = null; if (dome) dome.visible = false; G.paused = false; gl.style.filter = ''; document.body.classList.remove('foto'); $('foto').hidden = true; hidePrev(); api.resize();
}
// Her karede kamerayı yerleştirir; arazinin altına inmez
export function cam(c, dt) {
  const P = api.P, q = F.c, k = 1 - Math.exp(-12 * dt); q.yaw += (F.yaw - q.yaw) * k; q.pit += (F.pit - q.pit) * k; q.d += (F.d - q.d) * k;
  const y = P.y + 1.02 + max(0, 0.32 - q.d * 0.06), h = cos(q.pit) * q.d, x = P.x + sin(q.yaw) * h, z = P.z + cos(q.yaw) * h;
  c.position.set(x, max(y + sin(q.pit) * q.d, api.H(x, z) + 0.35), z); c.lookAt(P.x, y, P.z);
  gok(c, true);
}
export function gok(c, show) {
  if (!show) { if (dome) dome.visible = false; return; } if (!dome) api.scene.add(dome = skyDome()); const u = dome.material.uniforms, s = sunPos(); dome.visible = true; dome.position.copy(c.position); dome.scale.setScalar(c.far * 0.0188); api.scene.fog.color.getRGB(u.f.value, T.SRGBColorSpace); const z = G.zone?.id; u.n.value = z === 'yarik' ? 0.85 : now.n; u.w.value += ((SKYW[z] || 0) - u.w.value) * 0.03; u.k.value = max(0, 1 - Math.abs(now.t - 0.675) / 0.07, 1 - min(now.t, 1 - now.t) / 0.07); u.s.value.set(s[0], s[1], s[2]).normalize();
}
const damga = new Image(); damga.src = 'logo/menu.webp';
function shoot() {
  A.play('ui'); const src = api.shot(), W = src.width, H = src.height, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0); api.resize();
  if (F.look !== 'dogal') { const m = matrix(F.look), im = x.getImageData(0, 0, W, H), a = im.data, o = m[4] * 255; for (let i = 0; i < a.length; i += 4) { const r = a[i], g = a[i + 1], b = a[i + 2]; a[i] = m[0] * r + m[1] * g + m[2] * b + o; a[i + 1] = m[5] * r + m[6] * g + m[7] * b + o; a[i + 2] = m[10] * r + m[11] * g + m[12] * b + o; } x.putImageData(im, 0, 0); }
  const v = x.createRadialGradient(W / 2, H / 2, min(W, H) * 0.42, W / 2, H / 2, hypot(W, H) * 0.55); v.addColorStop(0, 'rgba(6,10,16,0)'); v.addColorStop(1, 'rgba(6,10,16,.42)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  // Köşede oyunun logosu
  if (damga.naturalWidth) { const w = Math.round(min(W, H) * 0.42), h = w * damga.naturalHeight / damga.naturalWidth, k = Math.round(min(W, H) * 0.03); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = k * 0.6; x.drawImage(damga, W - w - k, H - h - k, w, h); }
  url = c.toDataURL('image/jpeg', 0.92); const bin = atob(url.split(',')[1]), u = new Uint8Array(bin.length); for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i); file = new File([u], 'asterra.jpg', { type: 'image/jpeg' });
  $('fimg').src = url; $('fshare').textContent = navigator.canShare?.({ files: [file] }) ? 'Paylaş ya da kaydet' : 'Kaydet'; $('fprev').hidden = false; const fl = $('fflash'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
}
function hidePrev() { $('fprev').hidden = true; $('fimg').removeAttribute('src'); url = ''; file = null; }
async function share() {
  if (!file) return; if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = url; a.download = 'asterra.jpg'; a.click();
}
