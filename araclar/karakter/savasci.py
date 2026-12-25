import sys; sys.path.insert(0,'/tmp/km/s')
from ortak import *
av,cik,cins=sys.argv[-3:]
E=cins=='e'
bas={}
oran={'Bip01 L Thigh':(1.04,1.04,1.075),'Bip01 R Thigh':(1.04,1.04,1.075),'Bip01 L Calf':(1.03,1.03,1.07),'Bip01 R Calf':(1.03,1.03,1.07),'Bip01 L Foot':(1.02,)*3,'Bip01 R Foot':(1.02,)*3,'Bip01 L Toe0':(1.02,)*3,'Bip01 R Toe0':(1.02,)*3,
 'Bip01 L Clavicle':(1.13,1,1),'Bip01 R Clavicle':(1.13,1,1),'Bip01 L UpperArm':(1.05,)*3,'Bip01 R UpperArm':(1.05,)*3,'Bip01 L Forearm':(1.05,)*3,'Bip01 R Forearm':(1.05,)*3,'Bip01 L Hand':(1.04,)*3,'Bip01 R Hand':(1.04,)*3,'Bip01 L Finger*':(1.04,)*3,'Bip01 R Finger*':(1.04,)*3,'Bip01 Spine1':(1.04,1.02,1.02),'Bip01 Spine2':(1.07,1.03,1.02)}
b=Beden(av,oran,'/tmp/km/ham/Sports_Male_01.glb' if E else '/tmp/km/ham/Sports_Female_01.glb'); S=sahalar(b); k=Kit(b); G=S['govde']; zN,zA,zW,zP=S['zN'],S['zA'],S['zW'],S['zP']; bel=zW+.045
CE,PR,DE,KU,ZI,DK='celik','pirinc','deri','kumas','zincir','koyuderi'
rng=np.random.RandomState(5)
# ---------- göğüslük
ud=np.concatenate([np.linspace(-98,-30,18),np.linspace(-27,27,25),np.linspace(30,98,18)]); au=abs(ud)
ust=np.interp(au,[0,14,30,42,54,68,82,98],[zN-.078,zN-.07,zN-.036,zN-.024,zN-.045,zA-.052,zA-.105,zA-.125]); ust=gaussian_filter1d(ust,1.3)
alt=np.interp(au,[0,20,60,98],[bel-.03,bel-.012,bel+.004,bel+.006])
def og(U,v,Z):
    zc=(Z-bel)/(zN-bel); a=abs(U)
    o=.017+.012*g(U,0,9)*np.sin(np.clip(zc*1.1,0,1)*math.pi)**.7
    o+=.014*g(zc,.62,.22)*g(a,30,24)            # göğüs kabartısı
    o-=.010*g(zc,.22,.13)*(1-.4*g(U,0,20))       # bel inceliği
    o+=.016*np.clip(1-v/.09,0,1)**1.6           # etek dışa kıvrımı
    o+=.0035*yum01(a-46-18*zc,-3,3)*(v>.02)    # yan panel basamağı
    return o
P,d=yama(G,ud,alt,ust,40,og)
gk=dict(mat=PR,en=.011,yuk=.0045); go=k.levha(P,d,CE,.004,kemik={'Spine2':.62,'Spine1':.38},ad='gogus',kenar=dict(gk,taraf='tb'),percin=dict(mat=PR,r=.0042,ara=.045,ic=.017,taraf='tb'))
# yan panel dikiş kordonu
for sg in(-1,1):
    z=np.linspace(bel+.02,zA-.10,26); zc=(z-bel)/(zN-bel); u=sg*(46+18*zc); p,_=yama(G,u,z,z,2,lambda U,v,Z:og(U,np.full_like(U,.5),Z)); p=p[0]; n=nrm(p-S['yas'](1.2)*[1,1,0]-np.stack([0*z,0*z,z],-1)); k.kordon(p,n,.006,.003,PR,kemik={'Spine2':.62,'Spine1':.38},ad='dikis')
# sırtlık
us=np.linspace(84,276,49); as_=abs(us-180)
usts=gaussian_filter1d(np.interp(as_,[0,20,40,55,70,96],[zN-.035,zN-.028,zN-.02,zN-.04,zA-.06,zA-.125]),1.2)
def os_(U,v,Z):
    zc=(Z-bel)/(zN-bel); a=abs(U-180); return .013+.007*g(zc,.68,.2)*g(a,34,20)-.006*g(a,0,10)*g(zc,.6,.4)-.004*g(zc,.2,.12)+.014*np.clip(1-v/.09,0,1)**1.6
