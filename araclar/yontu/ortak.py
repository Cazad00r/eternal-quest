# Sınıf kahramanları için ek araçlar: kabartmalı boya, tutam tutam saç, katlı omuzluk, işleme, kürk
import os
from kahraman import *
from yon import _rot
TAS=os.environ.get('TASLAK'); HG=.0075 if TAS else .0055; OUTK='/tmp/yon/out/'
def _tan(n):
    a=np.where(np.abs(n[:,1:2])<.9,np.array([[0,1.,0]]),np.array([[1.,0,0]])); t=np.cross(a,n); t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-9); return t,np.cross(n,t)
def kab(paint,h,amp=1.,cav=1.,e=.0011): # h(p): metre cinsinden küçük kabartı; ışığa ve oyuk gölgesine işlenir
    def f(c):
        p=c.p; t,b=_tan(c.n); H=[h(p+t*e),h(p-t*e),h(p+b*e),h(p-b*e)]; h0=h(p); n0,cv0=c.nh,c.cv; g=((H[0]-H[1])[:,None]*t+(H[2]-H[3])[:,None]*b)/(2*e)*amp; n=c.nh-np.clip(g,-1.6,1.6); c.nh=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); c.cv=np.clip(c.cv+cav*np.clip((h0-sum(H)/4)/e*2.2*amp,-1,1),-1.3,1.3); o=paint(c); c.nh,c.cv=n0,cv0; return o
    return f
def kar(a,b,m): # iki boyayı maskeyle karıştırır
    def f(c): k=np.clip(m(c.p),0,1)[:,None]; return a(c)*(1-k)+b(c)*k
    return f
def sil(p): return np.arctan2(p[:,0],p[:,2])
def sarmal(s,y,w,A=.33): # bant içinde dolanan sarmaşık: s boyuna metre, y -1..1
    k=2*np.pi/(w*2.6); v=np.exp(-((y-A*np.sin(s*k))/.13)**2)
    for i,(ph,sg) in enumerate(((.25,1),(.75,-1))):
        u=(s/(w*2.6)-ph+.5)%1-.5; v=np.maximum(v,np.exp(-(((np.hypot(u*2.6,(y+sg*.42)*.95)-.26)/.085)**2))); v=np.maximum(v,ss(.14,.07,np.hypot(u*2.6,(y+sg*.42)*.95)))
    return v
def bant(y0,h,R=.2,ed=.16): # yatay işlemeli şerit: (maske, desen)
    def d(p):
        y=(p[:,1]-y0)/h; s=sil(p)*R; k=ss(.80,.72,np.abs(y))*sarmal(s,y/.7,h*1.0); e=ss(.80,.88,np.abs(y))*ss(1.04,.98,np.abs(y)); return np.maximum(k,e)
    return d
