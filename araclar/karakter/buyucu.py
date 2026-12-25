import sys; sys.path.insert(0,'/tmp/km/s')
from ortak import *
import os
av,cik,cins=sys.argv[-3:]; E=cins=='e'
ax_=lambda n,v:{f'Bip01 L {n}':v,f'Bip01 R {n}':v}
oran={**ax_('Thigh',(1.01,1.01,1.08)),**ax_('Calf',(1,1,1.08)),**ax_('Clavicle',(1.07,1,1) if E else (1.03,1,1)),'Bip01 Spine2':(1.03,1.02,1.01) if E else (1.0,1,1.01)}
b=Beden(av,oran,'/tmp/km/ham/Sports_Male_01.glb' if E else '/tmp/km/ham/Sports_Female_01.glb'); S=sahalar(b,(3,3)); k=Kit(b); G=S['govde']; exec(open('/tmp/km/s/yardim.py').read())
if E: ANA='kumas:5a1c1c'; IC='kumas:c9b48a'; KOY='kumas:2b1a1c'; TAS='kristal:ff7a2a'
else: ANA='kumas:2e2a6a'; IC='kumas:b9bfd8'; KOY='kumas:15183a'; TAS='kristal'
AL='altin'; ka=dict(mat=AL,en=.010,yuk=.0032)
def krs(*a,**kw): kw.setdefault('mat',TAS); kristal(*a,**kw)
BELI=lambda Z:-(.014 if not E else .004)*g(Z,bel+.055,.06)
def etek_ag(P,guc=.8):
    z=P[:,2]; t=yum01(zP+.03-z,0,.5); W=np.zeros((len(P),len(b.gad))); s=yum01(P[:,0],-.14,.14); W[:,b.ix['Bip01 Pelvis']]=1-guc*t; W[:,b.ix['Bip01 L Thigh']]=guc*t*s; W[:,b.ix['Bip01 R Thigh']]=guc*t*(1-s)
    t2=yum01(b.B['L Calf'][2]+.10-z,0,.30)*.8
    for y in 'LR': q=W[:,b.ix[f'Bip01 {y} Thigh']]*t2; W[:,b.ix[f'Bip01 {y} Thigh']]-=q; W[:,b.ix[f'Bip01 {y} Calf']]=q
    return W
# ---------- iç giysi: yaka ve üst beden
k.bedenden(['Spine2','Spine1','L Clavicle','R Clavicle','Neck','L UpperArm','R UpperArm'],lambda c:zN-.24<c[2]<zN+.012 and abs(c[0])<.22,KOY,.006,lambda V:np.stack([V[:,0],V[:,2]-V[:,1]*np.sign(V[:,1]-.02)],-1),yum=3,ad='yaka')
# ---------- korse / gövde
ud=np.linspace(-180,180,120,endpoint=False)
P,d=yama(G,ud,bel-.02+0*ud,zN-.16+.0*ud,30,lambda U,v,Z:.009+BELI(Z)); k.levha(P,d,ANA,.002,True,ad='govde',kemik=None)
# V kapanış: iki kanat, altın biyeli
for sg in(1,-1):
    ud2=np.linspace(0,104,36); ust=np.interp(ud2,[0,8,20,34,46,62,82,104],[bel+.075,bel+.115,zN-.150,zN-.055,zN-.030,zA-.045,zA-.095,zA-.115]); ust=gaussian_filter1d(ust,1.); P,d=yama(G,sg*ud2,bel-.02+0*ud2,ust,34,lambda U,v,Z:.0125+BELI(Z)+(.0015 if sg>0 else 0)); k.levha(P,d,ANA,.0028,ad='kanat',kemik=None,kenar=dict(ka,taraf='t',en=.012))
