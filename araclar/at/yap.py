import sys; sys.path.insert(0,'/tmp/w/at')
import numpy as np, bpy, math, os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from dae import *
S=.43; TM=np.array([[1,0,0],[0,0,1],[0,-1,0]],float); rng=np.random.RandomState(7)
m=mesh(A+'meshes/skeletal/horse.dae'); g=list(m['G'].values())[0]; c=list(m['C'].values())[0]
V=(np.c_[g['V'],np.ones(len(g['V']))]@c['B'].T)[:,:3]@TM.T*S; mat,inp,ix,vc=g['P'][0]; F=ix[:,[i[2] for i in inp if i[0]=='VERTEX'][0]].reshape(-1,3); T=[i for i in inp if i[0]=='TEXCOORD'][0]; UV=g['src'][T[1]][ix[:,T[2]]][:,:2]
J=c['J']; nod=m['nod']; ad2={n['sid'] or n['ad']:n for n in nod.values()}; 
def bnod(j): return next(n for n in nod.values() if j in (n['sid'],n['ad']))
use=[i for i in range(len(J)) if c['W'][:,i].sum()>.01]; ek=[n for n in ('Horse_Tail_10','prop_rider') ]
KEM=[J[i] for i in use]; W=c['W'][:,use]; W/=W.sum(1,keepdims=True)
def bpos(j): return (TM@bnod(j)['W'][:3,3])*S
BAS=np.array([bpos(j) for j in KEM])
def bl(ad,V,F,UV,W,lv):
    me=bpy.data.meshes.new(ad); me.from_pydata(V.tolist(),[],F.tolist()); u=me.uv_layers.new(name='u'); 
    li=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',li); u.data.foreach_set('uv',UV.astype('f4').ravel()); o=bpy.data.objects.new(ad,me); bpy.context.scene.collection.objects.link(o)
    for i in range(W.shape[1]):
        vg=o.vertex_groups.new(name=str(i)); 
        for v in np.nonzero(W[:,i]>1e-4)[0]: vg.add([int(v)],float(W[v,i]),'REPLACE')
    md=o.modifiers.new('s','SUBSURF'); md.levels=lv; md.render_levels=lv; md.uv_smooth='PRESERVE_BOUNDARIES'
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); q=e.to_mesh(); n=len(q.vertices); P=np.empty(n*3); q.vertices.foreach_get('co',P); P=P.reshape(-1,3); q.calc_loop_triangles(); lt=np.array([list(t.loops) for t in q.loop_triangles]); lv_=np.empty(len(q.loops),int); q.loops.foreach_get('vertex_index',lv_); uu=np.empty(len(q.loops)*2); q.uv_layers[0].data.foreach_get('uv',uu); uu=uu.reshape(-1,2); Wn=np.zeros((n,W.shape[1]))
    for v in q.vertices:
        for gr in v.groups: Wn[v.index,gr.group]=gr.weight
    Wn/=np.maximum(Wn.sum(1,keepdims=True),1e-9); return P,lt,lv_,uu,Wn
P,LT,LV,U,Wn=bl('at',V,F,UV,W,2); FF=LV[LT]
def nrm(P,F):
    a=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); N=np.zeros_like(P); [np.add.at(N,F[:,k],a) for k in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
Nn=nrm(P,FF); key,inv=np.unique(np.c_[LV,np.round(U*4096)],axis=0,return_inverse=True); inv=inv.ravel(); vi=key[:,0].astype(int); U1=np.zeros((len(key),2)); U1[inv]=U; Fb=inv[LT]
bvh=BVHTree.FromPolygons([Vector(p) for p in P],FF.tolist())
print('govde',len(vi),len(Fb),P.min(0).round(2),P.max(0).round(2))
for j in ('Horse_Head','Horse_Neck','Horse_Neck_1','Horse_Neck_2','Horse_Spine','Horse_Spine_1','Horse_Spine_2','prop_rider','Horse_Tail_base'): print(j,bpos(j).round(3))
from scipy.spatial import cKDTree
agac=cKDTree(P)
def agr(X,k=6):
    d,i=agac.query(X,k); w=1/(d+.004)**2; w/=w.sum(1,keepdims=True); return (Wn[i]*w[...,None]).sum(1)
np.savez('/tmp/w/at/govde.npz',P=P,FF=FF,N=Nn,vi=vi,U=U1,Fb=Fb,W=Wn,KEM=np.array(KEM),BAS=BAS)
