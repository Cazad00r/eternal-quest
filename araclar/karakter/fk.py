import sys; sys.path.insert(0,'/home/user/rbx/py')
from ort import *
UST={'Spine':'Pelvis','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck'}
for y in 'LR': UST.update({f'{y} Clavicle':'Neck',f'{y} UpperArm':f'{y} Clavicle',f'{y} Forearm':f'{y} UpperArm',f'{y} Hand':f'{y} Forearm',f'{y} Thigh':'Pelvis',f'{y} Calf':f'{y} Thigh',f'{y} Foot':f'{y} Calf',f'{y} Toe0':f'{y} Foot'})
OF={b:qv(qc(W0[IX[p]]),X0[b]-X0[p]) for b,p in UST.items()}
def fk(Q,P):
    X=np.zeros((*Q.shape[:-1],3)); X[...,0,:]=P
    for b in B[1:]: X[...,IX[b],:]=X[...,IX[UST[b]],:]+qv(Q[...,IX[UST[b]],:],OF[b])
    return X
def bicak(y): t=X0[y+' Finger1']-X0[y+' Finger4']; f=nr(X0[y+' Finger2']-X0[y+' Hand']); t=nr(t-f*(t@f)); return qv(qc(W0[IX[y+' Hand']]),t)
BK={y:bicak(y) for y in 'LR'}
def uc(Q,X,y='R',l=.95): return X[...,IX[y+' Hand'],:]+qv(Q[...,IX[y+' Hand'],:],BK[y])*l
def yuz(Q):
    v=qv(Q[...,IX['Pelvis'],:],[0,1,0])*.5+qv(Q[...,IX['Spine2'],:],[0,1,0])*.5; return np.degrees(np.arctan2(v[...,0],v[...,2]))
