import bpy,sys
bpy.ops.wm.open_mainfile(filepath='/tmp/kay/oga/opengameart-3d-art-24/forest-monster/forest-monster_0/forest-monster-final.blend',load_ui=False,use_scripts=False)
for o in bpy.data.objects: print(o.type,o.name,len(o.data.vertices) if o.type=='MESH' else (len(o.data.bones) if o.type=='ARMATURE' else ''),[m.type for m in o.modifiers],[round(x,2) for x in o.dimensions],[m.name for m in o.data.materials] if o.type=='MESH' else '')
for o in bpy.data.objects:
    if o.type=='ARMATURE': print([(b.name,b.parent.name if b.parent else None) for b in o.data.bones])
print([(a.name,tuple(a.frame_range)) for a in bpy.data.actions]); print([(i.name,tuple(i.size),i.filepath) for i in bpy.data.images])
