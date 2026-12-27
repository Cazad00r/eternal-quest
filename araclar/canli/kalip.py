# Blender'sız model kalıbı: alan (sdf) ya da hazır parçadan ağ, sadeleştirme, açma, boyama ve doğrudan .k dosyası.
# Yalnız numpy, scipy, numba ve skimage ister. Hareketler yapay.py, gürültü ve boya işleri yontu.py içindendir.
import sys, os, types, json, gzip, struct
KL=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,KL)
for a in('bpy','bmesh','mathutils','mathutils.bvhtree'):
    if a not in sys.modules: m=types.ModuleType(a); m.Vector=m.BVHTree=object; sys.modules[a]=m
from yontu import *; import numba as nb
from skimage.measure import marching_cubes
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
INSAN=os.path.join(KL,'../../insan/')
V3=lambda *a:np.array(a,float)
# ---------- Alan: ('k',a,b,ra,rb,k) kapsül, ('e',m,yarı çaplar,k[,euler derece]) yumurta. k: komşuya kaynama payı; ('-',parça): oyar
def _kap(P,a,b,ra,rb):
    a,b=np.asarray(a,float),np.asarray(b,float); v=b-a; t=np.clip(((P-a)@v)/max(v@v,1e-12),0,1); return np.linalg.norm(P-a-t[...,None]*v,axis=-1)-(ra+(rb-ra)*t)
def _yum(P,m,r,e=None):
    q=P-np.asarray(m,float); r=np.asarray(r,float)
    if e is not None: q=R.from_euler('XYZ',e,degrees=True).inv().apply(q.reshape(-1,3)).reshape(q.shape)
    k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/r**2,axis=-1); return np.where(k0<1e-6,-r.min(),k0*(k0-1)/np.maximum(k1,1e-9))
def _d(P,q): return _kap(P,*q[1:5]) if q[0]=='k' else _yum(P,q[1],q[2],q[4] if len(q)>4 else None)
def _kut(q):
    if q[0]=='k': a,b=np.asarray(q[1],float),np.asarray(q[2],float); r=max(q[3],q[4]); return np.minimum(a,b)-r,np.maximum(a,b)+r
    r=np.max(q[2]) if len(q)>4 and q[4] is not None else np.asarray(q[2],float); return np.asarray(q[1],float)-r,np.asarray(q[1],float)+r
def aynala(L):
    """x yönünde eşini ekler"""
    o=[]
    for q in L:
        o.append(q); m=lambda v:np.asarray(v,float)*[-1,1,1]
        if q[0]=='-': o.append(('-',aynala([q[1]])[1]))
        elif q[0]=='k': o.append(('k',m(q[1]),m(q[2]),*q[3:]))
        else: o.append(('e',m(q[1]),q[2],q[3],*([(q[4][0],-q[4][1],-q[4][2])] if len(q)>4 and q[4] is not None else [])))
    return o
def alan(L,h,pay=.05):
    lo=np.min([_kut(q)[0] for q in L if q[0]!='-'],0)-pay; hi=np.max([_kut(q)[1] for q in L if q[0]!='-'],0)+pay; n=np.ceil((hi-lo)/h).astype(int)+1; ax=[lo[i]+np.arange(n[i])*h for i in range(3)]; D=np.full(n,9.,np.float32)
    for q in L:
        cik=q[0]=='-'; q=q[1] if cik else q; k=q[5] if q[0]=='k' else q[3]; a,b=_kut(q); s=[slice(max(0,int((a[i]-k-pay-lo[i])/h)),min(n[i],int((b[i]+k+pay-lo[i])/h)+2)) for i in range(3)]; P=np.stack(np.meshgrid(*[ax[i][s[i]] for i in range(3)],indexing='ij'),-1); d=_d(P,q); e=D[tuple(s)]
        if cik: t=np.maximum(k-np.abs(e+d),0)/k; D[tuple(s)]=np.maximum(e,-d)+t*t*k*.25
        else: t=np.maximum(k-np.abs(e-d),0)/k; D[tuple(s)]=np.minimum(e,d)-t*t*k*.25
    V,F,_,_=marching_cubes(D,0.,spacing=(h,h,h)); return yumla(V+lo,F[:,::-1] if _hacim(V,F)<0 else F,6)
