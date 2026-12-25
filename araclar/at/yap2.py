import sys; sys.path.insert(0,'/tmp/w/at')
import numpy as np, json, gzip, struct
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
from yur import kare
from dae import *
d=np.load('/tmp/w/at/govde.npz'); P,FF,Nn,vi,U,Fb,Wn,BAS=[d[k] for k in('P','FF','N','vi','U','Fb','W','BAS')]; KEM=[str(k) for k in d['KEM']]; KI={k:i for i,k in enumerate(KEM)}
bvh=BVHTree.FromPolygons([Vector(p) for p in P],FF.tolist()); agac=cKDTree(P); rng=np.random.RandomState(11); nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9); st=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def agr(X,k=6): d_,i=agac.query(X,k); w=1/(d_+.004)**2; w/=w.sum(-1,keepdims=True); return (Wn[i]*w[...,None]).sum(-2)
def yakin(p):
    l,n,i,q=bvh.find_nearest(Vector(p)); nn=nz(Nn[FF[i]].mean(0)); return np.array(l),nn
def isin(o,y,uz=3.):  # dışarıdan içeriye ilk yüzey
    o=np.array(o,float); y=nz(np.array(y,float)); l,n,i,q=bvh.ray_cast(Vector(o+y*uz),Vector(-y)); 
    return (None,None) if l is None else (np.array(l),nz(Nn[FF[i]].mean(0)))
# ---- gövde: köşe gölgesi
yn=nz(rng.randn(40,3)); yn[:,1]=np.abs(yn[:,1])*np.sign(rng.rand(40)-.18); ao=np.zeros(len(P))
for i,(p,n) in enumerate(zip(P,Nn)):
    t=0;g=0
    for y in yn:
        c=y@n
        if c<=.05: continue
        t+=c
        if bvh.ray_cast(Vector(p+n*.006+y*.004),Vector(y),.7)[0] is None: g+=c
    ao[i]=g/max(t,1e-6)
ao=np.clip(ao*1.1,0,1)
tk=Wn[:,[KI[k] for k in KEM if k.startswith('Horse_Tail') and k not in('Horse_Tail_base','Horse_Tail','Horse_Tail_2','Horse_Tail_3')]].sum(1); Fb=Fb[(tk[vi][Fb]<.5).any(1)]
G=dict(p=P[vi],n=Nn[vi],u=U,f=Fb,w=Wn[vi],ek=np.c_[ao[vi],np.zeros(len(vi))]) # ek: gölge, sallanma
# ---- göz: küre ve kapak
goz=[]
def kure(c,ax,r,uv):
    V=[];F=[];n1,n2=14,10; nn=nz(ax); a=nz(np.cross([0,1,0],nn)); b=np.cross(nn,a)
    for i in range(n2+1):
        f=i/n2*1.75
        for j in range(n1+1): t=j/n1*2*np.pi; V.append(nn*np.cos(f)+(a*np.cos(t)+b*np.sin(t))*np.sin(f))
    V=np.array(V); 
    for i in range(n2):
        for j in range(n1): q=i*(n1+1)+j; F+=[[q,q+n1+1,q+1],[q+1,q+n1+1,q+n1+2]]
    X=V@np.c_[a,b,nn]; e=np.c_[X[:,0]*1.12,X[:,1]*.92,X[:,2]]*r; return c+e@np.c_[a,b,nn].T,V,np.array(F),X
gz=dict(p=[],n=[],f=[],k=[])
for s in(1,-1):
    l,n=yakin([s*.112,2.068,1.436]); n=nz(n+np.array([0,.05,.12])); c=l-n*.0165; p,v,f,X=kure(c,n,.0275,0); gz['f'].append(f+sum(map(len,gz['p']))); gz['p'].append(p); gz['n'].append(v); gz['k'].append(np.c_[X[:,:2],np.zeros(len(X))])
    a=nz(np.cross([0,1,0],n)); b=np.cross(n,a); m1,m2=20,6; V=[];N=[];F=[];K=[]
    for i in range(m1+1):
        t=i/m1*2*np.pi; ust=max(0,np.sin(t)); q=c+a*np.cos(t)*.0275+b*np.sin(t)*(.0165 if ust else .0190); q0,qn=yakin(q); q=q0-qn*.001+n*.0025; dr=nz(a*np.cos(t)+b*np.sin(t)); r=.0058+.0030*ust
        for j in range(m2+1): h=j/m2*2*np.pi; o=dr*np.cos(h)+n*np.sin(h); V.append(q+o*r*np.array([1,1,1.])); N.append(o); K.append([0,0,1])
    for i in range(m1):
        for j in range(m2): q=i*(m2+1)+j; F+=[[q,q+m2+1,q+1],[q+1,q+m2+1,q+m2+2]]
    F=np.array(F); V=np.array(V); 
    if (np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]])@np.array(N)[F[0,0]])<0: F=F[:,::-1]
    gz['f'].append(F+sum(map(len,gz['p']))); gz['p'].append(V); gz['n'].append(np.array(N)); gz['k'].append(np.array(K))
