# Köy ve çevre hayvanları: Microsoft Rocketbox hayvanları (MIT) + bizim hareketler, ton, yün ve tüy tutamları
import sys; k=sys.argv[1]; from insanla import *; from yapay import *; import glob as _g
T=dict(tavuk=('Bird_Chicken_Brown_01',1.),tavukb=('Bird_Chicken_White_01',1.),horoz=('Bird_Rooster_Brown_01',1.),ordek=('Bird_Duck_Male_01',1.),ordekd=('Bird_Duck_Female_01',1.),kaz=('Bird_Goose_White_01',1.),serce=('Bird_Sparrow_01',1.),keci=('Goat_White_01',1.),koyun=('Sheep_White_01',1.),inek=('Cow_Brown_01',1.))
kl='/tmp/rbh/r/Assets/Animals/'+T[k][0]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=_g.glob(kl+'/Export/*.fbx')[0]); o=[o for o in bpy.data.objects if o.type=='MESH'][0]; A=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
c_=lambda v:np.array([v[0],v[2],-v[1]]); on=A.data.bones[0].name.split(' ')[0]+' '; bb=list(A.data.bones); J=[b.name.replace(on,'') for b in bb]; par=[bb.index(b.parent) if b.parent else -1 for b in bb]; p0=np.array([c_(A.matrix_world@b.head_local) for b in bb]); ix=J.index; nb=len(J)
me=o.data; me.calc_loop_triangles(); P=np.array([c_(o.matrix_world@v.co) for v in me.vertices]); F=np.array([t.vertices[:] for t in me.loop_triangles]); uv=np.array([l.uv[:] for l in me.uv_layers[0].data])[np.array([t.loops[:] for t in me.loop_triangles])]; W=np.zeros((len(P),nb)); gi={g.index:g.name.replace(on,'') for g in o.vertex_groups}
for i,v in enumerate(me.vertices):
    for g in v.groups:
        if gi[g.group] in J: W[i,ix(gi[g.group])]+=g.weight
W[W.sum(1)<1e-6,0]=1; W/=W.sum(1,keepdims=True); yer=P[:,1].min(); P[:,1]-=yer; p0[:,1]-=yer
if (normal(P,F)*(P-P.mean(0))).sum()<0: F=F[:,::-1]; uv=uv[:,::-1]
kus=k in('tavuk','tavukb','horoz','ordek','ordekd','kaz','serce'); boy=P[:,1].max(); B=dict(serce=256,inek=1024).get(k,512); im=Image.open([f for f in _g.glob(kl+'/Textures/*color*')][0]).convert('RGB').resize((B,B),Image.LANCZOS); a=np.asarray(im,float)/255; print(k,'boy',boy,'ucgen',len(F),'uv',uv.min((0,1)),uv.max((0,1)),J)
# kabartma: kaynağın yükseklik resmi renge hafif gölge olarak işlenir
bp=np.asarray(Image.open(_g.glob(kl+'/Textures/*bump*')[0]).convert('L').resize((B,B),Image.LANCZOS),float)/255; ay=bp-nd.gaussian_filter(bp,B/64); a=np.clip(a*(1+1.6*ay)[...,None],0,1); L=a.mean(2,keepdims=True); a=np.clip((L+(a-L)*1.18),0,1)
if k in('tavuk','horoz'): a=np.clip(a*[1.10,.98,.88],0,1)
if k=='koyun': a=np.clip(a*[1.02,.98,.90],0,1)
im=Image.fromarray((a*255).round().astype('u1')); ag=ayir(P,F,uv,W); ag['n']=normal(ag['p'],ag['f'],ag['k']); ao=golge(ag['p'],ag['f'],ag['n'],40,.5); n=len(ao); ag['x']=np.c_[ao*255,np.full(n,62 if kus else 38),np.zeros(n),np.zeros(n)]; ag['kn']=np.zeros(n); rk=renkli(im,ag)/255.
d=dict(J=J,par=par,p0=p0); bz=(np.tile([0,0,0,1.],(nb,1)),np.zeros(3)); H={}; S=np.sin; pi2=2*np.pi
def egil(gx,gy,hx,by,hedef=.004):
    """başın ucu yere değecek boyun açısı"""
    lo,hi=0.,170.; bv=W[:,ix('Head')]>.4
    for _ in range(14):
        m=(lo+hi)/2; Q=np.tile([0,0,0,1.],(1,nb,1)); [uygula(Q,par,ix(b),R.from_euler('XYZ',np.radians([[m/len(by),0,0]]))) for b in by]; uygula(Q,par,ix('Head'),R.from_euler('XYZ',np.radians([[hx,0,0]]))); uygula(Q,par,par.index(-1),R.from_euler('XYZ',np.radians([[gx,0,0]]))); G=konum(Q,np.array([[0,gy,0.]]),p0,par)[0]; j=ix('Head'); y=(R.from_quat(Q[0,j]).apply(P[bv]-p0[j])+G[j])[:,1].min()
        if y>hedef: lo=m
        else: hi=m
    print('boyun açısı',lo); return lo
