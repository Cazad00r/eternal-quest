# Yontma ve boyama kitaplığı: insan gövdesi (MakeHuman, CC0) + mesafe alanıyla yontulan giysi, zırh, saç -> az üçgenli, dokulu, kemikli model
import sys; sys.path.insert(0,'/tmp/hum')
from pack import *
import xatlas, embreex, time, trimesh
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from scipy import ndimage as ni
from skimage.measure import marching_cubes
WB=['torso','head','armR','armL','foreR','foreL','legR','legL','shinR','shinL','weapon','cape','tail','tail2']+[a+str(i) for i in range(8) for a in 'ud']; WI={b:i for i,b in enumerate(WB)}
A3=lambda *v:np.array(v,float)
# ---------- Gürültü ----------
@nb.njit(parallel=True,fastmath=True,cache=True)
def _vn(p,seed):
    o=np.empty(len(p),np.float32)
    for k in nb.prange(len(p)):
        x,y,z=p[k]; i=int(np.floor(x)); j=int(np.floor(y)); l=int(np.floor(z)); fx=x-i; fy=y-j; fz=z-l; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy); fz=fz*fz*(3-2*fz); s=0.0
        for a in range(2):
            for b in range(2):
                for c in range(2):
                    h=(((i+a)*374761393+(j+b)*668265263+(l+c)*2147483647+seed*1274126177)&0xffffffff); h=((h^(h>>13))*1274126177)&0xffffffff; h^=h>>16
                    s+=((h&0xffff)/65535.0)*(fx if a else 1-fx)*(fy if b else 1-fy)*(fz if c else 1-fz)
        o[k]=s*2-1
    return o
def noise(p,f=1.,seed=0,oct=1):
    p=np.asarray(p,np.float64).reshape(-1,3); f=np.asarray(f,float)*np.ones(3); s=0;a=1.;n=0
    for o in range(oct): s=s+a*_vn(p*f*2**o+17.3*o,seed+o); n+=a; a*=.5
    return s/n
@nb.njit(parallel=True,fastmath=True,cache=True)
def _worley(p,seed):
    o=np.empty((len(p),2),np.float32)
    for k in nb.prange(len(p)):
        x,y,z=p[k]; i=int(np.floor(x)); j=int(np.floor(y)); l=int(np.floor(z)); d1=9.;d2=9.
        for a in range(-1,2):
            for b in range(-1,2):
                for c in range(-1,2):
                    h=(((i+a)*374761393+(j+b)*668265263+(l+c)*2147483647+seed*1274126177)&0xffffffff); h=((h^(h>>13))*1274126177)&0xffffffff; h^=h>>16
                    q=(i+a+(h&1023)/1023.-x)**2+(j+b+((h>>10)&1023)/1023.-y)**2+(l+c+((h>>20)&1023)/1023.-z)**2
                    if q<d1: d2=d1; d1=q
                    elif q<d2: d2=q
        o[k,0]=np.sqrt(d1); o[k,1]=np.sqrt(d2)
    return o
def worley(p,f,seed=0): return _worley(np.asarray(p,np.float64)*(np.asarray(f,float)*np.ones(3)),seed)
smin=lambda a,b,k:(lambda h:np.minimum(a,b)-h*h*k*.25)(np.maximum(k-np.abs(a-b),0)/k) if k>0 else np.minimum(a,b)
smax=lambda a,b,k:-smin(-a,-b,k)
# ---------- Izgara ----------
class Grid:
    def __init__(s,lo,hi,h):
        s.lo=np.array(lo,float); s.h=h; s.n=np.ceil((np.array(hi)-s.lo)/h).astype(int)+1
        ax=[(s.lo[i]+np.arange(s.n[i])*h).astype(np.float32) for i in range(3)]; s.ax=ax; s.X=ax[0][:,None,None]; s.Y=ax[1][None,:,None]; s.Z=ax[2][None,None,:]
    def full(s,v=9.): return np.full(s.n,v,np.float32)
    def pts(s): return np.stack(np.meshgrid(*s.ax,indexing='ij'),-1).reshape(-1,3)
    def at(s,f,p,order=1): return ni.map_coordinates(f,((np.asarray(p)-s.lo)/s.h).T,order=order,mode='nearest')
    def noise(s,f,seed=0,oct=1): return noise(s.pts(),f,seed,oct).reshape(s.n)
    def sub(s,a,b):
        i0=np.clip(np.floor((np.array(a)-s.lo)/s.h).astype(int),0,s.n-1); i1=np.clip(np.ceil((np.array(b)-s.lo)/s.h).astype(int)+1,1,s.n); sl=tuple(slice(p,max(p+1,q)) for p,q in zip(i0,i1)); return sl,(s.ax[0][sl[0]][:,None,None],s.ax[1][sl[1]][None,:,None],s.ax[2][sl[2]][None,None,:])
# ---------- İlkeller: (alt kutu, üst kutu, f(X,Y,Z)) ----------
def _rot(r):
    if r is None: return None
    a,b,c=r; cx,sx,cy,sy,cz,sz=np.cos(a),np.sin(a),np.cos(b),np.sin(b),np.cos(c),np.sin(c); return np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