gz={k:np.concatenate(v) for k,v in gz.items()}
f=gz['f']; a=np.cross(gz['p'][f[:,1]]-gz['p'][f[:,0]],gz['p'][f[:,2]]-gz['p'][f[:,0]]); q=(a*gz['n'][f].mean(1)).sum(1)<0; f[q]=f[q][:,::-1]
# göz köşesi gövdeye katılır: u<0 göz yuvarı, kapakta doku göz çevresinden okunur
kap=gz['k'][:,2]>.5; uv=np.where(kap[:,None],np.array([[45/480+.004,1-61.5/240]]),np.c_[-1.5+gz['k'][:,0]*.25,gz['k'][:,1]*.25+.5]); n0=len(G['p'])
hb=np.zeros((len(uv),len(KEM))); hb[:,KI['Horse_Head']]=1
G=dict(p=np.r_[G['p'],gz['p']],n=np.r_[G['n'],gz['n']],u=np.r_[G['u'],uv],f=np.r_[G['f'],gz['f']+n0],w=np.r_[G['w'],hb],ek=np.r_[G['ek'],np.c_[np.where(kap,.75,1.),np.zeros(len(uv))]])
# ---- saç kartları
S=dict(p=[],n=[],u=[],f=[],w=[],ek=[]); sn=0
def kart(yol,yon,gen,nrm,wt,sal,tip=0,ton=1.,col=None):
    global sn; m=len(yol); col=rng.randint(4) if col is None else col; u0=col/4+.012; u1=(col+1)/4-.012
    if rng.rand()<.5: u0,u1=u1,u0
    t=np.linspace(0,1,m); V=np.empty((m*2,3)); V[0::2]=yol-yon*gen[:,None]/2; V[1::2]=yol+yon*gen[:,None]/2; N=np.repeat(nrm,2,0); eg=nz(yon)*.14; N=N.copy(); N[0::2]-=eg; N[1::2]+=eg
    S['p'].append(V); S['n'].append(nz(N)); S['u'].append(np.c_[np.tile([u0,u1],m),np.repeat(1-t*.985-.008,2)]); S['w'].append(np.repeat(wt,2,0)); S['ek'].append(np.c_[np.repeat((.42+.58*st(0,.35,t))*ton,2),np.repeat(sal,2)+0.0])
    S['f'].append(np.array([[2*i+a,2*i+b,2*i+c] for i in range(m-1) for a,b,c in((0,2,1),(1,2,3))])+sn); S.setdefault('t',[]).append(np.full(m*2,tip)); sn+=m*2
def it(p,pay):  # yüzeyin dışında tut
    l,n=yakin(p); h=(p-l)@n; return (l+n*pay if h<pay else p),n
