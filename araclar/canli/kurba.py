# Kurbağa soyu: toad (balçık kurbağası), king (Bataklık Kralı), fenerci (fener kurbağası)
import sys; k=sys.argv[1]; from yontu import *; from yontu import _ob,_al; from anima import oku
o,_,_=oku('animals-amphibians','marsh-frog'); S=18.; L={}
for a,v in o.items(): p=(np.c_[v['p'],np.ones(len(v['p']))]@v['M'].T)[:,:3]; L[a[11:]]=(np.c_[-p[:,2],p[:,1]+.023,p[:,0]]*S,v['f'],v['c'])
J0={a[11:]:np.array([-v['M'][2,3],v['M'][1,3]+.023,v['M'][0,3]])*S for a,v in o.items()}
kral=k=='king'; fen=k=='fenerci'; r=np.random.default_rng(4)
adl=['govde','bas','cene','bogaz']+[a+'-'+s for s in('left','right') for a in('fore','radius','palm','hind','shank','hindfoot')]
par=[-1,0,1,0]+[0,4,5,0,7,8]+[0,10,11,0,13,14]; if_=lambda c,a,b:a if c else b
p0=np.array([[0,.34,-.25],[0,.50,.21],[0,.46,.24],[0,.3,.42]]+[J0[a] for a in adl[4:]]); nb=len(adl); ix=adl.index
# gövdeyi tek deride birleştir
A=[L[a][:2] for a in L if not a.startswith(('palm','hindfoot'))]
if kral or fen: # karın ve gerdan ağırlaşır
    A=[(V*[1.10 if a in('body','throat') else 1.04,1,1]+[0,0,0],F) for a,(V,F,_) in L.items() if not a.startswith(('palm','hindfoot'))]+([kure((0,.60,-.22),(.44,.36,.52),24,14)] if kral else [])+[kure((0,.27,.42),(.36,.17,.40),24,14),kure((0,.30,-.1),(.50,.25,.55),24,14)]
A=[kapat(*a) for a in A]; P,F=erit(A,.0135,3,.45)
# ağız yarığı: ince mercek biçimli oyuk
def yarik():
    n=26; T=np.linspace(-1,1,n); V=[];Fk=[]
    Z=np.linspace(.20,1.25,14); X=np.linspace(-.75,.75,17)
    for s in(1,-1):
        for z in Z:
            for x in X: V.append((x,.462+.055*ss(z,.72,1.0)+s*(.004+.010*ss(z,.20,.40)),z))
    a,b=len(Z),len(X); g=lambda s,i,j:s*a*b+i*b+j
    for i in range(a-1):
        for j in range(b-1): Fk+=[[g(0,i,j),g(0,i+1,j),g(0,i+1,j+1)],[g(0,i,j),g(0,i+1,j+1),g(0,i,j+1)],[g(1,i,j),g(1,i+1,j+1),g(1,i+1,j)],[g(1,i,j),g(1,i,j+1),g(1,i+1,j+1)]]
    for i in range(a-1):
        for j,q in((0,1),(b-1,-1)): u=[g(0,i,j),g(1,i,j),g(1,i+1,j),g(0,i+1,j)][::q]; Fk+=[[u[0],u[1],u[2]],[u[0],u[2],u[3]]]
    for j in range(b-1):
        for i,q in((0,-1),(a-1,1)): u=[g(0,i,j),g(1,i,j),g(1,i,j+1),g(0,i,j+1)][::q]; Fk+=[[u[0],u[1],u[2]],[u[0],u[2],u[3]]]
    return np.array(V,float),np.array(Fk)
