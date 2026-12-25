import sys; sys.path.insert(0,'/tmp/y'); from oga import *; from yapay import *
t=T[k]; ac(t['f']); im={m:bresim(i) for m,i in t['res'].items()}; cev=GERI if k in('karga','bat') else ILER
if k=='stag': # gövde resminin mavi zemini temizlenir
    a=np.array(im['Body'].convert('RGB')).astype(int); kt=(a[...,2]>a[...,0]+8)&(a[...,2]>40); kt=nd.binary_dilation(kt,iterations=5); i=nd.distance_transform_edt(kt,return_distances=False,return_indices=True); im['Body']=Image.fromarray(a[i[0],i[1]].astype('u1'))
B=1024; P,F,U,W,J,S,kk=ag_oku(t['ag'],t['arm'],im,B=B,kat=t.get('kat',0),cev=cev); s=t['boy']/np.ptp(P[:,1]) if 'boy' in t else t['en']/np.ptp(P[:,0]); ay=P[:,1].min()
o=-np.array([(P[:,0].min()+P[:,0].max())/2,ay,0])*s; P=P*s+o
if k in('karga','bat'): c=np.array([0,np.median(P[:,1]),0]); P-=c; o-=c
d=iskelet(t['arm'],J,W,cev,s,o); ag=ayir(P,F,U,d['W']); J=d['J']; ix=J.index
N=normal(ag['p'],ag['f'],np.unique(np.round(ag['p'],5),axis=0,return_inverse=True)[1].reshape(-1)); ag['n']=N; ao=golge(ag['p'],ag['f'],N,30); n0=len(ao); ag['x']=np.c_[ao*255,np.full(n0,50),np.zeros(n0),np.full(n0,255)]; bt=lambda j:d['p0'][ix(j)]
H={a:kayit(d,*q) for a,q in t['kl'].items()}; baz=lambda a,i=0:(H[a][2][i],H[a][3][i]); h={}; hz={}; r=np.random.default_rng(6)
def sirt(z,x=0,kx=3): i=np.argmin(((ag0['p'][:n0]-[x,3,z])*[kx,.02,1]).__pow__(2).sum(1)); return ag0['p'][i],int(np.argmax(ag0['w'][i]))
if k=='stag':
    S,pal=doku(S,ag,B,.03,[(.25,1.,.68),(.62,1.,.86),(.16,.62,.46)],ton=lambda a:renkle(a,(.86,.88,.80),.80,.95)); ag['akis']=lambda P,n:np.tile([0,-.35,-1.],(len(P),1)); b=bt('Backbone.002'); hd=bt('Head')
    ag=tutam(ag,lambda p,n:((p[:,2]>.18)&(p[:,1]>.80)&(p[:,1]<1.62)&(abs(p[:,0])<.30)&(p[:,2]<hd[2]+.02))*(1.2-n[:,1]*.3),lambda p:.085+.06*ss(-p[:,1],-1.4,-.95),.0095,.86,1300,3); ag0=dict(ag)
    # boynuz uçlarında ve sırtta kristaller
    m=np.nonzero((ag0['w'][:n0,ix('Head')]>.5)&(ag0['p'][:n0,1]>1.85))[0]; Pb=ag0['p'][m]; uc=[]
    for i in np.argsort(-np.linalg.norm(Pb-[0,1.6,.75],axis=1)):
        if all(np.linalg.norm(Pb[i]-q)>.20 for q in uc): uc.append(Pb[i])
        if len(uc)>=18: break
    for q in uc:
        y=bir(q-np.array([0,1.55,.7])); 
        for j in range(3): dy=bir(y+r.normal(size=3)*.45); V,Fk=kristal(q-dy*.02,q+dy*(.07+.10*r.random()),.014+.010*r.random(),5,j); ag=ekle(ag,V,Fk,pal[r.integers(2)],ix('Head'),(255,235,115,0),True)
    for z in np.linspace(-.72,.34,10):
        p,kb=sirt(z)
        for j in range(3): dy=bir([r.normal()*.5,1,-.45+r.normal()*.25]); q=p+[r.normal()*.05,-.03,0]; V,Fk=kristal(q,q+dy*(.10+.16*r.random()*np.sin(np.pi*(z+.95)/1.5)),.018+.016*r.random(),6,j); ag=ekle(ag,V,Fk,pal[r.integers(3)],kb,(255,235,95,0),True)
    for uv in((.2,.59),(.31,.59)):
        for p,n,_ in uvYer(ag0,uv)[:1]: V,Fk=kure(p-n*.008,.021,8,6); ag=ekle(ag,V,Fk,pal[0],ix('Head'),(255,230,230,0))
    # yürüyüş: koşu ile duruşun arası; saldırılar elle
    q=karistir(H['dur'],H['kos'],.62); H['yur']=(1.05,)+q[1:]; bz=baz('dur'); BB,BN,HD='Backbone','Backbone.002','Head'; FL,FR='Frontleg_L','Frontleg_R'
    def ayakli(kay): # gövde inip kalkarken bacaklar yerde kalsın diye ön bacaklara karşı dönüş
        return kay
    H['vur']=yapay(d,bz,1.0,[(0,{}),(.3,{BN:(14,0,0),HD:(38,0,0),BB:(-5,0,0),FL:(8,0,0),FR:(-10,0,0)},(0,-.03,-.10)),(.42,{BN:(18,0,0),HD:(42,0,0),BB:(-6,0,0),FL:(10,0,0),FR:(-12,0,0)},(0,-.04,-.12)),(.6,{BN:(-10,0,0),HD:(-22,0,0),BB:(4,0,0),FL:(-14,0,0),FR:(12,0,0)},(0,-.02,.26)),(.75,{BN:(-14,0,0),HD:(-30,0,0),FL:(-8,0,0),FR:(6,0,0)},(0,0,.16)),(1,{})])
    H['sah']=yapay(d,bz,1.5,[(0,{}),(.34,{BB:(-34,0,0),BN:(8,0,0),HD:(14,0,0),FL:(-42,0,0),FR:(-24,0,0),'Frontleg_L.001':(88,0,0),'Frontleg_R.001':(70,0,0),'Hip':(-8,0,0)},(0,.0,-.12)),(.5,{BB:(-40,0,0),BN:(8,0,0),HD:(16,0,0),FL:(-52,0,0),FR:(-34,0,0),'Frontleg_L.001':(95,0,0),'Frontleg_R.001':(80,0,0),'Hip':(-9,0,0)},(0,.0,-.12)),(.64,{BB:(6,0,0),BN:(10,0,0),HD:(18,0,0),FL:(-6,0,0),FR:(-6,0,0)},(0,-.10,.08)),(1,{})])
    H['hucum']=yapay(d,(H['kos'][2][0],H['kos'][3][0]),.583,[(0,{BN:(26,0,0),HD:(30,0,0)}),(1,{BN:(26,0,0),HD:(30,0,0)})]); q=H['kos']; Q=q[2].copy(); n=len(Q); uygula(Q,d['par'],ix(HD),R.from_rotvec(np.tile([.45,0,0],(n,1)))); uygula(Q,d['par'],ix(BN),R.from_rotvec(np.tile([.38,0,0],(n,1)))); H['hucum']=(q[0],0.,Q,q[3],konum(Q,q[3],d['p0'],d['par']))
    hz=dict(yur=1.9,kos=5.6); h=dict(bas=ix('Head'),uz=dict(boyun=[ix(BN),ix(HD)],govde=[ix(BB)]),oyala=['bak','otla'],vur=dict(stab=[['vur',.36,.6,1]],slam=[['sah',.45,.64,1]],cast=[['sah',.45,.64,1]],sweep=[['vur',.36,.6,1]],lunge=[['vur',.36,.56,1]],x=[['vur',.36,.6,1]]),atil='hucum',lod=(13500,3800,1700),yat=1.4,ayakSay=4,kb=.007)