# yele tepesi
zs=np.linspace(1.235,.30,60); tep=np.array([isin([0,1.2,z],[0,1,0])[0] for z in zs]); 
def tepe(t): i=np.clip(t*(len(zs)-1),0,len(zs)-1.001); k=int(i); return tep[k]*(1-i+k)+tep[k+1]*(i-k)
def yele(t,s,kat,L,m=8):
    p=tepe(t)+np.array([s*(.004+.007*kat),-.026,0]); T=nz(tepe(min(1,t+.03))-tepe(max(0,t-.03))); dr=nz(np.array([s*(1.0-.2*kat),.22+.22*kat,0])+T*.15); ad=L/(m-1); Y=[p]; NN=[]; fz=rng.rand()*6.3; dal=.010+.016*rng.rand(); fr=5+4*rng.rand(); 
    for i in range(m-1):
        q=(i+1)/(m-1); dr=nz(dr*(1-.62)+.62*np.array([s*.12,-1.,-.20+.10*np.sin(fz)])); p=Y[-1]+dr*ad; p,n=it(p,.007+.0075*kat+.008*np.sin(np.pi*q)); Y.append(p)
    Y=np.array(Y); q=np.linspace(0,1,m); 
    for i in range(m): NN.append(nz(yakin(Y[i])[1]*.75+np.array([s*.35,.35*(1-q[i])+.1,0])))
    Y=Y+T*(dal*np.sin(q*fr+fz)*q)[:,None]; NN=np.array(NN); D=nz(np.gradient(Y,axis=0)); yn=nz(np.cross(NN,D)); yn*=np.sign((yn@T))[:,None]; g=(.085+.03*rng.rand())*(1-.45*q**1.5); kw=.75*np.repeat(agr(Y[:1]),m,0)+.25*agr(Y); kart(Y,yn,g,NN,kw,q**1.4*L/.45,0,.74+.26*rng.rand()+.05*kat)
boy=lambda t:.24+.30*st(0,.35,t)-.20*st(.75,1,t)
for kat in range(3):
    for t in np.linspace(.01,.985,[30,28,22][kat]): yele(np.clip(t+rng.randn()*.008,0,1),1,kat,boy(t)*(1.02-.10*kat+.16*rng.rand()))
for kat in range(2):
    for t in np.linspace(.02,.97,[28,20][kat]): yele(np.clip(t+rng.randn()*.01,0,1),-1,kat,boy(t)*(.74+.26*rng.rand()))
# perçem
for k in range(13):
    a=(k/12-.5)*2; p=np.array([a*.030,0,1.285-.02*abs(a)]); p=isin(p+[0,1.8,0],[0,1,0])[0]-[0,.006,0]; L=.17+.07*rng.rand(); m=6; dr=nz(np.array([a*.25,.7,.8])); Y=[p]
    for i in range(m-1): dr=nz(dr*.45+.55*np.array([a*.22,-.86,.55])); q=Y[-1]+dr*L/(m-1); q,_=it(q,.010+.004*(k%3)); Y.append(q)
    Y=np.array(Y); q=np.linspace(0,1,m); NN=nz(np.array([yakin(y)[1] for y in Y])+[0,.15,.2]); D=nz(np.gradient(Y,axis=0)); yn=nz(np.cross(NN,D)); w=np.zeros((m,len(KEM))); w[:,KI['Horse_Head']]=1; kart(Y,yn,.062*(1-.5*q**1.4),NN,w,q**1.4*.45,0,.9+.1*rng.rand())
# kuyruk: kuyruk kemikleri boyunca
kb=[k for k in KEM if k.startswith('Horse_Tail')]; kp=np.array([BAS[KI[k]] for k in kb]); ey=np.r_[0,np.cumsum(np.linalg.norm(np.diff(kp,axis=0),axis=1))]; print('kuyruk',kp.round(2).tolist(),ey[-1].round(2))
son=kp[-1]+np.array([0,-.42,-.10]); yp=np.r_[kp,[ (kp[-1]+son)/2,son]]; es=np.r_[0,np.cumsum(np.linalg.norm(np.diff(yp,axis=0),axis=1))]
from scipy.interpolate import CubicSpline
eg=[lambda s,j=j:np.interp(s,es,yp[:,j]) for j in range(3)]; yum=lambda s:np.stack([np.mean([e(np.clip(s+o,0,es[-1])) for o in(-.05,-.025,0,.025,.05)],0) for e in eg],-1)
def kw(s): 
    i=np.interp(s,ey,np.arange(len(kb))); k=np.clip(i.astype(int),0,len(kb)-2); f=np.clip(i-k,0,1); w=np.zeros((len(s),len(KEM))); w[np.arange(len(s)),[KI[kb[a]] for a in k]]+=1-f; w[np.arange(len(s)),[KI[kb[a+1]] for a in k]]+=f; return w
