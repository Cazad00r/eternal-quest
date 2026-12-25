import bpy,sys,glob,numpy as np
for a in sys.argv[1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True); f=glob.glob('/tmp/rbh/r/Assets/Animals/%s/Export/*.fbx'%a)[0]; bpy.ops.import_scene.fbx(filepath=f); print('##',a)
    for o in bpy.data.objects:
        if o.type=='MESH': me=o.data; v=np.array([o.matrix_world@x.co for x in me.vertices]); print(o.name,len(me.vertices),len(me.polygons),v.min(0).round(3),v.max(0).round(3),[m.name for m in me.materials],len(o.vertex_groups),me.shape_keys and len(me.shape_keys.key_blocks))
        elif o.type=='ARMATURE': print('ARM',len(o.data.bones),[(b.name.replace(a,''),(o.matrix_world@b.head_local).to_tuple(2)) for b in o.data.bones][:60])
    print([ (x.name,x.frame_range[:]) for x in bpy.data.actions])
