from head import *
class Skull:
    def __init__(s,P,tv):
        a=P[tv]; s.p=np.concatenate([P[np.unique(tv)],a.mean(1),(a[:,0]+a[:,1])/2,(a[:,1]+a[:,2])/2]); N=normals(P,tv); n=np.concatenate([N[np.unique(tv)],N[tv].mean(1),N[tv][:,:2].mean(1),N[tv][:,1:].mean(1)]); s.n=n/np.linalg.norm(n,axis=1,keepdims=True); s.t=cKDTree(s.p); s.ey=P[bm['joints']['eye.L____head']].mean(0)[1]; s.c=np.array([0,s.ey+.25,.38])
    def at(s,p):
        d,i=s.t.query(p,k=4); w=1/(d+.02); w/=w.sum(-1,keepdims=True); n=(s.n[i]*w[...,None]).sum(-2); n/=np.linalg.norm(n,axis=-1,keepdims=True); return ((p-s.p[i])*n[...,None,:]).sum(-1)@w if False else (((p-s.p[i])*s.n[i]).sum(-1)*w).sum(-1),n
    def root(s,az,y): # azimut (0 ön, + sol) ve göz hizasına göre yükseklik -> kafa derisinde nokta
        o=np.array([0,s.ey+y,s.c[2]]); d=np.array([np.sin(az),0,np.cos(az)]); lo,hi=0,1.6
        for r in np.linspace(1.5,0,60):
            p=o+d*r; f,n=s.at(p)
            if f<.0: return p,n
        return o,np.array([0,1.,0])
    def top(s,x,z):
        for y in np.linspace(s.ey+1.6,s.ey,80):
            p=np.array([x,y,z]); f,n=s.at(p)
            if f<0: return p,n
        return p,n
def unit(v): return v/max(np.linalg.norm(v),1e-9)
def walk(sk,p,t,ln,lift=.06,g=.5,seg=8,sub=5,push=None,body=None,keep=.0,curl=0,stiff=.75,g0=.15):
    pts=[];ns=[];ds=ln/(seg*sub); p=p.copy(); t=unit(t); f,n=sk.at(p); n0=n
    marks={int(round(seg*sub*(k/seg)**1.45)) for k in range(seg+1)}
    for i in range(seg*sub+1):
        u=i/(seg*sub); f,n=sk.at(p)
        if i in marks: pts.append(p.copy()); ns.append(n.copy())
        want=lift*min(1,u*5+.15); near=np.clip(1-(f-want)/.35,0,1)
        G=np.array([0,-1.,0])*(g0+(g-g0)*min(1,u*2.2)); a=t*stiff+G*(1-stiff)*2
        if push is not None: a=a+push(p,u)*(1-stiff)
        # yüzeye teğet kal
        if near>0: a=a-n*np.dot(a,n)*near*(1 if np.dot(a,n)<0 else keep)
        if f<want: a=a+n*(want-f)*6
        t=unit(a); p=p+t*ds; f,n=sk.at(p)
        if f<want*.8: p=p+n*(want*.8-f)
        if body is not None: p=body(p)
    return np.array(pts),np.array(ns)
def card(pts,ns,c,w,col,cup=.22,tip=.55,wf=None,out=.55,v0=0.0,v1=1.0):
    # üç köşe genişliğinde, hafif kubbeli kart
    m=len(pts); T=np.gradient(pts,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); V=[];U=[];N=[];I=[]
    for i in range(m):
        u=i/(m-1); ou=unit(pts[i]-c); n=unit(ns[i]*(1-u*.6)+ou*(u*.6+.2)); s=unit(np.cross(n,T[i])); n=unit(np.cross(T[i],s)); hw=w/2*(wf(u) if wf else (.75+.25*min(1,u*4))*(1-(1-tip)*max(0,(u-.45)/.55)**1.5))
        for j,x in enumerate((-1,0,1)):
            V.append(pts[i]+s*x*hw+n*(cup*hw*(1-x*x)-cup*hw*.3)); q=unit(n+s*x*.45); N.append(unit(q*(1-out)+ou*out)); U.append([(col+.03+.94*(x+1)/2)/5,v0+(v1-v0)*u])
    for i in range(m-1):
        for j in range(2): a=i*3+j; I+=[[a,a+3,a+1],[a+1,a+3,a+4]]
    return np.array(V),np.array(U),np.array(I),np.array(N)
