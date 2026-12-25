import json,numpy as np
B=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','L Toe0','R Thigh','R Calf','R Foot','R Toe0']
def m(a,b):
    x1,y1,z1,w1=np.moveaxis(a,-1,0);x2,y2,z2,w2=np.moveaxis(b,-1,0)
    return np.stack([w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2],-1)
c=lambda q:q*[-1,-1,-1,1]
ang=lambda q:np.degrees(2*np.arccos(np.clip(abs(q[...,3]),0,1)))
for g,ad in(('m','m_idle_neutral_01'),('f','f_idle_neutral_01')):
    J=json.load(open(f'/tmp/w/b{g}.json')); z=np.load(f'/home/user/rbx/npz/{ad}.npz'); q=z['q'][...,[1,2,3,0]].astype(float); r=z['r'][...,[1,2,3,0]].astype(float)
    n=min(len(q),len(J['fr'])); print(ad,len(q),len(J['fr']))
    C=[]
    for i,b in enumerate(B):
        G=np.array([f['Bip01 '+b]['q'] for f in J['fr'][:n]]); X=np.array([f['Bip01 '+b]['x'] for f in J['fr'][:n]]); D=m(c(q[:n,i]),G); D*=np.sign(D[:,3:]+1e-9); d0=D.mean(0); d0/=np.linalg.norm(d0); C.append(d0)
        print(b.ljust(12),'sabit',np.round(d0,3),'sapma',ang(m(c(d0[None]),D)).max().round(2),'konum',np.abs(X-z['x'][:n,i]).max().round(3), 'baglama farki',ang(m(c(m(r[i:i+1],d0[None])),np.array(J['bind']['Bip01 '+b]['q'])[None])).round(1))
    np.save(f'/home/user/rbx/kal_{g}.npy',np.array(C))
