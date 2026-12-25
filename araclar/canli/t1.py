import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/tmp/kay/rbmid/Female_Adult_07.mid.glb')
for o in bpy.data.objects: print(o.name,o.type,o.matrix_world.to_translation(),len(o.data.vertices) if o.type=='MESH' else '')
a=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; print([(b.name,[round(x,2) for x in (a.matrix_world@b.head_local)]) for b in a.data.bones][:14]); print([ (i.name,i.size[:],i.channels) for i in bpy.data.images])
