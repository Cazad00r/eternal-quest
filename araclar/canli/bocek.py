# Örümcek (spider, queen) ve yengeç (crab, cancrab): sert parçalı gövdeler, parça başına kemik
import sys; k=sys.argv[1]; from yontu import *; from yontu import _ob,_al
r=np.random.default_rng(8); orm=k in('spider','queen'); kra=k=='queen'; can=k=='cancrab'
adl=['govde'];par=[-1];p0=[[0,.42 if orm else .36,.05]]; PV=[];PF=[];PW=[];PE=[];np_=0 # E: boya türü, boy oranı, rastgele
def kem(ad,ust,yer): adl.append(ad);par.append(adl.index(ust));p0.append(list(yer)); return ad
def parca(V,F,kemik,tur,boy=None):
    global np_
    PV.append(np.asarray(V,float));PF.append(np.asarray(F)+np_);np_+=len(V); PE.append(np.c_[np.full(len(V),tur),np.zeros(len(V)) if boy is None else boy,np.full(len(V),r.random())]); PW.append((len(V),kemik))
def uzuv(a,b,prof,kemik,tur,seg=9,bukum=(0,0,0),n=12,duz=1.):
    """a'dan b'ye, yarıçap profili prof (0-1 boyunca) olan bölüt"""
    T=np.linspace(0,1,n); e=egri(a,b,bukum,n); rr=PchipInterpolator(np.linspace(0,1,len(prof)),prof)(T); V,F=boru(e,rr,seg,True,duz); parca(V,F,kemik,tur,np.r_[np.repeat(T,seg),0,1]); return e
def yum_kure(m,rr,sg=28,hl=20,f=None):
    V,F=kure((0,0,0),1.,sg,hl); V=np.asarray(V); 
    if f: V=f(V)
    return V*rr+m,F
ax=lambda s,z:np.array([s,0,z])
bacak=[]
if orm:
    kem('karin','govde',(0,.50,-.10 if not kra else -.08))
    # göğüs
    def gf(V):
        V=V.copy(); z=V[:,2]; V[:,1]*=1+.22*np.exp(-((z-.45)/.35)**2)*(V[:,1]>0); V[:,0]*=1-.30*ss(z,.2,1.); V[:,1]-=.16*np.exp(-(V[:,0]/.10)**2-((z+.25)/.30)**2)*(V[:,1]>0); 
        a=np.arctan2(V[:,0],z); V*=(1+.045*np.cos(a*8)*(V[:,1]>0)*(np.hypot(V[:,0],z)>.45))[:,None]; return V
    parca(*yum_kure((0,.45,.16),(.205,.135,.285),36,24,gf),'govde',0)
    kb=1.28 if kra else 1.
    def kf(V):
        V=V.copy(); z=V[:,2]; V[:,0]*=1-.18*ss(z,.1,1.)-.25*ss(-z,.55,1.); V[:,1]*=1-.12*ss(z,.2,1.); return V
    parca(*yum_kure((0,.60 if not kra else .70,-.50 if not kra else -.60),np.array([.30,.27,.41])*kb,44,32,kf),'karin',1)
    for s in(-1,1): # memecikler
        uzuv((s*.035,.58,-.86*(1.13 if kra else 1)),(s*.055,.55,-.97*(1.13 if kra else 1)),[.03,.028,.008],'karin',2,7)
    uzuv((0,.47,-.02),(0,.53,-.22),[.07,.055,.08],'karin',2)
    for s,nm in((1,'L'),(-1,'R')):
        kem('dis-'+nm,'govde',(s*.065,.44,.40)); uzuv((s*.065,.45,.38),(s*.075,.35,.53),[.055,.078,.074,.050],'dis-'+nm,2,12,(0,.03,.02)); uzuv((s*.075,.355,.53),(s*.045,.19,.50),[.030,.022,.012,.002],'dis-'+nm,3,8,(0,.0,.045))
        kem('pal-'+nm,'govde',(s*.12,.42,.36)); q=[(s*.12,.42,.36),(s*.21,.50,.50),(s*.20,.36,.64),(s*.17,.27,.70)]; uzuv(q[0],q[1],[.030,.036,.028],'pal-'+nm,4,7); uzuv(q[1],q[2],[.028,.033,.026],'pal-'+nm,4,7); uzuv(q[2],q[3],[.026,.034,.018],'pal-'+nm,4,7)
        for i,(a,z,u,b) in enumerate(((58,.30,1.12,1.12),(24,.20,1.02,1.0),(-16,.08,.94,.93),(-50,-.03,1.12,1.08))):
            a=np.radians(a); y=ax(s*np.cos(a),np.sin(a)); o=np.array([s*.15,.43,z]); D=o+y*.06; dz=o+y*.40*u+[0,.36*b+.10,0]; bl=o+y*.74*u+[0,-.02,0]; uc=np.array([0,0,0.])+[*(o+y*.98*u)]; uc[1]=0
            n=f'{i}{nm}'; kem('u'+n,'govde',D); uzuv(o,dz,[.036,.050,.056,.046,.034],'u'+n,5,9,(0,.05,0),14); kem('t'+n,'u'+n,dz); uzuv(dz,dz*.72+bl*.28+[0,.035,0],[.034,.044,.038],'t'+n,6,9,n=6); uzuv(dz*.72+bl*.28+[0,.035,0],bl,[.036,.046,.040,.028],'t'+n,7,9,(0,.03,0)); kem('a'+n,'t'+n,bl); uzuv(bl,uc+[0,.02,0],[.027,.027,.021,.013],'a'+n,8,8,-y*.035); uzuv(uc+[0,.03,0],uc+y*.035+[0,-.005,0],[.010,.007,.001],'a'+n,3,5)
            bacak.append((['u'+n,'t'+n,'a'+n],uc,y))
