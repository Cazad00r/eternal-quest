# Hayvanlar, taş ve ağaç devler, böcekler
from dusman import *
import dusman
A=lambda *v:np.array(v,float)
class K:
    def __init__(s,name,hip,J,P,**ek): s.M=Model(name); s.M.tek=1; s.J={k:A(*v) for k,v in J.items()}; s.hip=hip; s.M.ek=dict(P=P,**ek); s.name=name
    def add(s,P,paint,w,h=.012,k=0.,**o): return s.M.prims(P,paint,w,h=h,k=k,**o)
    def done(s,n=8000,size=768,**k): s.M.build(n,size,s.J,s.hip,OUTD,**k)
def segw(S,tau=.03): # S: [(kemik,a,b,r)] en yakın kemik parçalarına yumuşak ağırlık
    def f(P):
        D=np.full((len(P),len(WB)),9.)
        for n,a,b,r in S: a=np.array(a,float); b=np.array(b,float); d=b-a; t=np.clip(((P-a)@d)/max(d@d,1e-9),0,1); i=WI[n]; D[:,i]=np.minimum(D[:,i],np.linalg.norm(P-a-t[:,None]*d,axis=1)-r)
        e=np.exp(-(D-D.min(1,keepdims=True))/tau); e[e<.02]=0; return e/e.sum(1,keepdims=True)
    return f
both=lambda f:[x for sg in(1,-1) for x in (lambda r:r if isinstance(r,list) else [r])(f(sg))]
def fur2(c0,c1,c2,belly=None,f=1.,seed=9,flow=None,over=None,wet=.0,bac=-.16): # tüy: gövde boyunca akan ince teller
    a,b,d=lin(c0),lin(c1),lin(c2); bl=lin(belly) if belly else None
    def g(c):
        p=c.p; n=c.nh
        def tel(u,v): return noise(np.c_[u*3.2*f,v*.55*f,np.zeros(len(u))],1,seed,3),noise(np.c_[u*11*f,v*1.3*f,np.zeros(len(u))],1,seed+4,2)
        if flow: s,t=tel(*flow(p))
        else:
            s,t=tel(np.arctan2(p[:,0],p[:,1]+.05)*7+p[:,1]*5,p[:,2]*7+np.abs(p[:,1])*2.5); s2,t2=tel(p[:,2]*38+np.abs(p[:,0])*30,p[:,1]*8); w=ss(bac+.06,bac-.06,p[:,1]); s=s*(1-w)+s2*w; t=t*(1-w)+t2*w
        q=noise(p,6,seed+7,2); k=np.clip(.45+.5*s+.42*t+.18*q,0,1)[:,None]; col=np.where(k<.5,a*(1-k*2)+b*k*2,b*(2-2*k)+d*(2*k-1))
        if bl is not None: m=ss(.0,-.75,n[:,1]+.25*s)[:,None]; col=col*(1-m)+bl*(.75+.5*k)*m
        if over: col=over(c,col)
        return lit(c,col,cv=.55,ao=.7,spec=wet,rough=12)
    return g
def tufts(rows,seed=1,L=.12,r=.02,dirn=(0,.35,-1),jit=.25): # rows: [(nokta,normal)] -> geriye yatan püskül
    g=np.random.default_rng(seed); o=[]
    for p,n in rows: p=A(*p); n=A(*n); v=n*.55+A(*dirn)+g.normal(0,jit,3); v/=np.linalg.norm(v); l=L*g.uniform(.7,1.3); o.append(tube([p-n*r*.6,p+v*l*.5+n*r*.3,p+v*l],[r,r*.72,.002],n=5))
    return o
def furd(g,amp,seed,bac=-.16,c=.05): # tüy kabartısı: gövdede boyuna, bacakta aşağı
    p=g.pts(); a=noise(np.c_[(np.arctan2(p[:,0],p[:,1]+c)*16+p[:,1]*22),p[:,2]*9,0*p[:,0]],1,seed,2); b=noise(np.c_[p[:,2]*46+np.abs(p[:,0])*36,p[:,1]*9,0*p[:,0]],1,seed+1,2); w=ss(bac+.06,bac-.06,p[:,1]); return -amp*(a*(1-w)+b*w*.6).reshape(g.n)
def surf(L,p,d,step=.0015,mx=.4): # katman yüzeyine p'den d yönünde dışarı çıkılan nokta
    p=A(*p); d=A(*d); d/=np.linalg.norm(d); t=np.arange(0,mx,step); v=L.g.at(L.f,p+d*t[:,None]); i=np.nonzero(v>0)[0]; return p+d*t[i[0]] if len(i) else p
def eyes_on(d,L,p,dr,r,c0,c1='#ffffff',g=1.,out=.35,pup=.45,n=1.6):
    q=surf(L,p,dr)-A(*dr)/np.linalg.norm(dr)*r*(1-out); u=A(*dr)/np.linalg.norm(dr); b0=glow(c0,c1)
    def pt(c): e=(c.p-q*np.where(c.p[:,:1]>0,1,[[-1,1,1]]))/r; uu=u*np.where(c.p[:,:1]>0,1,[[-1,1,1]]); m=ss(pup,pup-.12,np.linalg.norm(e-(e*uu).sum(1,keepdims=True)*uu,axis=1))*((e*uu).sum(1)>0); return b0(c)*(1-m[:,None])+lin('#080404')*m[:,None]
    d.add([ell((q[0]*s,q[1],q[2]),(r,r,r)) for s in(1,-1)],pt,'head',h=r*.36,glow=g,name='goz',tri=n,uv=3.); return q
eyeball=lambda K_,x,y,z,r,c0,c1='#ffffff',g=1.,sg_=(1,-1),pup='#0a0504':(K_.add([ell((sg*x,y,z),(r,r,r)) for sg in sg_],(lambda c:(lambda X,m:X*(1-m)+lin(pup)*m)(glow(c0,c1)(c),(ss(r*.52,r*.42,np.hypot(np.abs(c.p[:,0])-x-r*.35,(c.p[:,1]-y)*.8))*(c.p[:,2]>z))[:,None])),'head',h=r*.36,glow=g,name='goz',tri=1.5,uv=3.))
QP={'head':'torso','tail':'torso','foreR':'armR','foreL':'armL','shinR':'legR','shinL':'legL'}
def wolfy(name,C,belly,eye='#ff3a1a',mane=1.,sc=1.,extra=None,seed=1,over=None,n=8200,size=768):
    J=dict(head=(0,.24,.56),tail=(0,.13,-.54)); 
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.115,.0,.32); J['fore'+S_]=(sg*.115,-.25,.27); J['leg'+S_]=(sg*.105,.0,-.38); J['shin'+S_]=(sg*.115,-.22,-.30)
    d=K(name,.62,J,QP); T_=[ell((0,.02,.28),(.128,.205,.235)),ell((0,.045,.03),(.118,.165,.30)),ell((0,.075,-.22),(.098,.118,.23)),ell((0,.045,-.40),(.112,.150,.170)),cap((0,.13,.40),(0,.27,.60),.130,.098)]
    H=[ell((0,.300,.665),(.083,.078,.100)),ell((0,.330,.62),(.072,.055,.075)),tube([(0,.305,.72),(0,.290,.82),(0,.272,.925)],[.058,.043,.031]),cap((-.022,.345,.735),(.022,.345,.735),.024,.024)]+both(lambda s:[ell((s*.050,.268,.690),(.036,.046,.060)),ell((s*.046,.333,.745),(.024,.016,.036))])
    F=both(lambda s:[ell((s*.088,-.015,.285),(.058,.150,.105),(.18,0,0)),tube([(s*.105,-.06,.31),(s*.115,-.25,.27),(s*.112,-.38,.285),(s*.112,-.50,.300),(s*.115,-.555,.325)],[.075,.046,.034,.030,.034]),ell((s*.115,-.585,.355),(.044,.036,.066))])
    B=both(lambda s:[ell((s*.082,-.030,-.360),(.066,.165,.135),(-.25,0,0)),tube([(s*.098,-.09,-.36),(s*.115,-.22,-.300),(s*.112,-.345,-.440),(s*.112,-.470,-.455),(s*.112,-.55,-.430)],[.095,.056,.034,.029,.033]),ell((s*.112,-.585,-.395),(.041,.036,.064))])
    r=np.random.default_rng(seed); R=[]
    for z in np.linspace(.60,.20,7):
        for a in np.linspace(-1.9,1.9,9)+r.uniform(-.1,.1,9): k=(z-.20)/.4; y0=.02+(.25)*k; rr=.150-.05*k; R.append(((np.sin(a)*rr,y0+np.cos(a)*(rr+.055*(1-k)),z),(np.sin(a),np.cos(a),0)))
    top=[((r.uniform(-.02,.02),y,z),(0,1,0)) for z,y in zip(np.linspace(.55,-.50,17),np.interp(np.linspace(.55,-.50,17),[-.5,-.3,-.1,.1,.3,.45,.55],[.17,.19,.185,.20,.225,.30,.35]))]
    tl=tube([(0,.13,-.52),(0,.06,-.64),(0,-.08,-.76),(0,-.24,-.84),(0,-.34,-.86)],[.036,.062,.074,.052,.010]); tt=[]
    for t in np.linspace(.1,.95,9):
        for a in np.linspace(0,6.28,6)[:-1]: c=A(0,np.interp(t,[0,.3,.6,1],[.12,.04,-.12,-.30]),np.interp(t,[0,.3,.6,1],[-.54,-.67,-.79,-.86])); q=A(np.sin(a),np.cos(a)*.6,np.cos(a)*.6); tt.append((c+q*.045,q))
    disp=lambda g:furd(g,.011,seed+3)-.006*g.noise((20,20,9),seed+5,2)
    S_=[('torso',(0,.03,.25),(0,.05,-.42),.10),('head',(0,.29,.62),(0,.28,.92),.05),('torso',(0,.08,.40),(0,.17,.50),.10),('tail',(0,.10,-.57),(0,-.3,-.86),.03)]
    for S__,s in(('L',1),('R',-1)): S_+=[('arm'+S__,(s*.110,-.06,.30),(s*.115,-.21,.275),.045),('fore'+S__,(s*.115,-.29,.27),(s*.115,-.6,.34),.03),('leg'+S__,(s*.105,-.07,-.36),(s*.115,-.19,-.31),.06),('shin'+S__,(s*.115,-.26,-.33),(s*.112,-.58,-.42),.03)]
    gv=d.add(T_+H+F+B+[tl]+tufts(R,seed,.13*mane,.026,(0,-.15,-1))+tufts(top,seed+1,.13*mane,.022,(0,.55,-1),.12)+tufts(tt,seed+2,.13,.022,(0,-.8,-.55),.15)+tufts([((s*.075,.25,.62),(s,-.2,-.2)) for s in(1,-1) for _ in range(3)]+[((s*.10,-.10,.10-.12*i),(s*.4,-.6,-.2)) for s in(1,-1) for i in range(4)],seed+4,.09,.02,(0,-.5,-.8)),fur2(*C,belly=belly,seed=seed,over=over),segw(S_,.022),h=.0105,k=.045,disp=disp,cut=[ell((s*.050,.312,.775),(.020,.012,.020)) for s in(1,-1)]*0,name='govde',tri=1.,uv=1.)
    er=both(lambda s:[tube([(s*.052,.355,.620),(s*.072,.425,.600),(s*.078,.480,.585)],[.034,.026,.003])]); d.add(er,fur2(*C,seed=seed),'head',h=.0065,cut=both(lambda s:[tube([(s*.054,.375,.655),(s*.073,.430,.625),(s*.078,.47,.602)],[.020,.014,.002])]),name='kulak',tri=1.2)
    # açık ağız: alt çene, dişler, dil
    d.add([tube([(0,.250,.700),(0,.218,.790),(0,.200,.880)],[.038,.028,.020])],fur2(*C,belly=belly,seed=seed),'head',h=.0065,name='cene'); d.add([ell((0,.262,.790),(.030,.020,.085),(.16,0,0)),ell((0,.236,.800),(.020,.008,.075),(.25,0,0))],flat('#7a1a18'),'head',h=.006,name='agiz',tri=.8)
    te=both(lambda s:[tube([(s*.022,.262,.915),(s*.023,.240,.918),(s*.022,.226,.912)],[.0072,.0052,.0008]),tube([(s*.018,.212,.868),(s*.019,.235,.874),(s*.018,.250,.872)],[.0064,.0046,.0008])]+[tube([(s*(.026+.003*i),.262+.002*i,.880-.030*i),(s*(.026+.003*i),.245+.002*i,.880-.030*i)],[.0062,.001]) for i in range(4)]+[tube([(s*(.018+.003*i),.213+.004*i,.838-.028*i),(s*(.018+.003*i),.228+.004*i,.838-.028*i)],[.0056,.001]) for i in range(4)]); d.add(te,bone('#e4d8b4','#8a744a'),'head',h=.0032,name='dis',tri=1.4,uv=1.4); d.add([ell((0,.290,.945),(.020,.016,.015))],leather('#151212','#4a4444'),'head',h=.004,name='burun',uv=2.); eyes_on(d,gv,(.0,.318,.748),(.78,.22,.45),.0155,eye,'#ffe0a0',.9,out=.5,pup=.35)
    cl=[]; 
    for s in(1,-1):
        for y0,z0 in((-.585,.415),(-.585,-.335)): cl+=[tube([(s*(.114+q),y0+.002,z0-.004),(s*(.114+q),y0-.008,z0+.026),(s*(.114+q),y0-.028,z0+.040)],[.0085,.0065,.001]) for q in(-.026,-.009,.009,.026)]
    d.add(cl,bone('#2a2420','#0c0a08'),segw(S_,.02),h=.0042,name='pence')
    if extra: extra(d,S_)
    d.done(n,size)