if k=='karga':
    S,pal=doku(S,ag,B,0,[(.90,.93,.96),(.75,.95,1.)],ton=lambda a:renkle(a,(1.35,1.4,1.45),1.,.9)); ag0=dict(ag); ag['x'][:,1]=95
    for i in range(38): # tuz kristalleri: sırt, omuz, kuyruk
        z=r.uniform(-.25,.32); x=r.normal()*.07; p,kb=sirt(z,x,2); dy=bir([x*3+r.normal()*.3,1,-.6]); V,Fk=kristal(p-dy*.01,p+dy*r.uniform(.03,.085),r.uniform(.006,.012),5,i); ag=ekle(ag,V,Fk,pal[0],kb,(245,190,18,0),True)
    q=H['dur']; Q,P0=q[2],q[3]; n=len(Q); T_=np.linspace(0,1,n)
    def ucus(sn,egim,katla,adet=1,ac=0):
        """uçuş kaydından: gövde eğimi ve kanat kapanması"""
        Qq=np.concatenate([Q[:-1]]*adet+[Q[-1:]]); Pp=np.concatenate([P0[:-1]]*adet+[P0[-1:]]); m=len(Qq); Tt=np.linspace(0,1,m); Qq=Qq.copy(); e=egim(Tt); kt=katla(Tt)
        for x,sg in(('L',1),('R',-1)): 
            for b,g in((f'Bone.001_{x}',.55),(f'Bone.001_{x}.001',.75)): uygula(Qq,d['par'],ix(b),R.from_rotvec(np.c_[0*kt,sg*kt*g,-sg*kt*.35*g]))
        uygula(Qq,d['par'],d['par'].index(-1),R.from_rotvec(np.c_[e,0*e,0*e])); return sn,0.,Qq,Pp,konum(Qq,Pp,d['p0'],d['par'])
    H={'dur':(.62,)+q[1:], 'yur':(.5,)+ucus(.5,lambda t:t*0+.18,lambda t:t*0)[1:], 'vur':ucus(1.1,lambda t:np.interp(t,[0,.35,.5,.62,.8,1],[0,-.55,-.5,.85,.5,0]),lambda t:np.interp(t,[0,.4,.5,.62,.78,1],[0,0,.2,1.15,.3,0]),2), 'olum':ucus(.8,lambda t:np.interp(t,[0,.5,1],[0,1.0,.3]),lambda t:np.interp(t,[0,.3,1],[0,.8,1.35]))}
    hz=dict(yur=4.); h=dict(bas=ix('Bone.003'),uz=dict(boyun=[ix('Bone.004'),ix('Bone.005')],govde=[ix('Bone.002')]),vur=dict(x=[['vur',.38,.6,1]]),uc=1.25,cift=1,ucar=1,kb=.006,lod=(8500,2700,1200))