ud2=np.linspace(96,264,50); as_=abs(ud2-180); ust=gaussian_filter1d(np.interp(as_,[0,20,40,55,70,84],[zN-.03,zN-.028,zN-.022,zN-.04,zA-.06,zA-.115]),1.1); P,d=yama(G,ud2,bel-.02+0*ud2,ust,30,lambda U,v,Z:.0125+BELI(Z)); k.levha(P,d,ANA,.0028,ad='sirt',kemik=None,kenar=dict(ka,taraf='t'))
# iç yelek parıltısı: kristal kolye
p,n=govde_cizgi(np.linspace(-40,40,33),zN-.045-.062*np.cos(np.linspace(-1,1,33)*math.pi/2),.0165); k.boru(p,.0024,AL,6,{'Spine2':1},'zincir'); c=p[16]+n[16]*.004-[0,0,.020]; krs(c,n[16],nrm(np.array([0,-.15,1.])),np.array([1.,0,0]),.013,.024,.009,kemik={'Spine2':1},ad='kolye')
v_=np.linspace(0,1,10); r_=.97 if E else .88
P=halka(v_,64,r_*(.112-(.026 if E else .038)*yum01(v_,0,.62)),r_*(.108-(.010 if E else .028)*yum01(v_,0,.62)),zN-.030+(.070 if E else .062)*v_,(-.030 if E else -.022)+0*v_[0],.004); k.levha(P,P-(C0+[0,0,-.1]),KOY,.003,True,{'Spine2':.35,'Neck':.65},'boyun',kenar=dict(ka,taraf='t',en=.007))
# ---------- geniş kuşak ve kemer
P,d=yama(G,ud,bel-.035+0*ud,bel+.075+.012*np.cos(D(1)*ud),12,lambda U,v,Z:.0165+BELI(Z)+.0016*np.sin(v*22+1.2*np.sin(U*D(1)*2))); k.levha(P,d,KOY,.003,True,kb,'kusak',kenar=dict(ka,taraf='tb',en=.009))
P,d=yama(G,ud,bel-.012+0*ud,bel+.024+0*ud,6,lambda U,v,Z:.0225+BELI(Z)); k.levha(P,d,DK,.004,True,kb,'kemer',kenar=dict(mat=AL,en=.005,yuk=.002,taraf='tb'))
c=G.p(0,tz(G,bel+.006),.031+BELI(bel)); krs(c,np.array([0,-1.,0]),np.array([0,0,1.]),np.array([1.,0,0]),.022,.026,.010,kemik=kb,ad='toka'); 
q=np.linspace(0,2*math.pi,48,endpoint=False); L=c+np.stack([.040*np.cos(q),.002+0*q+.9*(.04*np.cos(q))**2*4,.036*np.sin(q)],-1); k.kordon(L,np.broadcast_to([0,-1.,0],L.shape),.008,.005,AL,True,kb,'tokah')
for uu in(-34,-58,-84,34,58,84,120,-120,150,-150): p,n=govde_cizgi([uu],[bel+.006],.0265+BELI(bel)); k.kubbe(p,n,.0085,AL,kb,'dugme','zirh',.5,10)
# ---------- cübbe eteği: uzun, pileli, önü açık; kumaş gibi düşürülür
def etek():
    n=161;m=56; u=np.linspace(-172,172,n); ur=D(1)*u; zt=bel-.015; zb=.045; L0=zt-zb; P=np.empty((m,n,3)); sab=np.zeros((m,n),bool); sab[0]=True
    U=ur-math.pi   # arka merkezli: açıklık önde
    for j in range(m):
        q=j/(m-1); zz=zt-L0*q*.985; t=tz(G,max(zz,zP-.02)); R=G.r(U,t); 
        if j==0: R0=R.copy()
        R0=np.maximum(R0,R); of=.012+.17*q**1.05; f=(.004+.030*q)*(np.sin(ur*17+.7)*.7+.35*np.sin(ur*29+1.9)+.25*np.sin(ur*8)); c=np.array([0,np.interp(max(zz,zP-.02),G.E[:,2],G.E[:,1]),zz]); P[j]=c+(R0+of+f)[:,None]*np.stack([np.sin(U),-np.cos(U),0*U],-1)
    # bacak çarpışması
    k.par_yedek=len(k.par); tup(BC,-.05,1.05,30,lambda U_,v:.012,'yun:2a2430',aynala=True,ad='bacakc',kal=0)
    Q=k.kumas_sim(P,sab,k.carpisma(['bacakc']),kare=26,sert=2.,kal=.008); k.par=[q for q in k.par if not q['ad'].startswith('bacakc')]; print('etek alt',Q[-1,:,2].min(),Q[-1,:,2].max()); Q=gaussian_filter(Q,(1,.8,0),mode='nearest'); Q[...,2]=np.maximum(Q[...,2],.022+.0*Q[...,2]); dis=np.broadcast_to(np.stack([np.sin(U),-np.cos(U),0*U],-1),Q.shape)
    e=k.levha(Q,dis,ANA,.0025,ad='etek',kemik=None,kenar=dict(ka,taraf='tsr',en=.014,yuk=.0028,ic=1.2))
    # etek ucunda ikinci altın şerit ve işleme
    al=[]
    jj=m-5; nn=k.dik(Q,dis)[0]; al.append(k.kordon(Q[jj]+nn[jj]*.0005,nn[jj],.005,.002,AL,ad='serit2'))
    from scipy.ndimage import map_coordinates as mc
    def yuz(x,y): return np.stack([mc(Q[...,t],[y,x],order=1,mode='nearest') for t in range(3)],-1),nrm(np.stack([mc(nn[...,t],[y,x],order=1,mode='nearest') for t in range(3)],-1))
    N=20
    for i in range(N):
        x0=(i+.5)/N*(n-1); q=np.linspace(0,2*math.pi,20,endpoint=False); p,nz=yuz(x0+2.6*np.cos(q)*abs(np.cos(q))**.5,jj-3.6+2.5*np.sin(q)*abs(np.sin(q))**.3); al.append(k.kordon(p,nz,.0035,.0016,AL,True,ad='isle'))
        for sg in(1,-1): s=np.linspace(0,1,9); p,nz=yuz(x0+sg*(.2+3.4*s),jj-6.8-1.8*np.sin(s*3.1)+1.6*s); al.append(k.kordon(p,nz,.0035,.0016,AL,ad='isle'))
        if i%2==0: p,nz=yuz(np.array([x0]),np.array([jj-3.6])); al.append(k.kubbe(p,nz,.006,TAS if 0 else AL,None,'inci','zirh',.6,8))
    for q in [e]+e['ek']+al: q['W']=etek_ag(q['V'])
