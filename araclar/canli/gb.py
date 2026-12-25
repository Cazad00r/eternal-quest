import sys; sys.path.insert(0,'/tmp/y'); from bakag import *
r=[]
for a in('dragon-head','horror-monster'):
    P=np.fromfile('ham_%s.P'%a,'<f4').reshape(-1,3); U=np.fromfile('ham_%s.U'%a,'<f4').reshape(-1,2); F=np.fromfile('ham_%s.F'%a,'<u4').reshape(-1,3).astype(int); print(a,P.min(0),P.max(0)); c=np.asarray(Image.open('ham_%s_0.img'%a).convert('RGB').resize((1024,1024)),float)/255; u=np.clip((U*1024).astype(int),0,1023); C=c[u[:,1],u[:,0]]
    F=F[::2] if len(F)>250000 else F
    r+=[ciz(P,F,C,(0,.02,1),500),ciz(P,F,C,(1,.02,0),500)]
yan(r).save('b.jpg')