for k in range(92):
    s0=.03+.50*rng.rand()**1.15*es[-1]*.62; te=rng.rand()*2*np.pi; L=(es[-1]-s0)*(.80+.26*rng.rand()) if k>16 else .22+.25*rng.rand(); m=11 if k>16 else 6; q=np.linspace(0,1,m); s=s0+q*L; C=yum(np.minimum(s,es[-1])); C[:,1]-=np.maximum(0,s-es[-1]); T=nz(np.gradient(C,axis=0)); X=np.array([1.,0,0]); B=nz(np.cross(T,X)); r0=.018; rr=r0+(.055+.045*rng.rand())*np.sin(np.pi*np.clip(q*.80+.03,0,1))**.8*(1 if k>16 else .35)*np.sqrt(rng.rand()*.7+.3); 
    te2=te+.25*np.sin(q*4+te)*q; O=X[None]*np.cos(te2)[:,None]*.85+B*np.sin(te2)[:,None]; Y=C+O*rr[:,None]; Y+=X*(.012*np.sin(q*7+te*3)*q)[:,None]
    # but sağrısına girmesin
    for i in range(m):
        l,n=yakin(Y[i]); 
        if Y[i][2]>kp[1][2]-.02 or (Y[i]-l)@n<.0: Y[i]=Y[i]+np.array([0,0,-.03])*(q[i])
    NN=nz(O+[0,.15,-.15]); D=nz(np.gradient(Y,axis=0)); yn=nz(np.cross(NN,D)); kart(Y,yn,(.080+.035*rng.rand())*(1-.68*q**1.8)*(1 if k>16 else .7),NN,kw(s),q**1.3*L/.7,1,.80+.2*rng.rand())
# topuk tüyü
for ad in('Horse_Hoof_R','Horse_Hoof_L','Horse_Hoof_back_L','Horse_Hoof_back_R'):
    c=BAS[KI[ad]]; 
    for k in range(9):
        t=np.pi*(k/8-.5)*1.25; y=np.array([np.sin(t),0,-np.cos(t)]); l,n=isin([c[0],c[1]+.045,c[2]],y,.12)
        if l is None: continue
        m=4; Y=[l-y*.004]; dr=nz(y*.9+[0,-.5,0])
        for i in range(m-1): dr=nz(dr*.4+.6*(y*.32+[0,-1,0])); q0=Y[-1]+dr*(.072+.02*np.cos(t))/(m-1); q0,_=it(q0,.004); Y.append(q0)
        Y=np.array(Y); Y[:,1]=np.maximum(Y[:,1],.012); q=np.linspace(0,1,m); NN=np.repeat(nz(y+[0,.3,0])[None],m,0); D=nz(np.gradient(Y,axis=0)); yn=nz(np.cross(NN,D)); w=np.zeros((m,len(KEM))); w[:,KI[ad]]=1; kart(Y,yn,.038*(1-.35*q),NN,w,q*.12,2,.9)
S={k:np.concatenate(v) for k,v in S.items()}; S['ek']=np.c_[S['ek'],S.pop('t')]; print('sac',len(S['p']),len(S['f']))
# ---- takım
K=dict(p=[],n=[],f=[],w=[],bc=[],bd=[],k=[]); kn=0
KAT=dict(celik=0,eskicelik=1,pirinc=2,deri=3,koyuderi=4,kumas=5,yun=6,kapitone=7)
DERI=(68,35,20); KOYU=(48,27,17); ALTIN=(222,170,84); MAVI=(24,44,104); BORDO=(104,20,26); DEMIR=(150,152,158)
def nor(V,F):
    a=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); n=np.zeros_like(V); [np.add.at(n,F[:,k],a) for k in range(3)]; return nz(n)
def ekle(V,F,renk,kat,met=0,pur=.5,asin=.35,kuv=None,w=None,n=None,ao=1.):
    global kn; V=np.asarray(V,float); F=np.asarray(F,int); m=len(V); n=nor(V,F) if n is None else n; r=np.broadcast_to(np.array(renk,float),(m,3)); met=np.broadcast_to(met,(m,)); kt=np.broadcast_to(np.array(KAT[kat] if isinstance(kat,str) else kat),(m,)); ao=np.broadcast_to(ao,(m,))
    K['p'].append(V);K['n'].append(n);K['f'].append(F+kn);K['w'].append(agr(V) if w is None else w);K['bc'].append(np.c_[r,np.where(met>1,255,met*200)]);K['bd'].append(np.c_[kt,np.full(m,pur*127),ao*255,np.full(m,asin*255)]);K['k'].append(np.full((m,2),4.) if kuv is None else kuv);kn+=m
