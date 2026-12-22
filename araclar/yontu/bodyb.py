from bake import *
import numba as nb
J_=bm['joints']; BI={n:i for i,n in enumerate(BN)}; PAR={b['name']:b['parent'] for b in bm['bones']}
RB=['torso','head','armR','armL','foreR','foreL','legR','legL','shinR','shinL']
def rb(n):
    s='R' if n.endswith('.R') else 'L'; q=n.split('.')[0]
    if q.startswith(('finger','metacarpal','wrist','lowerarm')): return 'fore'+s
    if q.startswith(('upperarm','shoulder')): return 'arm'+s
    if q.startswith(('toe','foot','lowerleg')): return 'shin'+s
    if q.startswith('upperleg'): return 'leg'+s
    if q.startswith(('spine','root','pelvis','breast','clavicle')): return 'torso'
    return 'head'
def rot(ax,a):
    x,y,z=ax/np.linalg.norm(ax); c,s=np.cos(a),np.sin(a); C=1-c; return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def align(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); l=np.linalg.norm(v); return np.eye(3) if l<1e-8 else rot(v,np.arctan2(l,a@b))
def pose(P,grip=(1.15,1.45,.9),open_=False,S=S,out=0.):
    j=lambda n:P[J_[n]].mean(0); M={b:(np.eye(3),np.zeros(3)) for b in BN} # x' = R x + t
    ap=lambda T,x:T[0]@x+T[1]
    def about(R,c,T): return (R@T[0],R@(T[1]-c)+c) # T'yi c çevresinde R ile döndür
    dn=np.array([0,-1.,0])
    for s,sg in (('L',1),('R',-1)):
        gp=[b for b in BN if b.endswith('.'+s)]
        A=[b for b in gp if rb(b)=='arm'+s]; Fo=[b for b in gp if b.startswith('lowerarm')]; H=[b for b in gp if b.startswith(('wrist','finger','metacarpal'))]
        js,je,jw=j('upperarm01.'+s+'____head'),j('lowerarm01.'+s+'____head'),j('wrist.'+s+'____head'); R=align(je-js,dn+np.array([sg*out,0,0]))
        for b in A+Fo+H: M[b]=about(R,js,M[b])
        # omuz kemiği yarı döner ki omuz yumuşak kalsın
        hb='shoulder01.'+s; h=align(je-js,(je-js)/np.linalg.norm(je-js)*.45+dn*.55); M[hb]=about(h,js,(np.eye(3),np.zeros(3)))
        e2=ap(M[Fo[0]],je); w2=ap(M[H[0]],jw); R=align(w2-e2,dn+np.array([sg*out*.45,0,.10]))
        for b in Fo+H: M[b]=about(R,e2,M[b])
        # el: orta parmak kökü aşağı, avuç içe baksın
        w3=ap(M['wrist.'+s],jw); kn=lambda k:ap(M['wrist.'+s],j(f'finger{k}-1.{s}____head')); mid=(kn(3)+kn(4))/2; R=align(mid-w3,dn)
        for b in H: M[b]=about(R,w3,M[b])
        ac=kn(2)-kn(5); ac[1]=0; ang=np.arctan2(ac[0],ac[2]); R=rot(np.array([0,1.,0]),-ang) # işaret parmağı öne
        for b in H: M[b]=about(R,w3,M[b])
        for b in Fo: # ön kol burulması yarım
            pass
        # dönme bilek boyunca dağılsın
        R2=rot(np.array([0,1.,0]),-ang*.5); b='lowerarm02.'+s; M[b]=about(R2,w3,M[b])
        pal=np.array([-sg*1.,0,0])
        if not open_:
            for k in (2,3,4,5):
                for q,a in zip((1,2,3),grip):
                    b=f'finger{k}-{q}.{s}'; c=ap(M[b],j(b+'____head')); ax=np.cross(dn,pal); R=rot(ax,a*(1-.0*k))
                    for z in (range(q,4)): M[f'finger{k}-{z}.{s}']=about(R,c,M[f'finger{k}-{z}.{s}'])
            for q,a,ax in ((1,.35,np.array([0,0,1.])*-sg),(2,.55,None),(3,.6,None)):
                b=f'finger1-{q}.{s}'; c=ap(M[b],j(b+'____head')); tip=ap(M[b],j(b+'____tail')); d=tip-c
                if ax is None: tgt=np.array([-sg*.35,-.8,-.35]); ax_=np.cross(d,tgt)
                else: ax_=np.cross(d,np.array([-sg*1.,-.8,.1]))
                R=rot(ax_,a)
                for z in range(q,4): M[f'finger1-{z}.{s}']=about(R,c,M[f'finger1-{z}.{s}'])
        else:
            for k in (2,3,4,5):
                for q,a in zip((1,2,3),(.25,.3,.2)):
                    b=f'finger{k}-{q}.{s}'; c=ap(M[b],j(b+'____head')); R=rot(np.cross(dn,pal),a)
                    for z in range(q,4): M[f'finger{k}-{z}.{s}']=about(R,c,M[f'finger{k}-{z}.{s}'])
        # bacak
        Lg=[b for b in gp if rb(b)=='leg'+s]; Sh=[b for b in gp if b.startswith('lowerleg')]; Ft=[b for b in gp if b.startswith(('foot','toe'))]
        jh,jk,ja=j('upperleg01.'+s+'____head'),j('lowerleg01.'+s+'____head'),j('foot.'+s+'____head'); R=align(jk-jh,dn)
        for b in Lg+Sh+Ft: M[b]=about(R,jh,M[b])
        k2=ap(M[Sh[0]],jk); a2=ap(M[Ft[0]],ja); R=align(a2-k2,dn+np.array([0,0,-.02]))
        for b in Sh+Ft: M[b]=about(R,k2,M[b])
        a3=ap(M[Ft[0]],ja); tt=ap(M[Ft[0]],j('foot.'+s+'____tail'))-a3; # ayak düz bassın
        full=np.eye(3); f0=M[Ft[0]][0]; inv=f0.T
        for b in Ft: M[b]=about(rot(np.array([0,1.,0]),-sg*.06)@inv,a3,M[b])
    W=W_; Rm=np.stack([M[b][0] for b in BN]); tm_=np.stack([M[b][1] for b in BN]); Q=np.einsum('vb,bij,vj->vi',W[:len(P)],Rm,P)+W[:len(P)]@tm_
    jo={}
    for s in 'LR':
        jo['arm'+s]=ap(M['upperarm01.'+s],j('upperarm01.'+s+'____head')); jo['fore'+s]=ap(M['lowerarm01.'+s],j('lowerarm01.'+s+'____head')); jo['wrist'+s]=ap(M['wrist.'+s],j('wrist.'+s+'____head')); jo['leg'+s]=j('upperleg01.'+s+'____head'); jo['shin'+s]=ap(M['lowerleg01.'+s],j('lowerleg01.'+s+'____head')); jo['foot'+s]=ap(M['foot.'+s],j('foot.'+s+'____head'))
        ks=[ap(M[f'finger{k}-2.{s}'],j(f'finger{k}-2.{s}____head')) for k in (2,3,4,5)]; tp=[ap(M[f'finger{k}-3.{s}'],j(f'finger{k}-3.{s}____tail')) for k in (2,3,4,5)]; jo['fist'+s]=(np.mean(ks,0)+np.mean(tp,0))/2
    jo['floor']=Q[:13380,1].min(); return Q,jo
if __name__=='__main__':
    P=body(macro('male',0.12,0.8,0.42,0.7)); Q,jo=pose(P); 
    for k,v in jo.items(): print(k,np.round(v,3))
    T=T1; hc=[LT==l for l in np.unique(LT)]; used=np.ones(len(T),bool)
    N=normals(Q,T); o=[dict(p=np.round(Q[:13380]*S,4).reshape(-1).tolist(),u=np.zeros(26760).tolist(),i=T.reshape(-1).tolist(),k=0,n=np.round(N[:13380],3).reshape(-1).tolist())]
    json.dump(o,open('/tmp/dev/hum/body.json','w')); Image.fromarray(np.full((8,8,3),190,np.uint8)).save('/tmp/dev/hum/body.png')