P,d=yama(G,us,bel+0*us,usts,32,os_); k.levha(P,d,CE,.004,kemik={'Spine2':.62,'Spine1':.38},ad='sirt',kenar=dict(gk,taraf='tb'),percin=dict(mat=PR,r=.004,ara=.05,ic=.017,taraf='tb'))
# ---------- kanatlı kristal arma
def ustune(u,z,o): 
    p,_=yama(G,np.atleast_1d(u),np.atleast_1d(z),np.atleast_1d(z),2,lambda U,v,Z:og(U,np.full_like(U,.5),Z)+o); return p[0]
def normal(u,z): 
    a=ustune(u-1.5,z,0)[0];c=ustune(u+1.5,z,0)[0];e=ustune(u,z-.006,0)[0];f=ustune(u,z+.006,0)[0]; n=nrm(np.cross(c-a,f-e)); return n if n[1]<0 else -n
kg={'Spine2':.62,'Spine1':.38}; zc0=zN-.182
def tuy(u0,z0,aci,boy,en,o,mat=PR):
    """göğüs yüzeyine oturan tek tüy"""
    s=np.linspace(0,1,11); t=np.linspace(-1,1,7); rr=.14
    X=[]
    for si in s:
        w=en*(math.sin(math.pi*min(1,si*.86+.14))**.6)*(1 if si<.8 else 1-((si-.8)/.2)**2*.95); kv=.30*si*si
        cx=u0+math.degrees((boy*si*math.cos(aci+kv*np.sign(math.cos(aci))))/rr); cz=z0+boy*si*math.sin(aci+kv*0)+.018*si*si
        r=[]
        for tj in t:
            nx=-math.sin(aci);nz=math.cos(aci); r.append(ustune(cx+math.degrees(tj*w*nx/rr),cz+tj*w*nz,o+.0035*(1-abs(tj)**1.6)-.0022*g(tj,0,.14)*(si<.95))[0])
        X.append(r)
    X=np.array(X); n=normal(u0,z0); k.levha(X,np.broadcast_to(n,X.shape),mat,0,kemik=kg,ad='tuy',asin=.5)
for sg in(-1,1):
    for sira,(n,by,en,o,z0,a0,a1) in enumerate([(7,.125,.0095,.0015,zc0+.012,-14,54),(6,.088,.0085,.0045,zc0+.014,-8,54),(4,.052,.008,.0075,zc0+.016,0,48)]):
        for i in range(n):
            f=i/(n-1); a=D(a0+(a1-a0)*f); a=a if sg>0 else math.pi-a; tuy(sg*4,z0-.012+.02*f,a,by*(.78+.22*math.sin(math.pi*(.25+.7*f))),en,o)
# kuyruk tüyleri
for i,(a,by) in enumerate([(-90,.15),(-78,.125),(-102,.125),(-66,.095),(-114,.095)]): tuy(0,zc0-.02,D(a),by,.008,.002+.0012*(i<3),PR)
# kristal
c=ustune(0,zc0,.012)[0]; n=normal(0,zc0); up=nrm(np.cross(n,[1,0,0]))*1; up=up if up[2]>0 else -up; xx=np.cross(up,n)
def kristal(c,n,up,xx,w,h,dr,mat='kristal',ad='tas',kemik=kg,grup='zirh'):
    r1=[(w*.55,h*.62),(w,h*.2),(w,-h*.25),(w*.5,-h*.72),(-w*.5,-h*.72),(-w,-h*.25),(-w,h*.2),(-w*.55,h*.62)]; V=[];F=[];UV=[]
    dis=[c+xx*x*1.25+up*y*1.22-n*dr*.4 for x,y in r1]; ic=[c+xx*x*.62+up*y*.6+n*dr for x,y in r1]
    def yz(*p): b0=len(V); V.extend(p); UV.extend([(q[0],q[2]) for q in p]); F.append(tuple(range(b0,b0+len(p))))
    m=len(r1)
    for i in range(m): yz(dis[i],dis[(i+1)%m],ic[(i+1)%m],ic[i])
    yz(*ic); f=F[0]; fn=np.cross(np.array(V[f[1]])-V[f[0]],np.array(V[f[2]])-V[f[0]]); mid=(dis[0]+dis[1])/2-c
    if fn.dot(mid+n*.001)<0: F[:]=[q[::-1] for q in F]
    k.ekle(V,F,UV,np.zeros(len(V)),mat,kemik,ad,grup); L=np.array([q+n*dr*.35 for q in dis]); k.kordon(L,np.broadcast_to(n,L.shape),w*.42,w*.3,PR,True,kemik,ad+'_y',grup)