etek()
# ön panel: işlemeli uzun önlük
def panel(gen,zalt,mat,of,seed):
    n=41;m=60; x=np.linspace(-1,1,n); v=np.linspace(0,1,m); X,Vv=np.meshgrid(x,v); zt=bel-.02; Z=zt-(zt-zalt)*Vv-.05*(1-abs(X))*Vv**3; W=gen*(1+.55*Vv); Yb=G.p(X*.4,tz(G,np.maximum(Z,zP-.05)),of)[...,1]; Yb=np.minimum.accumulate(Yb,0); r=np.random.RandomState(seed); f=(.002+.012*Vv)*(np.sin(X*6+1+.8*Vv)+.5*np.sin(X*11+2)); P=np.stack([X*W,Yb-f-.055*Vv**1.2,Z],-1); e=k.levha(P,np.broadcast_to([0,-1.,0],P.shape),mat,.002,ad='panel',kemik=None,kenar=dict(ka,taraf='tsr',en=.011,ic=1.1)); al=[]
    from scipy.ndimage import map_coordinates as mc
    nn=k.dik(P,np.broadcast_to([0,-1.,0],P.shape))[0]; H=(zt-zalt)
    def yz(px,pz): # metre: px yatay, pz üstten aşağı
        j=np.asarray(pz)/H*(m-1); i=(n-1)/2*(1+np.asarray(px)/(gen*(1+.55*np.asarray(pz)/H))); return np.stack([mc(P[...,t],[j,i],order=1,mode='nearest') for t in range(3)],-1),nrm(np.stack([mc(nn[...,t],[j,i],order=1,mode='nearest') for t in range(3)],-1))
    def ciz(px,pz,kap=False,en=.0042): p,nz=yz(px,pz); al.append(k.kordon(p,nz,en,.002,AL,kap,ad='isle'))
    q=np.linspace(0,2*math.pi,40,endpoint=False)
    for z0,s in((.16,.75),(.36,1.),(.60,1.25)):
        el=np.abs(np.cos(q))**1.4*np.sign(np.cos(q))*.030*s; ez=np.abs(np.sin(q))**1.4*np.sign(np.sin(q))*.062*s; ciz(el,z0+ez,True); ciz(el*.55,z0+ez*.55,True,.003)
        for sg in(1,-1):
            t=np.linspace(0,1,16)
            for w in(0,1): ciz(sg*(.012+.045*s*t-.012*w*t),z0-(.045+.02*w)*s+(.055*s*t*t)-.02*s*np.sin(t*3.1),False,.0036)
        p,nz=yz(np.array([0.]),np.array([z0])); krs(p[0]+nz[0]*.002,nz[0],np.array([0,0,1.]),np.array([1.,0,0]),.0085*s,.014*s,.006,ad='ptas',kemik=None); al+=k.par[-2:]
    for q_ in [e]+e['ek']+al: q_['kemik']=None; q_['W']=etek_ag(q_['V'],.7)