def wolf(): wolfy('wolf',('#22242a','#4a4d55','#8d9096'),'#8f8a80',seed=3)
def kangal(): # yoldaş köpek: açık bej gövde, siyah maske ve sarkık kulak, sırta kıvrılan kuyruk
    J=dict(head=(0,.22,.50),tail=(0,.15,-.50)); C=('#ab8c60','#c7a97c','#dcc59b'); bl='#ecdfc4'
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.125,.0,.30); J['fore'+S_]=(sg*.125,-.25,.27); J['leg'+S_]=(sg*.112,.0,-.36); J['shin'+S_]=(sg*.120,-.22,-.30)
    d=K('kangal',.62,J,QP); T_=[ell((0,.00,.26),(.150,.215,.225)),ell((0,.025,.03),(.140,.180,.28)),ell((0,.050,-.20),(.120,.145,.22)),ell((0,.045,-.36),(.128,.160,.165)),cap((0,.11,.36),(0,.25,.54),.142,.112)]
    H=[ell((0,.300,.600),(.105,.092,.108)),ell((0,.345,.585),(.080,.056,.072)),tube([(0,.288,.66),(0,.272,.755),(0,.262,.835)],[.076,.062,.050]),cap((-.026,.340,.675),(.026,.340,.675),.026,.026)]+both(lambda s:[ell((s*.062,.262,.640),(.044,.052,.066)),ell((s*.030,.240,.790),(.026,.030,.050))])
    F=both(lambda s:[ell((s*.098,-.020,.275),(.066,.155,.110),(.18,0,0)),tube([(s*.115,-.06,.30),(s*.125,-.25,.27),(s*.122,-.38,.280),(s*.122,-.50,.292),(s*.125,-.555,.310)],[.080,.053,.042,.037,.041]),ell((s*.125,-.585,.340),(.052,.038,.070))])
    B=both(lambda s:[ell((s*.090,-.030,-.340),(.074,.165,.135),(-.25,0,0)),tube([(s*.106,-.09,-.34),(s*.122,-.22,-.300),(s*.120,-.345,-.420),(s*.120,-.470,-.435),(s*.120,-.55,-.412)],[.100,.062,.040,.035,.039]),ell((s*.120,-.585,-.378),(.049,.038,.066))])
    tl=tube([(0,.14,-.47),(0,.25,-.60),(0,.38,-.60),(0,.44,-.49),(0,.38,-.39),(0,.31,-.41)],[.044,.056,.062,.058,.046,.014])
    disp=lambda g:furd(g,.0030,31)-.003*g.noise((26,26,12),35,2)
    S_=[('torso',(0,.03,.25),(0,.05,-.40),.12),('head',(0,.29,.60),(0,.27,.84),.06),('torso',(0,.08,.36),(0,.15,.44),.11),('tail',(0,.24,-.60),(0,.42,-.50),.05)]
    for S__,s in(('L',1),('R',-1)): S_+=[('arm'+S__,(s*.118,-.06,.29),(s*.125,-.21,.275),.05),('fore'+S__,(s*.125,-.29,.27),(s*.125,-.6,.33),.035),('leg'+S__,(s*.112,-.07,-.34),(s*.122,-.19,-.31),.065),('shin'+S__,(s*.122,-.26,-.33),(s*.120,-.58,-.40),.035)]
    def ov(c,X): # siyah maske, koyu sırt, beyaz patiler ve göğüs
        p=c.p; q=noise(p,16,41,3)*.03; m=ss(.665,.735,p[:,2]+q-.10*np.maximum(0,p[:,1]-.30))*ss(.10,.16,p[:,1]); e=np.exp(-(((np.abs(p[:,0])-.055)/.034)**2+((p[:,1]-.325)/.030)**2+((p[:,2]-.675)/.05)**2)); k=np.clip(m+e*.8,0,1)[:,None]*.93; X=X*(1-k)+lin('#17130f')*k
        s=(ss(.10,.24,p[:,1]+q)*ss(.45,.30,p[:,2])*ss(.35,.8,c.nh[:,1])*.40)[:,None]; X=X*(1-s)+lin('#4a3a28')*s; w=ss(-.47,-.54,p[:,1]+q)+ss(.40,.52,p[:,2])*ss(.14,.02,p[:,1])*.8; w=np.clip(w,0,1)[:,None]*.75; return X*(1-w)+lin('#f3ead8')*w
    gv=d.add(T_+H+F+B+[tl]+tufts([((s*.10,-.02-.02*i,.46-.05*i),(s*.3,-.6,.4)) for s in(1,-1) for i in range(3)],5,.07,.02,(0,-.8,-.2)),fur2(*C,belly=bl,seed=31,over=ov),segw(S_,.024),h=.0105,k=.055,disp=disp,name='govde',tri=1.,uv=1.)
    er=both(lambda s:[tube([(s*.070,.372,.572),(s*.118,.372,.582),(s*.142,.318,.598),(s*.140,.248,.612)],[.026,.034,.034,.010])]); d.add(er,fur2('#0e0b09','#1d1712','#3a2e22',seed=33),'head',h=.0065,name='kulak',tri=1.2)
    d.add([tube([(0,.232,.650),(0,.212,.735),(0,.206,.800)],[.050,.040,.030])],fur2('#0f0c0a','#1a1511','#30271e',seed=33),'head',h=.0065,name='cene'); d.add([ell((0,.233,.775),(.028,.009,.060),(.10,0,0)),ell((.012,.212,.835),(.021,.007,.034),(.75,0,0))],flat('#c8525a'),'head',h=.005,name='dil',tri=.8)
    d.add([ell((0,.296,.876),(.027,.021,.018))],leather('#0c0a0a','#3a3636'),'head',h=.004,name='burun',uv=2.); eyes_on(d,gv,(.0,.320,.690),(.72,.18,.62),.0150,'#5a3414','#a86a2a',.10,out=.42,pup=.55)
    # kırmızı tasma, pirinç künye
    rg=[]; n=22
    for i in range(n+1): t=6.2832*i/n; rg.append((np.sin(t)*.147,.150+np.cos(t)*.128,.452-np.cos(t)*.082))
    d.add([tube(rg,[.017]*(n+1),n=2)],flat('#b3261c'),'torso',h=.0065,name='tasma',tri=1.2); d.add([ell((0,.005,.560),(.026,.028,.010))],flat('#e0b048'),'torso',h=.005,name='kunye')
    cl=[]
    for s in(1,-1):
        for y0,z0,w in((-.592,.400,.125),(-.592,-.320,.120)): cl+=[tube([(s*(w+q),y0+.002,z0-.004),(s*(w+q),y0-.010,z0+.014)],[.0080,.0030]) for q in(-.030,-.010,.010,.030)]
    d.add(cl,bone('#2a2420','#0c0a08'),segw(S_,.02),h=.0042,name='pence')
    d.done(8200,768)
def frostw():
    def ice(d,S_): r=np.random.default_rng(8); d.add([tube([(x,y-.03,z),(x*1.6,y+.07+.05*r.random(),z-.05-.03*r.random())],[.020,.0015],n=4) for x,y,z in [(r.uniform(-.06,.06),np.interp(z,[-.4,0,.3,.5],[.19,.20,.24,.33]),z) for z in np.linspace(.50,-.40,13)]],glow('#6fc4ee','#eafaff'),segw(S_,.02),h=.0055,glow=.28,name='buz')
    def fr(c,X): k=ss(.2,.7,c.nh[:,1]+.5*noise(c.p,14,33,3))[:,None]*.6; return X*(1-k)+lin('#e6f4ff')*k
    wolfy('frostw',('#6f86a4','#a9bfd6','#e4eef8'),'#eef6ff',eye='#5fd8ff',mane=1.15,extra=ice,seed=13,over=fr)
def alpha():
    def sc(c,X): p=c.p; k=0
        # yara izleri
    def ov(c,X): p=c.p; k=sum(np.exp(-((p[:,2]-.10-.05*i+.35*(p[:,1]-.08))/.0055)**2)*(np.abs(p[:,1]-.08)<.10)*(p[:,0]>.05) for i in range(3)); k=np.clip(k,0,1)[:,None]*.85; X=X*(1-k)+lin('#8a3a34')*k; m=ss(.34,.44,p[:,2])[:,None]*.22*ss(.0,.3,p[:,1])[:,None]; return X*(1-m)+lin('#6a1410')*m
    wolfy('alpha',('#0a0a0d','#1f1f26','#4c4c58'),'#3a363a',eye='#ff2a10',mane=1.75,seed=23,over=ov,n=11000,size=1024)
def boar():
    J=dict(head=(0,.06,.44))
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.145,-.02,.28); J['fore'+S_]=(sg*.145,-.24,.28); J['leg'+S_]=(sg*.135,-.02,-.32); J['shin'+S_]=(sg*.14,-.22,-.28)
    d=K('boar',.5,J,{k:v for k,v in QP.items() if k!='tail'}); C=('#1f1510','#4a3322','#8a6a48')
    T_=[ell((0,.10,.22),(.205,.265,.27)),ell((0,.06,-.06),(.195,.225,.30)),ell((0,.04,-.33),(.165,.195,.20)),ell((0,.10,.42),(.150,.175,.16))]; H=[ell((0,.07,.56),(.128,.135,.16)),tube([(0,.03,.62),(0,-.02,.74),(0,-.055,.860)],[.105,.078,.060])]+both(lambda s:[ell((s*.082,.0,.62),(.050,.065,.085)),cap((s*.062,.105,.655),(s*.085,.085,.60),.030,.024)])
    F=both(lambda s:[ell((s*.120,-.04,.27),(.075,.170,.115)),tube([(s*.135,-.10,.29),(s*.145,-.24,.28),(s*.142,-.36,.29),(s*.142,-.42,.305)],[.085,.050,.036,.040])]); B=both(lambda s:[ell((s*.112,-.03,-.31),(.080,.175,.135)),tube([(s*.125,-.10,-.31),(s*.14,-.22,-.28),(s*.138,-.33,-.345),(s*.138,-.42,-.330)],[.090,.054,.036,.038])])
    S_=[('torso',(0,.08,.30),(0,.05,-.34),.17),('head',(0,.06,.52),(0,-.05,.88),.08)]
    for S__,s in(('L',1),('R',-1)): S_+=[('arm'+S__,(s*.14,-.10,.28),(s*.145,-.20,.28),.055),('fore'+S__,(s*.145,-.28,.28),(s*.142,-.48,.30),.03),('leg'+S__,(s*.13,-.10,-.31),(s*.14,-.18,-.29),.06),('shin'+S__,(s*.14,-.26,-.30),(s*.138,-.48,-.33),.03)]
    r=np.random.default_rng(5); zz=np.linspace(.60,-.42,20); top=[((x+r.uniform(-.01,.01),np.interp(z,[-.45,-.2,.1,.3,.5,.62],[.20,.27,.335,.355,.27,.20])-abs(x)*.6-.01,z),(x*4,1,0)) for z in zz for x in(-.045,0,.045)]; sd=[((np.sin(a)*.19,.08+np.cos(a)*.21,z),(np.sin(a),np.cos(a),0)) for z in np.linspace(.30,-.40,8) for a in np.linspace(-2.1,2.1,9)+r.uniform(-.1,.1)]
    disp=lambda g:furd(g,.010,8,-.22,.02)
    def ov(c,X): p=c.p; m=(ss(.60,.86,p[:,2]))[:,None]*.55; X=X*(1-m)+lin('#4a342a')*m; k=ss(-.18,-.42,p[:,1])[:,None]*.6; X=X*(1-k)+lin('#2a1c12')*k; u=(ss(.0,.5,noise(p,8,44,3)-p[:,1]*1.2-.25))[:,None]*.45; return X*(1-u)+lin('#5a4a34')*u
    gv=d.add(T_+H+F+B+tufts(top,3,.115,.020,(0,1.0,-.55),.10)+tufts(sd,4,.075,.019,(0,-.35,-1),.12)+[tube([(0,.13,-.50),(.02,.11,-.58),(.03,.03,-.62)],[.020,.014,.018])],fur2(*C,seed=7,over=ov),segw(S_,.028),h=.0112,k=.045,disp=disp,name='govde')
    d.add([ell((0,-.060,.905),(.062,.055,.022),(.12,0,0))],skinlike('#8a5a50'),'head',h=.0055,k=.01,cut=[ell((s*.024,-.058,.925),(.0115,.017,.02)) for s in(1,-1)],name='burun',uv=1.6); d.add(both(lambda s:[tube([(s*.085,.165,.50),(s*.135,.245,.475),(s*.150,.310,.49)],[.040,.034,.003])]),fur2(*C,seed=9),'head',h=.0065,cut=both(lambda s:[tube([(s*.090,.185,.535),(s*.137,.25,.508),(s*.15,.30,.51)],[.024,.019,.002])]),name='kulak')
    d.add(both(lambda s:[tube([(s*.050,-.085,.80),(s*.092,-.100,.835),(s*.118,-.045,.865),(s*.112,.035,.868),(s*.092,.085,.845)],[.017,.0165,.0145,.010,.0015]),tube([(s*.056,-.035,.79),(s*.084,-.03,.81),(s*.094,.012,.815)],[.011,.010,.0015])]),bone('#d8c698','#6a4e2a'),'head',h=.0045,name='dis',tri=1.3); eyes_on(d,gv,(0,.075,.660),(.85,.25,.42),.0145,'#d8842a','#ffd080',.5,out=.55,pup=.45)
    d.add(both(lambda s:[tube([(s*(x0+q),-.425,z0+.005),(s*(x0+q*1.2),-.465,z0+.03),(s*(x0+q*1.25),-.492,z0+.048)],[.027,.024,.016]) for x0,z0 in((.142,.30),(.138,-.335)) for q in(-.017,.017)]),leather('#17110d','#4a3f36'),segw(S_,.02),h=.0052,name='toynak'); d.done(8000)

