# İnsan biçimli düşmanlar: bedenler Microsoft Rocketbox (MIT), kemikler BodyParts3D (CC BY-SA 2.1 JP); giysi, zırh, silah ve boya bizim
import sys; k=sys.argv[1]; from silah import *

def burunluk(s,rk='62666b'):
    u,zc,rx,rz=s.kafa(); z=zc+rz*1.06; V,F=boru([[0,u-.06,z+.012],[0,u-.10,z+.022],[0,u-.135,z+.026]],[.012,.010,.012],6); s.kati(V*[1,1,1],F,KI['Head'],'pas',rk)
def tuzt(s):
    u,zc,rx,rz=s.kafa()
    for i in range(15): a=i*2*pi/15; o=np.array([sin(a)*(rx+.0),u-.055,zc+cos(a)*(rz+.0)]); V,F=kristal(o-[0,.02,0],o+np.array([sin(a)*.045,.10+.06*(i%3==0)+.03*(i%2),cos(a)*.045]),.017,6,i); s.kati(V,F,KI['Head'],'tuz','c9d6d8',sert=True)
LOD=(11000,3300,1200); BUY=(15000,4500,1700); r=np.random.default_rng(5)
if k=='bandit':
    s=Kisi('Male_Adult_20','Wood_Male_01',irilik={'UpperArm':1.12,'Forearm':1.10,'Spine2':1.05}); s.etek(s.bel+.02,s.diz+.12,'4a3b2c',.05,8,.018,tur='yun',yir=.09); s.yelek(s.bel-.02,'4b2f1d','deri',.014,v=.16); s.kusak(s.bel+.035,.12,'7a1a15',off=.030,tur='kumas'); s.etek(s.bel+.01,s.diz+.04,'6c1612',.05,3,.012,.034,'kumas',aci=(18,58),nu=12,tohum=6,yir=.08); s.kayis('2a1c12',1,.045); s.boyunluk('7a1a15',.030,'kumas',2,.082,arka=.03); s.bileklik('33221a',.28,.95); s.konc('2c1e14',kivrik='4a3322'); s.kese(-70,s.bel,.06,'5a3c22')
    s.sapka([(.05,.012),(.60,.008),(.95,-.022),(1.04,-.066),(1.07,-.088),(1.04,-.098),(1.0,-.10)],'7a1a15',gen=.008,kat=9); u,zc,rx,rz=s.kafa()
    for a in(-.25,.3): V,F=boru(egri([-.02,u-.085,zc-rz-.012],[-.03+a*.16,u-.27,zc-rz-.075],[0,.01,-.04],8),[.018,.016,.02,.022,.022,.018,.012,.004],7); s.kati(V*[1,1,1],F,KI['Head'],'kumas','6c1612')
    omuzluk(s,'5b5e63','pas',.82,2); s.gizle(0,0) if 0 else None; kilic(s,.70,[.026,.030,.036,.028],'a9adb2','pas',kav=.10,uc=.3,sirt=True,bal='5e5a50')
    s.bitir(k,beden_boya('8c7a5e','4a4036','2c1e14',s,kirli=.7),dosya_lod=LOD,al=al(),vur=K1)
if k=='archer':
    s=Kisi('Sports_Male_04','Wood_Male_01'); s.etek(s.bel+.02,s.diz+.14,'5d4a34',.05,8,.016,tur='yun',yir=.08); s.yelek(s.bel-.02,'5a3a22','deri',.013,v=.15); s.kusak(s.bel+.03,.10,'7a1a15',off=.028,tur='kumas'); s.etek(s.bel+.01,s.diz+.02,'6c1612',.05,3,.012,.032,'kumas',aci=(-58,-22),nu=12,tohum=6,yir=.08); s.omuz(.074,.205,'6b1d17',gen=.008,kat=9); s.baslik('6b1d17'); s.boyunluk('7a1a15',.026,'kumas',2,.080); s.bileklik('33221a',.25,.96); s.konc('2c1e14',kivrik='4a3322'); s.kese(75,s.bel,.055,'5a3c22'); sadak(s,'4a2f1c') if 0 else None
    M=R.from_euler('ZX',[-28,8],degrees=True); c=s.n('Spine2')+[.03,.0,-.165]; V,F=boru([[0,-.27,0],[0,-.20,0],[0,.22,0],[0,.25,0]],[.040,.050,.058,.060],12); s.kati(M.apply(V)+c,F,KI['Spine2'],'deri','4a2f1c')
    for i in range(8): a_=i*2.4; o=np.array([cos(a_),0,sin(a_)])*.030; V,F=boru([o+[0,.1,0],o*1.3+[0,.36,0]],.005,5); s.kati(M.apply(V)+c,F,KI['Spine2'],'ahsap','a98a5c'); V=np.array([[0,.28,.0],[0,.38,.0],[.016,.29,0],[.016,.37,0],[-.016,.29,0],[-.016,.37,0]])+o*1.3; F=np.array([[0,2,3],[0,3,1],[0,1,5],[0,5,4]]); s.kati(M.apply(V)+c,F,KI['Spine2'],'keten',['c9c2ae','8c3a2a'][i%2])
    yayelde(s,'L','4a2c18'); s.bitir(k,beden_boya('7d6d55','463b31','2c1e14',s,kirli=.7),dosya_lod=LOD,al=al(gard='gard_ok'),vur=KO)