def ana(Z,t): # [(t,(x,y,z))] sürekli eğri
    q=[z[0] for z in Z]; Y=np.array([z[1] for z in Z],float); return PchipInterpolator(q,Y)(t)
if kus:
    # göz parlak kalsın, ayak ve ibik ayrı parlaklık alır
    kir=(rk[:,0]>rk[:,1]*1.6)&(rk[:,0]>.35); ag['x'][kir,1]=95
    by=[x for x in J if x.startswith('Neck')]; ay_=[x for x in('Thigh','Calf','HorseLink','Foot') if 'L '+x in J]; uz=ay_[-1]; u_=lambda y:p0[ix(y+' '+uz)]*[1,0,1]+[0,.004,.02*boy]; LL=[([y+' '+x for x in ay_],u_(y)) for y in 'LR']; o_=k in('ordek','ordekd','kaz'); q=boy/.41
    def ekle_(Q,bn,A): uygula(Q,par,ix(bn),R.from_euler('XYZ',np.radians(A)))
    def yerde(sn,gv,bas=None,kanat=None,fps=18):
        def ek(Q,T_):
            if bas is not None:
                X=np.array([bas(t) for t in T_]); m=len(by)
                for b in by: ekle_(Q,b,X[:,:3]/m)
                ekle_(Q,'Head',X[:,3:])
            if kanat is not None:
                for y,sx in(('L',1),('R',-1)): K=np.array([kanat(t) for t in T_]); ekle_(Q,y+' UpperArm',np.c_[K[:,0],-sx*K[:,1],sx*K[:,2]])
        w=cokBacak(d,bz,LL,sn,0,0,[0,0],fps=fps,govde=gv,ekstra=ek,duty=1.,tur=8); return (sn,0.)+w[2:]
    son=lambda t:((0,0,0),(0,0,0))
    H['dur']=yerde(4.6,lambda t:((0,.002*q*S(2*pi2*t),0),(.8*S(2*pi2*t),0,.6*S(pi2*t))),lambda t:np.r_[ana([(0,(0,0,0)),(.10,(0,0,0)),(.13,(-2,26,0)),(.30,(-2,28,0)),(.33,(4,-10,6)),(.48,(4,-12,6)),(.51,(-6,-34,0)),(.70,(-6,-34,0)),(.73,(2,8,-6)),(.88,(2,8,-6)),(.92,(0,0,0)),(1,(0,0,0))],t),ana([(0,(0,0,0)),(.13,(0,10,0)),(.30,(0,10,0)),(.33,(6,0,14)),(.48,(6,0,14)),(.51,(-4,-12,0)),(.70,(-4,-12,0)),(.75,(0,0,-10)),(.88,(0,0,-10)),(.92,(0,0,0)),(1,(0,0,0))],t)])
    eg=dict(serce=(26,30,20),ordek=(24,95,0),ordekd=(24,95,0),kaz=(16,95,-5)).get(k,(30,92,8)); eg=(eg[0],egil(eg[0],-.030*q,eg[2]*1.06,by)/1.06,eg[2]); G_=lambda t:ana([(0,(0,0,0)),(.16,(1,0,0)),(.24,(1,.9,0)),(.30,(1,1.06,0)),(.36,(1,.8,0)),(.42,(1,1.06,0)),(.50,(1,.8,0)),(.62,(1,.95,0)),(.67,(1,1.06,0)),(.73,(1,.8,0)),(.80,(.9,.5,0)),(1,(0,0,0))],t)
    H['yem']=yerde(2.6,lambda t:((0,-.030*q*G_(t)[0],-.010*q*G_(t)[0]),(eg[0]*G_(t)[0],0,0)),lambda t:np.array([eg[1]*G_(t)[1],8*G_(t)[0]*S(7*t),0,eg[2]*G_(t)[1],0,0]))
    if not o_: H['es']=yerde(1.8,lambda t:((0,-.004*q*S(np.pi*t),0),(4*S(np.pi*t),0,3*S(np.pi*t))),lambda t:np.array([20*S(np.pi*t),14*S(np.pi*t),0,10*S(np.pi*t),0,0])) # eşelenme
    H['kanat']=yerde(1.3,lambda t:((0,.020*q*S(np.pi*t),0),(-16*S(np.pi*t),0,0)),lambda t:np.array([-14*S(np.pi*t),0,0,0,0,0]),lambda t:(lambda g:(0,62*g,g*(38+46*S(pi2*6*t))))(min(1,5*t,5*(1-t))),24)
    hz=dict(serce=(.32,.07,.02)).get(k,(.62,.17*q,.045*q)); bob=lambda t,g:np.array([g*(8*S(2*pi2*t)),0,0,-g*(7*S(2*pi2*t)),0,0])
    def yuru_(sn,ad,kl_,g,kn=None):
        def ek(Q,T_):
            X=np.array([bob(t,g) for t in T_]); [ekle_(Q,b,X[:,:3]/len(by)) for b in by]; ekle_(Q,'Head',X[:,3:])
            if kn: [ekle_(Q,y+' UpperArm',np.c_[0*T_,-sx*(kn*.8+0*T_),sx*(kn+10*S(2*pi2*T_))]) for y,sx in(('L',1),('R',-1))]
        return cokBacak(d,bz,LL,sn,ad,kl_,[0,.5],fps=26,govde=lambda t:((.006*q*S(pi2*t)*(2 if o_ else 1),.004*q*np.cos(2*pi2*t),0),(2*g,0,(7 if o_ else 3)*S(pi2*t))),ekstra=ek,tur=9)
    H['yur']=yuru_(hz[0],hz[1],hz[2],1.); H['kos']=yuru_(hz[0]*.52,hz[1]*1.55,hz[2]*1.4,2.2,34)
    # uçuş: gövde yatar, bacaklar toplanır, kanat açılır
    def ucus(sn,gn,al_):
        kf=[]
        for t in np.linspace(0,1,9):
            f=S(pi2*t); c={'Pelvis':(28,0,0),'Head':(-24,0,0)}
            for y,sx in(('L',1),('R',-1)): c[y+' Thigh']=(62,0,0); c[y+' UpperArm']=(0,-sx*78,sx*(al_+gn*f)); c[y+' Hand']=(0,-sx*10,sx*gn*.5*S(pi2*t-1.1))
            kf.append((t,c,(0,-.014*q*f,0)))
        return yapay(d,bz,sn,kf,fps=48 if k=='serce' else 30,dongu=True)
    H['uc']=ucus(.17 if k=='serce' else .30,52,34)
    if k=='serce':
        H['yur']=yerde(.42,lambda t:((0,.022*abs(S(np.pi*t))**.8,0),(10*np.cos(np.pi*t)*S(np.pi*t),0,0))); H['yur']=(H['yur'][0],.30)+H['yur'][2:]; del H['kos']
    lod=(len(ag['f']),int(len(ag['f'])*.45),int(len(ag['f'])*.25)); al=dict(kos='kos' if k!='serce' else 'yur'); yz=[0,.0,.05]
