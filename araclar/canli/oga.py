import sys; sys.path.insert(0,'/tmp/y'); from blendo import *
O='/tmp/kay/oga/opengameart-3d-art-'; k=sys.argv[1]
ss=lambda v,a,b:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
ILER=np.eye(4); GERI=np.diag([-1.,1,-1,1])
T=dict(
 stag=dict(f=O+'24/old-deer-male/deer1.blend',arm='Armature',ag=['Body','Head','Horns','Eyes'],res=dict(Head='head',Body='body',Antlers='deer-antlers.png',Eye='head'),boy=2.45,kat=1,kl=dict(dur=('Idle.000',),bak=('LookAround.000',),otla=('Eat.001',),kos=('Run',),olum=('Die.000',),olum2=('Die.001',))),
 geyik=dict(),
 karga=dict(f=O+'24/raven-0/raven_0.blend',arm='raven_armature',ag=['raven_mesh'],res=dict(raven_mat='raven'),en=2.2,kat=1,kl=dict(dur=('fly',),)),
 bat=dict(f=O+'21/vampire-bat-animated/animated_vampire_bat/bat_v5.blend',arm='Armature_Bat',ag=['Bat_LP_Anim'],res=dict(bat='bat_tex.jpg',bat_parts='bat_parts.jpg'),en=2.0,kl=dict(dur=('Bat_Flying',),vur=('Bat_Attack',),olum=('Bat_Die',))),
 tavsan=dict(f=O+'24/rabbit-0/rabbit.blend',arm='Armature',ag=['Rabbit'],res={'Fur.001':'rabbot-skinn'},boy=.42,kat=0,kl=dict(dur=('Sitting.000',0,160),bak=('Guarding',0,120),kos=('Running',),sic=('Jump',))),
 horoz=dict(f=O+'24/rooster-animated/rooster/rooster.blend',arm='Armature',ag=['Rooster','Eyes'],res=dict(Head='UV'),boy=.62,kl=dict(dur=('Idle1',),dur2=('Idle2',0,200),yur=('Walking',),gaga=('Pecking.002',),ot=('Screaming',))),
 tavuk=dict(f=O+'23/chicken-animated/chicken_0/chickenV2.blend',arm='Armature',ag=['Chicken'],res={},boy=.44,kl={}),
)
if __name__=='__main__':
    t=T[k]; ac(t['f']); im={m:bresim(i) for m,i in t['res'].items()}
    P,F,U,W,J,S,kk=ag_oku(t['ag'],t['arm'],im,kat=t.get('kat',0),cev=t.get('cev',ILER))
    s=t['boy']/np.ptp(P[:,1]) if 'boy' in t else t['en']/np.ptp(P[:,0]); o=-np.array([(P[:,0].min()+P[:,0].max())/2,P[:,1].min(),0])*s; P=P*s+o; d=iskelet(t['arm'],J,W,t.get('cev',ILER),s,o); ag=ayir(P,F,U,d['W']); print(d['J'],d['par'],P.min(0),P.max(0)); print({j:p.round(2).tolist() for j,p in zip(d['J'],d['p0'])})
    N=normal(ag['p'],ag['f'],np.unique(np.round(ag['p'],5),axis=0,return_inverse=True)[1].reshape(-1)); ag['n']=N; ao=golge(ag['p'],ag['f'],N,30); ag['x']=np.c_[ao*255,np.full(len(ao),50),np.zeros(len(ao)),np.full(len(ao),255)]
    H={a:kayit(d,*q) for a,q in t['kl'].items()}; kl,kay=klipBirlestir(d,H); S,_=doku(S,ag,1024,0)
    yaz(k,ag,d['J'],d['par'],d['p0'],kl,S,kay=kay)
