import sys; k=sys.argv[1]; from insanla import *
KY='/tmp/kay/cc0-monsters/files/grab3d/'; T={'golem':('stone-golem/rigged/stone-golem-rigged.glb',30000),'iceg':('stone-golem/rigged/stone-golem-rigged.glb',30000),'warden':('stone-golem/rigged/stone-golem-rigged.glb',36000)}[k]
g=glb(KY+T[0]); g['W']=al22(g['W'],g['ad']); p0=np.array([g['p0'][g['ad'].index(MIX[b])] for b in KB]); boy={'golem':1.92,'iceg':2.05,'warden':2.08}[k]; s=boy/np.ptp(g['P'][:,1]); g['P']=g['P']*s; p0=p0*s; r=np.random.default_rng(3); B=2048 if k=='warden' else 1024
P,F,U,W=indir(g,T[1]); P,n,q=poza(P,W,p0,uclar={y+' Hand':p0[KI[y+' Hand']]-p0[KI[y+' Forearm']] for y in 'LR'},govde=False)
if k=='iceg': P=irilt(P,W,n,{'Forearm':1.28,'Hand':1.22,'UpperArm':1.08,'Head':.92,'Calf':1.08})
if k=='warden': P=irilt(P,W,n,{'Forearm':1.14,'Hand':1.08,'Spine2':1.06,'Clavicle':1.10,'Head':.95,'Thigh':1.05})
ag=agyap(P,F,U,W); a=kabart(g['renk'],g['nor'],2048 if k=='warden' else 1024)
if k=='golem':
    a=renkle(a,(1.02,1.0,.95),1.08,.95); h=a-0; tq=(h[...,2]>h[...,0]*1.25)&(h[...,1]>h[...,0]*1.2)&(h[...,1]>.25); tq=nd.binary_opening(tq,iterations=2); print('taş ışığı',tq.sum()); im=Image.fromarray((a*255).astype('u1')); m=np.asarray(Image.fromarray((nd.binary_dilation(tq,iterations=3)*255).astype('u1')),float); v=renkli(np.repeat(m[...,None],3,2),ag)[:,0]>100; print('ışıklı köşe',v.sum(),ag['p'][v].mean(0) if v.any() else '')
    ag['x'][:,1]=58; ag['x'][v,2]=230; ag['x'][v,1]=200; S,pal=doku(im,ag,1024,0,[renk('7dffe0'),renk('4d5a2a'),renk('6f7f3a')]); ag0=dict(ag)
    # kristal damarlar: omuz, sırt; yosun tutamları
    for b,nn,b_ in((KI['L UpperArm'],7,.20),(KI['R UpperArm'],7,.20),(KI['Spine2'],8,.24)):
        for i in range(nn):
            c=n[b]+r.normal(size=3)*[.10,.03,.09]+[0,.4,-.12 if b==KI['Spine2'] else 0]; j=np.argmin(((ag0['p']-c)**2).sum(1)); pp,no=ag0['p'][j],ag0['n'][j]; dy=bir(no*.6+[0,.9,-.25]+r.normal(size=3)*.35); V,Fk=kristal(pp-dy*.03,pp+dy*b_*r.uniform(.45,1.1),r.uniform(.016,.034),6,i); ag=ekle(ag,V,Fk,pal[0],ag0['w'][j],(240,235,120,0),True)
    ag['akis']=lambda P,n_:np.tile([0,-1.,.1],(len(P),1)); rk=renkli(S,ag0); ys=(rk[:,1]>rk[:,2]*1.25); print('yosun',ys.mean()); t=cKDTree(ag0['p'])
    ag=tutam(ag,lambda p,n_:ys[t.query(p)[1]]*1.*(n_[:,1]>-.3),lambda p:.055+0*p[:,0],.008,.7,900,3)
    al=dict(dur='dur_agir',gard='gard_yum',yur='yur_agir',kos='kos_agir',kukre='kizgin',yere='olum3',olum='olum3',olum2='olum2')
    vur=dict(stab=[['yumruk',.29,.36,1],['kros',.13,.21,1]],lunge=[['yumruk',.29,.36,1]],slam=[['yarma2',.38,.51,1]],sweep=[['savur2',.1,.3,1]],shoot=[['firlat',.38,.49,1]],cast=[['yarma2',.38,.51,1]],x=[['yumruk',.29,.36,1]])
    ek=[[KI['L UpperArm'],0,0,1,.24],[KI['R UpperArm'],0,0,1,-.24]]; H=dict(kb=.012,lod=(15000,4200,1700),ek=ek,al=al,vur=vur)
