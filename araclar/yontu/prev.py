import sys; sys.path.insert(0,'/tmp/hum')
from mh import *
# kişi: hedef ağırlıkları + deri + saç -> önizleme json
def sym(n,v): a,b=n.split('/'); return {f'{a}/l-{b}':v,f'{a}/r-{b}':v}
def person(w,skin,hair,eyes,brow,lash='eyelashes01',headonly=True):
    P=body(w); T1,U=quads(FV,FU)
    if headonly: k=(P[T1][:,:,1].min(1)>5.6)&(abs(P[T1][:,:,0]).max(1)<2.4); T1,U=T1[k],U[k]
    out=[]
    def add(p,t,u,uv,tex,al,bm=1): q,uv2,ix,_=mesh(p,t,u,uv); out.append(dict(p=np.round(q,4).reshape(-1).tolist(),u=np.round(uv2,5).reshape(-1).tolist(),i=ix.reshape(-1).tolist(),t=tex,a=al))
    add(P,T1,U,UV,skin,0)
    q,t,u,uv,m,a=proxy('proxies/eyes_high-poly.pack',P); add(q,t,u,uv,'eyes_'+eyes+'.png',2)
    q,t,u,uv,m,a=proxy('proxies/eyebrows_'+brow+'.pack',P); add(q,t,u,uv,'eyebrows_'+brow+'.png',1)
    q,t,u,uv,m,a=proxy('proxies/eyelashes_'+lash+'.pack',P); add(q,t,u,uv,'eyelashes_'+lash+'.png',1)
    if hair:
        q,t,u,uv,m,a=proxy('proxies/hair_'+hair+'.pack',P); add(q,t,u,uv,m['material']['diffuse'],1)
    return out
