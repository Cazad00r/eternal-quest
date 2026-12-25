# leech: sülük (halkalı gövde, dişli vantuz ağız)
import sys; k=sys.argv[1]; from yontu import *
r=np.random.default_rng(5); n=150; t=np.linspace(0,1,n); K=CubicSpline(np.linspace(0,1,8),np.array([(0,.05,-.98),(.05,.09,-.72),(-.05,.13,-.42),(.04,.16,-.10),(0,.18,.22),(-.02,.30,.50),(0,.50,.66),(0,.56,.88)]))(t)
rr=PchipInterpolator([0,.05,.2,.45,.7,.85,.95,1.],[.03,.075,.125,.185,.160,.118,.128,.150])(t)*(1+.050*np.sin(t*2*np.pi*34)*ss(t,.02,.1)*(1-ss(t,.94,.99)))
V,F=boru(K,rr,34,False,.80); sg=34; V=V.reshape(n,sg,3); T=bir(np.gradient(K,axis=0))
# ağız: dudak içe döner, boğaz
ek=[]; u=T[-1]; m=K[-1]; hal=V[-1]-m
for a,b in((1.10,.012),(1.08,.034),(.95,.042),(.80,.020),(.62,-.05),(.45,-.13),(.20,-.20)): ek.append(m+hal*a+u*b)
V=np.concatenate([V.reshape(-1,3),*ek]); N_=n+len(ek); F=[]
for i in range(N_-1):
    for j in range(sg): a,b=i*sg+j,i*sg+(j+1)%sg; F+=[[a,b,b+sg],[a,b+sg,a+sg]]
F=np.array(F); boy=np.repeat(np.r_[t,1.01+.01*np.arange(len(ek))],sg)
if normal(V,F)[70*sg:71*sg].reshape(-1,3).__mul__(V[70*sg:71*sg]-K[70]).sum()<0: F=F[:,::-1]
nb=9; bz=np.linspace(0,1,nb); p0=CubicSpline(t,K)(np.linspace(.02,.96,nb))[::1]; tb=np.linspace(.02,.96,nb) # 0 kuyruk ... 8 baş; kök ortada olsun
sira=[3,2,1,0,4,5,6,7,8]; par=[-1,0,1,2,0,4,5,6,7]; W0=np.zeros((len(V),nb)); f=np.interp(np.clip(boy,0,1),tb,np.arange(nb)); i=np.floor(f).astype(int).clip(0,nb-2); W0[np.arange(len(V)),i]=1-(f-i); W0[np.arange(len(V)),i+1]=f-i; W=W0[:,sira]; p0=p0[sira]; adl=[f'h{x}' for x in sira]; ix=lambda a:adl.index(f'h{a}')
ag=kur(V,F,W,66,30,.35); B=1024; pP,pN,pE,M=texel(ag,B,boy[ag['k']][:,None]); b=pE[...,0]; x,y=pP[...,0],pP[...,1]; n1,n2,n3=fbm(pP,5,4),fbm(pP,17,4,3),fbm(pP,60,3,8); T_=[renk(c) for c in('2a1420','5b2433','0d070b','a5584a','7d1420')]
kk=CubicSpline(t,K)(np.clip(b,0,1)); ustt=ss(pN[...,1],-.2,.5); C=kar(T_[0],T_[1],ss(n1*.5+n2*.5,.38,.62)); C=kar(C,T_[3],.75*(1-ustt)*ss(1-b,.0,.2)); yan_=np.abs(x-kk[...,0]); C=kar(C,T_[3],.75*(1-ss(np.abs(yan_-.075),.008,.03))*ustt*ss(np.abs(((b*17)%1)-.5),.12,.2)); C=kar(C,T_[2],.6*(1-ss(yan_,.01,.045))*ustt); hl=.5+.5*np.sin(b*2*np.pi*34); C*=(.62+.55*hl*(b<.95)+.5*(b>=.95))[...,None]*(.75+.5*n3)[...,None]
C=kar(C,T_[4]*(1.35-1.1*ss(b,1.025,1.065))[...,None]*(.7+.6*n2)[...,None],ss(b,.985,1.012)); im=resimYap(C,M); im,pal=palet(im,ag,[renk('d9c9a4'),renk('ff5a2a')]); ag['x'][:,1]=205; ag['x'][:,0]*=.4+.6*(1-ss(boy[ag['k']],1.02,1.06)*.7)
for a_,q,s_ in((22,.90,.034),(16,.66,.028),(10,.46,.022)): # halka halka dişler
    for j in range(a_):
        th=2*np.pi*(j+.5*(a_%4>1))/a_; e1=bir(np.cross(u,[1,0,0])); e2=np.cross(u,e1); d_=np.cos(th)*e1+np.sin(th)*e2; c=m+d_*.150*q+u*(.030 if q>.8 else -.03 if q>.6 else -.10); VV,FF=boru(egri(c+d_*.010,c-d_*s_*1.3+u*s_*.9,u*s_*.3,5),np.linspace(1,.05,5)*s_*.28,6); ag=ekle(ag,VV,FF,pal[0],ix(8),(235,190,0,0))
