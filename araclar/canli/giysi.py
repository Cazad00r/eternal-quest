# Dönem kıyafeti dikimi: gerçekçi avatarın üstüne etek, önlük, pelerin, kuşak, şapka; dokusu üç boyutlu yerine göre boyanır
from rboku import *; from scipy.spatial import ConvexHull
sin,cos,pi=np.sin,np.cos,np.pi
UYL=[(i,'L ' in b or 'R ' in b) for i,b in enumerate(KB)]; KOL=[i for i,b in enumerate(KB) if any(q in b for q in('UpperArm','Forearm','Hand'))]; BACAK=[i for i,b in enumerate(KB) if any(q in b for q in('Thigh','Calf','Foot','Toe'))]; ELR=[KI['L Hand'],KI['R Hand']]
class Kisi:
    def __init__(s,bas,beden=None,olcek=1.,irilik=None,sac=True,B=2048):
        Y,p0,K=avatar(bas); s.p0=p0; s.K=K; s.B=B; s.bas=[y for y in Y if 'head' in y['ad']][0]; s.sac=[y for y in Y if y['alfa'] and 'glass' not in y['ad']] if sac else []; s.ek_=[y for y in Y if not y['alfa'] and 'head' not in y['ad'] and 'body' not in y['ad']]; s.beden=[y for y in Y if 'body' in y['ad']][0]
        if beden: # başka avatarın bedeni bu iskelete oturur
            Y2,p2,_=avatar(beden); b=[y for y in Y2 if 'body' in y['ad']][0]; b['p']=b['p']+b['w']@(p0-p2); s.beden=b; z_=[y for y in Y2 if 'head' in y['ad']][0]; s.oz=dict(z_,p=z_['p']+z_['w']@(p0-p2))
        if irilik:
            for y in [s.bas,s.beden]+s.sac+s.ek_: y['p']=irilt(y['p'],y['w'],p0,irilik)
        s.G=[]; s.sert=[]; s.V=np.concatenate([s.beden['p'],s.bas['p']]); s.Wt=np.concatenate([s.beden['w'],s.bas['w']]); s.F=np.concatenate([s.beden['f'],s.bas['f']+len(s.beden['p'])]); s.bv=BVHTree.FromPolygons([Vector(v) for v in s.V],[tuple(map(int,f)) for f in s.F]); Pf=s.V[s.F]; al_=np.linalg.norm(np.cross(Pf[:,1]-Pf[:,0],Pf[:,2]-Pf[:,0]),axis=1); g_=np.random.default_rng(1); i_=g_.choice(len(s.F),30000,p=al_/al_.sum()); b_=g_.random((30000,2)); b_=np.where(b_.sum(1,keepdims=True)>1,1-b_,b_); b_=np.c_[1-b_.sum(1),b_]; s.Vs=(Pf[i_]*b_[...,None]).sum(1); s.Ws=(s.Wt[s.F[i_]]*b_[...,None]).sum(1); s.gov=s.Ws[:,KOL].sum(1)<.45; s.t=cKDTree(s.V); s.r=np.random.default_rng(3); s.n=lambda b:s.p0[KI[b]]; s.bel=s.p0[0,1]+.10; s.diz=s.n('L Calf')[1]
        s.sig={}; s.dis=[]
    def disari(s,y,th):
        o=np.zeros(len(th))
        for X in s.dis:
            ys=X[:,:,1].mean(1)
            if not(ys[-1]-.03<=y<=ys[0]+.01): continue
            f=np.interp(-y,-ys,np.arange(len(ys))); a=int(min(f,len(ys)-2)); q=X[a]*(1-f+a)+X[a+1]*(f-a); t=np.arctan2(q[:,0],q[:,2])%(2*pi); r=np.hypot(q[:,0],q[:,2]); i=np.argsort(t); o=np.maximum(o,np.interp(th%(2*pi),np.r_[t[i]-2*pi,t[i],t[i]+2*pi],np.tile(r[i],3)))
        return o
    def gizle(s,y0,y1):
        c=s.beden['p'][s.beden['f']]; y=c[...,1]; b=s.beden['w'][s.beden['f']][:,:,BACAK+[0]].sum(2).min(1)>.6; s.beden['f']=s.beden['f'][~((y.min(1)>y0)&(y.max(1)<y1)&b)]
    # ---- gövde kesiti
    def hal(s,y,kol=False,off=.012,n=48,pay=.035):
        """y yüksekliğindeki dış çevre: açı -> uzaklık (merkez x=0, z=zc)"""
        a=(s.gov|kol)&(np.abs(s.Vs[:,1]-y)<pay); q=s.Vs[a][:,[0,2]]; 
        if len(q)<8: return s.hal(y,kol,off,n,pay*2)
        h=q[ConvexHull(q).vertices]; zc=(h[:,1].max()+h[:,1].min())/2; h=h-[0,zc]; th=np.arange(n)*2*pi/n; d=np.c_[sin(th),cos(th)]; e=np.roll(h,-1,0)-h; r=np.zeros(n)
        for i in range(n): # ışın-kenar kesişimi
            k=d[i]; c=k[0]*e[:,1]-k[1]*e[:,0]; t=(h[:,0]*e[:,1]-h[:,1]*e[:,0])/np.where(np.abs(c)<1e-9,1e-9,c); u=(h[:,0]*k[1]-h[:,1]*k[0])/np.where(np.abs(c)<1e-9,1e-9,c); m=(t>0)&(u>=-1e-6)&(u<=1+1e-6); r[i]=t[m].max() if m.any() else np.abs(h@k).max()
        return th,r+off,zc
    def _izg(s,X,tur,renk_,w=None,kapali=True,ek=None,kal=0,uzun=None):
        """X (nv,nu,3) ızgara -> parça"""
        nv,nu=X.shape[:2]; F=[]; 
        for i in range(nv-1):
            for j in range(nu if kapali else nu-1): a,b=i*nu+j,i*nu+(j+1)%nu; F+=[[a,a+nu,b+nu],[a,b+nu,b]]
        V=X.reshape(-1,3); W=s.agirlik(V) if w is None else w.reshape(-1,22); e=np.zeros((nv,nu)) if ek is None else ek; s.parca(V,np.array(F),W,tur,renk_,e.reshape(-1),np.repeat(np.linspace(0,1,nv),nu)); return X
    def parca(s,V,F,W,tur,renk_,kat=None,boy=None,sert=False):
        if np.isscalar(W): i=W; W=np.zeros((len(V),22)); W[:,i]=1
        s.G.append(dict(p=np.asarray(V,float),f=np.asarray(F),w=W,tur=tur,renk=renk(renk_) if isinstance(renk_,str) else np.asarray(renk_,float),kat=np.zeros(len(V)) if kat is None else kat,boy=np.zeros(len(V)) if boy is None else boy,sert=sert))
    def agirlik(s,V): d,i=s.t.query(V,k=6); w=1/(d+.01)**2; W=(s.Wt[i]*w[...,None]).sum(1); return W/W.sum(1,keepdims=True)
    def etekW(s,V,y0,guc=.8):
        """bel altı: kalça, uyluk ve baldır arasında yumuşak dağılım"""
        W=np.zeros((len(V),22)); y=V[:,1]; t=np.clip((y0-y)/(y0-s.diz),0,1); b=ss(s.diz-y,-.02,.30)*.55; sL=ss(V[:,0],-.11,.11); on_=.72+.28*ss(np.abs(V[:,2]),.0,.10); k=guc*ss(t,.05,1.)*on_; W[:,0]=1-k
        for y_,q in(('L',sL),('R',1-sL)): W[:,KI[y_+' Thigh']]+=k*q*(1-b); W[:,KI[y_+' Calf']]+=k*q*b
        return W
    # ---- parçalar
    def etek(s,y0,y1,renk_,acik=.10,kat=11,gen=.028,off=.014,tur='kumas',nv=14,nu=72,aci=None,tohum=1,dalga=.012,arka=1.,guc=.8,yir=None,ucW=None):
        """belden aşağı kıvrımlı etek/cüppe. aci: (baş, son) derece verilirse yalnız o dilim (0=ön)"""
        r=np.random.default_rng(tohum); th0=np.linspace(0,2*pi,nu,endpoint=False) if aci is None else np.linspace(np.radians(aci[0]),np.radians(aci[1]),nu); ph=np.cumsum(r.uniform(.6,1.4,kat+3)); X=np.zeros((nv,nu,3)); K_=np.zeros((nv,nu)); eski=None; f_=sum(a*sin(m*th0+p) for m,p,a in((kat,r.uniform(0,6),1.),(kat*.62//1,r.uniform(0,6),.55),(kat*1.7//1,r.uniform(0,6),.35)))/1.5
        for i,y in enumerate(np.linspace(y0,y1,nv)):
            t=i/(nv-1); h=s.hal(max(y,.05),off=off,pay=.045); 
            if h: th,q,zc=h; rr=np.interp(th0%(2*pi),np.r_[th,2*pi],np.r_[q,q[0]]); rr=nd.gaussian_filter1d(rr,2.2,mode='wrap' if aci is None else 'nearest')
            if eski is not None: rr=np.maximum(rr,eski[0]); zc=eski[1]*.8+zc*.2
            eski=(rr,zc); R_=rr+acik*t**1.15*(1+(arka-1)*(1-cos(th0))/2)+gen*t**.8*f_; d_=s.disari(y,th0); R_=np.where(d_>0,np.maximum(R_*0+d_+.010+(off-.014),d_*0),R_) if s.dis else R_; zc=0. if s.dis and (d_>0).any() else zc; yy=y+dalga*t*sin(3*th0+ph[0])+(yir*t**2*(np.random.default_rng(tohum+9).random(nu)**1.5) if yir else 0)
            X[i]=np.stack([sin(th0)*R_,np.broadcast_to(yy,nu),cos(th0)*R_+zc],1); K_[i]=f_*t**.6
        if aci is None: s.dis.append(X.copy())
        return s._izg(X,tur,renk_,s.etekW(X.reshape(-1,3),y0,guc),aci is None,K_)
    def govde(s,y0,y1,renk_,off=.012,tur='kumas',aci=None,nv=10,nu=64,kat=5,gen=.004,kol=False,wy=True):
        """gövdeyi saran bölüm (yelek, zırh, önlük üstü)"""
        th0=np.linspace(0,2*pi,nu,endpoint=False) if aci is None else np.linspace(np.radians(aci[0]),np.radians(aci[1]),nu); X=np.zeros((nv,nu,3)); K_=np.zeros((nv,nu))
        for i,y in enumerate(np.linspace(y0,y1,nv)):
            th,q,zc=s.hal(y,kol,off); rr=np.interp(th0%(2*pi),np.r_[th,2*pi],np.r_[q,q[0]]); rr=nd.gaussian_filter1d(rr,1.5,mode='wrap' if aci is None else 'nearest'); f_=sin(kat*th0+i*.9); R_=rr+gen*f_; X[i]=np.stack([sin(th0)*R_,np.full(nu,y),cos(th0)*R_+zc],1); K_[i]=f_*.5
        W=s.agirlik(X.reshape(-1,3)); W[:,KOL]*=.15; W/=W.sum(1,keepdims=True); return s._izg(X,tur,renk_,W,aci is None,K_)
    def yelek(s,y0,renk_,tur='deri',off=.014,yaka=.085,v=0.,yum=14,kol=.42,on=0.,y1=None,kalin=True):
        """bedenin kendi yüzeyinden türeyen yelek ya da göğüslük: kol oyukları ve yakası vardır"""
        c=s.n('Neck'); B_=getattr(s,'oz',s.bas); hf=B_['f']; hf=hf[B_['p'][hf][:,:,1].max(1)<c[1]+.03]; P,F,W=np.r_[s.beden['p'],B_['p']],np.r_[s.beden['f'],hf+len(s.beden['p'])],np.r_[s.beden['w'],B_['w']]
        if hasattr(s,'oz') or (tur in('metal','pas','kara','kor','tas') and not v): V0=s.beden['p']; P,F=kapat(V0,s.beden['f']); W=s.beden['w'][cKDTree(V0).query(P)[1]]
        q,ix,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); F=inv[F]; P=P[ix]; W=W[ix]; m=(P[F][:,:,1].max(1)>y0-.10)&(W[F][:,:,KOL].sum(2).min(1)<.8)&(W[F][:,:,[KI['L Calf'],KI['R Calf']]].sum(2).max(1)<.1); F=F[m]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
        for _ in range(2 if len(F)<2600 else 1):
            E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,i=np.unique(E,axis=0,return_inverse=True); i=i.reshape(-1)+len(P); n=len(F); a,b,d=i[:n],i[n:2*n],i[2*n:]; P=np.r_[P,(P[u[:,0]]+P[u[:,1]])/2]; W=np.r_[W,(W[u[:,0]]+W[u[:,1]])/2]; F=np.concatenate([np.c_[F[:,0],a,d],np.c_[a,F[:,1],b],np.c_[d,b,F[:,2]],np.c_[a,b,d]])
        from scipy.sparse import coo_matrix
        i=np.r_[F[:,0],F[:,1],F[:,2]]; j=np.r_[F[:,1],F[:,2],F[:,0]]; A=((coo_matrix((np.ones(len(i)*2),(np.r_[i,j],np.r_[j,i])),shape=(len(P),len(P)))>0)*1.).tocsr(); g=np.maximum(np.asarray(A.sum(1)),1); P0=P.copy()
        for _ in range(yum): P=.4*P+.6*(A@P)/g
        N=normal(P,F); dis_=((P0-P)*N).sum(1); P=P+N*(off+np.clip(dis_,0,.02))[:,None]; 
        for _ in range(3): P=.6*P+.4*(A@P)/g
        r_=np.hypot(P[:,0],(P[:,2]-c[2])*1.1); al=W[:,KOL].sum(1); f=np.minimum.reduce([(P[:,1]-y0)/.03,(kol-al)*6,(np.hypot(r_,np.maximum(0,c[1]-.02-P[:,1])*1.)-yaka)/.03 if True else 9,((y1 or 9)-P[:,1])/.03])
        if v: f=np.minimum(f,np.where(P[:,2]>c[2],(np.abs(P[:,0])-np.clip((P[:,1]-(c[1]-v))*.42,0,1))/.03,9))
        if on: f=np.minimum(f,np.where(P[:,2]>c[2],(np.abs(P[:,0])-on)/.03,9))
        fF=f[F]; tam=F[(fF>0).all(1)]; yar=F[((fF>0).any(1))&~((fF>0).all(1))]; ek={}; Pn=[];Wn=[];YF=[]
        def kes_(a,b):
            t=(min(a,b),max(a,b))
            if t not in ek: k=f[t[0]]/(f[t[0]]-f[t[1]]); ek[t]=len(P)+len(Pn); Pn.append(P[t[0]]*(1-k)+P[t[1]]*k); Wn.append(W[t[0]]*(1-k)+W[t[1]]*k)
            return ek[t]
        for tr in yar:
            q=[]
            for i_ in range(3):
                a,b=tr[i_],tr[(i_+1)%3]
                if f[a]>0: q.append(a)
                if (f[a]>0)!=(f[b]>0): q.append(kes_(a,b))
            YF+=[[q[0],q[i_],q[i_+1]] for i_ in range(1,len(q)-1)]
        P=np.r_[P,np.array(Pn)]; W=np.r_[W,np.array(Wn)]; f=np.r_[f,np.zeros(len(Pn))]; F=np.r_[tam,np.array(YF,int)]; k_=np.unique(F); mp=np.full(len(P),-1); mp[k_]=np.arange(len(k_)); P,W,F,f=P[k_],W[k_],mp[F],f[k_]; W=W.copy(); s.parca(P,F,W,tur,renk_,np.where(f<.35,-.8,.1),None); 
        if tur in('metal','pas','kara','kor','tas') and not v: # zırhın altında kalan gövde yüzeyi atılır
            bP,bF,bW=s.beden['p'],s.beden['f'],s.beden['w']; g_=(bP[:,1]>y0+.05)&(bW[:,KOL].sum(1)<.22)&(np.hypot(np.hypot(bP[:,0],(bP[:,2]-c[2])*1.1),np.maximum(0,c[1]-.02-bP[:,1]))>yaka+.035); s.beden['f']=bF[~g_[bF].all(1)]
        s.V=np.r_[s.V,P]; s.Wt=np.r_[s.Wt,W]; s.F=np.r_[s.F,F+len(s.V)-len(P)]; s.bv=BVHTree.FromPolygons([Vector(v_) for v_ in s.V],[tuple(map(int,f_)) for f_ in s.F]); return P
    def ayak(s,renk_,tur='deri',off=.012,yum=16):
        """çıplak ayağa çizme ya da demir ayakkabı"""
        P,F,W=s.beden['p'],s.beden['f'],s.beden['w']; q,ix,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True); F=inv.reshape(-1)[F]; P=P[ix]; W=W[ix]; ay=W[:,[KI[a+b] for a in('L ','R ') for b in('Foot','Toe0')]].sum(1); m=(ay[F].max(1)>.35); s.beden['f']=s.beden['f'][~(ay[F].min(1)>.55)]; F=F[m]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]; k_=np.unique(F); mp=np.zeros(len(P),int); mp[k_]=np.arange(len(k_)); P,W,F=P[k_],W[k_],mp[F]
        from scipy.sparse import coo_matrix
        i=np.r_[F[:,0],F[:,1],F[:,2]]; j=np.r_[F[:,1],F[:,2],F[:,0]]; A=((coo_matrix((np.ones(len(i)*2),(np.r_[i,j],np.r_[j,i])),shape=(len(P),len(P)))>0)*1.).tocsr(); g=np.maximum(np.asarray(A.sum(1)),1); P0=P.copy(); ust=P[:,1]>np.percentile(P[:,1],88)
        for _ in range(yum): Pn=.4*P+.6*(A@P)/g; Pn[ust]=P[ust]; P=Pn
        N=normal(P,F); P=P+N*(off+np.clip(((P0-P)*N).sum(1),0,.02))[:,None]; P[:,1]=np.maximum(P[:,1],P0[:,1].min()-.004); s.parca(P,F,W,tur,renk_)
    def kusak(s,y,en,renk_,off=.020,kal=.008,tur='deri',toka=None,egim=0.):
        th,q,zc=s.hal(y,off=off); nu=len(th); X=np.zeros((5,nu,3))
        for i,(dy,dr) in enumerate(((-.5,0),(-.42,kal),(0,kal*1.15),(.42,kal),(.5,0))): X[i]=np.stack([sin(th)*(q+dr),y+dy*en+egim*sin(th),cos(th)*(q+dr)+zc],1)
        W=np.zeros((5*nu,22)); W[:,0]=.6; W[:,1]=.4; s._izg(X[::-1],tur,renk_,W)
        if toka: z=q[0]+zc+kal; [s.kati(*boru(np.array([[a*en*.62,y+b*en*.62,z],[c*en*.62,y+e*en*.62,z]]),en*.10,6),0,'metal',toka) for a,b,c,e in((-1,-1,1,-1),(1,-1,1,1),(1,1,-1,1),(-1,1,-1,-1))]; s.kati(*boru(np.array([[0,y,z],[en*.7,y,z+.004]]),en*.08,6),0,'metal',toka)
        return X
    def kati(s,V,F,kemik,tur,renk_,sert=False): s.parca(V,F,kemik,tur,renk_,sert=sert)
    def omuz(s,R0,R1,renk_,tur='kumas',off=.016,nv=9,nu=56,dus=.9,uc=0.,gen=.006,kat=9,one=1.):
        """boyundan omuzlara yayılan pelerinlik; aşağı ışın atılarak bedene oturur"""
        c=s.n('Neck'); X=np.zeros((nv,nu,3)); K_=np.zeros((nv,nu))
        for j in range(nu):
            a=2*pi*j/nu; d=np.array([sin(a)*1.,0,cos(a)*(.62 if cos(a)<0 else .60*one)]); y=c[1]+.03; f_=sin(kat*a+.7)
            for i in range(nv):
                t=i/(nv-1); q=c+d*(R0+(R1-R0)*t)+[0,.0,.0]; h=s.bv.ray_cast(Vector((q[0],c[1]+.07,q[2])),Vector((0,-1,0)),.6); yy=h[0][1]+off if h[0] is not None else -9
                if i==0: y=max(yy,c[1]+.0) if yy>-5 else c[1]
                else: y=max(yy,y-dus*(R1-R0)/(nv-1)*np.linalg.norm(d)*(1+t)-uc*t*max(0,-cos(a)))
                X[i,j]=[q[0],y,q[2]]; X[i,j]+=d*gen*f_*t; K_[i,j]=f_*t*.7
        X[1:]=nd.gaussian_filter(X[1:],(0,1.2,0),mode='wrap'); return s._izg(X,tur,renk_,None,True,K_)
    def pelerin(s,renk_,y1=.35,gen=1.25,acik=.13,kat=7,tur='kumas',ust=None,nu=30,nv=18,tohum=2):
        """omuzlardan arkaya inen pelerin"""
        r=np.random.default_rng(tohum); c=s.n('Neck'); y0=ust or c[1]-.03; X=np.zeros((nv,nu,3)); K_=np.zeros((nv,nu)); th=np.linspace(pi-gen,pi+gen,nu); f_=sin(kat*th*1.6+r.uniform(0,6))+.5*sin(kat*2.7*th+1); eski=None
        for i,y in enumerate(np.linspace(y0,y1,nv)):
            t=i/(nv-1); h=s.hal(max(y,.1),y>s.n('L UpperArm')[1]-.12,.022); tt,q,zc=h; rr=np.interp(th%(2*pi),np.r_[tt,2*pi],np.r_[q,q[0]]); rr=nd.gaussian_filter1d(rr,1.5,mode='nearest'); 
            if i==0: rr=np.minimum(rr,.16)
            if eski is not None: rr=np.maximum(rr,eski)
            eski=rr*.985; d_=s.disari(y,th); R_=np.maximum(rr+acik*t+.022*t**.7*f_,d_+.012+.012*(f_+1)); X[i]=np.stack([sin(th)*R_,np.full(nu,y)+.01*t*f_,cos(th)*R_+zc],1); K_[i]=f_*t**.5
        V=X.reshape(-1,3); W=s.agirlik(V); W[:,KOL]*=.05; W/=W.sum(1,keepdims=True); m=ss(s.bel+.12-V[:,1],0,.25); W=W*(1-m[:,None])+s.etekW(V,s.bel,.45)*m[:,None]; return s._izg(X,tur,renk_,W,False,K_)
    def tup(s,b,c,t0,t1,off,renk_,tur='deri',nv=6,nu=20,kemik=None,uc=None,gen=0,w=None):
        """uzvu saran kılıf: b kemiğinden c'ye, t0-t1 arası. off sayı ya da (nv,) profil"""
        a,e=s.n(b),s.n(c); d=e-a; L=np.linalg.norm(d); d/=L; u=bir(np.cross(d,[0,0,1])); v=np.cross(d,u); sec=(s.Ws[:,KI[b]]+s.Ws[:,KI[c]]>.35); q=s.Vs[sec]-a; tq=q@d/L; X=np.zeros((nv,nu,3)); off=np.interp(np.linspace(0,1,nv),np.linspace(0,1,len(off)),off) if np.ndim(off) else np.full(nv,off); th=np.arange(nu)*2*pi/nu
        for i,t in enumerate(np.linspace(t0,t1,nv)):
            m=np.abs(tq-t)<.06; p2=np.c_[q[m]@u,q[m]@v]; mm=(p2.max(0)+p2.min(0))/2; k=np.c_[cos(th),sin(th)]; rr=np.array([(( p2-mm)@x).max() for x in k]); rr=np.minimum(rr,np.median(rr)*1.35); P2=mm+k*(rr+off[i]+gen*sin(5*th+i))[:,None]; X[i]=a+d*t*L+P2[:,:1]*u+P2[:,1:]*v
        return s._izg(X[::-1] if False else X,tur,renk_,None if kemik is None else np.eye(22)[np.full(nv*nu,KI[kemik])],True)
    def bileklik(s,renk_,t0=.35,t1=.92,off=(.012,.010,.012),tur='deri',yan='LR',**k): [s.tup(y+' Forearm',y+' Hand',t0,t1,list(off),renk_,tur,**k) for y in yan]
    def konc(s,renk_,t0=.25,off=(.022,.014,.010,.014),tur='deri',kivrik=None): 
        for y in 'LR':
            s.tup(y+' Calf',y+' Foot',t0,.86,list(off),renk_,tur,nv=8)
            if kivrik: s.tup(y+' Calf',y+' Foot',t0-.02,t0+.14,[.024,.032,.026],kivrik,tur,nv=5)
    # ---- baş
    def kafa(s): V=s.bas['p'][s.bas['w'][:,KI['Head']]>.6]; ust=V[:,1].max(); hz=V[V[:,1]>ust-.12]; return ust,(hz[:,2].max()+hz[:,2].min())/2,(hz[:,0].max()-hz[:,0].min())/2,(hz[:,2].max()-hz[:,2].min())/2
    def sapka(s,prof,renk_,tur='kumas',dy=0.,egim=(0,0),nu=40,kat=0,gen=0,oz=0.,ust=False):
        """prof: [(yarıçap katı, tepeden y)], iç yarıçapa göre lathe. egim: (öne, yana) derece"""
        u,zc,rx,rz=s.kafa(); th=np.arange(nu)*2*pi/nu; 
        q_=np.array(prof,float); t_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q_*[.1,1],axis=0),axis=1))]; T_=np.sort(np.r_[t_,(t_[1:]+t_[:-1])/2]); prof=np.c_[PchipInterpolator(t_,q_[:,0])(T_),PchipInterpolator(t_,q_[:,1])(T_)]; X=np.zeros((len(prof),nu,3)); K_=np.zeros((len(prof),nu))
        for i,(k,y) in enumerate(prof): f_=sin(kat*th) if kat else 0*th; X[i]=np.stack([sin(th)*(rx+.012)*k*(1+gen*f_),np.full(nu,y),cos(th)*(rz+.012)*k*(1+gen*f_)],1); K_[i]=f_
        M=R.from_euler('XZ',egim,degrees=True); X=M.apply(X.reshape(-1,3)).reshape(X.shape)+[0,u+dy,zc+oz]; return s._izg(X,tur,renk_,np.eye(22)[np.full(X.shape[0]*nu,KI['Head'])],True,K_)
    def baslik(s,renk_,ac=52,off=.020,alt=.10,tur='kumas',arka=.05,nv=16,nu=36):
        """başa geçirilmiş kukuleta: yüz açık, yanlardan omza iner"""
        u,zc,rx,rz=s.kafa(); c=np.array([0,u-.115,zc]); nu=42; X=np.zeros((nv,nu,3)); K_=np.zeros((nv,nu)); om=s.n('Neck')[1]-.045; ne=9; th=np.r_[np.full(ne,-pi/2),np.linspace(-pi/2,pi/2,nu-2*ne),np.full(ne,pi/2)]; in_=np.r_[np.linspace(1,0,ne+1)[:-1],np.zeros(nu-2*ne),np.linspace(0,1,ne+1)[1:]]
        for i in range(nv): # önden arkaya kemerler; yanlar omza kadar iner
            t=i/(nv-1); a=np.radians(ac)+(pi*.985-np.radians(ac))*t; R1=max(sin(a),.05); Z=cos(a)*(rz+off)*1.08-arka*t**2*(1-.5*in_); L=c[1]-om
            x=sin(th)*(rx+off)*1.07*np.where(in_>0,np.maximum(R1,.42)*(1-in_)+in_*np.maximum(R1,.5)*(1.0+.42*in_),R1); y=cos(th)*(.125+off)*R1*(1+.10*t)-in_*L; Z=Z*(1-in_*.22)+in_*(-.012+.02*(t<.3)); fl=.010*sin(np.arange(nu)*1.3+t*5)*(in_>0)
            X[i]=np.stack([c[0]+x+fl*.5,c[1]+y,c[2]+Z+fl],1); K_[i]=.6*sin(np.arange(nu)*1.1)*t
        s._izg(X,tur,renk_,None,False,K_); return X
    def boyunluk(s,renk_,r=.030,tur='kumas',n=2,R0=.085,yuk=.0,arka=.0,tohum=1):
        """boyna dolanmış atkı ya da indirilmiş kukuleta"""
        c=s.n('Neck')+[0,.015+yuk,.012]; g=np.random.default_rng(tohum)
        for k in range(n): th=np.linspace(0,2*pi,30); rr=R0+.010*k+.008*sin(3*th+g.uniform(0,6)); V,F=boru(np.stack([sin(th)*rr*1.05,.018*k+.014*sin(2*th+g.uniform(0,6))-arka*.25*(1-cos(th))/2,cos(th)*rr-arka*(1-cos(th))/2],1)+c,r*(1+.25*sin(7*th)+.8*(arka>0)*(1-cos(th))/2),9,False); s.parca(V,F,s.agirlik(V),tur,renk_,np.tile(sin(np.arange(9)*2.),30),None)
    def kayis(s,renk_,yan=1,en=.030,off=.022,tur='deri',a=(.17,1.0),n=40):
        """çapraz kayış: omuzdan karşı kalçaya"""
        om=s.n('L UpperArm' if yan>0 else 'R UpperArm'); P=[]
        for t in np.linspace(0,2*pi,n): q=np.array([sin(t),cos(t)]); y=(om[1]+.02+s.bel)/2+(om[1]+.02-s.bel)/2*sin(t)*yan*1.; h=s.hal(np.clip(y,s.bel-.02,om[1]-.02),off=off); r=np.interp(t%(2*pi),np.r_[h[0],2*pi],np.r_[h[1],h[1][0]]); x=q[0]*r; P.append([np.clip(x,-.5,.5)*(1 if y<om[1]-.06 else .72),y,q[1]*r*(1 if y<om[1]-.06 else .8)+h[2]])
        P=nd.gaussian_filter1d(np.array(P),1.2,axis=0,mode='wrap'); T=bir(np.gradient(P,axis=0)); N_=bir(P-[0,1,0]*P-[0,0,.0]); N_=bir(np.stack([P[:,0],0*P[:,1],P[:,2]],1)); Bn=np.cross(T,N_); X=np.stack([P-Bn*en/2-N_*.004,P-Bn*en/2+N_*.004,P+Bn*en/2+N_*.004,P+Bn*en/2-N_*.004]); W=s.agirlik(X.reshape(-1,3)); W[:,KOL]*=.1; W/=W.sum(1,keepdims=True); return s._izg(X,tur,renk_,W,False)
    def kese(s,aci,y,b,renk_,tur='deri'): h=s.hal(y,off=.030); a=np.radians(aci); r=np.interp(a%(2*pi),np.r_[h[0],2*pi],np.r_[h[1],h[1][0]]); c=np.array([sin(a)*r,y-b*.7,cos(a)*r+h[2]]); V,F=kure(c,(b*.62,b*.78,b*.62),14,10); s.parca(V,F,s.etekW(V,s.bel,.35),tur,renk_,.6*sin(V[:,0]*160)); V,F=boru([c+[0,b*.55,0],c+[0,b*.9,0]],[b*.22,b*.34],10); s.parca(V,F,s.etekW(V,s.bel,.35),tur,np.asarray(renk(renk_))*.75)
    def elde(s,V,F,tur,renk_,y='R',sert=False,bas=.085,egim=0.): s.parca(takili(V,s.p0,1.,y,bas,egim),F,KI[y+' Hand'],tur,renk_,sert=sert)
    # ---- boya
    def bitir(s,k,boya,sac_renk=None,goz=None,dosya_lod=(12000,3600,1300),ten=None,yasli=0.,yuz=None,sacsil=False,kb=.004,ek_renk=None,son=None,**h):
        """atlas: baş sol üst, beden sağ üst, giysi sağ alt, saç sol alt. boya(pP,pN,L,W,ten) -> beden rengi"""
        B=s.B; Y=B//2; A_=np.zeros((B,B,3)); ALN={'bas':(0,0,Y),'beden':(Y,0,Y),'giysi':(Y,Y,Y),'sac':(0,Y,Y//2),'alfa':(Y//2,Y,Y//2),'ek':(0,Y+Y//2,Y//2)}; uvA=lambda u,ad:np.c_[(ALN[ad][0]+u[:,0]*ALN[ad][2])/B,1-(ALN[ad][1]+(1-u[:,1])*ALN[ad][2])/B]
        koy=lambda ad,im:A_.__setitem__((slice(ALN[ad][1],ALN[ad][1]+ALN[ad][2]),slice(ALN[ad][0],ALN[ad][0]+ALN[ad][2])),im); oku_=lambda im,n:np.asarray(im.convert('RGB').resize((n,n),Image.LANCZOS),float)/255
        L_=[]; 
        def ag_(y,ad,glos): p=y['p'];f=y['f']; n=normal(p,f,np.unique(np.round(p,5),axis=0,return_inverse=True)[1].reshape(-1)); L_.append(dict(p=p,f=f,n=n,u=uvA(y['u'],ad),w=y['w'],x=np.c_[np.full(len(p),255.),glos if np.ndim(glos) else np.full(len(p),float(glos)),np.zeros(len(p)),np.zeros(len(p))],kn=np.zeros(len(p))))
        # baş
        hb=oku_(s.bas['im'],Y); a0=dict(p=s.bas['p'],f=s.bas['f'],n=normal(s.bas['p'],s.bas['f']),u=s.bas['u']); pP,pN,_,M=texel(a0,Y); tn=np.median(hb[int(Y*.45):int(Y*.55),int(Y*.45):int(Y*.55)].reshape(-1,3),0); s.ten=tn
        if yuz: hb=yuz(hb,pP,pN,M,s)
        koy('bas',hb); ag_(s.bas,'bas',88)
        # beden
        bb=oku_(s.beden['im'],Y); a1=dict(p=s.beden['p'],f=s.beden['f'],n=normal(s.beden['p'],s.beden['f']),u=s.beden['u']); pP,pN,pE,M=texel(a1,Y,s.beden['w']); lum=bb.mean(2); hu=bb[...,0]-bb[...,2]; tnL=tn.mean(); ce=bb/(lum[...,None]+.02)-tn/(tnL+.02); tnm=(np.abs(ce).sum(2)<.34)&(lum>.25*tnL); C,gl=boya(pP,pN,lum,pE,tnm,bb); koy('beden',doldur(np.clip(C,0,1),M)); vb=np.clip((s.beden['u']*[Y,-Y]+[0,Y]).astype(int),0,Y-1); ag_(s.beden,'beden',gl[vb[:,1],vb[:,0]])
        for y in s.ek_: im=oku_(y['im'],Y//2); koy('ek',ek_renk(im) if ek_renk else im); ag_(y,'ek',50)
        for y in s.sac: 
            i=y['im'].convert('RGBA').resize((Y//2,Y//2),Image.LANCZOS); q=np.asarray(i,float)/255; al_=q[...,3]; l_=q[...,:3].mean(2); c=doldur(q[...,:3],(al_>.3)&(l_>.5*np.median(l_[al_>.9]))); koy('sac',np.clip(sac_renk(c) if sac_renk else c,0,1)); koy('alfa',np.repeat(al_[...,None],3,2)); ag_(y,'sac',70); L_[-1]['x'][:,3]=150; L_[-1]['n']=(lambda d:d/np.linalg.norm(d,axis=1,keepdims=True))(L_[-1]['p']-(s.n('Head')+[0,.05,.02])+[0,.02,0])
        # giysi
        if s.G:
            P=np.concatenate([g['p'] for g in s.G]); W=np.concatenate([g['w'] for g in s.G]); at=np.cumsum([0]+[len(g['p']) for g in s.G]); F=np.concatenate([g['f']+a for g,a in zip(s.G,at)]); E=np.concatenate([np.c_[np.full(len(g['p']),i),g['kat'],g['boy']] for i,g in enumerate(s.G)]); T_,u=ac_uv(P,F,70,.006); ag=ayir(P,T_,u,W); ag['n']=normal(ag['p'],ag['f'],ag['k']); E=E[ag['k']]; g1,gn,gE,M=texel(ag,Y,E); no=np.round(gE[...,0]).astype(int); C=np.zeros((Y,Y,3)); n1,n2,n3=fbm(g1,6,4,tohum=2),fbm(g1,24,3,5),gur(g1,240,3); GL=np.zeros(len(ag['p'])); ME=np.zeros(len(ag['p'])); iv=np.round(E[:,0]).astype(int); yy,xx=np.mgrid[:Y,:Y]
            for i,g in enumerate(s.G):
                m=no==i; v=iv==i; t=g['tur']; c=np.broadcast_to(g['renk'],(Y,Y,3))
                if t in('kumas','yun','keten'): d=(yy%4<2)^(xx%4<2); c=c*(.80+.30*n1+.16*(n2-.5))[...,None]*(1+.16*np.clip(gE[...,1],-1,1))[...,None]*(1+(.02 if t!='yun' else .03)*(d*2.-1)+(.16 if t!='yun' else .34)*(n3-.5))[...,None]; ce_=np.minimum(gE[...,2],1-gE[...,2]); c=c*(1-.30*(ce_<.025)*(gE[...,2]>.5))[...,None]; GL[v]=22
                elif t=='deri': c=c*(.72+.42*n1+.35*(n2-.5))[...,None]*(1+.10*np.clip(gE[...,1],-1,1))[...,None]; c=kar(c,np.minimum(c*1.7,1),.55*ss(n2,.62,.78)); GL[v]=95
                elif t=='metal': c=c*(.82+.36*n2)[...,None]; c=kar(c,renk('3a2a1c')*.8,.45*ss(n1,.55,.72)); GL[v]=150; ME[v]=62
                elif t=='ahsap': q=fbm(g1*[1,.12,1],60,3,9); c=c*(.62+.75*q)[...,None]; GL[v]=60
                elif t=='isik': GL[v]=235; ME[v]=-1
                elif t=='et': q_=fbm(g1,60,3,3); c=c*(.72+.35*n1+.35*q_)[...,None]; c=kar(c,c*.45,.5*ss(n2,.58,.75)); GL[v]=78
                elif t=='boynuz': q_=.5+.5*sin(gE[...,2]*70+6*n2); c=c*(.55+.35*q_+.3*n2)[...,None]; GL[v]=95
                elif t=='pas': c=c*(.75+.45*n2)[...,None]; c=kar(c,renk('6b3a1c')*(.6+.8*n3)[...,None],.85*ss(n1*.6+n2*.4,.42,.60)); GL[v]=95; ME[v]=38
                elif t=='kara': c=c*(.75+.4*n2)[...,None]; c=kar(c,renk('0c0b0c'),.35*ss(n1,.5,.7)); GL[v]=125; ME[v]=48
                elif t=='kor': q_=fbm(g1,8,4,31); m_=ss(np.abs(q_-.5),.020,.0)*ss(fbm(g1,4,2,12),.36,.50); c=c*(.62+.5*n2+.2*n3)[...,None]; c=kar(c,c*.4,.5*ss(np.abs(q_-.5),.05,.0)); c=kar(c,renk('ff7416'),m_); GL[v]=120; ME[v]=36
                elif t=='tas': c=c*(.70+.34*n1+.22*n2)[...,None]; c=kar(c,renk('4d5a5c'),.75*ss(np.abs(fbm(g1,13,3,8)-.5),.018,.0)); GL[v]=40
                elif t=='kurk': c=c*(.6+.8*fbm(g1*[1,.4,1],90,2,4))[...,None]; GL[v]=20; ME[v]=230
                else: c=c*(.8+.4*n2)[...,None]; GL[v]=70
                C[m]=c[m]
            koy('giysi',doldur(np.clip(C,0,1),M)); X_=np.c_[np.full(len(GL),255.),GL,np.where(ME==-1,130,0),np.where(ME>0,ME,0)]; L_.append(dict(p=ag['p'],f=ag['f'],n=ag['n'],u=uvA(ag['u'],'giysi'),w=ag['w'],x=X_,kn=np.zeros(len(GL))))
        o={q:np.concatenate([l[q] for l in L_]) for q in('p','n','u','w','x','kn')}; at=np.cumsum([0]+[len(l['p']) for l in L_]); o['f']=np.concatenate([l['f']+a for l,a in zip(L_,at)]); sk=o['x'][:,3]==150; ka=~sk[o['f']].any(1); ao=golge(o['p'],o['f'][ka],o['n'],22,.35); o['x'][:,0]=np.where(sk,235,255*np.clip(ao*1.08,0,1))
        im=Image.fromarray((A_.clip(0,1)*255).round().astype('u1')); s.atlas=im; ag=o; ag['ao']=ao; ag['bol']=np.concatenate([np.full(len(l['p']),i) for i,l in enumerate(L_)])
        if son: ag,im=son(ag,im,s)
        ag.pop('bol',None); bitir(k,ag,s.p0.copy(),im,kb=kb,cift=1,lod=dosya_lod,sac=[ (ALN['alfa'][0]-ALN['sac'][0])/B,0] if s.sac else None,yere=False,**h)
def bol_(L,ref): return np.clip(L/ref,0,2.2)
# ---------- Yüz temizliği (baş kaplaması 1024 ölçüsünde çizilen sınırlar) ----------
def cokgen(Y,*L,yum=4):
    """verilen çokgenlerin içi 1, kenarı yumuşak"""
    from PIL import ImageDraw, ImageFilter
    m=Image.new('L',(Y,Y)); d=ImageDraw.Draw(m)
    for q in L: d.polygon([(x*Y/1024,y*Y/1024) for x,y in q],fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(yum*Y/1024)),float)/255
def bulan(a,r):
    """üç kez kutu ortalaması (geniş, yumuşak bulanıklık)"""
    r=max(1,int(round(r))); a=np.asarray(a,float)
    for _ in range(3):
        for e in (0,1):
            q=np.cumsum(np.concatenate([np.zeros_like(a.take([0],e)),np.repeat(a.take([0],e),r,e),a,np.repeat(a.take([-1],e),r,e)],e),e); n=a.shape[e]; a=(q.take(range(2*r+1,2*r+1+n),e)-q.take(range(n),e))/(2*r+1)
    return a
def lekesiz(h,alan,haric,hedef=(.72,.52,.41),koyu=.17,r=9,guc=.92):
    """tendeki is ve kir lekelerini siler: geniş renk farkı düzelir, gözenek ve kırışık kalır. Kaş, göz, dudak ve sakala dokunmaz"""
    Y=len(h); l=h.mean(2); m=cokgen(Y,*alan)*(1-cokgen(Y,*haric)); w=m*ss(l,koyu,koyu+.07); k=r*Y/1024
    g=bulan(h*w[...,None],k)/(bulan(w,k)[...,None]+1e-3); t=np.array(hedef); genel=bulan(h*w[...,None],k*7)/(bulan(w,k*7)[...,None]+1e-3); t=t*(.8+.2*(genel.mean(2)/t.mean())[...,None])
    return h*(1-(w*guc)[...,None])+np.clip(h*np.clip(t/(g+.02),.75,2.1),0,1)*(w*guc)[...,None]
DEMIRCI=dict(alan=[[(340,285),(372,235),(430,205),(512,178),(580,198),(640,225),(682,280),(690,320),(668,352),(640,372),(600,392),(560,382),(512,372),(470,378),(436,398),(405,378),(360,345),(338,318)]],haric=[[(385,262),(395,246),(440,240),(492,250),(490,268),(440,264),(398,276)],[(532,262),(540,242),(585,240),(620,262),(618,276),(575,264),(540,270)],[(402,300),(425,276),(462,272),(486,288),(478,304),(440,314)],[(540,290),(570,272),(600,276),(624,292),(610,312),(568,306)],[(474,362),(486,345),(512,350),(545,346),(552,364),(512,376)]])
IS_IZI=[[(618,296),(672,290),(692,318),(668,350),(630,346)],[(455,190),(512,178),(560,192),(530,240),(470,246)],[(640,222),(686,282),(660,290),(630,240)]]
YUZ_ELARA=[(179,532),(210,410),(215,338),(230,312),(268,312),(287,336),(317,328),(333,266),(358,205),(394,169),(430,156),(512,140),(573,143),(640,164),(655,205),(681,276),(707,328),(727,369),(742,379),(750,343),(799,338),(801,369),(819,430),(840,517),(860,527),(1024,517),(1024,612),(830,628),(700,702),(512,726),(310,702),(190,640),(0,612),(0,517),(169,532)]
def ksac(h,boya,ten,alt=[(0,612),(128,620),(136,770),(150,842),(225,880),(290,880),(336,925),(338,965),(320,1024),(0,1024)]):
    """başa çizili saçı boyar; yüz, kulak ve boyun kendi renginde kalır"""
    m=(1-np.clip(cokgen(len(h),ten)+cokgen(len(h),alt),0,1))[...,None]; return h*(1-m)+boya(h)*m
def beden_boya(ust,alt,bot,s,bel=None,bot_y=.30,kol=None,yaka=None,el=None,ref=None,eldiven=None,kirli=.35,tenvar=True,gogus=.13,kolten=9.):
    """üst, alt, çizme renkleri; ten görünen yerler korunur"""
    U,A_,C_=[renk(q) if isinstance(q,str) else np.asarray(q) for q in(ust,alt,bot)]; K_=renk(kol) if kol else U
    def f(P,N,L,W,tn,ham):
        y=P[...,1]; bl=(bel or s.bel); bc=W[...,BACAK].sum(2); el_=W[...,ELR].sum(2); kl=W[...,KOL].sum(2); al=(y<bl)&(kl<.5); bt=al&(y<bot_y); n1,n2=fbm(P,7,4,2),fbm(P,30,3,6); Lb=nd.gaussian_filter(L,2.6)*.8+L*.2; d=gur(P,260,1); C=np.zeros(P.shape)
        for m,c in((~al&(kl<.5),U),(~al&(kl>=.5),K_),(al&~bt,A_),(bt,C_)):
            if m.any(): r_=np.median(L[m])+.03; C[m]=c*(np.clip((Lb[m]/r_),.55,1.35)**.7*(.80+.36*n1[m]+.18*(d[m]-.5)))[:,None]
        C=kar(C,C*.55+renk('4a3826')*.35,kirli*ss(-y,-.42,-.02)*ss(n2,.35,.65)); gl=np.where(bt,85.,24.)
        bo_=(y>s.p0[KI['Neck'],1]-gogus)&(np.abs(P[...,0])<.10)&(kl<.3); ten_=(tn&tenvar&bo_)|((kl>.5)&(np.abs(P[...,0])>kolten))|((el_>.3)&(nd.binary_closing(tn,iterations=7)|(kolten<1))); 
        if eldiven: ten_&=~(el_>.25); C=np.where((el_>.25)[...,None],renk(eldiven)*(np.clip(L/(np.median(L[el_>.25])+.03),.3,1.6)*(.75+.5*n1))[...,None],C)
        if yaka and False: pass
        C=np.where(ten_[...,None],ham if el is None else np.clip(el(ham,P,N) if callable(el) else ham*el,0,1),C); gl[ten_]=80; return C,gl
    return f