if k=='korsan':
    s=Kisi('Medical_Male_03','Wood_Male_01',irilik={'UpperArm':1.10,'Forearm':1.10}); s.ek_=[]; s.etek(s.bel+.03,s.diz-.10,'27354a',.10,8,.022,arka=1.3,aci=(38,322),nu=60,yir=.05); s.etek(s.bel+.02,s.diz+.18,'8a2a22',.05,8,.014,tur='kumas'); s.yelek(s.bel-.02,'27354a','kumas',.016,on=.055,kol=.9); s.kusak(s.bel+.035,.10,'7c1f1a',off=.032,tur='kumas'); s.kusak(s.bel+.05,.05,'2a1c12',toka='c7a253',off=.046); s.kayis('2a1c12',1,.05,.030); s.bileklik('27354a',.50,1.0,(.022,.034,.040),'kumas'); s.konc('1f1712',t0=.02,kivrik='3a2a1c'); s.boyunluk('d6ccb4',.018,'keten',1,.072)
    u,zc,rx,rz=s.kafa(); X=[]; nu=60; th=np.arange(nu)*2*pi/nu
    for i,(kk,y,kal) in enumerate([(.05,.052,0),(.55,.050,0),(.92,.030,0),(1.03,-.025,0),(1.05,-.062,0),(1.5,-.05,.5),(1.85,-.02,1.),(1.88,-.024,1.),(1.5,-.062,.5),(1.03,-.075,0)]):
        uc=(.5+.5*cos(3*(th-pi)))**1.5; kk2=1+(kk-1)*(1-.42*(1-uc)) if kk>1 else kk; X.append(np.stack([sin(th)*(rx+.014)*kk2,np.full(nu,y)+kal*.095*(1-uc),cos(th)*(rz+.014)*kk2],1))
    s._izg(np.array(X)+[0,u-.012,zc],'yun','211b18',np.eye(22)[np.full(10*nu,KI['Head'])],True); V,F=boru(np.c_[X[6]]+[0,u-.012,zc],.0045,5,False); s.kati(V,F,KI['Head'],'metal','c7a253')
    kilic(s,.68,[.024,.030,.038,.030],'b9bec4',kav=.12,uc=.28,sirt=True,bal='c7a253',kab='2a1c12'); V,F=boru([[.0,-.045,0],[0,.045,0]],[.05,.05],12); 
    V,F=boru([[0,0,0]]+[[-.0+.055*sin(t)*1.,0,0] for t in(0.,)],.01,6) if 0 else (None,None)
    # kanca: sol elin yerine
    n_=s.n('L Hand'); d=bir(n_-s.n('L Forearm')); V,F=boru([n_-d*.05,n_+d*.02,n_+d*.045],[.045,.050,.034],14); s.kati(V,F,KI['L Hand'],'pas','6d7176'); t=np.linspace(0,1,14); o=n_+d*.04; z=np.array([0,0,1.]); q=np.where(t<.35,0,(t-.35)/.65*pi*1.25); P=o+np.outer(np.minimum(t/.35,1)*.055,d)+np.outer(sin(q)*.052,d)+np.outer((1-cos(q))*.052,z); V,F=boru(P,.0115*(1-t)**.35+.0008,8); s.kati(V,F,KI['L Hand'],'metal','c3c8cd')
    P,F=s.beden['p'],s.beden['f']; W=s.beden['w']; s.beden['f']=F[~((W[F][:,:,KI['L Hand']]>.6).all(1))]
    s.bitir(k,beden_boya('d9d0bb','4a4238','1f1712',s,kirli=.6),dosya_lod=LOD,al=al(),vur={**K1,'shoot':[['durt',.16,.26,1]]})
if k=='witch':
    s=Kisi('Female_Adult_02'); bn=burun(s); yogur(s,bn,(.016,.020,.022),(0,-.012,.034)); yogur(s,bn+[0,-.012,.012],(.012,.014,.016),(0,-.018,.006)); yogur(s,bn+[0,-.085,-.018],(.026,.022,.026),(0,-.008,.026)); yogur(s,bn+[.045,.006,-.035],(.018,.018,.02),(.004,.006,.006),ayna=True); yogur(s,bn+[.040,-.050,-.035],(.018,.026,.022),(-.007,0,-.010),ayna=True)
    s.etek(s.bel+.04,.06,'2b2433',.14,13,.034,arka=1.4,yir=.22); s.gizle(.13,s.bel-.04); s.etek(s.bel+.02,s.diz-.05,'3d4a2c',.12,9,.030,.022,'yun',yir=.24,tohum=4); s.yelek(s.bel-.02,'2b2433','kumas',.012,v=.13,kol=.9); s.kusak(s.bel+.03,.045,'4a3622',off=.030); s.omuz(.070,.245,'343b26',gen=.014,kat=11,tur='yun'); s.boyunluk('2b2433',.026,'kumas',1,.078)
    for a,c in((60,'6b4e2c'),(-50,'3f5a34'),(-95,'5a3a4a')): s.kese(a,s.bel+.01,.055,c)
    for y in 'LR': s.tup(y+' Forearm',y+' Hand',.0,1.0,[.012,.020,.045,.075],'2b2433','kumas',gen=.006)
    s.sapka([(.02,.30),(.16,.23),(.34,.15),(.62,.055),(.96,-.02),(1.06,-.07),(1.35,-.085),(1.95,-.10),(1.98,-.106),(1.4,-.10),(1.0,-.085)],'231d2a','yun',egim=(-10,4),nu=44,gen=.012,kat=7); s.sapka([(1.075,-.030),(1.10,-.036),(1.10,-.068),(1.07,-.074)],'5a7a2c','kumas',egim=(-10,4)); 
    asa2(s,'3a2c20',.98,-.75,'a8ff4a',5,.035); 
    for i in range(3): o=np.array([.05*(i-1),0,.03]); V,F=boru([[.03*(i-1),.80,.02],[.06*(i-1),.62,.03]],.002,4); s.elde(V,F,'keten','a89c80'); V,F=kure((.06*(i-1),.60,.03),(.016,.022,.016),9,7); s.elde(V,F,'et',['e0d6b8','8aa05a','d8cdb0'][i])
    g=lambda c,*_:ten((.60,.70,.47),.80,.30)(c); s.bitir(k,beden_boya('2f2836','2a2430','241c18',s,el=g),yuz=lambda h,P,N,M,s_:np.clip(np.where(((h[...,0]-h[...,2]>.09)&(h.mean(2)>.22))[...,None],g(h),h*[.55,.6,.5]),0,1),sac_renk=lambda c:gri(c,(.80,.86,.74),.85),son=gozisik('d8ff4a',120),dosya_lod=LOD,al=al('dur_asa','dur_asa','yur_asa','kos_f'),vur=KB_)
