# Seçilebilir kahramanlar: iki kadın savaşçı ve yaşlı usta. Giysiler gövdeye yakın durur, üstlerine her zırh oturur
from koylu import *
import alan
def orgu(d,o,P,r=.021,n=11,sw=.0085): # sırta inen kalın örgü: iki sıra tutam birbirinin üstüne biner
    P=[np.array(p,float) for p in P]; L=np.array([np.linalg.norm(b-a) for a,b in zip(P,P[1:])]); cu=np.r_[0,np.cumsum(L)]; hj=d.J['head']
    at=lambda s_:np.array([np.interp(s_*cu[-1],cu,[p[i] for p in P]) for i in range(3)]); S_=[]
    for i in range(n):
        u=i/(n-1); c=at(u); k=(1-.45*u)*r; S_.append(ell(c+[(-1)**i*sw*(1-.3*u),0,0],(k*1.02,k*1.35,k*.85),(0,0,(-1)**i*.55)))
    e=at(1.); S_.append(ell(e+[0,-.03,0],(r*.42,r*1.9,r*.42)))
    W=lambda p:(lambda k_:np.eye(len(WB))[1]*k_[:,None]+np.eye(len(WB))[0]*(1-k_[:,None]))(ss(hj[1]-.09,hj[1]+.03,p[:,1]))
    d.M.prims(S_,hairp(*o['hc'],lambda p:(p[:,0]*22+p[:,2]*9,p[:,1]*8)),W,h=.0038,k=.004,name='orgu',tri=1.3,uv=1.4); d.M.prims([tor(e+[0,-.004,0],r*.52,.0045)],leather('#7a5230',seed=3),'torso',h=.003,name='bag')
def sirt(d,y): # sırtın y yüksekliğindeki dış yüzü
    q=d.m.V[(np.abs(d.m.V[:,1]-y)<.02)&(np.abs(d.m.V[:,0])<.05)&(d.m.W[:,2:6].sum(1)<.3)][:,2]; return q.min()
def kayis(d,g,a,b,w=.016,t=.012,paint=None,name='kayis'): # göğüsten çapraz geçen kayış
    a,b=np.array(a,float),np.array(b,float); u=(b-a)/np.linalg.norm(b-a); q=np.abs((d.X-a[0])*-u[1]+(d.Y-a[1])*u[0])-w; f=smax(d.m.blur(np.where(d.arm,.05,g),.008)-t,np.broadcast_to(q,d.g.n),.004); f=np.maximum(f,-.02-d.Z*0+(-9. if False else 0)); f=np.maximum(f,np.maximum(d.Y-d.neckY+.01,.02-d.Y)); d.add(np.where(d.arm,1.,f).astype(np.float32),paint or leather('#5a3a20',seed=8),w=d.wt,name=name)
OUTK='/tmp/yon/out/'
def bel(k=.10,kz=.05,y0=.13,g=.10): # beli incelt: kollar etkilenmez
    def f(m): q=np.exp(-((m.V[:,1]-y0)/g)**2)*(1-m.W[:,2:6].sum(1)); m.V[:,0]*=1-k*q; m.V[:,2]*=1-kz*q
    return f
def perceml(d,o,L,seed=3): # şakaktan yüzün iki yanına inen saç tutamları: [x, y, z, kalınlık] göze göre
    e=d.m.eye; S_=[tube([(sg*x,e[1]+y,e[2]+z) for x,y,z,_ in L],[q[3] for q in L]) for sg in (1,-1)]; d.M.prims(S_,hairp(*o['hc'],lambda p:(p[:,0]*13+p[:,2]*16,p[:,1]*8)),'head',h=.0035,name='percem',tri=1.6,uv=1.6,disp=lambda g_:-.0028*g_.noise((60,5,60),seed,2))
def orme(c,col): p=c.p; a=p[:,1]*250; b=(p[:,0]+p[:,2]*np.sign(p[:,0]))*230+np.floor(a/np.pi)%2*np.pi/2; k=ss(.12,.62,np.abs(np.sin(a))*np.abs(np.sin(b))); return col*(.28+.95*k)[:,None]
DUDAK={'mouth/mouth-lowerlip-volume-incr':.45,'mouth/mouth-upperlip-volume-incr':.4}
def bitir(d,n=14000,size=1024): d.M.build(n,size,d.J,-d.m.floor,OUTK,q=82); alan.ekle(OUTK+d.M.name+'.bin'); return d
YES=('#5a6b42','#38452a') # boyanabilen kumaş: renk seçimi yeşil tonları değiştirir