panel(.095,.085,KOY,.030,3)
# ---------- kollar: üstte dar, bilekte çan
fk=lambda U,v:.003*np.sin(v*34+2.4*np.sin(U+1))+.0022*np.sin(v*57+3*np.sin(2*U+.5))
tup(K,-.04,.52,40,lambda U,v:.010+fk(U,v),ANA,aynala=True,ad='kolust',kal=0)
def can():
    n=72;m=34; u=np.linspace(0,2*math.pi,n,endpoint=False); s=np.linspace(0,1,m); t0=.40; t1=1.02; T=t0+(t1-t0)*s; U,TT=np.meshgrid(u,T); ss=s[:,None]; dw=np.array([0,0,-1.]); r=K.r(U,np.minimum(TT,.93)); fl=.012+.060*ss**1.7+.004*np.sin(U*9+1)*ss*2.4; C=K.c(TT); dr=np.cos(U)[...,None]*K.e1+np.sin(U)[...,None]*K.e2; al=np.clip(-(dr@np.array([0,0,1.])),0,1); P=C+dr*(r+fl)[...,None]+K.ax*(.13*al*ss**1.6)[...,None]*0+dw*(.150*al*ss**1.8)[...,None]
    e=k.levha(P,dr,ANA,.003,True,ad='can',kemik=None,aynala=True,kenar=dict(ka,taraf='t',en=.013,yuk=.0035)); 
    P2=P[4:]-dr[4:]*.004; e2=k.levha(P2,dr[4:],IC,0,True,ad='canic',kemik=None,aynala=True)
    nn=k.dik(P,dr,True)[0]; j=m-4; k.kordon(P[j]+nn[j]*.0005,nn[j],.005,.002,AL,True,ad='can2'); k.ayna(k.par[-1])
    # ağırlık: alt kısım ön kola bağlı
    for q in k.par:
        if q['ad'] in('can','canic','can2','can_kt','can_r','canic_r','can2_r','can_kt_r'):
            y='R' if q['V'][:,0].mean()<0 else 'L'; t=((q['V']*([1,1,1] if y=='L' else [-1,1,1])-K.c(0.))@K.ax)/K.L; w=yum01(t,tE-.10,tE+.10); W=np.zeros((len(t),len(b.gad))); W[:,b.ix[f'Bip01 {y} Forearm']]=w; W[:,b.ix[f'Bip01 {y} UpperArm']]=1-w; q['W']=W; q['kemik']=None