if k=='drowned':
    s=Kisi('Male_Adult_05','Sports_Male_01',irilik={'Forearm':1.06}); yogur(s,burun(s)+[.034,.030,-.030],(.014,.012,.016),(0,0,-.010),ayna=True); yogur(s,burun(s)+[.045,-.035,-.035],(.018,.026,.022),(-.008,0,-.012),ayna=True)
    s.etek(s.bel+.02,s.diz-.02,'3c4a40',.06,8,.022,tur='kumas',yir=.26); s.yelek(s.bel-.02,'5d6a68','pas',.018,yaka=.070,yum=22); s.kusak(s.bel+.02,.055,'2c2a20',toka='7a7a60',off=.034); omuzluk(s,'56625f','pas',.95,3); s.bileklik('4d5855',.25,.95,(.016,.013,.016),'pas'); s.konc('4d5855',t0=.10,off=(.022,.015,.012,.014),tur='pas'); s.kayis('2a2a1e',-1,.05,.036)
    for i in range(34): # yosun ve sazlar
        b=['Spine2','L UpperArm','R UpperArm','Head','Spine1','L Forearm','R Forearm'][i%7]; c=s.n(b)+r.normal(size=3)*[.09,.05,.08]+[0,.12 if b=='Head' else .03,0]; j=s.t.query(c)[1]; p=s.V[j]+bir(s.V[j]-s.n(b)*[1,0,1]-[0,s.V[j][1],0])*.03; L=r.uniform(.14,.42); t=np.linspace(0,1,8); P=p+np.stack([.03*sin(t*6+i),-L*t,.03*cos(t*5+i)+.02*t],1); V,F=boru(P,.011*(1-t*.7),5); s.parca(V*1,F,np.repeat(s.Wt[j][None],len(V),0),'et',['2f4a22','3f5a2a','55602c','28402c'][i%4])
    for i in range(16): j=r.integers(len(s.V)); 
    mizrak(s,1.05,-.72,'6f8078','pas','uclu',sap='3c3a2c'); T_=ten((.50,.66,.58),.72,.18); s.bitir(k,beden_boya('48524a','35403c','2a2c26',s,tenvar=False,kirli=.9,el=T_),yuz=lambda h,P,N,M,s_:np.clip(np.where((h.mean(2)>.20)[...,None],T_(h)*(1-.55*ss(fbm(P,22,3,3),.50,.66))[...,None],h*[.5,.62,.52]),0,1),son=gozisik('a8fff0',150),dosya_lod=LOD,al=al('dur_m','gard_2el','yur_yarali','kos_yarali'),vur=K2)
if k=='tuzheykel':
    s=Kisi('Business_Male_01','Sports_Male_01',irilik={'UpperArm':1.12,'Forearm':1.08,'Thigh':1.05}); s.etek(s.bel+.02,s.diz-.12,'b3bab7',.05,9,.022,tur='tas',yir=.10); s.yelek(s.bel-.02,'a9b0ae','tas',.018,yaka=.066,yum=18); s.kusak(s.bel+.02,.06,'8f9896',off=.034,tur='tas'); omuzluk(s,'b8c0be','tas',.95,3); s.konc('a9b0ae',t0=.08,off=(.024,.016,.012,.016),tur='tas'); s.bileklik('a9b0ae',.25,.95,(.016,.013,.016),'tas'); tuzt(s)
    for i in range(46):
        b=['L Clavicle','R Clavicle','Spine2','R Forearm','L Forearm','L UpperArm','R UpperArm','L Thigh','R Calf','Head'][i%10]; c=s.n(b)+r.normal(size=3)*[.10,.08,.10]; j=s.t.query(c)[1]; d_=bir(s.V[j]-c*[0,1,0]-[0,0,0]); d_=bir(d_*[1,0,1]+[0,.55,0]+r.normal(size=3)*.35); V,F=kristal(s.V[j]-d_*.02,s.V[j]+d_*r.uniform(.05,.15),r.uniform(.010,.026),6,i); s.parca(V,F,np.repeat(s.Wt[j][None],len(V),0),'tuz','c9d6d8',sert=True)
    kilic(s,.86,.034,'bfcfd2','tuz',bal='a9b0ae',kab='8f9896'); 
    def tas(c,P,N): n1,n2=fbm(P,9,4,3),fbm(P,40,3,6); ct=ss(np.abs(fbm(P,13,3,8)-.5),.018,.0); return kar(np.clip((c*[.45,.4,.15]).sum(2,keepdims=True)*.38+.30+.22*(n1-.5)[...,None]+.16*(n2-.5)[...,None],0,1)*[.97,1.,.99],renk('5d6a6c'),ct*.75)
    def bb(P,N,L,W,tn,ham): return tas(np.repeat((L/(np.median(L)+.05)*.6)[...,None],3,2),P,N),np.full(L.shape,40.)
    s.bitir(k,bb,yuz=lambda h,P,N,M,s_:tas(h*1.3,P,N),sac_renk=lambda c:c*0+.8,son=gozisik('9ff0ff',200),dosya_lod=LOD,al=al(),vur=K1)
