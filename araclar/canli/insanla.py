# İnsan biçimli bir ağı Rocketbox bağlama duruşuna getirir; ortak hareketler (haller.k) böylece her bedende çalışır
import sys; sys.path.insert(0,'/tmp/y'); from yontu import *; from yontu import _ob,_al
import json,struct,io
_o=sys.stdout; sys.path.insert(0,'/home/user/rbx/py'); import ort as RB
KB=RB.B; KI=RB.IX; X0={b:np.asarray(v,float) for b,v in RB.X0.items()}; PAR=[-1,0,1,2,3,4,4,6,7,8,4,10,11,12,0,14,15,16,0,18,19,20]; RP=np.array([X0[b] for b in KB])
def glb(yol,hedef=60000):
    """tek ağlı, iskeletli glb -> P,F,U(köşe),W,adlar,p0,resimler"""
    b=open(yol,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); D=b[28+n:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); s=np.dtype(t).itemsize; r=np.ndarray((a['count'],k),t,D,o,(v.get('byteStride') or s*k,s))
        return r.astype(float)/({'u1':255,'<u2':65535,'i1':127,'<i2':32767}[t] if a.get('normalized') else 1) if t!='<u4' else r.astype(int)
    im=[Image.open(io.BytesIO(D[j['bufferViews'][i['bufferView']].get('byteOffset',0):][:j['bufferViews'][i['bufferView']]['byteLength']])) for i in j.get('images',[])]
    nd_=[(k,q) for k,q in enumerate(j['nodes']) if 'mesh' in q][0][1]; p=j['meshes'][nd_['mesh']]['primitives'][0]; A=p['attributes']; P=acc(A['POSITION']); F=acc(p['indices']).astype(int).reshape(-1,3); U=acc(A['TEXCOORD_0']); W=None;ad=[];p0=None
    if 'skin' in nd_:
        s=j['skins'][nd_['skin']]; ad=[j['nodes'][q]['name'] for q in s['joints']]; IB=acc(s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); p0=np.linalg.inv(IB)[:,:3,3]; W=np.zeros((len(P),len(ad))); J=acc(A['JOINTS_0']).astype(int); w=acc(A['WEIGHTS_0']); 
        for c in range(4): np.add.at(W,(np.arange(len(P)),J[:,c]),w[:,c])
    m=j['materials'][p['material']]; tx=lambda q:im[j['textures'][q['index']]['source']] if q else None; return dict(P=P,F=F,U=np.c_[U[:,0],1-U[:,1]],W=W,ad=ad,p0=p0,renk=tx(m['pbrMetallicRoughness'].get('baseColorTexture')),mr=tx(m['pbrMetallicRoughness'].get('metallicRoughnessTexture')),nor=tx(m.get('normalTexture')),anim=j.get('animations'))
def indir(g,hedef):
    """uv ve ağırlığı koruyarak seyreltir -> köşe başına uv'li üçgenler"""
    P,F,U=g['P'],g['F'],g['U']; q,ix,inv=np.unique(np.round(P,6),axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); F2=inv[F]; iyi=(F2[:,0]!=F2[:,1])&(F2[:,1]!=F2[:,2])&(F2[:,0]!=F2[:,2]); F2=F2[iyi]; UU=U[F[iyi]]
    me=bpy.data.meshes.new('d'); me.from_pydata(P[ix].tolist(),[],F2.tolist()); me.uv_layers.new(name='u').data.foreach_set('uv',UU.reshape(-1)); o=bpy.data.objects.new('d',me); bpy.context.scene.collection.objects.link(o); m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,hedef/len(F2)); m.use_collapse_triangulate=True
    dg=bpy.context.evaluated_depsgraph_get(); d=o.evaluated_get(dg).to_mesh(); d.calc_loop_triangles(); Pn=np.zeros(len(d.vertices)*3); d.vertices.foreach_get('co',Pn); T=np.zeros(len(d.loop_triangles)*3,int); d.loop_triangles.foreach_get('loops',T); L=np.zeros(len(d.loops),int); d.loops.foreach_get('vertex_index',L); uu=np.zeros(len(d.loops)*2); d.uv_layers[0].data.foreach_get('uv',uu); Pn=Pn.reshape(-1,3); bpy.data.objects.remove(o)
    dd,i=cKDTree(P[ix]).query(Pn,k=3); w=1/(dd+1e-6); W=(g['W'][ix][i]*w[...,None]).sum(1)/w.sum(1)[:,None] if g['W'] is not None else None; return Pn,L[T].reshape(-1,3),uu.reshape(-1,2)[T].reshape(-1,3,2),W
