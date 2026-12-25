# Elle kurulan hareketler: anahtar duruşlar ve çok bacaklı yürüyüş
from ortak3 import *
from scipy.interpolate import PchipInterpolator, CubicSpline
def alt(par,b): 
    L=[b]
    for j in range(b+1,len(par)):
        if par[j] in L: L.append(j)
    return L
def uygula(Q,par,b,q,tek=False):
    """Q (n,nb,4): b kemiği ve altı dünya ekseninde q (n) kadar döner"""
    for j in ([b] if tek else alt(par,b)): Q[:,j]=(q*R.from_quat(Q[:,j])).as_quat()
def yapay(d,baz,sn,anahtar,fps=24,dongu=False,yon=1,rv=False):
    """anahtar: [(t, {kemik:(x,y,z) derece}, (dx,dy,dz))]; baz: (Q0 (nb,4), P0 (3))"""
    n=max(3,int(round(sn*fps))+1); T=np.linspace(0,1,n); t=[a[0] for a in anahtar]; K=[]; 
    for a in anahtar:
        for b in a[1]:
            if b not in K: K.append(b)
    ix={j:i for i,j in enumerate(d['J'])}; f=lambda Y:(CubicSpline(t,Y,bc_type='periodic') if dongu else PchipInterpolator(t,Y))(T)
    Q=np.repeat(baz[0][None],n,0).astype(float); P=np.repeat(np.asarray(baz[1],float)[None],n,0)+f(np.array([a[2] if len(a)>2 else (0,0,0) for a in anahtar],float))
    sir=sorted(K,key=lambda b:ix[b])
    for b in sir[::-1]:
        A=f(np.radians(np.array([a[1].get(b,(0,0,0)) for a in anahtar],float))); uygula(Q,d['par'],ix[b],R.from_rotvec(A) if rv else R.from_euler('XYZ',A))
    return sn,0.,Q,P,konum(Q,P,d['p0'],d['par'])
def karistir(a,b,w):
    """iki kaydı aynı kare sayısında karıştırır; w sayı"""
    n=len(b[2]); i=np.linspace(0,len(a[2])-1,n).round().astype(int); Qa=a[2][i]; Qb=b[2]; s=np.sign((Qa*Qb).sum(2,keepdims=True)); Q=Qa*(1-w)+Qb*s*w; Q/=np.linalg.norm(Q,axis=2,keepdims=True); return b[0],0.,Q,a[3][i]*(1-w)+b[3]*w,a[4][i]*(1-w)+b[4]*w


def cokBacak(d,baz,bacak,sn,adim,kalk,faz,yon=(0,0,1),fps=24,govde=None,duty=.6,tur=10,ekstra=None):
    """bacak: [(kemik zinciri, uç noktası (dinlenme))]; adim: metre; ayaklar yere basar, CCD ile çözülür. yon: yürüme yönü"""
    n=max(5,int(round(sn*fps))+1); Q=np.repeat(baz[0][None],n,0).astype(float); P=np.repeat(np.asarray(baz[1],float)[None],n,0); T=np.linspace(0,1,n); ix={j:i for i,j in enumerate(d['J'])}; p0,par=d['p0'],d['par']; yon=np.asarray(yon,float)
    if govde: P=P+np.array([govde(t)[0] for t in T]); 
    if govde: 
        r=par.index(-1); uygula(Q,par,r,R.from_euler('XYZ',np.radians([govde(t)[1] for t in T])))
    if ekstra: ekstra(Q,T)
    for (Z,uc),fz in zip(bacak,faz):
        Z=[ix[z] for z in Z]; uc=np.asarray(uc,float)
        for i,t in enumerate(T):
            u=(t+fz)%1
            if u<duty: h=uc+yon*adim*(.5-u/duty)
            else: q=(u-duty)/(1-duty); s=q*q*(3-2*q); h=uc+yon*adim*(s-.5)+np.array([0,kalk*np.sin(np.pi*q)**.8,0])
            for _ in range(tur):
                for z in Z[::-1]:
                    G=konum(Q[i:i+1],P[i:i+1],p0,par)[0]; e=G[Z[-1]]+R.from_quat(Q[i,Z[-1]]).apply(uc-p0[Z[-1]]); a=e-G[z]; b=h-G[z]; a/=np.linalg.norm(a)+1e-9; b/=np.linalg.norm(b)+1e-9; c=np.cross(a,b); s=np.linalg.norm(c)
                    if s<1e-4: continue
                    an=np.arctan2(s,a@b)*.8; q=R.from_rotvec(c/s*an)
                    for j in alt(par,z): Q[i,j]=(q*R.from_quat(Q[i,j])).as_quat()
                if np.linalg.norm(e-h)<.004: break
    return sn,adim/(duty*sn),Q,P,konum(Q,P,p0,par)