def dikis(p,q,f=170): return np.exp(-(q/.0011)**2)*(np.sin((p[:,1]+p[:,0]*.6+p[:,2]*.6)*f*2)>-.2) # kesik dikiş
altin=lambda **k:metal('#b98a3c',**{**dict(rust=.05,edge='#f3d68c',dark='#4a3010',rc='#5a3a16'),**k})
celik=lambda c='#6d7682',**k:metal(c,**{**dict(rust=.12,edge='#c6ced8'),**k})
# ---------- Tutam tutam saç ----------
def _yuz(d,p): # yüzey uzaklığı ve dış yönü
    g=d.g; h=g.h; f=g.at(d.sf,p); n=np.stack([g.at(d.sf,p+e*h*1.5)-g.at(d.sf,p-e*h*1.5) for e in np.eye(3)],1); return f,n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def sac(d,o,N=170,end=-.15,r=.013,part=.012,front=.062,side=-.02,back=.02,lift=.012,vol=.010,grav=.9,arka=.35,dalga=.0,seed=2,yuzden=.062,kes=None,ust=None,uc=.18,name='sac',kulak=True,hc=None,L=None,sal=1.,adim=.009,dis=None,kay=.012,kabuk=.016,kb=None,suv=3.2):
    # end: uçların göze göre yüksekliği (ya da fonksiyon(kök)->uzunluk); front: göz hizasından saç çizgisine; dis: üstünden aktığı ek alan (giysi)
    e=d.m.eye; rg=np.random.default_rng(seed); d.sf=ni.gaussian_filter(d.m.B if dis is None else np.minimum(d.m.B,dis),1.2); c=np.array([0,e[1]+.03,e[2]-.085]); q=fib(N*3); q=q[q[:,1]>(-.75 if kabuk else -.99)]; q=q+rg.normal(0,.035,q.shape); q/=np.linalg.norm(q,axis=1,keepdims=True); P=np.repeat(c[None],len(q),0); 
    t=np.full(len(q),.17)
    for _ in range(40): f=d.g.at(d.sf,c+q*t[:,None]); t-=np.clip(f,-.02,.02)*.8
    P=c+q*t[:,None]
    if not kabuk: P=d.m.kt.data[d.m.Ws[:,1]>.5]; P=P[ust(P,e)]; P=P[rg.permutation(len(P))[:N*3]]
    x,y,z=P.T; ax=np.abs(x); fz=z-(e[2]-.02); a=ss(.0,-.10,fz); fl=e[1]+front-.55*np.clip(ax-.035,0,.03); tm=ss(-.015,-.045,fz)*ss(-.115,-.085,fz); line=fl*(1-a)+(d.J['head'][1]+back)*a; line=line*(1-tm)+(e[1]+side)*tm; ok=y>line+.004
    if kulak: ok&=~((np.abs(y-(e[1]-.012))<.034)&(np.abs(z-(e[2]-.085))<.026)&(ax>.05))
    if ust is not None: ok=ust(P,e)&(ok if kabuk else True)
    P=P[ok]; P=P[rg.permutation(len(P))[:N]]; n_=len(P); _,Nn=_yuz(d,P); sx=np.where(P[:,0]>part,1.,-1.); sx=np.where(np.abs(P[:,0]-part)<.006,rg.choice([-1.,1.],n_),sx); up=np.clip((P[:,1]-e[1]-.02)/.09,0,1); T=np.stack([sx*(.9*up+.15),-.55+.3*up,-arka*(.4+up)+rg.normal(0,.08,n_)],1); 
    if L is None: ln=(P[:,1]-(e[1]+end))*1.06+.05*up+rg.normal(0,.012,n_)
    else: ln=L(P,e,rg)
    ln=np.clip(ln,.02,1.2); K=int(np.ceil(ln.max()/adim)); X=P.copy(); lay=lift*(.35+rg.random(n_)*1.)+vol*up; Q=[P-Nn*.004]; ph=rg.random(n_)*6.28; am=dalga*(.6+.8*rg.random(n_))
    for i in range(1,K+1):
        u=np.clip(i*adim/ln,0,1)[:,None]; f,Nn=_yuz(d,X); G=np.array([[0,-1.,0]])*grav*(.25+.95*u); D_=T*(1-u*.75)*sal+G; D_[:,0]+=am*np.cos(i*adim*32+ph); D_[:,2]+=am*np.sin(i*adim*27+ph)
        yz=(X[:,2]>e[2]-.055)&(X[:,1]<e[1]+front+.005)&(X[:,1]>e[1]-.17); yq=yz&(np.abs(X[:,0])<yuzden); D_[:,0]+=np.where(yq,sx*1.9*(1-np.abs(X[:,0])/yuzden)+sx*.25,0); D_[:,2]-=np.where(yq,.55,0)
        want=lay*np.minimum(1,i*adim/.03); dn=(D_*Nn).sum(1); yk=np.clip(1-(f-want)/.03,0,1); D_=D_-Nn*(np.minimum(dn,0)*yk)[:,None]; D_/=np.maximum(np.linalg.norm(D_,axis=1,keepdims=True),1e-9); X=X+D_*adim; f,Nn=_yuz(d,X); X=X+Nn*np.clip(want-f,0,.02)[:,None]; 
        if kes is not None: X=kes(X,e,i*adim)
        T=T*.55+D_*.45; Q.append(X.copy())
    Q=np.array(Q); S=[]; gp=[]; gi=[]; gs=[]; gl=[]
    for j in range(n_):
        m=max(3,int(ln[j]/adim)); pts=Q[:m+1,j]; st=max(1,m//18); ix=np.unique(np.r_[np.arange(0,m+1,st),m]); pts=pts[ix]; u=ix/m; R=r*(.8+.45*rg.random())*(np.minimum(1,.6+u*6))*(1-(1-uc)*np.clip((u-.35)/.65,0,1)**1.4); S.append((np.minimum(pts.min(0),pts.max(0))-R.max()-.012,pts.max(0)+R.max()+.012,_seg(pts,R))); gp.append(pts); gi.append(np.full(len(pts),j)); gs.append(ix*adim); tg=np.gradient(pts,axis=0); gl.append(tg/np.maximum(np.linalg.norm(tg,axis=1,keepdims=True),1e-9))
    gp,gi,gs,gl=map(np.concatenate,(gp,gi,gs,gl)); kt=cKDTree(gp); hj=d.J['head']; rr=rg.random(n_)
    def nit(p): # komşu tutamların ortalama yönü: tel deseni kesilmeden akar
        D_,i=kt.query(p,k=8); w=1/(D_+.004)**2; w/=w.sum(1,keepdims=True); t=(gl[i]*w[...,None]).sum(1); t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-9); return t,(gs[i]*w).sum(1),i[:,0],(rr[gi[i]]*w).sum(1)
    def paint(c):
        p=c.p; t,s,i,q=nit(p); b_=np.cross(t,c.n); b_/=np.maximum(np.linalg.norm(b_,axis=1,keepdims=True),1e-9); 
        RM=_rot((.7,.4,1.1))
        def tel(x): # tel boyunca ortalanan gürültü (akış çizgisi)
            v=0
            for k_ in np.linspace(-.030,.030,27): v=v+noise((x+t*k_)@RM,360,seed,1)*1.+.8*noise((x+t*k_*1.6)@RM,140,seed+2,1)
            return v/21
        v=tel(p); e_=.0010; gr=(tel(p+b_*e_)-tel(p-b_*e_)); n0=c.nh; c.nh=n0-b_*np.clip(gr*1.5,-.7,.7)[:,None]; c.nh/=np.linalg.norm(c.nh,axis=1,keepdims=True); H=hc or o['hc']; k=np.clip(.46+1.5*v+.35*(q-.5),0,1)[:,None]; A_,B_,C_=lin(H[0]),lin(H[1]),lin(H[2]); col=np.where(k<.5,A_*(1-2*k)+B_*2*k,B_*(2-2*k)+C_*(2*k-1)); col=col*(.72+.28*ss(0,.04,s))[:,None]; hv=np.array([.15,.75,.62]); th=(t*hv).sum(1); sp=np.sqrt(np.maximum(1-th**2,0))**26*np.clip(c.n@hv+.35,0,1); col=col+C_*(.34*sp*(.6+1.6*np.clip(v+.25,0,1)))[:,None]; r_=lit(c,col,cv=.40,ao=.80); c.nh=n0; return r_
    ya,yu=hj[1]-.12,hj[1]; W=lambda p:(lambda k_:np.eye(len(WB))[1]*k_[:,None]+np.eye(len(WB))[0]*(1-k_[:,None]))(ss(ya,yu,p[:,1]))
    lo=np.min([q[0] for q in S],0)-.01; hi=np.maximum(np.max([q[1] for q in S],0),[0,d.m.V[:,1].max()+.05,0])+.01; g=Grid(lo,hi,.0036); F=put(g,g.full(.05),S,kay)
    if kabuk: # başa oturan saç kütlesi tutamlarla tek parça olur
        h_=d.hairshell(**{**dict(t=kabuk,front=front-.004,side=side,back=back,ear=kulak,sides=.75,lump=.004,seed=9,groove=.0),**(kb or {})}); q=d.g.at(h_,g.pts()).reshape(g.n).astype(np.float32); F=smin(F,q,.016)
    if kulak and kabuk: # kulak saçın arasından görünür
        V=d.m.V[(d.m.W[:,1]>.6)&(np.abs(d.m.V[:,2]-(e[2]-.085))<.035)&(np.abs(d.m.V[:,1]-(e[1]-.005))<.045)]; xm=np.abs(V[:,0]).max(); q=V[np.abs(V[:,0])>xm-.022]; q[:,0]=np.abs(q[:,0]); c1=(q.min(0)+q.max(0))/2; hh=(q.max(0)-q.min(0))/2
        for sg in(1,-1): F=smax(F,-np.broadcast_to(ell((sg*(c1[0]+.016),c1[1]+.004,c1[2]+.004),(.030,hh[1]+.010,hh[2]+.008))[2](g.X,g.Y,g.Z),g.n),.008)
    F=ni.gaussian_filter(F,.9); d.M.field(F.astype(np.float32),paint,W,g=g,name=name,tri=1.5,uv=suv,kucuk=.004); return Q