kristal(c,n,up,xx,.017,.032,.012)
# ---------- boyunluk (gorget) ve atkı
C0=S['yas'](zN)+[0,.012 if E else .006,0]
def halka(v,nu,rx,ry,z,on=0,cy=0):
    u=np.linspace(0,2*math.pi,nu,endpoint=False); return np.stack([np.stack([C0[0]+rx[j]*np.sin(u),C0[1]+cy-ry[j]*np.cos(u),z[j]-on*v[j]*np.cos(u)],-1) for j in range(len(v))])
bs=.97 if E else .88
v=np.linspace(0,1,12); 
P=halka(v,64,bs*(.088+.075*v**1.5),bs*(.092+.055*v**1.5),zN+.022-.062*v,.028); k.levha(P,P-(C0+[0,0,-.2]),CE,.004,True,{'Spine2':.8,'Neck':.2},'gorget',kenar=dict(gk,taraf='tb',en=.009))
# atkı: kıvrımlı kumaş halkası
nu=128;nv=46; u=np.linspace(0,2*math.pi,nu,endpoint=False); v=np.linspace(0,1,nv); U,Vv=np.meshgrid(u,v)
al=Vv*D(250)-D(70); kr=.036+.010*np.cos(U*1+.6)+.006*np.sin(2*U+1)
kat=.0065*np.sin(Vv*17+1.5*np.sin(U*1+.5)+.8*np.sin(2*U+2))+.0045*np.sin(Vv*31+2.2*np.sin(U*2+1.2)+U)+.002*np.sin(Vv*47+3*np.sin(U*3))
R0=bs*(.074+.004*np.cos(U)); rr=R0+ (kr+kat)*np.cos(al)*1.0+.012; zz=zN+.014-.016*np.cos(U)+(kr+kat)*1.05*np.sin(al)*-1*-1
P=np.stack([C0[0]+rr*np.sin(U)*1.05,C0[1]-rr*np.cos(U)*1.02,zz],-1); k.levha(P,np.stack([np.cos(al)*np.sin(U),-np.cos(al)*np.cos(U),np.sin(al)],-1),KU,0,True,{'Spine2':.45,'Neck':.55},'atki',grup='zirh')
# ---------- omuzluk (kat kat)
def omuzluk():
    kk=dict(kemik={'L UpperArm':.55,'L Clavicle':.45},aynala=True)
    uc=lambda a,n:np.linspace(-D(a),D(a),n)
    sc=1. if E else .9; Y=np.array([0,-1.,0])
    # kubbe
    s=np.linspace(-.062,.052,18); C,N=kol_yolu(b,s); q=(s-s[0])/(s[-1]-s[0]); h=sc*(.052+.050*np.sin(np.clip(q*.62+.12,0,1)*math.pi*.92)); w=sc*(.070+.036*np.sin(np.clip(q*.62+.1,0,1)*math.pi*.92)); ua=uc(104,41)
    P=yol_yuzey(C,None,N,Y,ua,s,h,w); P+=N[:,None,:]*(.006*g(ua,0,.10))[None,:,None]; k.levha(P,P-C[:,None,:],CE,.004,ad='omuz0',kenar=dict(gk,taraf='tb',en=.012,yuk=.0055),percin=dict(mat=PR,r=.0045,ara=.04,ic=.018,taraf='t'),**kk)
    # yükselen boyun siperi
    s0=np.array([-.040]); C,N=kol_yolu(b,s0); ua=uc(72,33); T=np.linspace(0,1,9); hb=sc*.082; wb=sc*.088
    X=[]
    for t in T: yk=.058*t*(np.cos(ua*1.15)**.8 if 1 else 1); X.append(C[0]+N[0]*((hb*np.cos(ua)-.004+yk)[:,None])+Y*((wb*np.sin(ua)*(1+.10*t))[:,None])+np.array([-1,0,0])*(.006*t+.014*t*t))
    X=np.array(X); k.levha(X,np.broadcast_to([1.,0,.2],X.shape),CE,.004,ad='siper',kenar=dict(gk,taraf='tsr',en=.011,yuk=.006),**kk)
    # kat kat dilimler
    for i in range(5):
        a=.040+i*.0285; s=np.linspace(a,a+.044,7); C,N=kol_yolu(b,s); q=np.linspace(0,1,7); f=1-.045*i; h=sc*f*(.094+.007*q-.004*i); w=sc*f*(.099+.007*q-.003*i); ua=uc(100-2*i,37)
        P=yol_yuzey(C,None,N,Y,ua,s,h-.003*0,w); P+=N[:,None,:]*(.005*g(ua,0,.12))[None,:,None]
        kk2=dict(kk); w2=min(1,.62+.1*i); kk2['kemik']={'L UpperArm':w2,'L Clavicle':1-w2} if w2<1 else {'L UpperArm':1}
        k.levha(P,P-C[:,None,:],CE,.0032,ad=f'omuz{i+1}',kenar=dict(mat=PR if i in(4,) else CE,en=.006,yuk=.0028,taraf='t'),percin=dict(mat=PR,r=.0036,ara=.1,ic=.012,taraf='sr'),**kk2)
