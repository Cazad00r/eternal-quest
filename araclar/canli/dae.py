import re,numpy as np,xml.etree.ElementTree as ET
A='/tmp/kay/Project_0AD/binaries/data/mods/public/art/'
def ns(e): return e.tag.split('}')[1]
def kok(p):
    r=ET.fromstring(open(p,'rb').read())
    for e in r.iter(): e.tag=e.tag.split('}')[-1]
    return r
fl=lambda s:np.array(s.split(),float)
def mesh(p):
    r=kok(p); out=[]; up=r.findtext('asset/up_axis')
    nod={}
    def gez(n,M,par):
        L=np.eye(4)
        for c in n:
            if c.tag=='matrix': L=L@fl(c.text).reshape(4,4)
            elif c.tag=='translate': T=np.eye(4);T[:3,3]=fl(c.text);L=L@T
            elif c.tag=='rotate':
                x=fl(c.text);a=np.radians(x[3]);u=x[:3];K=np.array([[0,-u[2],u[1]],[u[2],0,-u[0]],[-u[1],u[0],0]]);R=np.eye(4);R[:3,:3]=np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K;L=L@R
            elif c.tag=='scale': S=np.diag(list(fl(c.text))+[1.]);L=L@S
        W=M@L; nod[n.get('id')]=dict(ad=n.get('name'),sid=n.get('sid'),tip=n.get('type'),L=L,W=W,par=par,geo=[c.get('url')[1:] for c in n if c.tag in('instance_geometry','instance_controller')])
        for c in n:
            if c.tag=='node': gez(c,W,n.get('id'))
    for n in r.find('library_visual_scenes/visual_scene'): 
        if n.tag=='node': gez(n,np.eye(4),None)
    G={}
    for g in r.iter('geometry'):
        m=g.find('mesh'); src={s.get('id'):fl(s.find('float_array').text).reshape(-1,int(s.find('technique_common/accessor').get('stride','1'))) for s in m.findall('source')}; V={v.get('id'):v.find('input').get('source')[1:] for v in m.findall('vertices')}
        P=[]
        for t in list(m.findall('triangles'))+list(m.findall('polylist')):
            inp=[(i.get('semantic'),i.get('source')[1:],int(i.get('offset')),i.get('set')) for i in t.findall('input')]; st=max(i[2] for i in inp)+1; ix=np.array(t.findtext('p').split(),int).reshape(-1,st); vc=np.array(t.findtext('vcount').split(),int) if t.tag=='polylist' else np.full(len(ix)//3,3); P.append((t.get('material'),inp,ix,vc))
        vs=list(V.values())[0]; G[g.get('id')]=dict(V=src[vs],P=P,src=src)
    C={}
    for c in r.iter('controller'):
        s=c.find('skin'); 
        if s is None: continue
        S={}
        for q in s.findall('source'):
            f=q.find('float_array'); n=q.find('Name_array'); n=n if n is not None else q.find('IDREF_array'); S[q.get('id')]=n.text.split() if n is not None else fl(f.text)
        J=[i.get('source')[1:] for i in s.find('joints') if i.get('semantic')=='JOINT'][0]; I=[i.get('source')[1:] for i in s.find('joints') if i.get('semantic')=='INV_BIND_MATRIX'][0]; vw=s.find('vertex_weights'); W=[i.get('source')[1:] for i in vw.findall('input') if i.get('semantic')=='WEIGHT'][0]; vc=np.array(vw.findtext('vcount').split(),int); v=np.array(vw.findtext('v').split(),int).reshape(-1,2)
        w=np.zeros((len(vc),len(S[J]))); k=0
        for i,n in enumerate(vc):
            for a,b in v[k:k+n]: w[i,a]+=S[W][b]
            k+=n
        C[c.get('id')]=dict(geo=s.get('source')[1:],J=S[J],I=S[I].reshape(-1,4,4),W=w,B=fl(s.findtext('bind_shape_matrix')).reshape(4,4))
    return dict(nod=nod,G=G,C=C,up=up,unit=r.find('asset/unit').get('meter'))
def anim(p):
    r=kok(p); D={}
    for a in r.iter('animation'):
        ch=a.find('channel')
        if ch is None: continue
        src={s.get('id'):s for s in a.findall('source')}; sm=a.find('sampler'); I=[i.get('source')[1:] for i in sm if i.get('semantic')=='INPUT'][0]; O=[i.get('source')[1:] for i in sm if i.get('semantic')=='OUTPUT'][0]; D[ch.get('target')]=(fl(src[I].findtext('float_array')),fl(src[O].findtext('float_array')))
    return D,mesh(p)
if __name__=='__main__':
    import sys
    m=mesh(A+'meshes/skeletal/horse.dae'); print(m['up'],m['unit']); 
    for k,n in m['nod'].items(): print(k,n['ad'],n['tip'],n['par'],n['W'][:3,3].round(2), n['geo'] if n['tip']!='JOINT' else '')
    for k,c in m['C'].items(): print(k,c['geo'],len(c['J']),c['W'].shape,(c['W'].sum(0)>.01).sum())
    for k,g in m['G'].items(): print(k,g['V'].shape,g['V'].min(0),g['V'].max(0),[(q[0],len(q[3]),np.unique(q[3])) for q in g['P']])