yV,yF=yarik(); a_,b_=_ob(P,F),_ob(yV,yF); m=a_.modifiers.new('b','BOOLEAN'); m.object=b_; m.operation='DIFFERENCE'; m.solver='EXACT'; P,F=_al(a_); bpy.data.objects.remove(a_); bpy.data.objects.remove(b_)
al=(P[:,1]<.462+.055*ss(P[:,2],.72,1.0)+.0002)&(P[:,2]>.19)&(P[:,1]>.0) # alt çene
# siğiller ve yumrular
N=normal(P,F); us=(N[:,1]>-.1)&(P[:,1]>.30)
sg=[];uz_=np.nonzero(us&(P[:,2]<.80))[0]
for _ in range(1500):
    i=uz_[r.integers(len(uz_))]; rr=r.uniform(.016,.034)*if_(kral,1.5,1.)*(1.5 if r.random()<.12 else 1)
    if all(np.linalg.norm(P[i]-q)>(rr+R_)*1.05 for q,R_ in sg) and np.linalg.norm(P[i]-[np.sign(P[i,0])*.45,.79,.605])>.17: sg.append((P[i].copy(),rr))
    if len(sg)>if_(kral,150,170): break
D=np.zeros(len(P)); t=cKDTree(P)
for q,R_ in sg: j=np.array(t.query_ball_point(q,R_*1.3)); d=np.linalg.norm(P[j]-q,axis=1)/R_; D[j]=np.maximum(D[j],(1-ss(d,.2,1.2))*R_*.55)
ic=(np.abs(P[:,1]-(.462+.055*ss(P[:,2],.72,1.0)))<.0165)&(P[:,2]>.2) # ağız içi yüzleri
D[ic]=0; P=P+N*D[:,None]+N*((fbm(P,9,3)-.5)*.018*(~ic))[:,None]
# ağırlık
seg=[(0,(0,.42,-.75),(0,.45,.05),.5),(1,(0,.55,.38),(0,.6,.8),.42),(3,(0,.24,.35),(0,.26,.62),.17)]
for s in('left','right'):
    q=lambda a:p0[ix(a+'-'+s)]; seg+=[(ix('fore-'+s),q('fore'),q('radius'),.13),(ix('radius-'+s),q('radius'),q('palm'),.12),(ix('hind-'+s),q('hind')+[0,0,.05],q('shank'),.20),(ix('shank-'+s),q('shank'),q('hindfoot'),.14)]
KP={'body':0,'head':1,'throat':3,**{a:ix(a) for a in adl if a[:4] in('fore','radi','hind','shan') and not a.startswith('hindfoot')}}; Dk=np.full((len(P),nb),9.)
for a,b in KP.items(): Dk[:,b]=cKDTree(L[a][0]).query(P)[0]
W=np.exp(-((Dk-Dk.min(1,keepdims=True))/.045)**1.5); W*=W>.04; W/=W.sum(1,keepdims=True); W=yumusakW(W,F,len(P),6)
kj=al&(P[:,2]>.19); g=ss(P[:,2],.19,.33)*ss(P[:,1],.16,.34)*kj; g=np.where(ic&al,ss(P[:,2],.19,.26),g); W=W*(1-g[:,None]); W[:,2]+=g
# uzuv, ağız yarığının üstünde ve altında karışmasın
P0_,F0_=P,F; P,F=seyrelt(P0_,F0_,if_(kral,15000,11500)); d,i=cKDTree(P0_).query(P); W=W[i]; ici=ic[i]
# eller, ayaklar
Vl,Fl,Wl,n=[P],[F],[W],len(P)
for a in adl:
    if a.startswith(('palm','hindfoot')): v,f,_=L[a]; w=np.zeros((len(v),nb)); w[:,ix(a)]=1; Vl.append(v);Fl.append(f+n);Wl.append(w);n+=len(v)
