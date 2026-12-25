import bpy,sys,os
for f in sys.argv[1:]:
    bpy.ops.wm.open_mainfile(filepath=f) if f.endswith('.blend') else (bpy.ops.wm.read_factory_settings(use_empty=True),bpy.ops.import_scene.fbx(filepath=f) if f.lower().endswith('fbx') else bpy.ops.import_scene.gltf(filepath=f))
    print('=====',f[-90:])
    for o in bpy.data.objects:
        if o.type=='MESH': print('  M',o.name,len(o.data.vertices),len(o.data.polygons),'uv',[u.name for u in o.data.uv_layers],'mod',[m.type for m in o.modifiers],'vg',len(o.vertex_groups),'mat',[m.name if m else None for m in o.data.materials],'dim',[round(x,2) for x in o.dimensions],'gizli',o.hide_render)
        if o.type=='ARMATURE': print('  A',o.name,len(o.data.bones),[b.name for b in o.data.bones][:60])
    print('  act',[(a.name,[round(x) for x in a.frame_range]) for a in bpy.data.actions])
    for i in bpy.data.images: print('  img',i.name,list(i.size),i.filepath, os.path.exists(bpy.path.abspath(i.filepath)) or bool(i.packed_file))