if k in('skel','skelm'):
    from iskelet import iskelet
    buyu=k=='skelm'; s=Kisi('Male_Adult_05','Male_Adult_17')
    if not buyu: s.etek(s.bel+.0,s.diz-.02,'4a3a2c',.03,8,.022,tur='yun',yir=.30,off=-.02); s.kusak(s.bel+.00,.05,'33241a',toka='7a7468',off=-.005); omuzluk(s,'5b5e63','pas',.80,2); s.bileklik('4d5055',.40,.95,(-.004,-.006,-.004),'pas'); s.konc('4d5055',t0=.12,off=(-.006,-.012,-.010,-.006),tur='pas'); s.kayis('33241a',1,.045,-.012); s.sapka([(.03,.075),(.30,.048),(.72,.012),(1.0,-.035),(1.05,-.066),(1.08,-.070),(1.08,-.086),(1.0,-.085)],'62666b','pas'); burunluk(s); kilic(s,.76,.026,'8c9096','pas',bal='5e5a50'); kalkan(s,.27,'5a3f28','5b5e63',arma=1)
    else: s.etek(s.bel+.03,.05,'353a5e',.13,13,.034,arka=1.35,yir=.26); s.etek(s.bel+.02,s.diz+.05,'3a3f5e',.10,9,.024,.020,'kumas',yir=.22,tohum=5); s.kusak(s.bel+.02,.05,'5c4a2a',toka='9a8a5a',off=.012); s.omuz(.070,.235,'2b2e4a',gen=.012,kat=11); s.baslik('2b2e4a',ac=50); s.pelerin('2b2e4a',.18,1.15); [s.tup(y+' UpperArm',y+' Hand',.10,1.0,[.004,.004,.010,.030,.060],'353a5e','kumas',gen=.006) for y in 'LR'] if 0 else [s.tup(y+' Forearm',y+' Hand',-.05,.96,[.004,.012,.034,.060],'353a5e','kumas',gen=.006) for y in 'LR']; [s.tup(y+' UpperArm',y+' Forearm',.02,1.08,[.006,.004,.006,.008],'353a5e','kumas') for y in 'LR']; asa2(s,'4a4038',1.0,-.75,'7ab8ff',4,.02)
    P,F,W,no,at=iskelet(s.p0,1.,.9 if not buyu else .35); m=no[F].max(1)>0; H=s.p0[KI['Head']]
    if buyu: gov=~m&~(W[F][:,:,[0,1,2,KI['L Thigh'],KI['R Thigh'],KI['L Clavicle'],KI['R Clavicle'],KI['L UpperArm'],KI['R UpperArm']]].sum(2).max(1)>.5)&~((W[F][:,:,KI['Spine2']].max(1)>.5)); 
    else: gov=~m
    def par(F_,ad,B=1024):
        k_=np.unique(F_); mp=np.zeros(len(P),int); mp[k_]=np.arange(len(k_)); V=P[k_]; T,u=ac_uv(V,mp[F_],75,.004); ag=ayir(V,T,u,W[k_]); ag['n']=normal(ag['p'],ag['f'],ag['k']); tp,tn_,tk,M=texel(ag,B,no[k_][ag['k']][:,None].astype(float)); n1,n2,n3=fbm(tp,9,4,2),fbm(tp,45,3,4),gur(tp,260,1); ct=ss(np.abs(fbm(tp,30,3,8)-.5),.014,0.)
        C=renk('c9b58c')*(.62+.55*n1+.22*(n2-.5)+.14*(n3-.5))[...,None]; C=kar(C,renk('5a4424'),.75*ss(n2*.5+n1*.5,.36,.50)[...,None][...,0]*(1-ss(n1,.45,.62))); C=kar(C,renk('2c2012'),ct*.7); C=kar(C,renk('d9cda6')*(.7+.3*n2)[...,None],ss(tk[...,0],1.5,1.6)); 
        if ad=='bas': c0=H+[0,.085,.0]; ic=ss(np.linalg.norm((tp-c0)/[.058,.075,.085],axis=2),1.02,.86)*(tk[...,0]<1.5); C=kar(C,renk('0b0806'),ic)
        ag['p2']=1; return dict(p=ag['p'],f=ag['f'],u=ag['u'],w=ag['w'],im=Image.fromarray((doldur(C,M).clip(0,1)*255).astype('u1')))
    s.bas=par(F[m],'bas'); s.beden=par(F[gov],'beden'); s.sac=[]; s.ek_=[]; u=s.n('Head')
    # göz çukurlarında soğuk ışık
    V_=P[no==1]; on=V_[(np.abs(V_[:,0])<.05)]; 
    A_=np.load('/tmp/y/kem.npz'); 
    for sx in(1,-1):
        q=V_[(V_[:,1]>H[1]+.055)&(V_[:,1]<H[1]+.125)&(V_[:,0]*sx>.012)&(V_[:,0]*sx<.058)]; c=np.array([sx*.033,H[1]+.083,q[:,2].max()-.028]); V,F_=kure(c,(.0085,.0085,.0085),10,8); s.kati(V,F_,KI['Head'],'isik','7ac8ff' if buyu else 'ffb060')
    s.bitir(k,lambda P,N,L,W,tn,ham:(ham,np.full(L.shape,75.)),dosya_lod=BUY,al=al(*(('dur_asa','dur_asa','yur_asa') if buyu else ('dur_m','gard_kilic','yur_ziril' if 0 else 'yur_m')),'kos_m'),vur=KB_ if buyu else K1,kb=.003)
