from bake import *
HC=[l for l in np.unique(LT) if (LT==l).sum()==6232][0]; NC=[l for l in np.unique(LT) if (LT==l).sum()>568 and 0.2<UV[UU[LT==l]].reshape(-1,2)[:,0].min()<0.3 ]
def fx(v): s=(v-.483)/.336; return 0.5+0.5*np.interp(s,[-1,-.62,-.3,0,.3,.62,1],[-1,-.8,-.52,0,.52,.8,1])
def fy(u): return np.interp(u,[.640,.70,.775,.86,.955,.995],[0,.055,.17,.5,.9,1])
# saç telleri: şerit başına alfa ve renk
def strands(w,h,seed,cols,n=70,wave=0.0,rag=.38):
    k=3; W,H=w*k,h*k; r=np.random.default_rng(seed); c0,c1,c2=[hexc(c) for c in cols]; y,x=np.mgrid[0:H,0:W].astype(np.float32); t=y/H; X=(x+.5)/W
    q=X+(np.sin(t*3.1+seed)*.03+np.sin(t*7.3+seed*2)*.012)*t+np.sin(t*24+seed)*wave
    def n1(f,sd,z): a=np.random.default_rng(sd).random(f+3).astype(np.float32); v=np.clip(z,0,.9999)*f; i=v.astype(int); g=v-i; g=g*g*(3-2*g); return a[i]*(1-g)+a[i+1]*g
    T=(n1(9,seed*7+1,q)*.8+n1(26,seed*7+2,q+t*.01)*.75+n1(60,seed*7+3,q-t*.008)*.7+n1(130,seed*7+4,q)*.45)/2.7; T=np.clip((T-.5)*1.9+.5,0,1)
    L=(1-rag)+rag*(n1(16,seed*7+5,q)*.45+n1(70,seed*7+6,q)*.55); e=np.clip((1-np.abs(q*2-1))*4.5,0,1); L=L*(.55+.45*e**.6)
    st=n1(150,seed*7+9,q); A=np.clip((L-t)/.045+st*1.3-.35,0,1)*np.clip((e*1.7-.35+.9*(n1(90,seed*7+8,q)-.5)),0,1); A*=1-ss(.45,1,t)*(st<.42)*.9
    c=(c0*(1-ss(0,.8,t))[...,None]+c1*ss(0,.8,t)[...,None]); c=c*(1-ss(.5,1,T)[...,None]*.7)+c2*(ss(.5,1,T)*.7)[...,None]; c=c*(.42+.85*T)[...,None]*(.75+.25*ss(0,.14,t))[...,None]
    a=np.concatenate([c,A[...,None]],-1); a=a.reshape(h,k,w,k,4); al=a[...,3:].mean((1,3)); rgb=a[...,:3].mean((1,3)); return np.concatenate([rgb,al],-1).astype(np.float32)
def dil_rgba(a,bg):
    m=a[...,3]>0.35; rgb=a[...,:3].copy(); rgb=dilate(rgb,m) if m.any() else rgb; o=a.copy(); o[...,:3]=np.where(m[...,None],a[...,:3],rgb); return o