P,F,W=map(np.concatenate,(Vl,Fl,Wl)); ek=np.zeros((len(P),2)); ek[:len(ici),0]=ici; ek[len(ici):,1]=1
B=if_(kral,2048,1024); ag=kur(P,F,W,60,30,.4); ek=ek[ag['k']]
pP,pN,pE,M=texel(ag,B,ek)
# kaynak renk: göz, bel çizgisi, benekler
Sv=np.concatenate([L[a][0] for a in L]);Sc=np.concatenate([L[a][2] for a in L]); d,i=cKDTree(Sv).query(pP[M],k=3); w=1/(d+1e-4); src=np.zeros((B,B,3)); src[M]=(Sc[i]*w[...,None]).sum(1)/w.sum(1)[:,None]; src=np.sqrt(src)
x,y,z=pP[...,0],pP[...,1],pP[...,2]; gz=np.minimum(np.linalg.norm(pP-[.47,.79,.605],axis=2),np.linalg.norm(pP-[-.47,.79,.605],axis=2)); lum=src.mean(2)
T=dict(toad=('5d5230','83743f','2b2415','b9ad82','6d4a2a'),king=('3b4a26','5f6f35','17200f','9d9a62','4a3a1c'),fenerci=('2a3f4b','44626a','0f1a22','9aa89a','274a4a'))[k]; T=[renk(c) for c in T]
n1,n2,n3=fbm(pP,3,4),fbm(pP,11,4,3),fbm(pP,45,3,7); C=kar(T[0],T[1],ss(n1*.6+n2*.4,.38,.62)); C=kar(C,T[2],.85*ss(fbm(pP,4.2,3,11)+.10*ss(y,.4,.8),.56,.66)); C=kar(C,T[4],.5*ss(n2,.55,.7))
krn=ss(-(pN[...,1]*.55-(.42-y)*2.2),.05,.55)*(1-pE[...,1]); C=kar(C,T[3]*(.82+.3*n2)[...,None],krn*.9)
t=cKDTree([q for q,_ in sg]); d,i=t.query(pP[M]); rr=np.array([q for _,q in sg])[i]; e=np.full((B,B),9.); e[M]=d/rr; C=kar(C,T[1]*1.35,.7*(1-ss(e,.35,1.0))); C*=(1-.42*(ss(e,.85,1.15)*(1-ss(e,1.15,1.7))))[...,None]
d1,d2,_=hucre(pP,.030,3); C*=(.72+.33*ss(d2,.03,.30))[...,None]*(.80+.42*n3)[...,None]
gm=(gz<.145)&(np.abs(x)>.40-.0*z)&(pE[...,1]<.5); parlak=np.zeros((B,B))
C=kar(C,src*if_(fen,np.array([.75,1.1,1.2]),if_(kral,np.array([1.25,.72,.4]),1.)),(1-ss(gz,.098,.112))*(pE[...,0]<.5))
ag_=(pE[...,0]>.4); ds=np.zeros((B,B)); dv=~(pE[...,0]>.05)&M; ds[M]=cKDTree(pP[dv][::7]).query(pP[M])[0]; C=np.where(ag_[...,None],(.10+.9*ss(ds,.01,.10))[...,None]*kar(renk('5a1f24'),renk('a34b4a'),ss(n2,.3,.7))*(.55+.75*ss(z,.25,.8))[...,None],C)
im=resimYap(C,M); im,pal=palet(im,ag,[renk('d8cfae'),renk('8f7a4c'),renk('ffb648'),renk('2c2419'),renk('5c7a2c'),renk('b2543a')])
ag['x'][:,1]=if_(fen,150,125); ag['x'][:,1]=np.where((np.minimum(np.linalg.norm(ag['p']-[.47,.79,.605],axis=1),np.linalg.norm(ag['p']-[-.47,.79,.605],axis=1))<.10),235,ag['x'][:,1]); ag0=dict(ag)
def yuzey(q,yon=None): j=np.argmin(((ag0['p']-q)**2).sum(1)); return ag0['p'][j],ag0['n'][j],ag0['w'][j]
agz=lambda z:.462+.055*ss(z,.72,1.)
def dis(n_,boy,ust,yc=.0,uv=0):
    global ag
    for i in range(n_):
        a=(i+.5)/n_*np.pi; c=np.array([np.cos(a)*.50,0,.30+np.sin(a)**.8*.72]); c[1]=agz(c[2]); s_=c+[0,ust*.004,0]; q,nn,_=yuzey(c); h=np.array([q[0],c[1]-ust*.012,q[2]])-np.array([nn[0],0,nn[2]])*.022; b=boy*r.uniform(.65,1.25); dy=np.array([nn[0]*.25+r.normal()*.12,ust,nn[2]*.25+r.normal()*.12])
        V,Fk=boru(egri(h,h+dy*b,-np.array([nn[0],0,nn[2]])*b*.18,5),np.array([1,.9,.65,.35,.05])*b*.17,6); ag=ekle(ag,V,Fk,pal[uv],ix('cene') if ust>0 else ix('bas'),(230,170,0,0))