def biyik(d,o,boy=.075,r=.0065,N=26,seed=8,hc=None,dis=None,name='biyik'):
    U=lambda P,e:(np.abs(P[:,0])<.034)&(np.abs(P[:,1]-(e[1]-.066))<.007)&(P[:,2]>e[2]-.02); L=lambda P,e,rg:boy*(.55+.45*np.clip(np.abs(P[:,0])/.03,0,1))*(1-.2*rg.random(len(P)))
    return sac(d,o,N=N,r=r,seed=seed,ust=U,L=L,hc=hc,name=name,front=-.2,side=-.3,back=-.3,kulak=False,part=0.,yuzden=.0,arka=.1,lift=.006,vol=0.,grav=.75,uc=.2,kabuk=0,kay=.006,dis=dis,sal=1.6)
def _seg(P,R):
    def f(X,Y,Z):
        o=None
        for a,b,r,q in zip(P[:-1],P[1:],R[:-1],R[1:]):
            d=b-a; L=max(d@d,1e-12); x,y,z=X-a[0],Y-a[1],Z-a[2]; t=np.clip((x*d[0]+y*d[1]+z*d[2])/L,0,1); v=np.sqrt((x-t*d[0])**2+(y-t*d[1])**2+(z-t*d[2])**2)-(r+(q-r)*t); o=v if o is None else np.minimum(o,v)
        return o
    return f
