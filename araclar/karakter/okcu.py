import sys; sys.path.insert(0,'/tmp/km/s')
from ortak import *
import os
av,cik,cins=sys.argv[-3:]; E=cins=='e'
if E: oran={}
ax_=lambda n,v:{f'Bip01 L {n}':v,f'Bip01 R {n}':v}
oran={**ax_('Thigh',(1.01,1.01,1.07)),**ax_('Calf',(1,1,1.07)),**ax_('Clavicle',(1.08,1,1) if E else (1.03,1,1)),'Bip01 Spine2':(1.04,1.02,1.01) if E else (1.01,1,1.01),**ax_('UpperArm',(1.02,)*3),**ax_('Forearm',(1.02,)*3)}
b=Beden(av,oran,'/tmp/km/ham/Sports_Male_01.glb' if E else '/tmp/km/ham/Sports_Female_01.glb'); S=sahalar(b,(3,3)); k=Kit(b); G=S['govde']; exec(open('/tmp/km/s/yardim.py').read())
YE='kumas:33452f'; YK='yun:3b4a34'; TU='kumas:5d5f45'; KD='deri:7d5a42'; AC='deri:b08a68'; ST=dict(mat=DK,en=.007,yuk=.0025); AL=dict(mat=PR,en=.0065,yuk=.003)
# ---------- tünik: kollar, etek
fk=lambda U,v:.0035*np.sin(v*42+2.4*np.sin(U+1))+.0025*np.sin(v*75+3*np.sin(2*U+.5))+.002*np.sin(U*5+v*9)
tup(K,-.04,tE+.135,60,lambda U,v:.011+fk(U,v),TU,aynala=True,ad='kolust',kal=0)
k.bedenden(['Spine2','Spine1','L Clavicle','R Clavicle','Neck','L UpperArm','R UpperArm'],lambda c:zN-.22<c[2]<zN+.012 and abs(c[0])<.22,TU,.006,lambda V:np.stack([V[:,0],V[:,2]-V[:,1]*np.sign(V[:,1]-.02)],-1),yum=2,ad='yaka')
# etek (tünik altı) – pileli, yırtmaçlı
def etekk(z1,gen,mat,kal=.0022,seed=1,u0=-168,u1=168,kenar=None,ad='tetek',off=.013,kat=.0085):
    n=121;m=26; ud=np.linspace(u0,u1,n); v=np.linspace(0,1,m)[:,None]; U=np.broadcast_to(ud,(m,n)); r=np.random.RandomState(seed); ph=r.rand(3)*6; ur=D(1)*U
    Z=(bel-.005)+(z1-(bel-.005))*v; tt=tz(G,np.maximum(Z,zP-.06)); R=G.r(ur,tt); R=np.maximum.accumulate(R,0)
    of=off+gen*v**1.15+kat*(.25+1.3*v)*(np.sin(ur*11+ph[0]+.6*np.sin(v*3))*.7+.45*np.sin(ur*17+ph[1])+.3*np.sin(ur*5+ph[2]))
    c=np.broadcast_to(S['yas'](zP)*[1,1,0],Z.shape+(3,)).copy() if False else np.stack([0*U,np.broadcast_to(np.interp(np.maximum(Z,zP-.06),G.E[:,2],G.E[:,1]),U.shape),np.broadcast_to(Z,U.shape)],-1)
    P=c+(R+of)[...,None]*np.stack([np.sin(ur),-np.cos(ur),0*ur],-1); e=k.levha(P,np.stack([np.sin(ur),-np.cos(ur),0*ur],-1),mat,kal,ad=ad,kenar=kenar)
    for q in [e]+e['ek']: q['W']=etek_ag(q['V'])
    return e
def etek_ag(P):
    z=P[:,2]; t=yum01(zP+.03-z,0,.38); W=np.zeros((len(P),len(b.gad))); s=yum01(P[:,0],-.09,.09); W[:,b.ix['Bip01 Pelvis']]=1-.72*t; W[:,b.ix['Bip01 L Thigh']]=.72*t*s; W[:,b.ix['Bip01 R Thigh']]=.72*t*(1-s); return W
