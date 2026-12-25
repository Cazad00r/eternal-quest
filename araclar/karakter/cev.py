import sys; sys.path.insert(0,'/home/user/rbx/py')
from ort import *
KL='/home/user/rbx/klip/'
SAG=lambda d:{**d,**{k.replace('L ','R '):v for k,v in d.items() if k[:2]=='L '}}
def hedefT(yonler):
    T=tduruş(yonler)
    for y,s in(('L',1),('R',-1)):
        for b in('Thigh','Calf','Foot','Toe0'):
            i=IX[f'{y} {b}']; ref='Toe0'; v=qv(T[IX[f'{y} {ref}']],[1,0,0]) if b=='Toe0' else qv(T[i],[0,1,0]); a=np.degrees(np.arctan2(v[0],v[2])); T[i]=qm(aks([0,1,0],-a+s*4),T[i])
    return T
def yaz(ad,Q,P): np.savez(KL+ad+'.npz',q=Q.astype(np.float32),p=P.astype(np.float32))
def aktar(ad,W,X,esle,T0,Tx,bacak,fps=30,ters=None):
    """W:(n,kaynak,4) dünya dönüşleri; T0 kaynak T duruşu; esle: hedef->kaynak indisi ya da (a,b,t)"""
    n=len(W); Q=np.zeros((n,22,4)); al=lambda A,e:A[...,e,:] if not isinstance(e,tuple) else slerp(A[...,e[0],:],A[...,e[1],:],e[2])
    yn={}
    TT=hedefT(Tx)
    for b in B:
        D=qm(al(W,esle[b]),qc(al(T0,esle[b]))); Q[:,IX[b]]=qm(D,TT[IX[b]])
    kal=X[:,0]; olc=BACAK/bacak; P=kal*olc; yaz(ad,Q,P); return Q,P
def ham(yol):
    M=json.load(open(yol+'.json')); F=np.fromfile(yol+'.f32',np.float32).astype(float); ad=M['ad']; K={k:F[o:o+n*len(ad)*7].reshape(n,len(ad),7) for k,(o,n) in M['klip'].items()}; b=np.array([[*M['bind'][a]['q'],*M['bind'][a]['x']] for a in ad]); return ad,K,b
