# Zırh ve giysi üretim takımı: bedenin çevresine oturan levha, kordon, perçin, kumaş
import bpy, numpy as np, math
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.ndimage import gaussian_filter, maximum_filter, gaussian_filter1d
D=math.radians
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)

class Beden:
    """Avatarı yükler, kahraman oranına getirir, bölge bölge ışın atılabilir hâle koyar"""
    def __init__(s,yol,oran,govde=None):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=yol)
        for o in list(bpy.data.objects):
            if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
        s.arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
        s.ob=[o for o in bpy.data.objects if o.type=='MESH']
        for o in s.ob:
            if o.data.shape_keys: o.shape_key_clear()
            m=o.matrix_world.copy(); o.parent=None; o.matrix_world=m
        bpy.context.view_layer.update()
        for o in s.ob:
            o.data.transform(o.matrix_world); o.matrix_world.identity()
        s.arm.data.transform(s.arm.matrix_world); s.arm.matrix_world.identity()
        s.arm.animation_data_clear()
        for a in list(bpy.data.actions): bpy.data.actions.remove(a)
        if govde: s.govde_al(govde)
        s.oranla(oran); s.topla()
    def govde_al(s,yol):
        """başka avatarın bedenini bu iskelete oturtur; kafa kendi kafası kalır"""
        eski=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=yol); yeni=[o for o in bpy.data.objects if o not in eski]
        arm=[o for o in yeni if o.type=='ARMATURE'][0]; HA={x.name:np.array(x.head_local) for x in s.arm.data.bones}; mw=arm.matrix_world.copy(); HB={x.name:np.array(mw@x.head_local) for x in arm.data.bones}
        for o in list(s.ob):
            if 'static' in o.name: s.ob.remove(o); bpy.data.objects.remove(o)
        for o in yeni:
            if o.type=='MESH' and 'static' in o.name:
                m=o.matrix_world.copy(); o.parent=None; o.data.transform(m); o.matrix_world.identity(); gn={g.index:g.name for g in o.vertex_groups}
                for v in o.data.vertices:
                    q=np.zeros(3);w=0; c=np.array(v.co)
                    for g in v.groups:
                        n=gn[g.group]; q+=g.weight*(c-HB[n]+HA[n]); w+=g.weight
                    v.co=Vector(q/w)
                o.modifiers.clear(); s.ob.append(o)
        for o in yeni:
            if o not in s.ob: bpy.data.objects.remove(o)
    def oranla(s,oran):
        bones=s.arm.data.bones; par={b.name:(b.parent.name if b.parent else None) for b in bones}
        H={b.name:np.array(b.head_local) for b in bones}
        def ol(n): 
            for k,v in oran.items():
                if n==k or (k.endswith('*') and n.startswith(k[:-1])): return np.array(v,float)
            return np.ones(3)
        # her kemik için kendi dünyasında eksen ölçeği (x,y,z); çocuk başı ebeveynin ölçeğiyle taşınır
        Sc={n:ol(n) for n in H}; N={}
        def yer(n):
            if n in N: return N[n]
            p=par[n]
            N[n]=H[n]*1.0 if p is None else yer(p)+Sc[p]*(H[n]-H[p])
            return N[n]
        for n in H: yer(n)
        s.kay={n:(H[n],Sc[n],N[n]) for n in H}
        alt=1e9
        for o in s.ob:
            me=o.data; P=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); Q=np.zeros_like(P); W=np.zeros(len(P))
            gn={g.index:g.name for g in o.vertex_groups}
            for v in me.vertices:
                for g in v.groups:
                    n=gn[g.group]
                    if n in N and g.weight>0:
                        Q[v.index]+=g.weight*(N[n]+Sc[n]*(P[v.index]-H[n])); W[v.index]+=g.weight
            Q=np.where(W[:,None]>1e-6,Q/np.maximum(W,1e-6)[:,None],P); alt=min(alt,Q[:,2].min())
            me.vertices.foreach_set('co',Q.ravel()); o['_']=1
        bpy.context.view_layer.objects.active=s.arm; bpy.ops.object.mode_set(mode='EDIT')
        for e in s.arm.data.edit_bones: e.use_connect=False
        for e in s.arm.data.edit_bones:
            t=np.array(e.tail)-np.array(e.head); e.head=Vector(N[e.name]-[0,0,alt]); e.tail=e.head+Vector(t)
        bpy.ops.object.mode_set(mode='OBJECT')
        for o in s.ob:
            for v in o.data.vertices: v.co.z-=alt
            o.data.update()
        s.B={b.name.replace('Bip01 ',''):np.array(b.head_local) for b in s.arm.data.bones}
    def topla(s):
        s.V=[];s.F=[];s.W=[];s.kf=[]; s.gad=[b.name for b in s.arm.data.bones]; ix={n:i for i,n in enumerate(s.gad)}; b0=0
        for o in s.ob:
            me=o.data; gn={g.index:g.name for g in o.vertex_groups}
            Wm=np.zeros((len(me.vertices),len(s.gad)))
            for v in me.vertices:
                for g in v.groups:
                    if gn[g.group] in ix: Wm[v.index,ix[gn[g.group]]]=g.weight
            s.V+= [tuple(v.co) for v in me.vertices]; s.W.append(Wm)
            for p in me.polygons:
                sac=me.materials[p.material_index].name.endswith('opacity')
                s.F.append(tuple(b0+i for i in p.vertices)); s.kf.append((o.name,p.index,sac))
            b0+=len(me.vertices)
        s.W=np.concatenate(s.W); s.W/=np.maximum(s.W.sum(1,keepdims=True),1e-9); s.Vn=np.array(s.V); s.dom=s.W.argmax(1); s.ix=ix
    def bolge(s,adlar,sac=False):
        T={i for n,i in s.ix.items() if any(n=='Bip01 '+a or (a.endswith('*') and n.startswith('Bip01 '+a[:-1])) for a in adlar)}
        F=[f for f,k in zip(s.F,s.kf) if s.dom[f[0]] in T and (sac or not k[2])]
        return BVHTree.FromPolygons(s.V,F)
    def agirlik(s,P,yum=0):
        if not hasattr(s,'tum'): 
            s.tF=[f for f,k in zip(s.F,s.kf) if not k[2]]; s.tum=BVHTree.FromPolygons(s.V,s.tF)
        O=np.zeros((len(P),len(s.gad)))
        for i,p in enumerate(P):
            co,n,fi,d=s.tum.find_nearest(Vector(p)); f=s.tF[fi]; dd=np.array([np.linalg.norm(s.Vn[k]-np.array(co)) for k in f]); w=1/(dd+1e-4); w/=w.sum(); O[i]=(s.W[list(f)]*w[:,None]).sum(0)
        return O

