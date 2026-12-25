# Parça yapımı: boru, küre, kristal; kaplamayı temizleme ve büyütme; yüzeyde yer bulma
import sys; sys.path.insert(0,'/tmp/y'); from ortak3 import *
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
bir=lambda a:np.asarray(a,float)/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
def boru(P,r,seg=8,kapak=True,duz=1.,yon=None):
    """P (n,3) eğri boyunca yarıçapı r olan boru; duz: enine basıklık"""
    P=np.asarray(P,float); n=len(P); r=np.broadcast_to(r,(n,)).astype(float); T=np.gradient(P,axis=0); T=bir(T); u=np.asarray(yon if yon is not None else ([0,1,0] if abs(T[0][1])<.9 else [1,0,0]),float); V=[];F=[]
    for i in range(n):
        u=bir(u-T[i]*(u@T[i])); w=np.cross(T[i],u); a=np.arange(seg)*2*np.pi/seg; V.append(P[i]+r[i]*(np.cos(a)[:,None]*u*duz+np.sin(a)[:,None]*w))
    V=np.concatenate(V)
    for i in range(n-1):
        for j in range(seg): a,b=i*seg+j,i*seg+(j+1)%seg; F+=[[a,b,b+seg],[a,b+seg,a+seg]]
    if kapak:
        c=len(V); V=np.r_[V,[P[0],P[-1]+T[-1]*r[-1]*.3]]
        for j in range(seg): F+=[[c,(j+1)%seg,j],[c+1,(n-1)*seg+j,(n-1)*seg+(j+1)%seg]]
    return V,np.array(F)
def egri(a,b,bukum,n=8):
    """a'dan b'ye, ortada bukum kadar kayan eğri"""
    t=np.linspace(0,1,n)[:,None]; a,b,k=map(lambda q:np.asarray(q,float),(a,b,bukum)); return a*(1-t)+b*t+k*4*t*(1-t)
def kure(m,r,sg=12,hl=8):
    r=np.broadcast_to(r,(3,)); V=[];F=[]
    for i in range(hl+1):
        a=np.pi*i/hl
        for j in range(sg): b=2*np.pi*j/sg; V.append([np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)])
    for i in range(hl):
        for j in range(sg): a,b=i*sg+j,i*sg+(j+1)%sg; F+=[[a,b,b+sg],[a,b+sg,a+sg]]
    F=np.array(F); V=np.array(V); F=F[np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1)>1e-9]; return V*r+m,F
def kristal(a,b,r,seg=6,tohum=0):
    g=np.random.default_rng(tohum); a,b=np.asarray(a,float),np.asarray(b,float); d=b-a; P=np.array([a,a+d*.12,a+d*.68,b]); V,F=boru(P,[r*.7,r,r*.78,r*.04],seg,True); V[:seg*3]+=g.normal(size=(seg*3,3))*r*.10; return V,F
def don(V,F): return V[F].reshape(-1,3),np.arange(F.size).reshape(-1,3) # keskin yüzler: köşeler ayrılır
def ekle(ag,V,F,uv,kemik,x=(255,90,0,0),keskin=False,kn=0,uvm=None):
    """ağa parça ekler. uv: tek renk noktası; kemik: sayı ya da (nv,nb) ağırlık; x: gölge, parlaklık, ışıma, madde"""
    V=np.asarray(V,float); nb=ag['w'].shape[1]
    if keskin:
        if not np.isscalar(kemik) and np.ndim(kemik)==2: kemik=np.asarray(kemik)[np.asarray(F).reshape(-1)]
        if np.ndim(x)==2: x=np.asarray(x)[np.asarray(F).reshape(-1)]
        if uvm is not None: uvm=np.asarray(uvm)[np.asarray(F).reshape(-1)]
        V,F=don(V,F)
    N=normal(V,F); W=np.zeros((len(V),nb))
    if np.isscalar(kemik): W[:,kemik]=1
    else: W[:]=kemik
    X=np.broadcast_to(np.asarray(x,float),(len(V),4)); U=np.broadcast_to(np.asarray(uv,float),(len(V),2)) if uvm is None else np.asarray(uvm); n=len(ag['p']); o=dict(ag); o.update(p=np.r_[ag['p'],V],f=np.r_[ag['f'],np.asarray(F)+n],n=np.r_[ag['n'],N],u=np.r_[ag['u'],U],w=np.r_[ag['w'],W],x=np.r_[ag['x'],X],kn=np.r_[ag.get('kn',np.zeros(n)),np.full(len(V),kn)]); return o
