import bpy,sys
for a in sys.argv[sys.argv.index('--')+1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=a)
    print('==',a)
    for o in bpy.data.objects:
        if o.type=='MESH':print(o.name,len(o.data.vertices),len(o.data.polygons),[m.name for m in o.data.materials],len(o.data.shape_keys.key_blocks) if o.data.shape_keys else 0,tuple(round(x,2) for x in o.dimensions))
        elif o.type=='ARMATURE':print(o.name,len(o.data.bones),[(b.name,tuple(round(x,2) for x in o.matrix_world@b.head_local)) for b in o.data.bones if not any(k in b.name for k in('Finger','Eye','Lip','Mouth','Brow','Jaw','Cheek','Nose','Tongue','Chin'))])
    for i in bpy.data.images:print(i.name,tuple(i.size))