if k in('scout','guard','shaman','chief'):
    a,b,ir,bk=dict(scout=('Male_Adult_08','Male_Adult_17',{'UpperArm':.94,'Forearm':.98,'Hand':1.18,'Foot':1.15},1.22),guard=('Business_Male_04','Wood_Male_01',{'UpperArm':1.22,'Forearm':1.24,'Hand':1.2,'Spine2':1.08,'Spine1':1.08,'Spine':1.08,'Thigh':1.1,'Calf':1.1},1.16),shaman=('Male_Adult_05','Male_Adult_17',{'Hand':1.2,'Forearm':.95},1.24),chief=('Male_Adult_04','Sports_Male_01',{'UpperArm':1.45,'Forearm':1.45,'Hand':1.35,'Spine2':1.22,'Spine1':1.26,'Spine':1.28,'Pelvis':1.12,'Thigh':1.24,'Calf':1.22,'Clavicle':1.25,'Neck':1.3,'Foot':1.15},1.12))[k]
    s=Kisi(a,b,irilik=ir,sac=False); bn=burun(s); yogur(s,bn,(.020,.024,.026),(0,-.014,.040),.25); yogur(s,bn+[0,-.010,.022],(.014,.018,.018),(0,-.022,.010)); yogur(s,bn+[0,-.052,-.012],(.045,.016,.03),(0,-.004,.010),.30); yogur(s,bn+[0,-.095,-.022],(.040,.024,.03),(0,-.004,.018)); yogur(s,bn+[.033,.050,-.020],(.026,.012,.02),(0,-.004,.012),ayna=True); yogur(s,bn+[.052,.004,-.035],(.02,.018,.02),(.010,.004,.008),ayna=True); yogur(s,bn+[0,.12,-.05],(.08,.05,.06),(0,-.016,-.022)); bas_boy(s,bk,bk*.95); s.V[len(s.beden['p']):]=s.bas['p']; s.t=cKDTree(s.V)
    te=dict(scout='5f6f34',guard='556531',shaman='62703a',chief='4c5c2e')[k]; kulak(s,dict(scout=.21,guard=.17,shaman=.20,chief=.17)[k],te,.036,0,.22,.30)
    bn=burun(s); u,zc,rx,rz=s.kafa()
    for sx in(1,-1): V,F=boru(egri([sx*.020,bn[1]-.064,bn[2]-.034],[sx*.027,bn[1]-.026,bn[2]-.012],[sx*.006,0,.008],6),[.006,.0062,.005,.004,.0025,.0006],7); s.kati(V,F,KI['Head'],'boynuz','e0d6b4')
    if k=='scout': s.etek(s.bel+.02,s.diz+.14,'5a4328',.05,8,.018,tur='deri',yir=.16); s.yelek(s.bel-.02,'6b4a2c','deri',.012,v=.18); s.kusak(s.bel+.02,.05,'2e2014',off=.028); s.omuz(.074,.19,'6b5a40',gen=.016,kat=13,tur='kurk',off=.020); s.kayis('2e2014',-1,.035); s.bileklik('4a3220',.45,.95); s.konc('4a3220',t0=.45); s.sapka([(.05,.024),(.62,.018),(.96,-.014),(1.05,-.062),(1.03,-.074),(1.0,-.07)],'4a3220','deri'); s.kese(80,s.bel,.06,'5a3c22'); kilic(s,.38,.022,'9aa0a6','pas',bal='5e5a50',uc=.4); V,F=boru(egri([0,-.10,0],[.0,.16,0],[.03,0,0],7),.012,7); s.elde(V,F,'ahsap','4a3220','L')
    if k=='guard': s.etek(s.bel+.02,s.diz+.08,'4a3a28',.05,8,.018,tur='deri',yir=.14); s.yelek(s.bel-.02,'5f6468','pas',.018,yaka=.066,yum=26); s.kusak(s.bel+.02,.065,'2e2014',toka='7a7468',off=.036); omuzluk(s,'5b5e63','pas',1.05,3,3); s.bileklik('5b5e63',.25,.95,(.015,.012,.015),'pas'); s.konc('4d5055',t0=.12,off=(.022,.015,.012,.014),tur='pas'); s.sapka([(.03,.060),(.30,.040),(.72,.020),(1.02,-.03),(1.08,-.085),(1.14,-.105),(1.14,-.115),(1.0,-.105)],'5b5e63','pas'); topuz(s,.50,.075); kalkan(s,.34,'5a3f28','5b5e63',arma=1)
    if k=='shaman':
        s.etek(s.bel+.03,.12,'6a4a34',.11,11,.030,tur='yun',yir=.24); s.gizle(.18,s.bel-.04); s.etek(s.bel+.02,s.diz-.02,'8a7a54',.09,5,.018,.022,'keten',aci=(-34,34),nu=24,yir=.18,tohum=3); s.yelek(s.bel-.02,'6a4a34','yun',.012,v=.16); s.kusak(s.bel+.02,.05,'3a2818',off=.028); s.omuz(.074,.235,'7a6a50',gen=.018,kat=15,tur='kurk',off=.020); s.kese(70,s.bel,.06,'5a3c22'); s.kese(-75,s.bel,.05,'4a5a2c'); s.bileklik('3a2818',.4,.9)
        for i in range(9): a_=(i-4)*.26; V,F=boru(egri([sin(a_)*.115,s.n('Neck')[1]-.02-.08*cos(a_),s.n('Neck')[2]+.02+cos(a_)*.135],[sin(a_)*.125,s.n('Neck')[1]-.085-.08*cos(a_),s.n('Neck')[2]+.03+cos(a_)*.155],[0,0,.012],5),[.007,.007,.006,.004,.001],6); s.kati(V,F,KI['Spine2'],'boynuz','e0d6b4')
        s.sapka([(1.055,-.050),(1.08,-.056),(1.08,-.082),(1.05,-.088)],'8c2f22','kumas')
        for i in range(9): a_=np.radians(-90+i*22.5)+pi; o=np.array([sin(a_)*(rx+.012),u-.066,zc+cos(a_)*(rz+.012)]); d=bir([sin(a_)*.55,1.,cos(a_)*.55]); t=np.linspace(0,1,7); V=[];L=.22+.05*cos((i-4)*.6); w_=np.sin(np.clip(t*1.05+.05,0,1)*pi)**.7*.020; sd=bir(np.cross(d,[sin(a_),0,cos(a_)])); X=np.stack([o+np.outer(t*L,d)-np.outer(w_,sd),o+np.outer(t*L,d)+np.array([sin(a_),0,cos(a_)])*.004,o+np.outer(t*L,d)+np.outer(w_,sd),o+np.outer(t*L,d)-np.array([sin(a_),0,cos(a_)])*.004],1); s._izg(X[::-1],'keten',['b83a2a','d8cdb0','3f6a4a'][i%3],np.eye(22)[np.full(28,KI['Head'])],True)
        asa2(s,'5a4028',.92,-.70,'7dff9a',4,.03); V,F=kure((0,.80,.03),(.035,.045,.040),12,9); s.elde(V,F,'boynuz','e0d6b4')
    if k=='chief':
        s.etek(s.bel+.02,s.diz-.05,'5a3a28',.06,9,.024,tur='deri',yir=.16); s.etek(s.bel+.01,s.diz-.14,'7c2a20',.05,3,.014,.030,'kumas',aci=(-22,22),nu=18,yir=.10,tohum=3); s.kusak(s.bel+.03,.13,'33231a',toka='b08a3c',off=.034); s.omuz(.085,.29,'5a4a3a',gen=.018,kat=17,tur='kurk',off=.026); omuzluk(s,'5b5e63','pas',1.30,3,3); s.bileklik('5b5e63',.20,.96,(.018,.014,.018),'pas'); s.konc('4a3220',t0=.10,kivrik='6a5a44'); s.kayis('33231a',1,.06); s.pelerin('5a1f1a',.34,1.2)
        th=np.linspace(0,2*pi,41); 
        for i in range(8): a_=i*pi/4; o=np.array([sin(a_)*(rx+.012),u-.055,zc+cos(a_)*(rz+.012)]); V,F=boru([o,o+[sin(a_)*.012,.085+.03*(i%2),cos(a_)*.012]],[.018,.001],6); s.kati(V,F,KI['Head'],'metal','b08a3c')
        V,F=boru(np.stack([sin(th)*(rx+.013),np.full(41,u-.060),cos(th)*(rz+.013)+zc],1),.014,8,False); s.kati(V,F,KI['Head'],'metal','b08a3c'); balta(s,.78,1.55,'8f949a','pas',True)
        for i in range(3): V,F=kure(s.n('Spine2')+[(i-1)*.085,-.13-.02*(i!=1),.215],(.030,.036,.030),10,8); s.kati(V,F,KI['Spine2'],'boynuz','d8ceb0')
    q=renk(te); T_=lambda c,P=None,*_:(lambda L:np.clip(q*(L/(np.median(L[L>.15])+.02))[...,None]**.9*(1.0 if P is None else (.82+.36*fbm(P,16,3,4))[...,None])*(1 if P is None else (1-.45*ss(fbm(P,38,3,7),.60,.70))[...,None]),0,1))((c*[.45,.4,.15]).sum(2))
    def yz(h,P,N,M,s_): sac=(h.mean(2)<.24)&(P[...,1]>burun(s)[1]-.0); kir=(h[...,0]>h[...,1]*1.75)&(h.mean(2)<.42); o=T_(h,P); o=np.where(kir[...,None],h*[.7,.75,.55],o); return np.where((sac)[...,None],o*.75,o)
    s.bitir(k,beden_boya('6a5a40' if k!='chief' else te,'4a3a28','33241a',s,el=lambda c,P,N:T_(c,P),kirli=.6,kolten=.20 if k!='shaman' else 9.),yuz=yz,son=gozisik('ffd23a',120),dosya_lod=BUY if k=='chief' else LOD,al=al(*dict(scout=('dur_sin','gard_sin','yur_sin','kos_sin'),guard=('dur_agir','gard_kilic','yur_kabadayi','kos_m'),shaman=('dur_asa','dur_asa','yur_asa','kos_sin'),chief=('dur_agir','gard_2el','yur_agir','kos_agir'))[k]),vur=dict(scout={**K1,'shoot':[['firlat',.38,.49,1]]},guard=K1,shaman=KB_,chief=K2)[k])
