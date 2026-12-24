# 1.6 Vaelmoor: kızıl sazlığın ve limanın yaratıkları, üç patron (yaratik.py ve dusman.py araçlarıyla)
import yaratik, dusman, koylu
OD='/tmp/yon/yeni/'
import os; os.makedirs(OD,exist_ok=True)
for m_ in (yaratik,dusman,koylu): m_.OUTD=OD
from yaratik import *
OUTD=OD
SAZ=('#8a3a24','#c4633a','#e8a870')
def tuzp(c0='#cfd2d0',c1='#8f9a9c',c2='#ffffff',seed=3,f=9.): # tuz: donuk beyaz, çatlaklı, köşeleri parlak
    s=stonep(c0,c1,c2,seed=seed,f=f,crack=.55)
    def g(c): x=s(c); w=worley(c.p,(70,70,70),seed+30); k=ss(.30,.12,w[:,0])[:,None]*.35; return x*(1-k)+lin('#ffffff')*k
    return g
def bronz(c='#8a6a34',seed=4): # deniz yemiş çan tuncu
    m=metal(c,rust=.18,edge='#e8c987',dark='#3a2a14',rc='#3f8a78',seed=seed)
    def g(c_): x=m(c_); n=ss(.05,.6,noise(c_.p,9,seed+5,3)+.35*(1-c_.ao))[:,None]*.75; return x*(1-n)+lin('#4f9a86')*(.7+.5*noise(c_.p,60,seed+6)[:,None])*n
    return g
def kristaller(rows,seed,L=.12,r=.035): # yüzeyden çıkan köşeli billurlar
    g=np.random.default_rng(seed); o=[]
    for p,n in rows: p=A(*p); v=A(*n)+g.normal(0,.28,3); v/=np.linalg.norm(v); l=L*g.uniform(.6,1.4); o.append(tube([p-v*r*.7,p+v*l*.6,p+v*l],[r,r*.8,.002],n=3))
    return o
# ---------- Saz Pusucusu: yassı, uzun çeneli, sırtı saz kaplı ----------
def sazpusu():
    J=dict(head=(0,.05,.50),tail=(0,.04,-.46))
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.17,-.01,.28); J['fore'+S_]=(sg*.27,-.15,.25); J['leg'+S_]=(sg*.17,.0,-.30); J['shin'+S_]=(sg*.28,-.14,-.27)
    d=K('sazpusu',.40,J,QP); pt=wart('#4a2018','#7a3a24','#d08a58',seed=5,f=30,mud='#2a1812')
    T_=[tube([(0,.07,.50),(0,.06,.25),(0,.05,-.05),(0,.05,-.35),(0,.03,-.55)],[.13,.19,.205,.165,.10])]; H=[ell((0,.10,.60),(.125,.085,.14)),tube([(0,.10,.66),(0,.085,.86),(0,.075,1.06)],[.10,.066,.048]),ell((0,.090,1.07),(.052,.034,.040))]+both(lambda s:[ell((s*.072,.165,.60),(.045,.045,.055))])
    F=both(lambda s:[tube([(s*.13,.0,.28),(s*.27,-.14,.25),(s*.26,-.30,.30)],[.080,.052,.038])]+[tube([(s*.26,-.31,.30),(s*(.26+q),-.375,.42)],[.030,.012]) for q in(-.07,.0,.07)]); B=both(lambda s:[tube([(s*.13,.01,-.30),(s*.28,-.13,-.27),(s*.28,-.30,-.32)],[.095,.058,.042])]+[tube([(s*.28,-.31,-.32),(s*(.28+q),-.375,-.20)],[.032,.012]) for q in(-.07,.0,.07)])
    tl=tube([(0,.04,-.50),(0,.02,-.75),(0,-.06,-1.0),(0,-.14,-1.25)],[.10,.066,.038,.008]); S_=[('torso',(0,.05,.35),(0,.05,-.40),.15),('head',(0,.09,.62),(0,.07,1.05),.06),('tail',(0,.03,-.58),(0,-.14,-1.2),.04)]
    for S__,s in(('L',1),('R',-1)): S_+=[('arm'+S__,(s*.15,-.01,.28),(s*.25,-.12,.255),.05),('fore'+S__,(s*.27,-.17,.255),(s*.26,-.37,.40),.03),('leg'+S__,(s*.15,.0,-.30),(s*.26,-.11,-.275),.06),('shin'+S__,(s*.28,-.16,-.28),(s*.28,-.37,-.22),.03)]
    gv=d.add(T_+H+F+B+[tl],pt,segw(S_,.03),h=.0120,k=.04,disp=lambda g:.012*(worley(g.pts(),(24,24,24),7)[:,0].reshape(g.n)-.35)-.006*g.noise((10,10,10),8,3),cut=[ell((0,.062,.98),(.12,.010,.32))],name='govde',tri=1.)
    d.add([tube([(0,.030,.62),(0,.018,.84),(0,.022,1.04)],[.075,.050,.032])],wart('#6a3022','#a8603c','#e8b890',8,34),'head',h=.0085,name='cene'); te=both(lambda s:[tube([(s*(.045+.055*(1-i/9)),.068,1.04-.040*i),(s*(.047+.057*(1-i/9)),.030-.008*(i%2),1.045-.040*i)],[.0085,.001]) for i in range(10)]+[tube([(s*(.032+.045*(1-i/8)),.040,1.01-.042*i),(s*(.033+.045*(1-i/8)),.080,1.012-.042*i)],[.0075,.001]) for i in range(8)]); d.add(te,bone('#efe2bc','#8a744a'),'head',h=.0042,name='dis',tri=1.4)
    eyes_on(d,gv,(.072,.165,.60),(.55,.55,.62),.026,'#ffcf3a','#fff6c0',1.,out=.55,pup=.30); r=np.random.default_rng(6); rows=[]
    for z in np.linspace(.40,-.55,17):
        for x in np.linspace(-.13,.13,5): rows.append(((x+r.uniform(-.02,.02),.05+.19*np.sqrt(max(.05,1-(x/.21)**2)),z+r.uniform(-.02,.02)),(x*2.,1,-.1)))
    d.add(tufts(rows,7,.34,.016,(0,1.0,-.45),.16),cloth(SAZ[1],SAZ[0],seed=9,dirty=.2),segw(S_,.03),h=.0085,name='saz',tri=.8,uv=.9); d.add([tube([(x,.24,z),(x*1.2,.24+l,z-.10)],[.017,.017]) for x,z,l in((-.08,.20,.30),(.07,.05,.34),(-.05,-.15,.30),(.09,-.28,.26),(.02,.30,.26))],cloth('#5a2c18','#2e160c',seed=4),'torso',h=.0085,name='basak'); d.done(8600)
