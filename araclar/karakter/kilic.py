# ---------- kılıç: elmas kesitli, oluklu namlu; pirinç siper, deri sarılı kabza
def kilic(y='R',boy=.92,en=.030,grup='silah',PR=PR,CE='parlakcelik',siper=.125,egim=34):
    h,e,a,c=k.tutus(y); O=h+e*.088-a*.034; ax=nrm(c*math.cos(D(egim))+e*math.sin(D(egim))); yan=nrm(e*math.cos(D(egim))-c*math.sin(D(egim))); kal=a   # ax: namlu yönü (başparmak tarafı), yan: ağız yönü
    km={f'{y} Hand':1}
    nz=60; s=np.linspace(0,1,nz); w=en*(1-.30*s)*np.sqrt(np.clip(1-np.clip((s-.90)/.10,0,1)**1.7,0,1)); th=.0052*(1-.45*s)
    prof=[(-1,0),(-.82,.42),(-.30,1.),(-.20,.62),(0,.50),(.20,.62),(.30,1.),(.82,.42),(1,0)]; f=np.clip((s-.70)/.06,0,1)
    U=[]
    for sg in(1,-1):
        q=[]
        for (px,py) in prof: py2=py if abs(px)>=.3 else py*(1-f)+(1.0+.12*(1-abs(px)/.3))*f; q.append(O+ax*(.092+boy*s)[:,None]+yan*(px*w)[:,None]+kal*(sg*th*py2)[:,None])
        X=np.stack(q,1); X_=np.repeat(X,2,axis=1)[:,1:-1]  # sert kırık
        for i in range(8): k.levha(X[:,i:i+2],np.broadcast_to(kal*sg,X[:,i:i+2].shape),CE,0,kemik=km,ad='namlu',grup=grup,asin=.9 if i in(0,7) else .0)
    # siper
    L=np.array([O+ax*(.078+.030*abs(t)**2.4)+yan*t*siper for t in np.linspace(-1,1,33)]); R=.0085+.0035*np.abs(np.linspace(-1,1,33))**4+.0055*g(np.linspace(-1,1,33),0,.16); k.boru(L,R,PR,12,km,'siper_',grup,N=ax,ezik=1.0)
    for t in(-1,1): k.kubbe([L[0 if t<0 else -1]],[yan*t],.0145,PR,km,'uc_',grup,1.,12); k.kubbe([L[0 if t<0 else -1]],[-yan*t],.0145,PR,km,'uc_',grup,1.,12)
    for sg in(1,-1): kristal(O+ax*.080+kal*sg*.014,kal*sg,ax,np.cross(ax,kal*sg),.010,.014,.006,ad='kt',kemik=km,grup=grup)
    # kabza
    t=np.linspace(0,1,60); L=O+ax*(-.085+.160*t)[:,None]; k.boru(L,.0128+.0022*np.sin(t*math.pi)+.0011*np.abs(np.sin(t*math.pi*13)),DE,14,km,'kabza',grup,uc=False)
    th_=t*math.pi*2*6.5; k.boru(O+ax*(-.083+.155*t)[:,None]+(yan*np.cos(th_)[:,None]+kal*np.sin(th_)[:,None])*(.0148+.0020*np.sin(t*math.pi))[:,None],.0011,PR,5,km,'tel',grup)
    # topuz
    q=np.linspace(0,1,14); k.boru(O+ax*(-.084-.040*q)[:,None],.0125+.0125*np.sin(np.clip(q*1.02,0,1)*math.pi)**.6,PR,18,km,'topuz',grup)
    for sg in(1,-1): kristal(O-ax*.104+kal*sg*.021,kal*sg,ax,np.cross(ax,kal*sg),.007,.009,.005,ad='kt2',kemik=km,grup=grup)
kilic()
