import sys; sys.path.insert(0,'/tmp/y'); from oad import *; from sekil3 import *
SK=A+'textures/skins/skeletal/'; k=sys.argv[1]; temizle()
ss=lambda v,a,b:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
WK=dict(dur='wolf_idle_01',dur2='wolf_idle_02',dur3='wolf_idle_03',yur='wolf_walk',kos='wolf_run',vur='wolf_attack_01',vur2='wolf_attack_02',olum='wolf_death_01',olum2='wolf_death_02')
WH=dict(ayak=['FrontToe_L','FrontToe_R','BackToe_L','BackToe_R'],bas='Head',uz=dict(boyun=['Neck1','Neck2','Neck3','Head'],govde=['Bone_005','Bone_001'],kuyruk=['Tail1','Tail2','Tail3']),oyala=['dur2','dur3'],
 vur=dict(stab=[['vur',.2,.62,1],['vur2',.2,.72,1]],lunge=[['vur2',.2,.62,1]],slam=[['vur',.38,.6,1]],x=[['vur',.2,.62,1]]))
TAN=dict(
 wolf=dict(d='wolf',t='animal_wolf_grey.png',boy=1.12,klip=WK,h=WH), frostw=dict(d='wolf',t='animal_wolf_white.png',boy=1.12,klip=WK,h=WH), alpha=dict(d='wolf',t='animal_wolf_grey.png',boy=1.12,klip=WK,h=WH),
 boar=dict(d='animal_boar',t='animal_boar_01.png',boy=.98,klip=dict(dur='animal_boar_idle_01',dur2='animal_boar_idle_02',yur='animal_boar_walk_01',kos='animal_boar_run_01',vur='animal_boar_attack_01',olum='animal_boar_death_01'),
  h=dict(ayak=['Boar_Front_Foot_Left','Boar_Front_Foot_Right','Boar_Back_Foot_Left','Boar_Back_Foot_Right'],bas='Boar_Head',uz=dict(boyun=['Boar_Neck','Boar_Head'],govde=['Boar_Body'],kuyruk=['Boar_Tail']),oyala=['dur2'],vur=dict(x=[['vur',.28,.62,1]]))),
 sazpusu=dict(d='Croc',t='animal_crocodile.png',boy=.64,klip=dict(dur='Croc_idle1',dur2='Croc_idle2',dur3='Croc_idle3',yur='Croc_walk',kos='Croc_run',vur='Croc_attack',olum='Croc_death'),
  h=dict(ayak=['FrontLFoot','FrontRFoot','BackLFoot','BackRFoot'],bas='TopJaw',uz=dict(boyun=['Neck'],govde=['Spine2'],kuyruk=['Tail1','Tail2','Tail3']),oyala=['dur2','dur3'],vur=dict(x=[['vur',.36,.58,1]]),bakis=.9)),
 kangal=dict(d='mastiff_no_spikes',t='mastiff_new.png',boy=1.06,klip=dict(dur='mastiff_idle',dur2='mastiff_idle2',dur3='mastiff_idle_shake',yur='wolfhound_walk',kos='mastiff_run',vur='mastiff_attack',olum='mastiff_death'),
  h=dict(ayak=['FrontToe_L','FrontToe_R','BackToe_L','BackToe_R'],bas='Head',uz=dict(boyun=['Neck1','Neck2','Neck3','Head'],govde=['spine1','spine2'],kuyruk=['Tail1','Tail2','Tail3']),oyala=['dur2','dur3'],vur=dict(x=[['vur',.2,.6,1]]))),
)
t=TAN[k]; H=t['h']; d=yukle(t['d'],t['boy']); J=d['J']; ix=lambda n:J.index(n)
V,F,UV,W=bol(d['P'],d['F'],d['UV'],d['W'],2); ag=ayir(V,F,UV,W); N=normal(ag['p'],ag['f'],ag['k']); ag['n']=N; ao=golge(ag['p'],ag['f'],N); n0=len(ao)
im=Image.open(SK+t['t']); boy=t['boy']; bt=lambda kem:d['p0'][ix(kem)]
def akis(P,n): # kıl yönü: arkaya ve biraz aşağı
    o=np.tile([0,-.28,-1.],(len(P),1)); return o