else:
    def kab(V): # kabuk: önü geniş, arkası dar, kenarı ince
        V=V.copy(); z=V[:,2]; q=np.hypot(V[:,0],z); V[:,0]*=1+.10*z-.22*ss(-z,.15,1.); V[:,1]*=np.where(V[:,1]>0,1-.25*q**4,.8); V[:,1]+=.035*np.cos(V[:,0]*7)*(1-q)*(V[:,1]>0)+.05*np.exp(-((np.abs(V[:,0])-.32)/.13)**2-((z-.15)/.3)**2)*(V[:,1]>0); return V
    parca(*yum_kure((0,.40,.02),(.52,.215,.385),52,26,kab),'govde',0)
    for s in(-1,1): # kenar dişleri
        for i in range(7): a=np.radians(4+i*11.5); c=np.array([s*np.cos(a)*.525*(1+.10*np.sin(a)),.41,.02+np.sin(a)*.385]); y=bir(np.array([s*np.cos(a),.12,np.sin(a)*.9+.35])); uzuv(c-y*.05,c+y*(.095-.007*i),[.042,.030,.016,.003],'govde',1,7)
        nm='L' if s>0 else 'R'; kem('goz-'+nm,'govde',(s*.13,.45,.36)); uzuv((s*.13,.44,.35),(s*.155,.60,.42),[.026,.022,.024],'goz-'+nm,2,8); V,F=kure((s*.157,.625,.425),(.040,.046,.040),14,10); parca(V,F,'goz-'+nm,3)
        for i in range(2): uzuv((s*(.045+.03*i),.40,.39),(s*(.09+.16*i),.52+.04*i,.62),[.010,.006,.002],'govde',2,5,(0,.03,0)) # duyarga
        uzuv((s*.05,.34,.37),(s*.035,.24,.42),[.045,.05,.02],'govde',4,8,(0,0,.02)) # ağız ayağı
        g=1.18 if s>0 else .92; o=np.array([s*.38,.36,.24]); db=np.array([s*.68,.40,.40]); bl=np.array([s*.70,.44,.60]); uc=np.array([s*.40,.40,.60+.46*g])
        kem('kol-'+nm,'govde',o); uzuv(o,db,np.array([.060,.082,.090,.070])*g,'kol-'+nm,5,12,(0,.02,-.02)); kem('bilek-'+nm,'kol-'+nm,db); V,F=kure(db*.5+bl*.5,np.array([.088,.092,.115])*g,18,12); parca(V,F,'bilek-'+nm,5)
        kem('kis-'+nm,'bilek-'+nm,bl); m=bl*.62+uc*.38; y=bir(uc-bl); yn=np.cross([0,1,0],y); uzuv(bl-y*.02,bl*.45+uc*.55,np.array([.055,.120,.150,.125,.085])*g,'kis-'+nm,6,18,(0,.01,0),16,.72)
        f0=bl*.45+uc*.55; uzuv(f0-y*.05-[0,.055*g,0],uc-[0,.035*g,0]+y*.0,np.array([.072,.055,.036,.004])*g,'kis-'+nm,7,10,(0,-.035*g,0)); a=f0-y*.02+[0,.062*g,0]; kem('par-'+nm,'kis-'+nm,a); uzuv(a-y*.03,uc+[0,.020*g,0],np.array([.062,.060,.040,.004])*g,'par-'+nm,7,10,(0,.075*g,0))
        for i in range(5): t=.25+.14*i; q=f0*(1-t)+uc*t; uzuv(q-[0,.045*g,0],q+[0,.010*g,0],[.017*g,.012*g,.003],'kis-'+nm,1,6); q=q+[0,.085*g-.04*t*g,0]; uzuv(q,q-[0,.045*g,0],[.016*g,.010*g,.003],'par-'+nm,1,6)
        for i,(a,z) in enumerate(((22,.12),(2,.02),(-20,-.08),(-46,-.18))):
            a=np.radians(a); y=ax(s*np.cos(a),np.sin(a)); o=np.array([s*(.40-.03*i),.34,z]); u=[1.,1.06,1.0,.86][i]; dz=o+y*.30*u+[0,.17,0]; bl=o+y*.52*u+[0,-.02,0]; uc=o+y*.68*u; uc[1]=0
            n=f'{i}{nm}'; kem('u'+n,'govde',o); uzuv(o,dz,[.036,.056,.060,.040],'u'+n,8,10,(0,.03,0),duz=1.35); kem('t'+n,'u'+n,dz); uzuv(dz,bl,[.036,.050,.044,.030],'t'+n,8,9,(0,.025,0)); kem('a'+n,'t'+n,bl); uzuv(bl,uc,[.032,.034,.018,.002],'a'+n,9,8,y*.02); bacak.append((['u'+n,'t'+n,'a'+n],uc,y))
    if can: # sırtında tunç çan
        kem('can','govde',(0,.52,-.12)); pr=np.array([(.02,1.02),(.10,1.01),(.20,.97),(.27,.88),(.30,.74),(.315,.55),(.34,.36),(.39,.20),(.47,.08),(.52,.0),(.50,-.02),(.44,.03),(.36,.16)]); sg=40; a=np.arange(sg)*2*np.pi/sg; bg=.90; M_=R.from_euler('x',-24,degrees=True); V=np.concatenate([np.c_[np.cos(a)*q[0],np.full(sg,q[1]),np.sin(a)*q[0]] for q in pr])*bg; 
        for y in(.30,.80): V[:,:]*=1
        F=[]; 
        for i in range(len(pr)-1):
            for j in range(sg): A,b=i*sg+j,i*sg+(j+1)%sg; F+=[[A,b+sg,b],[A,A+sg,b+sg]]
        F=np.array(F)[:,::-1]; t0=np.array([0,.50,-.14]); don_=lambda V:M_.apply(V)+t0; parca(don_(V),F,'can',10,np.repeat(np.linspace(0,1,len(pr)),sg))
        for y,q in((.24,.375),(.80,.293),(.70,.303)): e=np.c_[np.cos(np.r_[a,a[:1]])*q*bg,np.full(sg+1,y*bg),np.sin(np.r_[a,a[:1]])*q*bg]; V,F=boru(don_(e),.014,6,False); parca(V,F,'can',11)
        e=np.linspace(0,np.pi,12); V,F=boru(don_(np.c_[np.cos(e)*.085,.90+np.sin(e)*.13,0*e]),.028,8); parca(V,F,'can',11)