def dip(d,o,t=.010,**k): cr=d.crown(); d.add(d.hairshell(**{**dict(t=t,front=.034,side=-.03,back=.0,ear=True,sides=.9,lump=.003,seed=9),**k}),hairp(o['hc'][0],o['hc'][0],o['hc'][1],d.across(cr)),'head',tri=.8,uv=.8,name='dip')
def sakal(d,o,N=90,boy=.10,r=.0075,seed=5,yan=-.045,hc=None,biyik=True,sivri=.5,name='sakal',dis=None):
    e=d.m.eye; ax=lambda P:np.abs(P[:,0])
    ust=lambda P,e:(P[:,2]>e[2]-.075)&(P[:,1]<e[1]+yan-.055+1.1*np.clip(ax(P)-.034,0,.05))&(P[:,1]>e[1]-.150)&~((ax(P)<.027)&(np.abs(P[:,1]-(e[1]-.078))<.012))
    L=lambda P,e,rg:boy*(.30+.70*np.exp(-(ax(P)/.040)**2))*(1-.25*rg.random(len(P)))*np.where(P[:,1]>e[1]-.072,.45,1.)
    def kes(X,e,s): X=X.copy(); X[:,0]*=1-sivri*.075*np.clip((e[1]-.12-X[:,1])/.05,0,1); return X
    d_=dict(kabuk=0,kay=.007,front=-.2,side=-.3,back=-.3,kulak=False,part=0.,yuzden=.0,arka=-.12,lift=.006,vol=0.,grav=1.1,uc=.25)
    return sac(d,o,N=N,r=r,seed=seed,ust=lambda P,e:ust(P,e),L=L,kes=kes,hc=hc,name=name,dis=dis,**d_)