def parla(guc,bol=(0,1),once=None):
    def f(ag,im,s):
        if once: ag,im=once(ag,im,s)
        x=ag['x']; m=np.isin(ag['bol'],bol)&(x[:,2]<guc); x[m,2]=guc; return ag,im
    return f
def kordoku(ana,cat,guc=1.,f=11,ince=.030):
    """kömürleşmiş deri, çatlaklarından kor görünür"""
    A,C_=renk(ana),renk(cat)
    def g(c,P,N):
        L=(c*[.45,.4,.15]).sum(2); L=L/(np.median(L[L>.1])+.02); n1,n2=fbm(P,f,4,3),fbm(P,f*4,3,6); m=ss(np.abs(n1-.5),ince,.0)*ss(n2,.30,.5); o=A*(np.clip(L,.3,1.7)*(.65+.5*n2))[...,None]; o=kar(o,C_*.45,ss(np.abs(n1-.5),ince*3,.0)*.5); return np.clip(kar(o,C_,m*guc),0,1)
    return g
def kanat(s,renk_z='3a1a16',renk_k='2a1614',boy=.62,yuk=.0):
    for sx in(1,-1):
        o=s.n('Spine2')+[sx*.055,.02+yuk,-.12]; el=o+np.array([sx*.30,.34,-.14])*boy/.62; uc=[el+np.array(q)*[sx,1,1]*boy/.62 for q in([.46,.10,-.06],[.44,-.20,-.10],[.30,-.44,-.12],[.08,-.56,-.10])]; kk=[o]+[el]*0
        W=lambda V:np.eye(22)[np.full(len(V),KI['Spine2'])]*.55+np.eye(22)[np.full(len(V),KI[('L' if sx>0 else 'R')+' Clavicle'])]*.45
        V,F=boru(egri(o,el,[0,.06,-.05],8),np.linspace(.026,.017,8),8); s.parca(V,F,W(V),'et',renk_k); eg=[]
        for i,u_ in enumerate(uc): c=egri(el,u_,np.array([sx*.05,.05,-.02])*(1-.2*i),10); eg.append(c); V,F=boru(c,np.linspace(.014,.003,10),7); s.parca(V,F,W(V),'et',renk_k)
        V,F=boru([el,el+[sx*.01,.10,.02]],[.012,.001],6); s.parca(V,F,W(V),'boynuz','1c1512'); eg.append(egri(el,o+np.array([sx*.02,-.30,.02]),[sx*.06,-.05,-.05],10))
        for a,b in zip(eg[:-1],eg[1:]):
            t=np.linspace(0,1,8); X=np.array([[a[i]*(1-q)+b[i]*q+(a[0]-(a[i]+b[i])/2)*.30*sin(pi*q)*(i/9)**2+np.array([0,0,-.022])*sin(pi*q)*(i/9) for q in t] for i in range(10)]); 
            for sr in(1,-1): Y=X+np.array([0,0,.0015*sr]); s._izg(Y if sr*sx>0 else Y[:,::-1],'et',renk_z,W(X.reshape(-1,3)),False,np.repeat(sin(t*pi)[None],10,0))
def zirhli(s,ana,tur,b=1.,kat=4,diken=0,kemer='2a1c14',toka='7a6a40'):
    s.yelek(s.bel-.02,ana,tur,.022*b,yaka=.056,yum=20); s.ayak(ana,tur,.016); omuzluk(s,ana,tur,b,kat,diken); s.bileklik(ana,.12,.98,(.020*b,.014*b,.018*b,.030*b),tur); s.konc(ana,t0=.02,off=(.026*b,.020,.014,.018,.024),tur=tur); [s.tup(y+' UpperArm',y+' Forearm',.35,.98,[.014,.012,.020],ana,tur) for y in 'LR']; [s.tup(y+' Thigh',y+' Calf',.30,1.02,[.016,.014,.022],ana,tur) for y in 'LR']; s.kusak(s.bel+.02,.075,kemer,toka=toka,off=.042)
    for a0,a1 in((-62,-6),(6,62),(70,118),(-118,-70)): s.etek(s.bel+.005,s.diz+.20 if abs(a0)<65 and abs(a1)<65 else s.diz+.24,ana,.06*b,2,.004,.040,tur,aci=(a0,a1),nu=14,nv=7)
    for y in 'LR': V,F=kure(s.n(y+' Calf')+[0,.0,.045],(.062*b,.070*b,.050*b),12,8); s.kati(V,F,KI[y+' Calf'],tur,ana)
if k=='imp':
    s=Kisi('Sports_Male_01',irilik={'Hand':1.25,'Foot':1.2,'UpperArm':1.05}); bn=burun(s); yogur(s,bn,(.018,.020,.022),(0,-.006,.012)); yogur(s,bn+[.034,.046,-.020],(.026,.012,.02),(0,-.004,.014),ayna=True); yogur(s,bn+[0,-.090,-.022],(.030,.022,.03),(0,-.012,.020)); yogur(s,bn+[.046,.004,-.035],(.02,.018,.02),(.006,.004,.006),ayna=True); bas_boy(s,1.10,1.06); kulak(s,.15,'4a1d16',.026,.0,.35,.45); bn=burun(s); u,zc,rx,rz=s.kafa()
    boynuz(s,[rx*.55,u-.035,zc+rz*.45],(.45,.75,.30),.20,.024,(.18,.10,-.55)); kanat(s); t=np.linspace(0,1,18); P=np.stack([.10*sin(t*5),s.bel-.12-.62*t+.42*t**3,-.10-.55*t**.8],1); V,F=boru(P,np.r_[.034*(1-t[:-1]*.72),.008],9); s.kati(V,F,0,'et','4a1d16'); V,F=agiz(.13,[.012,.040,.030],.010,.8,0,0,7); M=R.from_euler('x',-62,degrees=True); s.kati(M.apply(V)+P[-1]-[0,.01,0],F,0,'boynuz','1c1512')
    s.etek(s.bel+.0,s.diz+.14,'2a1712',.04,8,.018,tur='deri',yir=.20); s.kusak(s.bel+.0,.05,'33201a',toka='8a6a30',off=.026); s.bileklik('33201a',.55,.92); s.konc('33201a',t0=.45)
    for y in 'LR': # pençeler
        o,M=tutus(s.p0,1.,y,.17); 
        for i in range(4): V,F=boru([[0,(i-1.5)*.020,0],[.030,(i-1.5)*.023,.006],[.055,(i-1.5)*.025,.022]],[.0085,.006,.0008],6); s.kati(V@M.T+o,F,KI[y+' Hand'],'boynuz','1c1512')
    g=kordoku('5a2419','ff8a2a',1.,9,.018); g2=lambda P,N,L,W,tn,ham:(g(ham,P,N)*np.where(P[...,1:2]<s.bel,.55,1.),np.full(L.shape,60.)); s.bitir(k,g2,yuz=lambda h,P,N,M,s_:np.where((h.mean(2)>.0)[...,None],g(h,P,N),h),son=parla(70,(0,1),gozisik('ffe05a',200)),dosya_lod=LOD,al=al('dur_sin','gard_yum','yur_sin','kos_sin'),vur={**KC,'shoot':[['firlat',.38,.49,1]]})
