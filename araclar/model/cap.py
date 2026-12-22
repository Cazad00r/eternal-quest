import numpy as np, numba as nb
@nb.njit
def tri_dp(P):
    n=len(P); W=np.full((n,n),1e18); K=np.zeros((n,n),np.int64)
    for i in range(n-1): W[i,i+1]=0
    for d in range(2,n):
        for i in range(n-d):
            j=i+d
            for k in range(i+1,j):
                a=P[k]-P[i]; b=P[j]-P[i]; c=np.array([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]); l=max((a**2).sum(),(b**2).sum(),((P[j]-P[k])**2).sum())
                w=W[i,k]+W[k,j]+np.sqrt((c**2).sum())+.08*l
                if w<W[i,j]: W[i,j]=w; K[i,j]=k
    return K
def caps(X,T,col,mn=3,mx=420):
    """X köşe konumları (kaplama dikişinde yinelenen), T üçgenler, col köşe rengi. Delik kapakları: [(köşe üçlüsü, renk köşesi)]"""
    u,inv=np.unique(np.round(X*1e5).astype(np.int64),axis=0,return_inverse=True); inv=inv.reshape(-1); F=inv[T]; rep=np.zeros(len(u),int); rep[inv]=np.arange(len(X)); E={}
    for t in range(len(F)):
        for q in range(3): E[(F[t,q],F[t,(q+1)%3])]=T[t,q]
    nx={}
    for (a,b),v in E.items():
        if (b,a) not in E: nx.setdefault(b,[]).append(a); rep[a]=v
    out=[]; sizes=[]
    while nx:
        s=next(iter(nx)); path=[s]; at={s:0}; c=s
        while c in nx:
            d=nx[c].pop(); 
            if not nx[c]: del nx[c]
            if d in at: # halka kapandı
                loop=path[at[d]:]; 
                for q in loop[1:]: at.pop(q,None)
                path=path[:at[d]+1]; c=d; 
                if mn<=len(loop)<=mx: 
                    sizes.append(len(loop)); r=rep[np.array(loop)]; K=tri_dp(X[r].astype(np.float64)); st=[(0,len(r)-1)]; md=np.median(col[r],0)
                    while st:
                        i,j=st.pop()
                        if j-i<2: continue
                        k=K[i,j]; t=r[[i,k,j]]; sat=(col[t].max(1)-col[t].min(1))/(col[t].max(1)+4); e=np.abs(col[t]-md).sum(1)+90*np.clip(.45-sat,0,1); out.append((t,t[e.argmin()])); st+=[(i,k),(k,j)]
                if len(path)==1 and c not in nx: break
                continue
            at[d]=len(path); path.append(d); c=d
    print('delik',len(sizes),sorted(sizes)[::-1][:14],'kapak',len(out)); return out

def trim(X,T,ears=6):
    """Kesik kenarındaki dişleri atar"""
    u,inv=np.unique(np.round(X*1e5).astype(np.int64),axis=0,return_inverse=True); inv=inv.reshape(-1); n=len(u)
    for _ in range(ears):
        F=inv[T]; e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); k=np.minimum(e[:,0],e[:,1])*n+np.maximum(e[:,0],e[:,1]); _,i,c=np.unique(k,return_inverse=True,return_counts=True); b=(c[i]==1).reshape(3,-1).sum(0); g=b<2
        if g.all(): break
        T=T[g]
    return T
def ease(X,T,it=14):
    """Kesik kenarını yumuşatır"""
    u,inv=np.unique(np.round(X*1e5).astype(np.int64),axis=0,return_inverse=True); inv=inv.reshape(-1); n=len(u); Y=np.zeros((n,3)); Y[inv]=X; F=inv[T]; e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); k=np.minimum(e[:,0],e[:,1])*n+np.maximum(e[:,0],e[:,1]); _,i,c=np.unique(k,return_inverse=True,return_counts=True); b=e[c[i]==1]; 
    if not len(b): return X
    for _ in range(it):
        S=np.zeros((n,3)); C=np.zeros(n); np.add.at(S,b[:,0],Y[b[:,1]]); np.add.at(S,b[:,1],Y[b[:,0]]); np.add.at(C,b[:,0],1); np.add.at(C,b[:,1],1); m=C>1; Y[m]=.5*Y[m]+.5*S[m]/C[m,None]
    return Y[inv]
