import bpy,sys,os,numpy as np,time
from mathutils import Matrix
B=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','L Toe0','R Thigh','R Calf','R Foot','R Toe0']
C=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
i,n=int(sys.argv[-2]),int(sys.argv[-1])
L=sorted(os.listdir('/home/user/rbx/fbx'))[i::n]
for f in L:
    ad=f[:-4]; o='/home/user/rbx/npz/'+ad+'.npz'
    if os.path.exists(o): continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try: bpy.ops.import_scene.fbx(filepath='/home/user/rbx/fbx/'+f)
    except Exception as e: print('HATA',ad,e); continue
    ar=[x for x in bpy.data.objects if x.type=='ARMATURE']
    if not ar: print('iskelet yok',ad,[ (x.name,x.type) for x in bpy.data.objects][:8]); continue
    a=ar[0]; act=a.animation_data.action if a.animation_data else None
    if not act: print('eylem yok',ad); continue
    s,e=map(int,act.frame_range); sc=bpy.context.scene; Q=[];P=[];X=[]
    pb=[a.pose.bones.get('Bip01 '+b) for b in B]
    if None in pb: print('kemik eksik',ad,[b for b,p in zip(B,pb) if p is None])
    for t in range(s,e+1):
        sc.frame_set(t); M=a.matrix_world
        W=[C@M@p.matrix if p else Matrix() for p in pb]
        Q.append([w.to_quaternion() for w in W]); X.append([w.to_translation() for w in W])
    R=[(C@a.matrix_world@p.bone.matrix_local).to_quaternion() if p else (1,0,0,0) for p in pb]
    np.savez(o,q=np.array(Q,dtype=np.float32),x=np.array(X,dtype=np.float32),r=np.array(R,dtype=np.float32),fps=sc.render.fps)
    print(ad,s,e,sc.render.fps,flush=True)
