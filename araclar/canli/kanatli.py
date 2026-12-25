# Kelebek, arı, yusufçuk: animaJS (MIT, Max Liebscher) biçim ve renkleri; hafif ağ, kaplama ve kanat hareketleri bizim
import sys; k=sys.argv[1]; from yontu import *; from anima import oku
T=dict(kel1=('insects-butterflies','peacock',.27),kel2=('insects-butterflies','brimstone',.24),kel3=('insects-butterflies','common-blue',.20),kel4=('insects-butterflies','old-world-swallowtail',.32),kel5=('insects-butterflies','red-admiral',.26),ari=('insects','bumblebee',.10),yusuf=('insects','dragonfly',.30))[k]
o,_,_=oku(T[0],T[1]); L={}
for a,v in o.items(): p=(np.c_[v['p'],np.ones(len(v['p']))]@v['M'].T)[:,:3]; L[a]=[np.c_[-p[:,2],p[:,1],p[:,0]],v['f'],v['c'],v['M'][:3,3]]
gen=max(np.ptp(np.concatenate([v[0] for v in L.values()])[:,0]),1e-6); s=T[2]/gen; J=['govde','onL','onR','arL','arR']; p0=np.zeros((5,3)); V=[];F=[];W=[];SP=[];SC=[];SB=[];n=0; bc=k.startswith('kel')
print({a:len(v[1]) for a,v in L.items()})
for a,(P,f,c,m) in L.items():
    b=next((i for i,x in((1,'foreL'),(2,'foreR'),(3,'hindL'),(4,'hindR')) if a.endswith(x)),0); P=P*s; 
    if b: p0[b]=np.array([-m[2],m[1],m[0]])*s
    he=620 if not b else (150 if bc else 90); 
    if not b and k!='ari': P=P.copy(); 
    P2,f2=seyrelt(*kapat(P,f),he) if not b else seyrelt(P,f,he); V.append(P2);F.append(f2+n);n+=len(P2);w=np.zeros((len(P2),5));w[:,b]=1;W.append(w);SP.append(P+np.array([0,b*10.,0]));SC.append(c)
    print(a,len(f2),c.min(0).round(2),c.max(0).round(2))
V=np.concatenate(V);F=np.concatenate(F);W=np.concatenate(W); ag=kur(V,F,W,70,14,.1); B=256; bn=ag['w'].argmax(1).astype(float)[:,None]; pP,pN,pE,M=texel(ag,B,bn); t=cKDTree(np.concatenate(SP)); c=np.concatenate(SC); d,i=t.query((pP+np.stack([0*pE[...,0],np.round(pE[...,0])*10,0*pE[...,0]],2)).reshape(-1,3),k=3); w=1/(d+1e-5); C=(c[i]*w[...,None]).sum(1)/w.sum(1,keepdims=True); C=C.reshape(B,B,3); C=np.where(C<=.0031308,C*12.92,1.055*np.maximum(C,0)**(1/2.4)-.055); L_=C.mean(2,keepdims=True); C=np.clip(L_+(C-L_)*1.15,0,1); C=np.where((np.round(pE[...,0])>0)[...,None]&(k in('yusuf','ari')),np.clip(C*.5+renk('9fc6d2')*.62,0,1),C); im=resimYap(C,M)
ag['x'][:,0]=np.maximum(ag['x'][:,0],190); ag['x'][:,1]=40 if bc else 90; ag['x'][:,2]=np.where(bn[:,0]>0,26 if bc else 34,0); d=dict(J=J,par=[-1,0,0,0,0],p0=p0); bz=(np.tile([0,0,0,1.],(5,1)),np.zeros(3)); S=np.sin; H={}
def cirp(sn,or_,g,ge,fps,kf=9,yuk=.0,ac=0.):
    A=[]
    for t in np.linspace(0,1,kf): f=S(2*np.pi*t); h=S(2*np.pi*t-ge); A.append((t,{'onL':(0,ac,or_+g*f),'onR':(0,-ac,-or_-g*f),'arL':(0,-ac*.4,or_*.95+g*.92*h),'arR':(0,ac*.4,-or_*.95-g*.92*h)},(0,-yuk*f,0)))
    return yapay(d,bz,sn,A,fps=fps,dongu=True)
if bc: H['dur']=cirp(.26,22,54,.35,44,9,.010); H['kon']=cirp(3.2,42,38,.1,10); H['sz']=cirp(1.4,12,4,.1,10,9,.002)
else: H['dur']=cirp(.09 if k=='ari' else .11,14,48 if k=='ari' else 26,1.2 if k!='ari' else .2,66,7,.0008); H['kon']=cirp(2.,2,1,.0,6)
yaz(k,ag,J,d['par'],p0,{a:(c_[0],c_[1],c_[2],c_[3]) for a,c_ in H.items()},im,kay=[],bas=0,yuz=[0,0,0],kb=0.,cift=1,lod=(len(ag['f']),int(len(ag['f'])*.5),200),al={})