def bos(nb): return dict(p=np.zeros((0,3)),f=np.zeros((0,3),int),n=np.zeros((0,3)),u=np.zeros((0,2)),w=np.zeros((0,nb)),x=np.zeros((0,4)),kn=np.zeros(0))
def maske(ag,B):
    m=Image.new('L',(B,B)); d=ImageDraw.Draw(m); U=(ag['u']%1.0000001)*[1,-1]+[0,1]; 
    for t in U[ag['f']]*B: d.polygon([tuple(q) for q in t],255,255)
    return np.array(m)>0
def doku(im,ag,B=1024,kil=.10,palet=(),tohum=2,ton=None,keskin=True):
    """kaplamayı büyütür, ada dışını en yakın renkle doldurur, ince kıl dokusu ekler, boş yere renk noktaları koyar -> (resim, palet uv)"""
    im=im.convert('RGB'); m0=maske(ag,im.size[0]); m0=nd.binary_erosion(m0,iterations=1)|(maske(ag,im.size[0])&(np.array(im).sum(2)>40)); a=np.array(im); i=nd.distance_transform_edt(~m0,return_distances=False,return_indices=True); a=a[i[0],i[1]]; im=Image.fromarray(a)
    if im.size[0]!=B: im=im.resize((B,B),Image.LANCZOS)
    if keskin: im=im.filter(ImageFilter.UnsharpMask(3,60,2))
    a=np.asarray(im,float)/255
    if ton is not None: a=np.clip(ton(a),0,1)
    r=np.random.default_rng(tohum)
    if kil:
        z=r.normal(size=(B,B)); k=nd.gaussian_filter(z,(3.2,.55),mode='wrap')*2.6+nd.gaussian_filter(r.normal(size=(B,B)),(6,1.1),mode='wrap')*3.4; a=np.clip(a*(1+k[...,None]*kil),0,1)
    uv=[]
    if len(palet):
        M=maske(ag,B); d=nd.distance_transform_edt(np.pad(~M,1))[1:-1,1:-1]
        for c in palet:
            y,x=np.unravel_index(d.argmax(),d.shape); q=int(min(12,max(3,d[y,x]*.8))); a[max(0,y-q):y+q+1,max(0,x-q):x+q+1]=np.asarray(c)[:3]; uv.append(((x+.5)/B,1-(y+.5)/B)); Y,X=np.ogrid[:B,:B]; d=np.minimum(d,np.maximum(abs(Y-y),abs(X-x))-q-2.)
    return Image.fromarray((a*255).round().astype('u1')),uv
def uvYer(ag,uv):
    """kaplamadaki noktanın yüzeydeki yerleri [(konum, normal, üçgen)]"""
    U=ag['u'][ag['f']]; a,b,c=U[:,0],U[:,1],U[:,2]; v0=b-a; v1=c-a; v2=np.asarray(uv)-a; d=v0[:,0]*v1[:,1]-v1[:,0]*v0[:,1]; d=np.where(abs(d)<1e-12,1e-12,d); s=(v2[:,0]*v1[:,1]-v1[:,0]*v2[:,1])/d; t=(v0[:,0]*v2[:,1]-v2[:,0]*v0[:,1])/d; i=np.nonzero((s>=0)&(t>=0)&(s+t<=1))[0]; o=[]
    for j in i: k=np.array([1-s[j]-t[j],s[j],t[j]]); f=ag['f'][j]; o.append((k@ag['p'][f],bir(k@ag['n'][f]),j))
    return o
hsv=lambda a:a
def renkle(a,carp=(1,1,1),doy=1.,gam=1.,ekle_=(0,0,0)):
    g=a@np.array([.3,.59,.11]); return (g[...,None]+(a-g[...,None])*doy).clip(0)**gam*np.asarray(carp)+np.asarray(ekle_)
