# Rocketbox avatarı -> parçalar (baş, beden, saç kartı): konum, uv, 22 kemik ağırlığı, resim
import sys; sys.path.insert(0,'/tmp/y'); from insanla import *
def avatar(ad):
    b=open('/tmp/y/rb/'+ad+'.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); D=b[28+n:]; nod=j['nodes']
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); s=np.dtype(t).itemsize; r=np.ndarray((a['count'],k),t,D,o,(v.get('byteStride') or s*k,s)).astype(float)
        return r/{'u1':255,'<u2':65535,'i1':127,'<i2':32767}[t] if a.get('normalized') else r
    M={}
    def gez(i,U):
        q=nod[i]; L=np.eye(4)
        if 'matrix' in q: L=np.array(q['matrix'],float).reshape(4,4).T
        else:
            L[:3,:3]=R.from_quat(q.get('rotation',[0,0,0,1])).as_matrix()*np.array(q.get('scale',[1,1,1])); L[:3,3]=q.get('translation',[0,0,0])
        M[i]=U@L; [gez(c,M[i]) for c in q.get('children',[])]
    [gez(i,np.eye(4)) for i in j['scenes'][0]['nodes']]; Y=[];K={}
    for q in nod:
        if 'mesh' not in q or 'skin' not in q: continue
        s=j['skins'][q['skin']]; IB=acc(s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); JM=np.stack([M[i]@IB[c] for c,i in enumerate(s['joints'])]); ad_=[nod[i]['name'].replace('Bip01 ','').replace('_',' ') for i in s['joints']]
        for i in s['joints']: K[nod[i]['name'].replace('Bip01 ','').replace('_',' ')]=M[i][:3,3]
        ust={}; 
        for i in range(len(nod)):
            for c in nod[i].get('children',[]): ust[c]=i
        hed=[]
        for i in s['joints']:
            while i is not None and nod[i].get('name','').replace('Bip01 ','').replace('_',' ') not in KI: i=ust.get(i)
            hed.append(KI[nod[i]['name'].replace('Bip01 ','').replace('_',' ')] if i is not None else 0)
        hed=np.array(hed)
        for p in j['meshes'][q['mesh']]['primitives']:
            A=p['attributes']; P=acc(A['POSITION']); Jx=acc(A['JOINTS_0']).astype(int); w=acc(A['WEIGHTS_0']); w/=w.sum(1,keepdims=True); Ph=np.c_[P,np.ones(len(P))]; V=np.einsum('nk,nkij,nj->ni',w,JM[Jx],Ph)[:,:3]; W=np.zeros((len(P),22)); 
            for c in range(4): np.add.at(W,(np.arange(len(P)),hed[Jx[:,c]]),w[:,c])
            q_=j['materials'][p['material']]; x=j['textures'][q_['pbrMetallicRoughness']['baseColorTexture']['index']]; im=j['images'][x.get('source',x.get('extensions',{}).get('EXT_texture_webp',{}).get('source'))]; v=j['bufferViews'][im['bufferView']]; o=v.get('byteOffset',0); U=acc(A['TEXCOORD_0']); tt=q_['pbrMetallicRoughness']['baseColorTexture'].get('extensions',{}).get('KHR_texture_transform')
            if tt: U=U*tt.get('scale',[1,1])+tt.get('offset',[0,0])
            Y.append(dict(ad=q_['name'],p=V,u=np.c_[U[:,0],1-U[:,1]],w=W,f=acc(p['indices']).astype(int).reshape(-1,3),im=Image.open(io.BytesIO(D[o:o+v['byteLength']])),alfa=q_.get('alphaMode')=='BLEND'))
    return Y,np.array([K[b] for b in KB]),K
if __name__=='__main__':
    for a in sys.argv[1:]:
        Y,p0,K=avatar(a); print(a,[(y['ad'],len(y['p']),y['p'].min(0).round(2).tolist(),y['p'].max(0).round(2).tolist()) for y in Y]); print('duruş farkı',np.abs(p0-RP).max().round(3), 'pelvis',p0[0].round(3),RP[0].round(3),'kol',(p0[KI['L Hand']]-p0[KI['L UpperArm']]).round(2),(RP[KI['L Hand']]-RP[KI['L UpperArm']]).round(2))