if kral:
    dis(17,.13,1); dis(14,.09,-1)
    for s in(-1,1):
        for z,b in((.80,.24),(.66,.15)): # azı dişleri
            q,nn,_=yuzey(np.array([s*(.36 if z>.7 else .46),agz(z)-.02,z])); V,Fk=boru(egri(q-nn*.03,q+np.array([s*.30,1.,.25])*b,np.array([s*.09,-.02,.05]),8),np.linspace(1,.06,8)**.8*b*.15,9); ag=ekle(ag,V,Fk,pal[0],ix('cene'),(235,150,0,0))
        for i,(px,pz,b) in enumerate(((.20,.34,.34),(.33,.22,.24),(.14,.12,.22))): # boynuzlar
            q,nn,_=yuzey(np.array([s*px,1.2,pz])); V,Fk=boru(egri(q-nn*.04,q+np.array([s*.35,.75,-.75])*b,np.array([s*.05,.07,.02]),10),np.linspace(1,.05,10)**.75*b*.15*(1+.12*np.sin(np.arange(10)*2.6)),9); ag=ekle(ag,V,Fk,pal[1],ix('bas'),(235,110,0,0))
    for z in np.linspace(-.72,.02,9): # sırt dikenleri
        for s in(-1,1):
            q,nn,w=yuzey(np.array([s*(.10+.04*r.random()),1.2,z])); b=(.10+.12*np.sin(np.pi*(z+.85)/.95))*r.uniform(.8,1.2); V,Fk=boru(egri(q-nn*.03,q+(nn+[0,.1,-.55])*b,nn*b*.15,6),np.linspace(1,.05,6)*b*.2,7); ag=ekle(ag,V,Fk,pal[1],w,(235,110,0,0))
    for i in range(46): # yosun tutamları ve mantarlar
        q,nn,w=yuzey(np.array([r.uniform(-.45,.45),1.2,r.uniform(-.75,.28)]))
        if i<14: h=r.uniform(.05,.10); V,Fk=boru([q-nn*.01,q+(nn+[0,.6,0])*h*.6],[.010,.007],6); ag=ekle(ag,V,Fk,pal[0],w,(230,60,0,0)); V,Fk=kure(q+(nn+[0,.6,0])*h*.62,(h*.42,h*.22,h*.42),10,6); ag=ekle(ag,V,Fk,pal[5],w,(255,130,20,0))
        else:
            for j in range(4): dy=bir(nn+r.normal(size=3)*.7); V,Fk=boru(egri(q,q+dy*r.uniform(.05,.13)+[0,-.03,0],dy*.02+[0,.02,0],4),np.array([1,.8,.5,.1])*.009,4); ag=ekle(ag,V,Fk,pal[4],w,(210,60,0,0),kn=1)