# ---------- Fenerci: karnı şiş, ağzı kocaman; alnından sarkan fenerle çağırır ----------
def fenerci():
    J=dict(head=(0,.12,.22))
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.27,.02,.18); J['fore'+S_]=(sg*.36,-.18,.26); J['leg'+S_]=(sg*.24,-.04,-.20); J['shin'+S_]=(sg*.36,-.20,-.08)
    d=K('fenerci',.50,J,{k:v for k,v in QP.items() if k!='tail'}); pt=wart('#141c2a','#26364a','#5f7a86',3,30); T_=[ell((0,.10,-.10),(.30,.30,.34)),ell((0,.0,-.24),(.22,.22,.24)),tube([(0,.05,-.38),(0,.06,-.58),(0,.10,-.72)],[.12,.05,.012])]; H=[ell((0,.24,.22),(.30,.20,.27)),ell((0,.03,.28),(.28,.115,.27))]
    F=both(lambda s:[tube([(s*.22,.02,.16),(s*.36,-.18,.26),(s*.34,-.40,.34)],[.075,.050,.040])]+[tube([(s*.34,-.42,.34),(s*(.34+q),-.470,.46)],[.030,.014]) for q in(-.08,.0,.08)]); B=both(lambda s:[ell((s*.26,-.06,-.14),(.10,.15,.16)),tube([(s*.36,-.18,-.06),(s*.36,-.34,-.20),(s*.35,-.43,-.14)],[.070,.045,.040])]+[tube([(s*.35,-.43,-.14),(s*(.36+q),-.470,.04)],[.034,.014]) for q in(-.09,.0,.09)])
    S_=[('torso',(0,.08,-.02),(0,.04,-.30),.24),('head',(0,.20,.24),(0,.10,.46),.18)]
    for S__,s in(('L',1),('R',-1)): S_+=[('arm'+S__,(s*.24,.0,.18),(s*.345,-.15,.25),.06),('fore'+S__,(s*.36,-.21,.27),(s*.34,-.46,.42),.04),('leg'+S__,(s*.24,-.04,-.18),(s*.34,-.17,-.09),.10),('shin'+S__,(s*.36,-.23,-.10),(s*.35,-.46,-.04),.05)]
    gv=d.add(T_+H+F+B,pt,segw(S_,.045),h=.0140,k=.055,disp=lambda g:.012*(worley(g.pts(),(15,15,15),7)[:,0].reshape(g.n)-.35)-.010*g.noise((8,8,8),8,3),cut=[ell((0,.125,.50),(.285,.072,.36))],name='govde',tri=1.)
    d.add([ell((0,.125,.28),(.235,.062,.20))],skinlike('#7a1c2a'),'head',h=.012,name='agiz',tri=.5,uv=.7); te=[]
    for i in range(-7,8): a=i*.20; x,z=np.sin(a)*.262,.26+np.cos(a)*.215; L=.115-.006*abs(i)+.035*(i%2); te+=[tube([(x,.198,z),(x*1.03,.198-L*.5,z+.018),(x*.98,.198-L,z+.004)],[.0135,.0105,.0012]),tube([(x*.96,.052,z-.004),(x*1.0,.052+L*.5,z+.018),(x*.95,.052+L*.92,z+.006)],[.0130,.0100,.0012])]
    d.add(te,bone('#dfe8e0','#6a7a70'),'head',h=.0060,name='dis',tri=1.1); eyes_on(d,gv,(.155,.32,.34),(.70,.40,.60),.026,'#e8fff4','#ffffff',.9,out=.5,pup=.55,n=1.2)
    r=np.random.default_rng(3); d.add([tube([(x*(.6+.4*i/6),.36-.02*i,-.02-.07*i),(x,.36-.02*i+.13-.01*i,-.10-.08*i)],[.016,.004]) for i in range(6) for x in(-.03,.03)]+both(lambda s:[tube([(s*.29,.10,.02-.09*i),(s*.45,.14-.03*i,-.06-.10*i)],[.015,.003]) for i in range(4)]),cloth('#3a6a7a','#16303c',seed=5),segw(S_,.05),h=.0085,name='yuzgec')
    sap=[(0,.40,.24),(0,.62,.22),(0,.80,.36),(0,.84,.58),(0,.74,.70)]; d.add([tube(sap,[.030,.020,.015,.012,.010])],pt,'head',h=.0070,name='sap'); c=A(0,.66,.70); d.add([tube([c+[np.cos(a)*.062,.085,np.sin(a)*.062],c+[np.cos(a)*.062,-.085,np.sin(a)*.062]],[.008,.008]) for a in np.linspace(0,6.28,7)[:-1]]+[ell(c+[0,.100,0],(.080,.028,.080)),ell(c+[0,-.098,0],(.078,.018,.078)),tor(c+[0,.140,0],.024,.006,(1.571,0,0))],bronz('#6a5530',7),'head',h=.0055,metal=.6,name='kafes'); d.add([ell(c,(.050,.072,.050))],glow('#ffd76a','#fffbe0'),'head',h=.0065,glow=1.,name='fener'); d.done(9200)
