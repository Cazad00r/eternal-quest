import numpy as np, json, sys
from scipy import ndimage as ni, sparse as sp
from scipy.sparse import csgraph as cg
from scipy.spatial import cKDTree
sys.path.insert(0,'/tmp/glb')
WB=['torso','head','armR','armL','foreR','foreL','legR','legL','shinR','shinL','weapon']
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def seg(a,b,n=24): return np.array(a)+(np.array(b)-np.array(a))*np.linspace(0,1,n)[:,None]
def rig(f,J,src,rule,h=.011,it=14):
    P=np.fromfile(f'/tmp/glb/{f}.p',np.float32).reshape(-1,3).astype(float); I0=np.fromfile(f'/tmp/glb/{f}.i',np.uint32).reshape(-1,3).astype(int); L=[np.fromfile(f'/tmp/glb/{f}.l{q}',np.uint32).reshape(-1,3).astype(int) for q in range(3)]
    lo=P.min(0)-3*h; G=np.ceil((P.max(0)-lo)/h).astype(int)+4; V=np.zeros(G,bool); r=np.random.default_rng(0)
    a,b,c=P[I0[:,0]],P[I0[:,1]],P[I0[:,2]]
    for k in range(40): u=r.random((len(I0),2)); q=u.sum(1)>1; u[q]=1-u[q]; X=a+(b-a)*u[:,:1]+(c-a)*u[:,1:]; j=((X-lo)/h).astype(int); V[j[:,0],j[:,1],j[:,2]]=True
    S=ni.binary_fill_holes(ni.binary_closing(V,iterations=1)|V); print(f,'dolu voksel',S.sum())
    ix=-np.ones(G,int); ix[S]=np.arange(S.sum()); E=[];w=[]
    for d in [(1,0,0),(0,1,0),(0,0,1),(1,1,0),(1,-1,0),(1,0,1),(1,0,-1),(0,1,1),(0,1,-1)]:
        A=ix[tuple(slice(max(0,-e),G[n]-max(0,e)) for n,e in enumerate(d))]; B=ix[tuple(slice(max(0,e),G[n]-max(0,-e)) for n,e in enumerate(d))]; m=(A>=0)&(B>=0); E.append(np.c_[A[m],B[m]]); w.append(np.full(m.sum(),h*np.sqrt(np.dot(d,d))))
    E=np.concatenate(E); w=np.concatenate(w); g=sp.csr_matrix((w,(E[:,0],E[:,1])),(S.sum(),)*2); cen=np.argwhere(S)*h+lo+h/2; T=cKDTree(cen); used=np.unique(L[0]); X=P[used]; vv=T.query(X)[1]; D=np.full((len(used),len(WB)),9.)
    for b_ in WB:
        if b_ not in src: continue
        s=np.unique(T.query(np.concatenate([seg(*q) for q in src[b_][0]]))[1]); d=cg.dijkstra(g,directed=False,indices=s,min_only=True); D[:,WB.index(b_)]=np.where(np.isfinite(d[vv]),d[vv],9)*src[b_][1]
    W=np.eye(len(WB))[D.argmin(1)]
    # ağ üzerinde yumuşatma: aynı konumdaki köşeler birlikte
    k=np.round(X*1e5).astype(np.int64); u,inv=np.unique(k,axis=0,return_inverse=True); inv=inv.reshape(-1); n=len(u); m=np.zeros(len(P),int); m[used]=np.arange(len(used)); F=inv[m[L[0]]]; e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); e=np.r_[e,e[:,::-1]]; M=sp.csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)); M.data[:]=1; M=sp.diags(1/np.maximum(np.asarray(M.sum(1)).ravel(),1))@M
    Y=u/1e5; Z=np.zeros((n,len(WB))); Z[inv]=W; Z=rule(Y,Z,'pre')
    # birbirine değen ama ayrı hareket eden parçaların arasındaki köprü üçgenleri kesilir
    B=lambda *q:Z[:,[WB.index(v) for v in q]].sum(1); lr=np.where(B('foreR','armR')>.5,1,np.where(B('foreL','armL')>.5,2,np.where(B('weapon')>.5,3,0))); low=np.where(B('shinR')+B('legR')>.9,1,np.where(B('shinL')+B('legL')>.9,2,0)); body=np.where((lr==0)&((B('legL','legR','shinL','shinR')>.02)|(Y[:,1]<J['legL'][1]+.12)),1,0)
    def bad(T_):
        F=inv[m[T_]]; a=lr[F]; b_=body[F]; l=low[F]; x=((a>0)&(a<4)).any(1)&b_.any(1); x|=(a==3).any(1)&((a==0)|(a==2)).any(1); x|=(l==1).any(1)&(l==2).any(1); tt=(B('torso')>.5)[F]; x|=(((a==1)|(a==2)).any(1))&tt.any(1)&(Y[F][:,:,1].max(1)<J.get('pit',0)); return x
    for q in range(3): L[q]=L[q][~bad(L[q])]
    F=inv[m[L[0]]]; g_=sp.coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(n,n)); _,lb=cg.connected_components(g_,False); ct=np.bincount(lb[F[:,0]],minlength=lb.max()+1); good=ct>=J.get('ada',120); print('ada',sorted(ct[ct>0])[::-1][:12])
    for q in range(3): L[q]=L[q][good[lb[inv[m[L[q]]][:,0]]]]
    F=inv[m[L[0]]]; print('kalan',[len(q) for q in L]); e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); e=np.r_[e,e[:,::-1]]; M=sp.csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)); M.data[:]=1; dg=np.asarray(M.sum(1)).ravel(); M=sp.diags(1/np.maximum(dg,1))@M+sp.diags((dg==0)*1.)
    for _ in range(it): Z=.5*Z+.5*(M@Z)
    Z=rule(Y,Z,'post'); 
    for _ in range(3): Z=.5*Z+.5*(M@Z)
    Z=rule(Y,Z,'end'); Z/=Z.sum(1,keepdims=True); o=np.argsort(-Z,1)[:,:4]; q=np.take_along_axis(Z,o,1); q/=q.sum(1,keepdims=True); full=np.zeros((len(used),len(WB))); np.put_along_axis(full,o[inv],q[inv],1)
    return P,L,used,full
def lbs(P,W,J,rots,par):
    # rots: kemik -> dönüş matrisi (dünya, bağlama duruşuna göre yerel zincir)
    M={}
    for b in ['torso','head','armR','armL','foreR','foreL','weapon','legR','legL','shinR','shinL']:
        R=rots.get(b,np.eye(3)); c=np.array(J.get(b,J['handR'])); pr=M.get(par.get(b),(np.eye(3),np.zeros(3))); Rl=pr[0]@R; t=pr[0]@c+pr[1]-Rl@c; M[b]=(Rl,t)
    return sum(W[:,i:i+1]*(P@M[b][0].T+M[b][1]) for i,b in enumerate(WB) if b in M)
PAR={'head':'torso','armR':'torso','armL':'torso','foreR':'armR','foreL':'armL','weapon':'foreR','legR':None,'legL':None,'shinR':'legR','shinL':'legL'}
def rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