def bozkir(): # genç, çevik, uzun örgülü
    m=Man(FEM(age=.12,mus=.55,w=.36,ideal=.7,x=mixw({'head/head-oval':.5,'nose/nose-scale-vert-decr':.1,'nose/nose-scale-horiz-decr':.25,**DUDAK},LRt('cheek/cheek-bones-incr',.5),LRt('eyes/eye-scale-incr',.38),LRt('eyes/eye-corner2-up',.25),ex('mouth-corner-puller',.10))),1.71,warp=bel(.09,.04),skin='skin_young_caucasian_female.jpg')
    d=D('bozkir',m); o=dict(tone='#c8906a',hc=['#1c0f09','#452715','#7c4c2a'],ao=.65,scalp=.85,brow='eyebrow004',browc='#26140b',iris='#4b7a52',blush=1.4,gaunt=.4,sock=.5); d.body(o)
    f=d.tunic(t=.009,sleeve=1.30,hem=.0,fold=.004,seed=4,neck=d.neckY-.105); sk=d.skirt(.02,-.17,.045,.012,7,.07,seed=5,open_=.012); cl=cloth(*YES,seed=5,dirty=.3,trim=[band('#b9a06a',lambda p:ss(-.142,-.147,p[:,1]))]); d.add(f,cl,name='ust'); d.add(sk,cl,w=d.skw(.02,-.17,.45),name='etek'); g=np.minimum(np.where(d.arm,1.,f),sk).astype(np.float32)
    v=smax(m.blur(f,.007)-.009,np.maximum(d.Y-d.neckY+.150,-.015-d.Y),.008); v=v-.0025*(np.abs(np.sin(d.Y*62))>.965)-.004*np.exp(-(d.X/.005)**2)*(d.Z>0); v=np.where(d.arm,1.,v).astype(np.float32); d.add(v,leather('#4a2f1c','#7d5733',seed=17),w=d.wt,name='yelek',uv=1.3)
    kayis(d,np.minimum(g,v),(-.13,d.shY+.01),(.12,.07),.013,.020); zf=d.kemer(np.minimum(g,v),.012,.021,.011,leather('#3a2415',seed=3),tok='#b08d4e')
    d.M.prims([box((.135,-.045,.055),(.036,.044,.024),.012,(0,.7,0))],leather('#5e3d23',seed=4),'torso',h=.004,name='kese'); d.pants(cloth('#4a4033','#2a231a',seed=6)); d.boots(leather('#40291a',seed=7),top=d.J['shinL'][1]-.03,cuff=leather('#75573a',seed=8)); d.bracer(leather('#4c301d','#8a6240',seed=9),1.36,1.93,.012,ribs=.0016); d.gloves(leather('#5a3d26',seed=9),1.86)
    e=m.eye; hair(d,o,t=.023,front=.034,side=-.03,back=.0,ear=False,seed=9,sides=.9); perceml(d,o,[(.040,.076,-.010,.010),(.070,.045,-.012,.015),(.081,-.005,-.018,.015),(.078,-.060,-.018,.012),(.070,-.105,-.010,.003)]); ny=e[1]-.045; zb=e[2]-.150; orgu(d,o,[(0,ny,zb),(0,ny-.07,zb-.012),(.006,d.shY+.02,sirt(d,d.shY)-.045),(.012,d.shY-.16,sirt(d,d.shY-.15)-.046)],.022,12)
    0; return bitir(d)