# ---------- Tuz Heykeli: denizden dönmeyenlerin tuzdan sureti ----------
def tuzheykel():
    tz=tuzp(seed=11); m=Man(mixw(macro('male',.25,.6,.4,.4),{'head/head-oval':.5},ex('mouth-open',.25),ex('eye-*-closure',.6)),1.82,skin='skin_young_caucasian_male.jpg'); al=lambda c,x:tz(c)
    d=D('tuzheykel',m); o=dict(tone='#d8dcda',hc=['#aab2b4','#d0d6d6','#ffffff'],ao=.9,scalp=.4,brow=None,iris='#dfe6e6',sock=1.4,gaunt=.6,blush=-1.,over=al); d.body(o); dress(d,tz,d.floor+.10,1.5,.17,8,.10,neck=d.neckY-.05,seed=13); d.boots(tz,top=d.floor+.14,rings=0,t=.020); hair(d,o,t=.020,front=.035,seed=12)
    r=np.random.default_rng(4); R=[]
    for S_,sg in(('L',1),('R',-1)):
        c=m.J['arm'+S_]; R+=[((c[0]+sg*.02,c[1]+.05,z),(sg*.6,1,z*3)) for z in(-.05,.0,.05)]
    R+=[((np.sin(a)*.17,.10+.30*q,-.10),(np.sin(a),.4,-1)) for a in np.linspace(-1.,1.,6) for q in(0,.5,1)]+[((np.sin(a)*.20,d.floor+.12+.05*(i%3),np.cos(a)*.17),(np.sin(a),.5,np.cos(a))) for i,a in enumerate(np.linspace(0,6.1,13))]
    d.M.prims(kristaller(R,5,.15,.038),tuzp('#eef4f4','#a8bcc4','#ffffff',21),lambda p:d.wt(p),h=.0085,name='billur',tri=.8); e=m.eye; d.M.prims([ell((s*abs(e[0]),e[1],e[2]+.004),(.013,.006,.006)) for s in(1,-1)],glow('#7fe8ff','#ffffff'),'head',h=.0032,glow=.9,name='bakis'); return dusman.done(d,8600)
# ---------- Çan Yengeci: batık gemilerin çanını kabuk yapmış ----------
def cancrab():
    U=[((-.30,0,.12),(-.52,.10,.27),-1.0),((-.31,0,-.06),(-.56,.10,-.02),-1.35),((-.30,0,-.24),(-.55,.10,-.30),-1.7)]; d,F=crawler('cancrab',.40,U,None,.26,(0,.04,.26),(('armL',(.30,-.02,.22)),('armR',(-.30,-.02,.22)))); ch=lambda q:wart('#5a2a1c','#a0502c','#f0b078',q,36)
    d.add([ell((0,-.02,.0),(.34,.12,.31)),ell((0,.0,.18),(.24,.10,.16))],ch(41),'torso',h=.0125,k=.03,name='govde')
    pr=[(0,.62),(.10,.62),(.17,.585),(.205,.50),(.225,.38),(.255,.25),(.305,.14),(.365,.06)]; c=A(0,.02,-.06); yy=np.array([q[1] for q in pr])[::-1]; rr=np.array([q[0] for q in pr])[::-1]
    def can(X,Y,Z):
        x,y,z=X-c[0],Y-c[1]-.0-.10*(Z-c[2])*0,Z-c[2]; R=np.sqrt(x*x+z*z); q=np.interp(np.clip(y,.06,.62),yy,rr); return np.maximum(np.maximum(R-q-.020,-(R-q+.022)),np.maximum(.06-y,y-.64))*.8
    hl=[tor(c+[0,y,0],r_,t_) for y,r_,t_ in((.072,.372,.024),(.20,.285,.011),(.235,.270,.008),(.47,.222,.010),(.50,.214,.008))]; d.add([(c-[.42,.0,.42],c+[.42,.70,.42],can)]+hl+[tor(c+[0,.665,0],.055,.020,(1.571,0,0)),ell(c+[0,.625,0],(.10,.030,.10))],bronz('#94702f',9),'torso',h=.0125,k=.006,metal=.7,disp=lambda g:.0022*g.noise((26,26,26),5,2),name='kabuk',tri=1.1,uv=1.2)
    r=np.random.default_rng(8); bb=[]
    for _ in range(20): a=r.uniform(0,6.28); y=r.uniform(.10,.45); q=np.interp(y,yy,rr)+.012; bb.append(ell(c+[np.sin(a)*q,y,np.cos(a)*q],np.ones(3)*r.uniform(.014,.030)))
    d.add(bb,stonep('#c8c4b0','#6f6a5c','#f0ecdc',seed=3),'torso',h=.0095,name='midye',tri=.8); d.add([ell((0,-.02,.26),(.15,.070,.08))]+[tube([(x,-.03,.32),(x*1.1,-.085,.355),(x*.8,-.13,.33)],[.022,.016,.004]) for x in(-.08,-.03,.03,.08)],ch(46),'head',h=.0075,k=.012,name='agiz'); d.add(both(lambda s:tube([(s*.075,.02,.29),(s*.10,.11,.36),(s*.105,.17,.385)],[.022,.016,.018])),ch(47),'head',h=.0070,name='sap'); d.add([ell((s*.106,.192,.390),(.032,.034,.032)) for s in(1,-1)],lambda c_:lit(c_,lin('#0e0a0a')*(1-ss(.016,.0,np.hypot(np.abs(c_.p[:,0])-.110,c_.p[:,1]-.202)))[:,None]+lin('#fff0b0')*ss(.012,.004,np.hypot(np.abs(c_.p[:,0])-.110,c_.p[:,1]-.202))[:,None],spec=.6),'head',h=.0065,name='goz')
    for S_,s,q in(('L',1,1.32),('R',-1,1.)):
        a=A(s*.30,-.02,.22); w=a+[s*.15,.03,.15]; M_=[tube([a,a+[s*.11,.06,.04],w],[.062,.060,.054]),ell(w+A(-s*.03,.02,.10)*q,A(.100,.105,.145)*q,(0,-s*.45,0)),tube([w+A(-s*.0,.06,.18)*q,w+A(-s*.06,.10,.31)*q,w+A(-s*.17,.075,.40)*q],[.066*q,.050*q,.006]),tube([w+A(-s*.05,-.02,.18)*q,w+A(-s*.12,-.04,.29)*q,w+A(-s*.20,.0,.37)*q],[.053*q,.038*q,.006])]
        d.add(M_,ch(48),'arm'+S_,h=.0100,k=.016,disp=rockd(49,.010,14,.004),name='kiskac'+S_,tri=1.2)
    for i in range(6): u,e,f=A(*d.J['u%d'%i]),A(*d.J['d%d'%i]),F[i]; d.add([tube([u*.9,u*.5+e*.5+[0,.03,0],e],[.052,.052,.042])],ch(50+i),'u%d'%i,h=.0095,name='u%d'%i); d.add([ell(e,(.044,.044,.044)),tube([e,e*.5+f*.5+[0,.03,0]+(f-e)*[.2,0,.2],f],[.042,.034,.005])],ch(60+i),'d%d'%i,h=.0095,name='d%d'%i)
    d.done(9000)