can()
# bilek zırhı: altın filigran + eldiven
tup(K,tE+.10,.965,16,lambda U,v:.0065+.003*np.clip((v-.88)/.12,0,1),KOY,aynala=True,ad='bilek',kal=.002)
for t0,t1 in((.66,.70),(.90,.955)):
    t=np.linspace(t0,t1,5); U,TT=np.meshgrid(np.linspace(0,2*math.pi,48,endpoint=False),t); P=K.p(U,TT,.0125); k.levha(P,P-K.c(TT),AL,.003,True,ad='halka',kemik={'L Forearm':1},aynala=True)
if E or True: k.eldiven(DK if E else 'koyuderi:4a3a5a')
# ---------- omuz: altın çerçeveli katlı omuzluk + kristal dikit
def domuz():
    kk=dict(aynala=True); Y=np.array([0,-1.,0]); sc=1. if E else .86
    for i in range(3):
        a=-.060 if i==0 else -.030+i*.036; s=np.linspace(a,a+(.078 if i==0 else .050),10); C,N=kol_yolu(b,s); q=np.linspace(0,1,10); ua=np.linspace(-D(96-6*i),D(96-6*i),37); f=1-.02*i
        if i==0: qq=q; h=sc*(.054+.040*np.sin(qq*1.5)); w=sc*(.070+.030*np.sin(qq*1.5))
        else: h=sc*f*(.090+.012*q); w=sc*f*(.097+.010*q)
        P=np.empty((10,37,3))
        for j in range(10): C2,N2=kol_yolu(b,s[j]+.030*q[j]**2*(np.cos(ua)-.35)); P[j]=C2+N2*(h[j]*np.cos(ua))[:,None]+Y*(w[j]*np.sin(ua))[:,None]
        w2=min(1,.5+.2*i); km={'L UpperArm':w2,'L Clavicle':1-w2}; k.levha(P,P-C[:,None,:],'karacelik' if i!=0 else 'karacelik',.004,ad='omuz',kemik=km,kenar=dict(mat=AL,en=.010,yuk=.0045,taraf='t'),**kk)
        nn=k.dik(P,P-C[:,None,:])[0]
        # filigran kıvrımlar
        for sg in(1,-1):
            tt=np.linspace(0,1,22); th=tt*4.4; R_=6.5*(1-tt*.82); x=18+sg*(3.5+7.5-R_*np.cos(th)); y=np.clip(4.6+R_*.42*np.sin(th),1,8.4); from scipy.ndimage import map_coordinates as mc
            L=np.stack([mc(P[...,t],[y,x],order=1,mode='nearest') for t in range(3)],-1); NN=nrm(np.stack([mc(nn[...,t],[y,x],order=1,mode='nearest') for t in range(3)],-1)); k.kordon(L,NN,.0050,.0032,AL,False,km,'fil'); k.ayna(k.par[-1])
        if i==0: p=P[5,18]; o=nn[5,18]; n0=len(k.par); krs(p+o*.004,o,nrm(np.cross(o,[0,-1.,0])),np.array([0,-1.,0]),.015,.022,.011,kemik=km,ad='otas'); [k.ayna(x) for x in k.par[n0:]]
    # yükselen kristal dikenler
    C,N=kol_yolu(b,np.array([-.030])); 
    for j,(yy,ln,eg) in enumerate(((0,.115,0),(-.032,.082,-.35),(.032,.082,.35))):
        o=nrm(N[0]*1.0+np.array([.25,eg,.1])); p0=C[0]+N[0]*sc*.078+np.array([0,yy,-.003*abs(eg)]); r=np.array([.0085,.0125,.0105,.0005])*(1.1 if j==0 else .85); s=np.array([0,.25,.62,1.])*ln; x=nrm(np.cross(o,[0,1.,0])); y=np.cross(o,x); V=[];F=[]
        ring=[[p0+o*s[i]+x*math.cos(a)*r[i]+y*math.sin(a)*r[i] for a in np.linspace(0,2*math.pi,6,endpoint=False)] for i in range(4)]
        for i in range(3):
            for q_ in range(6): b0=len(V); V+=[ring[i][q_],ring[i][(q_+1)%6],ring[i+1][(q_+1)%6],ring[i+1][q_]]; F.append((b0,b0+1,b0+2,b0+3))
        fn=np.cross(V[1]-V[0],V[2]-V[0]); F=F if fn.dot(V[0]-p0)>0 else [f[::-1] for f in F]; k.ekle(V,F,np.zeros((len(V),2)),np.zeros(len(V)),TAS,{'L Clavicle':.5,'L UpperArm':.5},'diken',aynala=True)
        k.boru([p0-o*.006,p0+o*.010],[.0145*(1 if j==0 else .85),.0125*(1 if j==0 else .85)],AL,10,{'L Clavicle':.5,'L UpperArm':.5},'yuva',aynala=True)
