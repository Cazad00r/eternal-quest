# Orman Muhafızı ve Kök Yürüyen: "Forest Monster", Čestmír Dammer (CDmir), CC0; ağaç, kök, boynuz, kristal ve ek hareketler bizim
import sys; k=sys.argv[1]; from blendo import *; from yapay import *; from yontu import fbm,gur,ss,kar,renk,doldur,texel
F0='/tmp/kay/oga/opengameart-3d-art-24/forest-monster/forest-monster_0/'; ac(F0+'forest-monster-final.blend'); boss=k=='boss'; r=np.random.default_rng(4)
TX=lambda a:Image.open(F0+'texture/'+a); ti=TX('tree.png').convert('RGBA')
cev=np.eye(4); boy=3.62 if boss else 3.35
P,F,U,W,J,_,kk=ag_oku(['Monster'],'Armature',{'Monster':TX('forest-monster-skin.png')},B=64,kat=1,cev=cev)
A=bpy.data.objects['Armature']; print('yön',P.min(0),P.max(0)); s=boy/np.ptp(P[:,1]); o=-np.array([(P[:,0].min()+P[:,0].max())/2,P[:,1].min(),0])*s; P=P*s+o
AG=[(P,F,U,W)]
if boss:
    P2,F2,U2,W2,J2,_,_=ag_oku(['Tree'],'Armature',{'Tree':ti},B=64,cev=cev); P2=P2*s+o; assert J2==J; AG.append((P2,F2,U2,W2))
Wt=np.concatenate([a[3] for a in AG]); d=iskelet('Armature',J,Wt,cev,s,o); JJ=d['J']; ix=JJ.index; wl=np.split(d['W'],[len(P)]) if boss else [d['W']]; print(len(JJ),JJ)
B=2048; H_=B//2; S=np.zeros((B,B,3))
sk=np.asarray(TX('forest-monster-skin.png').convert('RGB').resize((H_,H_),Image.LANCZOS),float)/255; aoim=np.asarray(TX('forest-monster-AO.png').convert('L').resize((H_,H_),Image.LANCZOS),float)/255
nr=np.asarray(TX('forest-monster-norm.png').convert('RGB').resize((H_,H_),Image.LANCZOS),float)/127.5-1
ag=ayir(P,F,U,wl[0]); ag['n']=normal(ag['p'],ag['f'],np.unique(np.round(ag['p'],5),axis=0,return_inverse=True)[1].reshape(-1))
tp,tn,_,M=texel(ag,H_); n1,n2=fbm(tp,2.2,4,3),fbm(tp,14,4,5); dz=np.clip(nr[...,2],0,1)
if boss:
    C=np.clip((sk-.02)*1.18,0,1)*(.70+.45*n2)[...,None]*(.45+.55*aoim)[...,None]*(1-.75*(1-dz))[...,None]; yos=ss(tn[...,1],.15,.75)*ss(n1,.40,.60); C=kar(C,renk('45602a')*(.45+.9*n2)[...,None],yos*.75); C=kar(C,renk('2a1c12')*(.6+.6*n2)[...,None],ss(-tp[...,1],-1.1,-.2)*.45)
else:
    kb_=np.asarray(ti.convert('RGB').crop((int(512*.68),0,512,512)).resize((400,1200),Image.LANCZOS),float)/255; u_=((np.arctan2(tp[...,0],tp[...,2])*.16+tp[...,0]*.25)*900).astype(int)%400; v_=((-tp[...,1])*520).astype(int)%1200; kab=kb_[v_,u_]
    C=kab*(.55+.75*n2)[...,None]*(.40+.60*aoim)[...,None]*(1-.75*(1-dz))[...,None]; yos=ss(tn[...,1],.0,.7)*ss(n1,.36,.58); C=kar(C,renk('566b2c')*(.45+.9*n2)[...,None],yos*.7); C=kar(C,sk*.8,.22)
