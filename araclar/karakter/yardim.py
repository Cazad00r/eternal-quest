# Üç sınıfın ortak parçaları (b,S,k,G,E tanımlıyken çalıştırılır)
zN,zA,zW,zP=S['zN'],S['zA'],S['zW'],S['zP']; bel=zW+.045
CE,PR,DE,KU,ZI,DK='celik','pirinc','deri','kumas','zincir','koyuderi'
K=S['kol']; tE=K.T[1]; BC=S['bacak']; tK=BC.T[1]; A=S['ayak']; C0=S['yas'](zN)+[0,.012 if E else .006,0]; gk=dict(mat=PR,en=.011,yuk=.0045); kb={'Pelvis':.55,'Spine':.45}; kg={'Spine2':.62,'Spine1':.38}
# Üç sınıfın ortak parçaları (b,S,k,G,E tanımlıyken çalıştırılır)
zN,zA,zW,zP=S['zN'],S['zA'],S['zW'],S['zP']; bel=zW+.045
CE,PR,DE,KU,ZI,DK='celik','pirinc','deri','kumas','zincir','koyuderi'
K=S['kol']; tE=K.T[1]; BC=S['bacak']; tK=BC.T[1]; A=S['ayak']; C0=S['yas'](zN)+[0,.012 if E else .006,0]; gk=dict(mat=PR,en=.011,yuk=.0045); kb={'Pelvis':.55,'Spine':.45}; kg={'Spine2':.62,'Spine1':.38}
def kristal(c,n,up,xx,w,h,dr,mat='kristal',ad='tas',kemik=kg,grup='zirh'):
    r1=[(w*.55,h*.62),(w,h*.2),(w,-h*.25),(w*.5,-h*.72),(-w*.5,-h*.72),(-w,-h*.25),(-w,h*.2),(-w*.55,h*.62)]; V=[];F=[];UV=[]
    dis=[c+xx*x*1.25+up*y*1.22-n*dr*.4 for x,y in r1]; ic=[c+xx*x*.62+up*y*.6+n*dr for x,y in r1]
    def yz(*p): b0=len(V); V.extend(p); UV.extend([(q[0],q[2]) for q in p]); F.append(tuple(range(b0,b0+len(p))))
    m=len(r1)
    for i in range(m): yz(dis[i],dis[(i+1)%m],ic[(i+1)%m],ic[i])
    yz(*ic); f=F[0]; fn=np.cross(np.array(V[f[1]])-V[f[0]],np.array(V[f[2]])-V[f[0]]); mid=(dis[0]+dis[1])/2-c
    if fn.dot(mid+n*.001)<0: F[:]=[q[::-1] for q in F]
    k.ekle(V,F,UV,np.zeros(len(V)),mat,kemik,ad,grup); L=np.array([q+n*dr*.35 for q in dis]); k.kordon(L,np.broadcast_to(n,L.shape),w*.42,w*.3,PR,True,kemik,ad+'_y',grup)
def halka(v,nu,rx,ry,z,on=0,cy=0):
    u=np.linspace(0,2*math.pi,nu,endpoint=False); return np.stack([np.stack([C0[0]+rx[j]*np.sin(u),C0[1]+cy-ry[j]*np.cos(u),z[j]-on*v[j]*np.cos(u)],-1) for j in range(len(v))])
def tup(Sx,t0,t1,nv,off,mat,nu=48,kal=.003,**a):
    t=np.linspace(t0,t1,nv); u=np.linspace(0,2*math.pi,nu,endpoint=False); U,TT=np.meshgrid(u,t); v=(TT-t0)/(t1-t0); P=Sx.p(U,TT,off(U,v)); return k.levha(P,P-Sx.c(TT),mat,kal,True,**a)