def goz(ag,uv,renk,r,x):
    for p,n,_ in uvYer(ag,uv)[:2]: V,F=kure(p-n*r*.35,r,8,6); ag=ekle(ag,V,F,renk,ix(H['bas']),x)
    return ag
kaya=dict(kb=.008); pal=[]
if d['J'][0]=='Bone': # kurtlar
    ag['x']=np.c_[ao*255,np.full(n0,45),np.zeros(n0),np.full(n0,255)]; ag['akis']=akis; gz=(25/300,1-263/600*2+1) ; sf=ag['p'][:,2]
    ton={'wolf':lambda a:renkle(a,(1.02,.98,.92),1.1,.95),'frostw':lambda a:renkle(a,(.90,.98,1.10),1.,1.05),'alpha':lambda a:renkle(a,(.50,.46,.47),1.,1.25)}[k]
    im,pal=doku(im,ag,1024,.05,[(.95,.62,.10),(.03,.02,.02)] if k=='wolf' else [(.35,.80,1.),(.80,.95,1.)] if k=='frostw' else [(1.,.16,.05),(.35,.05,.03),(.70,.64,.54)],ton=ton)
    g={'wolf':1.,'frostw':1.15,'alpha':1.55}[k]; zb=bt('Neck1')[2]; zk=bt('Tail1')[2]; yb=bt('Neck1')[1]
    yer=lambda p,n:np.maximum(ss(p[:,2],zb-.35,zb+.02)*(1-ss(p[:,2],bt('Head')[2]-.10,bt('Head')[2]+.02))*1.6,np.maximum(ss(n[:,1],.45,.9)*.7*(p[:,1]>.6*boy),1.5*(p[:,2]<zk-.02)))*(p[:,1]>.42*boy)
    boyf=lambda p:(.034+.052*ss(p[:,2],zb-.35,zb)*(1-ss(p[:,2],bt('Head')[2]-.14,bt('Head')[2]))+.040*(p[:,2]<zk))*g
    ag=tutam(ag,yer,boyf,.0068*g**.5,.84,{'wolf':1150,'frostw':1200,'alpha':1900}[k],3)
    if k!='wolf': pass
    a0=dict(ag); isi=(255,200,255 if k!='wolf' else 90,0); ag=goz(ag,(.095,.262),pal[0],.0135*(1.2 if k=='alpha' else 1),isi)
    if k=='frostw':
        r=np.random.default_rng(5)
        for z in np.linspace(zk+.10,zb+.08,7):
            i=np.argmin(((a0['p'][:n0]-[0,2,z])*[3,.02,1]).__pow__(2).sum(1)); p=a0['p'][i]
            for s in range(2 if z<0 else 3): b=p+np.array([r.normal()*.05,.10+.16*r.random(),-.07-.06*r.random()]); V,F=kristal(p+[r.normal()*.03,-.03,r.normal()*.03],b,.014+.014*r.random(),5,s); ag=ekle(ag,V,F,pal[r.integers(2)],int(np.argmax(a0['w'][i])),(255,225,95,0),True)
    if k=='alpha': # sırt dikenleri ve yara izleri
        r=np.random.default_rng(8)
        for z in np.linspace(zk+.02,zb+.18,11):
            i=np.argmin(((a0['p'][:n0]-[0,2,z])*[3,.02,1]).__pow__(2).sum(1)); p=a0['p'][i]; L=.10+.13*np.sin(np.pi*ss(np.array([z]),zk-.1,zb+.4)[0]); V,F=boru(egri(p-[0,.03,0],p+[r.normal()*.012,L,-L*.62],[0,.02,.02],6),np.linspace(.022,.002,6),6); ag=ekle(ag,V,F,pal[2],int(np.argmax(a0['w'][i])),(235,110,0,0))