# ---------- Kancalı Korsan ----------
def korsan():
    m=Man(mixw(macro('male',.45,.8,.6,.2),{'head/head-square':.5,'nose/nose-hump-incr':.6,'chin/chin-width-incr':.6},LRt('cheek/cheek-bones-incr',.5),LRt('eyes/eye-bag-incr',.6),ex('eyebrows-*-down',.7)),1.82,skin='skin_middleage_caucasian_male.jpg')
    d=D('korsan',m); o=dict(tone='#a8744e',hc=['#120c0a','#2a1c14','#4a3626'],ao=.9,scalp=.8,brow='eyebrow009',iris='#4a6a7a',beard=.9,beardc='#1c120c',blush=1.6,gaunt=.8,sock=1.6); d.body(o)
    st=cloth('#d8ccb0','#8a7f66',seed=31,dirty=.6,trim=[band('#8a2a22',lambda p:ss(.35,.1,np.abs(((p[:,1]*17)%1)-.5)))]); f=d.tunic(t=.012,sleeve=1.5,hem=.0,fold=.007,seed=31); d.add(f,st,name='gomlek'); sk=d.skirt(.02,-.20,.06,.012,6,.09,seed=32,jag=.05); d.add(sk,st,w=d.skw(.02,-.20,.5),name='etek'); g=np.minimum(np.where(d.arm,1.,f),sk).astype(np.float32)
    ck=cloth('#23303c','#141b22',seed=34,dirty=.6); v=smax(m.blur(np.where(d.arm,.05,f),.010)-.018,np.maximum(d.Y-d.neckY+.050,-.02-d.Y),.008); v=np.maximum(v,(.060+.05*np.clip(d.Y-.1,0,1)-np.abs(d.X))*(d.Z>0)-.0*(d.Z<=0)); d.add(np.where(d.arm,1.,v).astype(np.float32),ck,w=d.wt,name='ceket',uv=1.1); kt=d.skirt(.0,-.46,.13,.016,7,.09,seed=35); kt=np.maximum(kt,(.085-np.abs(d.X))*(d.Z>0)); d.add(kt.astype(np.float32),ck,w=d.skw(.0,-.46,.55),name='etek2'); ks=smax(np.minimum(np.where(d.arm,1.,v),g)-.012-.003*d.g.noise((20,40,20),5),np.abs(d.Y-.045)-.040,.010); d.add(np.where(d.arm,1.,ks).astype(np.float32),RAG('#8a1f1a','#4a0f0c',36,.4),w=d.wt,name='kusak')
    d.pants(RAG('#4a3f30','#2a231a',37),t=.013); d.boots(leather('#241810',seed=38,dirty=.6),cuff=leather('#3a271a',seed=39)); e=m.eye; hair(d,o,t=.014,front=.035,seed=33); longhair(d,o,.36,.070,.016,seed=8); beard(d,o,.075,.016,seed=35)
    y=e[1]+.070; z=e[2]-.085; tri=[tube([(np.sin(a)*(.155+.03*np.cos(3*a)),y+.022+.034*np.cos(3*a),z+np.cos(a)*(.175+.03*np.cos(3*a))) for a in np.linspace(0,2*np.pi,25)],.026)]; d.M.prims([ell((0,y+.035,z),(.108,.080,.125)),ell((0,y+.012,z),(.175,.016,.185))]+tri,leather('#1c1612','#6a5236',seed=5,scr=1.4),'head',h=.0060,k=.014,name='sapka',tri=1.2); d.M.prims([ell((abs(e[0])*1.02,e[1],e[2]+.016),(.024,.020,.010))],leather('#140e0a',seed=4),'head',h=.0045,name='goz bandi')
    h=d.J['handL']; mt=metal('#a8a090',rust=.25); kc=[h+[0,-.02,.0],h+[0,-.09,.02],h+[0,-.17,.05],h+[0,-.215,.11],h+[0,-.185,.165],h+[0,-.13,.165]]; d.M.prims([cap(h+[0,.05,-.005],h+[0,-.045,.005],.052,.046)],leather('#33200f',seed=6),'foreL',h=.0055,name='kanca dibi'); d.M.prims([tube(kc,[.015,.015,.015,.014,.010,.002])],mt,'foreL',h=.0050,metal=.7,name='kanca'); sword(d,.70,.042,'#8a9098',.2,cur=.16); return dusman.done(d,9000)
