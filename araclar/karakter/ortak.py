from kit import *
def sahalar(b,torso_yum=(6,5)):
    B=b.B; S={}
    e=lambda n:B[n]
    S['zN']=e('Neck')[2]; S['zA']=e('L UpperArm')[2]; S['zW']=e('Spine')[2]; S['zP']=e('Pelvis')[2]
    ys=lambda z:np.interp(z,[e('Pelvis')[2],e('Spine1')[2],e('Spine2')[2],e('Neck')[2]],[e('Pelvis')[1],e('Spine1')[1],e('Spine2')[1],e('Neck')[1]])-.012
    zs=np.linspace(S['zP']-.10,S['zN']+.0,9); T=np.array([[0,ys(z),z] for z in zs])
    S['govde']=Saha(b.bolge(['Pelvis','Spine*','L Clavicle','R Clavicle','Neck','L Thigh','R Thigh']),T,(0,-1,0),.36,yum=torso_yum,mx=3)
    a=e('L Hand')-e('L UpperArm'); ax=nrm(a); dis=nrm(np.array([-ax[2],0,ax[0]]))
    S['dis']=dis
    S['kol']=Saha(b.bolge(['L UpperArm','L Forearm','L Clavicle']),[e('L UpperArm'),e('L Forearm'),e('L Hand')],dis,.16,yum=(3,3))
    S['bacak']=Saha(b.bolge(['L Thigh','L Calf']),[e('L Thigh'),e('L Calf'),e('L Foot')],(0,-1,0),.2,yum=(3,3))
    f=e('L Foot'); t=e('L Toe0'); d=nrm((t-f)*[1,1,0]); h=np.array([f[0],f[1],f[2]*.55])
    S['ayak']=Saha(b.bolge(['L Foot','L Toe0','L Calf']),[h-d*.06,h+d*.12+[0,0,-.015],h+d*.24+[0,0,-.03]],(0,0,1),.14,yum=(3,3)); S['ayakd']=d
    S['yas']=lambda z:np.array([0,ys(z),z])
    return S
def tz(S,z): return np.interp(z,S.E[:,2],S.T)+np.where(np.asarray(z)>S.E[-1,2],(np.asarray(z)-S.E[-1,2])/S.L,0)+np.where(np.asarray(z)<S.E[0,2],(np.asarray(z)-S.E[0,2])/S.L,0)
def yama(S,ud,alt,ust,nv,off,z=True,gir=0):
    """u dereceleri; alt/ust u'ya bağlı sınırlar; off(U°,V01,Z)->m"""
    ud=np.asarray(ud,float); v=np.linspace(0,1,nv)[:,None]; A=np.broadcast_to(alt,ud.shape); Y=np.broadcast_to(ust,ud.shape); Z=A*(1-v)+Y*v; U=np.broadcast_to(ud,Z.shape); O=off(U,np.broadcast_to(v,Z.shape),Z)
    t=tz(S,Z) if z else Z
    P=S.p(D(1)*U,t,O); dis=P-S.c(t); return P,dis
def g(x,m,s): return np.exp(-((x-m)/s)**2)
def yum01(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def omuz(b,S,L,w,h,uac,nu=33,nv=7,bas=0.,cen=(-.045,0,-.012)):
    """omuz/dirsek/diz yolu: eklem etrafında kıvrılan boyuna yol üstünde (s0,s1) aralığı"""
def yol_yuzey(C,T,Nn,Y,ua,sv,h,w):
    """C(s) merkez, Nn(s) dış normal, Y yan; ua radyan; h,w (nv,) yarıçap"""
    U=ua[None,:]; return C[:,None,:]+Nn[:,None,:]*(h[:,None]*np.cos(U))[...,None]+Y*(w[:,None]*np.sin(U))[...,None]
def kol_yolu(b,s):
    """omuzdan dirseğe: s=0 omuz eklemi, eksi değerler boyna doğru kıvrılır (metre)"""
    J=b.B['L UpperArm']; E=b.B['L Forearm']; ax=nrm(E-J); a1=math.atan2(ax[2],ax[0]); s=np.atleast_1d(s)
    q=np.linspace(-.12,.4,521); ang=a1*np.array([yum01(x,-.075,.045) for x in q])+D(6)*(1-yum01(q,-.12,-.03)); y=nrm(np.array([0,ax[1],0]))*0
    dx=np.stack([np.cos(ang),np.full_like(ang,0)+ax[1]*yum01(q,0,.06),np.sin(ang)],-1)*(q[1]-q[0]); P=np.cumsum(dx,0); P-=P[np.argmin(abs(q))]; P+=J
    C=np.stack([np.interp(s,q,P[:,k]) for k in range(3)],-1); A=np.interp(s,q,ang); N=np.stack([-np.sin(A),0*A,np.cos(A)],-1); return C,N