class Saha:
    """Bir eksen çevresinde bedenin dış yüzü: r(u,t). u=0 ön, + yön dışa/sola"""
    def __init__(s,bvh,eksen,on,rmax=.35,nu=120,nt=80,yum=(2.5,3),mx=3):
        E=np.array(eksen,float); s.E=E; L=np.linalg.norm(np.diff(E,axis=0),axis=1); s.T=np.r_[0,np.cumsum(L)]; s.L=s.T[-1]; s.T/=s.L
        ax=nrm(E[-1]-E[0]); e1=np.array(on,float); e1=nrm(e1-ax*e1.dot(ax)); s.ax=ax; s.e1=e1; s.e2=np.cross(ax,e1) ; s.nu=nu; s.nt=nt
        R=np.full((nt,nu),np.nan)
        for j in range(nt):
            c=s.c(np.array([j/(nt-1)]))[0]
            for i in range(nu):
                a=2*math.pi*i/nu; d=s.e1*math.cos(a)+s.e2*math.sin(a)
                h=bvh.ray_cast(Vector(c+d*rmax),Vector(-d),rmax)
                if h[0] is not None: R[j,i]=rmax-h[3]
        for j in range(nt):
            r=R[j]; k=~np.isnan(r)
            if k.sum()>3: ii=np.arange(nu); R[j]=np.interp(ii,np.r_[ii[k]-nu,ii[k],ii[k]+nu],np.r_[r[k],r[k],r[k]])
        for i in range(nu):
            r=R[:,i]; k=~np.isnan(r); R[:,i]=np.interp(np.arange(nt),np.arange(nt)[k],r[k])
        s.ham=R; md=['nearest','wrap']
        s.R=gaussian_filter(maximum_filter(R,size=mx,mode=md),(yum[1],yum[0]),mode=md)
    def c(s,t): 
        t=np.asarray(t,float); return np.stack([np.interp(t,s.T,s.E[:,k]) for k in range(3)],-1)+np.where(t[...,None]>1,(t[...,None]-1)*s.L,0)*s.ax+np.where(t[...,None]<0,t[...,None]*s.L,0)*s.ax
    def r(s,u,t):
        x=(np.asarray(u)/(2*math.pi)*s.nu)%s.nu; y=np.clip(np.asarray(t)*(s.nt-1),0,s.nt-1.001); i=np.floor(x).astype(int); j=np.floor(y).astype(int); fx=x-i; fy=y-j; i2=(i+1)%s.nu; R=s.R
        return (R[j,i%s.nu]*(1-fx)+R[j,i2]*fx)*(1-fy)+(R[j+1,i%s.nu]*(1-fx)+R[j+1,i2]*fx)*fy
    def p(s,u,t,off=0,carp=1):
        u,t=np.broadcast_arrays(np.asarray(u,float),np.asarray(t,float)); r=s.r(u,t)*carp+off
        return s.c(t)+r[...,None]*(np.cos(u)[...,None]*s.e1+np.sin(u)[...,None]*s.e2)