omuzluk()
# ---------- kol: zincir kolluk, dirseklik, kolçak
K=S['kol']; tE=K.T[1]
def tup(Sx,t0,t1,nv,off,mat,nu=48,kal=.003,**a):
    t=np.linspace(t0,t1,nv); u=np.linspace(0,2*math.pi,nu,endpoint=False); U,TT=np.meshgrid(u,t); v=(TT-t0)/(t1-t0); P=Sx.p(U,TT,off(U,v)); return k.levha(P,P-Sx.c(TT),mat,kal,True,**a)
fold=lambda U,v:.003*np.sin(v*34+2*np.sin(U+1))+.002*np.sin(v*55+3*np.sin(2*U))
tup(K,.02,tE+.10,44,lambda U,v:.0085+fold(U,v)+.004*np.clip((v-.9)/.1,0,1),ZI,aynala=True,ad='zkol')
tup(K,tE-.03,.90,26,lambda U,v:.004+.6*fold(U,v),KU,aynala=True,ad='ickol',kal=0)
# dirseklik
def eklem(Sx,t0,out_u,boy,h0,ad,kemA,kemB,bump,genis=100,mat=CE):
    s=np.linspace(-1,1,15); ua=np.linspace(-D(genis),D(genis),37); TT=t0+s[:,None]*boy; U=np.broadcast_to(ua,(15,37)); base=Sx.p(U+out_u,np.broadcast_to(TT,U.shape),h0); P=Sx.p(U+out_u,np.broadcast_to(TT,U.shape),h0+bump*(np.cos(s*math.pi/2)[:,None]**.9)*(.45+.55*np.cos(np.clip(ua,-1.5,1.5))[None,:])+.006*g(ua,0,.09)[None,:]*np.cos(s*math.pi/2)[:,None])
    k.levha(P,P-Sx.c(np.broadcast_to(TT,U.shape)),mat,.0035,ad=ad,kemik={kemA:.5,kemB:.5},aynala=True,kenar=dict(gk,en=.008,yuk=.0035,taraf='tb'))
    for j,sg in enumerate((-1,1)):
        s2=np.linspace(0,1,6); TT=t0+sg*(boy*.72+s2*boy*.75); U=np.broadcast_to(ua*.93,(6,37)); P=Sx.p(U+out_u,np.broadcast_to(TT[:,None],U.shape),h0-.0035+bump*.35*(1-s2)[:,None]*np.cos(np.clip(ua,-1.5,1.5))[None,:]); k.levha(P,P-Sx.c(np.broadcast_to(TT[:,None],U.shape)),mat,.003,ad=ad+str(j),kemik={(kemA if sg<0 else kemB):.85,(kemB if sg<0 else kemA):.15},aynala=True,percin=dict(mat=PR,r=.0034,ara=.1,ic=.011,taraf='sr'))
eklem(K,tE,0,.085,.015,'dirsek','L UpperArm','L Forearm',.030)
# kolçak: metal ön kol + deri altlık ve kayışlar
tup(K,tE+.13,.965,18,lambda U,v:.0105+.004*(1-v)**3-.002*np.sin(v*math.pi)+.004*np.clip((v-.85)/.15,0,1),DE,aynala=True,ad='kolcakd',kal=.004,kemik=None)
t=np.linspace(tE+.15,.93,16); ua=np.linspace(-D(108),D(108),35); U,TT=np.meshgrid(ua,t); v=(TT-t[0])/(t[-1]-t[0]); P=K.p(U,TT,.0165+.004*g(U,0,.1)+.008*np.clip(1-v/.12,0,1)**2+.004*np.clip((v-.9)/.1,0,1)); k.levha(P,P-K.c(TT),CE,.0035,ad='kolcak',kemik={'L Forearm':1},aynala=True,kenar=dict(gk,en=.008,yuk=.0036),percin=dict(mat=PR,r=.0034,ara=.03,ic=.011,taraf='tb'))
# ---------- eldiven
H=b.B['L Hand']; f2=b.B['L Finger2']; f1=b.B['L Finger1']; f4=b.B['L Finger4']; el=nrm(f2-H); sirt=nrm(np.cross(el,f4-f1)); 
if sirt.dot(S['dis'])<0: sirt=-sirt
HS=Saha(b.bolge(['L Hand','L Finger*','L Forearm']),[H-el*.05,H,f2,f2+el*.02],sirt,.08,yum=(3,2))
t=np.linspace(0,.42,12); u=np.linspace(0,2*math.pi,44,endpoint=False); U,TT=np.meshgrid(u,t); v=TT/.42; P=HS.p(U,TT,.012+.022*(1-v)**1.6); k.levha(P,P-HS.c(TT),CE,.003,True,ad='manset',kemik={'L Hand':.55,'L Forearm':.45},aynala=True,kenar=dict(gk,en=.007,yuk=.0035,taraf='b'))
for i in range(4):
    t=np.linspace(.40+i*.135,.40+i*.135+.175,6); ua=np.linspace(-D(82),D(82),23); U,TT=np.meshgrid(ua,t); v=(TT-t[0])/(t[-1]-t[0]); P=HS.p(U,TT,.0085-.0012*i+.0035*(v)); k.levha(P,P-HS.c(TT),CE,.0025,ad=f'el{i}',kemik={'L Hand':1},aynala=True,kenar=dict(mat=PR if i==3 else CE,en=.004,yuk=.002,taraf='t'))