def _hacim(V,F): return np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]])).sum()
def _kom(F,n): i=np.r_[F[:,0],F[:,1],F[:,2]]; j=np.r_[F[:,1],F[:,2],F[:,0]]; A=coo_matrix((np.ones(len(i)*2),(np.r_[i,j],np.r_[j,i])),shape=(n,n)).tocsr(); A.data[:]=1; return A,np.maximum(np.asarray(A.sum(1)),1)
def yumla(V,F,tur=4):
    A,g=_kom(F,len(V))
    for _ in range(tur): V=V+.5*((A@V)/g-V); V=V-.52*((A@V)/g-V)
    return V,F
# ---------- Sadeleştirme: kenar kapatma, dördün hatası (yakın yüzey korunur)
@nb.njit(cache=True)
def _qem(V,F,hedef,sert):
    nv,nf=len(V),len(F); Q=np.zeros((nv,10)); canli=np.ones(nf,nb.boolean); N=np.zeros((nf,3)); E=np.zeros((nf,4)); kirli=np.zeros(nf,nb.boolean); kenar=np.zeros(nv,nb.boolean); hf=nf; ref=np.zeros(nf*40,nb.int64); bas=np.zeros(nv,nb.int64); say=np.zeros(nv,nb.int64)
    def _nor(a,b,c): x=np.cross(b-a,c-a); l=np.sqrt((x*x).sum()); return x/(l if l>1e-20 else 1.)
    def _ver(q,x,y,z): return q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9]
    def _hata(Q,V,kenar,a,b,p):
        q=Q[a]+Q[b]; d=q[0]*(q[4]*q[7]-q[5]*q[5])-q[1]*(q[1]*q[7]-q[5]*q[2])+q[2]*(q[1]*q[5]-q[4]*q[2])
        if abs(d)>1e-14 and not(kenar[a] and kenar[b]):
            p[0]=-1/d*(q[3]*(q[4]*q[7]-q[5]*q[5])-q[1]*(q[6]*q[7]-q[5]*q[8])+q[2]*(q[6]*q[5]-q[4]*q[8])); p[1]=1/d*(q[3]*(q[1]*q[7]-q[2]*q[5])-q[0]*(q[6]*q[7]-q[8]*q[5])+q[2]*(q[6]*q[2]-q[8]*q[1]))
            p[2]=-1/d*(q[3]*(q[1]*q[5]-q[2]*q[4])-q[0]*(q[6]*q[5]-q[8]*q[4])+q[1]*(q[6]*q[2]-q[8]*q[1])); m=(V[a]+V[b])/2; u=((V[a]-V[b])**2).sum()
            if ((p-m)**2).sum()<u*1.5: return _ver(q,p[0],p[1],p[2])
        m=(V[a]+V[b])/2; e1=_ver(q,V[a][0],V[a][1],V[a][2]); e2=_ver(q,V[b][0],V[b][1],V[b][2]); e3=_ver(q,m[0],m[1],m[2]); e=min(e1,e2,e3); p[:]=V[a] if e==e1 else (V[b] if e==e2 else m); return e
    p=np.zeros(3)
    for t in range(nf):
        a,b,c=F[t]; n=_nor(V[a],V[b],V[c]); N[t]=n; d=-(n*V[a]).sum(); w=np.sqrt((np.cross(V[b]-V[a],V[c]-V[a])**2).sum())
        q=np.array([n[0]*n[0],n[0]*n[1],n[0]*n[2],n[0]*d,n[1]*n[1],n[1]*n[2],n[1]*d,n[2]*n[2],n[2]*d,d*d])*w
        for j in range(3): Q[F[t,j]]+=q
    for tur in range(200):
        if hf<=hedef: break
        if tur%4==0:
            say[:]=0
            for t in range(nf):
                if canli[t]:
                    for j in range(3): say[F[t,j]]+=1
            s=0
            for v in range(nv): bas[v]=s; s+=say[v]; say[v]=0
            for t in range(nf):
                if canli[t]:
                    for j in range(3): v=F[t,j]; ref[bas[v]+say[v]]=t*4+j; say[v]+=1
            son=s
            if tur==0:
                for v in range(nv): # açık kenar
                    for i in range(say[v]):
                        r=ref[bas[v]+i]; t=r>>2; j=r&3; u=F[t,(j+1)%3]; k=0
                        for i2 in range(say[v]):
                            t2=ref[bas[v]+i2]>>2
                            if F[t2,0]==u or F[t2,1]==u or F[t2,2]==u: k+=1
                        if k==1: kenar[v]=True; kenar[u]=True
                for t in range(nf):
                    for j in range(3): E[t,j]=_hata(Q,V,kenar,F[t,j],F[t,(j+1)%3],p)
                    E[t,3]=min(E[t,0],E[t,1],E[t,2])
        kirli[:]=False; esik=1e-13*float(tur+3)**sert
        for t in range(nf):
            if not canli[t] or E[t,3]>esik or kirli[t]: continue
            for j in range(3):
                if E[t,j]<esik:
                    a=F[t,j]; b=F[t,(j+1)%3]
                    if kenar[a]!=kenar[b]: continue
                    _hata(Q,V,kenar,a,b,p); ters=False
                    for v,o in((a,b),(b,a)):
                        for i in range(say[v]):
                            r=ref[bas[v]+i]; t2=r>>2; s=r&3
                            if not canli[t2]: continue
                            i1=F[t2,(s+1)%3]; i2=F[t2,(s+2)%3]
                            if i1==o or i2==o: continue
                            d1=V[i1]-p; d2=V[i2]-p; l1=np.sqrt((d1*d1).sum())+1e-20; l2=np.sqrt((d2*d2).sum())+1e-20
                            if abs((d1*d2).sum()/(l1*l2))>.9995: ters=True; break
                            n=_nor(p,V[i1],V[i2])
                            if (n*N[t2]).sum()<.25: ters=True; break
                        if ters: break
                    if ters or son+say[a]+say[b]>=len(ref): continue
                    V[a]=p; Q[a]+=Q[b]; yb=son; k=0
                    for v in(a,b):
                        for i in range(say[v]):
                            r=ref[bas[v]+i]; t2=r>>2; s=r&3
                            if not canli[t2]: continue
                            i1=F[t2,(s+1)%3]; i2=F[t2,(s+2)%3]; o=b if v==a else a
                            if i1==o or i2==o: canli[t2]=False; hf-=1; continue
                            F[t2,s]=a; kirli[t2]=True; N[t2]=_nor(V[F[t2,0]],V[F[t2,1]],V[F[t2,2]])
                            for q in range(3): E[t2,q]=_hata(Q,V,kenar,F[t2,q],F[t2,(q+1)%3],p)
                            E[t2,3]=min(E[t2,0],E[t2,1],E[t2,2]); ref[yb+k]=r; k+=1
                    p[:]=V[a]; bas[a]=yb; say[a]=k; son+=k; break
            if hf<=hedef: break
    return canli