def loc(X,Y,Z,c,R):
    x,y,z=X-c[0],Y-c[1],Z-c[2]
    if R is None: return x,y,z
    return tuple(R[0,i]*x+R[1,i]*y+R[2,i]*z for i in range(3))
def ell(c,r,rot=None):
    c=np.array(c,float); r=np.array(r,float)*np.ones(3); R=_rot(rot); m=r.max()+.03
    def f(X,Y,Z): x,y,z=loc(X,Y,Z,c,R); k0=np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2); k1=np.sqrt((x/r[0]**2)**2+(y/r[1]**2)**2+(z/r[2]**2)**2); return k0*(k0-1)/np.maximum(k1,1e-6)
    return c-m,c+m,f
def cap(a,b,r1,r2=None,flat=None):
    a=np.array(a,float); b=np.array(b,float); r2=r1 if r2 is None else r2; m=max(r1,r2)+.03; d=b-a; L=max(d@d,1e-12)
    def f(X,Y,Z): x,y,z=X-a[0],Y-a[1],Z-a[2]; t=np.clip((x*d[0]+y*d[1]+z*d[2])/L,0,1); return np.sqrt((x-t*d[0])**2+(y-t*d[1])**2+(z-t*d[2])**2)-(r1+(r2-r1)*t)
    return np.minimum(a,b)-m,np.maximum(a,b)+m,f
def tube(P,R,n=10,k=0.0):
    # Catmull-Rom borusu
    P=np.array(P,float); R=np.array(R,float)*np.ones(len(P)); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); pts=[];rs_=[]
    for i in range(len(P)-1):
        for t in np.arange(n)/n: a,b,c,d=Q[i:i+4]; pts.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)); rs_.append(R[i]*(1-t)+R[i+1]*t)
    pts.append(P[-1]); rs_.append(R[-1]); pts=np.array(pts); rs_=np.array(rs_); m=rs_.max()+.03
    def f(X,Y,Z):
        o=None
        for a,b,r,q in zip(pts[:-1],pts[1:],rs_[:-1],rs_[1:]):
            d=b-a; L=max(d@d,1e-12); x,y,z=X-a[0],Y-a[1],Z-a[2]; t=np.clip((x*d[0]+y*d[1]+z*d[2])/L,0,1); v=np.sqrt((x-t*d[0])**2+(y-t*d[1])**2+(z-t*d[2])**2)-(r+(q-r)*t); o=v if o is None else np.minimum(o,v)
        return o
    return pts.min(0)-m,pts.max(0)+m,f
def box(c,s,r=.005,rot=None,taper=0):
    c=np.array(c,float); s=np.array(s,float); R=_rot(rot); m=np.linalg.norm(s)+.03
    def f(X,Y,Z):
        x,y,z=loc(X,Y,Z,c,R); k=1-taper*np.clip(y/s[1],-1,1) if taper else 1.; qx,qy,qz=np.abs(x)/k-(s[0]-r),np.abs(y)-(s[1]-r),np.abs(z)/k-(s[2]-r); return np.sqrt(np.maximum(qx,0)**2+np.maximum(qy,0)**2+np.maximum(qz,0)**2)+np.minimum(np.maximum(qx,np.maximum(qy,qz)),0)-r
    return c-m,c+m,f
def tor(c,R0,r,rot=None,sx=1.,sz=1.,flat=1.):
    c=np.array(c,float); R=_rot(rot); m=R0*max(sx,sz)+r*max(1,flat)+.03
    def f(X,Y,Z): x,y,z=loc(X,Y,Z,c,R); q=np.sqrt((x/sx)**2+(z/sz)**2)-R0; return np.sqrt(q*q+(y/flat)**2)-r
    return c-m,c+m,f
def cyl(c,r,hh,rot=None,rd=.004,r2=None):
    c=np.array(c,float); R=_rot(rot); r2=r if r2 is None else r2; m=np.hypot(max(r,r2),hh)+.03
    def f(X,Y,Z): x,y,z=loc(X,Y,Z,c,R); rr=r+(r2-r)*np.clip((y/hh+1)/2,0,1); a=np.sqrt(x*x+z*z)-rr+rd; b=np.abs(y)-hh+rd; return np.sqrt(np.maximum(a,0)**2+np.maximum(b,0)**2)+np.minimum(np.maximum(a,b),0)-rd
    return c-m,c+m,f
def blade(o,L,w,t,tip=.15,curve=0.,wf=None,fuller=0.):
    # +z boyunca uzanan ağız, y yönünde geniş, x yönünde ince
    o=np.array(o,float); m=.03; wm=w*1.6+abs(curve)+m
    def f(X,Y,Z):
        x,y,z=X-o[0],Y-o[1],Z-o[2]; u=np.clip(z/L,0,1); y=y-curve*u*u; W=(wf(u) if wf else 1.)*w*np.minimum(1,np.maximum(0,(L-z)/tip)**.8+0.02); e=np.abs(y)/np.maximum(W,.004); T=t*np.maximum(1-e,-1)**1.; T=np.where(e<1,T*.75+t*.25*np.sqrt(np.maximum(1-e,0)),-(e-1)*W); 
        if fuller: T=T-fuller*np.exp(-(y/(w*.28))**2)*(u<.72)
        return np.maximum(np.maximum(np.abs(x)-T,-z),z-L)*.8
    return o-[t+m,wm,m],o+[t+m,wm,L+m],f