for f in(1,2,3,4):
    for j,(a,c) in enumerate(((f'L Finger{f}',f'L Finger{f}1'),(f'L Finger{f}1',f'L Finger{f}2'))):
        A=b.B[a];C_=b.B[c]; x=nrm(C_-A); ln=np.linalg.norm(C_-A); up=nrm(sirt-x*sirt.dot(x)); y=np.cross(x,up); s=np.linspace(.08,1.05,6); ua=np.linspace(-1.35,1.35,11); r=(.0125 if E else .011)-.0012*j-(.001 if f==4 else 0)
        P=np.stack([A+x*ln*si+(up[None]*np.cos(ua)[:,None]+y[None]*np.sin(ua)[:,None])*(r+.0015*si) for si in s]); k.levha(P,P-(A+x*ln*.5),CE,.0018,ad='prm',kemik={a:1},aynala=True)
# ---------- kemer, etek dilimleri
def cember(z0,z1,nv,off,mat,kal=.004,nu=88,**a):
    u=np.linspace(0,360,nu,endpoint=False); P,d=yama(G,u,z0+0*u,z1+0*u,nv,off); return k.levha(P,d,mat,kal,True,**a)
kb={'Pelvis':.55,'Spine':.45}
cember(zP-.03,bel+.02,16,lambda U,v,Z:.008+.012*(1-v)**1.5,ZI,ad='zbel',kemik=kb,kal=0)
for i in range(4):
    zt=bel-.018-i*.030; f=.017+.0075*i+.0009*i*i; cember(zt-.042,zt,6,lambda U,v,Z,f=f:f+.009*(1-v),CE,.0032,ad=f'etek{i}',kemik={'Pelvis':min(1,.6+.15*i),'Spine':max(0,.4-.15*i)},kenar=dict(mat=PR if i==3 else CE,en=.0065,yuk=.003,taraf='b'),percin=dict(mat=PR,r=.0036,ara=.075,ic=.013,taraf='b'))