# ---------- Tuz Kargası ----------
def karga():
    J=dict(head=(0,.12,.17),armL=(.10,.05,.02),armR=(-.10,.05,.02),foreL=(.42,.10,.03),foreR=(-.42,.10,.03)); d=K('karga',1.25,J,{'head':'torso','foreL':'armL','foreR':'armR'})
    def ty(c0,c1,c2,seed,yon=2): # üst üste binen tüyler, uçlarda tuz
        a,b,e_=lin(c0),lin(c1),lin(c2)
        def g(c): p=c.p; n=noise(p,(30,10,10),seed,3); w=worley(p,(26,26,14),seed+3); k=ss(.1,.55,w[:,0])[:,None]; X=a*k+b*(1-k); m=ss(.25,.8,noise(p,7,seed+6,3)+.35*c.nh[:,1])[:,None]*.75; X=X*(1-m)+e_*(.8+.3*n[:,None])*m; return lit(c,X,spec=.4,rough=14)
        return g
    pt=ty('#0c0d12','#23262f','#e8ecee',5); gv=d.add([ell((0,.03,.02),(.115,.125,.185)),ell((0,.05,.12),(.095,.105,.10)),tube([(0,.03,-.12),(0,.045,-.26),(0,.05,-.36)],[.085,.050,.030])]+[tube([(x*.4,.045,-.28),(x,.05-.1*abs(x),-.60+abs(x)*.5)],[.024,.018]) for x in(-.12,-.06,0,.06,.12)],pt,'torso',h=.0080,k=.018,name='govde'); hd=d.add([ell((0,.17,.23),(.078,.076,.092))]+tufts([((x,.23,.20-.02*i),(0,1,-.3)) for x in(-.03,0,.03) for i in range(2)],3,.06,.013,(0,.4,-1)),pt,'head',h=.0062,k=.012,name='kafa',tri=1.4)
    d.add([tube([(0,.172,.30),(0,.170,.40),(0,.148,.475)],[.034,.024,.003]),tube([(0,.148,.30),(0,.140,.375),(0,.138,.430)],[.024,.014,.002])],bone('#3a3a40','#101014'),'head',h=.0050,name='gaga',tri=1.3); eyes_on(d,hd,(0,.185,.25),(.80,.15,.45),.0140,'#ff5a3a','#ffd8b0',1.,out=.5,pup=.35); d.add(both(lambda s:[tube([(s*.045,-.07,.02),(s*.05,-.17,.05)],[.020,.011])]+[tube([(s*.05,-.17,.05),(s*(.05+q),-.205,.10)],[.010,.002]) for q in(-.03,0,.03)]+[tube([(s*.05,-.17,.05),(s*.05,-.20,.005)],[.010,.002])]),bone('#4a4540','#1a1816'),'torso',h=.0045,name='ayak')
    yf=lambda px,pz:.05+np.where(np.abs(px)<.42,(np.abs(px)-.10)*.16,.052-(np.abs(px)-.42)*.10)+.018*np.sin((pz+.05)*9)*ss(.1,.4,np.abs(px))
    for S_,s in(('L',1),('R',-1)):
        ws=segw([('torso',(s*.02,.04,-.02),(s*.03,.0,-.05),.09),('arm'+S_,(s*.10,.05,.0),(s*.38,.09,-.05),.08),('fore'+S_,(s*.46,.10,-.05),(s*1.,.04,-.10),.09)],.04); tp=[(.98,-.22),(.95,-.32),(.88,-.40),(.79,-.45),(.69,-.46),(.59,-.44),(.50,-.41),(.41,-.38),(.32,-.36),(.23,-.33)]; pl=[(.07,.09),(.42,.10),(.72,.09),(.96,-.02)]+[q for i,t in enumerate(tp) for q in([t] if i==len(tp)-1 else [t,((t[0]+tp[i+1][0])/2*.985,(t[1]+tp[i+1][1])/2*.80)])]+[(.08,-.16)]
        def kn(c,s=s): p=c.p; x=np.abs(p[:,0]); u=(x*10.5+p[:,2]*3.2)%1; q=ss(.10,.02,np.minimum(u,1-u))[:,None]; X=lin('#1a1c24')*(1-q)+lin('#050507')*q; m=ss(-.18,-.42,p[:,2]+.10*noise(p,14,4,2))[:,None]*.75; X=X*(1-m)+lin('#dfe4e6')*m; return lit(c,X,spec=.3)
        d.add([poly([(s*x,z) for x,z in pl],yf,.0080)],kn,ws,h=.0090,name='kanat'+S_,uv=1.,tri=.8); d.add([tube([A(s*x,float(yf(np.array(x),np.array(.08)))+.006,.085) for x in(.09,.26,.42,.60,.74)],[.040,.036,.030,.022,.008])],pt,ws,h=.0075,name='omuz'+S_)
    d.done(7200)