def izf(a,b,ters=False): return np.array([[i*(b)+j+x for x in((0,b,1) if not ters else (0,1,b))] for i in range(a-1) for j in range(b-1)]+[[i*(b)+j+x for x in((1,b,b+1) if not ters else (1,b+1,b))] for i in range(a-1) for j in range(b-1)])
YC=1.16
def sirt(z,th): 
    l,n=isin([0,YC,z],[np.sin(th),np.cos(th),0],1.2); return l,n
def yay(z,alt):  # sırttan aşağı, verilen yüksekliğe kadar eşit aralıklı noktalar
    T=np.linspace(0,2.6,90); L=np.array([sirt(z,t)[0] for t in T]); 
    return L
def ortu(z0,z1,alt,nz_,nt,kal,renkf,kat,pay=.010,kose=.10,sekil=None,pur=.5,asin=.2,tilt=0):
    Z=np.linspace(z0,z1,nz_); V=[];N=[];C=[];M=[];kv=[];A=[]
    for a,z in enumerate(Z):
        q=(z-z0)/(z1-z0); L=yay(z,0); al=alt(q) if callable(alt) else alt; k=np.argmax(L[:,1]<al) or len(L)-1; L=L[:k+1]; e=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; s=np.linspace(-1,1,nt)
        for t in s:
            x=abs(t)*e[-1]; p=np.array([np.interp(x,e,L[:,j]) for j in range(3)]); p[0]*=1 if t>=0 else -1; l,n=yakin(p); y=x/e[-1]; h=kal(q,y) if callable(kal) else kal
            V.append(l+n*(pay+h));N.append(n);r,m=renkf(q,y,x);C.append(r);M.append(m);kv.append([(x*(1 if t>=0 else -1)),z]);A.append(.8+.2*min(1,min(q,1-q)*12)*min(1,(1-y)*10))
    V=np.array(V);N=np.array(N);F=izf(nz_,nt,True); fn=nor(V,F)
    if (fn*N).sum(1).mean()<0: F=F[:,::-1]; fn=-fn
    kt=np.array([m[0] for m in M]); mt=np.array([m[1] for m in M]); ekle(V,F,np.array(C),kt,mt,pur,asin,np.array(kv),None,fn,np.array(A))
    # kenar kalınlığı
    kn_=[i*nt for i in range(nz_)]+[(nz_-1)*nt+j for j in range(nt)]+[i*nt+nt-1 for i in range(nz_)][::-1]+list(range(nt))[::-1]; E=V[kn_]; iN=N[kn_]; al=np.array([yakin(p)[0] for p in E])+iN*.002; m=len(E); VV=np.r_[E,al]; dis=nz(E-V.mean(0)); FF_=np.array([[i,i+1,m+i] for i in range(m-1)]+[[i+1,m+i+1,m+i] for i in range(m-1)]); ekle(VV,FF_,np.r_[np.array(C)[kn_],np.array(C)[kn_]]*.7,int(KAT['deri'] if kat=='deri' else KAT['yun']),0,.7,.2,None,None,np.r_[dis,dis],.7)
def keci(q,y,x):  # örtü: lacivert zemin, altın şerit, bordo kenar, zikzak nakış
    e=min(q,1-q)*.86; u=(1-y)*.62; k=min(e,u)
    if k<.022: return BORDO,(KAT['yun'],0)
    if k<.036: return ALTIN,(KAT['kumas'],.55)
    if .058<k<.066: return ALTIN,(KAT['kumas'],.55)
    return MAVI,(KAT['yun'],0)
ortu(-.50,.36,lambda q:.985-.05*np.sin(q*np.pi)+.10*(abs(q*2-1)**5),64,81,lambda q,y:.004+.0035*np.sin(q*17)*st(.55,1,y)*np.sin(q*np.pi),keci,'yun',.007,pur=.8)
# eyer yan kanadı
def kanat(q,y,x):
    e=min(min(q,1-q)*.46,(1-y)*.55); return (KOYU if e<.012 else DERI),(KAT['koyuderi'] if e<.012 else KAT['deri'],0)
