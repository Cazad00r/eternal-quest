# Hazır .bin dosyasına yüzey tablolarını (F) ve baş kutusunu ekler: zırh parçaları bu yüzeye oturur (js/model.js field)
import json,struct,numpy as np,numba as nb
@nb.njit(parallel=True,fastmath=True)
def rayfar(o,d,a,e1,e2,cap):
    r=np.zeros(len(o))
    for i in nb.prange(len(o)):
        best=0.0; dx,dy,dz=d[i]
        for t in range(len(a)):
            px=dy*e2[t,2]-dz*e2[t,1]; py=dz*e2[t,0]-dx*e2[t,2]; pz=dx*e2[t,1]-dy*e2[t,0]; det=e1[t,0]*px+e1[t,1]*py+e1[t,2]*pz
            if abs(det)<1e-12: continue
            iv=1/det; tx=o[i,0]-a[t,0]; ty=o[i,1]-a[t,1]; tz=o[i,2]-a[t,2]; u=(tx*px+ty*py+tz*pz)*iv
            if u<-1e-6 or u>1.000001: continue
            qx=ty*e1[t,2]-tz*e1[t,1]; qy=tz*e1[t,0]-tx*e1[t,2]; qz=tx*e1[t,1]-ty*e1[t,0]; v=(dx*qx+dy*qy+dz*qz)*iv
            if v<-1e-6 or u+v>1.000001: continue
            s=(e2[t,0]*qx+e2[t,1]*qy+e2[t,2]*qz)*iv
            if s>best and s<cap: best=s
        r[i]=best
    return r
def al(a,b):
    a=a/np.linalg.norm(a); v=np.cross(a,b); l=np.linalg.norm(v); c=a@b
    if l<1e-9: return np.eye(3)
    v/=l; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+l*K+(1-c)*K@K
def ekle(fn):
    raw=open(fn,'rb').read(); n=struct.unpack('<I',raw[:4])[0]; h=json.loads(raw[4:4+n]); D=bytearray(raw[4+n:]); KT=dict(h='<i2',H='<u2',b='i1',B='u1',f='<f4'); arr=lambda q:np.frombuffer(bytes(D),KT[q[2]],q[1],q[0])
    def put(a):
        while len(D)%4: D.append(0)
        o=len(D); D.extend(a.tobytes()); return [o,int(a.size),'h']
    X=arr(h['p']).reshape(-1,3)/10000.; b_=arr(h['b']).reshape(-1,4); w=arr(h['w']).reshape(-1,4); WB=h['bones']; dom=b_[np.arange(len(b_)),w.argmax(1)]; T=arr(h['i'])[:h['lod'][0]].reshape(-1,3).astype(int); J={k:np.array(v,float) for k,v in h['J'].items() if not np.isscalar(v)}; F={}; NA=48; Z=arr(h['z'])[T].max(1) if 'z' in h else np.zeros(len(T),int); dn=np.array([0,-1.,0])
    def field(k,bone,oth,R,org,y0,y1,ny,cap):
        sel=np.isin(np.array(WB)[dom[T]],[bone]+oth).all(1)&(Z&(2 if bone=='head' else 1)==0); Y=(X-org)@R.T; t=T[sel]; a=Y[t[:,0]]; ys=np.linspace(y0,y1,ny); an=np.arange(NA)/NA*2*np.pi; o=np.array([[0,y,0] for y in ys for _ in an]); d=np.array([[np.sin(c),0,np.cos(c)] for y in ys for c in an]); rr=rayfar(o,d,a,Y[t[:,1]]-a,Y[t[:,2]]-a,cap).reshape(ny,NA)
        for c in range(NA):
            q=rr[:,c]; g=q>1e-5
            if g.sum()>1: rr[:,c]=np.interp(ys,ys[g],q[g])
        g=rr>1e-5
        for y in range(ny):
            if g[y].any() and not g[y].all(): xs=np.arange(NA); rr[y]=np.interp(xs,np.r_[xs[g[y]]-NA,xs[g[y]],xs[g[y]]+NA],np.tile(rr[y][g[y]],3))
        F[k]=dict(y=[round(float(y0),4),round(float(y1),4),ny],r=put(np.round(np.clip(rr,0,1)*10000).astype(np.int16)))
    I3=np.eye(3); field('torso','torso',['legL','legR'],I3,np.zeros(3),-.12,J['armL'][1]+.13,48,.30)
    for S_ in 'LR':
        a,e,hh,l_,k_,f_=[J[x+S_] for x in('arm','fore','hand','leg','shin','foot')]; Ra=al(e-a,dn); Rf=al(hh-e,dn); Rl=al(k_-l_,dn); Rs=al(f_-k_,dn); N=np.linalg.norm
        field('arm'+S_,'arm'+S_,['torso'],Ra,a,-N(e-a)-.02,.06,24,.13); field('fore'+S_,'fore'+S_,[],Rf,e,-N(hh-e)-.04,.05,24,.16); field('leg'+S_,'leg'+S_,['torso','shin'+S_],Rl,l_,-N(k_-l_)-.03,.05,24,.16); field('shin'+S_,'shin'+S_,[],Rs,k_,-N(f_-k_)-.03,.09,24,.16)
    hd=X[dom==WB.index('head')]-J['head']; h['headbox']=[np.round(hd.min(0),4).tolist(),np.round(hd.max(0),4).tolist()]; field('head','head',[],I3,J['head'],-.02,float(hd[:,1].max()),24,.3)
    h['F']=F; j=json.dumps(h,separators=(',',':')).encode(); j+=b' '*((4-(len(j)+4)%4)%4); open(fn,'wb').write(struct.pack('<I',len(j))+j+bytes(D)); print('alan',fn.split('/')[-1],len(X),h['lod'],'kalça',h['hip'],'baş kutusu',h['headbox'])
if __name__=='__main__':
    import sys
    for f in sys.argv[1:]: ekle(f)