# ---------- Çan Taşıyan (patron): batık geminin çanını sırtında taşıyan boğulmuş kaptan ----------
def cantas():
    m=Man(mixw(macro('male',.6,1.,.7,.1),{'head/head-rectangular':.6,'nose/nose-volume-decr':.4},LRt('cheek/cheek-volume-decr',.9),LRt('cheek/cheek-bones-incr',.8),ex('mouth-open',.6),ex('eyebrows-*-down',.7)),1.92,skin='skin_old_caucasian_male.jpg')
    def al(c,x): n=noise(c.p,16,71,3); k=ss(.05,.6,n+.3*(1-c.ao))[:,None]*.6; v=ss(.72,.86,1-np.abs(noise(c.p,34,72,2)))[:,None]*.4; x=x*(1-k)+lin('#2f4a4a')*k*.8; return x*(1-v)+lin('#1f3f4a')*v*.7
    d=D('cantas',m); o=dict(tone='#6f8c8a',hc=['#0c1412','#1c2c28','#3a5048'],ao=1.,scalp=.5,brow=None,iris='#c8fff0',eyeglow=.95,sock=2.6,gaunt=2.,blush=-1.2,over=al,mottle=.12); d.body(o)
    cl=RAG('#1f3440','#0f1a22',61,.8); f=d.tunic(t=.014,sleeve=1.75,hem=.0,fold=.008,seed=61); d.add(f,cl,name='gomlek'); sk=d.skirt(.02,-.60,.14,.016,8,.14,seed=62,jag=.16); d.add(sk,cl,w=d.skw(.02,-.60,.55),name='etek'); g=np.minimum(np.where(d.arm,1.,f),sk).astype(np.float32); d.kemer(g,.03,.030,.014,leather('#1c140e',seed=63,dirty=.8),tok='#8a7a4a'); d.pants(cl,t=.014); d.boots(leather('#141a18',seed=67,dirty=.8),cuff=leather('#24302c',seed=68))
    bz=bronz('#9a7430',12); c=A(0,.36,-.40); pr=[(.0,.40),(.10,.40),(.17,.36),(.21,.27),(.235,.12),(.265,-.02),(.32,-.14),(.40,-.23)]; yy=np.array([q[1] for q in pr])[::-1]; rr=np.array([q[0] for q in pr])[::-1]
    def can(X,Y,Z): x,y,z=X-c[0],Y-c[1],Z-c[2]; y,z=y*np.cos(.22)-z*np.sin(.22),y*np.sin(.22)+z*np.cos(.22); R=np.sqrt(x*x+z*z); q=np.interp(np.clip(y,-.23,.40),yy,rr); return np.maximum(np.maximum(R-q-.016,-(R-q+.020)),np.maximum(-.24-y,y-.42))*.8
    d.M.prims([(c-[.50,.42,.55],c+[.50,.58,.55],can)],bz,'torso',h=.0125,metal=.7,name='can',tri=1.1,uv=1.3,disp=lambda g_:.003*g_.noise((22,22,22),5,2)); ro=lambda y,z=0.:c+[0,y*np.cos(.22)+z*np.sin(.22),-y*np.sin(.22)+z*np.cos(.22)]; d.M.prims([tor(ro(y),r_,t_,(-.22,0,0)) for y,r_,t_ in((-.22,.405,.026),(-.08,.290,.012),(.20,.240,.012))]+[tor(ro(.46),.060,.022,(1.35,0,0))],bz,'torso',h=.0095,metal=.7,name='halkacan'); d.M.prims([tube([ro(.30),ro(-.26)],[.018,.018]),ell(ro(-.30),(.070,.080,.070))],metal('#3a3f44',rust=.8),'torso',h=.0095,metal=.5,name='tokmak')
    zn=[]
    for s in(1,-1):
        P_=[A(s*.16,.50,-.26),A(s*.15,.545,-.02),A(s*.12,.44,.17),A(s*.05,.26,.20),A(-s*.05,.10,.19),A(-s*.17,.04,.05)]
        for i in range(len(P_)-1):
            for q in(0,.5): p=P_[i]*(1-q)+P_[i+1]*q; zn.append(tor(p,.030,.011,(i+q*3.1,q*3.1,0),1.,1.5,1.) if False else tor(p,.032,.011,(i*.9+q*3.,q*1.6,0)))
    d.M.prims(zn,metal('#4a4f52',rust=.7),lambda p:d.wt(p),h=.0080,metal=.6,name='zincir'); longhair(d,o,.18,.085,.018,seed=64); hair(d,o,t=.013,front=.05,side=-.04,back=.0,ear=False,seed=65,lump=.012); beard(d,o,.16,.020,seed=66)
    e=m.eye; y=e[1]+.072; z=e[2]-.085; d.M.prims([ell((0,y+.035,z),(.112,.088,.130)),ell((0,y+.010,z),(.205,.016,.215)),tube([(np.sin(a)*(.185+.04*np.cos(3*a)),y+.030+.050*np.cos(3*a),z+np.cos(a)*(.205+.04*np.cos(3*a))) for a in np.linspace(0,2*np.pi,25)],.026)],leather('#141c22','#8a7a4a',seed=5,scr=1.4),'head',h=.0065,k=.016,name='sapka',tri=1.1)
    r=np.random.default_rng(5); d.M.prims([tube([(np.cos(a)*.18,y0,np.sin(a)*.12),(np.cos(a)*.21,y0-L*.4,np.sin(a)*.17),(np.cos(a)*.20,y0-L,np.sin(a)*.17)],[.012,.014,.004]) for a,y0,L in((r.uniform(0,6.28),d.shY+.0-r.uniform(0,.05),r.uniform(.25,.6)) for _ in range(12))],cloth('#2f6a4a','#12301f',seed=68,dirty=.3),lambda p:d.wt(p),h=.0060,name='yosun')
    h=d.J['handR']; mt=metal('#5a6468',rust=.7); d.M.prims([cap(h+[0,0,-.55],h+[0,0,.80],.022,.022),tube([h+[0,.30,.52],h+[0,.22,.76],h+[0,0,.86],h+[0,-.22,.76],h+[0,-.30,.52]],[.010,.030,.036,.030,.010]),tube([h+[0,.30,.52],h+[0,.36,.62]],[.030,.004]),tube([h+[0,-.30,.52],h+[0,-.36,.62]],[.030,.004]),cap(h+[-.15,0,-.44],h+[.15,0,-.44],.018,.018),tor(h+[0,0,-.60],.045,.013,(0,1.571,0))],mt,'weapon',h=.0085,k=.012,metal=.6,name='capa'); return dusman.done(d,14500,1024)
