# Ortak insan hareketleri: Rocketbox bağlama duruşundan sapma olarak insan/haller.k
import sys,json,gzip,struct; sys.path.insert(0,'/home/user/rbx/py'); from ort import *
from scipy.spatial.transform import Rotation as R_
KL='/home/user/rbx/klip/'; par=[-1,0,1,2,3,4,4,6,7,8,4,10,11,12,0,14,15,16,0,18,19,20]
def alt(b):
    L=[b]
    for j in range(b+1,22):
        if par[j] in L: L.append(j)
    return L
ofs=np.array([np.zeros(3)]+[X0[b]-X0[B[par[i]]] if b in X0 else None for i,b in enumerate(B) if i],float); KP=X0['Pelvis']
def sap(q): return np.stack([qm(q[:,i],qc(W0[i])) for i in range(22)],1)
def yuk(ad): z=np.load(KL+ad+'.npz'); return sap(z['q'].astype(float)),z['p'].astype(float)-KP
def fk(Q,P):
    G=np.zeros((len(Q),22,3)); G[:,0]=P+KP
    for b in range(1,22): G[:,b]=G[:,par[b]]+qv(Q[:,par[b]],np.broadcast_to(ofs[b],(len(Q),3)))
    return G
def ek(Q,d):
    Q=Q.copy(); n=len(Q)
    for b in sorted(d,key=lambda b:-IX[b]):
        v=np.asarray(d[b],float); v=np.broadcast_to(v,(n,3)) if v.ndim==1 else v; q=R_.from_rotvec(np.radians(v)).as_quat()
        for j in alt(IX[b]): Q[:,j]=qm(q,Q[:,j])
    return Q
def orn(Q,P,sn,fps):
    n=len(Q); m=max(2,int(round(sn*fps))+1); t=np.linspace(0,n-1,m); i=np.minimum(t.astype(int),n-2); w=(t-i)[:,None]; q=slerp(Q[i],Q[i+1],w[...,None]); return q,P[i]*(1-w)+P[i+1]*w
def topla(P,xz=True): P=P.copy(); P[:,[0,2]]-=P[0,[0,2]]; return P
D={}
def klip(k,ad,a=0,b=1,hiz=1.,fps=20,e=None,ters=False,yerinde=0):
    Q,P=yuk(ad); n=len(Q); i,j=int(a*(n-1)),int(round(b*(n-1))); Q,P=Q[i:j+1],topla(P[i:j+1]); 
    if ters: Q,P=Q[::-1],P[::-1]
    sn=(j-i)/30/hiz
    if yerinde: P[:,[0,2]]*=1-yerinde
    if e: Q=ek(Q,e)
    D[k]=(sn,0.,*orn(Q,P,sn,fps)); return D[k]
def ayakz(Q): G=fk(Q,np.zeros((len(Q),3))); return G[:,IX['L Foot'],2]-G[:,IX['R Foot'],2]
def dongu(k,ad,e=None,N=26,hiz=1.,ekF=None):
    """çevrimi bulur, sol topukla başlatır, yerinde yürütür"""
    Q,P=yuk(ad); n=len(Q)-1; f=ayakz(Q)[:-1]; F=abs(np.fft.rfft(f-f.mean())); c=int(np.argmax(F[1:12])+1); m=n/c; t0=(-np.angle(np.sum(f*np.exp(-2j*np.pi*np.arange(n)*c/n)))/(2*np.pi)*m)%m; d=P[-1]-P[0]; L=np.hypot(d[0],d[2])/c; v=L/(m/30); P0=P-np.linspace(0,1,n+1)[:,None]*d*[1,0,1]; q=[];p=[]
    def al(t): t%=n; i=int(t); a=t-i; return slerp(Q[i],Q[i+1],a),P0[i]*(1-a)+P0[i+1]*a
    for i in range(N+1):
        w=i/N; a,b=al(t0+w*m)
        if c>1 and w>.7: a=slerp(a,al(t0+w*m-m)[0],(w-.7)/.3)
        q.append(a); p.append(b)
    q,p=np.array(q),np.array(p); q[-1]=q[0]; p[-1]=p[0]; p[:,[0,2]]-=p[:-1,[0,2]].mean(0)
    if e: q=ek(q,e)
    if ekF: q=ekF(q,np.linspace(0,1,N+1))
    if L<.3: # yerinde çekilmiş kayıt: adım uzunluğu basan ayaktan
        G=fk(q,p); T=m/30/N; h=[]
        for b in('L Foot','R Foot'): g=G[:,IX[b]]; vz=-np.diff(g[:,2])/T; lo=g[1:,1]<np.percentile(g[:,1],35); h.append(np.median(vz[lo]))
        v=float(np.mean(h))
    D[k]=(m/30/hiz,v*hiz,q,p); return D[k]
