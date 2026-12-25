import json,struct
for f in('insects-butterflies','insects-bees','insects-dragonflies','insects'):
    try: b=open('/tmp/kay/animaJS/assets/%s.glb'%f,'rb').read()
    except Exception: continue
    n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); print(f,len(b),[(s.get('name'),[j['nodes'][i]['name'] for i in s['nodes']][:3]) for s in j['scenes']][:12])