etekk(zP-.235,.034,TU,kenar=dict(mat=PR,en=.006,yuk=.002,taraf='tsr',ic=1.4),ad='tetek')
BELI=lambda Z:-(.013 if not E else .004)*g(Z,bel+.055,.055)
# ---------- deri göğüslük: üst panel, alt korse, dikişler
def dg(U,v,Z):
    a=abs(np.where(abs(U)>180,360-abs(U),U)); return .0125+0*U
au_=np.abs(np.linspace(-180,180,120,endpoint=False)); ud=np.linspace(-180,180,120,endpoint=False)
P,d=yama(G,ud,bel-.012+0*ud,zN-.215+.012*np.cos(D(1)*ud*2),18,lambda U,v,Z:BELI(Z)+.0085+.004*np.clip(1-v/.1,0,1)); k.levha(P,d,KD,.003,True,ad='korse',kemik=None,kenar=dict(ST,taraf='tb'))
for uu in (0,28,-28,62,-62,100,-100,150,-150):   # korse balinaları
    z=np.linspace(bel+.0,zN-.225,20); p,n=govde_cizgi(uu*(1+.15*(z-bel)),z,.0125+BELI(z)); serit(p,n,.012,DK,.0018,None,ad='balina')
# üst panel (ön iki kanat, V yaka)
for sg in(1,-1):
    ud2=np.linspace(2,100,34); au=ud2; ust=np.interp(au,[0,12,26,38,50,66,84,100],[zN-.155,zN-.115,zN-.050,zN-.026,zN-.038,zA-.050,zA-.100,zA-.115]); ust=gaussian_filter1d(ust,1.1); alt=np.interp(au,[0,30,60,100],[zN-.245,zN-.262,zN-.252,zN-.235])
    P,d=yama(G,sg*ud2,alt,ust,24,lambda U,v,Z:.0115+.003*g(v,0,.08)); k.levha(P,d,KD,.0035,ad='ust',kemik=None,kenar=dict(AL,taraf='tbs' ,mat=AC,en=.0085,yuk=.003),percin=dict(mat=PR,r=.0032,ara=.035,ic=.013,taraf='b'))
ud2=np.linspace(96,264,50); as_=abs(ud2-180); ust=gaussian_filter1d(np.interp(as_,[0,20,40,55,70,84],[zN-.035,zN-.03,zN-.022,zN-.04,zA-.06,zA-.115]),1.1); P,d=yama(G,ud2,zN-.25+0*ud2,ust,24,lambda U,v,Z:.0145); k.levha(P,d,KD,.0035,ad='sirt',kemik=None,kenar=dict(AL,taraf='tb',mat=AC,en=.0085,yuk=.003))
# göğüs bağcıkları
for i in range(6):
    z=zN-.165-.0; zz=zN-.175-.011*i*1.25
    for sg in(1,-1): p,n=govde_cizgi(np.linspace(-9*sg,9*sg,9),np.linspace(zz,zz-.013,9),.0175); k.boru(p,.0019,AC,6,None,'bag')
# yaprak süslemesi (altın): göğüs üstünde ince filizler
def filiz(sg):
    q=np.linspace(0,1,26); u=sg*(16+44*q); z=zN-.125-.05*np.sin(q*2.6)+.055*q*q; p,n=govde_cizgi(u,z,.0162); k.kordon(p,n,.0042,.0026,PR,ad='filiz')
    for i,qq in enumerate(np.linspace(.12,.95,7)):
        yo=1 if i%2 else -1; s=np.linspace(0,1,8); uu=np.interp(qq,q,u)+sg*s*8.5; zz=np.interp(qq,q,z)+yo*(s*.020)-.004*s*s; p,n=govde_cizgi(uu,zz,.0162); tn=nrm(np.gradient(p,axis=0)); sd=nrm(np.cross(tn,n)); w=.0052*np.sin(np.pi*np.clip(s*.92+.06,0,1))**.7; X=np.stack([p+sd*(j*w)[:,None]+n*(.0022*(1-j*j)) for j in np.linspace(-1,1,5)],1); k.levha(X,np.broadcast_to(n[:,None],X.shape),PR,0,ad='yaprak',asin=.4)