def kale(): # olgun, güçlü yapılı, kısa saçlı kale muhafızı
    m=Man(FEM(age=.34,mus=.66,w=.44,ideal=.5,x=mixw({'head/head-oval':.3,'nose/nose-hump-incr':.12,'nose/nose-scale-horiz-decr':.2,**DUDAK},LRt('cheek/cheek-bones-incr',.75),LRt('eyes/eye-scale-incr',.26),ex('eyebrows-*-down',.08))),1.79,warp=bel(.07,.03),skin='skin_young_caucasian_female2.jpg')
    d=D('kale',m); o=dict(tone='#b98263',hc=['#3b1c0e','#7d3f1f','#b8703c'],ao=.7,scalp=.85,brow='eyebrow004',browc='#4e2512',iris='#5a7f96',blush=1.1,gaunt=.7,sock=.7); d.body(o)
    f=d.tunic(t=.011,sleeve=1.86,hem=.0,fold=.004,seed=11,neck=d.neckY-.10); sk=d.skirt(.02,-.22,.05,.015,6,.06,seed=12,open_=.016); f=f-.0022*np.abs(np.sin(d.X*52))*(~d.arm)*(d.Y<.40); cl=cloth(*YES,seed=12,dirty=.35,trim=[band('#8d6f3e',lambda p:ss(-.195,-.20,p[:,1]))]); d.add(f,cl,name='ust'); d.add(sk,cl,w=d.skw(.02,-.22,.45),name='etek'); g=np.minimum(np.where(d.arm,1.,f),sk).astype(np.float32)
    zr=smax(d.B2-.021-d.folds(.0015,(70,70,70),4),np.maximum(d.Y-d.neckY+.090,(d.shY-.055+.10*np.abs(d.X)*0-.10*np.clip(.10-np.abs(d.X),0,1)*(d.Z>0))-d.Y),.006); d.add(np.where(d.m.bone('foreL','foreR'),1.,zr).astype(np.float32),metal('#6d7680',rust=.10,hammer=.4,pat=orme),w=d.wt,name='zincir',metal=.6,uv=1.4)
    v=smax(m.blur(f,.007)-.010,np.maximum(d.Y-d.shY+.045,.03-d.Y),.008); v=np.where(d.arm,1.,v-.003*(np.abs(np.sin(d.X*34+.6))>.985)).astype(np.float32); d.add(v,leather('#3b2a20','#6d5138',seed=17),w=d.wt,name='yelek',uv=1.3)
    for S_,sg in (('L',1),): # yalnız kalkan omzunda çelik omuzluk
        c=m.J['arm'+S_]
        for i in range(3): r=np.array([.083-.003*i,.058,.080-.003*i]); q=c+[sg*(.016+.012*i),.018-.032*i,0]; f2=np.maximum(ell(q,r)[2](d.X,d.Y,d.Z),-ell(q-[0,.010,0],r-.014)[2](d.X,d.Y,d.Z)); f2=np.maximum(f2,(q[1]-.018)-d.Y); d.add(np.broadcast_to(f2,d.g.n).astype(np.float32),metal('#6a727c',rust=.12),'arm'+S_,name=f'omuz{S_}{i}',metal=.75)
    kayis(d,np.minimum(g,v),(.13,d.shY-.005),(-.12,.08),.014,.020); d.kemer(np.minimum(g,v),.012,.026,.012,leather('#2f1d12',seed=3),tok='#c0a25c')
    d.pants(cloth('#3d3a38','#22201f',seed=6)); d.boots(leather('#2e1f15',seed=7),top=d.J['shinL'][1]-.02,cuff=leather('#54402c',seed=8)); d.bracer(leather('#33231a','#6d5138',seed=9),1.42,1.93,.015); d.gloves(leather('#46301f',seed=9),1.86)
    hair(d,o,t=.024,front=.032,side=-.03,back=.0,ear=False,seed=21,sides=.9); longhair(d,o,d.shY-.01,.082,.032,seed=22,side=False); perceml(d,o,[(.030,.084,-.004,.009),(.064,.056,-.006,.016),(.083,.0,-.018,.018),(.087,-.065,-.032,.018),(.086,-.125,-.034,.013),(.080,-.175,-.020,.003)],seed=5)
    return bitir(d)

