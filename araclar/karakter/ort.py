import json,numpy as np,re,os
R='/home/user/rbx/'
B=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','L Toe0','R Thigh','R Calf','R Foot','R Toe0']
IX={b:i for i,b in enumerate(B)}
def qm(a,b):
    a,b=np.broadcast_arrays(a,b); x1,y1,z1,w1=np.moveaxis(a,-1,0);x2,y2,z2,w2=np.moveaxis(b,-1,0)
    return np.stack([w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2],-1)
qc=lambda q:q*np.array([-1,-1,-1,1.])
def qv(q,v): v=np.asarray(v,float); t=2*np.cross(q[...,:3],v); return v+q[...,3:]*t+np.cross(q[...,:3],t)
nr=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def yay(a,b):
    a,b=nr(np.asarray(a,float)),nr(np.asarray(b,float)); c=np.cross(a,b); w=1+a@b
    return nr(np.array([*c,w]))
def slerp(a,b,t):
    d=(a*b).sum(-1,keepdims=True); b=np.where(d<0,-b,b); return nr(a*(1-t)+b*t)
def aks(ax,g): g=np.radians(np.asarray(g,float))/2; return np.concatenate([np.asarray(ax,float)*np.sin(g)[...,None] if np.ndim(g) else np.asarray(ax,float)*np.sin(g),np.cos(g)[...,None] if np.ndim(g) else [np.cos(g)]],-1)
def m2q(M):
    from math import sqrt
    m=M; t=np.trace(m)
    if t>0: s=sqrt(t+1)*2; q=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(m))); j,k=(i+1)%3,(i+2)%3; s=sqrt(max(1e-12,1+m[i,i]-m[j,j]-m[k,k]))*2; q=[0]*4; q[i]=s/4; q[j]=(m[j,i]+m[i,j])/s; q[k]=(m[k,i]+m[i,k])/s; q[3]=(m[k,j]-m[j,k])/s
    return nr(np.array(q))
J=json.load(open('/tmp/w/bm.json'))['bind']; W0=np.array([J['Bip01 '+b]['q'] for b in B]); X0={k[6:]:np.array(v['x']) for k,v in J.items() if k.startswith('Bip01 ')}
BACAK=X0['L Thigh'][1]-X0['L Foot'][1]; KALCA=X0['Pelvis'][1]; 
COC={'L UpperArm':'L Forearm','L Forearm':'L Hand','L Thigh':'L Calf','L Calf':'L Foot','L Foot':'L Toe0','L Clavicle':'L UpperArm'}
COC.update({k.replace('L ','R '):v.replace('L ','R ') for k,v in list(COC.items())})
def yon(b): return nr(X0[COC[b]]-X0[b])
def tduruş(yonler):
    """kaynak T duruşundaki yönlere getirilmiş biped yönelimleri"""
    T=W0.copy()
    for b,d in yonler.items():
        s=1 if b[0]=='L' else -1
        if b.endswith('Hand'):
            y=b[0]; f=nr(X0[y+' Finger2']-X0[b]); t=X0[y+' Finger1']-X0[y+' Finger4']; t=nr(t-f*(t@f)); n=np.cross(f,t); d=nr(d); t2=np.array([0,0,1.]); t2=nr(t2-d*(t2@d)); n2=np.cross(d,t2); M=np.stack([d,t2,n2],1)@np.stack([f,t,n],1).T; T[IX[b]]=qm(m2q(M),W0[IX[b]])
        elif b.endswith('Toe0'): T[IX[b]]=W0[IX[b]]
        else: T[IX[b]]=qm(yay(yon(b),d),W0[IX[b]])
    return T
if __name__=='__main__':
    T=tduruş({b:np.array([1. if b[0]=='L' else -1,0,0]) for b in ['L UpperArm','L Forearm','L Hand','R UpperArm','R Forearm','R Hand']}|{b:np.array([0,-1.,0]) for b in['L Thigh','L Calf','R Thigh','R Calf']})
    for b in ['L Clavicle','L UpperArm','L Forearm','L Hand','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','R Thigh','L Foot','R Foot','L Toe0','Head','Pelvis']:
        print(b.ljust(11),'yerel x',np.round(qv(T[IX[b]],[1,0,0]),2),'y',np.round(qv(T[IX[b]],[0,1,0]),2),'z',np.round(qv(T[IX[b]],[0,0,1]),2))