fold=lambda U,v:.003*np.sin(v*34+2*np.sin(U+1))+.002*np.sin(v*55+3*np.sin(2*U))
def eklem(Sx,t0,out_u,boy,h0,ad,kemA,kemB,bump,genis=100,mat=CE):
    s=np.linspace(-1,1,15); ua=np.linspace(-D(genis),D(genis),37); TT=t0+s[:,None]*boy; U=np.broadcast_to(ua,(15,37)); base=Sx.p(U+out_u,np.broadcast_to(TT,U.shape),h0); P=Sx.p(U+out_u,np.broadcast_to(TT,U.shape),h0+bump*(np.cos(s*math.pi/2)[:,None]**.9)*(.45+.55*np.cos(np.clip(ua,-1.5,1.5))[None,:])+.006*g(ua,0,.09)[None,:]*np.cos(s*math.pi/2)[:,None])
    k.levha(P,P-Sx.c(np.broadcast_to(TT,U.shape)),mat,.0035,ad=ad,kemik={kemA:.5,kemB:.5},aynala=True,kenar=dict(gk,en=.008,yuk=.0035,taraf='tb'))
    for j,sg in enumerate((-1,1)):
        s2=np.linspace(0,1,6); TT=t0+sg*(boy*.72+s2*boy*.75); U=np.broadcast_to(ua*.93,(6,37)); P=Sx.p(U+out_u,np.broadcast_to(TT[:,None],U.shape),h0-.0035+bump*.35*(1-s2)[:,None]*np.cos(np.clip(ua,-1.5,1.5))[None,:]); k.levha(P,P-Sx.c(np.broadcast_to(TT[:,None],U.shape)),mat,.003,ad=ad+str(j),kemik={(kemA if sg<0 else kemB):.85,(kemB if sg<0 else kemA):.15},aynala=True,percin=dict(mat=PR,r=.0034,ara=.1,ic=.011,taraf='sr'))
def cember(z0,z1,nv,off,mat,kal=.004,nu=88,**a):
    u=np.linspace(0,360,nu,endpoint=False); P,d=yama(G,u,z0+0*u,z1+0*u,nv,off); return k.levha(P,d,mat,kal,True,**a)
kb={'Pelvis':.55,'Spine':.45}
kese_o=.036
def kese(u,z,w,h,dp,ad):
    c=G.p(D(u),tz(G,z),kese_o); o=nrm((c-S['yas'](z))*[1,1,0]); x=np.cross([0,0,1.],o); nu=29;nv=17; a=np.linspace(-math.pi/2,math.pi/2,nv)[:,None]; q=np.linspace(0,2*math.pi,nu-1,endpoint=False)[None]; se=lambda t,e:np.sign(t)*abs(t)**e
    X=se(np.cos(a),.35)*se(np.cos(q),.5)*w; Y=se(np.cos(a),.35)*se(np.sin(q),.6)*dp; Z=se(np.sin(a),.55)*h*np.ones_like(q); Y=Y*(1-.25*Z/h); P=c+X[...,None]*x+Y[...,None]*o+Z[...,None]*np.array([0,0,1.]); kk={'Pelvis':.8,('L Thigh' if u>0 else 'R Thigh'):.2}
    k.levha(P,P-c,DE,0,True,kk,ad)
    s=np.linspace(0,1,10); t=np.linspace(-1,1,13); yy=np.interp(s,[0,.25,.4,1],[-dp*.7,dp*.2,dp*1.02,dp*1.12]); zz=np.interp(s,[0,.25,.4,1],[h*.98,h*1.06,h*.8,-h*.15]); F=np.stack([c+x*(tt*w*1.03)+o*yy[:,None]+np.array([0,0,1.])*(zz-(.018*(1-abs(tt)**2.2)*s**3*0-0)+(-.016*s**2*(1-tt*tt)))[:,None] for tt in t],1); k.levha(F,np.broadcast_to(o,F.shape),DK,.003,kemik=kk,ad=ad+'k'); k.kubbe([F[8,6]],[o],.007,PR,kk,ad+'d')