nb=len(adl); ix=adl.index; p0=np.array(p0,float); P=np.concatenate(PV);F=np.concatenate(PF); W=np.zeros((len(P),nb)); at=0
for n,b in PW: W[at:at+n,ix(b)]=1; at+=n
E_=np.concatenate(PE)
# yön: dışa bakan yüzler
def disa(P,F):
    o=[];at=0
    for V,f in zip(PV,PF):
        g=f-at; at+=len(V); c=V.mean(0); n=np.cross(V[g[:,1]]-V[g[:,0]],V[g[:,2]]-V[g[:,0]]); vol=(n*(V[g[:,0]]-c)).sum(); o.append(f if vol>0 or len(V)==13*40 else f[:,::-1])
    return np.concatenate(o)
F=disa(P,F); 
if orm: # küçük yüzey bozukluğu
    N=normal(P,F); P=P+N*((fbm(P,7,3)-.5)*.016)[:,None]
B=2048 if kra else 1024; ag=kur(P,F,W,58,30,.45); ek=E_[ag['k']]; pP,pN,pE,M=texel(ag,B,ek); tur=np.round(pE[...,0]).astype(int); b=pE[...,1]; x,y,z=pP[...,0],pP[...,1],pP[...,2]; n1,n2,n3=fbm(pP,5,4),fbm(pP,18,4,3),fbm(pP,70,3,7); C=np.zeros((B,B,3)); par_=np.zeros((B,B)); tm=lambda *a:np.isin(tur,a)
def boya(m,c): C[m]=(c[m] if np.ndim(c)==3 else c)
if orm:
    T=[renk(c) for c in (('3b2618','7a5534','1c120c','a98256','5a1d12') if not kra else ('2a1a33','5b3a68','120a18','8d6a96','b01f2e'))]
    g=kar(T[0],T[1],ss(n1*.5+n2*.5,.35,.65)); a=np.arctan2(x,z-.05); izz=np.abs(((a/np.pi*4)%1)-.5)*2; q=np.hypot(x/.2,(z-.16)/.28); g0=kar(g,T[2],.75*(1-ss(izz,.12,.38))*ss(q,.2,.5)); g0=kar(g0,T[3],.45*ss(z,.30,.42)); boya(tm(0),g0)
    zc=-.50 if not kra else -.60; u=(z-zc)/(.41*(1.28 if kra else 1)); dz_=np.abs(x)*2.1/(1.28 if kra else 1)+u; ch=np.abs(((dz_*2.6)%1)-.5)*2; ust=ss(pN[...,1],.1,.6); g1=kar(g*.85,T[2],.85*(1-ss(ch,.25,.55))*ust*ss(-u,-.75,-.2)); g1=kar(g1,T[3],.55*ss(ch,.72,.95)*ust*ss(-u,-.75,-.2)); g1=kar(g1,T[2],.6*(1-ss(np.abs(x),.012,.045))*ust)
    if kra: # kızıl leke
        s_=1-ss(np.abs(x)-(.05+.10*np.abs(np.sin((u+.15)*3.1))),0,.018); g1=kar(g1,T[4]*(.7+.6*n2)[...,None],s_*ust*ss(-u,-.6,-.45)*(1-ss(-u,.62,.75)))
    boya(tm(1),g1); boya(tm(2,4),kar(g,T[2],.45)); boya(tm(3),renk('17100d')*(.7+.6*n2)[...,None]); 
    kol=kar(g,T[2],.8*np.maximum(1-ss(b,.0,.16),ss(b,.80,1.))); kol=kar(kol,T[3],.55*(1-ss(np.abs(b-.36),.05,.17))); boya(tm(5,6,7,8),kol); C*=(.72+.55*n3)[...,None]