def mir(q): lo,hi,f=q; return np.array([-hi[0],lo[1],lo[2]]),np.array([-lo[0],hi[1],hi[2]]),(lambda X,Y,Z:f(-X,Y,Z))
def put(g,F,prims,k=.0,sub=False,M=None,mid=0):
    for lo,hi,f in prims:
        sl,(X,Y,Z)=g.sub(np.asarray(lo)-k,np.asarray(hi)+k); v=np.broadcast_to(f(X,Y,Z),F[sl].shape).astype(np.float32)
        if M is not None: q=v<F[sl]; M[sl]=np.where(q,mid,M[sl])
        F[sl]=smax(F[sl],-v,k) if sub else smin(F[sl],v,k)
    return F
# ---------- İnsan gövdesi ----------
RBI=np.array([WI[rb(n)] for n in BN]); 
class Man:
    def __init__(s,w,H=1.75,h=.0075,grip=(1.15,1.45,.9),open_=False,stoop=0.,out=.27,warp=None,margin=(.22,.12,.3),skin='skin_young_caucasian_male.jpg',head=1.,headup=1.):
        t=time.time(); P=body(w); s.P0=P; Q,jo=pose(P,grip,open_,out=out); fl=jo['floor']; top=Q[:NB][T1[LT==0].reshape(-1)][:,1].max(); sc=H/(top-fl); hip=np.array([0,(jo['legL'][1]+jo['legR'][1])/2,(jo['legL'][2]+jo['legR'][2])/2]); s.sc=sc
        f=lambda v:(np.asarray(v)-hip)*sc; s.map=f; s.V=f(Q[:NB]); s.floor=(fl-hip[1])*sc; s.H=H; j=lambda n:Q[J_[n]].mean(0)
        J=dict(torso=A3(0,0,0),head=f(P[J_['head____head']].mean(0)),floor=s.floor)
        for S_ in 'LR': J['arm'+S_]=f(jo['arm'+S_]); J['fore'+S_]=f(jo['fore'+S_]); J['hand'+S_]=f(jo['fist'+S_]); J['wrist'+S_]=f(jo['wrist'+S_]); J['leg'+S_]=f(jo['leg'+S_]); J['shin'+S_]=f(jo['shin'+S_]); J['foot'+S_]=f(jo['foot'+S_])
        s.eye=f(P[J_['eye.L____head']].mean(0)); W=np.zeros((NB,len(WB))); 
        for i in range(len(BN)): W[:,RBI[i]]+=W_[:NB,i]
        s.tips={S_:[f(Q[J_[f'finger{k}-3.{S_}____tail']].mean(0)) for k in (1,2,3,4,5)] for S_ in 'LR'}; s.kn={S_:[f(Q[J_[f'finger{k}-2.{S_}____head']].mean(0)) for k in (1,2,3,4,5)] for S_ in 'LR'}
        s.J=J; s.W=W/np.maximum(W.sum(1,keepdims=True),1e-9); s.T=T1; s.warp=warp
        if head!=1 or headup!=1: # baş büyütme (boyun köküne göre)
            hj=J['head'].copy(); K=np.array([head,head*headup,head]); w1=s.W[:,1:2]; s.V=s.V+(s.V-hj)*(K-1)*w1; m0=s.map; s.map=lambda v:hj+(m0(v)-hj)*K; s.eye=s.map((s.eye/sc)+hip)
        if warp: warp(s)
        s.N=normals(s.V,s.T); s.lo=s.V.min(0); s.hi=s.V.max(0); s.g=Grid(s.lo-np.array(margin),s.hi+np.array(margin),h); s.field(); s.skin=skin; print('gövde',np.round(time.time()-t,1),'sn',s.g.n,'kalça',-s.floor.round(3),{k:np.round(v,3).tolist() for k,v in J.items() if k in('head','armL','foreL','handL','shinL')})
    def field(s):
        g=s.g; T=s.T; r=np.random.default_rng(0); a,b,c=s.V[T[:,0]],s.V[T[:,1]],s.V[T[:,2]]; ar=np.linalg.norm(np.cross(b-a,c-a),axis=1); n=260000; q=r.choice(len(T),n,p=ar/ar.sum()); u=r.random((n,2)); fl=u.sum(1)>1; u[fl]=1-u[fl]; X=a[q]+(b-a)[q]*u[:,:1]+(c-a)[q]*u[:,1:]; w0=1-u.sum(1,keepdims=True); Ns=s.N[T[q,0]]*w0+s.N[T[q,1]]*u[:,:1]+s.N[T[q,2]]*u[:,1:]; Ws=s.W[T[q,0]]*w0+s.W[T[q,1]]*u[:,:1]+s.W[T[q,2]]*u[:,1:]
        kt=cKDTree(X); s.kt=kt; s.Ws=Ws; vi=np.clip(np.round((X-g.lo)/g.h).astype(int),0,g.n-1); occ=np.full(g.n,-1,np.int32); occ[vi[:,0],vi[:,1],vi[:,2]]=np.arange(n); far,ind=ni.distance_transform_edt(occ<0,return_indices=True); far=(far*g.h).astype(np.float32); near=occ[ind[0],ind[1],ind[2]]; 
        band=far<.03; p=g.pts(); bi=np.nonzero(band.reshape(-1))[0]; pb=p[bi]; d,i=kt.query(pb,k=3,workers=4); dv=((pb[:,None]-X[i])*Ns[i]).sum(2); sg=(dv/np.maximum(d,1e-4)).sum(1); D=far.reshape(-1).copy(); nr=near.reshape(-1); D*=np.where(((p-X[nr])*Ns[nr]).sum(1)<0,-1,1); D[bi]=np.where(sg<0,-1,1)*d[:,0]; D=D.reshape(g.n)
        lb,n_=ni.label(D<-.010) # ince kulağın dışında ters işaretlenen bölge
        if n_>1:
            c=np.bincount(lb.ravel()); c[0]=0; bad=(lb>0)&(lb!=c.argmax()); bad&=np.isin(lb,np.nonzero(c>60)[0]); 
            if bad.any(): D=np.where(ni.binary_dilation(bad,iterations=4)&(D<0),-D,D)
        s.B=D.astype(np.float32); s.dom=Ws.argmax(1)[near].astype(np.uint8); s.near=near
    def blur(s,f,m): return ni.gaussian_filter(f,m/s.g.h)
    def bone(s,*n): return np.isin(s.dom,[WI[k] for k in n])
    def region(s,*n,soft=.01): # içeride eksi olan işaretli uzaklık
        m=s.bone(*n); h=s.g.h; return ((ni.distance_transform_edt(~m)-ni.distance_transform_edt(m))*h).astype(np.float32)
    def wtorso(s,p): # kolları saymadan en yakın gövde ağırlığı
        if not hasattr(s,'kt2'): a=s.Ws[:,2:6].sum(1)<.25; s.kt2=cKDTree(s.kt.data[a]); s.Ws2=s.Ws[a]
        d,i=s.kt2.query(p,k=6,workers=4); w=1/np.maximum(d,1e-3)**1.5; return (s.Ws2[i]*w[...,None]).sum(1)/w.sum(1,keepdims=True)
    def wcloth(s,p): # koltuk altının aşağısında kol ile gövde kesin ayrılır
        W=s.wsurf(p); T_=s.wtorso(p); 
        if not hasattr(s,'kt3'): a=s.Ws[:,2:6].sum(1)>.6; s.kt3=cKDTree(s.kt.data[a]); s.Ws3=s.Ws[a]
        d,i=s.kt3.query(p,k=6,workers=4); w=1/np.maximum(d,1e-3)**1.5; A_=(s.Ws3[i]*w[...,None]).sum(1)/w.sum(1,keepdims=True); A_[:,0]=0; A_/=np.maximum(A_.sum(1,keepdims=True),1e-9); ar=s.g.at(np.isin(s.dom,[2,3,4,5]).astype(np.float32),p)>.5; y=s.J['armL'][1]; k=ss(y-.10,y-.17,p[:,1])[:,None]; return W*(1-k)+np.where(ar[:,None],A_,T_)*k
    def wsurf(s,p): # en yakın gövde noktalarının ağırlığı
        d,i=s.kt.query(p,k=6,workers=4); w=1/np.maximum(d,1e-3)**1.5; return (s.Ws[i]*w[...,None]).sum(1)/w.sum(1,keepdims=True)
