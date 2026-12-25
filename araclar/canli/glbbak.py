import json,struct,sys
for f in sys.argv[1:]:
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); T=sum(j['accessors'][p['indices']]['count']//3 for m in j.get('meshes',[]) for p in m['primitives'] if 'indices' in p)
    print(f.split('/')[-1],len(b)//1024,'KB tri',T,'skin',[len(s['joints']) for s in j.get('skins',[])],'anim',[a.get('name') for a in j.get('animations',[])][:12],'img',len(j.get('images',[])),[ (nn['name'] if 'name' in nn else '') for nn in [j['nodes'][q] for s in j.get('skins',[]) for q in s['joints']]][:60])