ortu(-.16,.27,lambda q:1.03+.22*(abs(q*2-1)**3.2),26,45,lambda q,y:.016+.004*st(1,.9,y),kanat,'deri',.009,pur=.42,asin=.4)
# oturak: önde kaş, arkada yastık
def otur(q,y):
    on=np.exp(-((q-.92)/.085)**2)*.088*(1-st(.05,.80,y)); ar=np.exp(-((q-.07)/.10)**2)*.098*(1-st(.15,.92,y)); return .030+on+ar+.014*(1-y)*(1-abs(q*2-1))-.026*st(.80,1,y)
def ots(q,y,x):
    if (q>.965 or q<.03) and y<.7: return ALTIN,(KAT['pirinc'],1)
    if y>.93: return KOYU,(KAT['koyuderi'],0)
    return (84,43,25) if y<.62 and .13<q<.86 else DERI,(KAT['kapitone'] if y<.62 and .13<q<.86 else KAT['deri'],0)
ortu(-.205,.285,lambda q:1.315-.03*np.sin(q*np.pi),46,31,otur,ots,'deri',.018,pur=.4,asin=.45)
def serit(yol,gen,renk,kat,pay=.006,kal=.005,met=0,pur=.45,asin=.4,kapali=False,izd=True,w=None,kenar=None,yon=None,say=None):
    Y=np.asarray(yol,float)
    if say: 
        e=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Y,axis=0),axis=1))]; Y=np.stack([np.interp(np.linspace(0,e[-1],say),e,Y[:,j]) for j in range(3)],1)
    if izd: L=[yakin(p) for p in Y]; N=np.array([l[1] for l in L]); Y=np.array([l[0] for l in L])+N*pay
    else: N=np.repeat(np.array([yon]),len(Y),0) if yon is not None and np.ndim(yon)==1 else np.asarray(yon)
    m=len(Y); D=np.gradient(Y,axis=0) if not kapali else np.roll(Y,-1,0)-np.roll(Y,1,0)
    if kapali: D[0]=D[-1]=Y[1]-Y[-2]
    D=nz(D); B=nz(np.cross(N,D)); N=nz(np.cross(D,B)); prf=[(-.5,-.2),(-.5,.75),(-.40,1),(.40,1),(.5,.75),(.5,-.2)]; V=np.concatenate([Y+B*gen*a+N*kal*b for a,b in prf]).reshape(6,m,3).transpose(1,0,2).reshape(-1,3); NN=np.concatenate([nz(B*np.sign(a)*(abs(b)<.8)+N*(b>.5)*(1.4 if abs(a)<.45 else .7)) for a,b in prf]).reshape(6,m,3).transpose(1,0,2).reshape(-1,3); F=izf(m,6); 
    f0=F[len(F)//4]; 
    if np.cross(V[f0[1]]-V[f0[0]],V[f0[2]]-V[f0[0]])@NN[f0[0]]<0: F=F[:,::-1]
    e=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Y,axis=0),axis=1))]; kv=np.stack([np.repeat(e,6),np.tile([a*gen for a,b in prf],m)],1); C=np.tile(np.array([kenar or renk]*2+[renk]*2+[kenar or renk]*2,float),(m,1)); W_=None if w is None else np.repeat(w,6,0); ekle(V,F,C,kat,met,pur,asin,kv,W_ if W_ is not None else np.repeat(agr(Y),6,0),NN); return Y,N
def halka(c,ax,r,k,renk=ALTIN,kat='pirinc',w=None,n1=16,n2=7,ov=1.):
    ax=nz(np.array(ax,float)); a=nz(np.cross(ax,[0,1,.01])); b=np.cross(ax,a); V=[];N=[]
    for i in range(n1+1):
        t=i/n1*2*np.pi; o=a*np.cos(t)*ov+b*np.sin(t)
        for j in range(n2+1): h=j/n2*2*np.pi; q=nz(o)*np.cos(h)+ax*np.sin(h); V.append(c+o*r+q*k);N.append(q)
    F=izf(n1+1,n2+1); V=np.array(V);N=np.array(N); f=F[0]
    if np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]])@N[f[0]]<0: F=F[:,::-1]
    ekle(V,F,renk,kat,1,.3,.25,None,None if w is None else np.repeat(w[None],len(V),0),N)