def bplaka(t0,t1,a0,a1,nv,off,ad,kem,mat=CE,nu=35,**kw):
    t=np.linspace(t0,t1,nv); ua=np.linspace(D(a0),D(a1),nu); U,TT=np.meshgrid(ua,t); v=(TT-t0)/(t1-t0); P=BC.p(U,TT,off(U,v)); return k.levha(P,P-BC.c(TT),mat,.0035,ad=ad,kemik=kem,aynala=True,**kw)
def pelerin(renk=KU,gen=1.75,boy=1.40,aci=112):
    n=73;m=64; x=np.linspace(-1,1,n); a=x*D(aci); y0=S['yas'](zN)[1]; sc=1. if E else .9
    # üst kenar: boyun kökünü saran yay; pile payı kadar geniş kumaş
    rx=.150*sc; ry=.128*sc; ust_=np.stack([rx*np.sin(a),y0+.028+ry*np.cos(a),zN-.020-.030*(1-np.cos(a))*.5-.045*np.clip((abs(a)-1.4)/.6,0,1)],-1); ust_+=nrm(np.stack([np.sin(a),np.cos(a),0*a],-1))*(.010*np.cos(a*13))[:,None]
    P=np.empty((m,n,3)); dd=nrm(np.stack([np.sin(a)*.8,np.cos(a)*1.0+.35,0*a],-1)); h=boy*sc/(m-1); acil=np.linspace(0,1,m)
    for j in range(m): r=j*h; k1=min(1,r/.28); yat=r-(r-.18)*yum01(r,.10,.35) if r>.1 else r; P[j]=ust_+dd*(.62*yat+.20*max(0,r-.2))[...,None] if False else ust_+dd*(min(r,.16)*.75+.24*max(0,r-.16))-np.array([0,0,1.])*(min(r,.16)*.62+.965*max(0,r-.16))+nrm(np.stack([np.sin(a),np.cos(a),0*a],-1))*(.010*np.cos(a*13)*(1+1.6*acil[j]))[:,None]
    sab=np.zeros((m,n),bool); sab[0]=True
    Q=k.kumas_sim(P,sab,k.carpisma(['sirt','omuz0','arkalik','siper','gorget','etek','kaval','tas','baldir','gogus','kemer','dirsek','omuz3','tetek','ust','korse','domuz','omuz','kanat','kusak']),kare=48,sert=3,kal=.008)
    print('pelerin alt z',Q[-1,:,2].min(),Q[-1,:,2].max()); Q=gaussian_filter(Q,(1,.8,0),mode='nearest'); Q[...,2]=np.maximum(Q[...,2],.03); dis=np.broadcast_to(np.stack([np.sin(a),np.cos(a),0*a],-1),Q.shape)
    e=k.levha(Q,dis,renk,.0022,ad='pelerin',grup='pelerin',kenar=dict(mat=PR,en=.011,yuk=.0025,taraf='tsr',ic=1.2))
    for q in [e]+e['ek']:
        t=yum01(zN-q['V'][:,2],.15,1.1); W=np.zeros((len(t),len(b.gad))); W[:,b.ix['Bip01 Spine2']]=1-.7*t; W[:,b.ix['Bip01 Pelvis']]=.7*t; q['W']=W
    # tokalar ve zincir
    for i in(0,-1):
        c=Q[0,i]+[0,-.012,.004]; k.kubbe([c],[[0,-1.,.25]],.021,PR,{'Spine2':1},'ptoka','pelerin',.45,16); kristal(c+[0,-.009,.002],nrm(np.array([0,-1.,.25])),np.array([0,.24,.97]),np.array([1.,0,0]),.008,.011,.006,ad='ptas',kemik={'Spine2':1},grup='pelerin')

