import sys; sys.path.insert(0,'/tmp/y'); from oad import *
SK=A+'textures/skins/skeletal/'; k=sys.argv[1]
TAN=dict(
 wolf=dict(d='wolf',t='animal_wolf_grey.png',boy=1.1,klip=dict(dur='wolf_idle_01',dur2='wolf_idle_02',dur3='wolf_idle_03',yur='wolf_walk',kos='wolf_run',vur='wolf_attack_01',vur2='wolf_attack_02',olum='wolf_death_01',olum2='wolf_death_02')),
 boar=dict(d='animal_boar',t='animal_boar_01.png',boy=1.0,klip=dict(dur='animal_boar_idle_01',dur2='animal_boar_idle_02',yur='animal_boar_walk_01',kos='animal_boar_run_01',vur='animal_boar_attack_01',olum='animal_boar_death_01')),
 stag=dict(d='deer_mesh',t='animal_deer_01.png',boy=1.3,klip=dict(dur='deer_idle_01',yur='deer_walk_01',kos='deer_run_01',vur='deer_attack_01',olum='deer_death_01')),
 sazpusu=dict(d='Croc',t='animal_crocodile.png',boy=.6,klip=dict(dur='Croc_idle1',dur2='Croc_idle2',yur='Croc_walk',kos='Croc_run',vur='Croc_attack',olum='Croc_death')),
 kangal=dict(d='mastiff_no_spikes',t='mastiff_new.png',boy=1.0,klip=dict(dur='mastiff_idle',yur='mastiff_walk' if 0 else 'mastiff_run',kos='mastiff_run',vur='mastiff_attack',olum='mastiff_death')),
 tavuk=dict(d='chicken',t='animal_chicken.dds',boy=.4,klip=dict(dur='chicken_idle_01',yur='chicken_walk')),
)
t=TAN[k]; temizle(); d=yukle(t['d'],t['boy']); print(d['J'],d['par'])
ip=[i for i,j in enumerate(d['J'])]; print('bas z', {j:d['p0'][i].round(2).tolist() for i,j in enumerate(d['J'])})
V,F,UV,W=bol(d['P'],d['F'],d['UV'],d['W'],2); ag=ayir(V,F,UV,W); N=normal(ag['p'],ag['f'],ag['k']); ag['n']=N; ao=golge(ag['p'],ag['f'],N); ag['x']=np.c_[ao*255,np.full(len(ao),60),np.zeros(len(ao)),np.full(len(ao),255)]
kl,kay=klipler(d,t['klip'],t.get('ayak',()))
print('kay',len(kay))
yaz(k,ag,d['J'],d['par'],d['p0'],kl,Image.open(SK+t['t']).resize((1024,1024),3),kay=kay)