def stag():
    J=dict(head=(0,.50,.60),tail=(0,.10,-.56))
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.115,-.02,.30); J['fore'+S_]=(sg*.110,-.40,.29); J['leg'+S_]=(sg*.110,.0,-.40); J['shin'+S_]=(sg*.115,-.34,-.33)
    d=K('stag',.88,J,QP); C=('#3a2416','#7a5232','#b88a5a')
    T_=[ell((0,.02,.26),(.135,.205,.24)),ell((0,.035,.0),(.130,.175,.30)),ell((0,.065,-.24),(.110,.135,.22)),ell((0,.05,-.42),(.125,.155,.165)),tube([(0,.08,.38),(0,.28,.50),(0,.48,.585)],[.140,.098,.078])]
    H=[ell((0,.555,.640),(.070,.075,.085)),tube([(0,.555,.68),(0,.515,.790),(0,.480,.895)],[.056,.042,.033])]+both(lambda s:ell((s*.040,.530,.690),(.034,.045,.055)))
    F=both(lambda s:[ell((s*.088,-.05,.27),(.062,.17,.115)),tube([(s*.105,-.14,.30),(s*.110,-.40,.29),(s*.108,-.62,.285),(s*.108,-.78,.300)],[.070,.040,.025,.028])]); B=both(lambda s:[ell((s*.085,-.05,-.39),(.075,.20,.145),(-.2,0,0)),tube([(s*.10,-.14,-.38),(s*.115,-.34,-.33),(s*.112,-.50,-.485),(s*.112,-.66,-.470),(s*.112,-.78,-.450)],[.095,.054,.036,.025,.028])])
    S_=[('torso',(0,.03,.25),(0,.05,-.44),.11),('head',(0,.55,.62),(0,.49,.88),.05),('torso',(0,.12,.40),(0,.40,.55),.08),('tail',(0,.09,-.59),(0,-.05,-.68),.03)]
    for S__,s in(('L',1),('R',-1)): S_+=[('arm'+S__,(s*.105,-.12,.29),(s*.110,-.35,.29),.045),('fore'+S__,(s*.110,-.45,.29),(s*.108,-.86,.31),.03),('leg'+S__,(s*.105,-.12,-.38),(s*.115,-.29,-.34),.06),('shin'+S__,(s*.115,-.39,-.36),(s*.112,-.86,-.44),.03)]
    r=np.random.default_rng(2); nk=[((np.sin(a)*rr,y+np.cos(a)*.02,z+np.cos(a)*rr*.8),(np.sin(a),-.2,np.cos(a))) for y,z,rr in((.42,.555,.08),(.33,.52,.095),(.24,.48,.11),(.15,.43,.125),(.05,.40,.12)) for a in np.linspace(-2.4,2.4,9)]
    def ov(c,X): p=c.p; m=(ss(.0,.4,noise(p,(14,14,14),61,1)-.32)*ss(-.10,.05,p[:,1])*ss(.3,.1,p[:,2]))[:,None]*.7; X=X*(1-m)+lin('#d8c49a')*m; k=ss(-.45,-.62,p[:,1])[:,None]*.7; return X*(1-k)+lin('#2a1a10')*k
    gv=d.add(T_+H+F+B+tufts(nk,3,.12,.022,(0,-1.,-.1),.12)+[tube([(0,.10,-.56),(0,.05,-.64),(0,-.04,-.67)],[.036,.040,.008])],fur2(*C,belly='#c8b088',seed=62,over=ov,bac=-.20),segw(S_,.022),h=.0112,k=.04,disp=lambda g:furd(g,.006,63,-.22),name='govde')
    d.add(both(lambda s:tube([(s*.055,.600,.600),(s*.120,.640,.585),(s*.185,.640,.590)],[.022,.036,.004])),fur2(*C,seed=65),'head',h=.0065,name='kulak'); d.add([ell((0,.490,.915),(.028,.024,.020))],leather('#17110f','#4a3f3a'),'head',h=.005,name='burun'); eyes_on(d,gv,(0,.555,.675),(.92,.12,.28),.0165,'#3affa8','#e0fff0',.9,out=.45,pup=.3)
    an=[]; tip=[]
    for s in(1,-1):
        M_=[(s*.035,.625,.610),(s*.110,.76,.545),(s*.215,.92,.500),(s*.265,1.10,.520),(s*.225,1.27,.575)]; an.append(tube(M_,[.021,.019,.017,.014,.006]))
        for p0,p1,p2 in(((.07,.69,.575),(.09,.74,.68),(.075,.85,.74)),((.15,.83,.525),(.21,.86,.62),(.205,.97,.68)),((.235,.99,.505),(.32,1.03,.56),(.345,1.15,.60)),((.262,1.12,.525),(.20,1.20,.47),(.165,1.30,.46))): q=[A(*x)*[s,1,1] for x in(p0,p1,p2)]; an.append(tube(q,[.015,.012,.005])); tip.append(q[2])
        tip.append(A(s*.225,1.27,.575))
    d.add(an,bone('#8a7350','#3a2a18'),'head',h=.0062,k=.010,name='boynuz',tri=1.1); g_=glow('#2fd890','#e8fff4'); d.add([tube([t-[0,.03,0],t+[0,.02,0],t+[r.uniform(-.015,.015),.085,0]],[.016,.019,.0015],n=4) for t in tip],g_,'head',h=.0055,glow=1.,name='kristal'); d.add([tube([(x,y-.03,z),(x*1.5,y+.05+.05*r.random(),z-.03)],[.020,.0015],n=4) for x,y,z in[(r.uniform(-.07,.07),np.interp(z,[-.45,0,.3,.45],[.19,.195,.21,.30]),z) for z in np.linspace(.40,-.42,12)]],g_,segw(S_,.02),h=.0065,glow=.75,name='kristal2')
    d.add(both(lambda s:[tube([(s*(x+q),-.785,z),(s*(x+q),-.83,z+.018),(s*(x+q),-.872,z+.034)],[.017,.0185,.013]) for x,z in((.108,.305),(.112,-.445)) for q in(-.012,.012)]),leather('#120d0a','#4a3f36'),segw(S_,.02),h=.0050,name='toynak'); d.done(10500,1024)
def at():
    J=dict(head=(0,.56,.66),tail=(0,.16,-.68))
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.135,-.04,.36); J['fore'+S_]=(sg*.130,-.42,.35); J['leg'+S_]=(sg*.135,.02,-.46); J['shin'+S_]=(sg*.140,-.32,-.40)
    d=K('at',.96,J,QP); C=('#482816','#5e3720','#75472a'); r=np.random.default_rng(2)
    T_=[ell((0,.03,.30),(.185,.235,.27)),ell((0,.03,.0),(.200,.215,.36)),ell((0,.06,-.30),(.180,.195,.27)),ell((0,.07,-.48),(.185,.185,.20)),tube([(0,.10,.40),(0,.32,.54),(0,.54,.645)],[.180,.130,.098])]
    H=[ell((0,.625,.715),(.078,.090,.110)),tube([(0,.640,.72),(0,.575,.850),(0,.510,.965)],[.075,.058,.050]),ell((0,.500,.985),(.052,.048,.055))]+both(lambda s:[ell((s*.045,.570,.755),(.040,.072,.085)),ell((s*.050,.640,.780),(.026,.026,.034))])
    F=both(lambda s:[ell((s*.115,-.06,.33),(.078,.19,.135)),tube([(s*.125,-.16,.35),(s*.130,-.42,.35),(s*.128,-.64,.345),(s*.128,-.80,.365)],[.082,.054,.036,.041])]); B=both(lambda s:[ell((s*.115,-.04,-.45),(.095,.21,.165),(-.2,0,0)),tube([(s*.125,-.16,-.42),(s*.140,-.32,-.40),(s*.136,-.50,-.560),(s*.134,-.68,-.545),(s*.134,-.80,-.520)],[.115,.070,.050,.037,.042])])
    S_=[('torso',(0,.03,.30),(0,.05,-.50),.15),('head',(0,.62,.70),(0,.52,.98),.07),('torso',(0,.14,.42),(0,.44,.60),.11),('tail',(0,.15,-.70),(0,-.40,-.80),.05)]
    for S__,s in(('L',1),('R',-1)): S_+=[('arm'+S__,(s*.125,-.13,.34),(s*.130,-.37,.35),.055),('fore'+S__,(s*.130,-.47,.35),(s*.128,-.94,.37),.04),('leg'+S__,(s*.125,-.12,-.43),(s*.140,-.27,-.40),.075),('shin'+S__,(s*.140,-.37,-.42),(s*.134,-.94,-.51),.04)]
    def ov(c,X): p=c.p; k=ss(-.52,-.66,p[:,1])[:,None]; X=X*(1-k)+lin('#e8dcc8')*(.85+.3*noise(p,50,5)[:,None])*k; b=(ss(.020,.012,np.abs(p[:,0])+.006*noise(p,30,6))*ss(.62,.66,p[:,2])*ss(.5,.53,p[:,1])*(p[:,1]>.575))[:,None]; X=X*(1-b)+lin('#f0e6d4')*b; m=ss(.955,1.0,p[:,2])[:,None]*.75; return X*(1-m)+lin('#3a2a24')*m
    gv=d.add(T_+H+F+B,fur2(*C,belly='#7a5232',seed=62,over=ov,bac=-.24,f=1.3,wet=.18),segw(S_,.026),h=.0122,k=.045,disp=lambda g:-.004*g.noise((9,9,9),63,2),cut=both(lambda s:ell((s*.030,.512,1.030),(.012,.016,.016)))+[ell((0,.468,1.02),(.045,.0055,.05))],name='govde')
    d.add(both(lambda s:tube([(s*.045,.700,.670),(s*.062,.770,.675),(s*.052,.835,.690)],[.022,.029,.004])),fur2(*C,seed=65,f=1.3),'head',h=.0070,name='kulak'); eyes_on(d,gv,(0,.630,.775),(.94,.10,.20),.0195,'#2a1206','#c89a6a',.0,out=.45,pup=.6)
    mn=[]
    for i,t in enumerate(np.linspace(0,1,15)):
        y=.72-.50*t; z=.655-.27*t
        for s in((1,) if i%3 else (1,-1)): L=.20+.10*r.random(); mn.append(tube([(0,y,z-.02),(s*.085,y-.02,z-.035),(s*(.135+.04*t),y-L*.55,z+.0),(s*(.150+.05*t),y-L,z+.02)],[.030,.034,.026,.003]))
    mn+=[tube([(x*.4,.735,.68),(x,.700,.775),(x*1.2,.625,.825)],[.026,.024,.003]) for x in(-.022,.0,.024)]; hp_=hairp('#140c08','#3a261a') if 0 else fur2('#0e0806','#2a1a12','#4a3222',seed=70,f=1.6); d.add(mn,hp_,segw([S_[1],S_[2],S_[0]],.03),h=.0100,name='yele')
    d.add([tube([(x*.3,.17,-.66),(x*.8,.12,-.78),(x*1.3,-.16,-.83+z),(x*1.2,-.50-.08*r.random(),-.80+z)],[.040,.052,.046,.004]) for x,z in((-.045,0),(0,-.03),(.045,0),(.02,.03),(-.02,.03))],hp_,'tail',h=.0110,name='kuyruk'); d.add(both(lambda s:[cap((s*.128,-.825,.375),(s*.128,-.945,.405),.045,.060),cap((s*.134,-.825,-.512),(s*.134,-.945,-.480),.045,.060)]),leather('#1a1210','#5a4a3a'),segw(S_,.02),h=.0080,cut=[box((0,-1.0,0),(.5,.045,.9),.002)],name='toynak')
    # eyer takımı
    lt=leather('#5a2e16','#c08a50'); d.add([ell((0,.235,-.02),(.150,.060,.215)),ell((0,.300,-.215),(.125,.060,.045)),tube([(0,.24,.17),(0,.315,.185),(0,.340,.205)],[.055,.036,.028])]+both(lambda s:[ell((s*.185,.05,.0),(.030,.190,.150)),ell((s*.170,.17,-.02),(.05,.08,.17))]),lt,'torso',h=.0100,k=.02,cut=[ell((0,.03,-.05),(.182,.205,.45))],name='eyer')
    d.add([ell((0,.060,-.05),(.214,.222,.31))],cloth('#1f3f66','#142a48'),'torso',h=.0105,cut=[ell((0,.045,-.05),(.200,.208,.40)),box((0,-.36,0),(.5,.29,.6),.01)],name='ortu'); d.add([tor((0,.03,.17),.212,.014,(1.5708,0,0),1.,1.05,1.6),tor((0,.05,-.16),.212,.012,(1.5708,0,0),1.,1.02,1.6),tor((0,.06,.37),.21,.013,(1.05,0,0),.98,1.12,1.4)],lt,'torso',h=.0085,name='kolan')
    d.add([tor((0,.565,.895),.060,.0085,(.45,0,0),1.05,1.05,1.5),tor((0,.625,.735),.106,.0085,(-.30,0,0),.86,1.10,1.5)]+both(lambda s:[tube([(s*.066,.555,.90),(s*.080,.60,.80),(s*.072,.69,.69)],[.008,.008,.008]),tube([(s*.066,.540,.905),(s*.17,.42,.60),(s*.13,.34,.28),(s*.03,.34,.17)],[.007,.007,.007,.007])]),lt,segw([S_[1],S_[2],S_[0]],.02),h=.0062,name='gem')
    mt=metal('#b08a4a',rust=.05,edge='#ffe0a0',dark='#4a3014'); d.add(both(lambda s:[tor((s*.225,-.235,.03),.050,.0095,(1.5708,1.5708,0),1.,1.1),cap((s*.215,-.19,.03),(s*.205,.02,.02),.008),ell((s*.070,.558,.900),(.012,.016,.016))])+[ell((0,.115,.500),(.030,.034,.016),(-.9,0,0))],mt,'torso',h=.0068,metal=.7,name='uzengi'); d.done(12500,1024)
