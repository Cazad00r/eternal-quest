import sys; sys.path.insert(0,'/tmp/y'); from bakag import *
d=np.load('/tmp/y/isk.npz'); P,F=d['P'],d['F']; m=lambda c,r:F[(np.abs(P[F].mean(1)-c)<r).all(1)]
yan([ciz(P,F,None,(0,.05,1),760),ciz(P,F,None,(1,.05,.2),760),ciz(P,m([-.62,1.42,0],[.16,.2,.2]),None,(-.3,.6,1),500),ciz(P,m([0,1.7,0],[.3,.16,.4]),None,(.5,.1,1),500)] if 0 else [ciz(P,F,None,(0,.05,1),620),ciz(P,F,None,(1,.05,.2),620),ciz(P,m([0,1.7,0],[.3,.16,.4]),None,(.5,.1,1),620)]).save('b.jpg')
