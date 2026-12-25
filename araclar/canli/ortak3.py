# Ortak üretim: ağ, kemik ağırlığı ve hareketleri oyunun paketleyicisine hazırlar
import bpy, bmesh, sys, os, json, numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.spatial.transform import Rotation as R
from scipy.spatial import cKDTree
CIK='/tmp/y/ham/'
def temizle():
    bpy.ops.wm.read_factory_settings(use_empty=True)
# ---- ağ: sözlük p,f(tri liste),u (köşe başına), w (nv×nb), n
def ayir(V,F,UV,W,Nl=None):
    """köşe (konum, uv) çiftlerine ayrılır: F (m,3), UV (m,3,2)"""
    key=np.c_[F.reshape(-1),np.round(UV.reshape(-1,2)*16384).astype(int)]
    q,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1)
    return dict(p=V[q[:,0]],u=UV.reshape(-1,2)[ix],w=W[q[:,0]],f=inv.reshape(-1,3),k=q[:,0])
def normal(V,F,k=None):
    k=np.arange(len(V)) if k is None else k; a=V[F[:,0]];n=np.cross(V[F[:,1]]-a,V[F[:,2]]-a); N=np.zeros((k.max()+1,3))
    for i in range(3): np.add.at(N,k[F[:,i]],n)
    l=np.linalg.norm(N,axis=1,keepdims=True); N/=np.where(l<1e-12,1,l); return N[k]
def bol(V,F,UV,W,kat=1,puruz=1.0,uvd='PRESERVE_CORNERS'):
    """yumuşak bölme (Catmull-Clark). F çokgen listesi, UV köşe sırasıyla"""
    me=bpy.data.meshes.new('a'); me.from_pydata([tuple(v) for v in V],[],[list(map(int,f)) for f in F]); ul=me.uv_layers.new(name='u'); ul.data.foreach_set('uv',np.asarray(UV,float).reshape(-1))
    ob=bpy.data.objects.new('a',me); bpy.context.scene.collection.objects.link(ob); nb=W.shape[1]
    for b in range(nb):
        g=ob.vertex_groups.new(name=str(b))
        for i in np.nonzero(W[:,b]>1e-4)[0]: g.add([int(i)],float(W[i,b]),'REPLACE')
    if kat: m=ob.modifiers.new('s','SUBSURF'); m.levels=m.render_levels=kat; m.uv_smooth=uvd
    dg=bpy.context.evaluated_depsgraph_get(); e=ob.evaluated_get(dg); d=e.to_mesh(); d.calc_loop_triangles(); nv=len(d.vertices)
    P=np.zeros(nv*3); d.vertices.foreach_get('co',P); T=np.zeros(len(d.loop_triangles)*3,int); d.loop_triangles.foreach_get('loops',T); L=np.zeros(len(d.loops),int); d.loops.foreach_get('vertex_index',L); U=np.zeros(len(d.loops)*2); d.uv_layers[0].data.foreach_get('uv',U); U=U.reshape(-1,2)
    w=np.zeros((nv,nb))
    for v in d.vertices:
        for g in v.groups: w[v.index,g.group]=g.weight
    e.to_mesh_clear(); bpy.data.objects.remove(ob); return P.reshape(-1,3),L[T].reshape(-1,3),U[T].reshape(-1,3,2),w