def wart(c0,c1,c2,seed=1,f=34,mud=None):
    a,b,d=lin(c0),lin(c1),lin(c2)
    def g(c):
        p=c.p; n=noise(p,7,seed,3); k=ss(-.2,.5,n)[:,None]; X=a*(1-k)+b*k; w=worley(p,f,seed+2); q=ss(.34,.12,w[:,0])[:,None]*.55; X=X*(1-q)+d*q; m=ss(.0,-.7,c.nh[:,1])[:,None]*.6; X=X*(1-m)+d*1.1*m
        if mud: z=ss(-.05,.5,noise(p,5,seed+5,3)+.3*(1-c.ao))[:,None]*.75; X=X*(1-z)+lin(mud)*(.8+.4*noise(p,60,seed+6)[:,None])*z
        return lit(c,X,spec=.16,rough=9)
    return g
def toady(name,paint,P2,king=False):
    J=dict(head=(0,.12,.30))
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.27,-.02,.24); J['fore'+S_]=(sg*.34,-.20,.30); J['leg'+S_]=(sg*.30,.0,-.28); J['shin'+S_]=(sg*.42,-.16,-.12)
    d=K(name,.42,J,{k:v for k,v in QP.items() if k!='tail'}); r=np.random.default_rng(4)
    T_=[ell((0,.06,-.04),(.335,.275,.36)),ell((0,.12,.12),(.31,.24,.26)),ell((0,-.05,.12),(.32,.22,.28)),ell((0,.02,-.28),(.24,.20,.20))]; H=[ell((0,.17,.36),(.285,.155,.235)),ell((0,.09,.42),(.275,.10,.215))]+both(lambda s:ell((s*.155,.295,.375),(.078,.082,.080)))
    F=both(lambda s:[tube([(s*.24,-.02,.22),(s*.34,-.20,.30),(s*.335,-.355,.385)],[.095,.064,.050])]+[tube([(s*.335,-.355,.385),(s*(.335+q),-.392,.50)],[.036,.024]) for q in(-.09,-.03,.03,.09)]); B=both(lambda s:[ell((s*.32,-.02,-.20),(.12,.17,.19),(.5,0,s*-.3)),tube([(s*.42,-.14,-.08),(s*.43,-.28,-.28),(s*.41,-.355,-.24)],[.080,.052,.046])]+[tube([(s*.41,-.355,-.24),(s*(.44+q),-.392,-.02-abs(q)*.4)],[.040,.022]) for q in(-.11,-.035,.04,.115)])
    S_=[('torso',(0,.05,.10),(0,.03,-.25),.24),('head',(0,.16,.36),(0,.14,.50),.18)]
    for S__,s in(('L',1),('R',-1)): S_+=[('arm'+S__,(s*.25,-.04,.23),(s*.325,-.17,.285),.07),('fore'+S__,(s*.34,-.23,.31),(s*.335,-.38,.44),.05),('leg'+S__,(s*.30,-.02,-.24),(s*.40,-.12,-.14),.10),('shin'+S__,(s*.425,-.20,-.16),(s*.42,-.38,-.12),.05)]
    W=[]; 
    for _ in range(46 if king else 34): a=r.uniform(-1.9,1.9); z=r.uniform(-.42,.34); R=.30*np.sqrt(max(.05,1-(z/.52)**2)); p=A(np.sin(a)*R*1.08,.075+np.cos(a)*R*.93,z-.0); W.append(ell(p,np.ones(3)*r.uniform(.020,.046)))
    dp=lambda g:.012*(worley(g.pts(),(17,17,17),7)[:,0].reshape(g.n)-.35)-.012*g.noise((8,8,8),8,3); mc=[ell((0,.120,.615),(.262,.032 if not king else .085,.30)),ell((0,.118,.60),(.245,.018,.32))]; gv=d.add(T_+H+F+B+W,paint,segw(S_,.05),h=.0145,k=.06,disp=dp,cut=mc,name='govde',tri=1.); d.add([ell((0,.112,.45),(.232,.055 if king else .036,.20))],skinlike('#6a2220' if not king else '#4a1512'),'head',h=.012,name='agiz',tri=.5,uv=.7)
    if king:
        te=[]
        for i in range(-6,7): a=i*.215; x,z=np.sin(a)*.238,.41+np.cos(a)*.19; L=.085-.004*abs(i)+.02*(i%2); te+=[tube([(x,.195,z),(x*1.02,.195-L*.55,z+.012),(x*.97,.195-L,z+.004)],[.0165,.0125,.0015]),tube([(x*.96,.040,z-.004),(x*.99,.04+L*.5,z+.014),(x*.95,.04+L*.9,z+.006)],[.0155,.0115,.0015])]
        d.add(te,bone('#c8b98a','#5a4522'),'head',h=.0062,name='dis',tri=1.1)
    else: d.add([ell((0,.09,.60),(.05,.018,.05))],skinlike('#a04a4a'),'head',h=.008,name='dil')
    eyes_on(d,gv,(.150,.295,.385),(.55,.22,.80),.036 if not king else .034,P2[0],P2[1],P2[2],out=.62,pup=.5 if not king else .22,n=1.2)
    if king:
        vn=[]
        for i in range(12): a=r.uniform(-1.5,1.5); z=r.uniform(-.38,.10); p=A(np.sin(a)*.30,.07+np.cos(a)*.27,z); n=A(np.sin(a),np.cos(a)*.9,-.3); n/=np.linalg.norm(n); L=r.uniform(.22,.46); sd=A(r.uniform(-1,1),0,r.uniform(-1,.3)); vn.append(tube([p-n*.03,p+n*L*.45,p+n*L*.75+sd*L*.25,p+n*L*.70+sd*L*.65],[.032,.023,.016,.004]))
        d.add(vn,wart('#2a3018','#3f4a22','#5a4a2a',9,60),segw(S_,.04),h=.0085,k=.012,name='dokunac',tri=1.); ms=[]
        for i in range(16): x=r.uniform(-.24,.24); z=.44+np.sqrt(max(0,.045-x*x*.6))*.9; ms.append(tube([(x,.075,z+.0),(x*1.03,-.02-r.uniform(0,.06),z+.025),(x*1.03,-.12-r.uniform(0,.10),z+.0)],[.012,.010,.002]))
        d.add(ms,cloth('#4a5a24','#222c10',dirty=.5),'head',h=.0070,name='yosun'); m_=[]
        for i in range(9): a=r.uniform(-1.3,1.3); z=r.uniform(-.4,.05); p=A(np.sin(a)*.32,.08+np.cos(a)*.285,z); m_+=[tube([p,p+[np.sin(a)*.03,.07,0]],[.012,.010]),ell(p+[np.sin(a)*.035,.08,0],(.042,.022,.042))]
        d.add(m_,spotcap('#8a5a2a','#d8c890'),segw(S_,.04),h=.0075,name='mantar'); d.done(14500,1024)
    else: d.done(8200)
def spotcap(c0,c1,seed=5,f=30): 
    a,b=lin(c0),lin(c1)
    def g(c): w=worley(c.p,f,seed); k=ss(.30,.22,w[:,0])[:,None]; X=a*(1+.25*noise(c.p,20,seed,3)[:,None])*(1-k)+b*k; return lit(c,X,spec=.12)
    return g