def sade(V,F,hedef,sert=7):
    if len(F)<=hedef: return V.copy(),F.copy()
    b=np.ptp(V,axis=0).max(); m=V.mean(0); v=((V-m)/b).copy(); f=F.astype(np.int64).copy(); c=_qem(v,f,int(hedef),float(sert)); f=f[c]; u,i=np.unique(f,return_inverse=True); return v[u]*b+m,i.reshape(-1,3)
def kaynak(V,F,e=1e-5):
    q,i,j=np.unique(np.round(V/e).astype(np.int64),axis=0,return_index=True,return_inverse=True); f=j.reshape(-1)[F]; f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]; return V[i],f
# ---------- Parça toplayıcı: her köşe tür (boya), boy oranı t ve kemik ağırlığı taşır
class Kalip:
    def __init__(s,adl,par,p0): s.adl,s.par,s.p0=list(adl),list(par),np.array(p0,float); s.P=[];s.F=[];s.W=[];s.E=[];s.n=0;s.g=0;s.keskin=[]
    def ix(s,b): return s.adl.index(b) if isinstance(b,str) else b
    def ekle(s,V,F,kemik,tur,t=None,keskin=False,yon=True):
        """kemik: ad, ya da (nv,nb) ağırlık"""
        V,F=np.asarray(V,float),np.asarray(F)
        if yon and _hacim(V-V.mean(0),F)<0: F=F[:,::-1]
        nb_=len(s.adl); W=np.asarray(kemik,float) if np.ndim(kemik)==2 else np.eye(nb_)[np.full(len(V),s.ix(kemik))]; s.P.append(V);s.F.append(F+s.n);s.n+=len(V);s.W.append(W);s.E.append(np.c_[np.full(len(V),tur),np.zeros(len(V)) if t is None else t,np.full(len(V),s.g),np.full(len(V),keskin)]); s.g+=1; return s
    def boru(s,P,r,kemik,tur,seg=9,duz=1.,yon=None,keskin=False,kapak=True):
        V,F=boru(P,r,seg,kapak,duz,yon); n=len(P); t=np.repeat(np.linspace(0,1,n),seg); t=np.r_[t,0,1] if kapak else t
        if np.ndim(kemik)==2 and len(kemik)==n: kemik=np.repeat(kemik,seg,0); kemik=np.r_[kemik,kemik[:1],kemik[-1:]] if kapak else kemik
        return s.ekle(V,F,kemik,tur,t,keskin,kapak)
    def al(s): return np.concatenate(s.P),np.concatenate(s.F),np.concatenate(s.W),np.concatenate(s.E)