cember(bel-.030,bel+.012,7,lambda U,v,Z:.0285+.002*np.sin(v*math.pi)-.006*v,DE,.005,ad='kemer',kemik=kb,kenar=dict(mat=DK,en=.003,yuk=.0012,taraf='tb',ic=1.5))
# toka
bz=bel-.009; c=G.p(0,tz(G,bz),.036); 
q=np.linspace(0,2*math.pi,40,endpoint=False); X=np.sign(np.cos(q))*abs(np.cos(q))**.45*.031; Z=np.sign(np.sin(q))*abs(np.sin(q))**.45*.027; L=c+np.stack([X,-.004+.18*0*X+X*X*6,Z],-1); k.kordon(L,np.broadcast_to([0,-1.,0],L.shape),.011,.008,PR,True,kb,'toka'); k.boru(np.array([c+[-.03,-.008,0],c+[.004,-.011,0]]),.003,PR,8,kb,'dil')
# sarkan kayış ucu
v=np.linspace(0,1,16); L=np.stack([c[0]-.045-.010*v+0*v,c[1]-.006-.018*np.sin(v*1.5)+.004*np.sin(v*7),c[2]-.0-.21*v],-1); X=np.stack([L+[j*.0155*(1-.75*np.clip((vv-.9)/.1,0,1)),0,0] for j in np.linspace(-1,1,5) for vv in[0]],1); X[:,:,0]=L[:,None,0]+np.linspace(-1,1,5)[None]*(.0155*(1-.8*np.clip((v-.9)/.1,0,1)))[:,None]; k.levha(X,np.broadcast_to([0,-1.,0],X.shape),DE,.0035,kemik={'Pelvis':.75,'R Thigh':.25},ad='uc'); k.kubbe(X[2::3,2],np.tile([0,-1.,0],(5,1))[:len(X[2::3])],.003,PR,{'Pelvis':.75,'R Thigh':.25},'ucp')
# kese
def kese(u,z,w,h,dp,ad):
    c=G.p(D(u),tz(G,z),.046); o=nrm((c-S['yas'](z))*[1,1,0]); x=np.cross([0,0,1.],o); nu=29;nv=17; a=np.linspace(-math.pi/2,math.pi/2,nv)[:,None]; q=np.linspace(0,2*math.pi,nu-1,endpoint=False)[None]; se=lambda t,e:np.sign(t)*abs(t)**e
    X=se(np.cos(a),.35)*se(np.cos(q),.5)*w; Y=se(np.cos(a),.35)*se(np.sin(q),.6)*dp; Z=se(np.sin(a),.55)*h*np.ones_like(q); Y=Y*(1-.25*Z/h); P=c+X[...,None]*x+Y[...,None]*o+Z[...,None]*np.array([0,0,1.]); kk={'Pelvis':.8,('L Thigh' if u>0 else 'R Thigh'):.2}
    k.levha(P,P-c,DE,0,True,kk,ad)
    s=np.linspace(0,1,10); t=np.linspace(-1,1,13); yy=np.interp(s,[0,.25,.4,1],[-dp*.7,dp*.2,dp*1.02,dp*1.12]); zz=np.interp(s,[0,.25,.4,1],[h*.98,h*1.06,h*.8,-h*.15]); F=np.stack([c+x*(tt*w*1.03)+o*yy[:,None]+np.array([0,0,1.])*(zz-(.018*(1-abs(tt)**2.2)*s**3*0-0)+(-.016*s**2*(1-tt*tt)))[:,None] for tt in t],1); k.levha(F,np.broadcast_to(o,F.shape),DK,.003,kemik=kk,ad=ad+'k'); k.kubbe([F[8,6]],[o],.007,PR,kk,ad+'d')
kese(62,bel-.075,.047,.046,.022,'kese'); 
# ---------- önlük (kumaş): öne ve arkaya
def onluk(u0,gen,zust,zalt,off,mat,ad,seed,renk=PR,n=41,m=34,uc=.05):
    x=np.linspace(-1,1,n); v=np.linspace(0,1,m); X,Vv=np.meshgrid(x,v); r=np.random.RandomState(seed); ph=r.rand(4)*6
    on=1 if u0==0 else -1; Z=zust-(zust-zalt)*Vv-uc*(1-abs(X))*Vv**2; W=gen*(1+.28*Vv)
    Yb=G.p(D(u0)+X*.55*on,tz(G,np.maximum(Z,zP-.09)),off)[...,1]; Yb=np.where(Z<zP-.09,Yb+on*-.06*0,Yb); Yb=gaussian_filter1d(Yb,1.5,axis=0); a=.004+.017*Vv
    f=a*(np.sin(X*7.5+ph[0]+.8*Vv)+.55*np.sin(X*13+ph[1]-1.2*Vv))+.012*Vv*np.sin(X*2.6+ph[2]); P=np.stack([X*W*on*1.,Yb-on*(f+.012*Vv),Z],-1); dis=np.broadcast_to([0,-on*1.,0],P.shape)
    return P,dis
P,d=onluk(0,.088,bel-.03,.50,.071 if E else .066,KU,'on',2); e=k.levha(P,d,KU,.002,ad='onluk',grup='zirh',kenar=dict(mat=PR,en=.007,yuk=.002,taraf='bsr',ic=1.2)); onP=P
P,d=onluk(180,.12,bel-.03,.72,.068,KU,'ar',7); e2=k.levha(P,d,KU,.002,ad='arkalik',kenar=dict(mat=PR,en=.007,yuk=.002,taraf='bsr',ic=1.2))
c_=onP[17,20]; q=np.linspace(0,1,24,endpoint=False)
def isle(noktalar,kap=True,en=.0045):
    q=np.array(noktalar,float); j=np.clip((onP[0,20,2]-(c_[2]+q[:,1]))/(onP[0,20,2]-onP[-1,20,2])*33,0,33); i=np.clip(20+q[:,0]/.088*20/(1+.28*j/33),0,40); from scipy.ndimage import map_coordinates as mc
    L=np.stack([mc(onP[...,t],[j,i],order=1) for t in range(3)],-1); r=k.kordon(L,np.broadcast_to([0,-1.,0],L.shape),en,.0018,PR,kap,ad='isle'); r['W']=etek_ag(r['V'])