if k=='shadow':
    s=Kisi('Male_Adult_10','Male_Adult_17'); s.etek(s.bel+.02,s.diz-.14,'1d1a2a',.09,10,.028,tur='kumas',yir=.30,arka=1.3); s.yelek(s.bel-.02,'26213a','kara',.013,yaka=.066); s.kusak(s.bel+.03,.09,'3a2c5a',off=.030,tur='kumas'); s.pelerin('17151f',.30,1.15); s.omuz(.072,.225,'1d1a2a',gen=.010,kat=11); s.baslik('17151f',ac=46,off=.026); s.boyunluk('2a2440',.032,'kumas',2,.078,yuk=.035); s.kayis('3a2c5a',1,.035,.030); s.kayis('3a2c5a',-1,.035,.030); s.bileklik('26213a',.20,.98,tur='kara'); s.konc('1d1a2a',t0=.05); omuzluk(s,'26213a','kara',.72,2)
    for y in 'LR': kilic(s,.42,.022,'6a5aa8','kara',y,bal='4a3f78',kab='17151f',uc=.45,gen=.05,kav=.05)
    dk=lambda c,*_:np.repeat((c*[.45,.4,.15]).sum(2,keepdims=True),3,2)*np.array([.26,.22,.38]); s.bitir(k,beden_boya('1d1a2a','191724','121018',s,tenvar=False,el=dk,eldiven='1a1722'),yuz=lambda h,P,N,M,s_:dk(h),son=gozisik('9a5aff',150),dosya_lod=LOD,al=al('dur_sin','gard_sin','yur_sin','kos_sin'),vur=KC)
if k in('lord','echo','cehennem'):
    ana,tur,isk,goz=dict(lord=('3a2f2c','kor','ff8a2a','ffb040'),echo=('2f2a44','kara','b07aff','c89aff'),cehennem=('33211d','kor','ff6a1a','ffd060'))[k]; b=dict(lord=1.10,echo=1.0,cehennem=1.22)[k]
    s=Kisi('Sports_Male_01',irilik={'UpperArm':1.2*b,'Forearm':1.2*b,'Hand':1.2,'Spine2':1.12*b,'Spine1':1.08*b,'Clavicle':1.1*b,'Thigh':1.12*b,'Calf':1.12*b,'Foot':1.15},sac=False); s.etek(s.bel+.02,s.diz-.10,dict(lord='4a1712',echo='251c3c',cehennem='3a120e')[k],.07,9,.024,tur='kumas',yir=.24)
    zirhli(s,ana,tur,b,4,dict(lord=3,echo=2,cehennem=5)[k]); s.pelerin(dict(lord='5a1712',echo='2a1f4a',cehennem='2a100c')[k],.10,1.25); migfer(s,ana,tur,goz,1.25,.02 if k!='echo' else .05); u,zc,rx,rz=s.kafa()
    if k=='lord': boynuz(s,[rx*.92,u-.075,zc+.01],(1.,.10,.0),.44,.044,(-.10,1.05,.25),'2a2320'); boynuz(s,[rx*.5,u-.005,zc+rz*.7],(.25,.8,.5),.14,.020,(0,.3,-.3),'2a2320')
    if k=='echo':
        for i,(a,h) in enumerate(((.95,.40),(.72,.30),(.42,.24))): boynuz(s,[rx*a,u-.06+.03*(i>0)+.02*(i>1),zc+.02+.045*i],(.55-.2*i,1.,-.20+.18*i),h,.026-.004*i,(.05,.35,-.25),'4a4366','boynuz')
    if k=='cehennem': boynuz(s,[rx*.95,u-.06,zc-.01],(1.,.35,-.25),.40,.052,(-.15,-.9,1.05),'241a17'); boynuz(s,[rx*.55,u-.0,zc-.01],(.35,1.,-.15),.34,.036,(.1,.1,-.55),'241a17'); [s.kati(*boru(egri(s.n('Spine2')+[x,.10-.09*i,-.17],s.n('Spine2')+[x*1.6,.24-.09*i,-.36+.03*i],[0,-.03,0],7),np.linspace(.030,.001,7),7),KI['Spine2'],'boynuz','241a17') for i in range(3) for x in(-.07,.07)]
    # göğüs koru
    c=s.n('Spine2')+[0,-.03,.0]; h=s.hal(c[1],off=.03); zz=np.interp(0,h[0],h[1])+h[2]; V,F=kristal([0,c[1]-.055,zz],[0,c[1]+.055,zz],.034,8,3); s.kati(V,F,KI['Spine2'],'isik',isk,sert=True); th=np.linspace(0,2*pi,25); V,F=boru(np.stack([sin(th)*.052,c[1]+cos(th)*.066,np.full(25,zz-.004)],1),.010,7,False); s.kati(V,F,KI['Spine2'],tur,np.asarray(renk(ana))*1.5)
    if k=='cehennem': mizrak(s,1.05,-.80,ana,tur,'tek',sap='1c1412'); balta(s,1.02,1.75,'4a2c22',tur,False,sap='1c1412',alt=-.80); P,F=agiz(.30,[.03,.045,.03],.012,.8,0,1.0,8); s.elde(P,F,'isik',isk,sert=True)
    else:
        kilic(s,1.18,[.050,.046,.056,.050],dict(lord='4a3a34',echo='4f4878')[k],tur,bal=ana,kab='1c1412',gen=.16,kal=.013,uc=.22); P,F=agiz(1.0,.012,.0155,.3,0,.12,9); s.elde(P,F,'isik',isk,sert=True)
    bb=lambda P,N,L,W,tn,ham:((renk('1c1716')*(.7+.6*fbm(P,12,3))[...,None]),np.full(L.shape,45.)); s.bitir(k,bb,yuz=lambda h,P,N,M,s_:h*.05,son=parla(dict(lord=75,echo=0,cehennem=90)[k],(len(('bas','beden')),)) if tur=='kor' else None,dosya_lod=(18000,5400,2000),al=al('dur_agir','gard_2el',dict(lord='yur_agir',echo='yur_m',cehennem='yur_agir')[k],dict(lord='kos_agir',echo='kos_m',cehennem='kos_agir')[k]),vur=K2)