if fen:
    dis(15,.17,1); dis(12,.13,-1); q,nn,_=yuzey(np.array([0,1.3,.40])); e=np.array([[0,0,0],[0,.20,-.03],[0,.38,.08],[0,.44,.26],[0,.40,.44],[0,.30,.54]])+q-[0,.02,0]; tt=CubicSpline(np.linspace(0,1,6),e)(np.linspace(0,1,16)); V,Fk=boru(tt,np.linspace(.034,.011,16)*(1+.15*np.sin(np.arange(16)*2)),7); adl+=['olta','fener']; par+=[1,nb]; p0=np.r_[p0,[q,tt[-1]]]; nb+=2; ag['w']=np.pad(ag['w'],((0,0),(0,2))); ag0['w']=np.pad(ag0['w'],((0,0),(0,2)))
    w=np.zeros((len(V),nb)); f=ss(V[:,2]+0*V[:,1],q[2]+.10,q[2]+.50); w[:,1]=1-ss(V[:,1],q[1],q[1]+.12); w[:,nb-2]=1-w[:,1]; w[:,nb-1]=w[:,nb-2]*f*.6; w[:,nb-2]*=1-f*.6; ag=ekle(ag,V,Fk,pal[3],w,(220,140,0,0)); u=tt[-1]
    V,Fk=kure(u-[0,.085,0],(.058,.075,.058),14,9); ag=ekle(ag,V,Fk,pal[2],nb-1,(255,220,255,0))
    for i in range(6): a=i*np.pi/3; c=u-[0,.085,0]; h=np.linspace(-.9,.9,8); V,Fk=boru(c+np.c_[np.cos(a)*np.cos(h*1.45)*.068,np.sin(h*1.45)*.088,np.sin(a)*np.cos(h*1.45)*.068],.0075,5); ag=ekle(ag,V,Fk,pal[3],nb-1,(235,160,0,0))
    for i in range(7): a=r.uniform(0,6.28); V,Fk=boru(egri(u-[0,.16,0],u-[np.cos(a)*.05,.16+r.uniform(.08,.17),np.sin(a)*.05],[np.cos(a)*.02,0,np.sin(a)*.02],5),np.linspace(.007,.001,5),4); ag=ekle(ag,V,Fk,pal[3],nb-1,(220,120,60,0),kn=1)
    for z0,z1,h,xx in((-.80,.12,.26,0),): # sırt yüzgeci
        n=22; zz=np.linspace(z0,z1,n); ty=[];V=[]
        for i,z in enumerate(zz): q,nn,w=yuzey(np.array([0,1.2,z])); hh=h*np.sin(np.pi*(i+.8)/(n+.6))**.6*(1 if i%3==0 else .74); V+=[q-[0,.03,0],q+[0,hh*.5,-hh*.22],q+[0,hh,-hh*.5]]; ty+=[w]*3
        Fk=np.array([t for i in range(n-1) for c in range(2) for t in([i*3+c,i*3+c+1,i*3+c+4],[i*3+c,i*3+c+4,i*3+c+3])]); V=np.array(V); 
        ag=ekle(ag,np.r_[V+[.004,0,0],V-[.004,0,0]],np.r_[Fk,Fk[:,::-1]+len(V)],pal[5],np.array(ty+ty),(235,140,25,0))
        for i in range(0,n,3): V2,F2=boru(V[i*3:i*3+3]*[1,1,1],[.011,.008,.003],5); ag=ekle(ag,V2,F2,pal[3],ty[i*3],(230,130,0,0))
# ---- hareketler
d=dict(J=adl,par=par,p0=p0,W=None); q0=(np.tile([0,0,0,1.],(nb,1)),np.zeros(3)); FL,FR,HL,HR=['fore-left','radius-left','palm-left'],['fore-right','radius-right','palm-right'],['hind-left','shank-left','hindfoot-left'],['hind-right','shank-right','hindfoot-right']
yer_=[(FL,J0['palm-left']),(FR,J0['palm-right']),(HL,J0['hindfoot-left']),(HR,J0['hindfoot-right'])]; ax=lambda **a:a
def basili(sn,anahtar,ekstra=None,dongu=False,fps=20):
    """gövde oynarken ayaklar yerde kalır. anahtar: (t, gövde yeri, gövde açısı, {kemik: açı})"""
    t=[a[0] for a in anahtar]; ip=(lambda Y:CubicSpline(t,Y,bc_type='periodic')) if dongu else (lambda Y:PchipInterpolator(t,Y)); fp=ip(np.array([a[1] for a in anahtar],float)); fa=ip(np.array([a[2] for a in anahtar],float)); K=sorted({b for a in anahtar for b in a[3]},key=ix); fk={b:ip(np.array([a[3].get(b,(0,0,0)) for a in anahtar],float)) for b in K}
    def ek(Q,T):
        for b in K[::-1]: uygula(Q,par,adl.index(b),R.from_euler('XYZ',np.radians(fk[b](T))))
        if ekstra: ekstra(Q,T)
    r_=cokBacak(d,q0,yer_,sn,0,0,[0,0,0,0],fps=fps,govde=lambda t:(fp(t),fa(t)),ekstra=ek,duty=1.); return (sn,0.)+r_[2:]
