# hareketleri kemik başına (dönüş, yer) dizisine çevirir; bütün parçaları ham dosyaya yazar
import sys; sys.path.insert(0,'/tmp/w/at'); from yur import *; import json
from scipy.spatial.transform import Rotation as R
d=np.load('govde.npz'); K=[str(k) for k in d['KEM']]; BAS=d['BAS']; m=mesh(A+'meshes/skeletal/horse.dae'); c=list(m['C'].values())[0]; I={j:c['I'][i] for i,j in enumerate(c['J'])}; X4=np.eye(4); X4[:3,:3]=TM*S; X4i=np.linalg.inv(X4); B4=c['B']
AD=dict(dur='horse_idle_01',dur2='horse_idle_02',dur3='horse_idle_03',dur4='horse_idle_04',dur5='horse_idle_05',yur='horse_walk',tir='horse_trot',don='horse_pace',dort='horse_gallop',sah='horse_promotion'); out={}; raw=[]
for ad,f in AD.items():
    T,W,_=kare(f); n=len(T); a=np.zeros((n,len(K),7)); 
    for b,k in enumerate(K):
        M=X4@W[k]@I[k]@X4i; q=R.from_matrix(M[:,:3,:3]).as_quat(); 
        for i in range(n):
            if (i and q[i]@q[i-1]<0) or (not i and q[0][3]<0): q[i]=-q[i]
        p=(M[:,:3,:3]@BAS[b])+M[:,:3,3]; a[:,b,:4]=q; a[:,b,4:]=p
    sn=T[-1]-T[0]
    # adım: ayak yerdeyken geriye kayma hızı
    hz=[]
    for h in('Horse_Hoof_R','Horse_Hoof_L','Horse_Hoof_back_L','Horse_Hoof_back_R'):
        p=a[:,K.index(h),4:]; v=-np.diff(p[:,2])/np.diff(T); lo=np.minimum(p[1:,1],p[:-1,1])<p[:,1].min()+.022; hz.append((v[lo].mean().round(2) if lo.any() else 0, lo.mean().round(2)))
    v=np.median([h[0] for h in hz]); out[ad]=dict(sn=float(sn),n=n,v=float(v),at=sum(len(r) for r in raw)); print(ad,round(sn,2),n,hz,'v',v,'adim',round(v*sn,2),'kapanis',np.abs(a[0]-a[-1]).max().round(3)); raw.append(np.round(np.concatenate([a[...,:4]*16000,a[...,4:]*10000],-1)).astype('<i2').ravel())
np.concatenate(raw).tofile('klip.bin')
z=np.load('parca.npz'); H=dict(kemik=K,bas=BAS.round(4).tolist(),klip=out,**json.load(open('olcu.json')),parca={})
def deri(w):
    i=np.argsort(-w,1)[:,:4]; q=np.take_along_axis(w,i,1); q/=q.sum(1,keepdims=True); r=np.round(q*255).astype(int); r[:,0]+=255-r.sum(1); return i.astype('u1'),r.astype('u1')
o=open('ham.bin','wb'); at=0
def yaz(g,ad,a):
    global at; b=a.tobytes(); o.write(b); H['parca'].setdefault(g,{})[ad]=[at,a.size,a.dtype.str,a.shape[1] if a.ndim>1 else 1]; at+=len(b)
for g in 'GSK':
    p=z[g+'_p']; bi,bw=deri(z[g+'_w']); yaz(g,'p',p.astype('<f4')); yaz(g,'n',z[g+'_n'].astype('<f4')); yaz(g,'f',z[g+'_f'].astype('<u4').ravel()); yaz(g,'b',bi); yaz(g,'w',bw)
    if g!='K': yaz(g,'u',z[g+'_u'].astype('<f4')); e=z[g+'_ek'].copy(); e[:,0]=np.clip(e[:,0]*200,0,255); e[:,1]=np.clip(e[:,1]*160,0,255); 
    if g=='S': e[:,2]*=100
    if g!='K': yaz(g,'e',np.c_[e,np.zeros((len(e),4-e.shape[1]))].astype('u1'))
    else: yaz(g,'c',np.clip(z['K_bc'],0,255).astype('u1')); yaz(g,'d',np.clip(z['K_bd'],0,255).astype('u1')); yaz(g,'u',np.clip(np.where(z['K_k']>3.9,32767,z['K_k']*8192),-32000,32767).astype('<f4'))
json.dump(H,open('ham.json','w'))
