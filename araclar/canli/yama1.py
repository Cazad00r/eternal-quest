p='/tmp/y/ruh.py'; s=open(p).read()
def d(a,b):
    global s; assert s.count(a)>=1,a; s=s.replace(a,b)
d("yuz=lambda h,P,N,M,s_:g(h)","yuz=lambda h,P,N,M,s_:(lambda m,l:np.clip(kar(g(h),renk('b9dcec')*(.50+2.6*l)[...,None],m),0,1))(ss(h.mean(2),.26,.14)*np.maximum(ss(P[...,2],s_.kafa()[1]+.075,s_.kafa()[1]+.045),ss(P[...,1],s_.kafa()[0]-.075,s_.kafa()[0]-.05)),h.mean(2))")
d("v=v*(1+.22*r.normal(size=(len(v),1))*(v[:,1:2]>-R_*.3))","v=v*(1+.9*(fbm(v/R_*.9+c*50,1.3,2,3)-.5))[:,None]")
d("yy_=y+dl*t**2","yy_=y+.030+.13*(cos(th)*qq0_)+dl*t**2"); d("t=q/.352; dl=","t=q/.352; qq0_=q; dl=")
d("kb=.010","kb=.005"); d("B=1024; ag=kur","B=2048; ag=kur")
open(p,'w').write(s)