# ---------- Zırh ----------
def omuzluk(d,S_,kat=4,r=(.088,.062,.086),dis=.012,cik=.012,adim=.030,ana=None,ken=None,t=.012,kb=.007,kabart=None,yuk=0.,perc=True):
    c=d.J['arm'+S_]; sg=d.sd[S_]; ana=ana or celik(); ken=ken or altin()
    for i in range(kat):
        R=np.array(r)*(1-.045*i); q=c+[sg*(.010+dis+cik*i),.020+yuk-adim*i,0]; yb=q[1]-(.020 if i<kat-1 else .034); f=np.maximum(ell(q,R)[2](d.X,d.Y,d.Z),-ell(q-[0,.004,0],R-t)[2](d.X,d.Y,d.Z)); f=np.maximum(f,yb-d.Y+.22*np.abs(d.Z)*(.35 if i==kat-1 else 0)); f=np.maximum(f,-sg*(d.X-c[0])-.052+.02*i)
        ed=(lambda yb,i:lambda p:ss(yb+kb+.0022,yb+kb,p[:,1]-(.22*np.abs(p[:,2])*.35 if i==kat-1 else 0)))(yb,i)
        pt=kar(ana,ken,ed); hh=(lambda ed,yb,i,q:lambda p:.0022*ed(p)+(.0026*ss(.0042,.0026,np.hypot(np.abs(p[:,2]-c[2])-.052,p[:,1]-yb-.016)) if perc else 0)+(kabart(p,q,i) if kabart else 0))(ed,yb,i,q); d.add(np.broadcast_to(f,d.g.n).astype(np.float32),kab(pt,hh),'arm'+S_ if i else (lambda b:lambda P:(lambda Q:Q)(np.eye(len(WB))[WI[b]]*.8+np.eye(len(WB))[0]*.2)[None].repeat(len(P),0))('arm'+S_),name=f'omuz{S_}{i}',metal=.75,uv=1.3)
def yakakurk(d,g,y,w,t=.030,seed=4,c=('#3a2a1c','#7a5c3e','#c0a078'),n=220,boy=.034,wt=None,y1=None,name='kurk'): # g yüzeyindeki halka boyunca kürk tutamları
    d.sf=ni.gaussian_filter(np.minimum(g,d.m.B),1.); 
    return None
def pelerin(d,paint,y1,**k): d.cape(paint,y1,**k)
def ciz(d,base,a,b,w=.014,t=.010,paint=None,name='kayis',wt=None): kayis(d,base,a,b,w,t,paint,name)
def kese(d,p,s=(.036,.044,.024),yon=.7,c='#5e3d23',seed=4,name='kese'):
    p=np.array(p,float); R=_rot((0,yon,0)); q=lambda x,y,z:p+R@np.array([x,y,z]); lt=leather(c,'#a07a4c',seed=seed); d.M.prims([box(p,s,.012,(0,yon,0),taper=-.10)],lt,'torso',h=.004,name=name); d.M.prims([box(q(0,s[1]*.45,.004),(s[0]*1.05,s[1]*.60,s[2]*1.08),.010,(0,yon,0))],leather(c,'#b08a58',seed=seed+1),'torso',h=.004,name=name+'k'); d.M.prims([ell(q(0,-s[1]*.10,s[2]*1.12),(.0065,.0065,.005))],altin(),'torso',h=.0025,metal=.8,name=name+'d')
def kitap(d,p,yon=1.5,c='#5a1f1c',seed=4):
    p=np.array(p,float); R=_rot((0,yon,.10)); q=lambda x,y,z:p+R@np.array([x,y,z]); s=(.050,.066,.020)
    d.M.prims([box(p,(s[0]-.005,s[1]-.005,s[2]-.004),.002,(0,yon,.10))],cloth('#d8c9a0','#8a784e',seed=3),'torso',h=.004,name='yaprak'); L=[box(q(0,0,sg*(s[2]-.002)),(s[0],s[1],.0035),.002,(0,yon,.10)) for sg in(1,-1)]+[box(q(-s[0],0,0),(.004,s[1],s[2]),.002,(0,yon,.10))]; d.M.prims(L,leather(c,'#b07a50',seed=seed),'torso',h=.0032,name='kapak'); B=[box(q(sx*(s[0]-.011),sy*(s[1]-.011),s[2]+.002),(.012,.012,.0032),.002,(0,yon,.10)) for sx in(1,-1) for sy in(1,-1)]+[tor(q(0,0,s[2]+.002),.017,.0035,(np.pi/2,0,0) if False else (np.pi/2+0,yon,0) )]; d.M.prims(B[:4],altin(),'torso',h=.003,metal=.85,name='kose')
