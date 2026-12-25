import json,struct,sys,io
from PIL import Image
for f in sys.argv[1:]:
    b=open('/tmp/kay/rbmid/'+f+'.mid.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); D=b[28+n:]; print(f,j.get('extensionsUsed'))
    for m in j['meshes']:
        for p in m['primitives']:
            q=j['materials'][p['material']]; t=q.get('pbrMetallicRoughness',{}).get('baseColorTexture'); t2=None
            if t is not None: x=j['textures'][t['index']]; s=x.get('source',x.get('extensions',{}).get('EXT_texture_webp',{}).get('source')); im=j['images'][s]; v=j['bufferViews'][im['bufferView']]; o=v.get('byteOffset',0); I=Image.open(io.BytesIO(D[o:o+v['byteLength']])); t2=(im.get('name'),I.size,I.mode); I.convert('RGB').resize((400,400)).save(f"/tmp/y/t_{im.get('name','x')}.png")
            print('  ',m.get('name'),q.get('name'),q.get('alphaMode'),'tri',j['accessors'][p['indices']]['count']//3,t2,list(p['attributes']))