filiz(1);filiz(-1)
# ---------- omuz: sol büyük kat kat deri, sağ küçük
def domuz(y,kat,sc):
    kk=dict(kemik=None); Y=np.array([0,-1.,0]); L=[]
    for i in range(kat):
        a=-.050+i*.034 if i else -.058; s=np.linspace(a,a+(.052 if i else .070),9); C,N=kol_yolu(b,s); q=np.linspace(0,1,9); f=1-.03*i; ua=np.linspace(-D(92-4*i),D(92-4*i),35)
        if i==0: qq=(s-s[0])/(s[-1]-s[0]); h=sc*(.056+.036*np.sin(qq*1.5)); w=sc*(.072+.026*np.sin(qq*1.5))
        else: h=sc*f*(.088+.008*q); w=sc*f*(.095+.007*q)
        s2=s[:,None]+(.016*np.cos(ua*1.5)[None]*q[:,None]**2); P=np.empty((9,35,3))
        for j in range(9):
            C2,N2=kol_yolu(b,s2[j]); P[j]=C2+N2*(h[j]*np.cos(ua))[:,None]+Y*(w[j]*np.sin(ua))[:,None]
        w2=min(1,.5+.17*i); e=k.levha(P,P-C[:,None,:],KD if i%2==0 else AC.replace('b08a68','8a6248'),.0038,ad='domuz',kemik={'L UpperArm':w2,'L Clavicle':1-w2} if w2<1 else {'L UpperArm':1},kenar=dict(mat=PR,en=.0065,yuk=.003,taraf='t'),percin=dict(mat=PR,r=.0034,ara=.03,ic=.012,taraf='t')); L+=[e]+[x for x in e['ek'] if x]
        # altın damar
        mid=P[:,17]; k.kordon(mid+N*.001,N,.006,.003,PR,False,e['kemik'],'damar'); L.append(k.par[-1])
        for ii in(9,25): L.append(k.kordon(P[1:,ii]+N[1:]*.0005,nrm(P[1:,ii]-kol_yolu(b,s)[0][1:]),.0035,.002,PR,False,e['kemik'],'damar'))
    if y=='R':
        for p in L: p['V']=p['V']*[-1,1,1]; p['F']=[f[::-1] for f in p['F']]; p['kemik']={q_.replace('L ','R ',1):v for q_,v in p['kemik'].items()}
domuz('L',4,1.0 if E else .88); domuz('R',2,.98 if E else .85)
# ---------- kolluk (bileklik)
for i,(t0,t1,of) in enumerate([(tE+.10,.945,.0135)]):
    t=np.linspace(t0,t1,20); u=np.linspace(0,2*math.pi,48,endpoint=False); U,TT=np.meshgrid(u,t); v=(TT-t0)/(t1-t0); P=K.p(U,TT,of+.006*np.clip(1-v/.15,0,1)**1.5+.003*np.clip((v-.9)/.1,0,1)-.002*np.sin(v*3.1)); k.levha(P,P-K.c(TT),KD,.0035,True,ad='bilek',aynala=True,kenar=dict(mat=AC,en=.008,yuk=.003,taraf='tb'))
    ua=np.linspace(-D(38),D(38),15); t=np.linspace(t0+.03,t1-.03,16); U,TT=np.meshgrid(ua,t); v=(TT-t[0])/(t[-1]-t[0]); U=U*(1-.45*v)*(.35+.65*np.sin(np.clip(v*.9+.12,0,1)*math.pi)**.5); P=K.p(U,TT,of+.0055+.004*np.cos(U*2)); k.levha(P,P-K.c(TT),PR,.002,ad='bplaka',aynala=True,asin=.7); L=P[:,7]; k.kordon(L,nrm(L-K.c(t)),.005,.003,PR,ad='damar',ic=0); k.ayna(k.par[-1])
    for j in range(5):
        tt=t0+.03+j*(t1-t0-.06)/5
        for sg in(1,-1): u=np.linspace(math.pi-.32*sg,math.pi+.32*sg,7); q=K.p(u,np.linspace(tt,tt+.03,7),of+.005); k.boru(q,.0016,AC,5,None,'bag',aynala=True)
