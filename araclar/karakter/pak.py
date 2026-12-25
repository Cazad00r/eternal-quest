# Seçilmiş hareketleri oyunun okuyacağı tek dosyaya yazar: insan/hareket.k
import numpy as np,json,gzip,sys
sys.path.insert(0,'/home/user/rbx/py'); from ort import *
K=R+'klip/'; ky=lambda a:np.load(K+a+'.npz')
bf=json.load(open('/tmp/w/bf.json')); bf=bf.get('bind',bf); Wf=np.array([bf['Bip01 '+b]['q'] for b in B])
def ayakz(z):
    # sol ayağın kalçaya göre ileri uzanışı: bacak yönelimlerinden
    q=z['q']; g=lambda b,v:qv(qm(q[:,IX[b]],qc(W0[IX[b]])),v)
    d={}
    for y in 'LR': d[y]=(g(y+' Thigh',X0[y+' Calf']-X0[y+' Thigh'])+g(y+' Calf',X0[y+' Foot']-X0[y+' Calf']))[:,2]
    return d['L']-d['R']
def dongu(ad,N=32):
    z=ky(ad); q=z['q'];p=z['p']; n=len(q)-1; f=ayakz(z)[:-1]; F=abs(np.fft.rfft(f-f.mean())); c=int(np.argmax(F[1:12])+1); 
    m=n/c; # sol topuk basışı: farkın tepe noktası
    ph=np.angle(np.sum(f*np.exp(-2j*np.pi*np.arange(n)*c/n))); t0=(-ph/(2*np.pi)*m)%m
    d=(p[-1]-p[0]); L=np.hypot(d[0],d[2])/c; hiz=L/(m/30)
    # birden çok çevrim varsa ilkini al, ek yerini yay
    P0=p-np.linspace(0,1,n+1)[:,None]*d*np.array([1,0,1]); Q=[];Pp=[]
    def al(t):
        t%=n; i=int(t); a=t-i; return slerp(q[i],q[i+1],a),P0[i]*(1-a)+P0[i+1]*a
    for k in range(N):
        a,b=al(t0+k*m/N)
        if c>1: a2,b2=al(t0+k*m/N+m); w=(k/N); 
        else: a2,b2,w=a,b,0
        Q.append(slerp(a2,a,1-w*0) if c<2 else slerp(a,al(t0+k*m/N-m)[0],max(0,(w-.75)*4))); Pp.append(b)
    Pp=np.array(Pp); Pp[:,[0,2]]-=Pp[:,[0,2]].mean(0); 
    return dict(q=np.array(Q),p=Pp,L=L,v=hiz,c=c)
LOCO='stroll:walk_stroll_01 yuru:walk_neutral yuru2:walk_neutral_02 cool:walk_cool_01 cool2:walk_cool_02 hizli:walk_fast_02 kos0:run_slow_01 kos1:run_neutral kos1b:run_neutral_01 kos2:run_fast_01'.split()
D={}
for g_ in 'mf':
    for a in LOCO+(['oz:walk_self-assured'] if g_=='f' else ['hizli1:walk_fast_01']):
        k,s=a.split(':'); x=dongu(f'r_{g_}_{s}'); D[f'{g_}.{k}']=dict(x,tip='d'); print(f'{g_}.{k}',x['c'],'L %.2f v %.2f'%(x['L'],x['v']),'kalca %.3f'%x['p'][:,1].mean())
def parca(k,ad,a=0,b=None,fps=20,son=None):
    z=ky(ad); q=z['q'];p=z['p'].copy(); b=len(q)-1 if b is None else b; m=int(round((b-a)/30*fps))+1; t=np.linspace(a,b,m); i=np.minimum(t.astype(int),len(q)-2); w=(t-i)[:,None]; Q=slerp(q[i],q[i+1],w[...,None]); P=p[i]*(1-w)+p[i+1]*w; P[:,[0,2]]-=P[0,[0,2]]; D[k]=dict(q=Q,p=P,tip='p',fps=fps)
LISTE=json.load(open(R+'py/liste.json'))
for k,v in LISTE.items(): parca(k,*v)
# ---- yazım
H=dict(kemik=B,W=dict(m=W0.round(5).tolist(),f=Wf.round(5).tolist()),bacak=round(float(BACAK),4),kalca=round(float(KALCA),4),klip={}); Z=[];at=0
def dz(a):
    a=a.astype(np.int64); d=np.diff(a,axis=0,prepend=np.zeros_like(a[:1])); d=((d+32768)&65535)-32768; z=((d<<1)^(d>>31))&65535; z=z.T.ravel(); return np.concatenate([(z&255).astype('u1'),(z>>8).astype('u1')]).tobytes()
for k,x in D.items():
    q=x['q'].copy()
    for i in range(1,len(q)): s=np.sign((q[i]*q[i-1]).sum(-1,keepdims=True)); s[s==0]=1; q[i]*=s
    n=len(q); a=np.concatenate([np.round(q.reshape(n,-1)*32000),np.round(x['p']*8000)],1); b=dz(a); h=dict(o=at,n=n)
    if x['tip']=='d': h.update(L=round(float(x['L']),3),v=round(float(x['v']),3))
    else: h['f']=x['fps']
    H['klip'][k]=h; Z.append(b); at+=len(b)
j=json.dumps(H,separators=(',',':')).encode(); out=gzip.compress(len(j).to_bytes(4,"big")+j+b''.join(Z),9); open(sys.argv[1],'wb').write(out); print(len(D),'klip',len(out)//1024,'KB')