else:
    T=[renk(c) for c in (('1f5566','3f8f86','0e2733','c9b48c','c65a2c') if not can else ('6d2f20','a8572f','2b120e','d3b489','e08a3a'))]
    g=kar(T[0],T[1],ss(n1*.5+n2*.5,.36,.64)); g=kar(g,T[2],.6*ss(fbm(pP,9,3,21),.55,.68)); d1,d2,_=hucre(pP,.036,5); g*=(.86+.35*(1-ss(d1,.05,.35)))[...,None]; alt_=ss(-pN[...,1],.05,.6); g0=kar(g,T[3]*(.75+.4*n2)[...,None],alt_); boya(tm(0),kar(g0,T[4],.35*ss(np.abs(np.hypot(x/.52,z/.385)-.93),0,.09)*0+.25*ss(np.hypot(x/.52,(z-.02)/.385),.82,.97))); boya(tm(1),kar(T[3],T[4],.3)*(.8+.3*n2)[...,None]); boya(tm(2,4),kar(g,T[3],.35)); boya(tm(3),renk('0b0b0d')); boya(tm(5),kar(g,T[4],.15)); boya(tm(6),kar(g,T[4],.55*ss(b,.45,1.))); boya(tm(7),kar(kar(g,T[4],.7),T[3]*1.05,ss(b,.55,.85))); boya(tm(8),kar(kar(g,T[2],.5*(1-ss(b,0,.2))),T[4],.45*ss(b,.78,1.))); boya(tm(9),kar(kar(g,T[4],.4),renk('2a1c16'),ss(b,.62,.9)))
    C*=(.75+.5*n3)[...,None]
    if can: tn=kar(renk('8a5a26'),renk('c08b3e'),ss(n2,.35,.6)); ps=ss(n1*.6+fbm(pP,14,4,40)*.4+.12*ss(-pN[...,1],0,1),.47,.60); tn=kar(tn,renk('4f9a83')*(.7+.55*n2)[...,None],ps*.85); tn=kar(tn,renk('2b1c10'),.6*ss(fbm(pP,30,3,50),.6,.72)); boya(tm(10,11),tn); par_=ps