else:
    L4=[([y+' '+x for x in Z],p0[ix(y+' '+Z[-1])]*[1,0,1]+[0,.02*boy,.0]) for y in 'LR' for Z in(('UpperArm','Forearm','Hand'),('Thigh','Calf','Foot'))]; LL=[L4[0],L4[1],L4[2],L4[3]]; q=boy/.93; by=[x for x in J if x.startswith('Neck')]
    kulak=[x for x in J if 'ar ' in x or x.startswith('Ear')]; kuy=[x for x in J if x.startswith('Tail')]
    def ekle_(Q,bn,A): uygula(Q,par,ix(bn),R.from_euler('XYZ',np.radians(A)))
    def ek_(bas,kk=1.,cig=0.):
        def ek(Q,T_):
            X=np.array([bas(t) for t in T_])
            for b in by: ekle_(Q,b,X[:,:3]/len(by))
            ekle_(Q,'Head',X[:,3:]); 
            if kuy: ekle_(Q,kuy[0],np.c_[0*T_,kk*16*S(3*pi2*T_),kk*8*S(2*pi2*T_)])
            for e,sx in zip(kulak,(-1,1)): ekle_(Q,e,np.c_[0*T_,0*T_,sx*14*np.maximum(0,S(2*pi2*T_+sx))**6])
            mm=[x for x in J if 'Mouth' in x]
            if mm and cig: ekle_(Q,mm[0],np.c_[cig*(1-np.cos(pi2*5*T_)),cig*.5*S(pi2*5*T_),0*T_])
        return ek
    drn=lambda sn,gv,bas,kk=1.,cig=0.:(lambda w:(sn,0.)+w[2:])(cokBacak(d,bz,LL,sn,0,0,[0]*4,fps=14,govde=gv,ekstra=ek_(bas,kk,cig),duty=1.,tur=7))
    H['dur']=drn(5.,lambda t:((0,.003*S(2*pi2*t),0),(0,0,.5*S(pi2*t))),lambda t:np.r_[ana([(0,(0,0,0)),(.2,(0,0,0)),(.3,(-4,24,0)),(.5,(-4,24,0)),(.62,(6,-14,0)),(.85,(6,-14,0)),(1,(0,0,0))],t),ana([(0,(0,0,0)),(.3,(0,8,4)),(.5,(0,8,4)),(.65,(4,-6,-4)),(1,(0,0,0))],t)],1.,4.)
    eg=dict(inek=(66,20),koyun=(78,20)).get(k,(88,10)); 
    def yat(by_,hx,gx): # gövde eğimi gx iken gereken boyun açısı
        return egil(gx,-.012*q,hx,by_,.012*q)
    gx,hx=next(((g,-34) for g in range(2,22,2) if yat(by,-34,g)<96),(20,-34)); eg=(yat(by,hx,gx),hx); print("eğim",gx,eg)
    g_=lambda t:ana([(0,(0,0,0)),(.16,(1,0,0)),(.86,(1,0,0)),(1,(0,0,0))],t)[0]
    H['yem']=drn(6.,lambda t:((0,-.012*q*g_(t),0),(gx*g_(t),0,0)),lambda t:np.array([eg[0]*g_(t)+3*S(6*pi2*t)*g_(t),12*S(pi2*t)*g_(t),0,eg[1]*g_(t)+5*S(6*pi2*t+1)*g_(t),0,0]),1.2,5.)
    H['yur']=cokBacak(d,bz,LL,1.15,.50*q if k!='inek' else .62,.07*q,[.25,0,.75,.5],fps=20,govde=lambda t:((0,.006*q*np.cos(2*pi2*t),0),(.8*S(2*pi2*t),1.5*S(pi2*t),1.5*S(pi2*t))),ekstra=ek_(lambda t:np.array([5*S(2*pi2*t),0,0,-3*S(2*pi2*t),0,0]),.5),duty=.66,tur=9)
    H['kos']=cokBacak(d,bz,LL,.46,.80*q,.13*q,[.5,0,.0,.5],fps=28,govde=lambda t:((0,.02*q+.02*q*np.cos(2*pi2*t),0),(2*S(2*pi2*t),0,0)),ekstra=ek_(lambda t:np.array([-6+5*S(2*pi2*t),0,0,0,0,0]),1.),duty=.45,tur=9)
    if 0: # yün ve kıl tutamları
        ag['akis']=lambda P_,n_:np.c_[P_[:,0]*.5,-.75+0*P_[:,0],-.5+0*P_[:,0]]; gv_=['Pelvis']+[x for x in J if x.startswith('Spine') or x in('Neck','L Clavicle','R Clavicle')]; t_=cKDTree(ag['p']); wg=ag['w'][:,[ix(x) for x in gv_]].sum(1); m0=len(ag['p'])
        ag=tutam(ag,lambda p,n_:wg[t_.query(p)[1]]*(p[:,1]>.32*boy),lambda p:(.050 if k=='koyun' else .062)*q+0*p[:,0],.020*q,.7,1500 if k=='koyun' else 1100,3)
    lod=(len(ag['f']),2200,900); al={}; yz=[0,.0,.10]
b_=lambda L_:[ix(x) for x in L_ if x in J]
yaz(k,ag,J,par,p0,{a:(c[0],c[1],c[2],c[3]) for a,c in H.items()},im,kay=[],bas=ix('Head'),yuz=yz,uz=dict(boyun=b_(by),govde=b_(['Spine'])),kb=.004 if kus else .006,lod=lod,al=al)