# ---------- Leviathan (patron): sudan yükselen boyun, yelpaze yüzgeçler ----------
def leviathan():
    J=dict(head=(0,1.30,.30),tail=(0,.10,-.34),tail2=(0,-.02,-.86)); d=K('leviathan',.34,J,{'head':'torso','tail':'torso','tail2':'tail'}); S_=[('torso',(0,.02,.05),(0,1.12,.16),.20),('head',(0,1.42,.36),(0,1.36,1.0),.16),('tail',(0,.06,-.42),(0,.0,-.78),.17),('tail2',(0,-.04,-.92),(0,-.10,-1.55),.10)]
    def pt(c):
        p=c.p; w=worley(p,(17,15,17),4); k=ss(.10,.50,w[:,0])[:,None]; n=noise(p,4,3,3)[:,None]; X=lin('#1f6a72')*(1-k)+lin('#0c2f3e')*k; X=X*(1+.35*n); kr=ss(.0,-.55,c.nh[:,1]*.5-c.nh[:,2]*(np.abs(p[:,0])<.16)*(p[:,1]>.12))[:,None]; kr=np.maximum(kr,(ss(.17,.11,np.abs(p[:,0]))*ss(.05,.35,c.nh[:,2])*ss(-.02,.16,p[:,1])*ss(1.30,1.15,p[:,1]))[:,None]); bn=(.72+.28*ss(-.6,.2,np.cos(p[:,1]*62)))[:,None]; X=X*(1-kr)+lin('#cfd8b4')*bn*kr; lu=ss(.10,.04,worley(p,(6,6,6),9)[:,0])[:,None]*(1-kr); return lit(c,X*(1-lu)+lin('#7ffff0')*lu,spec=.55,rough=24)
    B=[tube([(0,1.34,.34),(0,1.24,.16),(0,1.0,.05),(0,.66,.08),(0,.32,.16),(0,.08,.08),(0,.03,-.20),(0,.05,-.50),(0,-.02,-.86),(0,-.08,-1.2),(0,-.10,-1.62)],[.150,.165,.180,.205,.245,.275,.265,.215,.150,.090,.022])]; H=[ell((0,1.44,.42),(.165,.135,.215)),tube([(0,1.44,.52),(0,1.42,.78),(0,1.385,1.04)],[.145,.100,.066]),ell((0,1.395,1.03),(.072,.048,.062))]+both(lambda s:[tube([(s*.115,1.53,.46),(s*.075,1.485,.74),(s*.035,1.45,.96)],[.040,.026,.010])])
    gv=d.add(B+H,pt,segw(S_,.06),h=.0165,k=.05,cut=[ell((0,1.355,.98),(.17,.020,.44),(-.03,0,0))],disp=lambda g:.012*(worley(g.pts(),(17,15,17),4)[:,0].reshape(g.n)-.35),name='govde',tri=1.); d.add([tube([(0,1.325,.44),(0,1.285,.72),(0,1.295,.98)],[.115,.078,.042])],pt,'head',h=.0130,name='cene'); d.add([ell((0,1.345,.70),(.075,.022,.26))],skinlike('#8a1a34'),'head',h=.011,name='dil',tri=.6)
    te=both(lambda s:[tube([(s*(.052+.075*(i/10)),1.392+.006*i,1.05-.052*i),(s*(.056+.077*(i/10)),1.392+.006*i-(.085 if i in(1,2) else .050),1.06-.052*i)],[.0130,.0012]) for i in range(11)]+[tube([(s*(.034+.068*(i/9)),1.312,.985-.054*i),(s*(.036+.070*(i/9)),1.312+(.080 if i in(0,1) else .048),.99-.054*i)],[.0120,.0012]) for i in range(9)]); d.add(te,bone('#f4ecd0','#8a7a54'),'head',h=.0062,name='dis',tri=1.2); eyes_on(d,gv,(0,1.485,.585),(.86,.34,.36),.036,'#ffd23a','#fff8c8',1.,out=.45,pup=.24,n=1.2)
    d.add(both(lambda s:[tube([(s*.10,1.55,.36),(s*.17,1.68,.20),(s*.20,1.74,-.04)],[.036,.026,.003]),tube([(s*.06,1.56,.44),(s*.08,1.70,.34),(s*.08,1.79,.18)],[.026,.018,.002])]),bone('#d8ceb0','#4a4030'),'head',h=.0090,name='boynuz')
    def fin(c): p=c.p; q=np.abs(np.sin(np.arctan2(p[:,1]-1.35,np.abs(p[:,0])+.02)*13)); X=lin('#e0603a')*(.55+.45*q)[:,None]+lin('#ffd08a')*(ss(.55,1.,q)*.35)[:,None]; return lit(c,X,spec=.3)
    def yel(o,yon,L,W,n=6,seed=0): # yelpaze yüzgeç: kirişler arası zar
        o=A(*o); R=[]
        for i in range(n): a=-W/2+W*i/(n-1); v=yon(a); R.append(tube([o+v*.04,o+v*L*(.75+.25*np.cos(a*1.6))],[.024,.006]))
        return R
    fk=[]
    for s in(1,-1): fk+=yel((s*.14,1.42,.28),lambda a,s=s:A(s*np.cos(a)*.82,np.sin(a),-.55)/1.12,.46,2.2,9)
    ar=[]; ys=[(0,1.52,.16),(0,1.36,-.02),(0,1.12,-.13),(0,.86,-.14),(0,.58,-.13),(0,.34,-.16),(0,.30,-.34),(0,.26,-.54),(0,.14,-.80),(0,.02,-1.08)]; dr=[(0,.8,-.6),(0,.5,-.85),(0,.25,-1),(0,.2,-1),(0,.35,-1),(0,.7,-.75),(0,1,-.4),(0,1,-.4),(0,1,-.5),(0,1,-.6)]
    for i,(p,v) in enumerate(zip(ys,dr)): v=A(*v)/np.linalg.norm(v); ar.append(tube([A(*p)-v*.05,A(*p)+v*(.24-.012*i)],[.040,.004]))
    d.add(fk+ar,fin,segw(S_,.06),h=.0120,k=.028,name='yuzgec',tri=.9); zr=[]
    for s in(1,-1): zr.append(ell((s*.32,1.44,.12),(.20,.23,.020),(0,s*.62,0)))
    d.add(zr,fin,'head',h=.0110,name='zar',tri=.8); d.done(15000,1024)
# ---------- Cam Yürüyen (patron): kırık cam levhalardan örülmüş, ışığı kıran dev ----------
def kirik(p,q,r0,tur=0.,n=5,yas=1.,bel=.38): # köşeli cam parçası: p'den q'ya uzanan, belinde en geniş, yüzleri düz
    p,q=A(*p),A(*q); a=q-p; L=np.linalg.norm(a); a=a/L; u=np.cross(a,[0,0,1.] if abs(a[2])<.9 else [1.,0,0]); u/=np.linalg.norm(u); v=np.cross(a,u); N=[]; o=p+a*L*bel
    for i in range(n):
        t=tur+i*2*np.pi/n; d=u*np.cos(t)+v*np.sin(t)*1.; r=r0*(1 if i%2 else .86)*np.sqrt(np.cos(t)**2+(yas*np.sin(t))**2)
        for w,S in((L*(1-bel),1),(L*bel,-1)): m=d*w+a*S*r; m/=np.linalg.norm(m); N.append((m,float(np.dot(m,o+d*r))))
    m=r0*1.3+.03; lo=np.minimum(p,q)-m; hi=np.maximum(p,q)+m
    def f(X,Y,Z):
        g=None
        for m_,d_ in N: e=X*m_[0]+Y*m_[1]+Z*m_[2]-d_; g=e if g is None else np.maximum(g,e)
        return g
    return lo,hi,f
