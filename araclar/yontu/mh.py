import gzip,struct,json,numpy as np
A='/tmp/mh/ara3d-data/package/assets/'
T={'Float32Array':np.float32,'Uint32Array':np.uint32,'Uint16Array':np.uint16,'Int16Array':np.int16,'Uint8Array':np.uint8}
def pack(f):
    b=gzip.open(A+f).read(); n=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+n]); d=b[8+n:]
    return h['meta'],{a['name']:np.frombuffer(d,T[a['type']],a['length'],a['offset']) for a in h['arrays']}
bm,B=pack('base.pack'); BP=B['positions'].reshape(-1,3).astype(np.float64); FV=B['faceVerts'].reshape(-1,4).astype(int); FU=B['faceUVs'].reshape(-1,4).astype(int); UV=B['uvs'].reshape(-1,2)
tm,TT=pack('targets.pack'); TI=tm['targets']
def target(n):
    s,c,k=TI[n]; o=[]
    for a in 'xyz':
        v=(TT[a+'lo'][s:s+c].astype(np.int64)|(TT[a+'hi'][s:s+c].astype(np.int64)<<8)); o.append(np.cumsum(v).astype(np.uint16).astype(np.int16)*k)
    return np.cumsum(TT['idx'][s:s+c].astype(int)),np.stack(o,1)
def body(w):
    P=BP.copy()
    for n,v in w.items():
        if abs(v)<1e-4: continue
        i,d=target(n); np.add.at(P,i,d*v)
    return P
def macro(g='male',age=0.0,muscle=0.5,weight=0.5,ideal=0.0,eth=None,height=0.0):
    # age 0 genç .. 1 yaşlı; muscle/weight 0..1 (0.5 ortalama)
    A2={'young':1-age,'old':age}; f=lambda v:{'min':max(0,1-2*v),'average':1-abs(2*v-1),'max':max(0,2*v-1)}
    M,W=f(muscle),f(weight); w={}
    for a,av in A2.items():
        for e,ev in (eth or {'caucasian':1}).items(): w[f'macrodetails/{e}-{g}-{a}']=av*ev
        for m,mv in M.items():
            for x,xv in W.items():
                q=av*mv*xv
                if q<=0: continue
                w[f'macrodetails/universal-{g}-{a}-{m}muscle-{x}weight']=q
                w[f'macrodetails/proportions/{g}-{a}-{m}muscle-{x}weight-'+('ideal' if ideal>=0 else 'uncommon')+'proportions']=q*abs(ideal)
                w[f'macrodetails/height/{g}-{a}-{m}muscle-{x}weight-'+('max' if height>=0 else 'min')+'height']=q*abs(height)
    return {k:v for k,v in w.items() if abs(v)>1e-4}
def proxy(f,P):
    m,a=pack(f); n=m['vertexCount']; r=a['refs'].reshape(n,3).astype(int); w=a['weights'].reshape(n,3); o=a['offsets'].reshape(n,3)
    s=np.array([abs(P[x[0],i]-P[x[1],i])/x[2] for i,x in enumerate(m['scale'])]); Q=(P[r]*w[:,:,None]).sum(1)+o*s
    fs=a['faceSizes'] if 'faceSizes' in a else np.full(len(a['faceVerts'])//4,4); T1=[];U=[];k=0
    fv,fu=a['faceVerts'].astype(int),a['faceUVs'].astype(int)
    for c in fs.astype(int):
        for j in range(1,c-1): T1.append([fv[k],fv[k+j],fv[k+j+1]]); U.append([fu[k],fu[k+j],fu[k+j+1]])
        k+=c
    return Q,np.array(T1),np.array(U),a['uvs'].reshape(-1,2),m,a
def mesh(P,tri,tuv,uv):
    # köşe+uv birleştir
    key=tri.reshape(-1).astype(np.int64)*1000003+tuv.reshape(-1); u,ix,inv=np.unique(key,return_index=True,return_inverse=True)
    v=tri.reshape(-1)[ix]; t=tuv.reshape(-1)[ix]; return P[v],uv[t],inv.reshape(-1,3),v
def quads(FV,FU): return np.concatenate([FV[:,[0,1,2]],FV[:,[0,2,3]]]),np.concatenate([FU[:,[0,1,2]],FU[:,[0,2,3]]])
def normals(P,T1):
    n=np.zeros_like(P); a,b,c=P[T1[:,0]],P[T1[:,1]],P[T1[:,2]]; f=np.cross(b-a,c-a)
    for i in range(3): np.add.at(n,T1[:,i],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