k.eldiven(DK); tup(K,.86,1.03,10,lambda U,v:.0048+.0012*np.sin(v*14+np.sin(U*2))-.0025*np.clip((v-.7)/.3,0,1),DK,aynala=True,ad='bilekic',kal=.0015)
# ---------- kemerler
P,d=yama(G,ud,bel-.034+0*ud,bel+.010+0*ud,6,lambda U,v,Z:.026 if E else .0165); k.levha(P,d,DK,.0045,True,kb,'kemer1',kenar=dict(mat=AC,en=.003,yuk=.0012,taraf='tb',ic=1.4))
egik=lambda u:bel-.070-.030*np.sin(D(1)*(u+20)); P,d=yama(G,ud,egik(ud)-.017,egik(ud)+.017,5,lambda U,v,Z:.040 if E else .032); k.levha(P,d,KD,.004,True,{'Pelvis':1},'kemer2',kenar=dict(mat=DK,en=.003,yuk=.001,taraf='tb',ic=1.4),percin=dict(mat=PR,r=.0032,ara=.045,ic=.016,taraf='t'))
c=G.p(0,tz(G,bel-.012),.033 if E else .0235); toka(c,[0,-1,0],.026,.024); u0=24.; c=G.p(D(u0),tz(G,egik(u0)),.047 if E else .039); toka(c,[math.sin(D(u0)),-math.cos(D(u0)),0],.021,.020,{'Pelvis':1})
kese(-58,bel-.105,.042,.042,.020,'kese'); kese(-96,bel-.095,.032,.036,.018,'kese2')
# kısa deri püsküller (kalça kayışları)
for i,uu in enumerate([44,60,76,92,108,124]):
    ln=.165-.010*abs(i-2); v=np.linspace(0,1,14); z=egik(uu)-.012-ln*v; R=G.r(D(uu),tz(G,np.maximum(z,zP-.06))); R=np.maximum.accumulate(R); o=np.array([math.sin(D(uu)),-math.cos(D(uu)),0]); L=np.stack([0*v,np.interp(np.maximum(z,zP-.06),G.E[:,2],G.E[:,1]),z],-1)+o*(R+(.048 if E else .040)+.026*v)[:,None]; w=.0165*np.where(v>.9,1-.55*(v-.9)/.1,1); sd=np.array([math.cos(D(uu)),math.sin(D(uu)),0]); X=np.stack([L+sd*(j*w)[:,None]+o*(.002*(1-j*j)) for j in np.linspace(-1,1,5)],1); e=k.levha(X,np.broadcast_to(o,X.shape),KD,.003,ad='kayis',kemik=None,kenar=dict(mat=DK,en=.003,yuk=.0015,taraf='sr',ic=.6)); pc=k.kubbe(L[[3,6,9,12]]+o*.0025,np.tile(o,(4,1)),.0042,PR,None,'kp')
    for q in [e]+e['ek']+[pc]: q['W']=etek_ag(q['V'])
# ---------- bacak: tayt, uzun çizme, dizlik
tup(BC,.16,tK+.06,40,lambda U,v:-.004*np.clip(1-v/.5,0,1)+.004+.0016*np.sin(v*44+2*np.sin(U*2)),'yun:4a3f36',aynala=True,ad='tayt',kal=0)
t0=tK-.105; tup(BC,t0,1.03,60,lambda U,v:.0085+.010*np.clip(1-v/.05,0,1)+.0028*np.sin(v*46+2.5*np.sin(U+.4))*(g(v,.32,.12)+.9*g(v,.92,.10)+.25)+.0015*np.sin(v*70+3*np.sin(U*2)),DK,aynala=True,ad='cizme',kal=.003,nu=52)
t=np.linspace(t0-.012,t0+.055,8); u=np.linspace(0,2*math.pi,52,endpoint=False); U,TT=np.meshgrid(u,t); v=(TT-t[0])/(t[-1]-t[0]); P=BC.p(U,TT+.022*np.cos(U)*v,.017+.007*(1-v)); k.levha(P,P-BC.c(TT),KD,.0035,True,ad='manset',aynala=True,kenar=dict(mat=AC,en=.007,yuk=.003,taraf='tb'))
bplaka(tK-.052,tK+.062,-62,62,14,lambda U,v:.019+.017*np.sin(v*math.pi)**.8*np.cos(np.clip(U,-1.2,1.2)),'dizlik',{'L Thigh':.5,'L Calf':.5},KD,kenar=dict(mat=PR,en=.006,yuk=.003))
bplaka(tK+.10,.90,-48,48,22,lambda U,v:.0165+.004*g(U,0,.12),'kaval',{'L Calf':1},KD,kenar=dict(mat=AC,en=.007,yuk=.003),percin=dict(mat=PR,r=.003,ara=.045,ic=.012,taraf='sr'))
for tt in(tK+.15,tK+.25,.80):
    t=np.linspace(tt,tt+.022,3); U,TT=np.meshgrid(np.linspace(0,2*math.pi,52,endpoint=False),t); P=BC.p(U,TT,.0195); k.levha(P,P-BC.c(TT),AC.replace('b08a68','6e4a34'),.0025,True,ad='bkayis',kemik={'L Calf':1},aynala=True)
    c=BC.p(-1.15,tt+.011,.0215); k.kordon(c+np.array([[0,0,.013],[0,-.011,.013],[0,-.011,-.013],[0,.011,-.013],[0,.011,.013]])[[1,2,3,4]],np.tile([[1.,0,0]],(4,1)),.004,.003,PR,True,{'L Calf':1},'btoka'); k.ayna(k.par[-1])