im=resimYap(C,M); im,pal=palet(im,ag,[renk('ff3b1f') if orm else renk('ffd9a0'),renk('d8c49a'),renk('1a1210'),renk('ded6c4')]); kt=np.round(ek[:,0]).astype(int)
gl=np.full(len(kt),62.) if orm else np.full(len(kt),128.)
if orm: gl[np.isin(kt,(3,))]=190; gl[kt==1]=80; ag['x'][:,3]=np.where(np.isin(kt,(0,1,2,4,5,6,7,8)),215,0)
else: gl[kt==3]=235; ag['x'][:,3]=0; gl[np.isin(kt,(10,11))]=150; ag['x'][np.isin(kt,(10,11)),3]=88
ag['x'][:,1]=gl; ag0=dict(ag)
if orm:
    for px,py,pz,rr in((.032,.545,.405,.026),(.085,.535,.375,.020),(.060,.500,.430,.017),(.110,.495,.375,.015)): # sekiz göz
        for s in(-1,1): V,F=kure((s*px,py,pz),rr,10,8); ag=ekle(ag,V,F,pal[0],0,(255,235,150 if kra else 60,0))
    ag['akis']=lambda P,n:np.where((P[:,2]<-.05)[:,None]&(np.abs(P[:,0])<.42)[:,None],[0,-.3,-1.],np.c_[P[:,0]*1.4,-.75+0*P[:,1],P[:,2]*.8]); kk=ag['w'].argmax(1)
    ag=tutam(ag,lambda p,n:np.where((np.abs(p[:,0])<.40)&(p[:,2]<.0),1.6,.8)*(n[:,1]>-.75),lambda p:np.where((np.abs(p[:,0])<.42)&(p[:,2]<.0),.075,.050)*(1.15 if kra else 1),.0055,.75,2300 if kra else 1700,4)
    if kra:
        for i in range(26): # karın dikenleri
            z_=r.uniform(-1.0,-.2); x_=r.normal()*.18; j=np.argmin(((ag0['p']-[x_,1.2,z_])**2).sum(1)); q,nn=ag0['p'][j],ag0['n'][j]; b_=r.uniform(.07,.17); V,F=boru(egri(q-nn*.03,q+(nn+[0,.1,-.5])*b_,nn*b_*.15,6),np.linspace(1,.04,6)*b_*.16,7); ag=ekle(ag,V,F,pal[2],ag0['w'][j],(230,170,0,0))
        for s in(-1,1):
            for i in range(3): V,F=boru(egri((s*(.05+.05*i),.56,.20-.09*i),(s*(.09+.09*i),.80-.05*i,.12-.14*i),(0,.03,.04),8),np.linspace(.030,.002,8),8); ag=ekle(ag,V,F,pal[2],0,(230,170,0,0))
elif can:
    for i in range(16): # çan ve kabuk üstünde midyeler
        j=r.choice(np.nonzero(np.isin(kt,(0,10))&(ag0['n'][:,1]>0))[0]); q,nn=ag0['p'][j],ag0['n'][j]; h=r.uniform(.018,.040); V,F=boru([q-nn*.01,q+nn*h*.8,q+nn*h*.75],[h,h*.55,h*.30],8,False); ag=ekle(ag,V,F,pal[3],ag0['w'][j],(220,60,0,0),True)