def camp_(renk,kenar='#f2ffff',seed=3): # cam: her yüz ayrı renk, kırık kenarlar beyaz
    R=np.array([lin(q) for q in renk])
    def g(c):
        n=c.nh; k=np.floor((n[:,0]*2.1+n[:,1]*1.7+n[:,2]*2.9+7.3)*1.35).astype(int); X=R[(k*7+seed)%len(R)]; y=(.62+.55*np.clip(n@A(.35,.75,.55),0,1))[:,None]; m=ss(.12,.55,c.cv)[:,None]; q=ss(.86,.97,1-np.abs(noise(c.p,7,seed,2)))[:,None]*.35
        return lit(c,(X*y)*(1-m)*(1+q)+lin(kenar)*m,spec=.9,rough=40)
    return g
def camyuru():
    J=dict(head=(0,1.02,.04))
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.38,.86,.0); J['fore'+S_]=(sg*.50,.42,.02); J['hand'+S_]=(sg*.52,-.06,.08); J['leg'+S_]=(sg*.17,.04,0); J['shin'+S_]=(sg*.21,-.42,.03); J['foot'+S_]=(sg*.21,-.90,.0)
    d=K('camyuru',.98,J,{}); del d.M.ek; c1=camp_(['#2f7f9a','#5fb4c4','#8fd8dc','#3f6fa8','#7fa8d8'],seed=5); c2=camp_(['#d890b8','#8fd8dc','#f0c4a0','#a890e0','#6fc4d0'],seed=8); s_=kirik
    d.add([s_((0,-.12,.0),(0,1.10,.0),.25,.3,6,.8,.72),s_((0,.18,.10),(0,1.02,.20),.17,.6,5,1,.7)]+both(lambda s:[s_((s*.05,.20,.02),(s*.42,1.10,-.02),.19,s*.4,5,1,.62),s_((s*.10,.42,.12),(s*.26,1.02,.20),.13,s*.9,4,1,.6),s_((s*.03,.10,-.10),(s*.34,.98,-.18),.14,s*.2,5,1,.6),s_((s*.02,.24,.02),(s*.24,-.26,.06),.13,s*.5,4,1,.35)]),c1,'torso',h=.0115,k=.001,name='govde',uv=1.1,tri=1.1)
    K_=[]
    for i in range(11): a=-1.3+2.6*i/10; K_.append(s_((np.sin(a)*.12,.66,-.14),(np.sin(a)*(.62+.10*(i%2)),.96+np.cos(a)*(.56+.16*(i%3)),-.40-.06*(i%2)),.085,i*.7,4,.4,.55))
    d.add(K_,c2,'torso',h=.0100,glow=.20,name='sirt',tri=.9); d.add([s_((0,.98,.05),(0,1.50,-.02),.115,.2,6,1.,.45),s_((0,1.10,.06),(0,1.30,.20),.075,.8,4,1,.6)]+both(lambda s:[s_((s*.05,1.14,.0),(s*.20,1.58,-.10),.050,s,4,.6,.4)]),c1,'head',h=.0080,k=.001,name='kafa',tri=1.2); d.add([ell((s*.048,1.225,.128),(.024,.010,.022),(0,0,s*.35)) for s in(1,-1)],glow('#fff2c8','#ffffff'),'head',h=.0050,glow=1.,name='goz'); d.add([s_((0,.52,.22),(0,.86,.26),.060,.4,4)],glow('#ffd8f0','#ffffff'),'torso',h=.0080,glow=1.,name='cekirdek')
    for S_,s in(('L',1),('R',-1)):
        a,b,c=A(*J['arm'+S_]),A(*J['fore'+S_]),A(*J['hand'+S_]); d.add([s_(b+[0,-.06,0],a+[s*.05,.18,0],.125,.3,5,1,.6),s_(a+[-s*.04,-.06,0],a+[s*.36,.30,-.08],.110,1.,4,.6,.4),s_(a+[0,-.04,.03],a+[s*.30,.08,.12],.080,.2,4,.7,.4)],c1,'arm'+S_,h=.0105,k=.001,name='kol'+S_); d.add([s_(c+[0,-.16,.0],b+[0,.14,0],.125,.7,5,1,.55),s_(b+[0,-.10,.0],c+[s*.02,-.72,.24],.105,.2,4,.45,.45),s_(c+[0,.10,.04],c+[-s*.16,-.30,.24],.055,.4,4,.5,.4),s_(b+[0,-.06,-.02],b+[s*.26,.22,-.18],.070,.9,4,.5,.4)],c2 if S_=='R' else c1,'fore'+S_,h=.0105,k=.001,glow=.12 if S_=='R' else 0,name='bicak'+S_)
        l,q,f=A(*J['leg'+S_]),A(*J['shin'+S_]),A(*J['foot'+S_]); d.add([s_(q+[0,-.06,0],l+[0,.14,0],.140,.1,5,1,.6),s_(q+[0,.16,.04],q+[0,-.10,.16],.070,.4,4,1,.6)],c1,'leg'+S_,h=.0105,k=.001,name='bacak'+S_); d.add([s_(f+[0,-.03,.0],q+[0,.16,.02],.130,.5,5,1,.62),s_(f+[0,.03,-.14],f+[0,-.01,.36],.100,.8,4,.7,.45),s_(q+[0,-.14,.04],q+[0,.18,.16],.060,.2,4,1,.4)],c1,'shin'+S_,h=.0105,k=.001,name='baldir'+S_)
    d.done(13500,1024)
if __name__=='__main__':
    for n in sys.argv[1:]: globals()[n]()