def tac(d,y,r=.0045,paint=None,tas='#48a8ff',one=.020): # alın halkası ve taşı
    e=d.m.eye; q=d.m.V[(np.abs(d.m.V[:,1]-(e[1]+y))<.012)&(d.m.W[:,1]>.7)]; rx=np.abs(q[:,0]).max()+.010; z0,z1=q[:,2].min()-.012,q[:,2].max()+.006; c=[0,e[1]+y,(z0+z1)/2]; P=[(rx*np.sin(a),e[1]+y-.010*np.cos(a),(z0+z1)/2+(z1-z0)/2*np.cos(a)) for a in np.linspace(-np.pi,np.pi,25)]; d.M.prims([tube(P,r,n=3)],paint or altin(),'head',h=.0028,metal=.85,name='tac'); zz=z1+.002; d.M.prims([ell((0,e[1]+y-.014,zz),(.0095,.014,.007))],glow(tas,'#e8f8ff'),'head',h=.0026,glow=.8,name='tas'); d.M.prims([tor((0,e[1]+y-.014,zz-.002),.0115,.0028,(np.pi/2,0,0),sz=1.35)],altin(),'head',h=.0025,metal=.85,name='tasy')
def yay(d,boy=.62,paint=None,tut=None,uc=None,kiv=.10,r=.013): # sol elde dik duran yay
    h=d.J['handL']; pt=paint or wood('#7a4f2a','#3a2413',seed=7); S_=[]
    for s in(1,-1): P=[h+[.0,0,.010],h+[0,s*boy*.18,.030],h+[0,s*boy*.45,.018],h+[0,s*boy*.75,-.055],h+[0,s*boy*.93,-.095],h+[0,s*boy,-.095+kiv]]; S_.append(tube(P,[r*1.15,r*1.05,r,r*.8,r*.6,r*.35]))
    w=lambda P:np.eye(len(WB))[WI['foreL']][None].repeat(len(P),0); d.M.prims(S_,pt,w,h=.0036,k=.004,name='yay',uv=1.5); a,b=h+[0,boy*.955,-.075],h+[0,-boy*.955,-.075]; d.M.prims([cap(a,b,.0021)],cloth('#e8dfc6','#a89a78'),w,h=.0022,name='kiris'); d.M.prims([cap(h+[0,-.055,.010],h+[0,.055,.010],r*1.45)],tut or leather('#4a2a18',seed=5),w,h=.0032,name='kabza',disp=lambda g:-.0012*np.sin(g.Y*700)); 
    if uc: d.M.prims([q for s in(1,-1) for q in(tor(h+[0,s*boy*.30,.028],r*1.05,.0035),tor(h+[0,s*boy*.34,.026],r*1.05,.0035),tor(h+[0,s*boy*.90,-.088],r*.75,.0035))],uc,w,h=.0028,metal=.85,name='yayhalka')
    return h
def okluk(d,g,paint=None,ken=None,tuy=('#d8cdb4','#8a2f22'),x=-.07,y=None,n=7,L=.46,r=.047,egim=-.42,az=.0): # sırtta eğik okluk, tüylü oklar
    y=d.shY-.02 if y is None else y; u=np.array([egim,.90,-.06]); u/=np.linalg.norm(u); zb=sirt(d,y-.12)-az-r-.018; top=np.array([x,y+.02,zb]); bot=top-u*L; a=np.arctan2(-u[0],u[1]); d.M.prims([cap(bot,top,r*.78,r)],paint or leather('#4e2f1b','#8a6038',seed=6),'torso',cut=[cap(top-u*.05,top+u*.12,r*.80,r*.84)],h=.0045,name='okluk',uv=1.3); v=np.cross(u,[0,0,1.]); v/=np.linalg.norm(v); w=np.cross(u,v); rot=_u2r(u)
    d.M.prims([_hal(top-u*.004+u*r*.0,r*1.02,.006,u),_hal(top-u*.12,r*.98,.0045,u),_hal(bot+u*.10,r*.86,.0045,u)],ken or altin(),'torso',h=.0035,metal=.8,name='okhalka'); rg=np.random.default_rng(3); SH=[];FE=[]
    for i in range(n):
        q=rg.normal(0,1,2); q=q/max(np.hypot(*q),.6)*r*.55; b=top-u*.06+v*q[0]+w*q[1]; e=b+u*(.155+.03*rg.random())+v*q[0]*.25; SH.append(cap(b,e,.0030)); th=rg.random()*3
        for k in range(3): s_=np.cos(th+k*2.09)*v+np.sin(th+k*2.09)*w; FE.append(_yel(e-u*.062,e-u*.006,s_,.0135))
    d.M.prims(SH,wood('#a5814f','#6b4a2a',seed=2),'torso',h=.0028,name='oklar'); d.M.prims(FE,kar(cloth(tuy[0],'#8a7a5a',seed=2),cloth(tuy[1],seed=3),lambda p:(np.sin((p@u)*260)>.35)*1.),'torso',h=.0028,name='tuyler')