# ---- hareketler
d=dict(J=adl,par=par,p0=p0); q0=(np.tile([0,0,0,1.],(nb,1)),np.zeros(3)); L_=[(Z,uc) for Z,uc,_ in bacak]; tg={Z[0][1:]:np.cross([0,1,0],y_) for Z,_,y_ in bacak} # tg: ucu aşağı indiren eksen
def bk(no,a,b_=0,c=0): # bacak: kendi düzleminde bükülür (+ aşağı)
    e=tg[no]; return {'u'+no:tuple(e*a),'t'+no:tuple(e*b_),'a'+no:tuple(e*c)}
hep=lambda a,b_=0,c=0:{q:v for no in tg for q,v in bk(no,a,b_,c).items()}
def bagla(sn,anahtar,serbest=(),dongu=False,fps=20,bas=None):
    """ayaklar yerde, serbest bacaklar elle"""
    t=[a[0] for a in anahtar]; ip=(lambda Y:CubicSpline(t,Y,bc_type='periodic')) if dongu else (lambda Y:PchipInterpolator(t,Y)); f1=ip(np.array([a[1] for a in anahtar],float)); f2=ip(np.array([a[2] for a in anahtar],float)); K=sorted({b for a in anahtar for b in a[3]},key=ix); fk={b:ip(np.array([a[3].get(b,(0,0,0)) for a in anahtar],float)) for b in K}
    def ek(Q,T):
        for b in K[::-1]: uygula(Q,par,ix(b),R.from_rotvec(np.radians(fk[b](T))))
    LL=[l for l in L_ if l[0][0][1:] not in serbest]; w=cokBacak(d,q0,LL,sn,0,0,[0]*len(LL),fps=fps,govde=lambda t:(f1(t),f2(t)),ekstra=ek,duty=1.,tur=7); return (sn,0.)+w[2:]