# ---------- Model: katmanları toplar, sadeleştirir, açar, boyar ----------
def edt(m,h): return ((ni.distance_transform_edt(~m)-ni.distance_transform_edt(m))*h).astype(np.float32)
class Layer: pass
class Model:
    def __init__(s,name,g=None): s.name=name; s.L=[]; s.g=g
    def field(s,f,paint,w,tri=1.,uv=1.,g=None,metal=0.,glow=0.,name='',cut=0.,kucuk=.03): # f: ızgara alanı
        l=Layer(); g=g or s.g
        if getattr(s,'kirp',True) and f.size>4e5: # yalnız dolu bölgeyi sakla: bellek ve süre azalır
            m=f<g.h*2; sl=[]
            for a in range(3): q=np.nonzero(m.any(tuple(b for b in range(3) if b!=a)))[0]; sl.append(slice(max(0,q[0]-5),min(f.shape[a],q[-1]+6)))
            g2=Grid.__new__(Grid); g2.h=g.h; g2.lo=g.lo+np.array([q.start for q in sl])*g.h; g2.n=np.array([q.stop-q.start for q in sl]); g2.ax=[g.ax[a][sl[a]] for a in range(3)]; g2.X=g2.ax[0][:,None,None]; g2.Y=g2.ax[1][None,:,None]; g2.Z=g2.ax[2][None,None,:]; f=f[tuple(sl)].copy(); g=g2
        f=np.pad(f[1:-1,1:-1,1:-1],1,constant_values=1.) if f.shape else f; v,t,_,_=marching_cubes(f,0.,spacing=(g.h,)*3,allow_degenerate=False); l.P=v+g.lo; l.T=t[:,::-1].astype(int); l.P=l.P.astype(float); 
        n=normals(l.P,l.T); q=g.at(f,l.P+n*g.h*.7)-g.at(f,l.P-n*g.h*.7)
        if q.mean()<0: l.T=l.T[:,::-1]
        
        lb=trimesh.graph.connected_component_labels(np.concatenate([l.T[:,:2],l.T[:,1:]]),len(l.P)); sz=np.bincount(lb); ok=sz>=max(12,sz.max()*kucuk); kf=ok[lb[l.T[:,0]]]; u_,iv_=np.unique(l.T[kf],return_inverse=True); l.P=l.P[u_]; l.T=iv_.reshape(-1,3)
        l.f=f.astype(np.float32); l.g=g; l.paint=paint; l.w=w; l.tri=tri; l.uv=uv; l.metal=metal; l.glow=glow; l.name=name or f'k{len(s.L)}'; fc=np.clip(l.f,-3*g.h,3*g.h); l.b1=ni.gaussian_filter(fc,1.); l.b2=ni.gaussian_filter(fc,2.6); s.L.append(l); return l
    def prims(s,P,paint,w,h=.005,k=0.,cut=(),disp=None,**o): # yalnız ilkellerden küçük ızgara
        lo=np.min([p[0] for p in P],0); hi=np.max([p[1] for p in P],0); g=Grid(lo,hi,h); F=put(g,g.full(),P,k); 
        if cut: put(g,F,cut,.003,sub=True)
        if disp: F=F+disp(g).astype(np.float32)
        return s.field(F,paint,w,g=g,**{**dict(kucuk=.002),**o})
    def mesh(s,P,T,paint,W,extra=None,tri=1.,uv=1.,metal=0.,glow=0.,name='',keep=False): # hazır ağ (gövde derisi, göz)
        l=Layer(); l.P=np.asarray(P,float); l.T=np.asarray(T,int); l.f=None; l.paint=paint; l.w=W; l.tri=tri; l.uv=uv; l.metal=metal; l.glow=glow; l.name=name or f'k{len(s.L)}'; l.extra=extra; l.keep=keep; s.L.append(l); return l
    def build(s,ntri=9000,size=512,J=None,hip=.9,out='/tmp/yon/out/',ao_d=.22,view=None,q=84,hidden=.05):
        t0=time.time(); LL=s.L
        # 1. ön sadeleştirme ve görünmeyenleri atma
        for l in LL:
            if not getattr(l,'keep',False) and len(l.T)>14000 and l.f is not None: l.P,l.T=simp(l.P,l.T,14000/len(l.T)); l.pre=1
        def wOf(l,P):
            W=l.w
            if isinstance(W,np.ndarray): return W
            if callable(W): return W(P)
            q_=np.zeros((len(P),len(WB))); q_[:,WI[W]]=1; return q_
        def scenes(cik=False): # kollar ve silah gövdeden ayrı sınanır: hareket edince açılan yerler eksik ya da karanlık kalmasın
            S_=[[],[],[]]
            for l in LL:
                W=wOf(l,l.P); gr=np.where(W[:,2:6].sum(1)>.5,1,np.where(W[:,10]>.5,2,0))*(0 if getattr(s,'tek',0) else 1); l.gt=gr[l.T].max(1); 
                [S_[q].append(l.P[l.T[l.gt==q]].astype(np.float32)) for q in range(3) if not (cik and getattr(l,'z',0))]
            o=[]
            for q in S_:
                t=np.concatenate(q) if q else np.zeros((0,3,3),np.float32); sc=rs.EmbreeScene(); 
                if len(t): TriangleMesh(sc,t)
                o.append(sc if len(t) else None)
            return o
        SC=scenes()
        D=fib(48)
        def hidden_(p,n,mx,sc,D=fib(90)): # hiçbir yönde açıklık yoksa gizli
            o=np.zeros(len(p),bool)
            for d in D:
                m=(n@d>.32)&~o
                if m.any(): h=sc.run((p[m]+n[m]*.001).astype(np.float32),np.repeat(d[None].astype(np.float32),m.sum(),0),query='DISTANCE'); o[np.nonzero(m)[0][h>mx]]=True
            return ~o
        def vis(p,n,mx,sc=None,D=fib(56)):
            sc=sc or SC[0] # açık yarım kürenin payı
            o=np.zeros(len(p),np.float32); t=np.zeros(len(p),np.float32)
            for d in D:
                c=n@d; m=c>.05
                if not m.any(): continue
                h=sc.run((p[m]+n[m]*.0025).astype(np.float32),np.repeat(d[None].astype(np.float32),m.sum(),0),query='DISTANCE'); fr=np.clip(h/mx,0,1)**.7; o[m]+=c[m]*fr; t[m]+=c[m]
            return o/np.maximum(t,1e-6)
        s.vis=vis; SZ=scenes(True) if any(getattr(l,'z',0) for l in LL) else SC
        for l in LL:
            a,b,c=l.P[l.T[:,0]],l.P[l.T[:,1]],l.P[l.T[:,2]]; n=np.cross(b-a,c-a); ar=np.linalg.norm(n,axis=1); n/=np.maximum(ar,1e-12)[:,None]; hid=np.zeros(len(l.T),bool)
            for q3 in range(3):
                m_=l.gt==q3
                if m_.any() and (SC if getattr(l,'z',0) else SZ)[q3] is not None: hid[m_]=hidden_(((a+b+c)/3)[m_],n[m_],getattr(l,'open',.075),(SC if getattr(l,'z',0) else SZ)[q3])
            if l.name=='bas': hid[(a+b+c)[:,2]/3>J['head'][2]+.03]=False # yüzün önünden üçgen atılmaz
            if getattr(s,'kes',None) is not None and l.name in s.kesl: hid|=((l.P[l.T][:,:,1]>s.kes)&(wOf(l,l.P)[:,6:10].sum(1)>.35)[l.T]).all(1) # uzun eteğin altındaki bacak yürürken kumaşı delmesin
            kf=getattr(s,'kesf',{}).get(l.name)
            if kf: hid|=kf(l.P)[l.T].all(1)
            # sınırda delik kalmasın: görünen üçgene komşu olanlar kalır
            vk=np.zeros(len(l.P),bool); vk[l.T[~hid]]=True; k=vk[l.T].any(1); l.T=l.T[k]; l.ar=ar[k].sum()/2
            u,inv=np.unique(l.T,return_inverse=True); l.map=u; l.P=l.P[u]; l.T=inv.reshape(-1,3)
            if getattr(l,'extra',None) is not None: l.extra={k_:v_[u] for k_,v_ in l.extra.items()}
            if isinstance(l.w,np.ndarray) and l.w.ndim==2: l.w=l.w[u]
        tot=sum(l.ar*l.tri for l in LL); print('alan',{l.name:round(l.ar*1e4) for l in LL}); at=xatlas.Atlas(); 
        for l in LL:
            want=max(24,int(ntri*l.ar*l.tri/tot)); 
            if not getattr(l,'keep',False) and len(l.T)>want:
                P0,ex,w0=l.P,getattr(l,'extra',None),l.w; T0=l.T; od=getattr(l,'odak',None)
                if od is not None: # göz, burun ve ağız çevresi sadeleşirken korunur
                    Pw=P0.copy()
                    for g_,r_,a_ in od: d_=P0-g_; Pw=Pw+d_*(a_*np.exp(-(d_**2).sum(1)/r_**2))[:,None]
                    P1,l.T=simp(Pw,l.T,want/len(l.T)); ids,bc=closest(Pw,T0,P1); l.P=(P0[T0[ids]]*bc[...,None]).sum(1)
                else: l.P,l.T=simp(l.P,l.T,want/len(l.T))
                if ex is not None or isinstance(w0,np.ndarray): # yüzeyde en yakın eski üçgenden nitelik
                    ids,bc=closest(P0,T0,l.P)
                    if ex is not None: l.extra={k_:(v_[T0[ids]]*bc[...,None]).sum(1) for k_,v_ in ex.items()}
                    if isinstance(w0,np.ndarray) and w0.ndim==2: l.w=(w0[T0[ids]]*bc[...,None]).sum(1)
            l.N=normals(l.P,l.T); 
            if getattr(l,'extra',None) is not None and 'nn' in l.extra: q_=l.extra['nn']; q_=q_/np.maximum(np.linalg.norm(q_,axis=1,keepdims=True),1e-9); ok=(q_*l.N).sum(1)>.1; l.N[ok]=q_[ok]
            if l.f is not None: 
                gr=np.stack([l.g.at(l.b1,l.P+e*l.g.h)-l.g.at(l.b1,l.P-e*l.g.h) for e in np.eye(3)],1); gn=gr/np.maximum(np.linalg.norm(gr,axis=1,keepdims=True),1e-9); ok=(gn*l.N).sum(1)>.2; l.N[ok]=l.N[ok]*.4+gn[ok]*.6; l.N/=np.maximum(np.linalg.norm(l.N,axis=1,keepdims=True),1e-9)
        L2=[]
        for l in LL: # yüz tek parça açılır: yanakta dikiş izi kalmasın
            if l.name=='bas':
                cz=J['head'][2]+.02; c_=l.P[l.T].mean(1); a,b,c=[l.P[l.T[:,i]] for i in range(3)]; n=np.cross(b-a,c-a); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12); th=np.arctan2(c_[:,0],c_[:,2]-cz); rd=np.stack([np.sin(th),0*th,np.cos(th)],1); fr=((n*rd).sum(1)>.12)&(np.abs(th)<1.5)
                for it in range(2): # tek kalan komşuları içeri al
                    cnt=np.zeros(len(l.P)); np.add.at(cnt,l.T[fr].ravel(),1); fr=fr|((cnt[l.T]>0).all(1)&((n*rd).sum(1)>.03)&(np.abs(th)<1.55))
                for q_,nm in ((fr,'yuz'),(~fr,'kafa')):
                    if not q_.any(): continue
                    k=Layer(); k.__dict__.update(l.__dict__); u,inv=np.unique(l.T[q_],return_inverse=True); k.P=l.P[u]; k.T=inv.reshape(-1,3); k.N=l.N[u]; k.name=nm; k.map=u
                    if getattr(l,'extra',None) is not None: k.extra={a_:v_[u] for a_,v_ in l.extra.items()}
                    if isinstance(l.w,np.ndarray) and l.w.ndim==2: k.w=l.w[u]
                    if nm=='yuz': t_=np.arctan2(k.P[:,0],k.P[:,2]-cz); R=.082*l.uv**.5; k.uvin=np.stack([t_*R,k.P[:,1]*l.uv**.5],1); k.uvin-=k.uvin.min(0)
                    L2.append(k)
            else: L2.append(l)
        LL=s.L=L2
        for l in LL: at.add_mesh((l.P*np.sqrt(l.uv)).astype(np.float32),l.T.astype(np.uint32),l.N.astype(np.float32),*([l.uvin.astype(np.float32)] if hasattr(l,'uvin') else []))
        co=xatlas.ChartOptions(); co.max_iterations=2; co.max_cost=3.; co.normal_deviation_weight=1.2; co.use_input_mesh_uvs=True; po=xatlas.PackOptions(); po.resolution=size; po.padding=2; po.bilinear=True; po.bruteForce=size<=512
        # tek sayfaya sığana kadar yoğunluğu düşür
        ar3=sum((l.ar*l.uv) for l in LL); tpu=size*np.sqrt(.74/ar3); 
        for _ in range(14):
            po.texels_per_unit=tpu; at.generate(co,po)
            if at.atlas_count==1 and max(at.width,at.height)<=size: break
            tpu*=.94
        print(s.name,'açılım',at.width,at.height,'yoğunluk',round(tpu/100,2),'px/cm',round(time.time()-t0,1),'sn')
        SC=scenes()
        ZX=[];PX=[];NX=[];UX=[];WX=[];TX=[];MX=[]; img=np.zeros((size,size,3),np.float32); cov=np.zeros((size,size),bool); o=0
        for i,l in enumerate(LL):
            vm,ix,uv=at[i]; ix=ix.astype(int); uv=uv*np.array([at.width,at.height])/size; P=l.P[vm]; N=l.N[vm]
            W=l.w
            if isinstance(W,np.ndarray): W=W[vm]
            elif callable(W): W=W(P)
            else: q_=np.zeros((len(P),len(WB))); q_[:,WI[W]]=1; W=q_
            ex=getattr(l,'extra',None); ek=list(ex) if ex is not None else []; ats=np.concatenate([P,N]+[ex[k_][vm] for k_ in ek],1); buf,m=raster(uv[ix]*size,ats[ix],size,size); 
            for bw in ((1/3,1/3,1/3),(1,0,0),(0,1,0),(0,0,1),(.5,.5,0),(0,.5,.5),(.5,0,.5)):
                bw=np.array(bw)[None,:,None]; uq=(uv[ix]*bw).sum(1)*size; aq=(ats[ix]*bw).sum(1); xq=np.clip(uq[:,0].astype(int),0,size-1); yq=np.clip(uq[:,1].astype(int),0,size-1); bos=~m[yq,xq]&~cov[yq,xq]; buf[yq[bos],xq[bos]]=aq[bos]; m[yq[bos],xq[bos]]=True
            jj,ii=np.nonzero(m); b=buf[jj,ii].astype(np.float64); c=Layer(); c.p=b[:,:3]; c.n=b[:,3:6]/np.maximum(np.linalg.norm(b[:,3:6],axis=1,keepdims=True),1e-6); c.ix=(jj,ii); c.size=size; k=6
            for e in ek: d=ex[e].shape[1]; setattr(c,e,b[:,k:k+d]); k+=d
            if l.f is not None:
                g=l.g; c.p=c.p-c.n*0; h=g.h; pn=c.p; gr=np.stack([g.at(l.b1,pn+e*h)-g.at(l.b1,pn-e*h) for e in np.eye(3)],1); c.nh=gr/np.maximum(np.linalg.norm(gr,axis=1,keepdims=True),1e-9); c.nh=np.where((c.nh*c.n).sum(1,keepdims=True)<.1,c.n,c.nh); cv=g.at(l.b2,pn)/h-g.at(l.b1,pn)/h; c.cv=np.clip(cv-np.clip(np.median(cv),0,2.)+.02,-1.2,1.2)
            else: c.nh=c.n; c.cv=np.zeros(len(c.p))
            gb=np.zeros(len(c.p),int); wt_=np.where(W[:,2:6].sum(1)>.5,1,np.where(W[:,10]>.5,2,0))*(0 if getattr(s,'tek',0) else 1); bg,_=raster(uv[ix]*size,(wt_[ix][...,None]).astype(np.float32),size,size); gb=np.round(bg[jj,ii,0]).astype(int); c.ao=np.ones(len(c.p))
            for q3 in range(3):
                m_=gb==q3
                if m_.any() and SC[q3] is not None: c.ao[m_]=vis(c.p[m_],c.n[m_],ao_d,SC[q3])
            c.s=s; col=l.paint(c); img[jj,ii]=np.clip(col,0,1); cov[jj,ii]=True
            ZX.append(np.full(len(P),getattr(l,'z',0),np.uint8));PX.append(P);NX.append(N);UX.append(uv);WX.append(W);TX.append(ix+o); o+=len(P); met=l.metal(P) if callable(l.metal) else np.full(len(P),l.metal); glo=l.glow(P) if callable(l.glow) else np.full(len(P),l.glow); MX.append(np.stack([met,glo],1))
        img=dilate(img,cov); P,N,U,W,I,Mt=[np.concatenate(v) for v in (PX,NX,UX,WX,TX,MX)]; s.z=np.concatenate(ZX); s.export(P,N,U,W,I,Mt,img,J,hip,out,q); print(s.name,'üçgen',len(I),'köşe',len(P),round(time.time()-t0,1),'sn'); return s
    def export(s,P,N,U,W,I,Mt,img,J,hip,out,q):
        import subprocess,os; n=s.name; d='/tmp/glb/y_'+n
        for e,a in (('p',P.astype(np.float32)),('a',np.concatenate([U,N],1).astype(np.float32)),('i',I.astype(np.uint32))): a.tofile(d+'.'+e)
        k=len(I); r=subprocess.run(['node','/tmp/glb/lod.mjs','y_'+n,str(k),str(int(k*.34)),str(int(k*.12))],capture_output=True,text=True); 
        if r.returncode: print(r.stderr[-400:])
        L=[np.fromfile(d+f'.l{i}',np.uint32).reshape(-1,3).astype(int) for i in range(3)]
        W=W/np.maximum(W.sum(1,keepdims=True),1e-9); ob=np.argsort(-W,1)[:,:4]; ow=np.take_along_axis(W,ob,1); us=np.unique(ob[ow>.004]); bn_=[WB[i] for i in us]; ob=np.where(ow>.004,ob,us[0]); ow=np.where(ow>.004,ow,0); rm=np.zeros(len(WB),int); rm[us]=np.arange(len(us)); ob=rm[ob]; ow/=ow.sum(1,keepdims=True); wi=np.round(ow*255).astype(int); wi[:,0]+=255-wi.sum(1); b=Bin(); b.h={}
        b.h.update(hip=round(float(hip),4),J={k_:np.round(np.asarray(v,float)*np.ones(3),4).tolist() for k_,v in J.items() if k_!='floor'},n=len(P),p=b.put(np.round(P*10000).clip(-32767,32767).astype(np.int16)),nr=b.put(np.round(N*127).astype(np.int8)),u=b.put(np.round(np.clip(U,0,1)*65535).astype(np.uint16)),b=b.put(ob.astype(np.uint8)),w=b.put(wi.astype(np.uint8)),m=b.put(np.round(np.clip(Mt,0,1)*255).astype(np.uint8)),i=b.put(np.concatenate(L).reshape(-1).astype(np.uint16)),lod=[int(x.size) for x in L],bones=bn_,**({'z':b.put(s.z)} if s.z.any() else {}),**getattr(s,'ek',{}))
        b.save(out+n+'.bin'); Image.fromarray((np.clip(img,0,1)*255+.5).astype(np.uint8)).save(out+n+'.webp',quality=q,method=6); print(n,'webp',os.path.getsize(out+n+'.webp'),'lod',[x.shape[0] for x in L])