def toad(): toady('toad',wart('#3f4a22','#66702f','#a89a5a',3,mud='#3a2c1a'),('#ffb02a','#ffe9a0',.45))
def king(): toady('king',wart('#2a2616','#443c22','#6a5a34',5,30,mud='#1f1810'),('#e81e04','#ff9a2a',1.),True)
def shroom():
    J=dict(head=(0,.34,0))
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.19,.17,.02); J['fore'+S_]=(sg*.245,.06,.05); J['hand'+S_]=(sg*.25,-.06,.09); J['leg'+S_]=(sg*.105,.0,0); J['shin'+S_]=(sg*.115,-.10,0); J['foot'+S_]=(sg*.115,-.22,.0)
    d=K('shroom',.24,J,dict(head='torso',armL='torso',armR='torso',foreL='armL',foreR='armR',shinL='legL',shinR='legR')); d.M.ek={}; del d.M.ek; S_=[('torso',(0,.05,0),(0,.30,0),.17)]
    for S__,s in(('L',1),('R',-1)): S_+=[('arm'+S__,(s*.19,.15,.02),(s*.24,.08,.045),.03),('fore'+S__,(s*.25,.04,.055),(s*.25,-.08,.10),.03),('leg'+S__,(s*.105,-.03,0),(s*.115,-.08,0),.05),('shin'+S__,(s*.115,-.13,0),(s*.12,-.21,.05),.05)]
    def flesh(c): p=c.p; th=np.arctan2(p[:,0],p[:,2]); st=noise(np.c_[th*9,p[:,1]*3,0*th],1,4,3); X=lin('#d8c49c')*(1+.16*st[:,None]); k=ss(.10,-.22,p[:,1]+.06*noise(p,20,5))[:,None]*.55; X=X*(1-k)+lin('#5a4228')*k; r_=np.exp(-((np.hypot(np.abs(p[:,0])-.082,(p[:,1]-.205)*1.0)-.050)/.022)**2)*(p[:,2]>.05); X=X*(1-r_[:,None]*.62*np.array([.8,1,1.])); return lit(c,X,spec=.05)
    B=[ell((0,.10,0),(.215,.185,.200)),ell((0,.24,0),(.170,.150,.160)),ell((0,.03,.02),(.225,.125,.205))]+both(lambda s:[tube([(s*.17,.16,.02),(s*.245,.06,.05),(s*.252,-.05,.095)],[.044,.036,.036])]+[tube([(s*.252,-.05,.095),(s*(.252+q),-.098,.125)],[.017,.009]) for q in(-.028,.0,.028)]+[tube([(s*.10,-.02,0),(s*.115,-.10,0),(s*.118,-.185,.02)],[.078,.066,.062]),ell((s*.12,-.205,.055),(.068,.036,.105))])
    ct=[ell((0,.098,.190),(.066,.050,.10),(.0,0,0)),]+both(lambda s:ell((s*.080,.205,.205),(.036,.040,.060))); gv=d.add(B,flesh,segw(S_,.035),h=.0095,k=.035,cut=ct,disp=lambda g:-.006*noise(np.c_[np.arctan2(g.pts()[:,0],g.pts()[:,2])*11,g.pts()[:,1]*3,0*g.pts()[:,0]],1,6,2).reshape(g.n),name='govde'); d.add([ell((0,.10,.135),(.080,.064,.05))],flat('#2a0c10'),'torso',h=.008,name='agiz',tri=.6)
    d.add([tube([(x,.098+sy*.044*np.sqrt(max(.05,1-(x/.07)**2)),.180),(x,.098+sy*.012,.190)],[.0085,.0012]) for sy in(1,-1) for x in(-.045,-.022,0,.022,.045)],bone('#e0d0a4','#8a6a3a'),'torso',h=.0045,name='dis'); q=A(.080,.205,.150); d.add([ell((s*.080,.203,.150),(.034,.036,.030)) for s in(1,-1)],lambda c:(lambda m,k:lin('#1a0a08')*(1-m)+(lin('#ffc83a')*(1-k)+lin('#fff4c0')*k)*m)(ss(.024,.020,np.hypot(np.abs(c.p[:,0])-.082,c.p[:,1]-.203))[:,None]*(1-ss(.0095,.0075,np.hypot(np.abs(c.p[:,0])-.084,c.p[:,1]-.203))[:,None]),ss(.020,.008,np.hypot(np.abs(c.p[:,0])-.082,c.p[:,1]-.203))[:,None]),'torso',h=.006,glow=.7,name='goz',uv=2.5,tri=1.4)
    def cap_(c): p=c.p; w=worley(p*[1,.7,1],10.5,21); sp=ss(.40,.33,w[:,0]+.05*noise(p,40,3))*ss(.36,.44,p[:,1]); n=noise(p,9,23,3); th=np.arctan2(p[:,0],p[:,2]); X=lin('#a81e14')*(1-.35*ss(-.2,.6,n))[:,None]+lin('#5a0c0a')*(.35*ss(-.2,.6,n))[:,None]; X=X*(1+.10*noise(np.c_[th*26,np.hypot(p[:,0],p[:,2])*6,0*th],1,24,2)[:,None]); X=X*(1-sp[:,None])+lin('#efe2c4')*(1+.12*noise(p,60,5)[:,None])*sp[:,None]; u=ss(-.1,-.5,c.nh[:,1])[:,None]; gl=(.62+.38*np.sin(th*58))[:,None]; return lit(c,X*(1-u)+lin('#cdb384')*gl*u,spec=.12,rough=10)
    cc=A(0,.40,0); r=np.random.default_rng(3); sp=[]
    for _ in range(26): a=r.uniform(0,6.28); q=r.uniform(.1,.93); x,z=np.sin(a)*q*.43,np.cos(a)*q*.43; y=.36+.27*np.sqrt(max(0,1-q*q)); sp.append(ell((x,y,z),np.ones(3)*r.uniform(.022,.050)*[1,.7,1]))
    d.add([ell((0,.36,0),(.455,.275,.455)),tor((0,.375,0),.415,.050)]+sp,cap_,'head',h=.0135,k=.02,cut=[ell((0,.225,0),(.425,.165,.425))],disp=lambda g:-.012*g.noise((5,5,5),25,2),name='sapka',tri=1.,uv=1.); d.add([tor((0,.300,0),.165,.028,(.05,0,0),1.,1.,.55)],flesh,'torso',h=.0085,disp=lambda g:.014*g.noise((26,10,26),3,2),name='etek'); d.done(7600)
# ---------- Taş devler ----------
def stonep(c0,c1,c2,moss=None,seed=3,f=9.,crack=.7,snow=None,ice=False):
    a,b,e=lin(c0),lin(c1),lin(c2)
    def g(c):
        p=c.p; n=noise(p,f*.7,seed,4); s=noise(p,(f*1.2,f*5,f*1.2),seed+3,3); k=np.clip(.5+.45*n+.25*s,0,1)[:,None]; X=b*(1-k)+a*k; w=worley(p,(f*1.0,f*.8,f*1.0),seed+5); cr=ss(.055,.0,w[:,1]-w[:,0])*ss(-.2,.3,noise(p,f*.5,seed+8,2)); X=X*(1-cr[:,None]*crack); ed=ss(.15,.7,c.cv+.2*noise(p,f*5,seed+9))[:,None]*.55; X=X*(1-ed)+e*ed
        if moss: m=ss(.15,.7,c.nh[:,1]*.75+.55*noise(p,f*.8,seed+11,3)+.15*(1-c.ao))[:,None]*.85; X=X*(1-m)+(lin(moss)*(.75+.5*noise(p,90,seed+12,2)[:,None]))*m
        if snow: m=ss(.35,.75,c.nh[:,1]+.35*noise(p,f*1.2,seed+13,3))[:,None]*.9; X=X*(1-m)+lin(snow)*m
        return lit(c,X,cv=.4,spec=.35 if ice else .03,rough=22 if ice else 6)
    return g
def rockd(seed,a=.03,f=6.,b=.012): return lambda g:a*(worley(g.pts(),f,seed)[:,0].reshape(g.n)-.45)*1.5+b*g.noise((f*2.6,)*3,seed+2,3)
def golemy(name,paint,core,ice=False,warden=False,size=768,n=8600):
    J=dict(head=(0,.92,.10))
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.52,.76,.0); J['fore'+S_]=(sg*.62,.34,.02); J['hand'+S_]=(sg*.64,-.16,.10); J['leg'+S_]=(sg*.23,.0,0); J['shin'+S_]=(sg*.25,-.28,.0); J['foot'+S_]=(sg*.25,-.62,.0)
    d=K(name,.68,J,{}); del d.M.ek; r=np.random.default_rng(7); sd=31 if ice else 41; O=dict(h=.017,uv=1.)
    d.add([box((0,.62,-.02),(.42,.27,.30),.10,(.06,0,0)),ell((0,.78,-.08),(.46,.26,.33)),box((0,.24,.0),(.27,.20,.22),.08),box((0,.02,.0),(.30,.14,.21),.07)]+both(lambda s:[box((s*.20,.66,.20),(.19,.16,.12),.06,(0,s*.2,s*.1)),box((s*.34,.90,-.06),(.18,.13,.20),.06,(.1,0,s*-.35))]),paint,'torso',k=.05,disp=rockd(sd,.055,4.6,.016),cut=[box((0,.42,.36),(.35,.010,.2),.004),box((.0,.62,.42),(.010,.18,.12),.004)],name='govde',**O)
    d.add([box((0,1.02,.16),(.165,.155,.175),.05,(.10,0,0)),box((0,1.085,.30),(.155,.040,.055),.018,(.25,0,0)),box((0,.915,.26),(.125,.060,.095),.03)],paint,'head',k=.03,disp=rockd(sd+3,.030,7,.010),cut=[box((s*.065,1.040,.345),(.038,.019,.06),.006,(0,0,s*-.22)) for s in(1,-1)]+[box((0,.958,.36),(.090,.008,.06),.003)],h=.011,uv=1.4,tri=1.3,name='kafa')
    d.add([ell((s*.065,1.038,.300),(.030,.014,.012)) for s in(1,-1)],glow(*core),'head',h=.0055,glow=1.,name='goz'); d.add([ell((0,.62,.292),(.075,.095,.035))]+[tube([(0,.62,.30),(x*.5,.62+y*.5,.315),(x,.62+y,.295)],[.014,.011,.003]) for x,y in((.17,.10),(-.16,.13),(.13,-.15),(-.15,-.11),(.02,.21))],glow(*core),'torso',h=.0085,glow=.9,k=.01,name='cekirdek')
    for S_,sg in(('L',1),('R',-1)):
        a,b,c=J['arm'+S_],J['fore'+S_],J['hand'+S_]; a,b,c=A(*a),A(*b),A(*c); d.add([ell(a+[sg*.05,.05,0],(.20,.19,.20)),box(a*.45+b*.55+[sg*.01,.02,0],(.115,.19,.115),.05,(0,0,sg*.18))],paint,'arm'+S_,k=.04,disp=rockd(sd+5+sg,.050,5.5,.014),name='kol'+S_,**O)
        fs=[box(b*.55+c*.45+[sg*.01,.02,0],(.155,.215,.150),.06,(.12,0,sg*.05)),box(c+[0,.03,.02],(.150,.130,.145),.05)]+[box(c+[sg*(-.095+.064*i),-.105,.075],(.029,.085,.040),.016,(.35,0,0)) for i in range(4)]+[box(c+[-sg*.150,-.02,.08],(.034,.075,.045),.018,(.2,0,sg*.5))]; d.add(fs,paint,'fore'+S_,k=.025,disp=rockd(sd+9+sg,.042,5.5,.012),name='onkol'+S_,**O)
        l,s_,f_=A(*J['leg'+S_]),A(*J['shin'+S_]),A(*J['foot'+S_]); d.add([box(l*.5+s_*.5+[0,.03,0],(.140,.195,.150),.05)],paint,'leg'+S_,k=.03,disp=rockd(sd+13+sg,.040,5.5,.012),name='bacak'+S_,**O); d.add([box(s_*.5+f_*.5+[0,-.01,0],(.150,.170,.155),.05),box(f_+[0,.015,.060],(.165,.070,.225),.04)]+[box(f_+[q,-.005,.275],(.045,.050,.050),.02) for q in(-.10,0,.10)],paint,'shin'+S_,k=.03,disp=rockd(sd+17+sg,.036,5.5,.010),name='ayak'+S_,**O)
    if ice:
        cr=[]; g_=stonep('#7fbfe0','#3f86b8','#eafaff',seed=51,ice=True,crack=.2)
        for x,y,z,L,tx,tz in((-.30,.95,-.12,.44,-.35,-.2),(-.12,1.02,-.18,.36,-.1,-.35),(.14,1.0,-.18,.50,.15,-.3),(.32,.95,-.10,.38,.4,-.15),(.42,.90,.05,.28,.55,.1),(-.44,.90,.05,.30,-.55,.1)): cr.append(tube([(x,y-.06,z),(x+tx*L*.45,y+L*.55,z+tz*L*.45),(x+tx*L*.8,y+L,z+tz*L*.8)],[.070,.052,.004],n=3))
        d.add(cr,g_,'torso',h=.013,glow=.18,name='buz'); 
        for S_,sg in(('L',1),('R',-1)): c=A(*J['fore'+S_]); d.add([tube([c+[sg*.10,-.05-.12*i,0],c+[sg*.24,.02-.12*i,-.04],c+[sg*.32,.12-.12*i,-.07]],[.045,.032,.003],n=3) for i in range(3)],g_,'fore'+S_,h=.011,glow=.18,name='buz'+S_)
        d.add([tube([(x,1.13,.10-abs(x)*.6),(x*1.5,1.24+.07*(x==0),.06-abs(x)*.6),(x*1.7,1.32+.13*(x==0),.02-abs(x)*.5)],[.040,.030,.003],n=3) for x in(-.13,-.065,0,.065,.13)],g_,'head',h=.010,glow=.35 if warden else .18,name='tac'); d.add([tube([(x,.44,.27),(x,.33-.08*(i%2),.275)],[.018,.002],n=3) for i,x in enumerate(np.linspace(-.24,.24,8))],g_,'torso',h=.008,glow=.1,name='sarkit')
    if warden:
        h=A(*J['handR']); mt=metal('#4a5a70',rust=.05,edge='#c8dcec',dark='#141c28'); d.add([cap(h+[0,-.03,-.42],h+[0,-.03,1.02],.038,.042)]+[tor(h+[0,-.03,z],.045,.012,(1.5708,0,0)) for z in(-.38,-.1,.2,.6)],mt,'weapon',h=.011,metal=.35,name='sap'); q=h+[0,-.03,1.05]; d.add([box(q,(.17,.30,.19),.05)],stonep('#8fcbe8','#4a90c0','#f0fcff',seed=61,ice=True,crack=.35),'weapon',h=.015,disp=rockd(63,.05,5,.012),glow=.10,name='tokmak'); d.add([box(q+[0,y,0],(.185,.030,.205),.012) for y in(-.17,.17)]+[tube([q+[0,s*.28,0],q+[0,s*.52,0]],[.085,.004],n=3) for s in(1,-1)],mt,'weapon',h=.012,metal=.35,name='cember'); d.add([box((s*.30,.93,.02),(.21,.11,.24),.05,(0,0,s*-.30)) for s in(1,-1)],mt,'torso',h=.013,metal=.35,disp=rockd(66,.02,7,.006),name='omuzluk')
    d.done(n,size)
def golem(): golemy('golem',stonep('#8a8272','#4f4a40','#b8b09a',moss='#4a5a24',seed=3),('#ff9a2a','#fff0b0'))
def iceg(): golemy('iceg',stonep('#7f9fb8','#3f5f7c','#d8ecf8',snow='#eaf4fa',seed=13,crack=.5,ice=True),('#4fc8ff','#f0fcff'),ice=True)
def warden(): golemy('warden',stonep('#5f7f9c','#26405c','#c8e4f4',snow='#e4f0f8',seed=23,crack=.6,ice=True),('#3fd0ff','#f4ffff'),ice=True,warden=True,size=1024,n=14500)

