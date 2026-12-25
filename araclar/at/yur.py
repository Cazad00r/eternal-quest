import sys; sys.path.insert(0,'/tmp/w/at'); from dae import *
S=.43; TM=np.array([[1,0,0],[0,0,1],[0,-1,0]],float); Q=A+'animation/quadraped/'
def kare(a):
    D,m=anim(Q+a+'.dae'); nod=m['nod']; T=max((v[0] for v in D.values()),key=len); n=len(T); out={}
    order=[]; 
    def don(k,par,i):pass
    loc={}
    for k,v in nod.items():
        L=np.repeat(v['L'][None],n,0); t=D.get(k+'/transform')
        if t is not None and len(t[1])==16*len(t[0]): M=t[1].reshape(-1,4,4); L=M if len(M)==n else np.repeat(M[:1],n,0)
        loc[k]=L; p=v['par']; out[k]=L if p is None else out[p]@L
    return T,{(nod[k]['sid'] or nod[k]['ad']):v for k,v in out.items()},m
if __name__=='__main__':
    for a in sys.argv[1:]:
        T,W,m=kare(a); print(a,len(T),T[-1]-T[0])
        for b in('Hoof_F_L','Hoof_B_L','Horse_root','Horse_Spine'):
            p=np.array([x[:3,3] for x in W[b]])@TM.T*S; v=np.diff(p[:,2])/np.diff(T); lo=p[:-1,1]<p[:,1].min()+.02; print(' ',b,'y',p[:,1].min().round(3),p[:,1].max().round(3),'z',p[:,2].min().round(2),p[:,2].max().round(2),'v',(v[lo].mean().round(2) if lo.any() else ''),'temas',lo.mean().round(2))
        sc=[np.linalg.norm(x[:, :3,:3],axis=1) for x in W.values()]; print('  olcek',np.min(sc).round(3),np.max(sc).round(3))