domuz()
# ---------- dik yaka
def dikyaka():
    n=61;m=14; u=np.linspace(-D(128),D(128),n); v=np.linspace(0,1,m)[:,None]; U=np.broadcast_to(u,(m,n)); sc=1. if E else .9; r=sc*(.092+.052*v**1.2); hy=(.118*np.cos(U*.62)**1.3+.012); P=np.stack([C0[0]+r*1.04*np.sin(U),C0[1]+.006+r*1.0*np.cos(U)+.018*v*np.cos(U),zN-.018-.030*(1-np.cos(U))*.5+hy*v],-1); e=k.levha(P,np.stack([np.sin(U),np.cos(U),0*U],-1),ANA,.004,kemik={'Spine2':.9,'Neck':.1},ad='dikyaka',kenar=dict(ka,taraf='tsr',en=.010,yuk=.0045)); k.levha(P*1-np.stack([np.sin(U),np.cos(U),0*U],-1)*.0045,-np.stack([np.sin(U),np.cos(U),0*U],-1),KOY,0,kemik={'Spine2':.9,'Neck':.1},ad='dikic')
dikyaka()
# ---------- kitap ve kese
def kitap():
    uu=62.; o=np.array([math.sin(D(uu)),-math.cos(D(uu)),0]); x=np.cross([0,0,1.],o); c=G.p(D(uu),tz(G,bel-.12),.075); w,h_,t=.052,.072,.021; km={'Pelvis':1}
    def kutu(c,w,h,t,mat,yv=.006):
        q=np.linspace(0,2*math.pi,32,endpoint=False); se=lambda a,e_:np.sign(a)*abs(a)**e_; ks=[(-1,.0),(-1,1),(1,1),(1,.0)]; P=np.stack([c+o*(kk*t)+(x*(se(np.cos(q),.16)*w)[:,None]+np.array([0,0,1.])*(se(np.sin(q),.16)*h)[:,None])*f for kk,f in ks],0); k.levha(P,P-c,mat,0,True,km,'kitap',asin=.7)
    kutu(c+o*t*.92,w,h_,.0035,DK); kutu(c-o*t*.92,w,h_,.0035,DK); kutu(c+x*.002,w*.94,h_*.95,t*.85,'yun:c8b48c'); q=np.linspace(-1,1,9); X=np.stack([c-x*(w+.006*(1-a*a))+o*a*t*1.05+np.array([0,0,1.])*z for z in(-h_,h_) for a in q],0).reshape(2,9,3); k.levha(X,np.broadcast_to(-x,X.shape),DK,.003,kemik=km,ad='sirtk')
    for sx in(1,-1):
        for sz in(1,-1): k.kubbe([c+o*(t+.0035)+x*sx*w*.84+np.array([0,0,sz*h_*.88])],[o],.0085,AL,km,'kose','zirh',.35,8)
    krs(c+o*(t+.005),o,np.array([0,0,1.]),x,.014,.020,.008,kemik=km,ad='ktas')
    for sx in(1,-1): p0=c+x*sx*w*.6+np.array([0,0,h_]); p1=G.p(D(uu)+sx*.12,tz(G,bel-.0),.028); L=np.array([p0*(1-f)+p1*f+o*.008*math.sin(f*3.1) for f in np.linspace(0,1,8)]); serit(L,np.broadcast_to(o,L.shape),.012,DK,.0025,km,'ask')