def golge(V,F,N,isin=40,uz=.5,zemin=True):
    """köşe başına ortam gölgesi"""
    b=BVHTree.FromPolygons([Vector(v) for v in V],[tuple(map(int,f)) for f in F]); r=np.random.default_rng(3); d=r.normal(size=(isin,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); o=np.zeros(len(V)); 
    q,ix=np.unique(np.round(V,4),axis=0,return_inverse=True); ix=ix.reshape(-1); say=np.zeros(len(q)); yap=np.zeros(len(q),bool)
    for i in range(len(V)):
        j=ix[i]
        if yap[j]: continue
        yap[j]=True; n=N[i]; dd=d+n*1.02; dd/=np.linalg.norm(dd,axis=1,keepdims=True); s=Vector(V[i]+n*uz*.012); t=0
        for x in dd:
            h=b.ray_cast(s,Vector(x),uz)
            if h[0] is not None: t+=1-(h[3]/uz)**.8*.6
        say[j]=1-t/isin
    return say[ix]
def dort(W):
    i=np.argsort(-W,1)[:,:4]; 
    if i.shape[1]<4: i=np.pad(i,((0,0),(0,4-i.shape[1])))
    q=np.take_along_axis(W,i,1); q=q*(q>.02); s=q.sum(1,keepdims=True); q=np.where(s>0,q/np.where(s>0,s,1),np.eye(4)[0]); r=np.round(q*255).astype(int); r[:,0]+=255-r.sum(1); return i.astype('u1'),r.astype('u1')
def klipSade(sn,Q,P,fps=20):
    """Q (n,nb,4) model duruşundan sapma, P (n,3) kök yeri; süreklilik ve seyreltme"""
    n=len(Q); Q=Q.copy()
    for i in range(1,n):
        s=(Q[i]*Q[i-1]).sum(1)<0; Q[i][s]*=-1
    m=max(2,min(n,int(round(sn*fps))+1)); 
    if m<n:
        t=np.linspace(0,n-1,m); a=np.floor(t).astype(int).clip(0,n-2); k=(t-a)[:,None]; P=P[a]*(1-k)+P[a+1]*k; k=k[...,None]; Q=Q[a]*(1-k)+Q[a+1]*k; Q/=np.linalg.norm(Q,axis=2,keepdims=True)
    return Q,P
def yaz(k,ag,kem,par,p0,klip,resim,ek=None,lod=(8500,2700,1200),**h):
    """ag: p,f,u,w,(n),(x 0..255 nv×4: gölge, parlaklık, ışıma, kıl)"""
    d=CIK+k+'/'; os.makedirs(d,exist_ok=True); out=[]; at=0; H=dict(k=k,kemik=list(kem),par=[int(x) for x in par],p0=np.round(p0,5).tolist(),lod=list(lod),klip={},ag={},**h)
    def y(a):
        nonlocal at; a=np.ascontiguousarray(a); b=a.tobytes(); b+=b'\0'*(-len(b)%4); r=[at,int(a.size)]; out.append(b); at+=len(b); return r
    b,w=dort(ag['w']); H['ag']=dict(p=y(ag['p'].astype('<f4')),n=y(ag['n'].astype('<f4')),u=y(np.c_[ag['u'][:,0],1-ag['u'][:,1]].astype('<f4')),x=y(np.clip(ag['x'],0,255).astype('u1')),b=y(b),w=y(w),f=y(ag['f'].astype('<u4')),kn=y(ag.get('kn',np.zeros(len(ag['p']))).astype('u1')))
    for ad,(sn,v,Q,P) in klip.items():
        Q,P=klipSade(sn,Q,P); H['klip'][ad]=dict(sn=round(float(sn),3),v=round(float(v),3),n=len(Q),q=y(np.round(Q*16000).astype('<i2').reshape(len(Q),-1)),r=y(P.astype('<f4').reshape(len(P),-1)))
    json.dump(H,open(d+'h.json','w')); open(d+'v.bin','wb').write(b''.join(out)); resim.convert('RGB').save(d+'renk.png'); print(k,'kose',len(ag['p']),'ucgen',len(ag['f']),'kemik',len(kem),'klip',{a:(c['n'],c['sn'],c['v']) for a,c in H['klip'].items()})
def ayakHiz(klip,p0,par,ayak):
    """basan ayağın geriye kayma hızı: yürüyüşün gerçek hızı"""
    sn,_,Q,P=klip[:4]; n=len(Q); T=np.linspace(0,sn,n); G=klip[4] if len(klip)>4 else konum(Q,P,p0,par); hz=[]
    for b in ayak:
        p=G[:,b]; v=-np.diff(p[:,2])/np.diff(T); lo=np.minimum(p[1:,1],p[:-1,1])<p[:,1].min()+.12*np.ptp(p[:,1])+.004
        if lo.any(): hz.append(np.median(v[lo]))
    return float(np.median(hz)) if hz else 0.
def konum(Q,P,p0,par,kay=None,K=None):
    """kay: yeri de oynayan kemikler, K (n,len(kay),3): ebeveynine göre kayma"""
    n,nb=Q.shape[:2]; G=np.zeros((n,nb,3)); M=R.from_quat(Q.reshape(-1,4)).as_matrix().reshape(n,nb,3,3)
    for b in range(nb):
        G[:,b]=P+p0[b] if par[b]<0 else G[:,par[b]]+np.einsum('nij,nj->ni',M[:,par[b]],np.broadcast_to((p0[b]-p0[par[b]])+(K[:,kay.index(b)] if kay and b in kay else 0),(n,3)))
    return G
def kaymaBul(L,p0,par,esik=.012):
    """L: [(Q,G gerçek yerler)] -> kay listesi ve her kayıt için K"""
    nb=len(par); kay=[]; Ks=[]
    for Q,G in L:
        M=R.from_quat(Q.reshape(-1,4)).as_matrix().reshape(len(Q),nb,3,3); K=np.zeros((len(Q),nb,3))
        for b in range(nb):
            if par[b]>=0: K[:,b]=np.einsum('nji,nj->ni',M[:,par[b]],G[:,b]-G[:,par[b]])-(p0[b]-p0[par[b]])
        Ks.append(K)
    for b in range(nb):
        if max(np.abs(K[:,b]).max() for K in Ks)>esik: kay.append(b)
    return kay,[K[:,kay] for K in Ks]
def tutam(ag,yer,boy,en=.012,yatik=.75,adet=600,tohum=1,kn=1,yer_w=None):
    """kıl tutamı: yüzeyden arkaya doğru yatan ince üçgen çiftleri. yer(p,n)->ağırlık, boy(p)->metre, yön: akis(p,n)"""
    r=np.random.default_rng(tohum); V,F,N,U,W=ag['p'],ag['f'],ag['n'],ag['u'],ag['w']; a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]]; al=np.linalg.norm(np.cross(b-a,c-a),axis=1); m=(a+b+c)/3; g=al*np.maximum(0,yer(m,N[F].mean(1))); 
    t=r.choice(len(F),adet,p=g/g.sum()); k=r.dirichlet([1,1,1],adet); f=F[t]; P=(V[f]*k[...,None]).sum(1); n=(N[f]*k[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True); u=(U[f]*k[...,None]).sum(1); u0=U[f[:,0]]; bad=np.abs(U[f]-u[:,None]).max((1,2))>.08; u[bad]=u0[bad]; w=(W[f]*k[...,None]).sum(1); x=(ag['x'][f]*k[...,None]).sum(1)
    ak=ag['akis'](P,n); ak-=n*(ak*n).sum(1,keepdims=True); ak/=np.linalg.norm(ak,axis=1,keepdims=True)+1e-9; ak+=r.normal(size=ak.shape)*.22; L=boy(P)[:,None]*r.uniform(.65,1.25,(adet,1)); s=np.cross(ak,n); s/=np.linalg.norm(s,axis=1,keepdims=True)+1e-9; e=en*r.uniform(.7,1.4,(adet,1))
    d1=ak*yatik+n*(1-yatik); d1/=np.linalg.norm(d1,axis=1,keepdims=True); d2=ak*min(1,yatik*1.25)+n*(1-yatik)*.45-np.array([0,.25,0])*yatik; d2/=np.linalg.norm(d2,axis=1,keepdims=True)
    kok=P-n*.004; A=kok-s*e; B=kok+s*e; C=kok+d1*L*.5+s*e*.75; D=kok+d1*L*.5-s*e*.75; E=kok+d1*L*.5+d2*L*.5; nv=len(V); q=np.arange(adet)*5+nv
    p=np.stack([A,B,C,D,E],1).reshape(-1,3); fn=np.concatenate([np.c_[q,q+1,q+2],np.c_[q,q+2,q+3],np.c_[q+3,q+2,q+4]]); nn=n*.8+d1*.2+0; nn=np.repeat(nn/np.linalg.norm(nn,axis=1,keepdims=True),5,0)
    X=np.repeat(x,5,0); g=np.tile([.62,.62,.95,.95,1.15],adet); X[:,0]=np.clip(X[:,0]*g,0,255); X[:,3]=255
    out=dict(ag); out.update(p=np.r_[V,p],f=np.r_[F,fn],n=np.r_[N,nn],u=np.r_[U,np.repeat(u,5,0)],w=np.r_[W,np.repeat(w,5,0)],x=np.r_[ag['x'],X],kn=np.r_[ag.get('kn',np.zeros(nv)),np.full(len(p),kn)]); return out
