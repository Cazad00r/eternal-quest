# Kemik parçalarını Rocketbox iskeletinin bağlama duruşuna oturtur
from insanla import *
_K=np.load('/tmp/y/kem.npz')
def iskelet(p0,sag_yum=1.,sol_yum=.35):
    """-> (P,F,W,no): no 0 gövde, 1 kafa, 2 diş"""
    A={k[:-2]:(_K[k],_K[k[:-2]+'|f']) for k in _K.files if k.endswith('|p')}; n=lambda b:p0[KI[b]]; uc=lambda a,ust,q=.06:(lambda V:V[V[:,1]>V[:,1].max()-q].mean(0) if ust else V[V[:,1]<V[:,1].min()+q].mean(0))(A[a][0])
    hp=(uc('left femur',1,.03)+uc('right femur',1,.03))/2; c7=A['seventh cervical vertebra'][0].mean(0); H=(n('L Thigh')+n('R Thigh'))/2; k=(n('Neck')[1]-H[1])/(c7[1]-hp[1]); O=[]
    zs=np.interp; gz=lambda V:V*k-hp*k+H
    kay=np.array([0,0,(n('Neck')[2]-.035)-gz(c7)[2]]) # boyun hizası
    def gov(V): q=gz(V); t=np.clip((q[:,1]-H[1])/(n('Neck')[1]-H[1]),0,1.3); return q+kay*t[:,None]+[0,0,-.0]
    def tak(a,b,A_,B_,sc=None,don=0.):
        """a->b doğrultusunu A_->B_ üstüne taşır"""
        d,D=b-a,B_-A_; r=yay(d,D); s=np.linalg.norm(D)/np.linalg.norm(d); f=bir(D)
        if don: r=R.from_rotvec(f*np.radians(don))*r
        return (lambda V:r.apply((V-a)*(sc or s))+A_), r, (sc or s)
    omur=[('cervical','Neck'),('atlas','Neck'),('axis','Neck')]
    T={}
    for y,Y in(('left','L'),('right','R')):
        sx=1 if Y=='L' else -1; hb=uc(y+' humerus',1,.03); hd=uc(y+' humerus',0,.025); rw=uc(y+' radius',0,.02); uw=uc(y+' ulna',0,.02); w=(rw+uw)/2; fh=uc(y+' femur',1,.03); kd=uc(y+' femur',0,.03); an=A[y+' talus'][0].mean(0)
        T[Y+' UpperArm']=tak(hb,hd,n(Y+' UpperArm')+[0,.004,0],n(Y+' Forearm'),None,0)[0]; T[Y+' Forearm']=tak(hd,w,n(Y+' Forearm'),n(Y+' Hand'),None,-sx*62)[0]
        m3=A[y+' third metacarpal bone'][0]; mk=m3[m3[:,1]<m3[:,1].min()+.01].mean(0); f2=n(Y+' Hand')+bir(X0[Y+' Finger2']-X0[Y+' Hand'])*np.linalg.norm(mk-w)*k*1.02; T[Y+' Hand'],hr,_=tak(w,mk,n(Y+' Hand'),f2,None,0)
        # baş parmak yönü: Finger1-Finger4
        q=T[Y+' Hand']; b_=lambda a:A[a%y][0].mean(0); t0=q(b_('%s second metacarpal bone')[None])[0]-q(b_('%s fifth metacarpal bone')[None])[0]; t1=X0[Y+' Finger1']-X0[Y+' Finger4']; f=bir(f2-n(Y+' Hand')); t0-=f*(t0@f); t1=t1-f*(t1@f); a=np.degrees(np.arctan2(np.cross(t0,t1)@f,t0@t1)); T[Y+' Hand']=tak(w,mk,n(Y+' Hand'),f2,None,a)[0]
        T[Y+' Thigh']=tak(fh,kd,n(Y+' Thigh'),n(Y+' Calf'))[0]; T[Y+' Calf']=tak(kd,an+[0,.02,0],n(Y+' Calf'),n(Y+' Foot')+[0,.02,0])[0]; ayo=k*1.02; yb=min(A[a][0][:,1].min() for a in A if y in a and('metatarsal' in a or 'calcaneus' in a)); 
        T[Y+' Foot']=(lambda V,an=an,yb=yb,Y=Y:np.c_[(V[:,0]-an[0])*ayo+n(Y+' Foot')[0],(V[:,1]-yb)*(n(Y+' Foot')[1]*.98)/(an[1]-yb),(V[:,2]-an[2])*ayo+n(Y+' Foot')[2]])
        d_=n(Y+' UpperArm')+[0,.004,0]-gov(hb[None])[0]; T[Y+' Clavicle']=(lambda V,d_=d_,y=y:(lambda q:q+d_*np.clip(np.abs(q[:,0])/abs(gov(uc(y+' humerus',1,.03)[None])[0][0]),0,1)[:,None])(gov(V)))
    def parmak(V,Y,y,a,g):
        """parmak kemiklerini boğumlarından büker"""
        return V
    for ad,(V,F) in A.items():
        no=0; Y=None
        if ad=='kafa' or 'tooth' in ad or ad=='mandible': b='Head'; P=gov(V); no=1 if 'tooth' not in ad else 2
        elif 'left ' in ad or 'right ' in ad: Y='L' if 'left ' in ad else 'R'; b=None
        else: b='Neck' if ad in('atlas','axis') or 'cervical' in ad else 'Pelvis' if ad=='sacrum' else 'Spine' if 'lumbar' in ad else 'Spine2' if ad in('manubrium','body of sternum','xiphoid process') else 'Spine2' if any(q in ad for q in('first','second','third','fourth','fifth','sixth','seventh')) else 'Spine1'; P=gov(V)
        if Y and b is None:
            if 'hip bone' in ad: b='Pelvis'; P=gov(V)
            elif ' rib' in ad or 'costal' in ad: b='Spine1' if any(q in ad for q in('ninth','tenth','eleventh','twelfth')) else 'Spine2'; P=gov(V)
            elif 'scapula' in ad or 'clavicle' in ad: b=Y+' Clavicle'; P=T[b](V)
            elif 'humerus' in ad: b=Y+' UpperArm'; P=T[b](V)
            elif 'radius' in ad or 'ulna' in ad: b=Y+' Forearm'; P=T[b](V)
            elif 'femur' in ad: b=Y+' Thigh'; P=T[b](V)
            elif any(q in ad for q in('tibia','fibula','patella')): b=Y+' Calf'; P=T[b](V)
            elif any(q in ad for q in('talus','calcaneus','tarsal','cuneiform','navicular','cuboid','toe')): b=Y+(' Toe0' if 'toe' in ad else ' Foot'); P=T[Y+' Foot'](V)
            else: # el; parmaklar kabza çevresinde kıvrılır
                b=Y+' Hand'; y='left' if Y=='L' else 'right'; P=V.copy()
                if 'phalanx' in ad:
                    g=sag_yum if Y=='R' else sol_yum; dn=ad.split(y+' ')[1]; bas='thumb' in dn; sira=['proximal','middle','distal']; me={'index':'second','middle finger':'third','ring':'fourth','little':'fifth','thumb':'first'}; mc=[v for q,v in me.items() if q in dn][0]; M_=A['%s %s metacarpal bone'%(y,mc)][0]
                    ek=np.array([1.,0,0]) if not bas else bir(np.array([.55*(1 if Y=='L' else -1),.0,-.8])); kac=[k_ for k_ in range(3) if sira[k_] in ad][0]; zin=[s_ for s_ in range(kac+1) if '%s phalanx of %s %s'%(sira[s_],y,dn) in A]
                    ao=lambda a:(lambda q:q[q[:,1]>q[:,1].max()-.006].mean(0))(A[a][0])
                    aci=([-62,-78,-46] if not bas else [-22,0,-34])
                    for s_ in reversed(zin): c=ao('%s phalanx of %s %s'%(sira[s_],y,dn)); P=R.from_rotvec(ek*np.radians(aci[s_])*g).apply(P-c)+c
                P=T[b](P)
        W=np.zeros((len(P),22)); W[:,KI[b]]=1
        if b=='Clav': pass
        O.append((P,F,W,no))
    at=np.cumsum([0]+[len(o[0]) for o in O]); return np.concatenate([o[0] for o in O]),np.concatenate([o[1]+a for o,a in zip(O,at)]),np.concatenate([o[2] for o in O]),np.concatenate([np.full(len(o[0]),o[3]) for o in O]),at
if __name__=='__main__':
    from rboku import avatar; from bakag import *
    p0=avatar('Male_Adult_07')[1]; P,F,W,no,_=iskelet(p0); print(len(F),P.min(0),P.max(0)); np.savez('/tmp/y/isk.npz',P=P,F=F)