def _u2r(u): return None
def _hal(c,R0,r,u):
    c=np.array(c,float); m=R0+r+.02
    def f(X,Y,Z): x,y,z=X-c[0],Y-c[1],Z-c[2]; h=x*u[0]+y*u[1]+z*u[2]; q=np.sqrt(np.maximum(x*x+y*y+z*z-h*h,0))-R0; return np.sqrt(q*q+(h*.55)**2)-r
    return c-m,c+m,f
def _yel(a,b,s,w):
    a,b=np.array(a),np.array(b); u=(b-a); L=np.linalg.norm(u); u=u/L; n=np.cross(u,s); lo=np.minimum(a,b)-w-.012; hi=np.maximum(a,b)+w+.012
    def f(X,Y,Z): x,y,z=X-a[0],Y-a[1],Z-a[2]; h=x*u[0]+y*u[1]+z*u[2]; q=x*s[0]+y*s[1]+z*s[2]; t=np.abs(x*n[0]+y*n[1]+z*n[2])-.0019; return np.maximum(np.maximum(t,-q),np.maximum(q-w*np.clip(h/L*3,0,1),np.maximum(-h,h-L)))
    return lo,hi,f
# Oyun sürümü (OYUN=1): elde taşınanlar eşyadan gelir, modelden çıkarılır. BAYRAK: 1 zırh, 2 başlık kuşanınca saklanan katlar
OYUN=os.environ.get('OYUN'); CIKAR={'degnek','pence','asaucu','kok','asasargi','mangal','koz','halka','yay','kiris','kabza','yayhalka','okluk','okhalka','oklar','tuyler','sadak','sadakh','kapak','yaprak','kose'}
BAYRAK={'kristal':(r'omuz|yaka|bros|pelerin',r'tac|tas'),'run':(r'kurk|atki',r'kukuleta'),'kor':(r'yaka|omuz|diken|arma|gogustasi|kayis',r'$^'),'izci':(r'omuz|atki|kukuletai|pelerin|kayis',r'$^'),'bozkirok':(r'kurk$|kurkkol',r'bork|tepe|sarkit'),'keskin':(r'omuz|kayis|fisek|pelerin|toka2',r'kukuleta')}
def kabina(d,n=29000,size=2048):
    if TAS: size=1024
    if OYUN:
        import re; ad=d.M.name; a,b=BAYRAK[ad]; d.M.kes={'kristal':-.72,'run':-.72,'bozkirok':-.17}.get(ad); d.M.kesf={'etek':lambda p:(p[:,1]>-.57)|((np.abs(p[:,0])<.062+.045*np.clip((.10-p[:,1])/.9,0,1)-.018)&(p[:,1]>d.floor+.15))} if ad=='kristal' else {}; d.M.kesl=('govde','pantolon','cizme','bot','ayak'); d.M.L=[l for l in d.M.L if l.name not in CIKAR and not (l.name=='kristal' and ad in('kristal','run'))]
        for l in d.M.L: l.z=1*bool(re.match(a,l.name))+2*bool(re.match(b,l.name))
        J={k:v for k,v in d.J.items() if k!='weapon'}; d.M.build(17000,1024 if TAS else 1536,J,-d.m.floor,'/tmp/yon/oyun/',q=84); alan.ekle('/tmp/yon/oyun/'+ad+'.bin'); return d
    d.M.build(n,size,d.J,-d.m.floor,OUTK,q=88); return d