def dugme(p,r,renk=ALTIN,met=1,yuk=.35,kat='pirinc',pay=.0,w=None):
    l,n=yakin(p); a=nz(np.cross(n,[.1,1,.2])); b=np.cross(n,a); V=[l+n*(pay+r*yuk)];N=[n]
    for f in(.45,.8,1.):
        for j in range(12): t=j/12*2*np.pi; o=a*np.cos(t)+b*np.sin(t); V.append(l+n*(pay+r*yuk*(1-f*f))+o*r*f);N.append(nz(o*f+n*(1.05-f)*1.5))
    F=[[0,1+j,1+(j+1)%12] for j in range(12)]; 
    for i in range(2):
        for j in range(12): x=1+i*12+j;y=1+i*12+(j+1)%12; F+=[[x,x+12,y],[y,x+12,y+12]]
    V=np.array(V);F=np.array(F)
    if np.cross(V[1]-V[0],V[2]-V[0])@n<0: F=F[:,::-1]
    ekle(V,F,renk,kat,met,.28,.2,None,None if w is None else np.repeat(w[None],len(V),0),np.array(N))
# kolan
def cember(z,egim=0,n=72): 
    o=[]
    for t in np.linspace(0,2*np.pi,n): 
        l,_=isin([0,YC,z],[np.sin(t),np.cos(t),0],1.2); o.append(l)
    return np.array(o)
serit(cember(.13),.075,KOYU,'koyuderi',.013,.006,kapali=True)
# göğüslük: eyerden göğse
gy=[]
for t in np.linspace(-1,1,45):
    a=abs(t); y=1.30-.22*st(1,.2,a)-.10*st(.5,0,a); 
    if a>.45: z=.30+(1-a)/.55*.42; l,_=isin([0,y,z],[np.sign(t),0,0],1.2)
    else: th=t/.45*np.pi/2; l,_=isin([0,y,.62],[np.sin(th),0,np.cos(th)],1.2)
    gy.append(l)
gy=np.array(gy)
for _ in range(10): gy[1:-1]=(gy[:-2]+2*gy[1:-1]+gy[2:])/4
gY,gN=serit(gy,.052,DERI,'deri',.009,.006,kenar=KOYU,say=70)
for i in(8,16,24,45,53,61): dugme(gY[i],.019,pay=.013)
c=gY[35]; dugme(c,.046,pay=.012,yuk=.3); dugme(c,.024,(60,150,255),2,.75,pay=.022)
# kuskun: arkada kuyruğa giden kayış
for s in(1,-1): serit([isin([0,YC,z],[s*np.sin(th),np.cos(th),0],1.2)[0] for z,th in zip(np.linspace(-.40,-.70,16),np.linspace(.55,.16,16))],.030,DERI,'deri',.010,.005,kenar=KOYU,say=22)
dugme(isin([0,YC,-.52],[np.sin(.42),np.cos(.42),0],1.2)[0],.018,pay=.012);dugme(isin([0,YC,-.52],[-np.sin(.42),np.cos(.42),0],1.2)[0],.018,pay=.012)
# başlık
HW=np.zeros(len(KEM)); HW[KI['Horse_Head']]=1
def basin(c,ax,n=40,a0=0,a1=2*np.pi):
    ax=nz(np.array(ax,float)); X=np.array([1.,0,0]); Y=nz(np.cross(ax,X)); o=[]
    for t in np.linspace(a0,a1,n):
        l,_=isin(c,X*np.cos(t)+Y*np.sin(t),.4)
        if l is not None: o.append(l)
    return np.array(o)
hw=lambda m:np.repeat(HW[None],m,0)
def bs(yol,gen=.020,kap=False,say=40,**k): return serit(yol,gen,DERI,'deri',.005,.0045,kapali=kap,kenar=KOYU,say=None if kap else say,w=hw(len(yol) if kap else say),**k)
bs(basin([0,1.935,1.575],[0,-.62,.78],44),.024,True)       # burunluk
gem={}
for s in(1,-1):
    ag=isin([0,1.845,1.612],[s,0,0],.4)[0]; g=ag+np.array([s*.010,0,0]); gem[s]=g; halka(g,[s,0,.1],.030,.0042,DEMIR,'celik',HW)
    yan=[isin([0,y,z],[s,.0,0],.5)[0] for y,z in zip(np.linspace(1.875,2.225,14),np.interp(np.linspace(1.875,2.225,14),[1.875,1.96,2.07,2.15,2.225],[1.585,1.475,1.352,1.308,1.292]))]; bs(yan+[isin([0,2.0,1.262],[s*np.sin(a),np.cos(a),0],.5)[0] for a in np.linspace(.42,0,6)],say=30)
    dugme(isin([0,2.150,1.308],[s,0,0],.5)[0],.019,pay=.008,w=HW)
    bs([isin([0,y,z],[s,0,0],.5)[0] for y,z in zip(np.linspace(2.18,1.835,10),np.linspace(1.300,1.262,10))]+[isin([0,1.95,1.262],[s*np.sin(a),-np.cos(a),0],.5)[0] for a in np.linspace(.6,0,5)],.014,say=24)