MIX={'Pelvis':'Hips','Spine':'Spine02','Spine1':'Spine01','Spine2':'Spine','Neck':'neck','Head':'Head'}
for a,b in(('L','Left'),('R','Right')): MIX.update({a+' Clavicle':b+'Shoulder',a+' UpperArm':b+'Arm',a+' Forearm':b+'ForeArm',a+' Hand':b+'Hand',a+' Thigh':b+'UpLeg',a+' Calf':b+'Leg',a+' Foot':b+'Foot',a+' Toe0':b+'ToeBase'})
def yay(a,b):
    a,b=bir(a),bir(b); c=np.cross(a,b); s=np.linalg.norm(c); return R.from_rotvec(c/(s+1e-12)*np.arctan2(s,a@b))
def poza(P,W,p0,duz=1.,uclar=None,ek=None,govde=True):
    """P,W (nv,22), p0 (22,3) kendi duruşu -> Rocketbox yönlerine getirilmiş P, p0. uclar: el ve ayak uç noktaları"""
    q=[R.identity()]*22; ç={}; yon_={}
    for y in 'LR':
        for a,c in((' Clavicle',' UpperArm'),(' UpperArm',' Forearm'),(' Forearm',' Hand'),(' Thigh',' Calf'),(' Calf',' Foot'),(' Foot',' Toe0')): yon_[y+a]=(p0[KI[y+c]]-p0[KI[y+a]],X0[y+c]-X0[y+a])
        yon_[y+' Hand']=((uclar or {}).get(y+' Hand',p0[KI[y+' Hand']]-p0[KI[y+' Forearm']]),X0[y+' Finger2']-X0[y+' Hand'])
    if govde:
        for a,c in(('Pelvis','Spine2'),('Spine','Spine2'),('Spine1','Spine2'),('Spine2','Neck'),('Neck','Head')): yon_[a]=(p0[KI[c]]-p0[KI[a]],X0[c]-X0[a])
        yon_['Pelvis']=(p0[KI['Spine2']]-p0[0],X0['Spine2']-X0['Pelvis'])
    for i,b in enumerate(KB):
        if b in yon_ and not(b.endswith('Clavicle')): 
            s,h=yon_[b]; k=yay(s,h); q[i]=R.from_rotvec(k.as_rotvec()*duz)
        elif PAR[i]>=0: q[i]=q[PAR[i]] if not b.endswith('Clavicle') else q[KI['Spine2']]
        if ek and b in ek: q[i]=R.from_rotvec(np.radians(ek[b]))*q[i]
    if not govde:
        for b in('Pelvis','Spine','Spine1','Spine2','Neck','Head'): q[KI[b]]=R.identity()
    for y in 'LR': # ayak: yalnız yana dönüş, taban düz kalır
        i=KI[y+' Foot']; s,h=yon_[y+' Foot']; a=np.arctan2(h[0],h[2])-np.arctan2(s[0],s[2]); q[i]=R.from_rotvec([0,a,0]); q[KI[y+' Toe0']]=q[i]
    n=np.zeros((22,3)); n[0]=p0[0]
    for i in range(1,22): n[i]=n[PAR[i]]+q[PAR[i]].apply(p0[i]-p0[PAR[i]])
    M=np.stack([x.as_matrix() for x in q]); V=np.einsum('nb,bij,nj->ni',W,M,P)+W@(n-np.einsum('bij,bj->bi',M,p0)); return V,n,q
def al22(W,ad,M=MIX):
    o=np.zeros((len(W),22)); ters={v:k for k,v in M.items()}
    for i,a in enumerate(ad): o[:,KI[ters.get(a) or ('Head' if 'head' in a.lower() else 'Pelvis')]]+=W[:,i]
    return o/np.maximum(o.sum(1,keepdims=True),1e-9)
KALCA=RP[0,1]-RP[KI['L Foot'],1]
def bitir(k,ag,n,im,**h):
    """bitmiş ağı yazar: yer sıfırlanır, adım ölçeği kalça yüksekliğinden"""
    y0=ag['p'][:,1].min() if h.pop('yere',True) else 0; ag['p']=ag['p']-[0,y0,0]; n=n-[0,y0,0]; kat=h.pop('kat',None) or (n[0,1]-n[KI['L Foot'],1])/KALCA; H=dict(insan=1,kat=round(float(kat),4),bas=KI['Head'],yuz=[0,.09*float(kat),.08*float(kat)],uz=dict(boyun=[4,5],govde=[1,2,3]),ayakSay=2); H.update(h); yaz(k,ag,KB,PAR,n,{},im,kay=[],**H)