def usta(): # saçı sakalı ağarmış kılıç ustası
    m=Man(mixw(macro('male',.88,.66,.46,.4),{'head/head-rectangular':.3,'nose/nose-hump-incr':.35,'nose/nose-scale-vert-incr':.2,'chin/chin-prominent-incr':.2},LRt('cheek/cheek-bones-incr',.4),LRt('cheek/cheek-volume-decr',.3),ex('eyebrows-*-down',.2)),1.78,skin='skin_old_caucasian_male.jpg')
    d=D('usta',m); o=dict(tone='#b4835f',hc=['#77746c','#b3afa4','#e4e0d4'],ao=.8,scalp=.5,brow='eyebrow009',browc='#b0aca0',iris='#6b8a94',blush=1.0,beard=.35,beardc='#a8a498'); d.body(o)
    f=d.tunic(t=.013,sleeve=1.55,hem=.0,fold=.006,seed=31); sk=d.skirt(.02,-.34,.075,.014,7,.09,seed=32,open_=.03); cl=cloth(*YES,seed=32,dirty=.35,trim=[band('#a98a4e',lambda p:ss(-.305,-.31,p[:,1]))]); d.add(f,cl,name='ust'); d.add(sk,cl,w=d.skw(.02,-.34,.5),name='etek'); g=np.minimum(np.where(d.arm,1.,f),sk).astype(np.float32)
    # Öne kavuşan uzun yelek
    y1=-.28; v=smax(np.minimum(m.blur(np.where(d.arm,.05,f),.009)-.012,m.blur(sk,.008)-.010),np.maximum(np.where(d.Z>0,.030+.10*np.clip(.05-d.Y,0,1)+.22*np.clip(d.Y-.26,0,1)-np.abs(d.X),-9.),np.maximum(d.Y-d.neckY+.045,y1-d.Y)),.008); d.add(np.where(d.arm&(d.Y>.14),1.,v).astype(np.float32),cloth('#4b4036','#2a231c',seed=33,dirty=.35,trim=[band('#8f7440',lambda p:ss(y1+.03,y1+.022,p[:,1]))]),w=d.skw(.02,y1,.5),name='yelek',uv=1.1)
    kus=smax(m.blur(np.minimum(g,np.where(d.arm,1.,v)),.012)-.013-.003*np.sin(d.Y*190+d.X*9),np.abs(d.Y-.045)-.040,.006); d.add(np.where(d.arm,1.,kus).astype(np.float32),cloth('#7c2f22','#471a12',seed=34,dirty=.3),w=d.wt,name='kusak',uv=1.1)
    d.M.prims([tube([(.075,.02,d.ring(.02)[1]+.045),(.085,-.09,d.ring(.0)[1]+.055),(.09,-.17,d.ring(.0)[1]+.060)],[.012,.017,.022])],cloth('#7c2f22','#471a12',seed=35),'torso',h=.0045,name='kusakuc',disp=lambda g_:.004*np.sin(g_.X*160))
    d.pants(cloth('#4d4538','#2b251d',seed=6)); d.boots(leather('#3a2718',seed=7),top=d.J['shinL'][1]-.05,cuff=leather('#5f452c',seed=8)); wr=smax(d.B1-.009-.0022*np.sin(d.Y*300+d.X*60),np.maximum(-d.armcut(1.38),d.armcut(1.95)),.004); d.add(np.where(d.arm,wr,1.).astype(np.float32),cloth('#8a7a5c','#574b36',seed=36,dirty=.5),name='sargi',uv=1.1)
    beard(d,o,.115,.011,seed=9,wide=1.0,goatee=.45,point=.6); e=m.eye; hair(d,o,t=.020,front=.052,side=-.05,back=.02,ear=True,seed=24,sides=.75); d.M.prims([ell((0,e[1]+.055,e[2]-.168),(.030,.034,.028)),ell((0,e[1]+.10,e[2]-.150),(.020,.022,.020))],hairp(*o['hc'],lambda p:(p[:,1]*12+p[:,0]*6,p[:,0]*5)),'head',h=.0045,k=.012,name='topuz',disp=lambda g_:-.003*g_.noise((60,30,60),3)); d.M.prims([tor((0,e[1]+.075,e[2]-.160),.022,.0045,(1.1,0,0))],leather('#7c2f22',seed=4),'head',h=.003,name='bag')
    longhair(d,o,d.shY-.06,.060,.020,seed=12,side=False); return bitir(d)
if __name__=='__main__':
    for n in sys.argv[1:]: globals()[n]()