def ikiYuz(V,F,kal):
    """açık yüzeye kalınlık verir: içi ve dışı olan levha"""
    N=normal(V,F); n=len(V); A={}
    for a,b,c in F:
        for e in((a,b),(b,c),(c,a)): A[e]=A.get(e,0)+1
    K=[e for e in A if (e[1],e[0]) not in A]; f=[list(q) for q in F]+[[c+n,b+n,a+n] for a,b,c in F]
    for a,b in K: f+=[[b,a,a+n],[b,a+n,b+n]]
    return np.r_[V,V-N*kal],np.array(f)
# ---------- Kaplama paftası
def _taban(n): n=bir(n); u=bir(np.cross([0,1,0] if abs(n[1])<.9 else [0,0,1],n)); return u,np.cross(n,u)
def acP(V,F,g,NS,enaz=14):
    """yüzleri düz paftalara böler -> pafta numarası, paftaların (u,v,kaydırma) dönüşümü"""
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); al=np.linalg.norm(fn,axis=1)+1e-15; n=bir(NS[F].mean(1)*.7+fn/al[:,None]*.3); D=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],float); lb=(n@D.T).argmax(1); m=len(F)
    e=np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1); t=np.tile(np.arange(m),3); o=np.lexsort((e[:,1],e[:,0])); e,t=e[o],t[o]; q=(e[1:]==e[:-1]).all(1); I,J=t[:-1][q],t[1:][q]; I,J=np.r_[I,J],np.r_[J,I]
    for _ in range(6): # çoğunluk: kırpıntı pafta azalır
        H=np.zeros((m,6)); np.add.at(H,(I,lb[J]),1); H[np.arange(m),lb]+=1.1; H*=(n@D.T>.15); lb=H.argmax(1)
    for _ in range(5):
        s=lb[I]==lb[J]; k,c=connected_components(coo_matrix((np.ones(s.sum()),(I[s],J[s])),shape=(m,m)),directed=False); by=np.bincount(c,minlength=k); kuc=by[c]<enaz
        if not kuc.any(): break
        H=np.zeros((m,6)); w=~kuc[J]; np.add.at(H,(I[w],lb[J[w]]),1); H*=(n@D.T>-.05); y=kuc&(H.max(1)>0); lb[y]=H[y].argmax(1)
        if not y.any(): break
    T=[]
    for i in range(k): u,v=_taban((fn[c==i]).sum(0)); T.append((u,v))
    return c,T