else:
    war=k=='warden'; B=2048 if war else 1024; tq=(a[...,2]>a[...,0]*1.25)&(a[...,1]>a[...,0]*1.2)&(a[...,1]>.25); tq=nd.binary_opening(tq,iterations=2); L_=a.mean(2); ysn=ss((np.maximum(a[...,0],a[...,1])-a[...,2])/(L_+.05),.28,.62); koyu,ac_=(renk('2c4c66'),renk('a9cfe4')) if not war else (renk('1a2f4c'),renk('7fa9cf')); bz=kar(koyu*.55,kar(koyu,ac_,ss(L_,.22,.62)),ss(L_,.03,.26)); kr=renk('d6eafc')*(.60+.75*L_[...,None]).clip(0,1.05); a=kar(bz,kr,ysn); a=kar(a,renk('9ff2ff'),nd.gaussian_filter(tq*1.,1.5)); m_=np.asarray(Image.fromarray((nd.binary_dilation(tq,iterations=3)*255).astype('u1')),float); vv=renkli(np.repeat(m_[...,None],3,2),ag)[:,0]>100; im=Image.fromarray((a.clip(0,1)*255).astype('u1')); S,pal=doku(im,ag,B,.05,[renk('bfefff'),renk('e9fbff'),renk('5a7f9a'),renk('8a7b66'),renk('2b3440'),renk('ff5a3a') if war else renk('7fe8ff')]); ag['x'][:,1]=150; ag['x'][vv,1:3]=(220,230); ag0=dict(ag); ICE=(240,238,42,0); kt=(n[0,1]-n[KI['L Foot'],1])/KALCA
    print('baş',n[KI['Head']],'üst',P[:,1].max()); hd=n[KI['Head']]
    # çene, kol ve bel altından sarkan buz sarkıtları
    for i in range(46 if war else 34):
        w_=r.integers(3); c=(hd+[r.normal()*.10,-.06,.22]) if w_==0 else n[KI['LR'[r.integers(2)]+' Forearm']]*.5+n[KI['LR'[r.integers(2)]+' Forearm']]*.5+r.normal(size=3)*[.06,.10,.10]+[0,-.12,0] if w_==1 else n[0]+[r.normal()*.18,-.06,(-1)**i*.22]; p_,no,w=yuzde(ag0,c); V,Fk=boru(np.array([p_-no*.02+[0,.02,0],p_+[0,-.05,0]+no*.01,p_+[0,-r.uniform(.10,.24 if w_ else .30),0]+no*.01]),np.array([.020,.014,.001])*(1.3 if w_==0 else 1),6); ag=ekle(ag,V,Fk,pal[i%2],w,(235,240,25,0))
    if war: # omuz kürkü
        ag['akis']=lambda P_,n_:np.c_[P_[:,0]*.9,-.75+0*P_[:,0],P_[:,2]*1.1-.15]; ag['x'][:,3]=0; m0=len(ag['p']); ag=tutam(ag,lambda p,n_:((np.linalg.norm((p-n[KI['Neck']]-[0,-.02,-.02])/[.62,.17,.42],axis=1)<1.)&(n_[:,1]>.0))*1.,lambda p:.20+.05*np.abs(p[:,0]),.026,.95,2600,4); ag['u'][m0:]=pal[4]; ag['x'][m0:,3]=230; ag['kn'][m0:]=0 if 'kn' in ag else 0
    for y,sx in(('L',1),('R',-1)): # omuz kristalleri, önkol buzları
        ag=dikenler(ag,ag0,n[KI[y+' UpperArm']]+[sx*.06,.22,-.02],[.09,.02,.09],12 if war else 9,.34 if war else .24,.045 if war else .034,pal[:2],ICE,(sx*.45,.9,-.1),r,kris=True); f0,f1=n[KI[y+' Forearm']],n[KI[y+' Hand']]
        for i in range(9 if war else 7): t_=r.uniform(.15,.85); ag=dikenler(ag,ag0,f0*(1-t_)+f1*t_+[sx*.12,.10,-.06],[.03,.03,.03],1,.20,.030,pal[:2],ICE,(sx*.6,.35,-.5),r,kris=True)
    ag=dikenler(ag,ag0,n[KI['Spine2']]+[0,.12,-.4],[.16,.14,.02],16 if war else 9,.36 if war else .22,.042,pal[:2],ICE,(0,.85,-.5),r,kris=True)
    for sx in(-1,1): # boynuzlar
        b=.50 if war else .22; p_,no,w=yuzde(ag0,hd+[sx*.14,.17,.0]); e=CubicSpline([0,.35,.7,1],np.array([p_-no*.04,p_+np.array([sx*.55,.12,-.05])*b,p_+np.array([sx*.80,.55,.12])*b,p_+np.array([sx*.62,1.05,.40])*b]))(np.linspace(0,1,18)); rr=np.linspace(1,.05,18)**.8*b*.16*(1+.10*np.sin(np.arange(18)*2.4)); V,Fk=boru(e,rr,10); ag=ekle(ag,V,Fk,pal[3],w,(235,120,0,0))
    if war: # buz tacı, göğüs zırhı ve çekiç
        for i in range(9): th=np.radians(-80+20*i); p_,no,w=yuzde(ag0,hd+[np.sin(th)*.2,.26,np.cos(th)*.2]); V,Fk=kristal(p_-[0,.05,0],p_+np.array([np.sin(th)*.10,.20+.13*(i%2==0),np.cos(th)*.08]),.026,6,i); ag=ekle(ag,V,Fk,pal[i%2],KI['Head'],(245,240,90,0),True)
        kg=kt; sap=[]; V,Fk=boru(np.array([[0,-.55,0],[0,.2,0],[0,1.05,0]])*kg,np.array([.030,.026,.030])*kg,10); ag=ekle(ag,takili(V,n,kg),Fk,pal[4],KI['R Hand'],(235,120,0,60))
        for yy in(-.5,-.28,.22,.42,.62): V,Fk=boru(np.array([[0,yy,0],[0,yy+.035,0]])*kg,.040*kg,10); ag=ekle(ag,takili(V,n,kg),Fk,pal[2],KI['R Hand'],(235,170,0,90))
        for i in range(16): # çekiç başı: buz kütlesi
            c=np.array([r.uniform(-.17,.17),r.uniform(.86,1.10),r.uniform(-.06,.06)])*kg; dy=bir([np.sign(c[0]) if abs(c[0])>.04 else r.normal(),r.normal()*.35,r.normal()*.35]); V,Fk=kristal(c-dy*.16*kg,c+dy*r.uniform(.10,.20)*kg,r.uniform(.07,.10)*kg,6,i+50); ag=ekle(ag,takili(V,n,kg),Fk,pal[i%2],KI['R Hand'],(230,238,30,0),True)
        for sx in(-1,1): V,Fk=boru(np.array([[sx*.05,.98,0],[sx*.09,.98,0]])*kg,.135*kg,8); ag=ekle(ag,takili(V,n,kg),Fk,pal[4],KI['R Hand'],(235,170,0,90),True)
        for i in range(13): # göğüs buz plakaları
            sx=(-1)**i; c=n[KI['Spine2']]+[sx*r.uniform(.04,.20),r.uniform(-.34,.06),.5]; p_,no,w=yuzde(ag0,c); dy=bir(no*.55+[sx*.25,.75,0]); V,Fk=kristal(p_-dy*.10,p_+dy*.16,.075,6,i+90); ag=ekle(ag,V,Fk,pal[i%2],w,(235,238,20,0),True)
    al=dict(dur='dur_agir',gard='gard_yum',yur='yur_agir',kos='kos_agir',kukre='kizgin',yere='olum3',olum='olum3',olum2='olum2')
    vur=dict(stab=[['yumruk',.29,.36,1],['kros',.13,.21,1]],lunge=[['yumruk',.29,.36,1]],slam=[['yarma2',.38,.51,1]],sweep=[['savur2',.1,.3,1]],shoot=[['firlat',.38,.49,1]],cast=[['yarma2',.38,.51,1]],x=[['yumruk',.29,.36,1]])
    if war: vur.update(stab=[['yarma',.3,.56,1]],lunge=[['yarma',.3,.56,1]],x=[['yarma',.3,.56,1]],sweep=[['savur',.08,.2,1]],slam=[['yarma2',.38,.51,1]])
    ek=[[KI['L UpperArm'],0,0,1,.16],[KI['R UpperArm'],0,0,1,-.16]]; H=dict(kb=.008,lod=(22000,7000,2800) if war else (15000,4200,1700),ek=ek,al=al,vur=vur)
vz=ag0['x'][:,2]>200; Pz=ag0['p'][vz&(ag0['p'][:,1]>n[KI['Head']][1]+.03)&(ag0['p'][:,2]>0)]; print('göz',len(Pz),Pz.mean(0) if len(Pz) else '')
for sx in(-1,1):
    q_=Pz[Pz[:,0]*sx>0]
    if len(q_): p_,no,w=yuzde(ag0,q_.mean(0)); V,Fk=kure(p_-no*.004,(.022,.012,.014),10,6); ag=ekle(ag,V,Fk,pal[5] if k=='warden' else pal[0],KI['Head'],(255,230,255,0))
print('hâlâ',len(ag['p'])); bitir(k,ag,n,S,**H)