def fib(N): i=np.arange(N)+.5; ph=np.arccos(1-2*i/N); th=np.pi*(1+5**.5)*i; return np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1)
def closest(P,T,X,n=None):
    c=P[T].mean(1); _,k=cKDTree(c).query(X,k=10 if n is None else 18,workers=4); a,b,d=P[T[k][...,0]],P[T[k][...,1]],P[T[k][...,2]]; x=X[:,None]; v0,v1,v2=b-a,d-a,x-a; d00=(v0*v0).sum(2);d01=(v0*v1).sum(2);d11=(v1*v1).sum(2);d20=(v2*v0).sum(2);d21=(v2*v1).sum(2); de=np.maximum(d00*d11-d01*d01,1e-18); v=(d11*d20-d01*d21)/de; w=(d00*d21-d01*d20)/de; u=1-v-w; B=np.clip(np.stack([u,v,w],2),0,1); B/=B.sum(2,keepdims=True); q=a*B[...,:1]+b*B[...,1:2]+d*B[...,2:]; e=((q-x)**2).sum(2)
    if n is not None: tn=np.cross(v0,v1); tn/=np.maximum(np.linalg.norm(tn,axis=2,keepdims=True),1e-12); e=e+4e-4*np.clip(.35-(tn*n[:,None]).sum(2),0,1)
    j=e.argmin(1); r=np.arange(len(X)); return k[r,j],B[r,j]
