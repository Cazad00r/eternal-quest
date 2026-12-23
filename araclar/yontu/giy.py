# Giysi, zırh ve saç kalıpları: gövdenin mesafe alanından türetilir
from mal import *
def burun(m): # burun deliği içi: örtülü yüzey sığ bir zara iner, sadeleşince deriyi delmez
    V=m.V.copy(); ey=m.P0[J_['eye.L____head']].mean(0)[1]; q=m.P0; z=(np.abs(q[:,0])<.42)&(q[:,1]>ey-.75)&(q[:,1]<ey-.02)&(q[:,2]>.0); tz=z[m.T].all(1); ix=np.nonzero(tz)[0]; T=m.T[ix]
    sc=rs.EmbreeScene(); TriangleMesh(sc,m.V[m.T].astype(np.float32)); n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12); p=V[T].mean(1); op=np.zeros(len(T)); tt=np.zeros(len(T))
    for d in fib(64):
        k=n@d; h_=k>.05; h=sc.run((p[h_]+n[h_]*.0004).astype(np.float32),np.repeat(d[None].astype(np.float32),h_.sum(),0),query='DISTANCE'); op[h_]+=k[h_]*(h>.03); tt[h_]+=k[h_]
    ort=op/np.maximum(tt,1e-9)<.42; ic=np.unique(T[ort]); dis=np.unique(T[~ort]); kn=np.isin(np.arange(len(V)),m.T[LT!=HCi]); ic=ic[~kn[ic]]; ic=np.setdiff1d(ic,dis); print('burun içi',len(ic))
    if not len(ic): return V
    import scipy.sparse as sp; n_=len(V); e=np.concatenate([m.T[:,[0,1]],m.T[:,[1,2]],m.T[:,[2,0]]]); A=sp.csr_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n_,n_)); A.data[:]=1; A=A[ic]; dg=np.asarray(A.sum(1)).ravel()
    for _ in range(1500): V[ic]=(A@V)/dg[:,None]
    return V