def karis(k,a,b,w,sn=None):
    A,C=D[a],D[b]; n=len(C[2]); q,p=orn(A[2],A[3],1,n-1); D[k]=(sn or C[0]*(w)+A[0]*(1-w),C[1]*w+A[1]*(1-w),slerp(q,C[2],w),p*(1-w)+C[3]*w)
S=np.sin; tp=2*np.pi
# ---- bekleyiş
kambur={'Spine':(12,0,0),'Spine1':(10,0,0),'Neck':(-6,0,0),'Head':(-14,0,0)}
acik=lambda a,on=0:{'L UpperArm':(-on,0,a),'R UpperArm':(-on,0,-a)}
klip('dur_m','r_m_idle_breathe_01',fps=8); klip('dur_f','r_f_idle_breathe_01',fps=8); klip('dur_y','r_m_idle_breathe_02',fps=8,e=kambur); klip('dur_agir','k_Melee_Unarmed_Idle',fps=12,e={'Spine':(6,0,0),**acik(22,0)},hiz=.6)
klip('gard_kilic','u_Sword_Idle',fps=12); klip('gard_2el','k_Melee_2H_Idle',fps=12); klip('gard_yum','k_Melee_Unarmed_Idle',fps=12); klip('gard_ok','k_Ranged_Bow_Idle',fps=10); klip('gard_buyu','u_Spell_Simple_Idle_Loop',fps=10); klip('gard_sin','u_Crouch_Idle_Loop',fps=10); klip('dur_sin','k_Crouching',fps=10)
klip('bak_m','r_m_idle_look_around_01',fps=8); klip('bak_f','r_f_idle_look_around_01',fps=8); klip('kol_m','r_m_idle_shake_arms_01',fps=10); klip('boyun_m','r_m_idle_roll_head_01',fps=8); klip('ger_f','r_f_idle_stretch_arms_01',fps=8); klip('toz_m','r_m_idle_dust_01',fps=10); klip('toz_f','r_f_idle_dust_01',fps=10); klip('kizgin','r_m_idle_angry_01',fps=10,b=.30); klip('bekle_f','r_f_idle_waiting_01',b=.25,fps=8); klip('bekle_m','r_m_idle_waiting_01',b=.25,fps=8)
# ---- yürüyüş ve koşu
dongu('yur_m','r_m_walk_neutral'); dongu('yur_f','r_f_walk_neutral'); dongu('yur_gez','r_m_walk_stroll_01'); dongu('yur_gezf','r_f_walk_stroll_01'); dongu('yur_yasli','r_m_walk_slow_01',e=kambur); dongu('yur_kabadayi','r_m_walk_cool_01'); dongu('yur_cocuk','r_f_walk_fast_02'); dongu('yur_yarali','r_f_walk_injured'); dongu('yur_sin','k_Sneaking'); dongu('yur_ziril','k_Walking_B')
agir=lambda q,t:ek(q,{'Pelvis':np.c_[0*t,6*S(tp*t),5*S(tp*t+.6)],'Spine':np.c_[8+3*S(2*tp*t),0*t,-7*S(tp*t+.6)],'Head':np.c_[-8+0*t,0*t,3*S(tp*t+.6)],'L UpperArm':np.c_[0*t,0*t,20+3*S(tp*t)],'R UpperArm':np.c_[0*t,0*t,-20+3*S(tp*t)]})
dongu('yur_agir','r_m_walk_slow_01',ekF=agir); dongu('kos_agir','r_m_run_slow_01',ekF=agir); dongu('kos_m','r_m_run_neutral'); dongu('kos_f','r_f_run_neutral'); dongu('kos_hizli','r_m_run_fast_01'); dongu('kos_sin','r_m_run_fast_01',e={'Pelvis':(14,0,0),'Spine':(12,0,0),'Head':(-22,0,0)}); dongu('kos_yarali','r_m_run_injured')
# ---- saldırılar
for k,a,b,c,h in(('kes','u_Sword_Attack',0,1,1),('yarma','k_Melee_1H_Attack_Chop',0,1,1),('savur','k_Melee_1H_Attack_Slice_Horizontal',0,1,1),('capraz','k_Melee_1H_Attack_Slice_Diagonal',0,1,1),('durt','k_Melee_1H_Attack_Stab',0,1,1),('ziplama','k_Melee_1H_Attack_Jump_Chop',0,1,1),('yarma2','k_Melee_2H_Attack_Chop',0,1,1),('savur2','k_Melee_2H_Attack_Slice',0,1,1),('don2','k_Melee_2H_Attack_Spin',0,1,1),('durt2','k_Melee_2H_Attack_Stab',0,1,1),('cift1','k_Melee_Dualwield_Attack_Chop',0,1,1),('cift2','k_Melee_Dualwield_Attack_Slice',0,1,1),('cift3','k_Melee_Dualwield_Attack_Stab',0,1,1),('yumruk','k_Melee_Unarmed_Attack_Punch_A',0,1,1),('kros','u_Punch_Cross',0,1,1),('tekme','k_Melee_Unarmed_Attack_Kick',0,1,1),('ok_cek','k_Ranged_Bow_Draw',0,1,1),('ok_nisan','k_Ranged_Bow_Aiming_Idle',0,1,1),('ok_at','k_Ranged_Bow_Release',0,1,1),('buyu_at','k_Ranged_Magic_Shoot',0,1,1),('buyu_kal','k_Ranged_Magic_Raise',0,1,1),('buyu_oku','k_Ranged_Magic_Spellcasting',0,1,1),('buyu_cagir','k_Ranged_Magic_Summon',0,1,1),('firlat','k_Throw',0,1,1)): klip(k,a,b,c,h,fps=24,yerinde=.6)
q=[D['ok_cek'],D['ok_nisan'],D['ok_at']]; D['ok']=(1.5,0.,np.concatenate([q[0][2],q[1][2][:3],q[2][2]]),np.concatenate([q[0][3],q[1][3][:3],q[2][3]])); [D.pop(a) for a in('ok_cek','ok_nisan','ok_at')]; n_=len(q[0][2]); print('ok bırakma',(n_+3)/len(D['ok'][2]),len(D['ok'][2]))
# ---- tepkiler
klip('darbe','k_Hit_A',fps=20); klip('olum1','k_Death_A',fps=20); klip('olum2','k_Death_B',fps=20); klip('olum3','u_Death01',fps=18); klip('kukre_z','r_m_cheer_02',fps=12,b=.4); klip('takla','u_Roll',fps=20); klip('cik','k_Spawn_Ground',fps=18)
# ---- köy
klip('konus_m','r_m_gestic_talk_neutral_01',fps=9,b=.30); klip('konus_f','r_f_gestic_talk_neutral_01',fps=9,b=.30); klip('dusun_m','r_m_gestic_thoughtful_01',fps=8); klip('dusun_f','r_f_gestic_thoughtful_01',fps=8); klip('selam_m','r_m_wave_01',fps=12); klip('selam_f','r_f_wave_01',fps=12); klip('sevin_m','r_m_cheer_01',fps=12,b=.4); klip('sevin_f','r_f_cheer_01',fps=12,b=.4); klip('ic','r_m_drink_drinking',fps=8,b=.30); klip('otur','u_Sitting_Idle_Loop',fps=8); klip('otur_k','u_Sitting_Talking_Loop',fps=8); klip('tamir','u_Fixing_Kneeling',fps=10); klip('al','u_PickUp_Table',fps=14); klip('uzan','u_Interact',fps=14); klip('dans','u_Dance_Loop',fps=12); klip('yerdenal','k_PickUp',fps=14)
klip('dur_asa','u_Idle_Torch_Loop',fps=10); klip('otur_b','u_Sitting_Idle_Loop',fps=8)
def ayna(k):
    A=D[k]; Q=A[2].copy(); 
    for i,b in enumerate(KB_): j=IX[b.replace('L ','R ',1) if b.startswith('L ') else b.replace('R ','L ',1) if b.startswith('R ') else b]; Q[:,i]=A[2][:,j]*[1,-1,-1,1]
    D[k]=(A[0],A[1]*[-1,1,1] if np.ndim(A[1])==2 and np.shape(A[1])[1]==3 else A[1],Q,A[3])