# ---------- Ağaç devler ----------
def bark(c0,c1,c2,moss=None,seed=3,f=1.,lava=None):
    a,b,e=lin(c0),lin(c1),lin(c2)
    def g(c):
        p=c.p; th=np.arctan2(p[:,0],p[:,2]); q=np.c_[p[:,0]*17*f,p[:,1]*3.2*f,p[:,2]*17*f]; wv=noise(p,5,seed+2,2)[:,None]*1.4; s=np.abs(noise(q+wv,1,seed,3)); n=noise(p,9*f,seed+4,3); k=ss(.02,.34,s)[:,None]
        X=b*(1-k)+a*k; X=X*(1+.28*n[:,None]); ed=ss(.2,.8,c.cv+.5*ss(.3,.55,s))[:,None]*.5; X=X*(1-ed)+e*ed
        if moss: m=ss(.25,.75,c.nh[:,1]*.6+.6*noise(p,6*f,seed+11,3)+.12)[:,None]*.85; X=X*(1-m)+lin(moss)*(.7+.6*noise(p,70,seed+12,2)[:,None])*m
        return lit(c,X,cv=.5,spec=.03,rough=6)
    return g
def barkd(seed,a=.03,f=1.): return lambda g:a*(np.abs(noise(np.c_[g.pts()[:,0]*17*f,g.pts()[:,1]*3.2*f,g.pts()[:,2]*17*f]+noise(g.pts(),5,seed+2,2)[:,None]*1.4,1,seed,3)).reshape(g.n)-.2)*-1.+.4*a*g.noise((8,8,8),seed+5,2)
def leafp(c0,c1,c2,seed=5):
    a,b,e=lin(c0),lin(c1),lin(c2)
    def g(c): n=noise(c.p,13,seed,3); k=np.clip(.5+.9*n,0,1)[:,None]; X=a*(1-k)+b*k; w=ss(.25,.55,noise(c.p,4.5,seed+3,2))[:,None]*.8; X=X*(1-w)+e*(.8+.5*k)*w; v=.86+.14*np.sin(noise(c.p,34,seed+5,1)*9); return lit(c,X*v[:,None],cv=.6,spec=.06)
    return g
def leaf(p,v,L,w,r): v=A(*v)/np.linalg.norm(v); sd=np.cross(v,[0,1,.01]); return tube([p,p+v*L*.45+sd*r.uniform(-.1,.1)*L,p+v*L-A(0,.10*L,0)],[w*.55,w,.004],n=4)
def rooty(name,big):
    J=dict(head=(0,1.34,.30))
    for S_,sg in(('L',1),('R',-1)): J['arm'+S_]=(sg*.60,1.14,.02); J['fore'+S_]=(sg*.84,.52,.08); J['hand'+S_]=(sg*.90,-.18,.24); J['leg'+S_]=(sg*.27,.0,0); J['shin'+S_]=(sg*.33,-.54,.06); J['foot'+S_]=(sg*.33,-1.18,.0)
    d=K(name,1.24,J,{}); del d.M.ek; r=np.random.default_rng(17 if big else 23); sd=71 if big else 91; bk=bark('#6a4c32','#2a1a10','#a8845c',moss='#46561c' if big else '#3c4a1c',seed=sd) if big else bark('#7a6244','#33261a','#b89a70',moss='#5a5a22',seed=sd); O=dict(h=.0185 if big else .023)
    T_=[ell((0,.78,-.04),(.44,.44,.33)),ell((0,1.10,-.06),(.56,.24,.34)),ell((0,.36,.02),(.33,.36,.27)),ell((0,.02,.0),(.36,.22,.27)),tube([(0,1.1,.05),(0,1.24,.18),(0,1.33,.27)],[.24,.20,.17])]+both(lambda s:[tube([(s*.10,.95,.27),(s*.28,.72,.25),(s*.22,.36,.24),(s*.05,.1,.26)],[.05,.07,.055,.03]),tube([(s*.12,1.22,-.05),(s*.40,1.20,.12),(s*.62,1.10,.08)],[.10,.10,.09])])
    d.add(T_,bk,'torso',k=.07,disp=barkd(sd,.075),name='govde',**O)
    # yüz: çıkık kaş, burun kökü, açık ağız
    hd=[ell((0,1.36,.40),(.185,.235,.200)),ell((0,1.44,.52),(.175,.045,.075),(.35,0,0)),tube([(0,1.45,.57),(0,1.34,.635),(0,1.29,.60)],[.040,.050,.030]),ell((0,1.19,.50),(.125,.060,.095)),tube([(0,1.18,.54),(.01,1.04,.52),(-.02,.90,.48)],[.075,.05,.006])]+both(lambda s:[ell((s*.115,1.31,.50),(.060,.055,.060)),tube([(s*.05,1.17,.55),(s*.08,1.02,.53),(s*.10,.90,.50)],[.05,.032,.005]),tube([(s*.09,1.47,.53),(s*.18,1.52,.50),(s*.25,1.58,.42)],[.045,.035,.008])]); d.add(hd,bk,'head',h=.0115,k=.028,disp=barkd(sd+1,.030,1.5),cut=[ell((s*.082,1.395,.605),(.046,.030,.060),(0,0,s*.35)) for s in(1,-1)]+[ell((0,1.235,.63),(.105,.030,.085),(.1,0,0))],name='yuz',uv=1.7,tri=1.6)
    d.add([ell((s*.082,1.392,.560),(.034,.022,.020)) for s in(1,-1)],glow('#7aff3a' if big else '#ffb43a','#f6ffd8'),'head',h=.006,glow=1.,name='goz',uv=2); d.add([tube([(x,1.235+s*.032,.60-abs(x)*.5),(x*.95,1.235-s*.006,.625-abs(x)*.5)],[.014,.002],n=4) for s in(1,-1) for x in(-.075,-.045,-.015,.015,.045,.075)],wood('#b89868','#5a4022'),'head',h=.0065,name='dis')
    # boynuz dallar
    an=[]; tw=[]
    for s in(1,-1):
        for M_ in([(.09,1.52,.34),(.26,1.78,.26),(.36,2.02,.22),(.32,2.26,.26),(.40,2.46,.24)],[(.25,1.76,.26),(.46,1.86,.20),(.62,2.04,.16)],[(.35,2.0,.22),(.52,2.16,.24),(.58,2.34,.28)],[(.10,1.54,.32),(.13,1.80,.14),(.10,2.02,.06)]): P=[A(*q)*[s*(1 if big else .8),1,1]+[0,0,0] for q in M_]; an.append(tube(P,np.linspace(.050 if M_[0][0]<.12 else .034,.008,len(P)))); tw.append(P[-1]); tw.append(P[-2])
    d.add(an,bark('#5a4530','#2a1c12','#a08058',seed=sd+7,f=2),'head',tri=.7,h=.0140,k=.015,name='dal')
    lf=leafp('#2c4a14','#4f7a22','#a86a1c',sd) if big else leafp('#4a4a18','#7a6a22','#a8541a',sd); L=[leaf(p+r.normal(0,.03,3),r.normal(0,1,3)+[0,.3,0],r.uniform(.15,.24),.045,r) for p in tw for _ in range(2 if big else 1)]; d.add(L,lf,'head',tri=.6,h=.0150,name='yaprak1',uv=.8) if L else 0
    # yele ve sırt pelerini
    ml=[]
    for row,(y,z0,rr,n_) in enumerate(((1.52,.22,.24,9),(1.36,.12,.38,11),(1.22,.05,.52,12))[0 if big else 1:]): 
        for a in np.linspace(-2.6,2.6,n_): 
            p=A(np.sin(a+3.1416)*rr,y+.03*np.cos(a*3),z0+np.cos(a+3.1416)*rr*.8); v=A(np.sin(a+3.1416)*.75,-.75,np.cos(a+3.1416)*.6)+r.normal(0,.18,3); ml.append(leaf(p,v,r.uniform(.28,.42),.066,r))
    d.add(ml,lf,'torso',tri=.6,h=.0200 if big else .026,k=.0,name='yele',uv=.8)
    cp=[leaf(A(x+r.uniform(-.04,.04),y,-.30-.10*(1.1-y)),A(x*.35,-1,-.30)+r.normal(0,.10,3),r.uniform(.34,.48),.085,r) for i,y in enumerate(np.linspace(1.12,-.10 if big else .5,5 if big else 2)) for x in np.linspace(-.44+.02*i,.44-.02*i,5)]; d.add([ell((0,.55 if big else .8,-.36),(.42,.62 if big else .34,.035),(.10,0,0))]+cp,lf,'torso',tri=.6,h=.0210,name='pelerin',uv=.7)
    for S_,sg in(('L',1),('R',-1)):
        a,b,c=[A(*J[q+S_]) for q in('arm','fore','hand')]; d.add([ell(a+[sg*.02,.05,0],(.215,.200,.215)),tube([a,a*.5+b*.5+[sg*.05,0,-.03],b],[.150,.125,.110]),tube([a+[0,.1,.1],a*.5+b*.5+[sg*.10,0,.09],b+[0,.05,.08]],[.05,.05,.03])]+[tube([a+[sg*x,.14,z],a+[sg*(x+.10),.30,z*1.6],a+[sg*(x+.13),.44+x,z*1.8]],[.045,.028,.004]) for x,z in((.02,.05),(.12,-.05),(-.06,-.1))],bk,'arm'+S_,k=.04,disp=barkd(sd+3+sg,.050),name='kol'+S_,**O)
        fg=[tube([c+[sg*x,-.05,z],c+[sg*(x*1.5+.015),-.20,z+.09],c+[sg*(x*1.6),-.36,z+.07],c+[sg*x*1.3,-.46,z+.0]],[.048,.038,.027,.005]) for x,z in((-.085,.05),(-.03,.08),(.035,.08),(.09,.03))]+[tube([c+[-sg*.08,.02,.02],c+[-sg*.18,-.10,.10],c+[-sg*.17,-.24,.12]],[.045,.034,.005])] if S_=='L' or not big else [tube([c+[sg*x,.00,.09],c+[sg*(x+.0),-.075,.10],c+[sg*(x*.8),-.095,.0],c+[sg*x*.8,-.04,-.07]],[.045,.042,.036,.016]) for x in(-.10,-.035,.035,.10)]
        d.add([ell(b,(.120,.125,.120)),tube([b,b*.45+c*.55+[sg*.02,.02,0],c],[.105,.155,.105]),ell(c,(.115,.100,.115)),tube([b+[sg*.05,.06,-.06],b+[sg*.14,.22,-.12],b+[sg*.17,.36,-.13]],[.045,.026,.004])]+fg,bk,'fore'+S_,k=.028,disp=barkd(sd+5+sg,.042),name='onkol'+S_,**O)
        l,s_,f_=[A(*J[q+S_]) for q in('leg','shin','foot')]; d.add([ell(l+[0,-.02,0],(.185,.17,.19)),tube([l,l*.5+s_*.5+[0,0,.04],s_],[.180,.165,.125])],bk,'leg'+S_,k=.04,disp=barkd(sd+9+sg,.050),name='bacak'+S_,**O)
        rt=[tube([f_+[0,.18,0],f_+[np.sin(q)*.18,.07,np.cos(q)*.18],f_+[np.sin(q)*.34,-.005,np.cos(q)*.36],f_+[np.sin(q+.2)*.46,-.025,np.cos(q+.2)*.50]],[.085,.066,.042,.007]) for q in(-.75,-.25,.28,.8,2.3,-2.4)]; d.add([ell(s_,(.135,.14,.135)),tube([s_,s_*.5+f_*.5,f_+[0,.10,0]],[.125,.125,.140])]+rt,bk,'shin'+S_,k=.035,disp=barkd(sd+13+sg,.045),name='ayak'+S_,**O)
    if big:
        h=A(*J['handR']); d.add([tube([h+[0,-.03,-.55],h+[.01,-.03,-.1],h+[-.015,-.02,.4],h+[0,0,.80]],[.040,.052,.058,.075])]+[tube([h+[np.cos(q)*.05,np.sin(q)*.05,.55],h+[np.cos(q+.8)*.20,np.sin(q+.8)*.20,.82],h+[np.cos(q+1.3)*.19,np.sin(q+1.3)*.19,1.12],h+[np.cos(q+1.5)*.06,np.sin(q+1.5)*.06,1.34]],[.045,.046,.034,.006]) for q in np.arange(5)*1.2566],bk,'weapon',h=.0120,k=.02,disp=barkd(sd+21,.030,1.5),name='asa')
        d.add([tube([h+[x,y,.70],h+[x*1.5,y*1.5,.70+L_*.6],h+[x*1.7,y*1.7,.72+L_]],[.05,w_,.004],n=3) for x,y,L_,w_ in((0,0,.78,.105),(.07,.03,.52,.060),(-.06,.05,.50,.062),(.0,-.075,.56,.060))],glow('#1fbf4a','#c8ffd0'),'weapon',h=.0110,glow=.85,name='kristal'); d.add([ell((x,y,z),(.028,.05,.02)) for x,y,z in((.0,.74,.31),(.10,.86,.30),(-.12,.84,.30),(.08,.60,.29),(-.07,.56,.28))],glow('#3aff5a','#e8ffd8'),'torso',h=.0085,glow=.8,name='oz')
    d.add([q for _ in range(9 if big else 3) for q in (lambda p,s:[tube([p,p+[0,.05,0]],[.016,.014]),ell(p+[0,.065,0],(.052*s,.028*s,.052*s))])(A(r.choice([-1,1])*r.uniform(.42,.62),1.27+r.uniform(-.02,.06),r.uniform(-.12,.12)),r.uniform(.7,1.2))],spotcap('#a83a1c' if big else '#b8762a','#f0deb0',7,34),'torso',h=.0085,name='mantar'); d.done(15000 if big else 9500,1024 if big else 768)