botlar(DK,.0075); tup(BC,.945,1.0,5,lambda U,v:.0145+.002*np.sin(v*3.1),DK,aynala=True,ad='bilekk',kal=.003,kemik={'L Calf':.5,'L Foot':.5})
# ---------- sadak: sırtta çapraz, göğüs kayışı
def sadak():
    a=np.array([-.150,S['yas'](zN)[1]+.232,zN+.040]); c=np.array([.085,S['yas'](zN)[1]+.215,zN-.42]); ax=nrm(a-c); L=np.linalg.norm(a-c); t=np.linspace(0,1,22); C=c+(a-c)*t[:,None]; x=nrm(np.cross(ax,[0,1.,0])); y=np.cross(x,ax); r=.040+.014*t+.003*g(t,1,.05); u=np.linspace(0,2*math.pi,36,endpoint=False); km={'Spine2':1}
    P=C[:,None]+x*(np.cos(u)[None]*r[:,None])[...,None]*1.0+y*(np.sin(u)[None]*r[:,None])[...,None]*.78; k.levha(P,P-C[:,None],KD,.004,True,km,'sadak','sirtlik')
    for tt,w,m in((.02,.03,PR),(.22,.022,DK),(.50,.022,DK),(.78,.022,DK),(.975,.035,PR)):
        s=np.linspace(tt-w,tt+w,4); Cc=c+(a-c)*s[:,None]; rr=(.040+.014*s)+.004; P=Cc[:,None]+x*(np.cos(u)[None]*rr[:,None])[...,None]+y*(np.sin(u)[None]*rr[:,None])[...,None]*.78; k.levha(P,P-Cc[:,None],m,.003,True,km,'bant','sirtlik',kenar=dict(mat=PR,en=.004,yuk=.002,taraf='tb') if m!=PR else None)
    P=c-ax*.002+0*C[:2,None]+np.stack([x*np.cos(q)*.04+y*np.sin(q)*.031 for q in u],0)[None]*np.array([1,.05])[:,None,None]; k.levha(P,np.broadcast_to(-ax,P.shape),DK,0,True,km,'dip','sirtlik')
    P=c+ax*(L*.93)+0*C[:2,None]+np.stack([x*np.cos(q)*.05+y*np.sin(q)*.04 for q in u],0)[None]*np.array([1,.05])[:,None,None]; k.levha(P,np.broadcast_to(ax,P.shape),'yun:15110e',0,True,km,'ic','sirtlik')
    r_=np.random.RandomState(4)
    for i in range(11):
        an=i*2.4; rd=.030*math.sqrt((i+.5)/11); p0=c+ax*(L*.90)+x*math.cos(an)*rd*1.25+y*math.sin(an)*rd; di=nrm(ax+x*math.cos(an)*.05*rd/.03+y*math.sin(an)*.04*rd/.03); ln=.115+.03*r_.rand(); k.boru(np.array([p0,p0+di*ln*.5,p0+di*ln]),.0032,'yun:a08258',6,km,'ok','sirtlik'); q0=r_.rand()*2
        for j in range(3):
            w_=nrm(x*math.cos(q0+j*2.094)+y*math.sin(q0+j*2.094)); s=np.linspace(0,1,7); wd=.0155*np.array([.05,.7,1,1,.95,.8,.45]); B_=p0+di*(ln*.42+ln*.50*s)[:,None]; X=np.stack([B_+w_*.003,B_+w_*(.003+wd*.5)[:,None]-di*.003,B_+w_*(.003+wd)[:,None]-di*.008],1); k.levha(X,np.broadcast_to(np.cross(w_,di),X.shape),'yun:'+('c9c1ae' if j else '7f2f26'),.0008,kemik=km,ad='tuy',grup='sirtlik')
    # göğüs kayışı: sağ omuzdan sol kalçaya
    q=np.linspace(0,1,34); u=-40+96*q; z=zN-.030-(zN-.030-(bel+.02))*q**1.05; p,n=govde_cizgi(u,z,.0205); serit(p,n,.030,DK,.0038,None,'capraz','sirtlik',kenar=dict(mat=AC,en=.003,yuk=.0012,taraf='sr',ic=.5)); c_=p[14]; toka(c_+n[14]*.004,n[14],.020,.021,None,PR,'sirtlik',.008)
    q=np.linspace(0,1,20); u=-40-150*q; 