KB_=[b for b,_ in sorted(IX.items(),key=lambda q:q[1])]; ayna('dur_asa')
def karma(k,yur,kol,kem=('R UpperArm','R Forearm','R Hand')):
    A,C=D[yur],D[kol]; Q=A[2].copy(); n=len(Q); q,_=orn(C[2],C[3],1,n-1)
    for b in kem: Q[:,IX[b]]=qm(slerp(np.repeat(np.array([[0,0,0,1.]]),n,0),qm(A[2][:,IX['Spine2']],qc(A[2][:,IX['Spine2']].mean(0))),1.),np.repeat(C[2][:1,IX[b]],n,0))
    D[k]=(A[0],A[1],Q,A[3])
karma('yur_asa','yur_gez','dur_asa'); karma('yur_elde','yur_m','dur_asa',('R Forearm','R Hand')); D.pop('otur_b')
if __name__=='__main__':
    H=dict(k='haller',ol=4096,klip={}); out=[];at=0
    def dz(a,c): # sütun sütun fark, zikzak, bayt düzlemi
        global at
        a=np.asarray(a,int).reshape(-1,c).T; d=np.diff(np.c_[np.zeros(c,int),a],axis=1); d=((d+32768)&65535)-32768; z=(((d<<1)^(d>>31))&65535).reshape(-1); b=np.concatenate([(z&255).astype('u1'),(z>>8).astype('u1')]).tobytes(); r=[at,a.size,'h',c]; out.append(b); at+=len(b); return r
    for k,(sn,v,Q,P) in D.items():
        Q=Q.copy()
        for i in range(1,len(Q)): s=(Q[i]*Q[i-1]).sum(1)<0; Q[i][s]*=-1
        Q/=np.linalg.norm(Q,axis=2,keepdims=True); H['klip'][k]=dict(sn=round(sn,3),v=round(v,3),n=len(Q),q=dz(np.round(Q*16000),88),r=dz(np.round(P*4096),3))
    j=json.dumps(H,separators=(',',':')).encode(); z=gzip.compress(struct.pack('<I',len(j))+j+b''.join(out),9); open('/home/user/eternal-quest/insan/haller.k','wb').write(z); print(len(D),'kayıt',len(z)//1024,'KB'); np.savez('/tmp/y/haller.npz',**{k+'|q':v[2] for k,v in D.items()},**{k+'|p':v[3] for k,v in D.items()})
    for k,(sn,v,Q,P) in D.items():
        G=fk(Q,P); e=G[:,IX['R Hand']]; h=np.linalg.norm(np.diff(G[:,IX['R Hand']],axis=0),axis=1)*(len(Q)-1)/sn; u=np.argmax(h); print(f"{k:12s} {sn:.2f} sn v {v:.2f} kalça {P[:,1].min():+.2f}..{P[:,1].max():+.2f} ilerleme {P[-1,2]:+.2f} el hızı en çok {h.max():.1f} @ {(u+.5)/(len(Q)-1):.2f} en geri {np.argmin(e[:max(2,u+1),2])/(len(Q)-1):.2f} en ileri {np.argmax(e[:,2])/(len(Q)-1):.2f}")