def head(o,size=1024,full=True):
    P=body(o['w']); F=size/1024; at=np.zeros((size,size,4),np.float32); at[...,:3]=.3; R=lambda x,y,w,h:[int(round(v*F)) for v in (x,y,w,h)]
    k=LT==HC; tv,tu=T1[k],UU[k]
    # kaba boyun: yaka altına giren bölüm
    nk=(LT!=HC)&(UV[UU].reshape(len(UU),-1)[:,::2].max(1)>.2)&(UV[UU][:,:,1].min(1)>.7)&(UV[UU][:,:,0].min(1)>.17)&(P[T1][:,:,1].min(1)>6.1)&(np.hypot(P[T1][:,:,0],P[T1][:,:,2]-.2).max(1)<1.35)
    N=normals(P,T1); vis=np.unique(np.r_[tv.reshape(-1),T1[nk].reshape(-1)]); AO=np.ones(len(P)); occT=np.concatenate([tv,T1[nk]]); AO[vis]=ao(P[vis],N[vis],P,occT,1.1)
    x0,y0,w,h=R(4,4,652,760); uv=UV[tu]; px=np.stack([x0+fx(uv[...,1])*w,y0+fy(uv[...,0])*h],-1)
    at_=np.concatenate([uv,P[tv],N[tv],AO[tv][...,None]],-1); out,m=raster(px,at_,size,size); jj,ii=np.nonzero(m); q=out[jj,ii]
    src=tex(o['skin'])[...,:3]; col=samp(src,q[:,:2]); p=q[:,2:5]; n=q[:,5:8]; a=q[:,8]; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6)
    col=paint(o,col,p,n,a,P,(jj,ii),size)
    at[jj,ii,:3]=col; mm=np.zeros((size,size),bool); mm[jj,ii]=True
    # boyun şeridi
    nx,ny,nw,nh=R(216,776,440,236); pp=P[T1[nk]]; ang=np.arctan2(pp[...,0],pp[...,2]-.05); fix=(ang.max(1)-ang.min(1))>3; ang[fix]=np.where(ang[fix]<0,ang[fix]+2*np.pi,ang[fix])
    pn=np.stack([nx+nw*(0.5+ang/(2*np.pi)*0.98),ny+nh*np.clip((7.6-pp[...,1])/1.3,0,1)],-1); an=np.concatenate([UV[UU[nk]],pp,N[T1[nk]],AO[T1[nk]][...,None]],-1); out,m2=raster(pn,an,size,size); m2&=~mm; m2[:ny]=False; m2[:,:nx]=False; jj,ii=np.nonzero(m2); q=out[jj,ii]
    col=paint(o,samp(src,q[:,:2]),q[:,2:5],q[:,5:8],q[:,8],P,(jj,ii),size,neck=True); at[jj,ii,:3]=col; mm[jj,ii]=True
    sk=np.zeros((size,size),bool); sk[:ny,:nx+nw]=True; at[...,:3]=dilate(at[...,:3],mm); at[...,3]=1
    # göz
    ex,ey,ew,eh=R(4,776,204,204); et=tex(o['eyes']); el=et[int(.5*0):,:]; EY=et; 
    E=o.get('iris'); eye=eyepaint(204*2,o); at[ey:ey+eh,ex:ex+ew]=np.asarray(Image.fromarray((eye*255).astype(np.uint8)).resize((ew,eh),Image.LANCZOS)).astype(np.float32)/255
    parts=[]
    def add(p_,uv_,ix,kind,nn=None): parts.append((p_,uv_,ix,kind,nn))
    q_,uv_,ix,v=mesh(P,np.arange(k.sum()*3).reshape(-1,3)*0+tv,tu,UV); uu2=np.stack([x0+fx(uv_[:,1])*w,y0+fy(uv_[:,0])*h],1)/size; add(q_,uu2,ix,0,N[v])
    # boyun parçası, uv üçgen başına
    fl=pn.reshape(-1,2)/size; vv=T1[nk].reshape(-1); key=np.round(np.c_[vv,fl*4096]).astype(np.int64); _,ix0,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); add(P[vv[ix0]],fl[ix0],inv.reshape(-1,3),0,N[vv[ix0]])
    # gözler: ön yarım küre
    ql,tl,ul,uvl,me,_=proxy('proxies/eyes_low-poly.pack',P); used=np.unique(tl)
    for s in (1,-1):
        g=ql[tl].mean(1)[:,0]*s>0; vt=np.unique(tl[g]); c=(ql[vt].min(0)+ql[vt].max(0))/2; rr=(ql[vt].max(0)-ql[vt].min(0)).max()/2
        # kendi yarım küremiz
        nu,nv=14,6; V=[];UVv=[];I=[]; gz=np.array(o.get('gaze',[0,-.02]))
        for j in range(nv+1):
            b=j/nv*1.35
            for i in range(nu):
                a_=i/nu*2*np.pi; d=np.array([np.sin(b)*np.cos(a_),np.sin(b)*np.sin(a_),np.cos(b)]); y=gz[1]+0; x=gz[0]-s*0.03; d=np.array([d[0]*np.cos(x)+d[2]*np.sin(x),d[1],-d[0]*np.sin(x)+d[2]*np.cos(x)]); d=np.array([d[0],d[1]*np.cos(y)+d[2]*np.sin(y),-d[1]*np.sin(y)+d[2]*np.cos(y)])
                V.append(c+d*rr*0.985); UVv.append([ex+ew*(.5+.49*b/1.35*np.cos(a_)),ey+eh*(.5-.49*b/1.35*np.sin(a_))])
        for j in range(nv):
            for i in range(nu): a_,b_,c_,d_=j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+i,(j+1)*nu+(i+1)%nu; I+=[[a_,c_,b_],[b_,c_,d_]]
        V=np.array(V); nn=(V-c)/rr; add(V,np.array(UVv)/size,np.array(I),1,nn)
    # kirpik
    if o.get('lash',1):
        lx,ly,lw,lh=R(4,984,204,36); q_,t_,u_,uvs,me,_=proxy('proxies/eyelashes_'+o.get('lashes','eyelashes01')+'.pack',P); a_,b_,c_,v=mesh(q_,t_,u_,uvs); lo,hi=b_.min(0),b_.max(0); lt=tex('eyelashes_'+o.get('lashes','eyelashes01')+'.png'); H,W=lt.shape[:2]; cr=lt[int((1-hi[1])*H):int((1-lo[1])*H)+1,int(lo[0]*W):int(hi[0]*W)+1]; cr=np.asarray(Image.fromarray((cr*255).astype(np.uint8)).resize((lw,lh),Image.LANCZOS)).astype(np.float32)/255; cr=cr.copy(); cr[...,:3]=hexc(o.get('lashc','#1a100b')); cr[...,3]=np.clip(cr[...,3]*1.5,0,1); at[ly:ly+lh,lx:lx+lw]=cr
        bb=(b_-lo)/(hi-lo); add(a_,np.stack([(lx+.5+bb[:,0]*(lw-1))/size,(ly+.5+(1-bb[:,1])*(lh-1))/size],1),c_,2,None)
    # saç şeritleri
    if o.get('hair'):
        ns=5; hx,hy,hw,hh=R(664,4,356,1016); sw=hw//ns
        for i in range(ns): at[hy:hy+hh,hx+i*sw:hx+(i+1)*sw]=dil_rgba(strands(sw,hh,40+i,o['hc'],wave=o.get('wave',.002)),None)
        for (Q,u,ix,nn) in o['hair'](P,tv,N): 
            U2=np.stack([(hx+(np.clip(u[:,0],0,.9999).astype(float)*ns*sw))/size,(hy+2+u[:,1]*(hh-4))/size],1); add(Q,U2,ix,3,nn)
    return P,parts,at