def yonal(x,ix,ci): return {b:nr(x[ci[b]]-x[ix[b]]) for b in ix}
if __name__=='__main__':
    # Quaternius
    ad,K,b=ham('/home/user/rbx/ham/ual'); i=lambda n:ad.index(n.replace('_',' ')); t=K['A_TPose'][0]
    E={'Pelvis':i('DEF-hips'),'Spine':i('DEF-spine.001'),'Spine1':i('DEF-spine.002'),'Spine2':i('DEF-spine.003'),'Neck':i('DEF-neck'),'Head':i('DEF-head')}
    for y in 'LR': E.update({f'{y} Clavicle':i('DEF-shoulder.'+y),f'{y} UpperArm':i('DEF-upper_arm.'+y),f'{y} Forearm':i('DEF-forearm.'+y),f'{y} Hand':i('DEF-hand.'+y),f'{y} Thigh':i('DEF-thigh.'+y),f'{y} Calf':i('DEF-shin.'+y),f'{y} Foot':i('DEF-foot.'+y),f'{y} Toe0':i('DEF-toe.'+y)})
    x=t[:,4:]; Y={}
    for y in 'LR':
        for a,c in(('UpperArm','Forearm'),('Forearm','Hand'),('Thigh','Calf'),('Calf','Foot')): Y[f'{y} {a}']=nr(x[E[f'{y} {c}']]-x[E[f'{y} {a}']])
        Y[f'{y} Hand']=nr(x[i('DEF-f_middle.01.'+y)]-x[E[f'{y} Hand']])
    print({k:np.round(v,2) for k,v in Y.items()})
    bac=x[E['L Thigh'],1]-x[E['L Foot'],1]
    for k,F in K.items(): aktar('u_'+k,F[:,:,:4],np.concatenate([F[:,[E['Pelvis']],4:]],1),E,t[:,:4],Y,bac)
    print('ual bacak',bac,'kalça',x[E['Pelvis']])
    # KayKit
    for f in ['CombatMelee','CombatRanged','General','MovementAdvanced','MovementBasic']:
        ad,K,b=ham('/home/user/rbx/ham/k'+f); i=lambda n:ad.index(n.replace('_',' ')); t=b; x=t[:,4:]
        E={'Pelvis':i('hips'),'Spine':(i('hips'),i('spine'),.6),'Spine1':(i('spine'),i('chest'),.35),'Spine2':i('chest'),'Neck':(i('chest'),i('head'),.5),'Head':i('head')}
        for y in 'LR': E.update({f'{y} Clavicle':(i('chest'),i('upperarm.'+y.lower()),.18),f'{y} UpperArm':i('upperarm.'+y.lower()),f'{y} Forearm':i('lowerarm.'+y.lower()),f'{y} Hand':i('hand.'+y.lower()),f'{y} Thigh':i('upperleg.'+y.lower()),f'{y} Calf':i('lowerleg.'+y.lower()),f'{y} Foot':i('foot.'+y.lower()),f'{y} Toe0':i('toes.'+y.lower())})
        Y={}
        for y in 'LR':
            s=1. if y=='L' else -1.; Y|={f'{y} UpperArm':np.array([s,0,0]),f'{y} Forearm':np.array([s,0,0]),f'{y} Hand':np.array([s,0,0]),f'{y} Thigh':np.array([0,-1,0.]),f'{y} Calf':np.array([0,-1.,0])}
        bac=x[i('upperleg.l'),1]-x[i('foot.l'),1]
        for k,F in K.items(): aktar('k_'+k,F[:,:,:4],F[:,[i('hips')],4:]+[0,.0,0],E,t[:,:4],Y,bac)
    # CMU
    for fn in sorted(os.listdir('/home/user/rbx/bvh')):
        s=open('/home/user/rbx/bvh/'+fn,errors='replace').read().replace('\r','').split('MOTION'); L=s[0].split('\n'); st=[];ad=[];pr=[];of=[];kn=[]
        for l in L:
            w=l.split()
            if not w: continue
            if w[0] in('ROOT','JOINT','End'): pr.append(st[-1] if st else -1); ad.append(w[-1] if w[0]!='End' else 'uc'); of.append(None); kn.append(0); son=len(ad)-1
            elif w[0]=='{': st.append(son)
            elif w[0]=='}': st.pop()
            elif w[0]=='OFFSET': of[son]=np.array(list(map(float,w[1:4])))
            elif w[0]=='CHANNELS': kn[son]=int(w[1])
        D=np.array([list(map(float,l.split())) for l in s[1].split('\n')[3:] if l.strip()]); n=len(D); N=len(ad); W=np.zeros((n,N,4)); X=np.zeros((n,N,3)); c=0
        for j in range(N):
            if kn[j]==6: p=D[:,c:c+3]; c+=3
            else: p=np.broadcast_to(of[j],(n,3))
            q=np.broadcast_to([0,0,0,1.],(n,4))
            if kn[j]: z,y,xr=D[:,c],D[:,c+1],D[:,c+2]; c+=3; q=qm(qm(aks([0,0,1],z),aks([0,1,0],y)),aks([1,0,0],xr))
            if pr[j]<0: W[:,j]=q; X[:,j]=p
            else: W[:,j]=qm(W[:,pr[j]],q); X[:,j]=X[:,pr[j]]+qv(W[:,pr[j]],p)
        i=ad.index; t=W[0]; x=X[0]; E={'Pelvis':i('Hips'),'Spine':i('LowerBack'),'Spine1':i('Spine'),'Spine2':i('Spine1'),'Neck':i('Neck1'),'Head':i('Head')}
        for y,g in(('L','Left'),('R','Right')): E.update({f'{y} Clavicle':(i('Spine1'),i(g+'Arm'),.18),f'{y} UpperArm':i(g+'Arm'),f'{y} Forearm':i(g+'ForeArm'),f'{y} Hand':i(g+'Hand'),f'{y} Thigh':i(g+'UpLeg'),f'{y} Calf':i(g+'Leg'),f'{y} Foot':i(g+'Foot'),f'{y} Toe0':i(g+'ToeBase')})
        Y={}
        for y in 'LR':
            for a,c_ in(('UpperArm','Forearm'),('Forearm','Hand'),('Thigh','Calf'),('Calf','Foot')): Y[f'{y} {a}']=nr(x[E[f'{y} {c_}']]-x[E[f'{y} {a}']])
            Y[f'{y} Hand']=Y[f'{y} Forearm']
        bac=x[E['L Thigh'],1]-x[E['L Foot'],1]
        if fn=='02_07.bvh': print('cmu T',{k:np.round(v,2) for k,v in Y.items()},'bacak',bac)
        aktar('c_'+fn[:-4],W[1::4],X[1::4][:,[E['Pelvis']]],E,t,Y,bac)
    # Rocketbox
    import glob
    for f in glob.glob('/home/user/rbx/npz/*.npz'):
        z=np.load(f); a=os.path.basename(f)[:-4]; q=z['q'][...,[1,2,3,0]].astype(float); x=z['x'].astype(float); g=.8023/ (0.8023 if a[0]=='m' else .8344); yaz('r_'+a,q,x[:,0]*g*BACAK/.8023)
    print(BACAK,KALCA,len(os.listdir(KL)))
