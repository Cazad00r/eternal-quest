import sys; sys.path.insert(0,'/home/user/rbx/py')
from fk import *
from scipy.signal import find_peaks
from scipy.ndimage import gaussian_filter1d
for ad in sys.argv[1:]:
    z=np.load(f'/home/user/rbx/klip/{ad}.npz'); Q=z['q'].astype(float); X=fk(Q,z['p'].astype(float)); f=np.median(yuz(Q)); T=uc(Q,X)-X[:,0]; V=np.gradient(gaussian_filter1d(T,1,axis=0),axis=0)*30; s=np.linalg.norm(V,axis=-1); p,_=find_peaks(s,height=6,distance=6)
    print(ad,len(Q),'yüz',round(float(f)),'yüzler',np.round(yuz(Q)[::max(1,len(Q)//10)]).astype(int).tolist())
    a=np.radians(-f); R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
    for i in p: v=R@V[i]; t=R@T[i]; print('  k',i,'hız %.1f'%s[i],'yön',np.round(v/s[i],1).tolist(),'uç',np.round(t,1).tolist())