bs([isin([0,2.03,1.36],[np.sin(a),np.cos(a)*.86,np.cos(a)*.5],.5)[0] for a in np.linspace(-1.40,1.40,25)],.020)  # alınlık
l=isin([0,2.03,1.36],[0,.86,.5],.5)[0]; dugme(l,.022,pay=.008,w=HW); dugme(l,.012,(60,150,255),2,.8,pay=.014,w=HW)
# dizgin: gemden kaşa, sarkarak; başla sırt arasında ağırlık kayar
SW=np.zeros(len(KEM)); SW[KI['Horse_Spine_2']]=1
el=np.array([0,1.77,.37])
for s in(1,-1):
    a=gem[s]+[s*.004,-.028,-.012]; b=el+[s*.035,0,0]; m=26; t=np.linspace(0,1,m)[:,None]; Y=a*(1-t)+b*t; Y[:,1]-=(np.sin(np.pi*t[:,0])**.9)*.10; Y[:,0]+=s*np.sin(np.pi*t[:,0])*.085
    for i in range(2,m-1):
        l,n=yakin(Y[i]); h=(Y[i]-l)@n
        if h<.022: Y[i]=l+n*.022
    for _ in range(3): Y[1:-1]=(Y[:-2]+2*Y[1:-1]+Y[2:])/4
    w=HW*(1-t)**1.0+SW*t; aw=agr(Y); o=(np.sin(np.pi*t))*.55; w=w*(1-o)+aw*o; T=nz(np.gradient(Y,axis=0)); N=nz(np.array([s,.0,0.])-T*(T@np.array([s,0,0.]))[:,None]); serit(Y,.017,DERI,'deri',izd=False,yon=N,kal=.004,w=w,kenar=KOYU)
Y=np.array([el+[x,-.004*np.cos(x*40),0] for x in np.linspace(-.036,.036,6)]); serit(Y,.017,DERI,'deri',izd=False,yon=np.array([0,1,0.]),kal=.004,w=np.repeat(SW[None],6,0))
# üzengi
S1=np.zeros(len(KEM)); S1[KI['Horse_Spine_1']]=1
UZ=[]
for s in(1,-1):
    ust=sirt(.15,s*.95)[0]; yn=yakin(ust)[1]; alt=np.array([s*.405,.875,.285]); t=np.linspace(0,1,14)[:,None]; Y=(ust+yn*.045)*(1-t)+alt*t; 
    for i in range(14):
        l,n=yakin(Y[i]); h=(Y[i]-l)@n
        if h<.045: Y[i]=l+n*.045
    serit(Y,.030,DERI,'deri',izd=False,yon=np.array([s,0,0.]),kal=.005,w=np.repeat(S1[None],14,0),kenar=KOYU); halka(alt+[0,-.068,0],[0,0,1],.066,.0065,DEMIR,'celik',S1,18,7,.86); q=alt+[0,-.132,0]; V=np.array([[a,b,c] for a in(-.058,.058) for b in(-.006,.006) for c in(-.030,.030)])+q; F=[[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[0,2,6],[0,6,4],[1,5,7],[1,7,3]]; V=V[np.array(F).ravel()]; ekle(V,np.arange(36).reshape(-1,3),DEMIR,'celik',1,.4,.4,None,np.repeat(S1[None],36,0)); UZ.append(q.round(3).tolist())
K={k:np.concatenate(v) for k,v in K.items()}; print('takim',len(K['p']),len(K['f']),'uzengi',UZ)
np.savez('/tmp/w/at/parca.npz',**{f'{a}_{k}':v for a,X in(('G',G),('S',S),('K',K)) for k,v in X.items()})
json.dump(dict(uz=UZ,el=el.tolist()),open('/tmp/w/at/olcu.json','w'))