def paftala(V,F,c,T,olcek,B,pay=2.):
    """paftaları resme dizer -> her paftanın (u,v,ölçek,kayma)"""
    k=len(T); q=np.zeros((k,2)); s=np.zeros((k,2)); A=[]
    for i in range(k):
        P=V[np.unique(F[c==i])]; u,v=T[i]; X=np.c_[P@u,P@v]; en=None
        for a in np.arange(0,90,10):
            r=np.radians(a); Y=X@np.array([[np.cos(r),-np.sin(r)],[np.sin(r),np.cos(r)]]); w=np.ptp(Y,axis=0)
            if en is None or w[0]*w[1]<en[0]: en=(w[0]*w[1],a)
        r=np.radians(en[1]); u,v=u*np.cos(r)+v*np.sin(r),-u*np.sin(r)+v*np.cos(r)
        X=np.c_[P@u,P@v]; 
        if np.ptp(X[:,1])>np.ptp(X[:,0]): u,v=v,-u; X=np.c_[P@u,P@v]
        A.append((u,v)); s[i]=X.min(0); q[i]=np.ptp(X,axis=0)*olcek[i]
    sr=np.argsort(-q[:,1])
    def dene(z):
        ust=np.zeros(B); yer=np.zeros((k,2))
        for i in sr:
            w,h=q[i]*z*B+2*pay; wi=int(np.ceil(w))
            if wi>B: return None
            m=np.lib.stride_tricks.sliding_window_view(ust,wi).max(1); x=int(m.argmin()); y=m[x]
            if y+h>B: return None
            ust[x:x+wi]=y+h; yer[i]=x+pay,y+pay
        return yer
    lo,hi=0.,1.2/np.sqrt((q[:,0]*q[:,1]).sum()); yer=None
    for _ in range(16):
        z=(lo+hi)/2; y=dene(z)
        if y is None: hi=z
        else: lo,yer=z,y
    return [(A[i][0],A[i][1],olcek[i]*lo,yer[i]/B-s[i]*olcek[i]*lo) for i in range(k)]
def uvK(V,F,c,M):
    """köşe başına kaplama yeri (m,3,2), y aşağı"""
    U=np.array([m[0] for m in M]); W=np.array([m[1] for m in M]); z=np.array([m[2] for m in M]); o=np.array([m[3] for m in M]); P=V[F]; return np.stack([np.einsum('mij,mj->mi',P,U[c])*z[c][:,None]+o[c][:,0:1],np.einsum('mij,mj->mi',P,W[c])*z[c][:,None]+o[c][:,1:2]],-1)
@nb.njit(cache=True)
def _golge(P,N,V,F,D,uz):
    o=np.ones(len(P)); m=len(F); A=V[F[:,0]]; B=V[F[:,1]]-A; C=V[F[:,2]]-A; M=A+(B+C)/3; r=np.zeros(m)
    for t in range(m): r[t]=np.sqrt(max(((A[t]-M[t])**2).sum(),((A[t]+B[t]-M[t])**2).sum(),((A[t]+C[t]-M[t])**2).sum()))
    for i in range(len(P)):
        s=P[i]+N[i]*uz*.03; top=0.; L=[t for t in range(m) if ((M[t]-s)**2).sum()<(uz+r[t])**2]
        for d0 in D:
            d=d0+N[i]*1.03; d=d/np.sqrt((d*d).sum()); en=uz
            for t in L:
                h=np.cross(d,C[t]); a=(B[t]*h).sum()
                if abs(a)<1e-12: continue
                q=s-A[t]; u=(q*h).sum()/a
                if u<0 or u>1: continue
                w=np.cross(q,B[t]); v=(d*w).sum()/a
                if v<0 or u+v>1: continue
                z=(C[t]*w).sum()/a
                if 1e-5<z<en: en=z
            if en<uz: top+=1-(en/uz)**.8*.6
        o[i]=1-top/len(D)
    return o
@nb.njit(cache=True)
def _ras(U,B):
    I=np.full((B,B),-1,nb.int32); W=np.zeros((B,B,3),nb.float32)
    for t in range(len(U)):
        a,b,c=U[t]; d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        x0=max(0,int(min(a[0],b[0],c[0])-1)); x1=min(B-1,int(max(a[0],b[0],c[0])+1)); y0=max(0,int(min(a[1],b[1],c[1])-1)); y1=min(B-1,int(max(a[1],b[1],c[1])+1)); e=.8/np.sqrt(abs(d))
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                s=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d; r=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d
                if s<-e or r<-e or s+r>1+e: continue
                ic=s>=0 and r>=0 and s+r<=1
                if I[y,x]>=0 and not ic: continue
                s=min(max(s,0.),1.); r=min(max(r,0.),1.-s); I[y,x]=t; W[y,x,0]=1-s-r; W[y,x,1]=s; W[y,x,2]=r
    return I,W