kitap(); kese(-64,bel-.10,.038,.040,.020,'kese')
for i,uu in enumerate((-38,-46)): p=G.p(D(uu),tz(G,bel-.075),.030); o=np.array([math.sin(D(uu)),-math.cos(D(uu)),0]); L=np.array([p+[0,0,.045],p+[0,0,.018],p+[0,0,.010],p+[0,0,-.012],p+[0,0,-.030],p+[0,0,-.036]]); k.boru(L[2:],[.006,.0125,.0135,.007],'kristal:5affb0' if i else TAS,12,{'Pelvis':1},'iksir'); k.boru(L[:3],[.0065,.0065,.006],AL,10,{'Pelvis':1},'tipa')
# ---------- bacak ve çizme
botlar(DK,.0075); tup(BC,.945,1.0,5,lambda U,v:.0145+.002*np.sin(v*3.1),DK,aynala=True,ad='bilekk',kal=.003,kemik={'L Calf':.5,'L Foot':.5}); tup(BC,tK+.05,1.03,20,lambda U,v:.0095+.002*np.sin(v*28+2*np.sin(U*2)),DK,aynala=True,ad='cizme',kal=0)
# ---------- asa
def asa(y='R'):
    h,e,a,c=k.tutus(y); t_=D(6); O=h+e*.085-a*.033; ax=nrm(c*math.cos(t_)+e*math.sin(t_)); on=nrm(np.cross(ax,a)); km={f'{y} Hand':1}; gr='silah'   # ax: yukarı ucu
    s=np.linspace(-1.02,.60,90); q=(s+1.02)/1.62; tw=np.stack([np.sin(s*17)*.0035+.004*np.sin(s*7),np.cos(s*13)*.0035],-1)*np.clip(abs(s)/.12,0,1)[:,None]; L=O+ax*s[:,None]+a*tw[:,:1]+on*tw[:,1:]; R=.0125+.0025*np.sin(s*31+1)*.5+.0018*np.sin(s*11)+.004*np.clip((s-.42)/.18,0,1); k.boru(L,R,'yun:5a3a24',12,km,'govde_',gr)
    ph=np.linspace(0,1,70)
    i=np.linspace(50,88,70); it=lambda X:np.stack([np.interp(i,np.arange(90),X[:,t]) for t in range(3)],-1); B_=it(L); Rr=np.interp(i,np.arange(90),R)
    for o0 in(0,math.pi): th=ph*math.pi*2*4+o0; k.boru(B_+(a*np.cos(th)[:,None]+on*np.sin(th)[:,None])*(Rr+.0015)[:,None],.0022,AL,6,km,'sarma',gr)
    for s0,s1,rr in((-1.02,-.95,.0165),(-.105,-.085,.0165),(.085,.105,.0165),(.56,.605,.021)): k.boru([O+ax*s0,O+ax*(s0*.5+s1*.5),O+ax*s1],[rr*.9,rr*1.12,rr*.9],AL,16,km,'bilezik',gr)
    t=np.linspace(-.082,.082,30); k.boru(O+ax*t[:,None],.0150+.0010*abs(np.sin(t*190)),DK,14,km,'kabza',gr)
    top=O+ax*.62; 
    for i in range(4): # pençeler
        an=i*math.pi/2+.4; d=a*math.cos(an)+on*math.sin(an); s=np.linspace(0,1,20); rr=.010+.060*np.sin(np.clip(s*1.08,0,1)*math.pi*.80)**.9; rr=np.where(s>.75,rr+.018*((s-.75)/.25)**2,rr); k.boru(top+ax*(-.015+.215*s)[:,None]+d*rr[:,None],.0085*(1-.85*s)+.0008,AL,8,km,'pence',gr); s2=np.linspace(0,1,10); k.boru(top+ax*(.075+.055*s2)[:,None]+d*(.066+.040*np.sin(s2*1.6))[:,None],.0050*(1-.9*s2)+.0006,AL,6,km,'mahmuz',gr)
    # büyük kristal
    r=np.array([.0005,.020,.031,.026,.0005]); z=np.array([.012,.045,.095,.140,.205]); V=[];F=[]; ring=[[top+ax*z[i]+a*math.cos(q_)*r[i]+on*math.sin(q_)*r[i] for q_ in np.linspace(0,2*math.pi,7,endpoint=False)+(.22*i)] for i in range(5)]
    for i in range(4):
        for q_ in range(7): A_=[ring[i][q_],ring[i][(q_+1)%7],ring[i+1][(q_+1)%7],ring[i+1][q_]]; b0=len(V); V+=[A_[0],A_[1],A_[2],A_[0],A_[2],A_[3]]; F+=[(b0,b0+1,b0+2),(b0+3,b0+4,b0+5)]
    fn=np.cross(V[13*3+1]-V[13*3],V[13*3+2]-V[13*3]); mid=top+ax*.09; F=F if fn.dot(V[13*3]-mid)>0 else [f[::-1] for f in F]; k.ekle(V,F,np.zeros((len(V),2)),np.zeros(len(V)),TAS,km,'buyuk',gr)
