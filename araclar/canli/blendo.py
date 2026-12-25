# .blend/.glb/.fbx kaynaklarından ağ, ağırlık ve hareket okuma
import sys; sys.path.insert(0,'/tmp/y'); from ortak3 import *; from sekil3 import *
import mathutils
Z2Y=np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1]],float)
def ac(f):
    if f.endswith('.blend'): bpy.ops.wm.open_mainfile(filepath=f)
    else:
        temizle(); (bpy.ops.import_scene.fbx if f.lower().endswith('fbx') else bpy.ops.import_scene.gltf)(filepath=f)
def np4(M): return np.array(M,float)
def ver(agac,ad): return bpy.data.objects[ad]
def atlas(L,B):
    """L: resimler; kare ızgara (1,2x2) -> resim, [(ofs,ölçek)]"""
    n=1 if len(L)==1 else 2; S=Image.new('RGB',(B,B)); o=[]
    for i,m in enumerate(L):
        x,y=i%n,i//n; q=B//n; S.paste(m.convert('RGB').resize((q,q),Image.LANCZOS),(x*q,y*q)); o.append((np.array([x/n,1-(y+1)/n]),1/n))
    return S,o
def ag_oku(adlar,arm,resimler,B=1024,uv=None,kat=0,cev=np.eye(4),poz=None):
    """adlar: [ağ adı]; resimler: {malzeme adı: PIL}; -> ağ (dünya, Y yukarı), kemik adları"""
    A=bpy.data.objects[arm] if arm else None; X=cev@Z2Y; J=[b.name for b in A.data.bones] if A else ['kok']; RL=list(resimler); S,yer=atlas([resimler[r] for r in RL],B); P=[];F=[];U=[];W=[];kk=[];n=0
    for a in adlar:
        o=bpy.data.objects[a]; me=o.data; 
        for m in list(o.modifiers):
            if m.type=='ARMATURE': m.show_viewport=False
        o.hide_viewport=False; o.hide_set(False)
        if kat: m=o.modifiers.new('s','SUBSURF'); m.levels=kat; m.uv_smooth='PRESERVE_CORNERS'
        dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); d=e.to_mesh(preserve_all_data_layers=True,depsgraph=dg); d.calc_loop_triangles(); M=X@np4(o.matrix_world); nv=len(d.vertices); p=np.zeros(nv*3); d.vertices.foreach_get('co',p); p=np.c_[p.reshape(-1,3),np.ones(nv)]@M.T
        T=np.zeros(len(d.loop_triangles)*3,int); d.loop_triangles.foreach_get('loops',T); L=np.zeros(len(d.loops),int); d.loops.foreach_get('vertex_index',L); mi=np.zeros(len(d.loop_triangles),int); d.loop_triangles.foreach_get('material_index',mi); u=np.zeros(len(d.loops)*2); (d.uv_layers[uv] if uv else d.uv_layers[0]).data.foreach_get('uv',u); u=u.reshape(-1,2)[T].reshape(-1,3,2)
        w=np.zeros((nv,len(J))); vg=[g.name for g in o.vertex_groups]
        for v in d.vertices:
            for g in v.groups:
                if g.group<len(vg) and vg[g.group] in J: w[v.index,J.index(vg[g.group])]=g.weight
        if not A: w[:,0]=1
        elif o.parent_type=='BONE': w[:]=0; w[:,J.index(o.parent_bone)]=1
        w/=np.maximum(w.sum(1,keepdims=True),1e-9); u=u-np.floor(u.min(1,keepdims=True)+1e-6)*(np.abs(u).max()>1.01)
        for i,mm in enumerate(d.materials):
            nm=mm.name if mm else ''; q=RL.index(nm) if nm in RL else 0; s=mi==i; u[s]=u[s]*yer[q][1]+yer[q][0]
        f=L[T].reshape(-1,3); f=f if np.linalg.det(M[:3,:3])>0 else f[:,::-1]; u=u if np.linalg.det(M[:3,:3])>0 else u[:,::-1]
        P.append(p[:,:3]);F.append(f+n);U.append(u);W.append(w);kk.append(np.full(nv,len(kk))); n+=nv; e.to_mesh_clear()
    return np.concatenate(P),np.concatenate(F),np.concatenate(U),np.concatenate(W),J,S,np.concatenate(kk)