ix=lambda a:adl.index(a) if a in adl else 0
def fnr(Q,T,sn=1): 
    if fen: s=R.from_euler('XYZ',np.c_[.12*np.sin(T*2*np.pi),0*T,.16*np.sin(T*2*np.pi+1)]); uygula(Q,par,nb-2,s); uygula(Q,par,nb-1,s)
gog=lambda a:(a,0,0); H={}
H['dur']=basili(2.6,[(0,(0,0,0),(0,0,0),{}),(.25,(0,-.012,0),(-1,0,1),{'bogaz':(9,0,0),'cene':(2,0,0)}),(.5,(0,.012,0),(1,0,0),{'bogaz':(-3,0,0)}),(.75,(0,-.010,0),(0,0,-1),{'bogaz':(9,0,0),'cene':(2,0,0)}),(1,(0,0,0),(0,0,0),{})],fnr,True,12)
H['dur2']=basili(3.2,[(0,(0,0,0),(0,0,0),{}),(.2,(0,0,0),(0,0,0),{'bas':(-4,22,0),'bogaz':(8,0,0)}),(.45,(0,0,0),(0,0,0),{'bas':(-4,24,0)}),(.6,(0,-.01,0),(0,0,0),{'bas':(2,-20,0),'cene':(16,0,0)}),(.8,(0,0,0),(0,0,0),{'bas':(0,-18,0),'bogaz':(8,0,0)}),(1,(0,0,0),(0,0,0),{})],fnr,False,12)
sn=if_(kral,1.5,.95); w=cokBacak(d,q0,yer_,sn,if_(kral,.55,.60),.13,[0,.5,.55,.05],govde=lambda t:((.022*np.sin(2*np.pi*t),.05+.016*np.cos(4*np.pi*t),0),(2*np.sin(4*np.pi*t),3*np.sin(2*np.pi*t+.6),4*np.sin(2*np.pi*t))),ekstra=fnr,fps=18); H['yur']=w
kosu=cokBacak(d,q0,yer_,sn*.62,.95,.2,[0,.12,.55,.62],duty=.45,govde=lambda t:((0,.10+.07*np.sin(2*np.pi*t),0),(-9*np.sin(2*np.pi*t+.5),0,0)),ekstra=fnr,fps=22); H['kos']=kosu
arka=lambda a,b,c:{'hind-left':(a,0,0),'hind-right':(a,0,0),'shank-left':(b,0,0),'shank-right':(b,0,0),'hindfoot-left':(c,0,0),'hindfoot-right':(c,0,0)}
on=lambda a,b,c:{'fore-left':(a,0,0),'fore-right':(a,0,0),'radius-left':(b,0,0),'radius-right':(b,0,0),'palm-left':(c,0,0),'palm-right':(c,0,0)}
H['sic']=yapay(d,q0,.8,[(0,{'govde':(-8,0,0),**arka(10,-15,5)},(0,-.05,0)),(.18,{'govde':(-26,0,0),**arka(58,-84,60),**on(35,20,30)},(0,.05,.05)),(.5,{'govde':(-4,0,0),**arka(66,-72,66),**on(20,-20,30)}),(.8,{'govde':(16,0,0),**arka(30,-40,25),**on(-45,-20,30)}),(1,{'govde':(6,0,0),**arka(5,-5,0)},(0,-.06,0))])
H['isir']=basili(.95,[(0,(0,0,0),(0,0,0),{}),(.32,(0,-.02,-.16),(-13,0,0),{'bas':(-12,0,0),'cene':(34,0,0),'bogaz':(12,0,0)}),(.42,(0,-.03,-.18),(-15,0,0),{'bas':(-14,0,0),'cene':(40,0,0)}),(.56,(0,.02,.24),(8,0,0),{'bas':(8,0,0),'cene':(34,0,0)}),(.64,(0,-.01,.22),(9,0,0),{'bas':(10,0,0),'cene':(0,0,0)}),(1,(0,0,0),(0,0,0),{})],fnr)
H['ez']=yapay(d,q0,1.25,[(0,{}),(.34,{'govde':(-34,0,0),'bas':(10,0,0),'cene':(14,0,0),**on(-55,-30,40),**arka(26,14,18)},(0,.20,-.10)),(.46,{'govde':(-40,0,0),'bas':(12,0,0),'cene':(18,0,0),**on(-70,-34,50),**arka(30,16,20)},(0,.24,-.10)),(.6,{'govde':(9,0,0),'bas':(-6,0,0),'cene':(20,0,0),**on(-8,4,-4)},(0,-.10,.04)),(.72,{'govde':(5,0,0),'bas':(0,0,0),'cene':(6,0,0)},(0,-.08,.02)),(1,{})])
H['puf']=basili(1.1,[(0,(0,0,0),(0,0,0),{}),(.36,(0,.05,-.06),(-11,0,0),{'bas':(-6,0,0),'bogaz':(30,0,0)}),(.5,(0,.06,-.07),(-13,0,0),{'bas':(-8,0,0),'bogaz':(36,0,0)}),(.62,(0,-.04,.08),(5,0,0),{'bas':(2,0,0),'cene':(38,0,0),'bogaz':(-6,0,0)}),(.8,(0,-.03,.05),(4,0,0),{'cene':(30,0,0)}),(1,(0,0,0),(0,0,0),{})],fnr)
H['kukre']=basili(1.5,[(0,(0,0,0),(0,0,0),{}),(.22,(0,-.05,-.08),(4,0,0),{'bas':(8,0,0),'bogaz':(26,0,0)}),(.4,(0,.08,.0),(-17,0,0),{'bas':(-14,0,0),'cene':(44,0,0)}),(.55,(0,.08,.0),(-17,5,3),{'bas':(-15,8,0),'cene':(40,0,0)}),(.72,(0,.07,.0),(-16,-5,-3),{'bas':(-14,-8,0),'cene':(44,0,0)}),(1,(0,0,0),(0,0,0),{})],fnr)
H['olum']=yapay(d,q0,1.3,[(0,{}),(.18,{'govde':(-22,0,10),'bas':(-10,0,0),'cene':(34,0,0),**on(-30,-10,10)},(0,.10,-.06)),(.5,{'govde':(-20,0,100),'cene':(24,0,0),**on(-60,-40,30),**arka(40,-50,30)},(.12,.24,0)),(.68,{'govde':(0,0,168),'cene':(18,0,0),**on(-40,-60,40),**arka(50,-70,40)},(.10,.40,0)),(.82,{'govde':(0,0,176),'cene':(14,0,0),**on(-55,-30,20),**arka(30,-30,20)},(.08,.30,0)),(1,{'govde':(0,0,178),'cene':(16,0,0),**on(-48,-42,28),**arka(38,-44,24)},(.08,.32,0))])
kt={'toad':.80,'king':.80,'fenerci':.86}[k]
for v in H.values(): uygula(v[2],par,2,R.from_rotvec(np.tile([-.055,0,0],(len(v[2]),1))))
ag['p']=ag['p']*kt; p0=p0*kt; d['p0']=p0; H={a:(v[0],v[1]*kt,v[2],v[3]*kt,v[4]*kt) for a,v in H.items()}
kl={a:(v[0],v[1],v[2],v[3]) for a,v in H.items()}
yaz(k,ag,adl,par,p0,kl,im,kay=[],bas=1,yuz=[0,.12,.2],uz=dict(boyun=[1],govde=[0]),oyala=['dur2'],hop=1,ayakSay=2,kb=if_(kral,.014,.010),bakis=.55,vur=dict(stab=[['isir',.42,.56,1]],lunge=[['isir',.42,.56,1]],gulp=[['isir',.42,.58,1]],slam=[['ez',.46,.6,1]],sweep=[['isir',.42,.56,1]],puff=[['puf',.5,.62,1]],shoot=[['puf',.5,.62,1]],cast=[['puf',.5,.62,1]],x=[['isir',.42,.56,1]]),lod=if_(kral,(19000,6500,2600),(9500,3000,1300)))
