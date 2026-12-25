# Yontma araçları: parçaları eritip tek yüzey yapma, açma (uv), her pikselin yüzeydeki yerine göre boyama
import sys; sys.path.insert(0,'/tmp/y'); from sekil3 import *; from yapay import *
def _ob(V,F):
    me=bpy.data.meshes.new('y'); me.from_pydata(np.asarray(V,float).tolist(),[],np.asarray(F).tolist()); o=bpy.data.objects.new('y',me); bpy.context.scene.collection.objects.link(o); return o
def _al(o):
    dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); d=e.to_mesh(); d.calc_loop_triangles(); P=np.zeros(len(d.vertices)*3); d.vertices.foreach_get('co',P); T=np.zeros(len(d.loop_triangles)*3,int); d.loop_triangles.foreach_get('vertices',T); e.to_mesh_clear(); return P.reshape(-1,3),T.reshape(-1,3)
def birles(L):
    P=[];F=[];n=0
    for V,f in L: P.append(V);F.append(np.asarray(f)+n);n+=len(V)
    return np.concatenate(P),np.concatenate(F)
def kapat(V,F):
    """çift köşeleri birleştirir, açık kenarları kapatır, yönleri düzeltir"""
    o=_ob(V,F); b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-4*np.ptp(V,axis=0).max()); bmesh.ops.holes_fill(b,edges=[e for e in b.edges if e.is_boundary],sides=0); bmesh.ops.recalc_face_normals(b,faces=b.faces); bmesh.ops.triangulate(b,faces=b.faces); b.to_mesh(o.data); b.free(); P,T=_al(o); bpy.data.objects.remove(o); return P,T
def erit(L,voxel,yumusat=4,guc=.5):
    """parçaları tek kapalı yüzeyde birleştirir"""
    V,F=birles(L); o=_ob(V,F); m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=voxel; m.use_smooth_shade=True
    if yumusat: s=o.modifiers.new('s','SMOOTH'); s.factor=guc; s.iterations=yumusat
    P,T=_al(o); bpy.data.objects.remove(o); return P,T
def seyrelt(V,F,hedef):
    if len(F)<=hedef: return V,F
    o=_ob(V,F); m=o.modifiers.new('d','DECIMATE'); m.ratio=hedef/len(F); P,T=_al(o); bpy.data.objects.remove(o); return P,T