def eyepaint(n,o):
    y,x=np.mgrid[0:n,0:n]; X=(x+.5)/n*2-1; Y=(y+.5)/n*2-1; r=np.hypot(X,Y); a=np.arctan2(Y,X); ic=hexc(o.get('iris','#5d6a4a')); R=o.get('ir',.47); pr=R/.47
    rng=np.random.default_rng(3); f=np.interp((a+np.pi)/(2*np.pi)*180,np.arange(181),np.r_[rng.random(180),0]); f2=np.interp((a+np.pi)/(2*np.pi)*60,np.arange(61),np.r_[rng.random(60),0])
    w=hexc(o.get('sclera','#d9cfc4'))[None,None]*(1-.42*ss(.45,1,r))[...,None]; w=w*(1-np.array([0,.10,.12])*ss(.55,1,r)[...,None]); i=ic[None,None]*(.55+.75*f*ss(.1*pr,.35*pr,r)+.25*f2)[...,None]*(1.25-.9*ss(.27*pr,R,r))[...,None]; i=i+np.array([.16,.10,.03])*(ss(.15*pr,.2*pr,r)*(1-ss(.2*pr,.3*pr,r)))[...,None]*.6
    c=np.where((r<R)[...,None],i,w); c=c*(1-.75*np.exp(-((r-R)/.035)**2))[...,None]; c=c*(1-ss(.2*pr,.16*pr,r))[...,None]+.012*ss(.2*pr,.16*pr,r)[...,None]
    c=c*(1-.62*ss(.22,-.42*pr,Y))[...,None] # üst kapağın gölgesi
    c+=np.exp(-(((X+.15)/.06)**2+((Y+.12)/.06)**2))[...,None]*.85; c+=np.exp(-(((X-.12)/.12)**2+((Y-.16)/.07)**2))[...,None]*.12
    return np.concatenate([np.clip(c,0,1),np.ones((n,n,1))],-1)
