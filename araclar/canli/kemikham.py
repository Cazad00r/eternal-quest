# BodyParts3D kemik taramaları -> hafif parçalar (/tmp/y/kem.npz)
import sys; sys.path.insert(0,'/tmp/y'); from yontu import *; import numpy as np
def stl(i):
    b=open('/tmp/kay/BodyParts3D/assets/BodyParts3D_data/stl/%s.stl'%i,'rb').read(); n=np.frombuffer(b,'<u4',1,80)[0]; v=np.frombuffer(b,np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')]),n,84)['v'].reshape(-1,3).astype(float)/1000; P=np.c_[v[:,0],v[:,2],-v[:,1]]; q,inv=np.unique(np.round(P,5),axis=0,return_inverse=True); F=inv.reshape(-1,3); return q,F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
KAFA=('occipital','frontal','sphenoid','temporal','parietal','zygomatic','nasal bone','maxilla','vomer','lacrimal','palatine')
O={}; kafa=[]
for l in open('/tmp/y/kem.txt'):
    i,a=l.strip().split('\t')
    if any(k in a for k in KAFA): kafa.append(stl(i)); continue
    P,F=stl(i); h=36 if 'tooth' in a else 620 if 'mandible' in a else 104 if a.endswith(' rib') else 112 if 'vertebra' in a or a in('atlas','axis') else 380 if a in('sacrum','right hip bone','left hip bone') else 240 if 'scapula' in a else 120 if any(q in a for q in('humerus','femur','tibia')) else 200 if any(q in a for q in('radius','ulna','clavicle')) else 90 if any(q in a for q in('fibula','sternum','calcaneus','manubrium','costal')) else 28 if 'phalanx' in a else 34
    V,T=seyrelt(P,F,h); O[a+'|p']=V; O[a+'|f']=T
V,F=birles([seyrelt(P,F,9000) for P,F in kafa]); V,F=seyrelt(V,F,16000); n=normal(V,F); ao=golge(V,F,n,40,.12); F=F[ao[F].max(1)>.10]; k=np.unique(F); mp=np.zeros(len(V),int); mp[k]=np.arange(len(k)); V,F=V[k],mp[F]; print('dış kafa',len(F)); V,F=seyrelt(V,F,4200); O['kafa|p']=V; O['kafa|f']=F
np.savez('/tmp/y/kem.npz',**O); print(len(O)//2,sum(len(O[k]) for k in O if k.endswith('|f')),V.min(0),V.max(0))