def _dil(o,bosluk=.004):
    """çok uzun açılım şeritlerini keser: atlas boşa gitmez"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
    d=o.data; n=len(d.loops); u=np.zeros(n*2); d.uv_layers[0].data.foreach_get('uv',u); u=u.reshape(-1,2); L=np.zeros(n,int); d.loops.foreach_get('vertex_index',L); k=np.unique(np.c_[L,np.round(u*1e5)],axis=0,return_inverse=True)[1].reshape(-1); t=k.reshape(-1,3); i=np.r_[t[:,0],t[:,1]]; j=np.r_[t[:,1],t[:,2]]; m=k.max()+1; lb=cc(coo_matrix((np.ones(len(i)),(i,j)),shape=(m,m)),directed=False)[1][t[:,0]]; f=u.reshape(-1,3,2); c=f.mean(1); al=np.abs((f[:,1,0]-f[:,0,0])*(f[:,2,1]-f[:,0,1])-(f[:,2,0]-f[:,0,0])*(f[:,1,1]-f[:,0,1])).sum()/2; B=np.sqrt(al)*.55; AD=[]; sr=np.argsort(lb,kind='stable'); bs=np.r_[0,np.nonzero(np.diff(lb[sr]))[0]+1,len(sr)]
    for a,b in zip(bs[:-1],bs[1:]):
        ii=sr[a:b]; q=f[ii].reshape(-1,2); o_=q.mean(0); _,_,vt=np.linalg.svd(q-o_,full_matrices=False); z=(c[ii]-o_)@vt[0]; bo=np.ptp((q-o_)@vt[0]); n_=int(np.ceil(bo/B)); g=np.clip(((z-z.min())/(np.ptp(z)+1e-12)*n_).astype(int),0,n_-1) if n_>1 else np.zeros(len(ii),int); AD+=[ii[g==q_] for q_ in range(n_) if (g==q_).any()]
    BO=np.zeros((len(AD),2))
    for k_,ii in enumerate(AD): # en dar kutuya çevir, uzun kenar yatay
        q=f[ii].reshape(-1,2); h=np.unique(np.round(q,6),axis=0); en=None
        for a in np.arange(0,180,7.5):
            r=np.radians(a); x=h@[np.cos(r),np.sin(r)]; y=h@[-np.sin(r),np.cos(r)]; e=(np.ptp(x),np.ptp(y))
            if e[0]>=e[1]-1e-9 and (en is None or e[0]*e[1]<en[0]): en=(e[0]*e[1],r)
        r=en[1] if en else 0.; q=np.c_[q@[np.cos(r),np.sin(r)],q@[-np.sin(r),np.cos(r)]]; q-=q.min(0); f[ii]=q.reshape(-1,3,2); BO[k_]=q.max(0)
    sira=np.argsort(-BO[:,1]); N_=256
    def dene(olc):
        ust=np.zeros(N_); yer=np.zeros((len(AD),2)); pay=max(1.,N_*bosluk)
        for k_ in sira:
            w,h=BO[k_]*olc*N_; wi=int(np.ceil(w+pay)); 
            if wi>N_: return None
            m=np.lib.stride_tricks.sliding_window_view(ust,wi).max(1)
            x=int(m.argmin()); y=m[x]
            if y+h+pay>N_: return None
            ust[x:x+wi]=y+h+pay; yer[k_]=(x+pay/2,y+pay/2)
        return yer
    lo=0.; hi=1/np.sqrt((BO[:,0]*BO[:,1]).sum()+1e-12); yer=None
    for _ in range(14):
        m_=(lo+hi)/2; y_=dene(m_)
        if y_ is None: hi=m_
        else: lo,yer=m_,y_
    for k_,ii in enumerate(AD): f[ii]=f[ii]*lo+yer[k_]/N_
    d.uv_layers[0].data.foreach_set('uv',f.reshape(-1))
def ac_uv(V,F,aci=62,bosluk=.004):
    """akıllı açma -> UV (m,3,2)"""
    o=_ob(V,F); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=np.radians(aci),island_margin=bosluk,area_weight=.6,correct_aspect=False,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); _dil(o,bosluk)
    d=o.data; u=np.zeros(len(d.loops)*2); d.uv_layers[0].data.foreach_get('uv',u); L=np.zeros(len(d.loops),int); d.loops.foreach_get('vertex_index',L); u=u.reshape(-1,3,2); T=L.reshape(-1,3); bpy.data.objects.remove(o); return T,u
def texel(ag,B,ek=None):
    """her piksel için: konum, normal, (ek) -> P,N,E,M"""
    U=ag['u'][ag['f']]*[B,-B]+[0,B]-.5; Pt=ag['p'][ag['f']]; Nt=ag['n'][ag['f']]; Et=ek[ag['f']] if ek is not None else None; P=np.zeros((B,B,3),np.float32); N=np.zeros((B,B,3),np.float32); E=np.zeros((B,B,ek.shape[1]),np.float32) if ek is not None else None; M=np.zeros((B,B),bool)
    for t in range(len(U)):
        a,b,c=U[t]; x0,y0=np.floor(U[t].min(0)-1).astype(int).clip(0,B-1); x1,y1=np.ceil(U[t].max(0)+1).astype(int).clip(0,B-1); d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); s=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d; r=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d; e=.9/np.sqrt(abs(d)); m=(s>=-e)&(r>=-e)&(s+r<=1+e)
        if not m.any(): continue
        s=s[m].clip(0,1);r=r[m].clip(0,1);w=np.c_[1-s-r,s,r]; yy,xx=Y[m],X[m]; ic=(w[:,0]>=0); yy,xx,w=yy[ic],xx[ic],w[ic]; P[yy,xx]=w@Pt[t]; N[yy,xx]=w@Nt[t]; M[yy,xx]=True
        if E is not None: E[yy,xx]=w@Et[t]
    return P,N,E,M
def doldur(a,M):
    i=nd.distance_transform_edt(~M,return_distances=False,return_indices=True); return a[i[0],i[1]]
_G=np.random.default_rng(12345).random((64,64,64)).astype(np.float32)
def gur(P,f,tohum=0):
    """0-1 değer gürültüsü"""
    q=np.asarray(P)*f+tohum*17.31+100; i=np.floor(q).astype(int); t=q-i; t=t*t*(3-2*t); i&=63; j=(i+1)&63; a=lambda x,y,z:_G[x,y,z]; x,y,z=i[...,0],i[...,1],i[...,2]; X,Y,Z=j[...,0],j[...,1],j[...,2]; u,v,w=t[...,0],t[...,1],t[...,2]
    return ((a(x,y,z)*(1-u)+a(X,y,z)*u)*(1-v)+(a(x,Y,z)*(1-u)+a(X,Y,z)*u)*v)*(1-w)+((a(x,y,Z)*(1-u)+a(X,y,Z)*u)*(1-v)+(a(x,Y,Z)*(1-u)+a(X,Y,Z)*u)*v)*w
def fbm(P,f,okt=4,tohum=0,k=.5):
    o=0;g=1;s=0
    for i in range(okt): o=o+gur(P,f*2.03**i,tohum+i)*g; s+=g; g*=k
    return o/s
def hucre(P,aralik,tohum=0,yuz=None,n=2):
    """hücre dokusu: rastgele noktalara uzaklıklar (d1, d2-d1, kimlik). yuz: noktaların saçılacağı yüzey örnekleri"""
    r=np.random.default_rng(tohum); src=P.reshape(-1,3) if yuz is None else yuz; q=src[r.permutation(len(src))[:200000]]; o=[]; g={}
    k=np.floor(q/aralik).astype(int); _,ix=np.unique(k,axis=0,return_index=True); o=q[ix]+r.normal(size=(len(ix),3))*aralik*.18; t=cKDTree(o); d,i=t.query(P.reshape(-1,3),k=n); s=P.shape[:-1]; return (d[:,0]/aralik).reshape(s),((d[:,1]-d[:,0])/aralik).reshape(s),i[:,0].reshape(s)
def renk(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])
def kar(a,b,w): 
    w=np.asarray(w); w=w[...,None] if np.ndim(w)==np.ndim(a)-1 or (np.ndim(a)==1 and np.ndim(w)>0) else w; return a*(1-w)+b*w
ss=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
def yakinAg(P,seg,sig=.35,nb=None):
    """seg: [(kemik no, a, b, yarıçap)] -> ağırlık; en yakın kemik parçasına göre yumuşak"""
    nb=nb or max(s[0] for s in seg)+1; D=np.full((len(P),nb),1e9)
    for b,a,c,r in seg:
        a,c=np.asarray(a,float),np.asarray(c,float); v=c-a; t=np.clip(((P-a)@v)/max(v@v,1e-9),0,1); D[:,b]=np.minimum(D[:,b],np.linalg.norm(P-(a+t[:,None]*v),axis=1)/r)
    m=D.min(1,keepdims=True); W=np.exp(-((D-m)/sig)**1.5*3); W*=W>.03; return W/W.sum(1,keepdims=True)
def yumusakW(W,F,n,tur=2):
    """ağırlığı komşularla yumuşatır"""
    from scipy.sparse import coo_matrix
    i=np.r_[F[:,0],F[:,1],F[:,2]]; j=np.r_[F[:,1],F[:,2],F[:,0]]; A_=coo_matrix((np.ones(len(i)*2),(np.r_[i,j],np.r_[j,i])),shape=(n,n)).tocsr(); g=np.maximum(np.asarray(A_.sum(1)),1)
    for _ in range(tur): W=.5*W+.5*(A_@W)/g
    return W/np.maximum(W.sum(1,keepdims=True),1e-9)
def kur(V,F,W,aci=62,isin=36,uz=.5):
    """yüzeyi açar, normal ve gölgeyi hesaplar -> ağ (yüksek ayrıntılı kaynaktan normal istenirse sonra değiştirilir)"""
    T,u=ac_uv(V,F,aci); ag=ayir(V,T,u,W); ag['n']=normal(ag['p'],ag['f'],ag['k']); ao=golge(ag['p'],ag['f'],ag['n'],isin,uz); n=len(ao); ag['ao']=ao; ag['x']=np.c_[ao*255,np.full(n,50),np.zeros(n),np.zeros(n)]; return ag
def resimYap(C,M): return Image.fromarray((doldur(C,M).clip(0,1)*255).round().astype('u1'))
def palet(im,ag,renkler):
    B=im.size[0]; a=np.array(im); D=nd.distance_transform_edt(np.pad(~maske(ag,B),1))[1:-1,1:-1]; uv=[]
    for c in renkler:
        y,x=np.unravel_index(D.argmax(),D.shape); q=int(min(10,max(2,D[y,x]*.7))); a[max(0,y-q):y+q+1,max(0,x-q):x+q+1]=(np.asarray(c)*255).clip(0,255); uv.append(((x+.5)/B,1-(y+.5)/B)); Y,X=np.ogrid[:B,:B]; D=np.minimum(D,np.maximum(abs(Y-y),abs(X-x))-q-2.)
    return Image.fromarray(a),uv