elif k=='boar':
    ag['x']=np.c_[ao*255,np.full(n0,40),np.zeros(n0),np.full(n0,255)]; ag['akis']=akis; im,pal=doku(im,ag,1024,.045,[(.86,.80,.66),(.10,.05,.03)],ton=lambda a:renkle(a,(2.5,2.25,2.0),1.15,.92))
    ag=tutam(ag,lambda p,n:(ss(n[:,1],.75,.97)*2.2+.10)*(p[:,1]>.45*boy)*(p[:,2]<.62),lambda p:.035+.085*ss(p[:,1],.72,.98),.0062,.6,1500,3)
    for s in(-1,1):
        q=ag['p'][:n0]; m=(q[:,0]*s>0)&(q[:,2]>bt('Boar_Jaw')[2]+.06); z1=q[m][:,2].max(); a=np.array([s*.062,bt('Boar_Jaw')[1]-.01,z1-.17])
        V,F=boru(egri(a,a+[s*.055,.13,.045],[s*.03,-.02,.035],9),np.linspace(.019,.002,9),7); ag=ekle(ag,V,F,pal[0],ix('Boar_Head'),(255,170,0,0))
        V,F=boru(egri(a+[0,.02,-.05],a+[s*.045,.085,-.03],[s*.02,0,.02],7),np.linspace(.013,.002,7),6); ag=ekle(ag,V,F,pal[0],ix('Boar_Head'),(255,170,0,0))
elif k=='sazpusu':
    ag['x']=np.c_[ao*255,np.full(n0,125),np.zeros(n0),np.zeros(n0)]; im,pal=doku(im,ag,1024,.0,[(1.,.72,.12),(.42,.10,.06),(.25,.30,.12)],ton=lambda a:renkle(a,(1.05,1.1,1.),1.05,.92)); r=np.random.default_rng(4); a0=dict(ag)
    for z in np.linspace(-1.75*boy/.6,.72,30): # sırtta iki sıra kızıl diken
        for s in((-1,1) if z>-.8 else (0,)):
            i=np.argmin(((a0['p'][:n0]-[s*.07,2,z])*[1.5,.03,1]).__pow__(2).sum(1)); p=a0['p'][i]; L=.05+.055*np.exp(-((z-.1)/.7)**2); V,F=boru(egri(p-[0,.02,0],p+[s*.012,L,-L*.75],[0,.01,.0],5),np.linspace(.022,.002,5),5,duz=.7); ag=ekle(ag,V,F,pal[1],int(np.argmax(a0['w'][i])),(230,120,30,0))
else: ag['x']=np.c_[ao*255,np.full(n0,55),np.zeros(n0),np.full(n0,255)]; im,pal=doku(im,ag,1024,.03,ton=lambda a:renkle(a,(1.02,1.,.97),1.05,.95))
kl,kay=klipler(d,t['klip'],H['ayak'])
if k=='kangal': # yürüyüş: bacaklar tazı kaydından, gövde kendi duruşundan
    a=kl['yur']; b=kl['dur']; m=[i for i,j in enumerate(J) if not j.startswith(('Front','Back'))]; Q=a[2].copy(); Q[:,m]=b[2][:1,m]; T=np.linspace(0,2*np.pi,len(Q)); P=a[3].copy(); P[:]=b[3][:1]; P[:,1]=a[3][:,1]-a[3][:,1].mean()+b[3][0,1]
    for n,g in(('Neck1',.05),('Tail1',.10)): 
        L=[ix(n)]; 
        for i in range(len(J)):
            if d['par'][i] in L: L.append(i)
        q=R.from_rotvec(np.c_[np.sin(2*T)*g,np.sin(T)*g*.6,0*T])
        for i in L: Q[:,i]=(q*R.from_quat(Q[:,i])).as_quat()
    kl['yur']=(a[0],a[1],Q,P)
yaz(k,ag,J,d['par'],d['p0'],kl,im,kay=kay,bas=ix(H['bas']),uz={a:[ix(x) for x in q] for a,q in H['uz'].items()},vur=H['vur'],oyala=H['oyala'],ayakSay=4 if k!='boar' else 2,yat=1.45,yatY=.18,lod=(9500,2700,1200) if k!='alpha' else (13000,3800,1700),**kaya,**{a:H[a] for a in('bakis',) if a in H})