n4=len(L_)//2; faz=[]; 
for (Z,_) in L_: i=int(Z[0][1]); sL=Z[0][2]=='L'; faz.append(((i%2)*.5+(0 if sL else .5)+i*.06)%1)
H={}; z3=(0,0,0)
if orm:
    pal_=lambda a:{'pal-L':(a,0,0),'pal-R':(-a*.6,0,0)}
    H['dur']=bagla(2.8,[(0,z3,z3,{}),(.25,(0,-.012,0),(1,0,0),{'karin':(2,0,0),**pal_(10)}),(.5,(0,.010,0),(-1,0,1),{'karin':(-2,1,0),**pal_(-6)}),(.75,(0,-.008,0),(0,1,0),{'karin':(2,-1,0),**pal_(12)}),(1,z3,z3,{})],dongu=True,fps=10)
    H['yur']=cokBacak(d,q0,L_,.62,.34,.13,faz,govde=lambda t:((0,.012*np.cos(4*np.pi*t),0),(1.5*np.sin(4*np.pi*t),2*np.sin(2*np.pi*t),1.5*np.sin(2*np.pi*t))),fps=26,tur=7); H['kos']=cokBacak(d,q0,L_,.40,.58,.18,faz,govde=lambda t:((0,.03+.018*np.cos(4*np.pi*t),0),(-4+2*np.sin(4*np.pi*t),3*np.sin(2*np.pi*t),2*np.sin(2*np.pi*t))),duty=.5,fps=30,tur=7)
    on=lambda a,b_,c:{**bk('0L',a,b_,c),**bk('0R',a,b_,c)}
    H['isir']=bagla(1.,[(0,z3,z3,{}),(.34,(0,.10,-.20),(-24,0,0),{**on(-30,-26,-24),'dis-L':(-38,0,14),'dis-R':(-38,0,-14),'karin':(16,0,0)}),(.44,(0,.12,-.22),(-28,0,0),{**on(-38,-30,-26),'dis-L':(-48,0,18),'dis-R':(-48,0,-18),'karin':(18,0,0)}),(.58,(0,-.10,.30),(12,0,0),{**on(16,-8,-10),'dis-L':(20,0,0),'dis-R':(20,0,0),'karin':(-6,0,0)}),(.72,(0,-.07,.20),(8,0,0),{**on(6,0,0),'dis-L':(8,0,0),'dis-R':(8,0,0)}),(1,z3,z3,{})],('0L','0R'),fps=24)
    H['ez']=bagla(1.2,[(0,z3,z3,{}),(.36,(0,.20,-.16),(-34,0,0),{**on(-34,-30,-16),**bk('1L',-44,-20,0),**bk('1R',-44,-20,0),'karin':(28,0,0),'dis-L':(-30,0,10),'dis-R':(-30,0,-10)}),(.47,(0,.23,-.16),(-38,0,0),{**on(-42,-34,-18),**bk('1L',-54,-20,0),**bk('1R',-54,-20,0),'karin':(30,0,0),'dis-L':(-40,0,14),'dis-R':(-40,0,-14)}),(.6,(0,-.14,.12),(6,0,0),{**on(6,-6,-6),**bk('1L',4,0,0),**bk('1R',4,0,0)}),(.74,(0,-.08,.06),(3,0,0),{}),(1,z3,z3,{})],('0L','0R','1L','1R'),fps=24)
    H['ag']=bagla(1.1,[(0,z3,z3,{}),(.36,(0,.13,0),(14,0,0),{'karin':(-48,0,0)}),(.5,(0,.15,0),(16,0,0),{'karin':(-58,0,0)}),(.6,(0,.12,-.04),(12,0,0),{'karin':(-34,0,0)}),(1,z3,z3,{})],fps=20)
    H['kukre']=bagla(1.5,[(0,z3,z3,{}),(.25,(0,.14,-.12),(-24,0,0),{**on(-38,-30,-22),'dis-L':(-46,0,16),'dis-R':(-46,0,-16),'karin':(14,0,0)}),(.45,(0,.12,-.10),(-22,4,0),{**on(-28,-40,-30),'dis-L':(-20,0,6),'dis-R':(-20,0,-6),'karin':(18,0,0)}),(.65,(0,.14,-.12),(-24,-4,0),{**on(-40,-28,-20),'dis-L':(-48,0,16),'dis-R':(-48,0,-16),'karin':(14,0,0)}),(1,z3,z3,{})],('0L','0R'),fps=16)
    cv=hep(48,52,34); H['olum']=yapay(d,q0,1.35,[(0,{}),(.16,{'govde':(-14,0,20),**hep(-20,-10,-10)},(0,.12,0)),(.42,{'govde':(0,0,175),**hep(30,0,-10)},(.05,.03,0)),(.58,{'govde':(0,0,180),**hep(34,24,8)},(.05,-.02,0)),(1,{'govde':(0,0,180),**cv,'karin':(8,0,0)},(.05,0,0))],rv=True); e1=.72 if not kra else .85
    for ad in('olum',): sn,v,Q,Pp,G=H[ad]; T_=np.linspace(0,1,len(Q)); Pp=Pp+np.c_[0*T_,(e1-.42*2+.16)*ss(T_,.16,.42),0*T_]; H[ad]=(sn,v,Q,Pp,konum(Q,Pp,p0,par))
    vur=dict(stab=[['isir',.44,.58,1]],lunge=[['isir',.44,.58,1]],slam=[['ez',.47,.6,1]],sweep=[['ez',.47,.6,1]],shoot=[['ag',.5,.6,1]],cast=[['ag',.5,.6,1]],puff=[['ag',.5,.6,1]],x=[['isir',.44,.58,1]])
