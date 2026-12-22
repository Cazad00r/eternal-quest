import sys; sys.path.insert(0,'/tmp/hum'); sys.path.insert(0,'/tmp/glb')
from defs import *
import struct,os,pickle
from cap import caps,trim,ease
from PIL import Image
from pack import rayfar,Bin,OUT
def al(a,b):
    a=a/np.linalg.norm(a); v=np.cross(a,b); l=np.linalg.norm(v); c=a@b; 
    if l<1e-9: return np.eye(3)
    v/=l; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); s=l; return np.eye(3)+s*K+(1-c)*K@K
NM=dict(genc=1.70/1.55,savasci=1.82/1.90,cehennem=1.0)
def out(n,tsize,q):
    f,J,s,r=M[n]; P,L,used,W=rig(f,J,s(J),r); sc=NM[n]; A=np.fromfile(f'/tmp/glb/{f}.a',np.float32).reshape(-1,5); U=A[used,:2]; N=A[used,2:]
    H=np.array([J['torso'][0],(J['legR'][1]+J['legL'][1])/2,J['torso'][2]]); fl=np.array(J['floor']); X=(P[used]-H)*sc; G={k:np.round((np.array(v)-H)*sc,4).tolist() for k,v in J.items() if k not in('pit','ada','floor')}; hip=float((H[1]-fl[1])*sc)
    m=np.zeros(len(P),int); m[used]=np.arange(len(used)); idx=[m[l] for l in L]; b=Bin(); b.h={}
    im0=np.asarray(Image.open(f'/tmp/glb/{f}.png').convert('RGB')); hh=im0.shape[0]; col=im0[np.clip((U[:,1]*hh).astype(int),0,hh-1),np.clip((U[:,0]*hh).astype(int),0,hh-1)].astype(float); add=[]; nv=len(X); JX={k:np.array(v) for k,v in J.items() if k not in('pit','ada','floor')}
    # Hareket edince uzayan köprü üçgenleri atılır
    PS=[dict(armR=rx(-2.6),foreR=rx(-.4),armL=rx(-2.4),foreL=rx(-.5),torso=rx(-.3)),dict(armR=rx(.6)@rz(-.4),foreR=rx(-.9),armL=rx(-1.2)@rz(.3),foreL=rx(-1.2),torso=rx(.4),legR=rx(-.9),shinR=rx(1.2),legL=rx(.7),shinL=rx(1.)),dict(armR=ry(1.1)@rx(-1.4),weapon=rx(1.4),armL=rz(.8),legR=rz(-.3),legL=rz(.3)),dict(weapon=rx(1.6),legR=rx(.8),legL=rx(-.9),head=ry(.7))]
    for q in range(3):
        t=idx[q]; e0=np.stack([np.linalg.norm(P[used][t[:,a]]-P[used][t[:,b]],axis=1) for a,b in((0,1),(1,2),(2,0))]).max(0); bad=np.zeros(len(t),bool)
        for ps in PS:
            Q=lbs(P[used],W,JX,ps,PAR); e1=np.stack([np.linalg.norm(Q[t[:,a]]-Q[t[:,b]],axis=1) for a,b in((0,1),(1,2),(2,0))]).max(0); bad|=(e1>e0*3.2)&(e1>.10)
        print('gergin',q,bad.sum()); idx[q]=t[~bad]
    idx[0]=trim(X,idx[0]); idx[1]=trim(X,idx[1],2); X=ease(X,idx[0])
    for q in (0,1):
        cp=caps(X,idx[q],col); t=np.array([c[0] for c in cp]); cu=np.array([c[1] for c in cp]); fn=np.cross(X[t[:,1]]-X[t[:,0]],X[t[:,2]]-X[t[:,0]]); fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12); src=t.reshape(-1); nn=N[src]*.75+np.repeat(fn,3,0)*.25; nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
        o=len(X); X=np.r_[X,X[src]]; U=np.r_[U,U[np.repeat(cu,3)]]; N=np.r_[N,nn]; W=np.r_[W,W[src]]; col=np.r_[col,col[src]]; idx[q]=np.r_[idx[q],o+np.arange(len(src)).reshape(-1,3)]
    ob=np.argsort(-W,1)[:,:4]; ow=np.take_along_axis(W,ob,1); wi=np.round(ow*255).astype(int); wi[:,0]+=255-wi.sum(1)
    b.h.update(hip=round(hip,4),J=G,n=len(X),p=b.put(np.round(X*10000).astype(np.int16)),nr=b.put(np.round(N*127).astype(np.int8)),u=b.put(np.round(np.clip(U,0,1)*65535).astype(np.uint16)),b=b.put(ob.astype(np.uint8)),w=b.put(wi.astype(np.uint8)),i=b.put(np.concatenate(idx).reshape(-1).astype(np.uint16)),lod=[int(x.size) for x in idx],bones=WB)
    # alan tabloları (ekipman bu yüzeye oturur)
    dom=W.argmax(1); T=idx[0]; F={}; NA=48; dn=np.array([0,-1.,0]); Jg={k:np.array(v) for k,v in G.items()}
    def field(k,bone,oth,R,org,y0,y1,ny,cap):
        sel=np.isin(np.array(WB)[dom[T]],[bone]+oth).all(1); Y=(X-org)@R.T; t=T[sel]; a=Y[t[:,0]]; ys=np.linspace(y0,y1,ny); an=np.arange(NA)/NA*2*np.pi; o=np.array([[0,y,0] for y in ys for _ in an]); d=np.array([[np.sin(c),0,np.cos(c)] for y in ys for c in an]); rr=rayfar(o,d,a,Y[t[:,1]]-a,Y[t[:,2]]-a,cap).reshape(ny,NA)
        for c in range(NA):
            qq=rr[:,c]; g=qq>1e-5
            if g.sum()>1: rr[:,c]=np.interp(ys,ys[g],qq[g])
        g=rr>1e-5
        for y in range(ny):
            if g[y].any() and not g[y].all(): xs=np.arange(NA); rr[y]=np.interp(xs,np.r_[xs[g[y]]-NA,xs[g[y]],xs[g[y]]+NA],np.tile(rr[y][g[y]],3))
        F[k]=dict(y=[round(float(y0),4),round(float(y1),4),ny],r=b.put(np.round(np.clip(rr,0,1)*10000).astype(np.int16)))
    I3=np.eye(3); top=Jg['armL'][1]
    field('torso','torso',['legL','legR'],I3,np.zeros(3),-.12,top+.13,48,.45)
    for S_ in 'LR':
        a,e,h,l_,k_,f_=[Jg[x+S_] for x in('arm','fore','hand','leg','shin','foot')]; Ra=al(e-a,dn); Rf=al(h-e,dn); Rl=al(k_-l_,dn); Rs=al(f_-k_,dn)
        field('arm'+S_,'arm'+S_,['torso'],Ra,a,-np.linalg.norm(e-a)-.02,.06,24,.17); field('fore'+S_,'fore'+S_,[],Rf,e,-np.linalg.norm(h-e)-.04,.05,24,.2); field('leg'+S_,'leg'+S_,['torso','shin'+S_],Rl,l_,-np.linalg.norm(k_-l_)-.03,.05,24,.2); field('shin'+S_,'shin'+S_,[],Rs,k_,-np.linalg.norm(f_-k_)-.03,.09,24,.2)
    hd=X[dom==WB.index('head')]-Jg['head']; b.h['headbox']=[np.round(hd.min(0),4).tolist(),np.round(hd.max(0),4).tolist()]; field('head','head',[],I3,Jg['head'],-.02,float(hd[:,1].max()),24,.3)
    b.h['F']=F; b.save(OUT+n+'.bin'); im=Image.open(f'/tmp/glb/{f}.png').convert('RGB').resize((tsize,tsize),Image.LANCZOS); im.save(OUT+n+'.webp',quality=q,method=6); print(n,len(X),b.h['lod'],hip,os.path.getsize(OUT+n+'.webp'),b.h['headbox'])
if __name__=='__main__':
    n=sys.argv[1]; out(n,int(sys.argv[2]),int(sys.argv[3]))
