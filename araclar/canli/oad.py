# 0 A.D. hayvanları (Wildfire Games, CC BY-SA 3.0) -> ham
import sys; sys.path.insert(0,'/tmp/y'); from ortak3 import *; from dae import mesh,anim,A
from PIL import Image
TM=np.array([[1,0,0],[0,0,1],[0,-1,0]],float); Q3=A+'animation/quadraped/'
def kareler(f,nm):
    D,m=anim(f if f.startswith('/') else Q3+f+'.dae'); nod=m['nod']; T=max((v[0] for v in D.values()),key=len); n=len(T); out={}
    for k,v in nod.items():
        L=np.repeat(v['L'][None],n,0)
        for t,d in D.items():
            if t.split('/')[0]!=k: continue
            s=t.split('/')[1]
            if s.startswith(('transform','matrix')) and len(d[1])==16*len(d[0]):
                M=d[1].reshape(-1,4,4); 
                L=M if len(M)==n else np.repeat(M[:1],n,0)
        p=v['par']; out[k]=L if p is None else out[p]@L
    X={}
    for k,v in out.items():
        for a in (nod[k]['sid'],nod[k]['ad'],k): X.setdefault(a,v)
    return T,X
def yukle(dosya,boy=None,olc=None,arka=False,at=()):
    m=mesh(A+'meshes/skeletal/'+dosya+'.dae'); c=list(m['C'].values())[0]; g=m['G'][c['geo']]; X=np.eye(4); X[:3,:3]=TM@(np.diag([-1,-1,1.]) if arka else np.eye(3)); V=np.c_[g['V'],np.ones(len(g['V']))]@c['B'].T
    P=(V@X.T)[:,:3]; P[:,1]-=P[:,1].min(); s=olc or boy/np.ptp(P[:,1]); y0=(V@X.T)[:,1].min(); z0=0
    X4=np.eye(4); X4[:3,:3]=X[:3,:3]*s; X4[1,3]=-y0*s; P=(V@X4.T)[:,:3]; F=[];UV=[]
    _,inp,ix,vc=g['P'][0]; vo=[i[2] for i in inp if i[0]=='VERTEX'][0]; to=[i for i in inp if i[0]=='TEXCOORD'][0]; st=g['src'][to[1]][:,:2]; k=0
    for n in vc: F.append(ix[k:k+n,vo]); UV.append(st[ix[k:k+n,to[2]]]); k+=n
    J=c['J']; I=c['I']; nod=m['nod']; ad={}
    for q,v in nod.items(): ad.setdefault(v['sid'] or v['ad'],q); ad.setdefault(v['ad'],q); ad.setdefault(q,q)
    kul=[i for i in range(len(J)) if J[i] not in at]; par=[]
    X4i=np.linalg.inv(X4); G0=[np.linalg.inv(I[i]) for i in range(len(J))]; p0=np.array([(X4@M)[:3,3] for M in G0])
    for i in range(len(J)):
        p=nod[ad[J[i]]]['par']; r=-1
        while p is not None:
            nm=[x for x in (nod[p]['sid'],nod[p]['ad'],p) if x in J]
            if nm: r=J.index(nm[0]); break
            p=nod[p]['par']
        par.append(r)
    # ebeveyn önce gelsin
    sira=[]; 
    while len(sira)<len(J):
        for i in range(len(J)):
            if i not in sira and (par[i]<0 or par[i] in sira): sira.append(i)
    yer={b:a for a,b in enumerate(sira)}; W=c['W'][:,sira]; W=W/np.maximum(W.sum(1,keepdims=True),1e-9)
    return dict(P=P,F=F,UV=np.concatenate(UV),W=W,J=[J[i] for i in sira],par=[yer.get(par[i],-1) for i in sira],p0=p0[sira],I=I[sira],X4=X4,X4i=X4i,s=s)
def klipAl(d,f,kok=True,yer_sabit=True):
    T,X=kareler(f,d['J']); n=len(T); nb=len(d['J']); Q=np.zeros((n,nb,4)); G=np.zeros((n,nb,3))
    for b,j in enumerate(d['J']):
        x=X.get(j); x=x if x is not None else np.repeat(np.linalg.inv(d['I'][b])[None],n,0); M=d['X4']@x@d['I'][b]@d['X4i']; m=M[:,:3,:3]; m=m/np.linalg.norm(m,axis=1,keepdims=True); Q[:,b]=R.from_matrix(m).as_quat(); G[:,b]=(M[:,:3,:3]@d['p0'][b])+M[:,:3,3]
    r=d['par'].index(-1); K=konum(Q,np.zeros((n,3)),d['p0'],d['par']); P=(G-K); P=P[:,r]
    return T[-1]-T[0],0.,Q,P,G
def klipler(d,L,ayak=(),hiz={}):
    """L {ad:dosya} ya da {ad:(dosya, baş, son oranı)} -> klip sözlüğü, kay"""
    H={}
    for a,f in L.items():
        kes=None
        if isinstance(f,tuple): f,*kes=f
        sn,v,Q,P,G=klipAl(d,f)
        if kes: i,j=int(kes[0]*(len(Q)-1)),int(kes[1]*(len(Q)-1))+1; sn*=(j-i-1)/(len(Q)-1); Q,P,G=Q[i:j],P[i:j],G[i:j]
        H[a]=(sn,v,Q,P,G)
    kay,Ks=kaymaBul([(c[2],c[4]) for c in H.values()],d['p0'],d['par']); o={}
    for (a,c),K in zip(H.items(),Ks):
        v=hiz.get(a) or (ayakHiz(c,d['p0'],d['par'],[d['J'].index(x) for x in ayak]) if a[:3] in('yur','kos','tir') and ayak else 0); o[a]=(c[0],v,c[2],np.c_[c[3],K.reshape(len(K),-1)])
    return o,kay