_brow={}
def paint(o,c,p,n,a,P,ix,size,neck=False):
    # p: dm uzayında konum. Boya: ton, kızarıklık, sakal, kaş, saç dibi, derinlik gölgesi
    H=P[14:15]; E=P[bm['joints']['eye.L____head']].mean(0); ey=E[1]; ez=E[2]; ch=6.96+(ey-8.2)
    c=c.astype(np.float64); lum=c.mean(1,keepdims=True); t=hexc(o.get('tone','#c99b78')); g=c/np.maximum(c.mean(0),.01); hp=1+(g-1)*o.get('detail',1.35); c=t*hp
    ax=np.abs(p[:,0]); y=p[:,1]-ey; z=p[:,2]
    G=lambda cx,cy,rx,ry:np.exp(-((ax-cx)/rx)**2-((y-cy)/ry)**2)*(z>.2)
    red=G(.42,-.42,.24,.2)*.55+G(0,-.42,.2,.18)*.7*(z>1.2)+G(.62,.0,.18,.3)*.15; c=c*(1+red[:,None]*np.array([.12,-.14,-.16])*o.get('blush',1))
    sock=G(.33,.02,.26,.16)*(z>.8); c=c*(1-sock[:,None]*np.array([.20,.27,.25])*o.get('sock',1)) # göz çukuru
    c=c*(1+(G(.45,-.22,.2,.09)*.13+G(0,-.2,.07,.32)*.14*(z>1.3)+G(0,.42,.45,.2)*.07)[:,None]*np.array([1,.95,.85])) # elmacık, burun sırtı, alın ışığı
    c=c*(1-(G(.62,-.62,.16,.3)*.2)[:,None]*np.array([.8,1,1])*o.get('gaunt',1)) # yanak çukuru
    lip=G(0,-.80,.24,.11)*(z>1.2); 
    if 'lip' in o: c=c*(1-lip[:,None]*.0)
    # sakal gölgesi
    b=o.get('beard',0)
    if b:
        rr=nz((size,size),max(1.0,size/1024*1.3),7)[ix]; m=ss(-.38,-.62,y+.42*ss(.25,.75,ax)*0)*ss(.95,.72,ax*0+np.abs(p[:,0])*.0)*ss(-.5,-.2,z-.2*0)
        jaw=np.clip(ss(-.52,-.72,y-.55*ss(.45,.85,ax)),0,1)*ss(.05,.45,z); lipz=np.exp(-((ax)/.27)**4-((y+.80)/.105)**4); must=np.exp(-((ax)/.30)**4-((y+.64)/.09)**4)*ss(.03,.08,ax*0+.09); m=np.clip(np.maximum(jaw,must)*(1-lipz),0,1); fade=ss(-1.75,-1.35,y); m=m*fade
        rr=ss(-.9,.9,rr)*.8+.2*(nz((size,size),2.6*size/1024,8)[ix]*.5+.5); hc=hexc(o.get('beardc','#2a1d16')); k=np.clip(b*m*(.45+.9*rr),0,.93)[:,None]; c=c*(1-k)+hc*k
    if not neck and o.get('scalp',1): # saç dibi
        hl=o.get('hairline',.98); f=ss(hl-.10,hl+.12,y+.10*np.cos(ax*3)+.9*ss(1.05,.2,z)*.9); f=np.maximum(f,ss(.55,.2,z)*ss(-.95,-.6,y)*ss(.74,.6,ax+.0*z)*ss(.35,-.2,z)); hc=hexc(o['hc'][0])*.8; k=(f*o.get('scalp',1))[:,None]; c=c*(1-k)+hc*k
    A=np.clip(a,0,1)[:,None]; c=c*(1-(1-A)*np.array([.75,.95,1.0])*o.get('ao',1.0)); c=c*(.92+.12*np.clip(n[:,1:2]*.6+n[:,2:3]*.4,-1,1))
    mz=nz((size,size),2.2,5)[ix]*.5+nz((size,size),9,6)[ix]*.5; c=c*(1+mz[:,None]*o.get('mottle',.05))
    if not neck and o.get('brow'):
        key=o['brow']; q,t2,u2,uvs,_,_=proxy('proxies/eyebrows_'+key+'.pack',P); bt=tex('eyebrows_'+key+'.png'); r=np.random.default_rng(1); tri=np.repeat(np.arange(len(t2)),700); bb=r.random((len(tri),2)); fl=bb.sum(1)>1; bb[fl]=1-bb[fl]; w0=1-bb.sum(1); X=q[t2[tri,0]]*w0[:,None]+q[t2[tri,1]]*bb[:,:1]+q[t2[tri,2]]*bb[:,1:]; UVb=uvs[u2[tri,0]]*w0[:,None]+uvs[u2[tri,1]]*bb[:,:1]+uvs[u2[tri,2]]*bb[:,1:]; al=samp(bt,UVb)[:,3]
        X[:,1]+=o.get('browy',0); X[:,1]-=o.get('browang',0)*(1-np.clip(np.abs(X[:,0])/.55,0,1)); d,i=cKDTree(X[:,:2]).query(p[:,:2],distance_upper_bound=.02); ok=np.isfinite(d)&(z>.9)&(y>.06)&(y<.62); k=np.zeros(len(p)); k[ok]=al[i[ok]]*o.get('browk',1); k=np.clip(k*1.25,0,.96)[:,None]; c=c*(1-k)+hexc(o.get('browc',o['hc'][0]))*.75*k
    if 'post' in o: c=o['post'](c,p,n,a,y,ax,z,ix,size)
    return np.clip(c,0,1)
def dump(name,parts,at,q=None):
    d='/tmp/dev/hum/'; Image.fromarray((np.clip(at,0,1)*255).astype(np.uint8)).save(d+name+'.png')
    o=[]
    for p_,u,ix,kind,nn in parts: o.append(dict(p=np.round((p_-PIV)*S,5).reshape(-1).tolist(),u=np.round(u,5).reshape(-1).tolist(),i=np.asarray(ix).reshape(-1).tolist(),k=kind,n=None if nn is None else np.round(nn,4).reshape(-1).tolist()))
    json.dump(o,open(d+name+'.json','w')); print(name,sum(len(x[2]) for x in parts),'üçgen')