class Kit:
    def __init__(s,beden): s.b=beden; s.par=[]
    # ---- ham parça: V,F,uv(m),asinma, malzeme, ağırlık kuralı
    def ekle(s,V,F,UV,A,mat,kemik=None,ad='',grup='zirh',yum=0,aynala=False):
        s.par.append(dict(V=np.asarray(V,float),F=F,UV=np.asarray(UV,float),A=np.asarray(A,float),mat=mat,kemik=kemik,ad=ad,grup=grup,yum=yum)); 
        if aynala: s.ayna(s.par[-1])
        return s.par[-1]
    def eldiven(s,mat,sis=.0016,taraf='LR'):
        """beden elinden eldiven çıkarır"""
        b=s.b; s.sil=set(s.sil)
        for y in taraf:
            T={i for n,i in b.ix.items() if n.startswith(f'Bip01 {y} Hand') or n.startswith(f'Bip01 {y} Finger')}; F=[];ix={};V=[];W=[]
            for f,k in zip(b.F,b.kf):
                if b.dom[f[0]] in T and not k[2]:
                    s.sil.add((k[0],k[1])); g_=[]
                    for i in f:
                        key=tuple(np.round(b.Vn[i],5))
                        if key not in ix: ix[key]=len(V); V.append(b.Vn[i]); W.append(b.W[i])
                        g_.append(ix[key])
                    if len(set(g_))==len(g_): F.append(tuple(g_))
            V=np.array(V); me=bpy.data.meshes.new('e'); me.from_pydata(V.tolist(),[],F); me.update(); N=np.empty(len(V)*3); me.vertex_normals.foreach_get('vector',N); N=N.reshape(-1,3); bpy.data.meshes.remove(me)
            h=b.B[f'{y} Hand']; e=nrm(b.B[f'{y} Finger2']-h); a=nrm(np.cross(e,b.B[f'{y} Finger4']-b.B[f'{y} Finger1'])); c=np.cross(e,a); d=V-h
            p=s.ekle(V+N*sis,F,np.stack([d.dot(c)+.6*d.dot(a),d.dot(e)],-1),np.zeros(len(V)),mat,None,'eldiven'+y); p['W']=np.array(W)
    def bedenden(s,adlar,kos,mat,sis,uvf,sil=True,yum=0,ad='alt',grup='zirh',kat=None):
        """beden yüzlerinden kumaş/zincir çıkarır"""
        b=s.b; s.sil=set(s.sil); T={i for n,i in b.ix.items() if any(n=='Bip01 '+a or (a.endswith('*') and n.startswith('Bip01 '+a[:-1])) for a in adlar)}; F=[];ix={};V=[];W=[]
        for f,k in zip(b.F,b.kf):
            if b.dom[f[0]] in T and not k[2] and kos(b.Vn[list(f)].mean(0)):
                if sil: s.sil.add((k[0],k[1]))
                g_=[]
                for i in f:
                    key=tuple(np.round(b.Vn[i],4))
                    if key not in ix: ix[key]=len(V); V.append(b.Vn[i]); W.append(b.W[i])
                    g_.append(ix[key])
                if len(set(g_))==len(g_): F.append(tuple(g_))
        # kopuk küçük parçaları at (askı, bağcık)
        ata=list(range(len(V)))
        def kk(x):
            while ata[x]!=x: ata[x]=ata[ata[x]]; x=ata[x]
            return x
        for f in F:
            for i in f[1:]: ata[kk(i)]=kk(f[0])
        from collections import Counter
        sy=Counter(kk(f[0]) for f in F); F=[f for f in F if sy[kk(f[0])]>.12*len(F)]
        V=np.array(V)
        kom=[set() for _ in V]
        for f in F:
            for i in range(len(f)): kom[f[i]].add(f[i-1]); kom[f[i-1]].add(f[i])
        for _ in range(yum): V=V*.5+.5*np.array([V[list(c)].mean(0) if len(c)>3 else V[i] for i,c in enumerate(kom)])
        me=bpy.data.meshes.new('e'); me.from_pydata(V.tolist(),[],F); me.update(); N=np.empty(len(V)*3); me.vertex_normals.foreach_get('vector',N); N=N.reshape(-1,3); bpy.data.meshes.remove(me)
        p=s.ekle(V+N*(sis(V)[:,None] if callable(sis) else sis),F,uvf(V),np.zeros(len(V)),mat,None,ad,grup); p['W']=np.array(W); return p
    def kumas_sim(s,P,sabit,carp,kare=60,sert=8,agir=.35,kal=.006,surt=8,hiz=(0,0,0),dik=None):
        """P (m,n,3) ızgarasını kumaş gibi düşürür. sabit: bool ızgara, carp: çarpışma parçaları"""
        m,n=P.shape[:2]; sc=bpy.context.scene; me=bpy.data.meshes.new('kum'); me.from_pydata(P.reshape(-1,3).tolist(),[],s.izgara(m,n)); me.update(); o=bpy.data.objects.new('kum',me); sc.collection.objects.link(o)
        g_=o.vertex_groups.new(name='pin'); g_.add([int(i) for i in np.where(sabit.ravel())[0]],1,'REPLACE')
        cs=[]
        for V,F in carp:
            mc=bpy.data.meshes.new('c'); mc.from_pydata(np.asarray(V).tolist(),[],F); c=bpy.data.objects.new('c',mc); sc.collection.objects.link(c); c.modifiers.new('c','COLLISION'); c.collision.thickness_outer=kal; c.collision.cloth_friction=surt; cs.append(c)
        md=o.modifiers.new('k','CLOTH'); st=md.settings; st.quality=6; st.mass=agir; st.tension_stiffness=st.compression_stiffness=25; st.shear_stiffness=8; st.bending_stiffness=sert; st.vertex_group_mass='pin'; st.air_damping=2.5; md.collision_settings.distance_min=kal; md.collision_settings.use_self_collision=False; md.point_cache.frame_end=kare+2; sc.frame_end=kare+2
        if dik is not None: st.use_dynamic_mesh=False
        for f in range(1,kare+1): sc.frame_set(f)
        ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); Q=np.empty(m*n*3); ev.data.vertices.foreach_get('co',Q); Q=Q.reshape(m,n,3).copy()
        for c in cs+[o]: bpy.data.objects.remove(c)
        sc.frame_set(1); return Q
    def carpisma(s,adlar=None,haric=()):
        return [(p['V'],p['F']) for p in s.par if len(p['F'])>150 and (adlar is None or any(p['ad'].startswith(a) for a in adlar)) and not any(p['ad'].startswith(a) for a in haric)]
    def tutus(s,y='R'):
        b=s.b; h=b.B[f'{y} Hand']; e=nrm(b.B[f'{y} Finger2']-h); a=nrm(np.cross(e,b.B[f'{y} Finger4']-b.B[f'{y} Finger1'])); up=np.array([0,0,1.]); dis=np.array([1. if y=='L' else -1.,0,.6])
        if a.dot(dis)<0: a=-a
        c=nrm(b.B[f'{y} Finger1']-b.B[f'{y} Finger4']); return h,e,a,nrm(c-e*c.dot(e))   # bilek, parmak yönü, el sırtı, başparmak yönü
    def ayna(s,p):
        q=dict(p); q['V']=p['V']*[-1,1,1]; q['F']=[f[::-1] for f in p['F']]; q['ad']=p['ad']+'_r'
        if p['kemik']: q['kemik']={(k.replace('L ','R ',1) if k.startswith('L ') else k):v for k,v in p['kemik'].items()}
        if 'sim' in p: q['sim']=None
        s.par.append(q); return q
    @staticmethod
    def izgara(nv,nu,kapali=False,ters=False):
        F=[]; m=nu if kapali else nu-1
        for j in range(nv-1):
            for i in range(m):
                a=j*nu+i;b=j*nu+(i+1)%nu;c=b+nu;d=a+nu; F.append((a,b,c,d) if not ters else (d,c,b,a))
        return F
    @staticmethod
    def dik(P,dis,kapali=False):
        if kapali: du=np.roll(P,-1,1)-np.roll(P,1,1)
        else: du=np.gradient(P,axis=1)
        dv=np.gradient(P,axis=0); n=nrm(np.cross(du,dv)); 
        # işaret: dışa bakan
        sg=np.sign((n*dis).sum(-1).mean()) or 1
        return n*sg,sg
    def levha(s,P,dis,mat,kal=.003,kapali=False,kemik=None,ad='',grup='zirh',kenar=None,percin=None,aynala=False,asin=1.,dalga=0,yum=0,uvkat=1.,lip=.0):
        """P (nv,nu,3) dış yüz ızgarası. dis: dışa yön (…,3). kenar: dict(mat,en,yuk,taraf='tbsr') percin: dict(mat,r,ara,ic,taraf)"""
        nv,nu=P.shape[:2]; n,sg=s.dik(P,dis,kapali); 
        lu=np.linalg.norm(np.diff(P,axis=1),axis=-1); lv=np.linalg.norm(np.diff(P,axis=0),axis=-1)
        U=np.concatenate([np.zeros((nv,1)),np.cumsum(lu,1)],1); U-=U[:,nu//2:nu//2+1]; Vv=np.concatenate([np.zeros((1,nu)),np.cumsum(lv,0)],0); Vv=Vv*.5+Vv.mean(1,keepdims=True)*.5
        # kenara uzaklık -> aşınma
        du=np.minimum(U-U[:,:1],U[:,-1:]-U) if not kapali else np.full((nv,nu),9.); dv=np.minimum(Vv-Vv[:1],Vv[-1:]-Vv); d=np.minimum(du,dv); A=np.exp(-d/.006)*asin
        if lip:  # kenarı hafif dışa kıvır
            P=P+n*(np.exp(-(d/.008)**2)*lip)[...,None]
        ic=P-n*kal; ters=sg<0
        VV=[P.reshape(-1,3)]; UVV=[np.stack([U,Vv],-1).reshape(-1,2)]; AA=[A.ravel()]; F=s.izgara(nv,nu,kapali,ters)
        if kal>0:
            # kenar halkası
            if kapali: B=[[(0,i) for i in range(nu)],[(nv-1,i) for i in range(nu)][::-1]]
            else: B=[[(0,i) for i in range(nu)]+[(j,nu-1) for j in range(1,nv)]+[(nv-1,i) for i in range(nu-2,-1,-1)]+[(j,0) for j in range(nv-2,0,-1)]]
            for b in B:
                J=np.array(b); p=P[J[:,0],J[:,1]]; q=ic[J[:,0],J[:,1]]; m=len(b); tn=nrm(np.roll(p,-1,0)-np.roll(p,1,0)); nn=n[J[:,0],J[:,1]]; o=nrm(np.cross(tn,nn)); mer=P.reshape(-1,3).mean(0)
                if kapali: o=np.tile(nrm((P[0]-P[1]).mean(0) if b[0][0]==0 else (P[-1]-P[-2]).mean(0)),(m,1))
                elif ((p-mer)*o).sum()<0: o=-o
                hal=[p,p-nn*kal*.25+o*kal*.35,q+nn*kal*.25+o*kal*.35,q]; b0=sum(map(len,VV)); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
                for k,h in enumerate(hal): VV.append(h); UVV.append(np.stack([u,np.full(m,k*kal)],-1)); AA.append(np.full(m,1.*asin))
                for k in range(3):
                    for i in range(m):
                        a=b0+k*m+i;c=b0+k*m+(i+1)%m; f=(a,c,c+m,a+m)
                        pp=[np.concatenate(VV)[x] for x in ()]
                        F.append(f)
                # yön düzelt
                AV=np.concatenate(VV); f=F[-m*3+m+m//3]; fn=np.cross(AV[f[1]]-AV[f[0]],AV[f[2]]-AV[f[0]])
                if fn.dot(o[(m//3)])<0: F[-m*3:]=[g[::-1] for g in F[-m*3:]]
        ret=s.ekle(np.concatenate(VV),F,np.concatenate(UVV)*uvkat,np.concatenate(AA),mat,kemik,ad,grup,yum)
        ret['P']=P; ret['n']=n
        ek=[]
        def cizgi(tr,ic_):
            g=lambda j,i:(P[j,i],n[j,i])
            if tr=='t': j=nv-1; return P[j]*(1-ic_)+P[j-1]*ic_,n[j]
            if tr=='b': return P[0]*(1-ic_)+P[1]*ic_,n[0]
            if tr=='s': return P[:,0]*(1-ic_)+P[:,1]*ic_,n[:,0]
            if tr=='r': return P[:,-1]*(1-ic_)+P[:,-2]*ic_,n[:,-1]
        if kenar:
            for tr in kenar.get('taraf','tbsr'):
                l,m=cizgi(tr,.0); ek.append(s.kordon(l,m,kenar.get('en',.007),kenar.get('yuk',.0035),kenar.get('mat','pirinc'),kapali and tr in 'tb',kemik,ad+'_k'+tr,grup,ic=kenar.get('ic',.6),yum=yum))
        if percin:
            for tr in percin.get('taraf','tb'):
                l,m=cizgi(tr,0); ek.append(s.percinle(l,m,percin.get('r',.0035),percin.get('ara',.04),percin.get('mat','pirinc'),kemik,ad+'_p'+tr,grup,ic=percin.get('ic',.014),mer=P.reshape(-1,3).mean(0),kapali=kapali))
        if aynala:
            for q in [ret]+[e for e in ek if e]: s.ayna(q)
        ret['ek']=ek; return ret
    def kordon(s,L,N,en,yuk,mat,kapali=False,kemik=None,ad='',grup='zirh',ic=0.,kes=6,yum=0):
        """çizgi boyunca yarım yuvarlak şerit"""
        L=np.asarray(L,float); N=nrm(np.asarray(N,float)); m=len(L)
        tn=nrm(np.roll(L,-1,0)-np.roll(L,1,0)) if kapali else nrm(np.gradient(L,axis=0)); sd=nrm(np.cross(tn,N)); a=np.linspace(-.15*math.pi,1.15*math.pi,kes+1)
        V=np.stack([L+sd*(math.cos(x)*en*.5)+N*(math.sin(x)*yuk) for x in a],0); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]
        UV=np.stack([np.tile(u,(kes+1,1)),np.tile((np.arange(kes+1)*en*.3)[:,None],(1,m))],-1); F=s.izgara(kes+1,m,kapali)
        f=F[len(F)//2]; W=V.reshape(-1,3); k=(kes//2)*m+m//2; f=(k,k+1,k+1+m,k+m) if kes>1 else F[0]; fn=np.cross(W[f[1]]-W[f[0]],W[f[2]]-W[f[0]])
        if fn.dot(N[m//2])<0: F=[g[::-1] for g in F]
        AA=np.tile((np.sin(a)**4*.6)[:,None],(1,m)).ravel()
        return s.ekle(W,F,UV.reshape(-1,2),AA,mat,kemik,ad,grup,yum)
    def boru(s,L,R,mat,kes=10,kemik=None,ad='',grup='zirh',aynala=False,uc=True,N=None,ezik=1.,burgu=0):
        """yol boyunca yuvarlak kesit; R yarıçap dizisi"""
        L=np.asarray(L,float); m=len(L); R=np.broadcast_to(np.asarray(R,float),(m,)); tn=nrm(np.gradient(L,axis=0)); r=np.array(N if N is not None else ([0,0,1] if abs(tn[0][2])<.9 else [0,1,0]),float); X=[];Y=[]
        for t in tn: x=nrm(r-t*r.dot(t)); X.append(x);Y.append(np.cross(t,x)); r=x
        X=np.array(X);Y=np.array(Y); a=np.linspace(0,2*math.pi,kes,endpoint=False); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]
        V=np.stack([L+(X*math.cos(x)*ezik+Y*math.sin(x))*R[:,None] for x in a],1); A2=np.linspace(0,1,kes); UV=np.stack([np.tile(a*R.mean(),(m,1)),np.tile(u[:,None],(1,kes))],-1)
        F=s.izgara(m,kes,True); W=V.reshape(-1,3).tolist(); UV=UV.reshape(-1,2).tolist()
        if uc:
            for j,sg in((0,1),(m-1,0)):
                k=len(W); W.append(L[j].tolist()); UV.append([0,float(u[j])])
                for i in range(kes): 
                    a_=j*kes+i;b_=j*kes+(i+1)%kes; F.append((k,b_,a_) if sg else (k,a_,b_))
        return s.ekle(W,F,UV,np.zeros(len(W)),mat,kemik,ad,grup,aynala=aynala)
    def percinle(s,L,N,r,ara,mat,kemik,ad,grup,ic=0,mer=None,kapali=False):
        L=np.asarray(L,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; n=max(2,int(d[-1]/ara)); q=(np.arange(n)+.5)/n*d[-1]
        P=np.stack([np.interp(q,d,L[:,k]) for k in range(3)],-1); Nn=nrm(np.stack([np.interp(q,d,N[:,k]) for k in range(3)],-1)); tn=nrm(np.stack([np.interp(q,d,np.gradient(L,axis=0)[:,k]) for k in range(3)],-1)); o=np.cross(tn,Nn)
        o*=np.sign(((mer-P)*o).sum(-1,keepdims=True)); P=P+o*ic
        return s.kubbe(P,Nn,r,mat,kemik,ad,grup)
    def kubbe(s,P,N,r,mat,kemik=None,ad='',grup='zirh',yuk=.7,k=7,aynala=False):
        V=[];F=[];UV=[]
        for p,n in zip(np.atleast_2d(P),np.atleast_2d(N)):
            n=nrm(np.asarray(n,float)); x=nrm(np.cross(n,[.3,.2,.9])); y=np.cross(n,x); b=len(V)
            for el in(0,.6,1.1):
                for i in range(k): a=2*math.pi*i/k; V.append(p+(x*math.cos(a)+y*math.sin(a))*r*math.cos(el)+n*r*yuk*math.sin(el)); UV.append((math.cos(a)*r,math.sin(a)*r))
            V.append(p+n*r*yuk); UV.append((0,0))
            for j in range(2):
                for i in range(k): F.append((b+j*k+i,b+j*k+(i+1)%k,b+(j+1)*k+(i+1)%k,b+(j+1)*k+i))
            for i in range(k): F.append((b+2*k+i,b+2*k+(i+1)%k,b+3*k))
        return s.ekle(V,F,UV,np.full(len(V),.35),mat,kemik,ad,grup,aynala=aynala)
    # ---- Blender nesnesi
    def ag(s,p,ad=None):
        me=bpy.data.meshes.new(ad or p['ad']); me.from_pydata(p['V'].tolist(),[],p['F']); me.update(); return me
    def bitir(s,ek_engel=(),isin=40,uzak=.22):
        """AO hesapla, ağırlıkla, kemiklere bağla, malzeme+grup başına tek nesne yap"""
        b=s.b; TV=[];TF=[];o0=0
        for p in s.par:
            TV.append(p['V']); TF+=[tuple(o0+i for i in f) for f in p['F']]; o0+=len(p['V'])
        for f,k in zip(b.F,b.kf):
            if not k[2] and (k[0],k[1]) not in s.sil: TF.append(tuple(o0+i for i in f))
        AV=np.concatenate(TV+[b.Vn]); agac=BVHTree.FromPolygons(AV.tolist(),TF)
        s.agac=agac
        rs=np.random.RandomState(3); h=(np.arange(isin)+.5)/isin; ph=np.arange(isin)*2.39996; cz=np.sqrt(1-h); sn=np.sqrt(h)
        def ao(V,N):
            O=np.empty(len(V))
            for i,(p,n) in enumerate(zip(V,N)):
                x=nrm(np.cross(n,[.31,.17,.93])); y=np.cross(n,x); t=0; q=Vector(p+n*.0015)
                for k in range(isin):
                    d=n*cz[k]+(x*math.cos(ph[k])+y*math.sin(ph[k]))*sn[k]; hh=agac.ray_cast(q,Vector(d),uzak)
                    if hh[0] is not None: t+=1-(hh[3]/uzak)*.75
                O[i]=1-t/isin
            return O
        gr={}
        for p in s.par:
            me=s.ag(p,'t'); N=np.empty(len(me.vertices)*3); me.vertex_normals.foreach_get('vector',N); N=N.reshape(-1,3); p['N']=N; p['ao']=ao(p['V'],N); bpy.data.meshes.remove(me)
            if p['kemik']:
                W=np.zeros((len(p['V']),len(b.gad)))
                for k,v in p['kemik'].items(): W[:,b.ix['Bip01 '+k]]=v
            elif 'W' in p: W=p['W']
            else: W=b.agirlik(p['V'])
            p['Wg']=W/np.maximum(W.sum(1,keepdims=True),1e-9); gr.setdefault((p['grup'],p['mat']),[]).append(p)
        s.nes=[]
        for (g,m),L in gr.items():
            V=np.concatenate([p['V'] for p in L]); F=[];o0=0
            for p in L: F+=[tuple(o0+i for i in f) for f in p['F']]; o0+=len(p['V'])
            me=bpy.data.meshes.new(f'{g}|{m}'); me.from_pydata(V.tolist(),[],F); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
            UV=np.concatenate([p['UV'] for p in L]); A=np.stack([np.concatenate([p['ao'] for p in L]),np.concatenate([p['A'] for p in L])],-1)
            li=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',li)
            for ad,X in(('UVMap',UV),('Bilgi',A)): l=me.uv_layers.new(name=ad); l.data.foreach_set('uv',X[li].ravel())
            ob=bpy.data.objects.new(f'{g}|{m}',me); bpy.context.scene.collection.objects.link(ob); mt=bpy.data.materials.get(m) or bpy.data.materials.new(m); me.materials.append(mt)
            W=np.concatenate([p['Wg'] for p in L]); vg=[ob.vertex_groups.new(name=n) for n in b.gad]
            tepe=np.argsort(-W,1)[:,:4]
            for i in range(len(W)):
                for k in tepe[i]:
                    if W[i,k]>.004: vg[k].add([i],float(W[i,k]),'REPLACE')
            md=ob.modifiers.new('a','ARMATURE'); md.object=b.arm; ob.parent=b.arm; s.nes.append(ob)
        # beden AO'su
        for o in b.ob:
            me=o.data; P=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); N=np.empty_like(P).ravel(); me.vertex_normals.foreach_get('vector',N); N=N.reshape(-1,3); a=ao(P,N)
            li=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',li); l=me.uv_layers.new(name='Bilgi'); l.data.foreach_set('uv',np.stack([a,np.zeros(len(a))],-1)[li].ravel())
            if not any(m.type=='ARMATURE' for m in o.modifiers): o.modifiers.new('a','ARMATURE').object=b.arm
            for m in o.modifiers:
                if m.type=='ARMATURE': m.object=b.arm
            o.parent=b.arm
    sil=set()
    def beden_sil(s,adlar,kos=None):
        """zırhın altında kalan beden yüzlerini sil"""
        b=s.b; s.sil=set(s.sil); T={i for n,i in b.ix.items() if any(n=='Bip01 '+a or (a.endswith('*') and n.startswith('Bip01 '+a[:-1])) for a in adlar)}
        for f,k in zip(b.F,b.kf):
            c=b.Vn[list(f)].mean(0)
            if b.dom[f[0]] in T and not k[2] and (kos is None or kos(c)): s.sil.add((k[0],k[1]))
    def beden_uygula(s):
        import bmesh
        for o in s.b.ob:
            K={i for n,i in s.sil if n==o.name}
            if not K: continue
            bm=bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.index in K],context='FACES'); bm.to_mesh(o.data); bm.free()
    def sac_onar(s):
        """saç dokusunda saydam yerlere saç rengini yayar (siyah kenar kalmasın)"""
        for im in bpy.data.images:
            if 'opacity_color' in im.name and im.size[0]:
                w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4); al=a[...,3]; m=(al>.5).astype(np.float32); C=a[...,:3].copy(); t=C*m[...,None]
                for sg in(3,10,40):
                    W=gaussian_filter(m,sg); B=np.stack([gaussian_filter(t[...,k],sg) for k in range(3)],-1)/np.maximum(W,1e-6)[...,None]; f=(m<.5)&(W>.02)&(C.sum(-1)<.06+9*(sg==3)); C[f]=B[f]
                a[...,:3]=C; im.pixels.foreach_set(a.ravel()); im.update(); im.pack()
    def oyun(s,yol):
        """oyun için ham döküm: her parça ayrı, eksenler oyunun eksenlerine çevrilmiş (y yukarı, +z ileri, +x sol)"""
        import re,os
        b=s.b; KM=['Pelvis','Spine','Spine1','Spine2','Neck','Head']+[f'{y} {n}' for y in 'LR' for n in('Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot','Toe0')]+[f'{y} Finger{f}{e}' for y in 'LR' for f in range(5) for e in('','1','2')]
        par={x.name:(x.parent.name if x.parent else None) for x in b.arm.data.bones}; H=np.zeros((len(b.gad),len(KM)))
        for i,n in enumerate(b.gad):
            q=n
            while q and q.replace('Bip01 ','') not in KM: q=par[q]
            H[i,KM.index(q.replace('Bip01 ','')) if q else 0]=1
        cev=lambda V:np.stack([V[...,0],V[...,2],-V[...,1]],-1); D_={'kemik':np.array(KM),'bas':cev(np.array([b.B[n] for n in KM]))}; L=[]
        for i,p in enumerate(s.par):
            F=[]; 
            for f in p['F']: F+=[(f[0],f[j],f[j+1]) for j in range(1,len(f)-1)]
            F=np.array(F,int); V=p['V'];U=p['UV'].copy();N=p['N'];X=dict(V=V,N=N,U=U,A=np.clip(np.stack([p['ao'],p['A']],-1),0,1),W=p['Wg']@H)
            # kapalı halkalarda dikiş: son dilimin yatay ölçüsü tersine döner, orada köşeler çoğaltılır
            for ek_ in (0,1):
                u=X['U'][:,ek_]; du=u[F]; sp=du.max(1)-du.min(1); md=np.median(sp) if len(sp) else 0; kt=sp>max(.03,5*md)
                if md>0 and kt.any() and kt.mean()<.2:
                    ge=u.max()-u.min(); se=max(md,1e-3); yeni={}; F=F.copy(); ekle_=[]
                    for t in np.where(kt)[0]:
                        orta=(du[t].max()+du[t].min())/2
                        for c in range(3):
                            v=F[t,c]
                            if u[v]<orta:
                                if v not in yeni: yeni[v]=len(X['V'])+len(ekle_); ekle_.append(v)
                                F[t,c]=yeni[v]
                    L_=np.interp(1,[0,1],[0,ge+se]); 
                    for q in X:
                        e=X[q][ekle_].copy()
                        if q=='U': e[:,ek_]+=L_
                        X[q]=np.concatenate([X[q],e])
            D_[f'{i}V']=cev(X['V']).astype('f4');D_[f'{i}N']=cev(X['N']).astype('f4');D_[f'{i}U']=X['U'].astype('f4');D_[f'{i}A']=X['A'].astype('f4');D_[f'{i}W']=X['W'].astype('f4');D_[f'{i}F']=F.astype('i4'); L.append((p['ad'],p['mat'],p['grup']))
        D_['par']=np.array(L)
        # beden: kafa, saç ve açıkta kalan yerler
        M=[]; n=0
        for o in b.ob:
            me=o.data; sl={i for q,i in s.sil if q==o.name}; Wm=np.zeros((len(me.vertices),len(b.gad))); gn={g_.index:g_.name for g_ in o.vertex_groups}
            for v in me.vertices:
                for g_ in v.groups:
                    if gn[g_.group] in b.ix: Wm[v.index,b.ix[gn[g_.group]]]=g_.weight
            Wm/=np.maximum(Wm.sum(1,keepdims=True),1e-9); Wm=Wm@H; me.calc_loop_triangles(); uv=np.empty(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); ao=np.empty(len(me.loops)*2); me.uv_layers['Bilgi'].data.foreach_get('uv',ao); ao=ao.reshape(-1,2)[:,0]; P=np.array([v.co[:] for v in me.vertices]); cn=np.empty(len(me.loops)*3); me.corner_normals.foreach_get('vector',cn); cn=cn.reshape(-1,3)
            for mi,m in enumerate(me.materials):
                T=[t for t in me.loop_triangles if t.material_index==mi and t.polygon_index not in sl]
                if not T: continue
                li=np.array([t.loops[:] for t in T]).ravel(); vi=np.array([t.vertices[:] for t in T]).ravel(); X=np.concatenate([P[vi],cn[li],uv[li],ao[li,None]],1); _,ix,iv=np.unique(np.round(np.concatenate([X[:,:3],X[:,6:8],np.round(X[:,3:6],1)],1),5),axis=0,return_index=True,return_inverse=True); X=X[ix]
                D_[f'b{n}V']=cev(X[:,:3]).astype('f4');D_[f'b{n}N']=cev(X[:,3:6]).astype('f4');D_[f'b{n}U']=X[:,6:8].astype('f4');D_[f'b{n}A']=X[:,8].astype('f4');D_[f'b{n}W']=Wm[vi[ix]].astype('f4');D_[f'b{n}F']=iv.reshape(-1,3).astype('i4'); M.append((o.name,m.name)); n+=1
        D_['bed']=np.array(M); np.savez_compressed(yol,**D_); kl=os.path.dirname(yol)+'/r'; os.makedirs(kl,exist_ok=True)
        for im in bpy.data.images:
            if im.size[0]: im.filepath_raw=f'{kl}/{im.name}.png'; im.file_format='PNG'; im.save()
    def yaz(s,yol):
        s.sac_onar(); import os; os.makedirs('/tmp/km/oyun',exist_ok=True); s.oyun('/tmp/km/oyun/'+os.path.basename(yol)[:-4]+'.npz')
        if os.environ.get('YALNIZ'): return
        s.beden_uygula(); bpy.ops.object.select_all(action='SELECT')
        bpy.ops.export_scene.gltf(filepath=yol,export_format='GLB',export_yup=True,export_skins=True,export_morph=False,export_animations=False,export_apply=False,export_tangents=False,export_all_influences=False,export_image_format='WEBP',export_image_quality=88)
        t=sum(len(f)-2 for p in s.par for f in p['F']); print('ucgen',t,'nokta',sum(len(p['V']) for p in s.par))
