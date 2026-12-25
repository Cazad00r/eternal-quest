# ham ağı hızlı bakış: Blender'sız, basit gölgeli yazılımsal çizim
import numpy as np
from PIL import Image
def ciz(P,F,C=None,yon=(.6,.35,.7),B=420,mer=None,gen=None):
    P=np.asarray(P,float); f=np.array(yon,float); f/=np.linalg.norm(f); r=np.cross([0,1,0],f); r/=np.linalg.norm(r); u=np.cross(f,r); q=P@np.stack([r,u,f],1); lo,hi=q.min(0),q.max(0); m=(lo+hi)/2 if mer is None else np.array(mer)@np.stack([r,u,f],1); g=(max(hi[0]-lo[0],hi[1]-lo[1])*1.06) if gen is None else gen
    X=(q[:,0]-m[0])/g*B+B/2; Y=B/2-(q[:,1]-m[1])/g*B; Z=q[:,2]; n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; L=np.array([.5,.8,.4]);L/=np.linalg.norm(L); s=.25+.75*np.clip(n@L,0,1)
    im=np.full((B,B,3),.55); zb=np.full((B,B),-1e9); C=np.full((len(P),3),.7) if C is None else np.asarray(C)
    for i in np.argsort(Z[F].mean(1)):
        a=F[i]; x,y=X[a],Y[a]; x0,x1=int(max(0,np.floor(x.min()))),int(min(B-1,np.ceil(x.max()))); y0,y1=int(max(0,np.floor(y.min()))),int(min(B-1,np.ceil(y.max())))
        if x1<x0 or y1<y0: continue
        d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
        if d>=0: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); b=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/d; c=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/d; w=(b>=-.02)&(c>=-.02)&(b+c<=1.02); z=Z[a[0]]*(1-b-c)+Z[a[1]]*b+Z[a[2]]*c; w&=z>zb[y0:y1+1,x0:x1+1]
        if w.any(): zb[y0:y1+1,x0:x1+1][w]=z[w]; im[y0:y1+1,x0:x1+1][w]=(C[a[0]]*(1-b-c)[w][:,None]+C[a[1]]*b[w][:,None]+C[a[2]]*c[w][:,None])*s[i]
    return Image.fromarray((im.clip(0,1)**.75*255).astype('u1'))
def yan(L): 
    W=Image.new('RGB',(sum(i.size[0] for i in L),L[0].size[1])); x=0
    for i in L: W.paste(i,(x,0)); x+=i.size[0]
    return W
if __name__=='__main__':
    import sys; from anima import oku
    a=[]
    for q in sys.argv[2:]:
        o,_,_=oku(*q.split(':')); P=[];F=[];C=[];n=0
        for k,v in o.items(): p=(np.c_[v['p'],np.ones(len(v['p']))]@v['M'].T)[:,:3]; P.append(np.c_[-p[:,2],p[:,1],p[:,0]]); F.append(v['f']+n); C.append(v['c']); n+=len(p)
        P,F,C=map(np.concatenate,(P,F,C)); print(q,P.min(0).round(4),P.max(0).round(4)); a+=[ciz(P,F,C),ciz(P,F,C,(1,.05,.05))]
    yan(a).save(sys.argv[1])