def atki(mat,r0=.074,z0=.014,kal_=1.,ad='atki',grup='zirh',seed=0):
    nu=128;nv=46; u=np.linspace(0,2*math.pi,nu,endpoint=False); v=np.linspace(0,1,nv); U,Vv=np.meshgrid(u,v); s0=seed
    al=Vv*D(250)-D(70); kr=kal_*(.036+.010*np.cos(U*1+.6+s0)+.006*np.sin(2*U+1+s0)); kat=.0065*np.sin(Vv*17+1.5*np.sin(U*1+.5+s0)+.8*np.sin(2*U+2))+.0045*np.sin(Vv*31+2.2*np.sin(U*2+1.2)+U+s0)+.002*np.sin(Vv*47+3*np.sin(U*3))
    bs=.97 if E else .88; rr=bs*(r0+.004*np.cos(U))+(kr+kat)*np.cos(al)+.012; zz=zN+z0-.016*np.cos(U)+(kr+kat)*1.05*np.sin(al)
    P=np.stack([C0[0]+rr*np.sin(U)*1.05,C0[1]-rr*np.cos(U)*1.02,zz],-1); k.levha(P,np.stack([np.cos(al)*np.sin(U),-np.cos(al)*np.cos(U),np.sin(al)],-1),mat,0,True,{'Spine2':.45,'Neck':.55},ad,grup=grup)
def toka(c,n,w=.031,h=.027,kem=kb,mat=PR,grup='zirh',kol=.011):
    n=nrm(np.array(n,float)); x=nrm(np.cross([0,0,1.],n)); y=np.cross(n,x); q=np.linspace(0,2*math.pi,40,endpoint=False); X=np.sign(np.cos(q))*abs(np.cos(q))**.45*w; Z=np.sign(np.sin(q))*abs(np.sin(q))**.45*h
    L=c+x*X[:,None]+y*Z[:,None]; k.kordon(L,np.broadcast_to(n,L.shape),kol,kol*.7,mat,True,kem,'toka',grup); k.boru(np.array([c+x*w+n*.006,c-x*w*.1+n*.009]),.003,mat,8,kem,'dil',grup)
def serit(L,N,en,mat,kal=.0035,kem=None,ad='serit',grup='zirh',kenar=None,**kw):
    """çizgi boyunca düz kayış"""
    L=np.asarray(L,float);N=nrm(np.asarray(N,float)); tn=nrm(np.gradient(L,axis=0)); sd=nrm(np.cross(tn,N)); X=np.stack([L+sd*(j*en/2)-N*(.0012*j*j) for j in np.linspace(-1,1,5)],1); return k.levha(X,np.broadcast_to(N[:,None],X.shape),mat,kal,kemik=kem,ad=ad,grup=grup,kenar=kenar,**kw)
def govde_cizgi(ud,z,o,yon=True):
    ud=np.asarray(ud,float); z=np.asarray(z,float); t=tz(G,z); P=G.p(D(1)*ud,t,o); n=P-G.c(t); return P,nrm(n*[1,1,0.0])
