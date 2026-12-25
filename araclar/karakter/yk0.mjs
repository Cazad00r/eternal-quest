import fs from 'fs';import zlib from 'zlib';
const KINDS={h:Int16Array,H:Uint16Array,b:Int8Array,B:Uint8Array,f:Float32Array};
export const oku=(f)=>{const z=zlib.gunzipSync(fs.readFileSync(f)),n=z.readUInt32LE(0),h=JSON.parse(z.subarray(4,4+n));return{z,n,h,b:z.subarray(4+n)}};
export const dizi=(b,[o,N,t,n])=>{const a=new KINDS[t](N);if(N%n)n=1;const V=N/n;if(a.BYTES_PER_ELEMENT===1){for(let c=0,q=o;c<n;c++)for(let v=0,k=c;v<V;v++,k+=n)a[k]=b[q++];return a}for(let c=0,q=o;c<n;c++)for(let v=0,w=0,k=c;v<V;v++,q++,k+=n){const z=b[q]|(b[q+N]<<8);w=(w+((z>>1)^-(z&1)))|0;a[k]=w}return a};
if(process.argv[1].endsWith("yk0.mjs")){const D=oku(process.argv[2]);console.log(JSON.stringify(D.h.G));const p=dizi(D.b,D.h.G.p),u=dizi(D.b,D.h.G.u);const q=D.h.blok.find(q=>q.t==='yaka');console.log(q,D.h.uz);for(let v=q.v;v<q.v+q.n;v+=20)console.log([...p.subarray(v*3,v*3+3)],[...u.subarray(v*2,v*2+2)])}