def etek_ag(P):
    z=P[:,2]; t=yum01(zP+.02-z,0,.45); W=np.zeros((len(P),len(b.gad))); s=yum01(P[:,0],-.10,.10); W[:,b.ix['Bip01 Pelvis']]=1-.62*t; W[:,b.ix['Bip01 L Thigh']]=.62*t*s; W[:,b.ix['Bip01 R Thigh']]=.62*t*(1-s); return W
for q in [e,e2]+e['ek']+e2['ek']: q['W']=etek_ag(q['V'])
el_=lambda pts,n=8:[((1-f)*np.array(a)+f*np.array(b_)).tolist() for a,b_ in zip(pts,pts[1:]+pts[:1]) for f in np.linspace(0,1,n,endpoint=False)]
isle(el_([(0,.075),(.030,.02),(.030,-.02),(0,-.085),(-.030,-.02),(-.030,.02)])); isle(el_([(0,.052),(.018,.014),(.018,-.014),(0,-.058),(-.018,-.014),(-.018,.014)]),en=.003)
for sg in(-1,1):
    for a0 in(0,1,2): isle([(sg*(.036+.030*f),-.03+.045*f*f+.022*a0+.012*f) for f in np.linspace(0,1,9)],False,.0045)
# ---------- bacak
BC=S['bacak']; tK=BC.T[1]
def bplaka(t0,t1,a0,a1,nv,off,ad,kem,mat=CE,nu=35,**kw):
    t=np.linspace(t0,t1,nv); ua=np.linspace(D(a0),D(a1),nu); U,TT=np.meshgrid(ua,t); v=(TT-t0)/(t1-t0); P=BC.p(U,TT,off(U,v)); return k.levha(P,P-BC.c(TT),mat,.0035,ad=ad,kemik=kem,aynala=True,**kw)
tup(BC,-.03,tK+.09,40,lambda U,v:.006+.0022*np.sin(v*40+2*np.sin(U*2)),'kapitone',aynala=True,ad='tayt',kal=0)
tup(BC,tK+.05,1.02,26,lambda U,v:.0075+.002*np.sin(v*30+2*np.sin(U*2)),DK,aynala=True,ad='cizme',kal=0)
# uyluk askı plakaları (tasset): kalçadan sarkar
for i in range(3):
    t0=-.045+i*.082; bplaka(t0,t0+.112,-108+7*i,34-9*i,8,lambda U,v,i=i:.036-.004*i+.008*v+.006*g(U,-.7,.12),f'tas{i}',{'L Thigh':.78+.07*i,'Pelvis':.22-.07*i},kenar=dict(mat=PR if i==2 else CE,en=.007,yuk=.003,taraf='t'),percin=dict(mat=PR,r=.0038,ara=.12,ic=.014,taraf='sr'))
bplaka(.20,tK-.075,-120,105,20,lambda U,v:.012+.005*g(U,0,.12)+.006*np.clip((v-.9)/.1,0,1)+.004*np.sin(v*math.pi),'baldir',{'L Thigh':1},kenar=dict(gk,en=.008,yuk=.0035,taraf='tsr'))
eklem(BC,tK,0,.048,.016,'diz','L Thigh','L Calf',.030,genis=104)
# diz yan kanadı
bplaka(tK+.085,.955,-180,180,28,lambda U,v:.0125+.007*g(U,0,.13)*(1-.3*v)+.008*np.clip(1-v/.08,0,1)**2+.006*np.clip((v-.92)/.08,0,1)-.003*np.sin(v*math.pi),'kaval',{'L Calf':1},nu=49,kenar=dict(gk,en=.009,yuk=.004,taraf='tb'))
for tt in(tK+.17,.84):
    t=np.linspace(tt,tt+.028,3); u=np.linspace(0,2*math.pi,49,endpoint=False); U,TT=np.meshgrid(u,t); P=BC.p(U,TT,.0175+.007*g(np.arctan2(np.sin(U),np.cos(U)),0,.13)); k.levha(P,P-BC.c(TT),DE,.003,True,ad='bkayis',kemik={'L Calf':1},aynala=True)
