# hızlı yazılım çizimi: (P,F,renk) -> resim
import numpy as np
def ciz(P,F,C,yon=90,w=700,h=600,olc=230,mer=(0,.95,.1)):
    a=np.radians(yon); R=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]); Q=(P-np.array(mer))@R.T; X=Q[:,0]*olc+w/2; Y=h/2-Q[:,1]*olc; Z=Q[:,2]
    im=np.zeros((h,w,3))+.55; zb=np.full((h,w),-9.); n=np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]]); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12); L=np.abs(n@np.array([.4,.6,.7]))*.8+.2
    for t in range(len(F)):
        i=F[t]; x=X[i];y=Y[i]; x0,x1=int(max(0,x.min())),int(min(w-1,x.max())+1); y0,y1=int(max(0,y.min())),int(min(h-1,y.max())+1)
        if x1<=x0 or y1<=y0: continue
        gx,gy=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
        if abs(d)<1e-9: continue
        a_=((y[1]-y[2])*(gx-x[2])+(x[2]-x[1])*(gy-y[2]))/d; b=((y[2]-y[0])*(gx-x[2])+(x[0]-x[2])*(gy-y[2]))/d; c=1-a_-b; k=(a_>=0)&(b>=0)&(c>=0); z=a_*Z[i[0]]+b*Z[i[1]]+c*Z[i[2]]; s=zb[y0:y1,x0:x1]; k&=z>s; s[k]=z[k]; im[y0:y1,x0:x1][k]=C[t]*L[t] if C.ndim==2 else C*L[t]
    return (np.clip(im,0,1)*255).astype('u1')
