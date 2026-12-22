import sys; sys.path.insert(0,'/tmp/hum')
from mh import *
from PIL import Image,ImageDraw,ImageFilter
from scipy.spatial import cKDTree
import scipy.sparse as sp, scipy.sparse.csgraph as cg
S=0.098; W_=np.load('/tmp/hum/w.npy'); BN=[b['name'] for b in bm['bones']]
T1,UU=quads(FV,FU)
_g=sp.coo_matrix((np.ones(len(UU)*2),(np.r_[UU[:,0],UU[:,1]],np.r_[UU[:,1],UU[:,2]])),(len(UV),len(UV))); _,LAB=cg.connected_components(_g,False); LT=LAB[UU[:,0]]
PIV=np.array([0,7.12,0.12]) # baş ekleminin yeri (dm)
def L(n,v): a,b=n.split('/'); return {f'{a}/l-{b}':v,f'{a}/r-{b}':v}
def mix(*D):
    o={}
    for d in D:
        for k,v in d.items(): o[k]=o.get(k,0)+v
    return o
tex=lambda f:np.asarray(Image.open(A+'textures/'+f).convert('RGBA')).astype(np.float32)/255
def samp(img,uv):
    h,w=img.shape[:2]; x=np.clip(uv[:,0]*w-0.5,0,w-1.001); y=np.clip((1-uv[:,1])*h-0.5,0,h-1.001); i=x.astype(int); j=y.astype(int); f=(x-i)[:,None]; g=(y-j)[:,None]
    i1=np.minimum(i+1,w-1); j1=np.minimum(j+1,h-1)
    return (img[j,i]*(1-f)+img[j,i1]*f)*(1-g)+(img[j1,i]*(1-f)+img[j1,i1]*f)*g
def raster(tri_uv,attrs,w,h):
    # tri_uv: (n,3,2) piksel; attrs: (n,3,k) -> görüntü ve maske
    k=attrs.shape[2]; out=np.zeros((h,w,k),np.float32); m=np.zeros((h,w),bool)
    for t in range(len(tri_uv)):
        a,b,c=tri_uv[t]; x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1; x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+1
        x0=max(x0,0);y0=max(y0,0);x1=min(x1,w-1);y1=min(y1,h-1)
        if x1<x0 or y1<y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+0.5,np.arange(y0,y1+1)+0.5); d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d; v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d; q=(u>-0.02)&(v>-0.02)&(u+v<1.02)
        if not q.any(): # bir pikselden küçük üçgen: ortasındaki boş piksele yaz
            ii,jj=int((a[0]+b[0]+c[0])/3),int((a[1]+b[1]+c[1])/3)
            if 0<=ii<w and 0<=jj<h and not m[jj,ii]: out[jj,ii]=attrs[t].mean(0); m[jj,ii]=True
            continue
        uu,vv=u[q],v[q]; out[Y[q].astype(int),X[q].astype(int)]=attrs[t,0]*(1-uu-vv)[:,None]+attrs[t,1]*uu[:,None]+attrs[t,2]*vv[:,None]; m[Y[q].astype(int),X[q].astype(int)]=True
    return out,m
def dilate(img,m,n=8):
    from scipy.ndimage import distance_transform_edt
    d,i=distance_transform_edt(~m,return_indices=True); o=img[i[0],i[1]]; return o
def nz(shape,s,seed):
    r=np.random.default_rng(seed); from scipy.ndimage import zoom
    g=r.random((int(shape[0]/s)+3,int(shape[1]/s)+3)).astype(np.float32); z=zoom(g,s,order=1)[:shape[0],:shape[1]]; return z*2-1
import numba as nb
@nb.njit(parallel=True,fastmath=True)
def _ao(p,n,a,e1,e2,dirs,maxd):
    o=np.zeros(len(p))
    for i in nb.prange(len(p)):
        hit=0.0; tot=0.0
        for d in range(len(dirs)):
            dx,dy,dz=dirs[d]; c=dx*n[i,0]+dy*n[i,1]+dz*n[i,2]
            if c<0.05: continue
            tot+=c; ox=p[i,0]+n[i,0]*0.004; oy=p[i,1]+n[i,1]*0.004; oz=p[i,2]+n[i,2]*0.004
            for t in range(len(a)):
                px=dy*e2[t,2]-dz*e2[t,1]; py=dz*e2[t,0]-dx*e2[t,2]; pz=dx*e2[t,1]-dy*e2[t,0]
                det=e1[t,0]*px+e1[t,1]*py+e1[t,2]*pz
                if abs(det)<1e-12: continue
                iv=1/det; tx=ox-a[t,0]; ty=oy-a[t,1]; tz=oz-a[t,2]; u=(tx*px+ty*py+tz*pz)*iv
                if u<0 or u>1: continue
                qx=ty*e1[t,2]-tz*e1[t,1]; qy=tz*e1[t,0]-tx*e1[t,2]; qz=tx*e1[t,1]-ty*e1[t,0]; v=(dx*qx+dy*qy+dz*qz)*iv
                if v<0 or u+v>1: continue
                s=(e2[t,0]*qx+e2[t,1]*qy+e2[t,2]*qz)*iv
                if s>1e-4 and s<maxd: hit+=c*(1-s/maxd)**0.7; break
        o[i]=1-hit/max(tot,1e-6)
    return o
def ao(p,n,P,T,maxd=1.2,N=120):
    i=np.arange(N)+0.5; ph=np.arccos(1-2*i/N); th=np.pi*(1+5**0.5)*i; D=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1)
    a=P[T[:,0]]; return _ao(p.astype(np.float64),n.astype(np.float64),a,P[T[:,1]]-a,P[T[:,2]]-a,D,maxd)
hexc=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