class D:
    def __init__(s,name,m):
        s.m=m; s.M=Model(name,m.g); s.g=m.g; s.J=m.J; g=m.g; s.arm=m.bone('armL','foreL','armR','foreR'); lo=np.broadcast_to(g.Y<m.J['armL'][1]-.12,g.n); B=m.B.copy()
        for q in (s.arm,~s.arm): e=ni.distance_transform_edt(~((m.B<0)&q))*g.h; k=lo&q&(e>3*g.h); B[k]=np.maximum(B[k],(e-1.2*g.h)[k]) # kol gövdeden, gövde koldan etkilenmez
        s.B=B; s.B1=m.blur(B,.010); s.B2=m.blur(B,.026); s.X,s.Y,s.Z=g.X,g.Y,g.Z; s.sd={}
        for S_,q in (('L',1),('R',-1)): s.sd[S_]=q
        s.arm=m.bone('armL','foreL','armR','foreR'); s.armN=s.arm&(m.B<.010); s.floor=m.floor; J=s.J; s.w=lambda p:m.wcloth(p); s.wt=lambda p:m.wtorso(p)
        ed=ni.distance_transform_edt(s.arm)+ni.distance_transform_edt(~s.arm); s.gap=(ed*g.h<.008)&(g.Y<J['armL'][1]-.13); s.neckY=J['head'][1]-.02; s.shY=J['armL'][1]
    # kol üzerinde düzlem: t=0 omuz, 1 dirsek, 2 bilek; artı değer ele doğru
    def armcut(s,t):
        o=np.full(s.g.n,-1.,np.float32)
        for S_ in 'LR':
            a,b,c=s.J['arm'+S_],s.J['fore'+S_],s.J['wrist'+S_]; p,d=(a+(b-a)*t,b-a) if t<=1 else (b+(c-b)*(t-1),c-b); d=d/np.linalg.norm(d); v=(s.X-p[0])*d[0]+(s.Y-p[1])*d[1]+(s.Z-p[2])*d[2]; k=s.m.bone('arm'+S_,'fore'+S_); o=np.where(k,v,o)
        return o.astype(np.float32)
    def legcut(s,y): return np.where(s.arm,-1.,y-s.Y).astype(np.float32) # artı: y altında
    def folds(s,amp,f=(10,34,10),seed=1,sharp=.8):
        n=s.g.noise(f,seed,2); return amp*(1-np.abs(n)*2)**1 if sharp else amp*n
    def armw(s,amp=.004,seed=3): # dirsekte ve bilekte büzülme
        o=np.zeros(s.g.n,np.float32)
        for S_ in 'LR':
            b=s.J['fore'+S_]; k=s.m.bone('arm'+S_,'fore'+S_); y=s.Y-b[1]; n=s.g.noise((9,3,9),seed); o+=np.where(k,amp*np.sin((y+n*.018+(s.Z-b[2])*.35)*170)*np.exp(-(y/.085)**2),0)
        return o.astype(np.float32)
    def tunic(s,t=.012,neck=None,hem=-.02,sleeve=2.,blur=2,fold=.005,seed=1,loose=0.):
        B=np.minimum(s.B2 if blur==2 else s.B1,s.B1+t-.0075); neck=s.neckY-.035 if neck is None else neck; Y,Z=s.Y,s.Z; f=B-t-s.folds(fold,seed=seed)-s.armw(.0045,seed+2)
        if loose: 
            for S_ in 'LR': b=s.J['fore'+S_]; k=s.m.bone('fore'+S_); f=f-np.where(k,loose*np.clip((b[1]-Y)/.2,0,1),0)
        top=(Y-neck)-(Z-s.J['head'][2])*-.35; f=smax(f,np.where(s.arm,-1.,top).astype(np.float32),.01); f=np.maximum(f,np.where(s.arm,-1.,hem-Y).astype(np.float32)); f=smax(f,s.armcut(sleeve),.006); return np.where(s.gap,np.maximum(f,.004),f).astype(np.float32)
    def ring(s,y): # y yüksekliğinde gövdenin elips yarıçapları
        j=int((y-s.g.lo[1])/s.g.h); q=(s.B1[:,j,:]<0)&~s.arm[:,j,:]; lb,_=ni.label(q); c_=lb[int(-s.g.lo[0]/s.g.h)]; c_=c_[c_>0]; q=lb==np.bincount(c_).argmax(); i,k=np.nonzero(q); x=s.g.ax[0][i]; z=s.g.ax[2][k]; return max(abs(x.min()),x.max()),(z.max()-z.min())/2,(z.max()+z.min())/2
    def skirt(s,y0,y1,flare=.12,t=.014,k=9,amp=.13,seed=2,back=.0,jag=0.,open_=None,zk=1.):
        rx,rz,cz=s.ring(y0); rx+=t; rz+=t; X,Y,Z=s.X,s.Y,s.Z-cz; u=np.clip((y0-Y)/(y0-y1),0,1.3); th=np.arctan2(X/rx,Z/rz); ph=noise(np.stack([np.sin(th).ravel()*1.3,np.cos(th).ravel()*1.3,np.zeros(th.size)],1),1,seed).reshape(th.shape); R=1+(flare/rx)*u**.85+amp*u*(np.cos(k*th+ph*5)*.6+np.cos((k*2+1)*th+ph*3)*.25)-amp*.4*u; R=R+back*u*np.clip(-np.cos(th),0,1)
        q=np.sqrt((X/rx)**2+(Z/(rz*zk))**2); f=(q/R-1)*min(rx,rz)*R*.92; e=y1-Y
        if jag: e=e+jag*(noise(np.stack([np.sin(th).ravel()*4,np.cos(th).ravel()*4,np.zeros(th.size)],1),1,seed+4).reshape(th.shape)*1.2+np.abs(np.sin(th*k*.5+ph*2))*.8)
        f=np.maximum(f,np.maximum(e,Y-y0-.01)); f=np.maximum(f,-(np.where(Y<y0-.05,(q/R-1)*min(rx,rz)*R+.013,1.)))
        if open_ is not None: f=np.maximum(f,open_-np.abs(s.X)-(1-np.sign(s.Z-cz))*9)
        return np.broadcast_to(f,s.g.n).astype(np.float32)
    def skw(s,y0,y1,a=.62,fr=.0,yar=.085): # etek ağırlığı: kumaş kalçanın hemen altından bacağa uyar, uzun etekte arka yüz baldırı da izler
        yk=s.m.J['shinL'][1]
        def f(P):
            W=s.m.wtorso(P); y=P[:,1]; t=.94*np.clip((y0-y)/(y0+.15),0,1)**.75; l=ss(-yar,yar,P[:,0]); Q=np.zeros_like(W)
            c=t*ss(yk+.10,yk-.34,y)*(.22+.40*ss(.05,-.10,P[:,2])); t=t-c
            Q[:,0]=1-t-c; Q[:,WI['legL']]=t*l; Q[:,WI['legR']]=t*(1-l); Q[:,WI['shinL']]=c*l; Q[:,WI['shinR']]=c*(1-l); k=ss(y0+.03,y0-.03,y)[:,None]; return W*(1-k)+Q*k
        return f
    def shell(s,base,t,reg,k=.004): return smax(base-t,reg,k).astype(np.float32)
    def belt(s,base,y,w=.028,t=.010,tilt=0.): return s.shell(base,t,np.abs(s.Y-y-tilt*s.X)-w)
    def add(s,f,paint,w=None,**o): return s.M.field(f,paint,w if w is not None else s.w,**o)
    def body(s,o,tri=1.,uv=1.,hands=2.2,head=9.,huv=7.,hide=None):
        m=s.m; P=skin(m,o); cen=m.V[m.T].mean(1); hd=(LT==HCi)&(cen[:,1]>m.J['head'][1]-.10); hn=np.zeros(len(m.T),bool)
        for S_ in 'LR': hn|=(m.W[m.T][:,:,WI['fore'+S_]].min(1)>.5)&(cen[:,1]<m.J['wrist'+S_][1]+.02)
        eyeh=s.eyes(o); ic_=(LT!=HCi)&(m.W[m.T][:,:,1].min(1)>.6)&(cen[:,1]>m.J['head'][1]-.03); rest=~hd&~hn&~ic_ # göz çukuru ve ağız içi görünmez, sadeleşince deriyi deliyordu
        V_=burun(m)
        for c_,r_ in getattr(s,'gozk',[]): # kapak kenarı göz küresinin tam üstüne oturur
            d_=V_-c_; n_=np.linalg.norm(d_,axis=1); y_=(n_<r_*1.03)&(m.W[:,1]>.6)&(d_[:,2]>-.2*r_); V_[y_]=c_+d_[y_]*(r_*1.03/n_[y_])[:,None]
        gz=[m.eye*np.array([sg,1,1]) for sg in (1,-1)]
        for q,a,b,n in ((hd,head,huv,'bas'),(hn,hands,1.8,'el'),(rest,tri,uv,'govde')):
            if hide and n in hide: continue
            u,inv=np.unique(m.T[q],return_inverse=True); l_=s.M.mesh((V_ if n=='bas' else m.V)[u],inv.reshape(-1,3),P,m.W[u],tri=a,uv=b,name=n,keep=n=='bas',extra=dict(nn=m.N[u]) if n=='bas' else None)
            if n=='bas': l_.open=.012
            if n=='bas' and gz: 
                o_=(gz[0]+gz[1])/2; l_.odak=[(gz[0],.020,1.6),(gz[1],.020,1.6),(o_+np.array([0,-.045,.03]),.026,.6),(o_+np.array([0,-.075,.02]),.03,.5)]; print('bas üçgen',len(l_.T),'göz',gz[0].round(3))
    def eyes(s,o):
        if o.get('noeyes'): return
        m=s.m; ql,tl,ul,uvl,me,_=proxy('proxies/eyes_low-poly.pack',m.P0); hipz=0; img=eyepaint(160,o); Q=[]
        for sg in (1,-1):
            c0=m.P0[J_['eye.'+('L' if sg>0 else 'R')+'____head']].mean(0); g=ql[tl].mean(1)[:,0]*sg>0; vt=np.unique(tl[g]); c0=(ql[vt].min(0)+ql[vt].max(0))/2; rr=(ql[vt].max(0)-ql[vt].min(0)).max()/2*m.sc*o.get('eyer',.985); c=m.map(c0); s.gozk=getattr(s,'gozk',[])+[(c,rr)]; nu,nv=20,8; V=[];U=[];I=[]; gz=o.get('gaze',(0,-.03))
            for j in range(nv+1):
                b=j/nv*1.35
                for i in range(nu):
                    a=i/nu*2*np.pi; d=np.array([np.sin(b)*np.cos(a),np.sin(b)*np.sin(a),np.cos(b)]); d=ry_(gz[0]-sg*.03)@rx_(-gz[1])@d; V.append(c+d*rr); U.append([.5+.49*b/1.35*np.cos(a),.5-.49*b/1.35*np.sin(a)])
            for j in range(nv):
                for i in range(nu): a_,b_,c_,d_=j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+i,(j+1)*nu+(i+1)%nu; I+=[[a_,c_,b_],[b_,c_,d_]]
            W=np.zeros((len(V),len(WB))); W[:,1]=1
            def pt(c): h,w=img.shape[:2]; return img[np.clip((c.e[:,1]*h).astype(int),0,h-1),np.clip((c.e[:,0]*w).astype(int),0,w-1),:3]*(.30+.70*np.clip(c.ao[:,None]*1.15,0,1))
            s.M.mesh(V,I,pt,W,extra=dict(e=np.array(U)),keep=True,uv=o.get('eyeuv',14.),glow=o.get('eyeglow',0.),name='goz')
    # ---------- Saç: kafa kabuğu + tel olukları ----------
    def crown(s): h=s.J['head']; top=s.m.V[s.m.W[:,1]>.6][:,1].max(); return np.array([0,top,h[2]-.035])
    def across(s,cr,part=0.):
        def f(p): d=p-cr; a=np.arctan2(d[:,0]-part*np.clip(1-np.abs(d[:,1])/.1,0,1),d[:,2]); r=np.hypot(d[:,0],d[:,2]); return a*.10/.1*1.6,np.where(d[:,1]>-.06,r,.1-d[:,1])*10
        return f
    def hairshell(s,t=.020,front=.03,side=-.045,back=.03,ear=True,groove=.004,seed=3,vol=1.,lump=.010,sides=.55,part=0.,sweep=0.,edge=.028):
        # front: göz hizasından saç çizgisine; side: favori ucu; back: ensede kafa ekleminden yükseklik; edge: kenarda incelme payı
        m=s.m; g=s.g; cr=s.crown(); ey=m.eye; hd=m.V[m.W[:,1]>.6]; lo,hi=hd.min(0),hd.max(0); sl,_=g.sub(lo-.07,hi+.07); F=g.full(1.); p=g.pts().reshape(*g.n,3)[sl].reshape(-1,3); sh=F[sl].shape; u,v=s.across(cr,part)(p); x,y,z=p.T; b=s.B1[sl].reshape(-1); u=u+sweep*v*.05
        gr=noise(np.c_[u*7,v*.35,np.zeros(len(u))],1,seed,2); lm=noise(np.c_[u*2.2,v*.3,np.zeros(len(u))],1,seed+5); topk=ss(ey[1]+.015,cr[1]-.01,y); T_=t*(sides+(1-sides)*topk+.55*topk*vol)+groove*gr*1.5+lump*lm*.6
        fz=z-(ey[2]-.02); ax=np.abs(x); fl=ey[1]+front+.045+.10*np.clip(.045-ax,0,.05)*0-.35*np.clip(ax-.03,0,.03); a=ss(.0,-.10,fz); bl=s.J['head'][1]+back; line=fl*(1-a)+bl*a; tm=ss(-.02,-.05,fz)*ss(-.105,-.075,fz); line=np.where(fz>-.10,np.maximum(line,(ey[1]+side)*tm+line*(1-tm))*0+(line*(1-tm)+(ey[1]+side)*tm),line)
        line=line+.006*noise(np.c_[u*9,np.zeros(len(u)),v*0],1,seed+9); e=y-line; T_=T_*np.clip(e/np.where(fz>-.04,edge*1.7,edge),0,1)**.7; f=b-T_; f=smax(f,.002-e,.004)
        if ear:
            for sg in (1,-1): f=smax(f,.027-np.sqrt((x-sg*(hi[0]-.012))**2*.35+(y-(ey[1]-.020))**2*.72+(z-(ey[2]-.088))**2),.008)
        F[sl]=f.reshape(sh); return F
    def beard(s,length=.09,t=.012,cheek=.045,seed=5,stache=1.,wide=1.,goatee=0.,point=.0,edge=.03):
        m=s.m; g=s.g; e=m.eye; lo=np.array([-.13,e[1]-.16-length,e[2]-.16]); hi=np.array([.13,e[1]+.01,e[2]+.11]); sl,(x,y,z)=g.sub(lo,hi); X,Y,Z=np.broadcast_arrays(x,y,z); yy=Y-e[1]; zz=Z-e[2]; ax=np.abs(X); r=noise(np.stack([X*55+Z*22,Y*6,Z*0],-1).reshape(-1,3),1,seed,2).reshape(X.shape); lm=noise(np.stack([X*24,Y*7,Z*8],-1).reshape(-1,3),1,seed+2).reshape(X.shape)
        top=-.052-.0*ax+.95*np.clip(ax-.030*wide,0,.06)*(1-goatee)+(-.05*goatee)*np.clip((ax-.02)/.03,0,1); e1=top-yy; T_=t*(1+.4*lm)*np.clip(e1/edge,0,1)**.6+.0035*r; f=s.B1[sl]-T_
        f=smax(f,-(yy+.15),.01)
        if length>.02: q=ell((0,e[1]-.115-length*.35,e[2]-.012),(.050*wide,.035+length*.62,.040))[2](X,Y,Z)*(1.)-.0045*r-.004*lm; q=q+point*np.maximum(-(yy+.13),0)*ax*8; f=smin(f,q,.03)
        f=smax(f,-e1+.001,.004); f=smax(f,-(zz+.095),.01); ml=np.sqrt((X*.36)**2+(yy+.0725)**2)-.0062; f=smax(f,-ml,.003); 
        if not stache: f=smax(f,-(np.sqrt((X*.5)**2+(yy+.06)**2)-.016),.004)
        F=g.full(1.); F[sl]=np.where(s.arm[sl],1.,f); return F
    def lock(s,pts,r,**k): return tube(pts,r,n=6)
    # ---------- Hazır takımlar ----------
    def nohand(s,f): return np.where(s.armN,1.,f).astype(np.float32)
    def pants(s,paint,t=.010,top=.05,bot='b',fold=.004,seed=5,**o):
        kq=ss(-.18,-.40,s.Y) if t>.012 else 1.; f=np.maximum(s.B1-(.009+(t-.009)*kq)-s.folds(fold,(12,26,12),seed)*np.maximum(kq,.25),s.Y-top); f=np.where(s.arm,1.,f)
        if bot is not None: f=np.maximum(f,(s.J['shinL'][1]-.075 if bot=='b' else bot)-s.Y)
        return s.add(f,paint,name='pantolon',**{**dict(tri=.7,uv=.7),**o})
    def boots(s,paint,top=None,t=.015,cuff=None,rings=.0055,heel=True,**o):
        top=s.J['shinL'][1]-.05 if top is None else top; b=s.nohand(np.minimum(s.B2-t,s.B1-t*.62)); sole=np.maximum(s.nohand(s.B2-t-.005),s.Y-(s.floor+.02)); 
        V=s.m.V[s.m.W[:,8:10].sum(1)>.5]; 
        for sg in (1,-1): # ayak kalıbı
            q=V[(V[:,0]*sg>0)&(V[:,1]<s.floor+.07)]; z0,z1=q[:,2].min(),q[:,2].max(); xt=q[q[:,2]>z1-.05][:,0].mean(); xh=q[q[:,2]<z0+.05][:,0].mean(); wd=np.ptp(q[:,0])*.5; a=np.array([xh,s.floor+wd*.95,z0+wd*.75]); bb=np.array([xt,s.floor+wd*.62,z1-wd*.75]); lo,hi,fn=cap(a,bb,wd*.86,wd*.98); v=np.broadcast_to(np.maximum(fn(s.X,s.floor+wd*.8+(s.Y-s.floor-wd*.8)*1.25,s.Z),-9),s.g.n)*.8; b=smin(b,v.astype(np.float32),.02)
        sole=np.maximum(b-.005,s.Y-(s.floor+.02)); f=smax(b-rings*np.cos(s.Y*160)*np.exp(-((s.Y-(top-.2))/.05)**2),np.broadcast_to(s.Y-top,s.g.n),.006); f=np.maximum(np.minimum(f,sole),s.floor-.002-s.Y).astype(np.float32); s.add(f,paint,name='cizme',**{**dict(uv=.8),**o})
        if cuff: s.add(np.maximum(s.nohand(s.B2-t-.009),np.abs(s.Y-top+.012)-.018).astype(np.float32),cuff,name='konc',uv=.6)
    def bracer(s,paint,a=1.5,b=1.93,t=.012,ribs=0,**o): f=smax((s.B1 if t<.02 else s.B2)-t,np.maximum(-s.armcut(a),s.armcut(b)),.004); f=f-(ribs*np.cos(s.Y*230) if ribs else 0); s.add(np.where(s.arm,f,1.).astype(np.float32),paint,name='bileklik',**o)
    def gloves(s,paint,a=1.75,t=.006,**o): f=np.maximum(s.B1-t,-s.armcut(a)); s.add(np.where(s.arm,f,1.).astype(np.float32),paint,name='eldiven',tri=1.4,**o)
    def kemer(s,base,y=.0,w=.024,t=.011,paint=None,tok='#a08a5a',tz=None,**o):
        alt=s.m.blur(base,.012); f=s.belt(alt,y,w,t); s.add(f,paint or leather('#3a2415',seed=3),w=s.wt,name='kemer',**o)
        if tok:
            j=int((y-s.g.lo[1])/s.g.h); i=int((0-s.g.lo[0])/s.g.h); col=f[i,j,:]; zf=s.g.ax[2][np.nonzero(col<0)[0].max()]+.004; s.M.prims([box((0,y,zf),(w*1.25,w*1.1,.006),.004)],metal(tok,rust=.1),'torso',cut=[box((0,y,zf+.008),(w*.75,w*.6,.012),.002)],h=.004,metal=.8,name='toka'); return zf
    def hood(s,paint,r=(.118,.150,.135),op=(.082,.115),deep=.05,cap_=.16,t=.024,tip=0.,drop_=.0,seed=11,**o):
        m=s.m; e=m.eye; hk=(m.V[m.W[:,1]>.6][:,0].max())/.085; c=np.array([0,e[1]+.015,e[2]-.085]); X,Y,Z=s.X,s.Y,s.Z; n=s.folds(.008,(14,22,14),seed); out=ell(c,np.array(r)*hk)[2](X,Y,Z); 
        if tip: out=smin(out,tube([c+[0,.10,-.06],c+[0,.13,-.15],c+[0,.05,-.15-tip]],[.075,.045,.012])[2](X,Y,Z),.05)
        sh=np.maximum(s.B2-t,np.broadcast_to((s.J['armL'][1]-cap_)-Y+.03*np.abs(X)/.2,s.g.n)); f=smin(np.broadcast_to(out,s.g.n),sh,.06)-n; ins=ell(c+[0,-.02,.012],np.array(r)*hk-.014)[2](X,Y,Z); f=smax(f,-np.broadcast_to(ins,s.g.n),.006); face=ell(c+[0,-.028,.13],(op[0]*hk,op[1]*hk,.12+deep))[2](X,Y,Z); f=smax(f,-np.broadcast_to(face,s.g.n),.012); f=np.maximum(f,-(s.B1-.004)); s.add(f.astype(np.float32),paint,name='kukuleta',**{**dict(tri=1.3,uv=1.3),**o})
    def cape(s,paint,y1,w0=.17,w1=.30,flare=.16,t=.008,fold=.018,k=26,top=None,jag=0.,seed=12,**o):
        X,Y=s.X,s.Y; top=s.shY+.035 if top is None else top; j0=s.ring(s.shY-.10); zb=j0[2]-j0[1]-.035; u=np.clip((top-Y)/(top-y1),0,1.2); w=w0+(w1-w0)*u; ph=s.g.noise((3,1.2,0.),seed); z=zb-flare*u**1.2+X*X*(1.4-.5*u)-fold*(.25+u)*np.cos(X*k+ph*4); f=np.abs(s.Z-z)*.85-t; e=np.maximum(np.abs(X)-w,np.maximum(Y-top,y1-Y+(jag*(s.g.noise((22,0,0),seed+2)+np.abs(np.sin(X*31))) if jag else 0))); f=smax(f,e,.008); s.J['cape']=np.array([0,top,zb])
        def W(P): q=np.zeros((len(P),len(WB))); k_=ss(top-.02,top-.14,P[:,1])*.9; q[:,WI['cape']]=k_; q[:,0]=1-k_; return q
        s.add(f.astype(np.float32),paint,w=W,name='pelerin',**{**dict(uv=.8),**o})
    def staff(s,paint,L=1.5,r=.013,below=.62,head=(),hp=None,wob=.012,**o): # elde dik duran değnek
        h=s.J['handR']; n=9; P=[h+[wob*np.sin(i*1.9),-below+L*i/(n-1),wob*np.cos(i*2.3)] for i in range(n)]; s.M.prims([tube(P,[r*(1+.18*np.sin(i*2.7)) for i in range(n)])],paint,'weapon',h=.005,name='degnek',disp=lambda g:-.002*g.noise((60,12,60),3,2),**o); return P[-1]
ry_=lambda a:np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); rx_=lambda a:np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])
HCi=[l for l in np.unique(LT) if (LT==l).sum()==6232][0]