def iskelet(arm,J,W,cev,s,o):
    """kullanılan kemikler; konum = s*(X p)+o"""
    A=bpy.data.objects[arm]; X=np.diag([s,s,s,1.])@cev@Z2Y; X[:3,3]+=o; bn=A.data.bones; kul=[j for j in J if W[:,J.index(j)].max()>.02]
    par0=lambda j:(lambda p:None if p is None else (p.name if p.name in kul else par0(p.name)))(bn[j].parent); sira=[]
    kok=[j for j in kul if par0(j) is None]
    if len(kok)>1:
        # tek kök: hepsini taşıyan ata eklenir
        p=bn[kok[0]].parent; ata=[]; 
        while p: ata.append(p.name); p=p.parent
        ort=[a for a in ata if all(any(q.name==a for q in bn[k].parent_recursive) for k in kok)]
        if ort: kul.insert(0,ort[0])
        else: kul.insert(0,'__kok')
    def pr(j):
        if j=='__kok': return None
        p=bn[j].parent
        while p and p.name not in kul: p=p.parent
        return p.name if p else ('__kok' if '__kok' in kul and j!='__kok' else None)
    while len(sira)<len(kul):
        for j in kul:
            if j not in sira and (pr(j) is None or pr(j) in sira): sira.append(j)
    M0={j:(X@np4(A.matrix_world)@np4(bn[j].matrix_local) if j!='__kok' else X) for j in sira}; p0=np.array([M0[j][:3,3] for j in sira]); par=[sira.index(pr(j)) if pr(j) else -1 for j in sira]
    w=np.zeros((len(W),len(sira))); 
    for i,j in enumerate(sira):
        if j in J: w[:,i]=W[:,J.index(j)]
    return dict(J=sira,par=par,p0=p0,X=X,M0=M0,arm=arm,W=w/np.maximum(w.sum(1,keepdims=True),1e-9))
def kayit(d,act,bas=None,son=None,fps=None,adim=1,nla=False):
    A=bpy.data.objects[d['arm']]; sc=bpy.context.scene; fps=fps or sc.render.fps
    if A.animation_data is None: A.animation_data_create()
    a=bpy.data.actions[act]; A.animation_data.use_nla=False; A.animation_data.action=a
    try: A.animation_data.action_slot=a.slots[0]
    except Exception: pass
    b0,b1=a.frame_range; b0=bas if bas is not None else b0; b1=son if son is not None else b1; fr=np.arange(b0,b1+.01,adim); nb=len(d['J']); Q=np.zeros((len(fr),nb,4)); G=np.zeros((len(fr),nb,3)); Mi={j:np.linalg.inv(m) for j,m in d['M0'].items()}
    for i,f in enumerate(fr):
        sc.frame_set(int(f),subframe=float(f%1)); W=d['X']@np4(A.matrix_world)
        for b,j in enumerate(d['J']):
            if j=='__kok': Q[i,b,3]=1; G[i,b]=d['p0'][b]; continue
            D=W@np4(A.pose.bones[j].matrix)@Mi[j]; m=D[:3,:3]; u,_,v=np.linalg.svd(m); r=u@v; r=r if np.linalg.det(r)>0 else -r; Q[i,b]=R.from_matrix(r).as_quat(); G[i,b]=m@d['p0'][b]+D[:3,3]
    r=d['par'].index(-1); P=G[:,r]-d['p0'][r]; return (fr[-1]-fr[0])/fps,0.,Q,P,G
def klipBirlestir(d,H,ayak=(),hiz={},esik=.012):
    kay,Ks=kaymaBul([(c[2],c[4]) for c in H.values()],d['p0'],d['par'],esik); o={}
    for (a,c),K in zip(H.items(),Ks):
        v=hiz.get(a) or (ayakHiz(c,d['p0'],d['par'],[d['J'].index(x) for x in ayak]) if a[:3] in('yur','kos') and ayak else 0); o[a]=(c[0],v,c[2],np.c_[c[3],K.reshape(len(K),-1)])
    return o,kay
def bresim(ad):
    i=bpy.data.images[ad]; f=bpy.path.abspath(i.filepath)
    if os.path.exists(f): return Image.open(f)
    w,h=i.size; a=np.zeros(w*h*4,np.float32); i.pixels.foreach_get(a); return Image.fromarray((a.reshape(h,w,4)[::-1,:,:3]*255).clip(0,255).astype('u1'))