asa()
# ---------- taç
def tac():
    kafa_kabuk(); n=121; u=np.linspace(-math.pi,math.pi,n)[:-1]; a=abs(u); 
    def th(u): return D(66)+D(5)*np.cos(u)*-1+D(4)*g(u,0,.18)
    P=np.stack([kp(u,th(u)+D(o),.006+w) for o,w in((-3.0,0),(-1.5,.0015),(0,.002),(1.5,.0015),(3.0,0))],0); k.levha(P,P-hc,AL,.0025,True,{'Head':1},'tac','kask',asin=.4)
    n0=kp(np.array(0.),th(np.array(0.)),.012); up=nrm(kp(np.array(0.),th(np.array(0.))-.1,.012)-n0); nn=nrm(np.cross(up,[1.,0,0])); nn=nn if nn[1]<0 else -nn; krs(n0-up*.006,nn,up,np.array([1.,0,0]),.011,.021,.008,kemik={'Head':1},ad='ttas',grup='kask')
    for sg in(1,-1):
        for i in range(5):
            u0=sg*(.17+i*.20); ln=.050-.006*i; s=np.linspace(0,1,9); L=np.stack([kp(np.array(u0+sg*.10*si),th(np.array(u0))-ln*9.*si*1.0,.011+.004*si) for si in s]); nz=nrm(L-hc); w=.0046*np.sin(np.pi*np.clip(s*.85+.15,0,1))**.7; tn=nrm(np.gradient(L,axis=0)); sd=nrm(np.cross(tn,nz)); X=np.stack([L+sd*(j*w)[:,None]+nz*(.002*(1-j*j)) for j in np.linspace(-1,1,5)],1); k.levha(X,np.broadcast_to(nz[:,None],X.shape),AL,.001,kemik={'Head':1},ad='tyap',grup='kask',asin=.4)
tac()
pelerin(ANA,boy=1.36,aci=88)
k.bedenden(['L Forearm','R Forearm'],lambda c:True,'ten',.0005,lambda V:V[:,[0,2]],ad='onkol')
k.beden_sil(['Pelvis','Spine*','L Clavicle','R Clavicle','L UpperArm','R UpperArm'],lambda c:c[2]<zN-.0)
k.beden_sil(['L Forearm','R Forearm','L Thigh','R Thigh','L Calf','R Calf','L Foot','R Foot','L Toe0','R Toe0'])
k.bitir(isin=int(os.environ.get('ISIN','7'))); k.yaz(cik)
