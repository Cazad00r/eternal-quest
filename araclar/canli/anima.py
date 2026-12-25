# animaJS (MIT, Max Liebscher) türlerinin okunması: düğümler, köşe renkleri, varsa kemik verisi
import json,struct,numpy as np
def oku(dos,ad):
    b=open('/tmp/kay/animaJS/assets/'+dos+'.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]; nod=j['nodes']; ext=j.get('extensionsRequired',[])
    s=[s for s in j['scenes'] if (s.get('name') or nod[s['nodes'][0]]['name'])==ad][0]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride') or np.dtype(t).itemsize*k; 
        r=np.ndarray((a['count'],k),t,B,o,(st,np.dtype(t).itemsize)).astype(float)
        if a.get('normalized'): r/= {'i1':127,'u1':255,'<i2':32767,'<u2':65535}[t]
        return r
    out={}
    def gez(i,M):
        q=nod[i]; L=np.eye(4)
        if 'matrix' in q: L=np.array(q['matrix'],float).reshape(4,4).T
        else:
            from scipy.spatial.transform import Rotation as R
            if 'rotation' in q: L[:3,:3]=R.from_quat(q['rotation']).as_matrix()
            if 'scale' in q: L[:3,:3]=L[:3,:3]*np.array(q['scale'])
            if 'translation' in q: L[:3,3]=q['translation']
        W=M@L
        if 'mesh' in q:
            for p in j['meshes'][q['mesh']]['primitives']:
                A=p['attributes']; o=dict(p=acc(A['POSITION']),n=acc(A['NORMAL']),c=acc(A['COLOR_0'])[:,:3],f=acc(p['indices']).astype(int).reshape(-1,3) if 'indices' in p else None,M=W,ek=q.get('extras'),mat=j['materials'][p['material']].get('name') if 'material' in p else None,b=acc(A['_BONES']) if '_BONES' in A else None,w=acc(A['_BLEND']) if '_BLEND' in A else None)
                if o['f'] is None: o['f']=np.arange(len(o['p'])).reshape(-1,3)
                out[q['name']]=o
        for c in q.get('children',[]): gez(c,W)
    for i in s['nodes']: gez(i,np.eye(4))
    return out,ext,j
if __name__=='__main__':
    import sys
    o,e,j=oku(*sys.argv[1:3]); print(e, j.get('extras'))
    for k,v in o.items(): print(k,len(v['p']),len(v['f']),v['p'].min(0).round(3),v['p'].max(0).round(3),'M',v['M'][:3,3].round(3),'ek',v['ek'],v['mat'],None if v['b'] is None else (v['b'].max(),v['b'].shape))