else:
    kl_=lambda ac,ka=0:{'par-L':(-ac,0,0),'par-R':(-ac,0,0)}; 
    can_=lambda a,b_=0:({'can':(a,0,b_)} if can else {})
    def kol(a,yy=0,s=0): # iki kıskaç: a yukarı, yy içe
        return {'kol-L':(-a,yy,s),'kol-R':(-a,-yy,-s)}
    H['dur']=bagla(3.,[(0,z3,z3,{}),(.2,(0,-.012,0),(0,0,1),{**kl_(14),'goz-L':(0,0,-12),**can_(1,2)}),(.45,(0,.008,0),(1,0,0),{**kol(5,3),**kl_(2),'goz-R':(0,0,14),'goz-L':(10,0,0),**can_(-1,-1)}),(.7,(0,-.010,0),(0,0,-1),{'par-L':(-18,0,0),'goz-R':(12,0,0),**can_(1,-2)}),(1,z3,z3,{})],dongu=True,fps=10)
    H['yur']=cokBacak(d,q0,L_,.70,.30,.10,faz,govde=lambda t:((0,.03+.010*np.cos(4*np.pi*t),0),(1.5*np.sin(4*np.pi*t),3*np.sin(2*np.pi*t),2.5*np.sin(2*np.pi*t))),fps=24,tur=7); H['kos']=cokBacak(d,q0,L_,.42,.50,.14,faz,govde=lambda t:((0,.05+.014*np.cos(4*np.pi*t),0),(-3+2*np.sin(4*np.pi*t),4*np.sin(2*np.pi*t),3*np.sin(2*np.pi*t))),duty=.5,fps=30,tur=7)
    H['kis']=bagla(1.,[(0,z3,z3,{}),(.34,(0,.03,-.16),(-8,-26,0),{'kol-L':(-16,-34,0),'bilek-L':(0,-20,0),'par-L':(-42,0,0),'kol-R':(-8,10,0),**can_(-6)}),(.45,(0,.03,-.18),(-10,-30,0),{'kol-L':(-20,-40,0),'bilek-L':(0,-24,0),'par-L':(-48,0,0),'kol-R':(-8,10,0),**can_(-7)}),(.58,(0,-.02,.22),(5,26,0),{'kol-L':(-4,16,0),'bilek-L':(0,20,0),'par-L':(-40,0,0),'kol-R':(-10,20,0),**can_(10)}),(.64,(0,-.02,.22),(5,28,0),{'kol-L':(-4,18,0),'bilek-L':(0,22,0),'par-L':(3,0,0),'kol-R':(-10,20,0),**can_(4)}),(1,z3,z3,{})],fps=24)
    H['ez']=bagla(1.2,[(0,z3,z3,{}),(.36,(0,.10,-.12),(-16,0,0),{**kol(62,-10),**kl_(36),**can_(-8)}),(.47,(0,.12,-.13),(-19,0,0),{**kol(74,-12),**kl_(42),**can_(-9)}),(.59,(0,-.12,.10),(9,0,0),{**kol(-14,14),**kl_(6),**can_(14)}),(.74,(0,-.08,.06),(5,0,0),{**kol(-8,8),**can_(-6)}),(1,z3,z3,{})],fps=24)
    H['puf']=bagla(1.1,[(0,z3,z3,{}),(.4,(0,-.08,0),(-6,0,0),{**kol(20,-24),**kl_(30),**can_(-14)}),(.52,(0,-.10,0),(-8,0,0),{**kol(24,-30),**kl_(36),**can_(-18)}),(.62,(0,.05,0),(4,0,0),{**kol(6,10),**kl_(6),**can_(18)}),(.78,(0,.02,0),(2,0,0),{**can_(-10)}),(1,z3,z3,{})],fps=20)
    H['kukre']=bagla(1.5,[(0,z3,z3,{}),(.25,(0,.10,-.05),(-14,0,0),{**kol(56,-22),**kl_(44),**can_(-8,6)}),(.42,(0,.09,-.05),(-12,6,0),{**kol(44,-14),**kl_(4),**can_(6,-8)}),(.6,(0,.10,-.05),(-14,-6,0),{**kol(58,-24),**kl_(46),**can_(-8,8)}),(1,z3,z3,{})],fps=16)
    ust=.78 if can else .38; H['olum']=yapay(d,q0,1.3,[(0,{}),(.16,{'govde':(-16,0,24),**kol(30,-20),**kl_(40)},(0,.14,0)),(.44,{'govde':(0,0,172 if not can else 118),**hep(10,0,0),**kol(30,-10)},(.05,ust-.36,0)),(.58,{'govde':(0,0,180 if not can else 112),**hep(18,30,16)},(.05,ust-.42,0)),(1,{'govde':(0,0,178 if not can else 114),**hep(30,52,36),**kol(6,20),**kl_(20)},(.05,ust-.40,0))],rv=True)
    vur=dict(stab=[['kis',.45,.58,1]],lunge=[['kis',.45,.58,1]],slam=[['ez',.47,.59,1]],sweep=[['kis',.45,.58,1]],shoot=[['puf',.52,.62,1]],cast=[['puf',.52,.62,1]],puff=[['puf',.52,.62,1]],x=[['kis',.45,.58,1]])
kt={'spider':.88,'queen':.90,'crab':.98,'cancrab':.98}[k]; ag['p']=ag['p']*kt; p0=p0*kt; kl={a:(v[0],v[1]*kt,v[2],v[3]*kt) for a,v in H.items()}
yaz(k,ag,adl,par,p0,kl,im,kay=[],bas=0,yuz=[0,.10,.25],uz=dict(govde=[0]),ayakSay=4,kb=.007 if orm else .010,bakis=.0,vur=vur,lod=(19000,6200,2400) if kra else (13500,3600,1500))