if k=='bat':
    S,pal=doku(S,ag,B,0,[(1.,.42,.08),(1.,.75,.25)],ton=lambda a:renkle(a,(1.75,1.15,.95),1.15,.80)); ag['x'][:,1]=70; ag0=dict(ag); ag['akis']=lambda P,n:np.tile([0,-.2,-1.],(len(P),1))
    ag=tutam(ag,lambda p,n:((abs(p[:,0])<.13)&(p[:,2]>-.12))*1.,lambda p:.035+p[:,0]*0,.005,.8,700,3)
    for x in(-1,1):
        c=np.argmin(((ag0['p'][:n0]-[x*.05,bt('A_2')[1]+.05,bt('A_2')[2]+.055])**2).sum(1)); V,Fk=kure(ag0['p'][c],.016,8,6); ag=ekle(ag,V,Fk,pal[0],ix('Jaw_Upper'),(255,230,255,0))
    q=H['dur']; Q,P0=q[2],q[3]
    def ucus(sn,egim,katla,adet=1):
        Qq=np.concatenate([Q[:-1]]*adet+[Q[-1:]]); Pp=np.concatenate([P0[:-1]]*adet+[P0[-1:]]); m=len(Qq); Tt=np.linspace(0,1,m); Qq=Qq.copy(); e=egim(Tt); kt=katla(Tt)
        for x,sg in(('L',1),('R',-1)): 
            for b,g in((f'W_01.{x}',.5),(f'W_03.{x}',.9)): uygula(Qq,d['par'],ix(b),R.from_rotvec(np.c_[0*kt,sg*kt*g,-sg*kt*.3*g]))
        uygula(Qq,d['par'],d['par'].index(-1),R.from_rotvec(np.c_[e,0*e,0*e])); return sn,0.,Qq,Pp,konum(Qq,Pp,d['p0'],d['par'])
    H={'dur':ucus(.52,lambda t:t*0-.35,lambda t:t*0),'yur':ucus(.42,lambda t:t*0+.12,lambda t:t*0),'vur':ucus(1.,lambda t:np.interp(t,[0,.35,.5,.62,.8,1],[-.35,-.95,-.9,.75,.2,-.35]),lambda t:np.interp(t,[0,.4,.5,.62,.78,1],[0,0,.2,1.1,.3,0]),3),'olum':ucus(.7,lambda t:np.interp(t,[0,.5,1],[-.3,.9,.2]),lambda t:np.interp(t,[0,.3,1],[0,.9,1.4]),1)}
    hz=dict(yur=4.); h=dict(bas=ix('A_2'),uz=dict(boyun=[ix('A_1'),ix('A_2')],govde=[ix('Body_Main.001')]),vur=dict(x=[['vur',.38,.6,1]]),uc=1.25,cift=1,ucar=1,kb=.006,lod=(9000,2900,1300))
kl,kay=klipBirlestir(d,H,hiz=hz); yaz(k,ag,J,d['par'],d['p0'],kl,S,kay=kay,**{**dict(lod=(8500,2700,1200)),**h})