# ---------- Kaplama: ETC1, blok başına tek renk ve tek tablo (oyunun açıcısı bunu bekler)
MOD=np.array([[2,8],[5,17],[9,29],[13,42],[18,60],[24,80],[33,106],[47,183]],float)
@nb.njit(cache=True)
def _etc(im,MOD):
    h,w=im.shape[:2]; bw,bh=(w+3)//4,(h+3)//4; o=np.zeros((bw*bh,8),nb.uint8); px=np.zeros((16,3)); kr=np.array([.35,.5,.15])
    for by in range(bh):
        for bx in range(bw):
            for x in range(4):
                for y in range(4): px[x*4+y]=im[min(h-1,by*4+y),min(w-1,bx*4+x)]
            ort=np.zeros(3)
            for i in range(16): ort+=px[i]/16
            en=1e18; T=0; C=np.zeros(3,nb.int64); 
            for kay in(0.,-10.,10.,-20.,20.):
                c5=np.zeros(3,nb.int64); c=np.zeros(3)
                for k in range(3): c5[k]=int(min(31,max(0,np.round((ort[k]+kay)*31/255)))); c[k]=(c5[k]<<3)|(c5[k]>>2)
                for t in range(8):
                    e=0.
                    for i in range(16):
                        b=1e18
                        for m in(MOD[t,0],MOD[t,1],-MOD[t,0],-MOD[t,1]):
                            z=0.
                            for k in range(3): v=min(255.,max(0.,c[k]+m))-px[i,k]; z+=v*v*kr[k]
                            if z<b: b=z
                        e+=b
                        if e>=en: break
                    if e<en: en=e; T=t; C[:]=c5
            hi=0; lo=0; c=np.zeros(3)
            for k in range(3): c[k]=(C[k]<<3)|(C[k]>>2)
            for i in range(16):
                b=1e18; q=0
                for j,m in enumerate((MOD[T,0],MOD[T,1],-MOD[T,0],-MOD[T,1])):
                    z=0.
                    for k in range(3): v=min(255.,max(0.,c[k]+m))-px[i,k]; z+=v*v*kr[k]
                    if z<b: b=z; q=j
                hi|=(q>>1)<<i; lo|=(q&1)<<i
            a=o[by*bw+bx]; a[0]=C[0]<<3; a[1]=C[1]<<3; a[2]=C[2]<<3; a[3]=T<<5|T<<2|2; a[4]=hi>>8; a[5]=hi&255; a[6]=lo>>8; a[7]=lo&255
    return o