S[:H_,:H_]=doldur(C,M)
tr=np.asarray(ti.resize((H_,H_),Image.LANCZOS),float)/255; al=tr[...,3]; renkli_=tr[...,:3]; ya=doldur(renkli_,(al>.5)&(renkli_.sum(2)>.05)); yaprak=np.arange(H_)[None,:]<H_*.66
ya=np.where(yaprak[...,None],ya*np.array([1.05,.95,.80]),ya); S[H_:,:H_]=ya; S[H_:,H_:]=al[...,None]
rk=[renk(q) for q in(('9dff6a','d8ffb0','4a3524','3a2a1c','6a7f3a','8a6a44') if boss else ('ffb84a','ffe0a0','4a3524','352618','6a7f3a','8a6a44'))]; pal=[]
for i,c in enumerate(rk): S[20:200,H_+20+i*160:H_+170+i*160]=c; pal.append(((H_+95+i*160)/B,1-110/B))
S[260:H_-20,H_+20:B-20]=np.asarray(ti.convert('RGB').crop((int(512*.68),0,512,512)).resize((H_-40,H_-280),Image.LANCZOS),float)/255*(.75 if boss else .9); KBK=lambda u:np.c_[(H_+30+u[:,0]*(H_-60))/B,1-(270+(1-u[:,1])*(H_-300))/B]
im=Image.fromarray((S.clip(0,1)*255).astype('u1')); ag['u']=ag['u']*.5+[0,.5]; n0=len(ag['p']); ao=golge(ag['p'],ag['f'],ag['n'],26,.6); ag['x']=np.c_[ao*255,np.full(n0,42),np.zeros(n0),np.zeros(n0)]; ag['kn']=np.zeros(n0); ag0=dict(ag); nb=len(JJ); bt=lambda j:d['p0'][ix(j)]
def dal(ag,a,b,buk,r0,w,n=12,seg=8,r1=.15):
    V,Fk=boru(egri(a,b,buk,n),np.linspace(1,r1,n)*r0*(1+.18*np.sin(np.arange(n)*2.3)),seg); m=min(len(V),n*seg); u=np.c_[(np.arange(len(V))%seg)/seg,np.clip((np.arange(len(V))//seg)/(n-1),0,1)]; return ekle(ag,V,Fk,KBK(u*[.35,.8]+[.1+.5*r.random(),.1]),w,(215,45,0,0))
if boss:
    T2=ayir(P2,F2,U2*.5,wl[1]); T2['n']=normal(T2['p'],T2['f'],np.unique(np.round(T2['p'],5),axis=0,return_inverse=True)[1].reshape(-1)); yp=(U2*.5)[...,0].mean(1)<.5*.66; tv=np.zeros(len(T2['p']),bool); tv[T2['f'][yp].reshape(-1)]=True; merk=T2['p'][tv].mean(0); T2['n'][tv]=bir(T2['p'][tv]-merk+[0,.4,0]); T2['x']=np.c_[np.where(tv,225,200.),np.where(tv,60,45.),np.zeros(len(tv)),np.where(tv,150.,0)]; T2['kn']=np.where(tv,0,0.); print('yaprak',yp.sum(),'gövde',(~yp).sum())
    m=len(ag['p']); ag=dict(p=np.r_[ag['p'],T2['p']],f=np.r_[ag['f'],T2['f']+m],n=np.r_[ag['n'],T2['n']],u=np.r_[ag['u'],T2['u']],w=np.r_[ag['w'],T2['w']],x=np.r_[ag['x'],T2['x']],kn=np.r_[ag['kn'],T2['kn']])
def yuzey(q,sinir=None): i=np.argmin(((ag0['p']-np.asarray(q))**2).sum(1)); return ag0['p'][i],ag0['n'][i],ag0['w'][i]
hd=bt('Head'); print('baş',hd,'ağız',bt('Mouth'),{j:bt(j).round(2).tolist() for j in('Hips','Spine3','Arm_L','Hand_L','Thigh_L','Foot_L')})
# boynuz dallar, sırt kökleri, sarmaşık, kristaller
vb=ag0['p'][ag0['w'][:,ix('Head')]>.6]; ub=vb[:,1].max(); zc=np.median(vb[:,2]); xb=np.ptp(vb[:,0])/2
for sx in(1,-1):
    a=np.array([sx*xb*.55,ub-.10,zc]); b=a+np.array([sx*.62,.70,-.10])*(1.05 if boss else .80); ag=dal(ag,a,b,[sx*.16,-.06,.10],.060,ix('Head'),14)
    for q,(yx,yy,yz) in((.35,(.10,.42,.30)),(.6,(.45,.10,.12)),(.72,(-.05,.40,-.18))): c=a+(b-a)*q+np.array([sx*.16,-.06,.10])*4*q*(1-q)*.9; ag=dal(ag,c,c+np.array([sx*yx,yy,yz])*(.9 if boss else .7),[0,.03,0],.032,ix('Head'),8,6)
for i in range(22 if boss else 34):
    b=['Spine3','Spine3','Shoulder_L','Shoulder_R','Arm_L','Arm_R','Spine1','Leg_L','Leg_R','Forearm_L','Forearm_R'][i%11]; p,n,w=yuzey(bt(b)+r.normal(size=3)*[.35,.28,.30]+[0,.05,-.25 if 'Spine' in b else 0])
    if boss and i%2==0: dy=bir(n*.5+[0,.8,0]+r.normal(size=3)*.3); V,Fk=kristal(p-dy*.04,p+dy*r.uniform(.12,.34),r.uniform(.022,.045),6,i); ag=ekle(ag,V,Fk,pal[r.integers(2)],w,(255,230,105,0),True)
    else: dy=bir(n+[0,.35,0]+r.normal(size=3)*.35); L=r.uniform(.22,.60); ag=dal(ag,p-dy*.05,p+dy*L,r.normal(size=3)*.10,r.uniform(.016,.034),w,8,6)
# gözler: çukurda ışık
fr=ag0['p'][(ag0['w'][:,ix('Head')]>.5)]; 
def goz_yeri(u,v): q=np.array([u,1-v])*.5+[0,.5]; i=np.argmin(((ag0['u']-q)**2).sum(1)); return ag0['p'][i],ag0['n'][i]
for u in(.243,.297):
    p,n=goz_yeri(u,.147); V,Fk=kure(p-n*.012,.046 if boss else .040,12,9); ag=ekle(ag,V,Fk,pal[0],ix('Head'),(255,230,170,0))
ag['akis']=lambda P,n_:np.tile([0,-1.,.05],(len(P),1)); yt=cKDTree(ag0['p']); u0=np.clip((ag0['u']*[B,-B]+[0,B]).astype(int),0,B-1); cr=S[u0[:,1],u0[:,0]]; ysl=(cr[:,1]>cr[:,0]*1.04)&(cr[:,1]>cr[:,2]*1.3); print('yosunlu',ysl.mean())
ag=tutam(ag,lambda p,n_:ysl[yt.query(p)[1]]*1.*(n_[:,1]>-.4),lambda p:.13+0*p[:,0],.016,.62,1500 if boss else 1100,3)
_yp=yapay
def yapay(d,bz,sn,an): return _yp(d,bz,sn,[(a[0],{k_:v for k_,v in a[1].items() if k_ in JJ},*a[2:]) for a in an])
H={'dur':kayit(d,'Idle',0,190,adim=3,fps=24),'yur':kayit(d,'Walk',0,40,adim=2,fps=24),'olum':kayit(d,'Dying',0,35,adim=1,fps=20)}; q=kayit(d,'Attack',0,30,adim=1,fps=24); H['vur']=q; bz=(H['dur'][2][0],H['dur'][3][0])
# iki elle yere vurma, süpürme ve kükreme
H['yer']=yapay(d,bz,1.5,[(0,{}),(.36,{'Spine1':(-10,0,0),'Spine3':(-22,0,0),'Arm_L':(-120,0,-10),'Arm_R':(-120,0,10),'Forearm_L':(-25,0,0),'Forearm_R':(-25,0,0),'Head':(-10,0,0)}),(.46,{'Spine1':(-12,0,0),'Spine3':(-24,0,0),'Arm_L':(-132,0,-10),'Arm_R':(-132,0,10),'Forearm_L':(-28,0,0),'Forearm_R':(-28,0,0),'Head':(-12,0,0)}),(.60,{'Spine1':(18,0,0),'Spine3':(34,0,0),'Arm_L':(-20,0,6),'Arm_R':(-20,0,-6),'Head':(-22,0,0)}),(.72,{'Spine1':(18,0,0),'Spine3':(34,0,0),'Arm_L':(-18,0,6),'Arm_R':(-18,0,-6),'Head':(-24,0,0)}),(1,{})])
H['sup']=yapay(d,bz,1.35,[(0,{}),(.36,{'Spine1':(0,-18,0),'Spine3':(4,-40,0),'Arm_R':(-30,-30,-62),'Forearm_R':(0,-20,0),'Head':(0,34,0)}),(.46,{'Spine1':(0,-20,0),'Spine3':(4,-44,0),'Arm_R':(-32,-34,-66),'Forearm_R':(0,-22,0),'Head':(0,36,0)}),(.60,{'Spine1':(6,16,0),'Spine3':(14,38,0),'Arm_R':(-62,52,-30),'Forearm_R':(0,20,0),'Head':(0,-20,0)}),(.72,{'Spine1':(6,24,0),'Spine3':(14,50,0),'Arm_R':(-50,72,-16),'Head':(0,-30,0)}),(1,{})])
H['kukre']=yapay(d,bz,1.9,[(0,{}),(.25,{'Spine1':(12,0,0),'Spine2':(12,0,0),'Head':(16,0,0),'Arm_L':(10,0,10),'Arm_R':(10,0,-10)}),(.42,{'Spine1':(-12,0,0),'Spine2':(-14,0,0),'Spine3':(-14,0,0),'Head':(-26,0,0),'Mouth':(24,0,0),'Arm_L':(-20,0,58),'Arm_R':(-20,0,-58),'Forearm_L':(-20,0,0),'Forearm_R':(-20,0,0)}),(.78,{'Spine1':(-12,0,0),'Spine2':(-15,0,0),'Spine3':(-14,0,0),'Head':(-28,6,0),'Mouth':(28,0,0),'Arm_L':(-22,0,62),'Arm_R':(-22,0,-62),'Forearm_L':(-24,0,0),'Forearm_R':(-24,0,0)}),(1,{})])
kl,kay=klipBirlestir(d,H,ayak=('Foot_L','Foot_R'),esik=.03); print({a:(round(c[0],2),round(c[1],2)) for a,c in kl.items()})
yaz(k,ag,JJ,d['par'],d['p0'],kl,im,kay=kay,bas=ix('Head'),yuz=[0,.15,.30],uz=dict(boyun=[ix('Neck'),ix('Head')],govde=[ix('Spine1'),ix('Spine3')]),ayakSay=2,kb=.012,sac=[.5,0],lod=(17000,5600,2200) if boss else (13000,4000,1500),vur=dict(stab=[['vur',.30,.44,1]],lunge=[['vur',.30,.44,1]],slam=[['yer',.40,.60,1]],sweep=[['sup',.40,.58,1]],shoot=[['yer',.40,.60,1]],cast=[['yer',.40,.60,1]],x=[['yer',.40,.60,1],['vur',.30,.44,1]]))