sadak()
# ---------- yay
def yay(y='L',boy=.80,grup='silah'):
    h,e,a,c=k.tutus(y); O=h+e*.085-a*.033; t_=D(4); ax=nrm(c*math.cos(t_)+e*math.sin(t_)); on=nrm(e*math.cos(t_)-c*math.sin(t_)); km={f'{y} Hand':1}   # ax: yay boyu, on: atış yönü
    for sg in(1,-1):
        s=np.linspace(0,1,54); 
        # kolun eğrisi: dışa, geriye, uçta tekrar öne
        aci=D(1)*(6+58*yum01(s,.12,.62)-96*yum01(s,.62,1.0)); ds=boy/53; T=np.stack([np.cos(aci),-np.sin(aci)],-1); q=np.cumsum(T*ds,0)-T[0]*ds; C=O+ax*sg*(.055+q[:,0])[:,None]+on*(.012+q[:,1])[:,None]; tn=nrm(np.gradient(C,axis=0)); nd=nrm(np.cross(tn,a)); w=.0165*(1-.62*s**1.2)+.004*g(s,.10,.08); th=.0092*(1-.55*s)
        u=np.linspace(0,2*math.pi,14,endpoint=False); se=lambda t_:np.sign(t_)*abs(t_)**.75; P=C[:,None]+a*(se(np.cos(u))[None]*w[:,None])[...,None]+nd[:,None]*(se(np.sin(u))[None]*th[:,None])[...,None]; k.levha(P,P-C[:,None],'yun:4a2c1c',0,True,km,'kol','silah')
        for s0,s1,m in((0,.10,PR),(.30,.335,PR),(.60,.63,PR),(.955,1.0,PR)):
            i=(s>=s0-.001)&(s<=s1+.02); i=np.where(i)[0]; j=np.linspace(i[0],i[-1],8); it=lambda X:np.stack([np.interp(j,np.arange(54),X[:,t]) for t in range(3)],-1); Cc=it(C);nn=it(nd);ww=np.interp(j,np.arange(54),w)+.0022;tt=np.interp(j,np.arange(54),th)+.0022; P=Cc[:,None]+a*(se(np.cos(u))[None]*ww[:,None])[...,None]+nn[:,None]*(se(np.sin(u))[None]*tt[:,None])[...,None]; k.levha(P,P-Cc[:,None],m,.001,True,km,'bant','silah',kenar=dict(mat=PR,en=.004,yuk=.002,taraf='tb'))
        # altın sarmaşık ve bıçak siperi
        i=np.arange(8,34); ph=np.linspace(0,1,len(i)); L=C[i]+nd[i]*(-(th[i]+.0022))[:,None]*-1*sg+a*(np.sin(ph*13)*w[i]*.55)[:,None]; k.kordon(L,nd[i]*sg,.0036,.0024,PR,False,km,'sarma','silah')
        i=np.arange(5,20); B0=C[i]-on*0; f=np.sin(np.linspace(0,1,15)*math.pi)**.8; X=np.stack([B0+on*(th[i])[:,None]*.6,B0+on*(th[i]*.6+f*.012)[:,None]+ax*sg*.004,B0+on*(th[i]*.6+f*.026)[:,None]+ax*sg*.010],1); k.levha(X,np.broadcast_to(a,X.shape),PR,.0022,kemik=km,ad='siper',grup='silah',asin=.8)
        uc_=C[-1]
        if sg==1: U1=uc_
        else: U2=uc_
        kristal(O+ax*sg*.075+a*.0165+on*.010,a,ax,on,.007,.012,.005,ad='yt',kemik=km,grup='silah'); kristal(O+ax*sg*.075-a*.0165+on*.010,-a,ax,-on,.007,.012,.005,ad='yt',kemik=km,grup='silah')
    t=np.linspace(-1,1,24); k.boru(O+ax*(.062*t)[:,None]+on*(.012*t*t)[:,None],.0150-.0015*np.cos(t*3)+.0012*abs(np.sin(t*24)),DK,14,km,'kabza','silah')
    k.boru(np.stack([U1*(1-f)+U2*f for f in np.linspace(0,1,12)]),.0011,'yun:d8d0bc',5,km,'kiris','silah')