YUZF=lambda **k:mixw({'nose/nose-scale-horiz-decr':.45,'nose/nose-scale-vert-decr':.08,'nose/nose-nostrils-width-decr':.3,'nose/nose-point-up':.12,'mouth/mouth-lowerlip-volume-incr':.45,'mouth/mouth-upperlip-volume-incr':.40,'mouth/mouth-scale-horiz-decr':.05},LRt('eyes/eye-height1-decr',0.087),LRt('eyes/eye-height2-decr',0.193),LRt('eyes/eye-height3-decr',0.070),LRt('eyes/eye-corner2-up',.35),LRt('cheek/cheek-bones-incr',.55),ex('eye-*-slit',0.063),ex('eye-*-closure',0.024),ex('mouth-corner-puller',.12),k)
YUZE=lambda **k:mixw({'eyebrows/eyebrows-trans-down':.35,'eyebrows/eyebrows-trans-forward':.3,'nose/nose-scale-horiz-decr':.2},LRt('eyes/eye-height1-decr',0.175),LRt('eyes/eye-height2-decr',0.262),LRt('eyes/eye-height3-decr',0.175),LRt('cheek/cheek-bones-incr',.5),LRt('cheek/cheek-volume-decr',.3),ex('eye-*-closure',0.015),ex('eye-*-slit',0.077),ex('eyebrows-*-down',.22),k)

def kurk(d,g,bolge,t=.024,c=('#2e2118','#6e5338','#b89a70'),seed=5,w=None,name='kurk',tri=1.3,uv=1.1): # kabarık kürk şerit
    n=d.g.noise((46,30,46),seed,2); q=d.g.noise((17,12,17),seed+4); f=smax(d.m.blur(g,.010)-t*(1.+.45*n+.3*q),np.broadcast_to(bolge,d.g.n)-.010*n,.012); A,B,C=map(lin,c)
    def paint(k):
        p=k.p; u=noise(p,(420,70,420),seed,2); v=noise(p,(150,34,150),seed+2,2); m=np.clip(.45+.34*u+.42*v+.4*k.cv,0,1)[:,None]; col=np.where(m<.5,A*(1-2*m)+B*2*m,B*(2-2*m)+C*(2*m-1)); return lit(k,col,cv=.5,ao=.7)
    d.add(f.astype(np.float32),kab(paint,lambda p:.0022*noise(p,(330,60,330),seed+7,2),.6),w=w,name=name,tri=tri,uv=uv)
def runlar(s,y,h=.05): # dikine dizilen harf benzeri işaretler: s enine (metre), y boyuna
    i=np.floor(y/h); v=(y/h-i-.5)*1.35; u=s/h*1.5; r=lambda k:(np.sin(i*12.9898+k*78.233)*43758.5453)%1; sg=lambda a,b,c,e:(lambda t:np.hypot(u-a-(c-a)*t,v-b-(e-b)*t))(np.clip(((u-a)*(c-a)+(v-b)*(e-b))/((c-a)**2+(e-b)**2),0,1)); m=sg(-.12+.2*(r(1)>.5),-.5,-.12+.2*(r(1)>.5),.5)
    m=np.minimum(m,np.where(r(2)>.35,sg(-.1,.5,.32,.15),9)); m=np.minimum(m,np.where(r(3)>.4,sg(-.1,.1,.32,-.2),9)); m=np.minimum(m,np.where(r(4)>.55,sg(-.34,.3,.1,.0),9)); m=np.minimum(m,np.where(r(5)>.6,sg(-.34,-.45,.1,-.1),9)); return ss(.10,.06,m)
def pullar(p,w=.024,h=.026,seed=1): # üst üste binen yaprak pullar: (kabartı, kenar)
    y=p[:,1]/h; x=(sil(p)*.16)/w; b=np.full(len(p),-9.); e=np.zeros(len(p))
    j0=np.floor(y)
    for k in (1,0,-1):
        j=j0+k; u=(x+.5*(j%2))%1-.5; v=y-j; tip=np.abs(u)*1.15+np.clip(.55-v,0,2)*0; ic=(v>-.55+1.5*u*u*2.2)&(v<1.4); q=np.where(ic,(1.2-v)*.0022-.0040*u*u,-9.); n=q>b; b=np.where(n,q,b); e=np.where(n,ss(.17,.06,v+.55-3.3*u*u)+ss(.05,.03,np.abs(u))*.5*(v>-.2),e)
    return np.maximum(b,0),np.clip(e,0,1)

def dudak(renk,k=.55): # dudak boyası
    r=lin(renk)
    def f(c,col): q=c.q; ey=c.ey; m=np.exp(-(np.abs(q[:,0])/.25)**4-((q[:,1]-ey+.80)/.085)**4)*(q[:,2]>1.15)*k; m=m[:,None]; return col*(1-m)+col.mean(1,keepdims=True)*2.3*r*m
    return f