ELB=lambda V:np.stack([V[:,0]+V[:,2]*.7,V[:,1]],-1)
def botlar(mat=DK,sis=.0075,taban='yun:1a1512'):
    """ayağın kesitlerinden pürüzsüz çizme burnu"""
    d=S['ayakd']; f=b.B['L Foot']; T={i for n,i in b.ix.items() if n in('Bip01 L Foot','Bip01 L Toe0')}; Q=b.Vn[[i in T for i in b.dom]]; yn=np.cross([0,0,1.],d); r=Q-f*[1,1,0]; a_=r@d; e_=r@yn; z_=Q[:,2]; s0,s1=a_.min(),a_.max(); m=34; nu=40; th=np.linspace(0,2*math.pi,nu,endpoint=False); ss=np.linspace(s0,s1,m); H=np.zeros((m,nu)); cc=np.zeros((m,2))
    for i,q in enumerate(ss):
        w=.014
        while True:
            k_=(abs(a_-q)<w)&(z_<.115)
            if k_.sum()>8: break
            w+=.004
        X=np.stack([e_[k_],z_[k_]],-1); cc[i]=[(X[:,0].min()+X[:,0].max())/2,.035]; X=X-cc[i]; H[i]=np.max(X@np.stack([np.cos(th),np.sin(th)],0),0)
    H=gaussian_filter(H,(2.2,1.2),mode=['nearest','wrap']); cc=gaussian_filter1d(cc,2.5,axis=0); dH=(np.roll(H,-1,1)-np.roll(H,1,1))/(2*th[1]); H=H+sis
    X=H*np.cos(th)-dH*np.sin(th); Z=H*np.sin(th)+dH*np.cos(th); q=(ss-s0)/(s1-s0); kap=np.sqrt(np.clip(1-np.clip((q-.80)/.2001,0,1)**2.2,0,1))*np.sqrt(np.clip(1-np.clip((.13-q)/.135,0,1)**2.2,0,1)); kz=kap**.55
    zt=.009; Zm=np.maximum(zt,cc[:,1:]+Z); Zm=zt+(Zm-zt)*kz[:,None]; il=np.interp(q,[0,.5,1],[-.010,0,.012]); P=f*[1,1,0]+d*(ss+il)[:,None,None]+yn*(cc[:,:1]+X*kap[:,None])[...,None]+np.array([0,0,1.])*Zm[...,None]
    C_=(f*[1,1,0]+d*ss[:,None]+yn*cc[:,:1]+np.array([0,0,1.])*np.minimum(.03,Zm.max(1,keepdims=True)*.6))[:,None]*np.ones((1,nu,1)); k.levha(P,P-C_,mat,0,True,ad='bot',aynala=True,kemik=None); P0=P
    # taban
    yan=lambda sg:f*[1,1,0]+d*(ss+il*1.3)[:,None]+yn*(cc[:,:1]+sg*(np.abs(X).max(1)*kap+.0035)[:,None]); L=np.concatenate([yan(1),yan(-1)[::-1]]); mer=L.mean(0); T_=np.stack([mer+(L-mer)*.96+[0,0,.017],L+[0,0,.013],L+[0,0,.002],mer+(L-mer)*.97,mer+(L-mer)*.05],0); k.levha(T_,np.stack([(L-mer)*.1+[0,0,.2],L-mer,L-mer,(L-mer)*.1-[0,0,.2],L*0-[0,0,1]]),taban,0,True,ad='taban',aynala=True,kemik=None)
    return P0,C_,q,th
def carik(P,C_,q,th,CE=None):
    """çizme yüzeyine oturan kat kat çelik"""
    CE=CE or 'celik'; j=np.argsort((th+D(90))%(2*math.pi)); j=j[[i for i in range(len(j)) if D(-18)<=((th[j[i]]+D(90))%(2*math.pi)-D(90))<=D(198)]]; n=k.dik(P,P-C_,True)[0]
    from scipy.ndimage import map_coordinates as mc
    def al(q0,q1,nn,of):
        r=np.interp(np.linspace(q0,q1,nn),q,np.arange(len(q))); it=lambda A:np.stack([np.stack([np.interp(r,np.arange(len(q)),A[:,c,t]) for c in j],1) for t in range(3)],-1); A=it(P); N=nrm(it(n)); return A+N*(of(np.linspace(0,1,nn))[:,None,None] if callable(of) else of),A-it(C_)
    L=[(.30,.47),(.41,.58),(.52,.69),(.63,.80)]
    for i,(a,c) in enumerate(L):
        A,dd=al(a,c,7,lambda v,i=i:.0075-.0008*i-.0035*v); k.levha(A,dd,CE,.0026,ad=f'ayak{i}',kemik={'L Foot':1} if i<3 else {'L Foot':.4,'L Toe0':.6},aynala=True,kenar=dict(mat=CE,en=.004,yuk=.002,taraf='b'))
    A,dd=al(.74,1.,14,.0052); m=A[-1].mean(0); A[-1]=m; A[-2]=m+(A[-2]-m)*.75; k.levha(A,dd,CE,.0026,ad='burun',kemik={'L Toe0':1},aynala=True,kenar=dict(gk,en=.007,yuk=.003,taraf='b'))
def kafa_kabuk():
    global hc,Rk
    src=open('/tmp/km/s/miğfer.py').read(); exec(src[:src.index('def migfer(')],globals())