def merge(L):
    V=[];U=[];I=[];N=[];b=0
    for v,u,i,n in L: V.append(v);U.append(u);I.append(i+b);N.append(n);b+=len(v)
    return np.concatenate(V),np.concatenate(U),np.concatenate(I),np.concatenate(N)
# Omuz boyu, ayrık saç
def shoulder(len_=1.55,part=.10,seed=2,vol=1.0,body=None,frame=1.0):
    def f(P,tv,N):
        sk=Skull(P,tv); r=np.random.default_rng(seed); L=[]; ey=sk.ey; end=ey-len_
        def go(p,n,t,lift,w,seg=9,g=.6,stiff=.8,endy=None,keep=.15,g0=.15,push=None):
            e=(endy if endy is not None else end)+r.normal(0,.1); ln=(p[1]-e)*1.12+abs(p[0])*0+.35
            pts,ns=walk(sk,p,t,ln,lift,g,seg,5,push,body,keep,0,stiff,g0); L.append(card(pts,ns,sk.c,w,r.integers(0,5),tip=.5))
        side=lambda x:1 if x>0 else -1
        ear=lambda az:1.25<abs(az)<1.95
        # yüzün önüne düşmesin
        def push(p,u): 
            q=np.zeros(3)
            if p[2]>.75 and p[1]<ey+.75: s=side(p[0]); q+=np.array([s*1.6,0,-.7])*np.clip((.78-abs(p[0]))/.4,0,1)
            return q
        # ense ve yan alt katman
        for az in np.linspace(-np.pi,np.pi,17)[:-1]:
            if abs(az)<1.25: continue
            if ear(az): continue
            y=-.45; p,n=sk.root(az+r.normal(0,.05),y+.15); go(p,n,np.array([np.sin(az)*.3,-1,np.cos(az)*.3]),.05,.5,7)
        for row,(y,m,li) in enumerate([(.42,16,.06),(.75,14,.09)]):
            for i in range(m):
                az=-np.pi+(i+.5*(row%2))/m*2*np.pi+r.normal(0,.05)
                if abs(az)<(1.2 if row==0 else 1.0): continue
                p,n=sk.root(az,y); go(p,n,np.array([np.sin(az)*.5,-.8,np.cos(az)*.5-.1]),li*vol,.46,8)
        # ayrım çizgisinden iki yana
        zs=np.linspace(1.27,-.25,14)
        for layer,(li,wd) in enumerate([(.07,.40),(.12,.34)]):
            for i,z in enumerate(zs):
                for s in (-1,1):
                    zz=z+r.normal(0,.03)+layer*.05; x=part+s*(.03+layer*.02); p,n=sk.top(x,min(zz,1.29)); fr=np.clip((zz-.2)/.9,0,1)
                    t=np.array([s*1.0,.10*fr*(1-layer*.3),-.62*fr-.12+.0]); go(p,n,t,li*vol*(1+.15*fr),wd,10,.55,.86,end+(.10+.22*r.random())*fr*frame,.5,.10,push)
        # yüzü çevreleyen ince tutamlar
        for s,z,w,e in [(-1,1.27,.2,.35),(1,1.29,.18,.25),(-1,1.16,.24,.1),(1,1.18,.22,.05)]:
            p,n=sk.top(part+s*.06,z); go(p,n,np.array([s*.95,.08,-.05]),.15*vol,w,10,.62,.84,end+e,.6,.12,push)
        return [merge(L)]
    return f