if k=='cantas':
    s=Kisi('Male_Adult_05','Sports_Male_01',irilik={'UpperArm':1.4,'Forearm':1.4,'Hand':1.25,'Spine2':1.22,'Spine1':1.25,'Spine':1.25,'Pelvis':1.12,'Clavicle':1.2,'Thigh':1.2,'Calf':1.2,'Foot':1.15}); s.etek(s.bel+.03,s.diz-.16,'1f3236',.10,9,.024,arka=1.3,aci=(34,326),nu=60,yir=.24); s.etek(s.bel+.02,s.diz-.02,'3a4640',.05,8,.018,yir=.24); s.yelek(s.bel-.02,'4d5f5e','pas',.024,yaka=.060,yum=22); omuzluk(s,'56666a','pas',1.25,4,0); s.bileklik('4d5f5e',.15,.96,(.020,.015,.020),'pas'); s.konc('2a2622',t0=.05); s.ayak('2a2622'); s.kusak(s.bel+.03,.11,'2c2a20',toka='a88a40',off=.040); s.kayis('2c2a20',1,.06,.044); s.kayis('2c2a20',-1,.06,.044); s.boyunluk('1f3236',.034,'kumas',2,.090)
    u,zc,rx,rz=s.kafa(); X=[]; nu=60; th=np.arange(nu)*2*pi/nu
    for i,(kk,y,kal) in enumerate([(.05,.070,0),(.55,.066,0),(.92,.036,0),(1.03,-.025,0),(1.05,-.062,0),(1.5,-.05,.5),(1.95,-.01,1.),(1.98,-.014,1.),(1.5,-.062,.5),(1.03,-.075,0)]):
        uc=np.abs(sin(th))**1.6; kk2=1+(kk-1)*(1-.55*(1-uc)) if kk>1 else kk; X.append(np.stack([sin(th)*(rx+.014)*kk2,np.full(nu,y)+kal*.125*(1-uc),cos(th)*(rz+.014)*kk2],1))
    s._izg(np.array(X)+[0,u-.012,zc],'yun','1c2426',np.eye(22)[np.full(10*nu,KI['Head'])],True); V,F=boru(X[6]+[0,u-.012,zc],.006,5,False); s.kati(V,F,KI['Head'],'pas','a88a40')
    # sırtındaki çan
    o=s.n('Spine2')+[0,.10,-.40]; pr=[(.02,.23),(.07,.225),(.10,.19),(.115,.10),(.135,-.02),(.175,-.13),(.205,-.17),(.200,-.185),(.175,-.17),(.12,-.05),(.09,.10)]; n_=36; th=np.arange(n_)*2*pi/n_; X=np.array([np.stack([sin(th)*q[0]*1.25,np.full(n_,q[1]*1.3),cos(th)*q[0]*1.25],1) for q in pr])+o; s._izg(X,'pas','a8843a',np.eye(22)[np.full(len(pr)*n_,KI['Spine2'])],True,None,.01); V,F=boru([o+[0,.10,0],o+[0,-.20,0],o+[0,-.25,0],o+[0,-.29,0]],[.010,.012,.040,.012],10); s.kati(V,F,KI['Spine2'],'pas','5a5a50')
    for x in(-.19,.19): V,F=boru([o+[x,.36,.0],o+[x*.9,.20,.24]],.020,7); s.kati(V,F,KI['Spine2'],'ahsap','3a2c20')
    V,F=boru([o+[-.30,.36,0],o+[.30,.36,0]],.026,8); s.kati(V,F,KI['Spine2'],'ahsap','3a2c20'); V,F=boru([o+[0,.28,0],o+[0,.37,0]],.030,8); s.kati(V,F,KI['Spine2'],'pas','5a5a50')
    # çapa
    V,F=boru([[0,-.35,0],[0,.3,0],[0,.98,0]],[.024,.026,.030],10); s.elde(V,F,'pas','5c6a6a'); q=np.linspace(-1,1,15); V,F=boru(np.stack([.30*sin(q*1.35),1.0-.30*(1-cos(q*1.35))*1.0,0*q],1),.030*(1-.45*np.abs(q)),8); s.elde(V,F,'pas','5c6a6a')
    for sx in(1,-1): c_=np.array([sx*.30*sin(1.35),1.0-.30*(1-cos(1.35)),0]); P,F=agiz(.17,[.016,.050,.030],.016,.75,0,-.05,7); s.elde(R.from_euler('z',-sx*20,degrees=True).apply(P)+c_-[sx*.02,.09,0],F,'pas','6f7d7c',sert=True)
    V,F=boru([[-.17,-.10,0],[.17,-.10,0]],.018,8); s.elde(V+[0,.36,0],F,'pas','5c6a6a')
    for i in range(30): j=r.integers(len(s.beden['p'])); p=s.beden['p'][j]; L=r.uniform(.12,.36); t=np.linspace(0,1,8); q=bir(p*[1,0,1]+[1e-3,0,0]); 
    T_=ten((.50,.66,.58),.70,.15); s.bitir(k,beden_boya('48524a','2c3432','241f1a',s,el=T_,tenvar=False,kirli=.9,kolten=.2),yuz=lambda h,P,N,M,s_:np.clip(np.where((h.mean(2)>.20)[...,None],T_(h)*(1-.55*ss(fbm(P,22,3,3),.50,.66))[...,None],h*[.5,.62,.52]),0,1),son=gozisik('7ff0ea',220),dosya_lod=(17000,5000,1900),al=al('dur_agir','gard_2el','yur_agir','kos_agir'),vur=K2)