def kabart(im,nor,B,guc=.8):
    """normal haritasındaki girintiyi renge işler; oyunun ince kabartması renkten okunur"""
    a=np.asarray(im.convert('RGB').resize((B,B),Image.LANCZOS),float)/255; n=np.asarray(nor.convert('RGB').resize((B,B),Image.LANCZOS),float)/127.5-1; kiv=nd.gaussian_filter(np.gradient(n[...,0],axis=1)-np.gradient(n[...,1],axis=0),1.2)*0; z=np.clip(n[...,2],0,1); s=1-guc*(1-z)*1.5; return np.clip(a*s[...,None],0,1)
def agyap(Pn,F,U,W,isin=26,uz=.5):
    ag=ayir(Pn,F,U,W); ag['n']=normal(ag['p'],ag['f'],np.unique(np.round(ag['p'],5),axis=0,return_inverse=True)[1].reshape(-1)); ao=golge(ag['p'],ag['f'],ag['n'],isin,uz); n=len(ao); ag['ao']=ao; ag['x']=np.c_[ao*255,np.full(n,50),np.zeros(n),np.zeros(n)]; return ag
def renkli(im,ag): # köşedeki renk
    a=np.asarray(im,float); B=a.shape[0]; u=np.clip((ag['u']*[B,-B]+[0,B]).astype(int),0,B-1); return a[u[:,1],u[:,0]]
def tutus(n,kat,y='R',bas=.085):
    """silah çerçevesi: köken avuç, sütunlar (parmak yönü, silah yönü, avuç dışı)"""
    t=X0[y+' Finger1']-X0[y+' Finger4']; f=bir(X0[y+' Finger2']-X0[y+' Hand']); t=bir(t-f*(t@f)); w=np.cross(f,t); return n[KI[y+' Hand']]+f*bas*kat,np.stack([f,t,w],1)
def takili(V,n,kat,y='R',bas=.085,egim=0.): 
    o,M=tutus(n,kat,y,bas); 
    if egim: M=M@R.from_euler('z',egim,degrees=True).as_matrix()
    return np.asarray(V)@M.T+o
def yuzde(ag0,q,no=None): j=np.argmin(((ag0['p']-np.asarray(q))**2).sum(1)); return ag0['p'][j],ag0['n'][j],ag0['w'][j]
def dikenler(ag,ag0,merkez,sac,ade,boy,kal,uv,x=(235,110,0,0),yon=(0,.6,-.3),r=None,seg=7,keskin=False,kris=False,duz=.5):
    r=r or np.random.default_rng(1)
    for i in range(ade):
        p,no,w=yuzde(ag0,merkez+r.normal(size=3)*sac); dy=bir(no*duz+np.asarray(yon)+r.normal(size=3)*.18); b=boy*r.uniform(.55,1.2)
        if kris: V,F=kristal(p-dy*b*.12,p+dy*b,kal*r.uniform(.7,1.25),6,i+7); ag=ekle(ag,V,F,uv[r.integers(len(uv))] if isinstance(uv,list) else uv,w,x,True)
        else: V,F=boru(egri(p-dy*b*.15,p+dy*b,no*b*.12,7),np.linspace(1,.04,7)**.85*kal,seg); ag=ekle(ag,V,F,uv,w,x)
    return ag
def irilt(P,W,p0,o):
    """o: {kemik: kat}: uzvu kendi ekseni çevresinde kalınlaştırır"""
    V=np.zeros_like(P); SON={**{i:c for c,i in enumerate(PAR) if i>=0}}
    SON[KI['Neck']]=KI['Head']
    for i,b in enumerate(KB):
        k=o.get(b,o.get(b[2:],1.)) if b[1]==' ' else o.get(b,1.); a=p0[i]; e=bir(p0[SON[i]]-a) if i in SON and not b.endswith(('Hand','Toe0','Head')) else np.zeros(3); q=P-a; y=(q@e)[:,None]*e; V+=W[:,i:i+1]*(a+y+(q-y)*k)
    return V