src_=open('/tmp/km/s/yardim.py').read(); exec(src_[src_.index('def botlar('):src_.index('def kafa_kabuk')]); carik(*botlar(DK))
# ---------- pelerin
def pelerin(renk=KU,gen=1.75,boy=1.40,aci=112):
    n=73;m=64; x=np.linspace(-1,1,n); a=x*D(aci); y0=S['yas'](zN)[1]; sc=1. if E else .9
    # üst kenar: boyun kökünü saran yay; pile payı kadar geniş kumaş
    rx=.150*sc; ry=.128*sc; ust_=np.stack([rx*np.sin(a),y0+.028+ry*np.cos(a),zN-.020-.030*(1-np.cos(a))*.5-.045*np.clip((abs(a)-1.4)/.6,0,1)],-1); ust_+=nrm(np.stack([np.sin(a),np.cos(a),0*a],-1))*(.010*np.cos(a*13))[:,None]
    P=np.empty((m,n,3)); dd=nrm(np.stack([np.sin(a)*.8,np.cos(a)*1.0+.35,0*a],-1)); h=boy*sc/(m-1); acil=np.linspace(0,1,m)
    for j in range(m): r=j*h; k1=min(1,r/.28); yat=r-(r-.18)*yum01(r,.10,.35) if r>.1 else r; P[j]=ust_+dd*(.62*yat+.20*max(0,r-.2))[...,None] if False else ust_+dd*(min(r,.16)*.75+.24*max(0,r-.16))-np.array([0,0,1.])*(min(r,.16)*.62+.965*max(0,r-.16))+nrm(np.stack([np.sin(a),np.cos(a),0*a],-1))*(.010*np.cos(a*13)*(1+1.6*acil[j]))[:,None]
    sab=np.zeros((m,n),bool); sab[0]=True
    Q=k.kumas_sim(P,sab,k.carpisma(['sirt','omuz0','arkalik','siper','gorget','etek','kaval','tas','baldir','gogus','kemer','dirsek','omuz3']),kare=48,sert=3,kal=.008)
    print('pelerin alt z',Q[-1,:,2].min(),Q[-1,:,2].max()); Q=gaussian_filter(Q,(1,.8,0),mode='nearest'); Q[...,2]=np.maximum(Q[...,2],.03); dis=np.broadcast_to(np.stack([np.sin(a),np.cos(a),0*a],-1),Q.shape)
    e=k.levha(Q,dis,renk,.0022,ad='pelerin',grup='pelerin',kenar=dict(mat=PR,en=.011,yuk=.0025,taraf='tsr',ic=1.2))
    for q in [e]+e['ek']:
        t=yum01(zN-q['V'][:,2],.15,1.1); W=np.zeros((len(t),len(b.gad))); W[:,b.ix['Bip01 Spine2']]=1-.7*t; W[:,b.ix['Bip01 Pelvis']]=.7*t; q['W']=W
    # tokalar ve zincir
    for i in(0,-1):
        c=Q[0,i]+[0,-.012,.004]; k.kubbe([c],[[0,-1.,.25]],.021,PR,{'Spine2':1},'ptoka','pelerin',.45,16); kristal(c+[0,-.009,.002],nrm(np.array([0,-1.,.25])),np.array([0,.24,.97]),np.array([1.,0,0]),.008,.011,.006,ad='ptas',kemik={'Spine2':1},grup='pelerin')
pelerin()
exec(open('/tmp/km/s/miğfer.py').read()) if __import__('os').path.exists('/tmp/km/s/miğfer.py') else None
exec(open('/tmp/km/s/kilic.py').read())
# beden: zırh altında kalanlar
k.bedenden(['Spine2','L Clavicle','R Clavicle','Neck','L UpperArm','R UpperArm'],lambda c:zN-.20<c[2]<zN+.02 and abs(c[0])<.24,ZI,.005,lambda V:np.stack([V[:,0],V[:,2]-V[:,1]*np.sign(V[:,1]-.02)],-1),yum=1,ad='yaka')
_u=np.linspace(-180,180,96,endpoint=False); P,d=yama(G,_u,bel-.05+0*_u,zN-.055+.02*np.cos(D(1)*_u*2),26,lambda U,v,Z:.0055+.0016*np.sin(Z*140+1.3*np.sin(U*.05))); k.levha(P,d,'kapitone',0,True,ad='ic',kemik=None)
k.bedenden(['L Forearm','R Forearm'],lambda c:True,'ten',.0005,lambda V:V[:,[0,2]],ad='onkol')
k.beden_sil(['Pelvis','Spine*','L Clavicle','R Clavicle','L UpperArm','R UpperArm'],lambda c:c[2]<zN-.03)
k.beden_sil(['L Forearm','R Forearm','L Thigh','R Thigh','L Calf','R Calf','L Foot','R Foot','L Toe0','R Toe0']); k.eldiven(DK) 
import time; T0=time.time(); k.bitir(isin=int(__import__('os').environ.get('ISIN','7'))); print('ao',time.time()-T0); k.yaz(cik)