for j in range(3):
    for s in(-1,1): q=K[int(n*.955)]+[s*(.045+.030*j),.118-.022*j,.0]; VV,FF=kure(q,.013,8,6); ag=ekle(ag,VV,FF,pal[1],ix(8),(255,235,70,0))
d=dict(J=adl,par=par,p0=p0); n_=nb; O_=list(range(9))
def dalga(sn,fps,fn,yer=None,v=0.):
    """fn(T, i) -> i. halkanın kendi dönüşü (kuyruktan başa), derece"""
    nn=int(sn*fps)+1; T=np.linspace(0,1,nn); Q=np.zeros((nn,nb,4)); G=[None]*9
    for i in range(9): Q[:,ix(i)]=R.from_euler('YXZ',np.radians(np.stack(np.broadcast_arrays(*fn(T,i)),1))).as_quat()
    P=np.stack(np.broadcast_arrays(*yer(T)),1).astype(float) if yer else np.zeros((nn,3)); return sn,v,Q,P,konum(Q,P,p0,par)
S=np.sin; tp=2*np.pi; kalk=lambda i:max(0,i-4)/4
H={}
H['dur']=dalga(2.8,10,lambda T,i:(7*S(tp*T-i*.7)*(1+kalk(i)*2),4*S(tp*T*2-i*.5)*kalk(i),0*T))
H['yur']=dalga(.9,18,lambda T,i:(24*S(tp*T-i*.95),6*S(tp*T*2-i*.9),0*T),lambda T:(.05*S(tp*T-2.5),0*T,0*T),1.1)
yp=lambda T,a:np.interp(T,*zip(*a))
sar=lambda T,a:PchipInterpolator(*zip(*a))(T)
H['isir']=dalga(1.,24,lambda T,i:(4*S(tp*T-i*.6),kalk(i)*sar(T,[(0,0),(.34,-52),(.46,-60),(.58,34),(.72,20),(1,0)])+(i in(3,4))*sar(T,[(0,0),(.4,8),(.58,-6),(1,0)]),0*T),lambda T:(0*T,sar(T,[(0,0),(.4,.02),(.58,.0),(1,0)]),sar(T,[(0,0),(.34,-.18),(.46,-.22),(.58,.34),(.72,.26),(1,0)])))
H['puf']=dalga(1.1,20,lambda T,i:(3*S(tp*T-i*.6),kalk(i)*sar(T,[(0,0),(.4,-40),(.52,-46),(.63,16),(.8,8),(1,0)]),0*T),lambda T:(0*T,0*T,sar(T,[(0,0),(.4,-.10),(.63,.10),(1,0)])))
H['kukre']=dalga(1.4,16,lambda T,i:(16*S(tp*T*2-i*.5)*kalk(i),kalk(i)*sar(T,[(0,0),(.3,-34),(.7,-30),(1,0)]),0*T))
H['olum']=dalga(1.3,20,lambda T,i:(sar(T,[(0,0),(.25,(i-4)*10),(.6,(4-i)*9),(1,(i-4)*13)]),kalk(i)*sar(T,[(0,0),(.18,-50),(.5,20),(.7,34),(1,37)]),sar(T,[(0,0),(.3,40),(.7,92),(1,100)])),lambda T:(0*T,sar(T,[(0,0),(.3,.10),(.7,.06),(1,.02)]),0*T))
kt=.92; ag['p']=ag['p']*kt; p0=p0*kt; kl={a:(v[0],v[1]*kt,v[2],v[3]*kt) for a,v in H.items()}
yaz(k,ag,adl,par,p0,kl,im,kay=[],bas=ix(8),uz=dict(boyun=[ix(6),ix(7),ix(8)],govde=[ix(4),ix(5)]),kb=.010,bakis=.8,vur=dict(stab=[['isir',.45,.58,1]],lunge=[['isir',.45,.58,1]],slam=[['isir',.45,.58,1]],shoot=[['puf',.52,.63,1]],puff=[['puf',.52,.63,1]],cast=[['puf',.52,.63,1]],x=[['isir',.45,.58,1]]),lod=(8500,2600,1000))