def boss(): rooty('boss',True)
def root(): rooty('root',False)
# ---------- Örümcek, yengeç ----------
def crawler(name,hip,U,E,foot,head,extra=()):
    n=len(U); J=dict(head=head,**dict(extra)); P={'head':'torso'}; yaw={}; F=[]
    for k_,_ in extra: P[k_]='torso'
    for i in range(2*n):
        u,e,y=U[i%n]; sg=1 if i<n else -1; u=A(*u)*[sg,1,1]; e=A(*e)*[sg,1,1]; J['u%d'%i]=u; J['d%d'%i]=e; P['u%d'%i]='torso'; P['d%d'%i]='u%d'%i; yaw['u%d'%i]=y*sg; v=(e-u)*[1,0,1]; v/=np.linalg.norm(v); F.append(e+v*foot+A(0,-hip+.01-e[1],0))
    return K(name,hip,J,P,yaw=yaw),F
def spidery(name,queen):
    U=[((-.15,.05,.16),(-.40,.39,.42),-.75),((-.15,.05,.04),(-.49,.39,.15),-1.27),((-.15,.05,-.08),(-.50,.39,-.16),-1.79),((-.15,.05,-.20),(-.42,.39,-.44),-2.31)]; d,F=crawler(name,.5,U,None,.42,(0,.03,.24)); r=np.random.default_rng(5); C=('#120c10','#3a2030','#8a5a6a') if queen else ('#1c140e','#4a3422','#9a7a54'); ac='#c81e2a' if queen else '#d8762a'
    def ab(c,X): 
        p=c.p; z=p[:,2]; m=(ss(.045,.030,np.abs(np.abs(p[:,0])-.06-.05*np.sin(z*22))) if not queen else ss(.0,.012,.075-np.abs(p[:,0])*1.-.055*np.abs(np.sin((z+.42)*14))))*(z<-.18)*(p[:,1]>.10); m=(m*(1-.4*noise(p,30,3)))[:,None].clip(0,1); return X*(1-m)+lin(ac)*m
    fu=fur2(*C,seed=6,f=1.2,over=ab); hr=lambda pts,L,rr:[tube([p,p+n*L*.6+[0,0,-.01],p+n*L-[0,.01,.02]],[rr,rr*.6,.0012],n=3) for p,n in pts]
    S_=[('torso',(0,.05,.10),(0,.10,-.50),.2)]; ab_=[ell((0,.03,.03),(.175,.125,.225)),ell((0,.06,-.18),(.07,.06,.10)),ell((0,.14,-.47),(.285,.255,.330) if not queen else (.335,.300,.380)),tube([(0,.08,-.74),(0,.04,-.86),(0,.03,-.92)],[.06,.035,.008])]
    P_=[]
    for _ in range(70): a=r.uniform(-1.7,1.7); q=r.uniform(-1,1); R=np.sqrt(1-q*q); n=A(np.sin(a)*R,np.cos(a)*R,q); P_.append((A(0,.14,-.47)+n*(A(.27,.24,.315) if not queen else A(.32,.285,.365)),n))
    d.add(ab_+hr(P_,.085,.010),fu,'torso',h=.0100,k=.02,disp=lambda g:-.008*g.noise((18,18,10),7,3),name='govde')
    hp=[ell((0,.045,.255),(.105,.095,.110)),ell((0,.005,.33),(.075,.065,.060))]; gv=d.add(hp+hr([(A(x,.13,.24),A(x*3,1,.3)) for x in(-.07,-.03,.03,.07)],.06,.008),fu,'head',h=.0075,k=.02,name='kafa',tri=1.4,uv=1.3)
    d.add(both(lambda s:[tube([(s*.040,.0,.345),(s*.052,-.045,.400),(s*.045,-.11,.405)],[.036,.030,.017]),tube([(s*.10,.01,.27),(s*.17,.05,.42),(s*.13,-.10,.50)],[.026,.022,.010])]),fur2(*C,seed=8),'head',h=.0070,name='cene'); d.add(both(lambda s:tube([(s*.045,-.10,.405),(s*.036,-.165,.395),(s*.018,-.205,.365)],[.015,.010,.0015])),leather('#1a0a0a','#a8583a') if not queen else leather('#3a0808','#ff6a4a'),'head',h=.0048,name='dis')
    d.add([ell((s*x,y,z),(q,q,q)) for s in(1,-1) for x,y,z,q in((.028,.085,.352,.022),(.066,.092,.322,.016),(.045,.125,.310,.012),(.084,.118,.275,.010))],glow('#ff2a1a' if queen else '#ffa01a','#ffe0b0'),'head',h=.0052,glow=.9,name='goz',uv=1.6)
    if queen: d.add([tube([(x,.13,z),(x*1.5,.22+.05*(x==0),z-.01),(x*1.8,.31+.10*(x==0),z-.05)],[.022,.015,.002]) for x,z in((-.075,.18),(-.04,.20),(0,.21),(.04,.20),(.075,.18))]+[tube([p,p+n*.10,p+n*.18-[0,0,.05]],[.030,.018,.002]) for p,n in[(A(x,.14+.29*np.sqrt(1-min(.95,(x/.34)**2)),z),A(x*2,1,-.3)) for x,z in((0,-.30),(.13,-.38),(-.13,-.38),(0,-.52),(.15,-.60),(-.15,-.60))]],bone('#4a1a1e','#140608'),segw([('head',(0,.14,.24),(0,.2,.2),.05),S_[0]],.02),h=.0085,name='tac')
    for i in range(8):
        u,e,f=A(*d.J['u%d'%i]),A(*d.J['d%d'%i]),F[i]; h1=[(u*(1-t)+e*t,A(0,1,0)*.8+r.normal(0,.5,3)) for t in(.35,.55,.75,.95)]; h2=[(e*(1-t)+f*t,(e-u)/np.linalg.norm(e-u)*.8+r.normal(0,.4,3)) for t in(.12,.28,.44,.6)]; bw=lambda c,X:X
        d.add([tube([u*.92,u*.5+e*.5+[0,.045,0],e],[.050,.042,.036])]+hr(h1,.06,.009),fur2(*C,seed=20+i),'u%d'%i,h=.0085,name='u%d'%i,tri=.75); d.add([ell(e,(.040,.040,.040)),tube([e,e*.55+f*.45+(f-e)*[.10,0,.10],f+[0,.05,0],f],[.036,.028,.016,.004])]+hr(h2,.055,.008),fur2(C[0],C[1],ac if not queen else '#a02a3a',seed=30+i),'d%d'%i,h=.0085,name='d%d'%i,tri=.75)
    d.done(13000 if queen else 8600,1024 if queen else 768)
def spider(): spidery('spider',False)
def queen(): spidery('queen',True)
def crab():
    U=[((-.36,0,.12),(-.56,.10,.25),-1.0),((-.36,0,-.08),(-.59,.10,-.03),-1.35),((-.36,0,-.28),(-.60,.10,-.31),-1.7)]; d,F=crawler('crab',.42,U,None,.26,(0,.10,.28),(('armL',(.36,.02,.22)),('armR',(-.36,.02,.22)))); sh=stonep('#7a8a90','#3c4a54','#c4ccc8',moss='#3f5a3a',seed=43,f=8.,crack=.6); r=np.random.default_rng(8)
    rk=[]
    for _ in range(17): a=r.uniform(-1.5,1.5); z=r.uniform(-.32,.16); rk.append(ell((np.sin(a)*.36,.10+np.cos(a)*.21*np.sqrt(max(.1,1-(z/.42)**2)),z-.02),np.ones(3)*r.uniform(.045,.095)))
    d.add([ell((0,.10,-.05),(.455,.225,.375)),ell((0,.0,-.03),(.40,.13,.33))]+rk+[tube([(x,.12,.26-abs(x)*.35),(x*1.05,.15,.36-abs(x)*.35)],[.04,.006]) for x in(-.3,-.2,-.1,.1,.2,.3)],sh,'torso',h=.0125,k=.03,disp=rockd(45,.030,8,.010),name='kabuk'); ch=lambda sd_:wart('#3a5a66','#5f8a92','#d8a87a',sd_,40)
    d.add([ell((0,.0,.26),(.17,.075,.09))]+[tube([(x,.0,.33),(x*1.1,-.055,.365),(x*.8,-.10,.34)],[.024,.018,.005]) for x in(-.09,-.045,0,.045,.09)],ch(46),'head',h=.0075,k=.012,name='agiz'); d.add(both(lambda s:tube([(s*.085,.06,.29),(s*.10,.16,.34),(s*.105,.235,.36)],[.026,.020,.022])),ch(47),'head',h=.0070,name='sap'); d.add([ell((s*.106,.262,.365),(.036,.038,.036)) for s in(1,-1)],lambda c:lit(c,lin('#0e0a0a')*(1-ss(.018,.0,np.hypot(np.abs(c.p[:,0])-.112,c.p[:,1]-.275)))[:,None]+lin('#ffd27a')*ss(.012,.004,np.hypot(np.abs(c.p[:,0])-.112,c.p[:,1]-.275))[:,None],spec=.6),'head',h=.0065,name='goz')
    for S_,s,q in(('L',1,1.),('R',-1,1.28)):
        a=A(s*.36,.02,.22); w=a+[s*.13,.03,.16]; t=w+A(-s*.09,.0,.18)*q; M_=[tube([a,a+[s*.10,.06,.05],w],[.070,.068,.062]),ell(w+A(-s*.03,.02,.10)*q,A(.105,.115,.150)*q,(0,-s*.45,0)),tube([w+A(-s*.0,.06,.18)*q,w+A(-s*.06,.10,.31)*q,w+A(-s*.17,.075,.40)*q],[.070*q,.052*q,.006]),tube([w+A(-s*.05,-.02,.18)*q,w+A(-s*.12,-.04,.29)*q,w+A(-s*.20,.0,.37)*q],[.056*q,.040*q,.006])]+[ell(w+A(-s*(.02+.035*i),.115+.008*i,.05+.05*i)*q,(.026,.024,.026)) for i in range(4)]
        d.add(M_,wart('#4a5a66','#8a6a5a','#e0b88a',48,36),'arm'+S_,h=.0100,k=.016,disp=rockd(49,.012,14,.005),name='kiskac'+S_,tri=1.2)
    for i in range(6): u,e,f=A(*d.J['u%d'%i]),A(*d.J['d%d'%i]),F[i]; d.add([tube([u*.9,u*.5+e*.5+[0,.03,0],e],[.055,.055,.044])],ch(50+i),'u%d'%i,h=.0095,name='u%d'%i); d.add([ell(e,(.047,.047,.047)),tube([e,e*.5+f*.5+[0,.03,0]+(f-e)*[.2,0,.2],f],[.044,.036,.005])],ch(60+i),'d%d'%i,h=.0095,name='d%d'%i)
    d.done(8600)
