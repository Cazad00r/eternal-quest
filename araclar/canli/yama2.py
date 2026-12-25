p='/tmp/y/ciftlik.py'; s=open(p).read()
def d(a,b):
    global s; assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
d("def ana(Z,t):","""def egil(gx,gy,hx,by,hedef=.004):
    \"\"\"başın ucu yere değecek boyun açısı\"\"\"
    lo,hi=0.,170.; bv=W[:,ix('Head')]>.4
    for _ in range(14):
        m=(lo+hi)/2; Q=np.tile([0,0,0,1.],(1,nb,1)); [uygula(Q,par,ix(b),R.from_euler('XYZ',np.radians([[m/len(by),0,0]]))) for b in by]; uygula(Q,par,ix('Head'),R.from_euler('XYZ',np.radians([[hx,0,0]]))); uygula(Q,par,par.index(-1),R.from_euler('XYZ',np.radians([[gx,0,0]]))); G=konum(Q,np.array([[0,gy,0.]]),p0,par)[0]; j=ix('Head'); y=(R.from_quat(Q[0,j]).apply(P[bv]-p0[j])+G[j])[:,1].min()
        if y>hedef: lo=m
        else: hi=m
    print('boyun açısı',lo); return lo
def ana(Z,t):""")
d("G_=lambda t:ana([(0,(0,0,0)),(.16","eg=(eg[0],egil(eg[0],-.030*q,eg[2]*1.06,by)/1.06,eg[2]); G_=lambda t:ana([(0,(0,0,0)),(.16")
d("(24,95,-10),ordekd=(24,95,-10),kaz=(20,120,-30)","(24,95,0),ordekd=(24,95,0),kaz=(16,95,-5)")
d("g_=lambda t:ana(","eg=(egil(1,-.012*q,eg[1],by,.012*q),eg[1]); g_=lambda t:ana("); d("-.02*q*g_(t),0),(3*g_(t),0,0)","-.012*q*g_(t),0),(1*g_(t),0,0)")
d("if k in('koyun','keci'):","if 0:")
open(p,'w').write(s)