yay()
# ---------- atkı ve pelerin
atki(YE,.070,.004,1.0,seed=2)
pelerin(YE,boy=.92,aci=100)
# ---------- başlık (kapüşon)
def kapuson(mat=YE):
    kafa_kabuk(); ud=np.linspace(-180,180,129)[:-1]; a=abs(ud); 
    n=61;m=44; v=np.linspace(0,1,n)  # v: yüzün bir yanından öbür yanına ağız kenarı; u: önden arkaya
    ph=np.linspace(-1,1,n)*D(128); s=np.linspace(0,1,m)
    P=np.empty((m,n,3)); on=np.array([0,-1.,0]); c0=hc+[0,.0,-.02]
    rx=.118 if E else .117
    for j in range(m):
        q=s[j]; yb=-.092+.235*q; k_=math.sqrt(max(0,1-max(0,(q-.42)/.58)**2.4)); rr=np.stack([np.sin(ph)*rx*(1+.05*math.sin(q*3))*k_,np.full(n,yb)+.030*np.cos(ph)*-(1-q)+(.030*(1-np.cos(ph)))*(1-q),np.cos(ph)*(.168-.016*q)*k_-.012*(1-k_)*0],-1)
        al=np.clip((abs(ph)-D(92))/D(36),0,1); rr[:,2]-=al*.055*(1-.2*q); rr[:,0]*=1-al*.16; kr=.0035*np.sin(ph*9+q*11+1.5*np.sin(ph*3))+.0025*np.sin(q*24+3*np.sin(ph*2)); P[j]=c0+[0,0,.004]+rr*(1.085 if E else 1.05)*(1+(kr/.1)[:,None])
    e=k.levha(P,P-c0,mat,.0035,ad='kapuson',grup='kask',kemik={'Head':.8,'Neck':.2},kenar=dict(mat=PR,en=.007,yuk=.0025,taraf='b',ic=1.0),lip=.002)
kapuson()
_u=np.linspace(-180,180,96,endpoint=False); P,d=yama(G,_u,bel-.05+0*_u,zN-.055+.02*np.cos(D(1)*_u*2),26,lambda U,v,Z:.0055+BELI(Z)*.8+.0016*np.sin(Z*90+1.3*np.sin(U*.05))); k.levha(P,d,TU,0,True,ad='ic',kemik=None)
k.bedenden(['L Forearm','R Forearm'],lambda c:True,'ten',.0005,lambda V:V[:,[0,2]],ad='onkol')
k.beden_sil(['Pelvis','Spine*','L Clavicle','R Clavicle','L UpperArm','R UpperArm'],lambda c:c[2]<zN-.0)
k.beden_sil(['L Forearm','R Forearm','L Thigh','R Thigh','L Calf','R Calf','L Foot','R Foot','L Toe0','R Toe0'])
k.bitir(isin=int(os.environ.get('ISIN','7'))); k.yaz(cik)