# ---------- Sülük, yarasa, ayaz ruhu ----------
def leech():
    J=dict(head=(0,.02,.34),tail=(0,0,-.14),tail2=(0,0,-.54)); d=K('leech',.26,J,{'head':'torso','tail':'torso','tail2':'tail'}); S_=[('torso',(0,0,.28),(0,0,-.08),.2),('head',(0,.03,.40),(0,.06,.62),.18),('tail',(0,0,-.20),(0,0,-.48),.17),('tail2',(0,0,-.60),(0,0,-.95),.1)]
    def pt(c): p=c.p; z=p[:,2]; th=np.arctan2(p[:,0],p[:,1]); k=ss(-.3,.6,noise(p,8,3,3))[:,None]; X=lin('#2c1420')*(1-k)+lin('#6a2f44')*k; b=ss(.35,.9,np.cos(z*46)+.3*noise(p,20,5))[:,None]*.45; X=X*(1-b)+lin('#160a10')*b; w=worley(p,24,7); q=ss(.26,.16,w[:,0])[:,None]*(np.abs(th)<1.5)[:,None]*.8; X=X*(1-q)+lin('#b8a044')*q; m=ss(.0,-.7,c.nh[:,1])[:,None]*.7; X=X*(1-m)+lin('#9a6a62')*m; return lit(c,X,spec=.55,rough=20)
    B=[tube([(0,.06,.62),(0,.06,.46),(0,.02,.22),(0,.02,-.12),(0,.0,-.46),(0,-.05,-.76),(0,-.09,-1.02)],[.160,.185,.215,.235,.200,.125,.030])]; d.add(B+[tor((0,.065,.665),.115,.040,(1.5708,0,0))],pt,segw(S_,.05),h=.0110,k=.03,cut=[ell((0,.065,.70),(.098,.098,.17))],disp=lambda g:.016*np.cos(g.pts()[:,2]*46).reshape(g.n)*1.-.010*g.noise((14,14,14),5,2),name='govde',tri=1.); d.add([ell((0,.065,.53),(.118,.118,.045))],skinlike('#8a1a24'),'head',h=.009,name='bogaz',tri=.6)
    d.add([tube([A(0,.065,z)+A(np.cos(a),np.sin(a),0)*R,A(0,.065,z+.045)+A(np.cos(a),np.sin(a),0)*R*.62],[.0145,.0012],n=4) for R,z,n in((.112,.685,16),(.085,.610,11)) for a in np.arange(n)/n*6.283],bone('#e8dcb4','#8a6a3a'),'head',h=.0052,name='dis',tri=1.2); d.add([ell((s*x,y,z),(q,q,q)) for s in(1,-1) for x,y,z,q in((.075,.215,.53,.019),(.115,.175,.50,.014),(.040,.235,.48,.013))],glow('#c8ff3a','#fbffd8'),'head',h=.0055,glow=.8,name='goz',uv=1.6)
    r=np.random.default_rng(3); d.add([tube([(x,.0+.21-abs(x)*.5,z),(x*1.5,.29-abs(x)*.4,z-.05),(x*1.7,.33-abs(x)*.5,z-.12)],[.026,.017,.002]) for z in np.linspace(.36,-.46,7) for x in(-.08,.08)],pt,segw(S_,.04),h=.0080,name='diken'); d.done(6500)
def poly(pts,y,t):
    P=np.array(pts,float); hi=P.max(0); lo=P.min(0)
    def f(X,Y,Z):
        px,pz=np.broadcast_arrays(X,Z)[0]*1.,np.broadcast_arrays(X,Z)[1]*1.; D=np.full(px.shape,9.); sg=np.ones(px.shape)
        for i in range(len(P)):
            a,b=P[i],P[i-1]; ex,ez=b-a; wx,wz=px-a[0],pz-a[1]; q=np.clip((wx*ex+wz*ez)/(ex*ex+ez*ez),0,1); D=np.minimum(D,(wx-ex*q)**2+(wz-ez*q)**2); c1=pz>=a[1]; c2=pz<b[1]; c3=ex*wz>ez*wx; sg=np.where((c1&c2&c3)|(~c1&~c2&~c3),-sg,sg)
        return np.maximum(sg*np.sqrt(D),np.abs(Y-y(px,pz))-t)
    return A(lo[0]-.02,-.4,lo[1]-.02),A(hi[0]+.02,.6,hi[1]+.02),f
def bat():
    J=dict(head=(0,.17,.05),armL=(.10,.06,-.03),armR=(-.10,.06,-.03),foreL=(.44,.18,-.06),foreR=(-.44,.18,-.06)); d=K('bat',1.35,J,{'head':'torso','foreL':'armL','foreR':'armR'}); C=('#1a100e','#4a2c24','#8a5c48'); fu=fur2(*C,seed=5,f=1.6)
    r=np.random.default_rng(6); rows=[(A(np.sin(a)*.12,y,np.cos(a)*.11),A(np.sin(a),-.1,np.cos(a))) for y in(.14,.06,-.03,-.12) for a in np.linspace(0,5.6,9)]; d.add([ell((0,.02,0),(.135,.185,.125)),ell((0,-.13,-.01),(.095,.10,.09)),ell((0,.10,.03),(.12,.09,.11))]+tufts(rows,2,.075,.017,(0,-1.,0),.15)+both(lambda s:[tube([(s*.05,-.17,.0),(s*.075,-.25,.03),(s*.07,-.30,.0)],[.036,.026,.018])]),fu,'torso',h=.0085,k=.02,name='govde'); d.add([tube([(s*(.07+x),-.295,.0),(s*(.07+x*1.6),-.345,.03),(s*(.07+x*1.6),-.375,.005)],[.013,.010,.0015]) for s in(1,-1) for x in(-.022,0,.022)],leather('#1a1210','#6a5a4a'),'torso',h=.0048,name='pence')
    gv=d.add([ell((0,.255,.070),(.092,.088,.095)),ell((0,.235,.150),(.050,.042,.055)),ell((0,.268,.170),(.030,.028,.028))]+both(lambda s:[ell((s*.055,.245,.115),(.036,.036,.045)),tube([(s*.055,.31,.05),(s*.095,.42,.035),(s*.115,.525,.005)],[.040,.052,.004])]),fur2(*C,seed=8,f=1.6),'head',h=.0068,k=.016,cut=[ell((0,.205,.195),(.034,.021,.05))]+[ell((s*.092,.41,.075),(.024,.075,.035),(0,0,-s*.25)) for s in(1,-1)],name='kafa',tri=1.5,uv=1.4); d.add([ell((0,.207,.150),(.034,.022,.030))],skinlike('#7a1a1e'),'head',h=.006,name='agiz'); d.add(both(lambda s:tube([(s*.020,.226,.188),(s*.018,.180,.192)],[.0085,.0012]))+both(lambda s:tube([(s*.014,.188,.182),(s*.013,.214,.188)],[.006,.001])),bone('#efe4c4','#a08a5a'),'head',h=.0040,name='dis',tri=1.6); eyes_on(d,gv,(0,.268,.09),(.42,.10,.90),.0165,'#ff3a1a','#ffd0a0',1.,out=.45,pup=.25)
    yf=lambda px,pz:.06+np.where(np.abs(px)<.44,(np.abs(px)-.10)*.353,.12-(np.abs(px)-.44)*.30)+.035*np.sin((pz+.05)*9)*ss(.1,.4,np.abs(px)); T_=((.98,-.42),(.80,-.62),(.56,-.66),(.34,-.56))
    for S_,s in(('L',1),('R',-1)):
        el,wr=(.44,-.03),(.86,-.02); pl=[(.09,.02),el,wr,(1.02,-.18),T_[0],(.86,-.44),T_[1],(.67,-.52),T_[2],(.44,-.50),T_[3],(.20,-.40),(.08,-.18)]; O3=lambda x,z,q=0:A(s*x,float(yf(np.array(x),np.array(z)))+q,z)
        def mem(c): p=c.p; n=noise(p,(9,1,9),4,3); v=np.abs(noise(p,(22,1,14),7,2)); X=lin('#3a1a18')*(1-ss(-.2,.5,n))[:,None]+lin('#7a3a30')*ss(-.2,.5,n)[:,None]; k=ss(.05,.0,v)[:,None]*.5; return lit(c,X*(1-k)+lin('#1a0a0a')*k,spec=.12)
        ws=segw([('torso',(s*.02,.05,-.05),(s*.03,-.1,-.05),.09),('arm'+S_,(s*.10,.06,-.03),(s*.40,.16,-.2),.10),('fore'+S_,(s*.48,.16,-.25),(s*1.,.0,-.25),.10)],.04); d.add([poly([(s*x,z) for x,z in pl],yf,.0075)],mem,ws,h=.0095,name='zar'+S_,uv=.9,tri=.8)
        d.add([tube([O3(.10,.0),O3(.28,.01),O3(*el)],[.034,.026,.022]),tube([O3(*el),O3(.66,.0),O3(*wr)],[.022,.018,.020]),tube([O3(*wr),O3(.89,.06,.03),O3(.86,.11,.06)],[.016,.011,.002])]+[tube([O3(*wr),O3((wr[0]+t[0])/2+.03,(wr[1]+t[1])/2),O3(*t)],[.015,.011,.004]) for t in T_[:3]]+[tube([O3(*el),O3(.41,-.3),O3(*T_[3])],[.014,.011,.004])],leather('#2a1614','#7a5040'),ws,h=.0068,k=.006,name='kemik'+S_)
    d.done(7200)
def wisp():
    J=dict(head=(0,.46,0),armL=(.20,.40,0),armR=(-.20,.40,0),foreL=(.27,.16,.02),foreR=(-.27,.16,.02)); d=K('wisp',.9,J,{'head':'torso','foreL':'armL','foreR':'armR'}); r=np.random.default_rng(12)
    def robe(c): p=c.p; th=np.arctan2(p[:,0],p[:,2]); f=noise(np.c_[th*5,p[:,1]*2.2,0*th],1,4,3); k=ss(-.4,.5,f)[:,None]; X=lin('#2f5a80')*(1-k)+lin('#a8d8f0')*k; b=ss(-.10,-.62,p[:,1])[:,None]*.7; X=X*(1-b)+lin('#e8fbff')*b; q=ss(.15,.7,noise(p,28,9,3))[:,None]*.35; return lit(c,X*(1-q)+lin('#ffffff')*q,spec=.25)
    T_=[ell((0,.32,0),(.165,.135,.115)),tube([(0,.34,0),(0,.10,0),(0,-.16,-.01),(0,-.36,-.05)],[.120,.115,.165,.110])]
    for i in range(13): a=i/13*6.283; R=.13; T_.append(tube([(np.sin(a)*R*.8,-.02,np.cos(a)*R*.8),(np.sin(a)*R*1.35,-.28,np.cos(a)*R*1.35-.02),(np.sin(a+.2)*R*1.15,-.52-.10*(i%3),np.cos(a+.2)*R*1.15-.10),(np.sin(a+.4)*R*.7,-.70-.10*(i%3),np.cos(a+.4)*R*.7-.18)],[.060,.058,.034,.003]))
    d.add(T_,robe,'torso',h=.0100,k=.03,disp=lambda g:-.012*noise(np.c_[np.arctan2(g.pts()[:,0],g.pts()[:,2])*6,g.pts()[:,1]*3,0*g.pts()[:,0]],1,5,2).reshape(g.n),glow=.16,name='cubbe')
    d.add([ell((0,.575,.0),(.125,.140,.130)),tube([(0,.62,-.06),(0,.66,-.16),(0,.60,-.28)],[.09,.06,.004]),ell((0,.50,-.01),(.135,.075,.115))],robe,'head',h=.0085,k=.03,cut=[ell((0,.555,.120),(.082,.100,.085))],glow=.16,name='baslik'); d.add([ell((0,.560,.045),(.078,.095,.060)),ell((0,.500,.065),(.046,.040,.045))],bone('#dff4ff','#5f8fb0'),'head',h=.0065,k=.015,cut=[ell((s*.031,.570,.105),(.021,.024,.034)) for s in(1,-1)]+[ell((0,.533,.108),(.010,.016,.02)),box((0,.503,.112),(.030,.004,.02),.001)],glow=.25,name='yuz',uv=1.5); d.add([ell((s*.031,.569,.082),(.0135,.0135,.010)) for s in(1,-1)],glow('#4fe0ff','#ffffff'),'head',h=.0045,glow=1.,name='goz')
    d.add([tube([(x,.655,z),(x*1.5,.745+.05*(x==0),z-.005),(x*1.8,.83+.09*(x==0),z-.03)],[.022,.016,.002],n=3) for x,z in((-.09,.045),(-.047,.075),(0,.085),(.047,.075),(.09,.045))],glow('#6fd0ff','#ffffff'),'head',h=.0070,glow=.7,name='tac'); d.add([ell((0,.30,.105),(.038,.050,.022))]+[tube([(s*.10,.41,.03),(s*.21,.50+.02*i,-.03*i),(s*(.27+.05*i),.56+.09*i,-.06*i)],[.040,.028,.003],n=3) for s in(1,-1) for i in(0,1)],glow('#6fd0ff','#ffffff'),'torso',h=.0080,glow=.75,name='kristal')
    for S_,s in(('L',1),('R',-1)): d.add([tube([(s*.13,.39,0),(s*.20,.38,0),(s*.25,.26,.01),(s*.275,.16,.02)],[.050,.058,.052,.052])],robe,'arm'+S_,h=.0085,glow=.16,name='kol'+S_); d.add([tube([(s*.27,.18,.02),(s*.28,.06,.06),(s*.285,-.04,.09)],[.054,.070,.080])],robe,'fore'+S_,h=.0085,cut=[ell((s*.285,-.07,.10),(.058,.05,.058))],glow=.16,name='yen'+S_); d.add([tube([(s*.283,.0,.08),(s*(.283+x),-.09,.11),(s*(.283+x*1.5),-.17,.115),(s*(.283+x*1.3),-.225,.10)],[.020,.015,.011,.002]) for x in(-.035,-.012,.012,.035)],bone('#dff4ff','#5f8fb0'),'fore'+S_,h=.0055,k=.006,glow=.3,name='el'+S_)
    d.done(6500)
if __name__=='__main__':
    for n in sys.argv[1:]: globals()[n]()