def kaplama(im):
    a=np.asarray(im,float); H,W=a.shape[:2]; O=[]; n=0
    while True:
        O.append(_etc(a,MOD)); n+=1
        if max(a.shape[:2])==1: break
        l=(a/255)**2.2; h,w=l.shape[:2]; h2,w2=max(1,h//2),max(1,w//2); l=l[:h2*2 if h>1 else 1,:w2*2 if w>1 else 1]; l=l.reshape(h2,-1,w2,l.shape[1]//w2,3).mean((1,3)); a=l**(1/2.2)*255
    raw=np.concatenate(O); return [W,H,n],raw[:,:4].tobytes()+raw[:,4:].tobytes()
# ---------- Dosya
def _dizi(a,c0):
    a=np.ascontiguousarray(a).reshape(-1); N=a.size; c=c0 if N%c0==0 else 1; a=a.reshape(-1,c)
    if a.itemsize==1: return a.view('u1').T.tobytes()
    q=a.astype(np.int64).T; d=np.diff(q,axis=1,prepend=0); d=((d+32768)&65535)-32768; z=(((d<<1)^(d>>31))&65535).astype('<u2').reshape(-1); return (z&255).astype('u1').tobytes()+(z>>8).astype('u1').tobytes()
def bitir(k,K,boya,klip,lod,B=512,x=None,kil=None,olcek=None,isin=40,guz=.45,ic=None,cikti=None,puruz=None,**h):
    """K: Kalip. boya(P,N,E,AO,r)->renk (n,3), x(P,N,E)->(parlaklık, ışıma, madde) köşe başına. kil(ag): tutam ekler. olcek(E ort, P ort)->pafta yoğunluğu"""
    V,F,W,E=K.al(); 
    if puruz is not None: N0=normal(V,F); V=V+puruz(V,N0,E)[:,None]*N0
    Ny=normal(V,F); ky=cKDTree(V)
    if E[:,3].any(): fy=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    # her parça kendi payı kadar sadeleşir: küçük parça kaybolmaz
    gr=E[F[:,0],2].astype(int); ng=gr.max()+1; ala=np.bincount(gr,np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1),ng); py=np.maximum(ala,1e-9)**.62; adt=np.bincount(gr,minlength=ng); pr=[F[gr==g] for g in range(ng)]
    def duzey(hedef):
        kal=np.minimum(adt,np.maximum(hedef*py/py.sum(),4)); 
        for _ in range(8): a=hedef-kal.sum(); s=kal<adt; kal=np.where(s,np.minimum(adt,np.maximum(4,kal+a*py*s/max((py*s).sum(),1e-9))),kal)
        VV=[];FF=[];GG=[];n=0
        for g in range(ng):
            u,i=np.unique(pr[g],return_inverse=True); v,f=sade(V[u],i.reshape(-1,3),max(4,int(kal[g]))) if hedef else (V[u],i.reshape(-1,3)); 
            if not len(f): continue
            VV.append(v);FF.append(f+n);GG.append(np.full(len(v),g));n+=len(v)
        return np.concatenate(VV),np.concatenate(FF),np.concatenate(GG)
    ks=[cKDTree(V[E[:,2]==g]) for g in range(ng)]; ki=[np.nonzero(E[:,2]==g)[0] for g in range(ng)]
    def bilgi(v,g): # en yakın kaynak köşesinden
        o=np.zeros(len(v),int)
        for q in np.unique(g): s=g==q; o[s]=ki[q][ks[q].query(v[s])[1]]
        return o
    L=[duzey(n) for n in lod]; v0,f0,g0=L[0]; c0,T=acP(v0,f0,g0,Ny[bilgi(v0,g0)]); ec=np.array([E[bilgi(v0,g0)][f0[c0==i]].reshape(-1,4).mean(0) for i in range(len(T))]); pc=np.array([v0[f0[c0==i]].reshape(-1,3).mean(0) for i in range(len(T))]); M=paftala(v0,f0,c0,T,np.ones(len(T)) if olcek is None else np.array([olcek(a,b) for a,b in zip(ec,pc)]),B)
    fn0=bir(np.cross(v0[f0[:,1]]-v0[f0[:,0]],v0[f0[:,2]]-v0[f0[:,0]])); fm0=v0[f0].mean(1); gf0=g0[f0[:,0]]; r_=np.random.default_rng(4); D=r_.normal(size=(isin,3)); D/=np.linalg.norm(D,axis=1,keepdims=True); kv,kf,_=L[1] if ic is None else ic
    ag=None; say=[]
    for i,(v,f,g) in enumerate(L):
        if i==0: c=c0
        else:
            n=bir(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])); m=v[f].mean(1); c=np.zeros(len(f),int); gf=g[f[:,0]]
            for q in np.unique(gf): a=np.nonzero(gf0==q)[0]; s=gf==q; kk=min(12,len(a)); d,j=cKDTree(fm0[a]).query(m[s],kk); d,j=d.reshape(-1,kk),j.reshape(-1,kk); w=d/(d.mean()+1e-9)+3*(1-(fn0[a][j]*n[s][:,None]).sum(2)); c[s]=c0[a[j[np.arange(len(j)),w.argmin(1)]]]
        U=uvK(v,f,c,M).clip(0,1); b=bilgi(v,g); ks_=E[b,3]>.5; key=np.c_[f.reshape(-1),np.repeat(c,3),np.where(ks_[f].reshape(-1),np.repeat(np.arange(len(f)),3)+1,0)]; q,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1,3); vi=q[:,0]; p=v[vi]; fnn=bir(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])); kes=ks_[vi]; nn=np.where(kes[:,None],fnn[ix//3],bir(Ny[b]*.75+normal(v,f)*.25)[vi]); e=E[b][vi]
        _,tk,tj=np.unique(np.round(np.c_[p*400,nn*2]).astype(int),axis=0,return_index=True,return_inverse=True); ao=_golge(p[tk],nn[tk],kv,kf,D,guz)[tj.reshape(-1)]; X=np.c_[ao*255,np.full(len(p),60),np.zeros(len(p)),np.zeros(len(p))]
        if x is not None: X[:,1:4]=x(p,nn,e)
        o=dict(p=p,f=inv,n=nn,u=U.reshape(-1,2)[ix],w=W[b][vi],x=X,kn=np.zeros(len(p)))
        if i==0:
            I,Wb=_ras(U*B-.5,B); y,xx=np.nonzero(I>=0); t=I[y,xx]; wb=Wb[y,xx][...,None]; pp=(v[f[t]]*wb).sum(1); gg=g[f[t][:,0]]; bb=bilgi(pp,gg); aoP=(ao[inv[t]][...,None]*wb).sum(1)[:,0]; nP=bir((nn[inv[t]]*wb).sum(1)*.5+Ny[bb]*.5); eP=(E[b][f[t]]*wb).sum(1); eP[:,[0,2,3]]=E[bb][:,[0,2,3]]
            C=np.zeros((B,B,3)); C[y,xx]=boya(pp,nP,eP,aoP).clip(0,1); im=resimYap(C,I>=0); ag0=dict(o); ag0['u']=np.c_[o['u'][:,0],1-o['u'][:,1]]
            if kil: a2=kil(ag0); a2['u']=np.c_[a2['u'][:,0],1-a2['u'][:,1]]; o=a2
        if ag is None: ag=o
        else: n=len(ag['p']); ag={a:np.r_[ag[a],o[a]+(n if a=='f' else 0)] for a in('p','f','n','u','w','x','kn')}
        say.append(len(o['f']))
    p=ag['p']; boy=np.abs(p).max(); ol=32000/boy if boy>3 else 10000.; uq=16000
    # her düzeyin üçgenleri kart önbelleğine göre: komşu sıraya dizilir, köşeler ilk kullanım sırasında
    F_=ag['f']; at=0; 
    for n in say: s=F_[at:at+n]; m=p[s].mean(1); F_[at:at+n]=s[np.lexsort((np.round(m[:,0]/boy*9),np.round(m[:,2]/boy*9),np.round(m[:,1]/boy*9)))] ; at+=n
    fl=F_.reshape(-1); _,ilk=np.unique(fl,return_index=True); sir=fl[np.sort(ilk)]; M_=np.full(len(p),-1); M_[sir]=np.arange(len(sir)); assert len(sir)<65536
    D_=[]; at=0
    def koy(a,c):
        nonlocal at; T_={'int16':'h','uint16':'H','int8':'b','uint8':'B'}[a.dtype.name]; b=_dizi(a,c); r=[at,int(a.size),T_,c]; D_.append(b); at+=len(b); return r
    bi,wi=dort(ag['w']); H=dict(k=k,kemik=K.adl,par=[int(q) for q in K.par],p0=np.round(K.p0,5).tolist(),lod=[n*3 for n in say],**h); H.update(ol=ol,uq=uq); R_=lambda a:np.round(a)
    H['p']=koy(R_(p[sir]*ol).astype('i2'),3); H['nr']=koy(np.c_[R_(ag['n'][sir]*127),np.zeros(len(sir))].astype('i1'),4); H['u']=koy(R_(ag['u'][sir]*uq).astype('i2'),2); H['x']=koy(np.clip(R_(ag['x'][sir]),0,255).astype('u1'),4); H['b']=koy(bi[sir],4); H['w']=koy(wi[sir],4); H['i']=koy(M_[fl].astype('u2'),1); H['klip']={}
    for a,(sn,v,Q,P,*_) in klip.items(): Q,P=klipSade(sn,Q,P,24); H['klip'][a]=dict(sn=round(float(sn),3),v=round(float(v),3),n=len(Q),q=koy(R_(Q*16000).astype('i2').reshape(len(Q),-1),Q.shape[1]*4),r=koy(R_(P.reshape(len(P),-1)*ol).astype('i2'),P.reshape(len(P),-1).shape[1]))
    t,o=kaplama(im); H['tex']=[at,*t]; D_.append(o); j=json.dumps(H,ensure_ascii=False).encode(); z=gzip.compress(struct.pack('<I',len(j))+j+b''.join(D_),9,mtime=0); yol=cikti or INSAN+k+'.k'; open(yol,'wb').write(z); os.makedirs('/tmp/mob',exist_ok=True); im.save('/tmp/mob/'+k+'.png'); print(k,'köşe',len(sir),'üçgen','/'.join(map(str,say)),'pafta',len(T),len(z)>>10,'KB',{a:c['sn'] for a,c in H['klip'].items()}); return ag,im
