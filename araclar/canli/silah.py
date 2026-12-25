# İnsan biçimli düşmanların ortak parçaları: silah, miğfer, boynuz, yüz biçimi
from giysi import *
gri=lambda c,q=(1,1,1),a=1.:np.repeat(c.mean(2,keepdims=True)*a,3,2)*np.array(q)
def ten(q,a=1.,koru=.25): return lambda c,*_:np.clip(kar(np.repeat((c*[.45,.4,.15]).sum(2,keepdims=True)*a,3,2)*np.asarray(q)*1.75,c*np.asarray(q)*1.5*a,np.full(c.shape[:2],koru)),0,1)
def agiz(boy,en,kal,uc=.18,kav=0.,y0=0.,n=9,sirt=False):
    """namlu: boy y ekseninde, ağız x yönünde. kav: eğrilik; en sayı ya da profil"""
    t=np.linspace(0,1,n); e=np.interp(t,np.linspace(0,1,len(en)),en) if np.ndim(en) else np.full(n,en); m=1-np.clip((t-(1-uc))/uc,0,1)**1.4; X=np.zeros((n,4,3))
    for i in range(n): o=kav*t[i]**2; X[i]=[[o+e[i]*m[i],y0+t[i]*boy,0],[o-(e[i]*.25*m[i] if sirt else 0),y0+t[i]*boy,kal*m[i]],[o-e[i]*(1 if not sirt else .55)*m[i],y0+t[i]*boy,0],[o-(e[i]*.25*m[i] if sirt else 0),y0+t[i]*boy,-kal*m[i]]]
    P=X.reshape(-1,3); F=[]; 
    for i in range(n-1):
        for j in range(4): a,b,c,d=i*4+j,i*4+(j+1)%4,(i+1)*4+j,(i+1)*4+(j+1)%4; F+=[[a,c,b],[b,c,d]]
    return P,np.array(F+[[0,1,2],[0,2,3]])
def kabza(s,b0,b1,r=.014,renk_='3a2616',y='R',tur='deri'): V,F=boru([[0,b0,0],[0,(b0+b1)/2,0],[0,b1,0]],[r,r*1.12,r],10); s.elde(V,F,tur,renk_,y)
def kilic(s,boy=.80,en=.026,renk_='b9bec4',tur='metal',y='R',kav=0.,bal='6d6a60',kab='3a2616',uc=.18,kal=.006,sirt=False,egim=0.,gen=.095):
    P,F=agiz(boy,en,kal,uc,kav,.075,12,sirt); s.elde(P,F,tur,renk_,y,True,egim=egim); V,F=boru([[0,-.075,0],[0,.075,0]],[.014,.013],10); s.elde(V,F,'deri',kab,y,egim=egim); V,F=boru(egri([-gen,.075,0],[gen,.075,0],[0,-.018,0],7),[.007,.010,.013,.015,.013,.010,.007],8); s.elde(V,F,tur,bal,y,egim=egim); V,F=kure((0,-.092,0),.021,10,8); s.elde(V,F,tur,bal,y,egim=egim)
def balta(s,boy=.62,b=1.,renk_='8f949a',tur='metal',cift=False,y='R',sap='5a3c24',alt=-.22):
    V,F=boru([[0,alt,0],[.008,boy*.4,0],[0,boy,0]],[.017*b**.4,.015*b**.4,.017*b**.4],10); s.elde(V,F,'ahsap',sap,y)
    for sx in ((1,-1) if cift else (1,)):
        t=np.linspace(-1,1,9); X=[]
        for q in t: X.append([[sx*(.015),boy-.05*b+q*.045*b,.014*b],[sx*(.075*b),boy-.05*b+q*.055*b,.008*b],[sx*(.155*b-.045*b*q*q),boy-.05*b+q*.125*b,0],[sx*(.075*b),boy-.05*b+q*.055*b,-.008*b],[sx*(.015),boy-.05*b+q*.045*b,-.014*b]])
        X=np.array(X); P=X.reshape(-1,3); F=[]
        for i in range(8):
            for j in range(4): a,b_,c,d=i*5+j,i*5+j+1,(i+1)*5+j,(i+1)*5+j+1; F+=[[a,b_,c],[b_,d,c]]
        F+=[[0,1,2],[0,2,3],[0,3,4],[40,42,41],[40,43,42],[40,44,43]]; F=np.array(F); s.elde(P,F if sx>0 else F[:,::-1],tur,renk_,y,True)
    V,F=boru([[0,boy-.12*b,0],[0,boy+.02*b,0]],.024*b**.5,8); s.elde(V,F,tur,np.asarray(renk(renk_))*.7,y)
def tokmak(s,boy=.75,b=1.,renk_='6d7176',tur='pas',y='R',alt=-.30,diken=0,sap='4a3220'):
    V,F=boru([[0,alt,0],[.006,boy*.4,0],[0,boy,0]],[.019,.018,.021],10); s.elde(V,F,'ahsap',sap,y); L=.15*b; r=.075*b
    V,F=boru([[-L,boy,0],[-L*.92,boy,0],[-L*.5,boy,0],[-L*.42,boy,0],[L*.42,boy,0],[L*.5,boy,0],[L*.92,boy,0],[L,boy,0]],np.array([.86,1,1,.8,.8,1,1,.86])*r,8); s.elde(V,F,tur,renk_,y,True)
    for i in range(diken): a=i*2.4; o=np.array([(i%3-1)*L*.6,cos(a)*r,sin(a)*r]); V,F=boru([o+[0,boy,0],o*[1,1.9,1.9]+[0,boy,0]],[.016*b,.001],6); s.elde(V,F,tur,renk_,y,True)
def topuz(s,boy=.5,r=.075,renk_='5a3c24',tur='ahsap',diken=12,y='R'):
    V,F=boru([[0,-.14,0],[.01,boy*.4,0],[-.008,boy*.8,0],[0,boy+.08,0],[0,boy+.10,0]],[.017,.024,r*.8,r,r*.7],12); s.elde(V,F,tur,renk_,y)
    for i in range(diken): a=i*2.4; h=boy*.55+(boy*.55)*(i/diken); o=np.array([cos(a),0,sin(a)]); V,F=boru([o*r*.7+[0,h,0],o*(r+.055)+[0,h+.01,0]],[.012,.001],6); s.elde(V,F,'pas','8a8d92',y,True)
def mizrak(s,boy=1.15,alt=-.75,renk_='8f949a',tur='pas',uc='uclu',y='R',sap='54402c'):
    V,F=boru([[0,alt,0],[.006,0,0],[0,boy,0]],.015,9); s.elde(V,F,'ahsap',sap,y)
    if uc=='uclu':
        V,F=boru(egri([-.085,boy+.02,0],[.085,boy+.02,0],[0,-.04,0],7),.011,7); s.elde(V,F,tur,renk_,y)
        for x in(-.085,0,.085): P,F=agiz(.24 if x==0 else .19,.018,.008,.6,0,boy+(.0 if x==0 else .02),7); s.elde(P+[x,0,0],F,tur,renk_,y,True)
    else: P,F=agiz(.24,[.020,.042,.030],.009,.7,0,boy-.01,8); s.elde(P,F,tur,renk_,y,True)
def kalkan(s,r=.30,renk_='6b4a2b',cember='6d7176',y='L',ic=0.,kare=False,arma=None,tur='ahsap',cem='pas'):
    """ön kolun dışında yuvarlak ya da uzun kalkan"""
    a,e=s.n(y+' Forearm'),s.n(y+' Hand'); d=bir(e-a); sx=1 if y=='L' else -1; dis=bir(np.cross(d,[0,0,1])*-sx); dis=dis if dis[0]*sx>0 else -dis; 
    dis=bir(dis+[0,0,.0]); u=bir(np.cross([0,0,1.],dis)); v=np.cross(dis,u); c=a+(e-a)*.72+dis*.085; N=28; M_=6; X=[]; 
    for i in range(M_+1):
        q=i/M_; th=np.arange(N)*2*pi/N
        if kare: rx=r*.72*q; rz=r*1.25*q; x=np.sign(cos(th))*np.abs(cos(th))**.55*rx; z=np.sign(sin(th))*np.abs(sin(th))**.55*rz*(1+.0*q)
        else: x=cos(th)*r*q; z=sin(th)*r*q
        X.append(c+u*0+x[:,None]*v+z[:,None]*u+dis*((.055*(1-q*q)))[None] if np.ndim(1-q) else c+x[:,None]*v+z[:,None]*u+dis*.055*(1-q*q))
    X=np.array(X); W=np.eye(22)[np.full(X.size//3,KI[y+' Forearm'])]; s._izg(X[::-1] if sx>0 else X,tur,renk_,W,True,None,.012)
    V,F=boru(np.r_[X[-1],X[-1][:1]],.012,7,False); s.kati(V,F,KI[y+' Forearm'],cem,cember); V,F=kure(c+dis*.055,(.055,.055,.055),14,9); s.kati(V,F,KI[y+' Forearm'],cem,cember)
    if arma: 
        for a_ in(0,pi/2): V,F=boru([c+dis*.063+(v*cos(a_)+u*sin(a_))*r*.9*q-dis*.045*q*q for q in np.linspace(-1,1,9)],.013,6); s.kati(V,F,KI[y+' Forearm'],cem,cember)
def yayelde(s,y='L',renk_='5b3a20',b=.66):
    t=np.linspace(-1,1,28); V,F=boru(np.stack([-.0+.20*(1-t**2)-.20,t*b,0*t],1)*[1,1,1],.017*(1-.62*np.abs(t)),8); s.elde(V,F,'ahsap',renk_,y); V,F=boru([[-.20,-b,0],[-.20,b,0]],.0028,4); s.elde(V,F,'keten','d8d0bc',y)
def asa2(s,renk_='4a3422',boy=1.05,alt=-.75,tas=None,catal=5,buk=.03,y='R'):
    t=np.linspace(alt,boy,26); V,F=boru(np.c_[buk*sin(t*5),t,buk*.8*cos(t*7)],np.linspace(.013,.024,26)*(1+.18*sin(t*23)),8); s.elde(V,F,'ahsap',renk_,y); o=np.array([buk*sin(boy*5),boy,buk*.8*cos(boy*7)])
    for q in range(catal): a_=q*2*pi/catal+.4; V,F=boru(egri(o-[0,.04,0],o+[cos(a_)*.03,.24+.03*(q%2),sin(a_)*.03],[cos(a_)*.085,0,sin(a_)*.085],10),np.linspace(.015,.003,10),6); s.elde(V,F,'ahsap',renk_,y)
    if tas: V,F=kristal(o+[0,.02,0],o+[0,.18,0],.040,6,3); s.elde(V,F,'isik',tas,y,True)
def migfer(s,renk_='6a6e75',tur='metal',goz='ffb040',gozt=1.,tepe=0.,yarik=True,kiv=.028,alt=-.275):
    """yüzü kapatan miğfer; göz yarığının içi karanlık, gözler ışıklı"""
    u,zc,rx,rz=s.kafa(); nu=48; th=np.arange(nu)*2*pi/nu; prof=np.array([(.04,.030+tepe),(.42,.026+tepe*.6),(.78,.006),(1.0,-.045),(1.09,-.10),(1.10,-.155),(1.05,-.21),(.98,-.245),(1.04,alt)]); q_=prof; t_=np.linspace(0,1,len(prof)); T=np.linspace(0,1,18); pr=np.c_[PchipInterpolator(t_,q_[:,0])(T),PchipInterpolator(t_,q_[:,1])(T)]; X=np.zeros((18,nu,3))
    for i,(k,y) in enumerate(pr): a=np.where(th>pi,th-2*pi,th); on=np.exp(-(a/.42)**2)*np.clip((-y-.04)/.07,0,1); X[i]=np.stack([sin(th)*(rx+.018)*k,np.full(nu,y),cos(th)*(rz+.020)*k+on*kiv],1)
    X+=[0,u,zc]; W=np.eye(22)[np.full(18*nu,KI['Head'])]; s._izg(X,tur,renk_,W,True,None,.008)
    yz=lambda x,y:zc+cos(np.arcsin(np.clip(x/((rx+.018)*1.09),-1,1)))*(rz+.020)*1.09+np.exp(-(np.arcsin(np.clip(x/((rx+.018)*1.09),-1,1))/.42)**2)*kiv*np.clip((-y-.04)/.07,0,1)
    if yarik:
        for sx in(1,-1):
            x=np.linspace(.012,.066,7)*sx; y_=-.112+.010*(np.abs(x)/.066); V,F=boru(np.stack([x,u+y_,yz(x,y_)-.004],1),[.006,.012,.013,.013,.012,.010,.004],8,yon=None); s.kati(V,F,KI['Head'],'kara','050505')
            V,F=boru(np.stack([x[1:6],u+y_[1:6],yz(x[1:6],y_[1:6])+.0065],1),np.array([.002,.0062,.0078,.0062,.002])*gozt,8); s.kati(V,F,KI['Head'],'isik',goz)
        V,F=boru([[0,u-.02,yz(np.array(0.),-.02)+.0],[0,u-.09,yz(np.array(0.),-.09)+.004],[0,u-.25,yz(np.array(0.),-.25)*1.0-.002]],[.004,.008,.004],6); s.kati(V,F,KI['Head'],tur,np.asarray(renk(renk_))*.8)
        for sx in(1,-1):
            for i in range(4): x=sx*(.022+.012*i); y0=-.175-.004*i; V,F=boru([[x,u+y0,yz(np.array(x),y0)+.001],[x*1.0,u+y0-.045,yz(np.array(x),y0-.045)*.997]],.0032,5); s.kati(V,F,KI['Head'],'kara','040404')
def boynuz(s,a,yon,boy,r,buk,renk_='3a332c',tur='boynuz',kem='Head',n=14,seg=9,cift=True,halka=.12):
    """a noktasından yön boyunca kıvrılan boynuz; çift ise aynalanır"""
    a=np.asarray(a,float); yon=bir(np.asarray(yon,float)); t=np.linspace(0,1,n)
    for sx in((1,-1) if cift else (1,)):
        P=a+yon*boy*t[:,None]+np.asarray(buk)*(t*t)[:,None]*boy; P=P*[sx,1,1]; V,F=boru(P,r*(1-t)**.75*(1+halka*sin(t*46)*(1-t))+.0012,seg); s.kati(V,F,KI[kem],tur,renk_)
def omuzluk(s,renk_,tur='metal',b=1.,kat=3,diken=0,dr='2a2622'):
    for y_,sx in(('L',1),('R',-1)):
        c=s.n(y_+' UpperArm')
        for i in range(kat):
            V,F=kure((0,0,0),((.088-.006*i)*b,.064*b,(.090-.006*i)*b),18,9); V[:,1]=np.maximum(V[:,1],-.012*b); s.parca(R.from_euler('z',-sx*(20+17*i),degrees=True).apply(V)+c+[sx*(.016+.040*i)*b,(.024-.042*i)*b,0],F,s.agirlik(V+c),tur,renk_)
        for i in range(diken): a=(i-(diken-1)/2)*.55; o=c+np.array([sx*.02,.07*b,sin(a)*.07*b]); V,F=boru(egri(o,o+np.array([sx*.075,.105,sin(a)*.05])*b,[sx*.02,-.01,0],7),np.linspace(.019,.001,7)*b,7); s.parca(V,F,s.agirlik(np.repeat(o[None],len(V),0)),'boynuz',dr)
def burun(s):
    V=s.bas['p']; m=(np.abs(V[:,0])<.012)&(V[:,1]>s.n('Head')[1]+.0); i=np.nonzero(m)[0]; return V[i[V[i,2].argmax()]].copy()
def yogur(s,merkez,sig,kay=(0,0,0),bu=0.,ayna=False,yer=('bas',)):
    """yüzü yerel olarak iter ya da şişirir"""
    for sx in((1,-1) if ayna else (1,)):
        c=np.asarray(merkez)*[sx,1,1]; sg=np.asarray(sig,float)
        for y in[s.bas]+s.sac: d=(y['p']-c)/sg; w=np.exp(-(d**2).sum(1))[:,None]; y['p']=y['p']+w*(np.asarray(kay)*[sx,1,1])+w*(y['p']-c)*bu
def bas_boy(s,k,ky=None):
    c=s.n('Head'); 
    for y in[s.bas]+s.sac: w=y['w'][:,KI['Head']][:,None]; y['p']=y['p']+w*(y['p']-c)*(np.array([k,ky or k,k])-1)
def kulak(s,boy=.13,renk_='6f8f3a',gen=.030,yuk=-.0,arka=.25,ust=.35,tur='et'):
    u,zc,rx,rz=s.kafa(); bn=burun(s); 
    for sx in(1,-1):
        a=np.array([sx*rx*.93,bn[1]+.018+yuk,zc-.005]); d=bir(np.array([sx*1.,ust,-arka])); t=np.linspace(0,1,9); w=np.sin(np.clip(t*1.05+.16,0,1)*pi)**.8*gen*(1-.15*t); up=bir(np.cross(d,[0,0,-sx])); X=[]
        for i in range(9): c=a+d*boy*t[i]; q=np.arange(10)*2*pi/10; X.append(c+np.outer(cos(q)*w[i],up)+np.outer(sin(q)*(w[i]*.22+.002),np.cross(up,d))-np.outer(np.cos(q)**2*0+(1-np.abs(cos(q)))*w[i]*.35,np.cross(up,d))*sx)
        s._izg(np.array(X)[::sx],tur,renk_,np.eye(22)[np.full(90,KI['Head'])],True)
def gozisik(goz='ffd040',guc=230):
    """göz kürelerini boyar ve ışıtır: (yüz boyası sonrası, köşe işareti)"""
    def f(ag,im,s):
        a=np.array(im); Y=s.B//2; m=(ag['bol']==0); u=ag['u'][m]*[s.B,-s.B]+[0,s.B]; g=(u[:,0]>Y*.20)&(u[:,0]<Y*.36)&(u[:,1]>Y*.83)&(ag['p'][m][:,2]>s.kafa()[1]+.03)
        yy,xx=np.mgrid[:Y,:Y]; r_=np.hypot(xx-Y*.262,yy-Y*.932); c=renk(goz)*255; 
        mk=(r_<Y*.066)[...,None]; a[:Y,:Y]=np.where(mk,np.where((r_<Y*.010)[...,None],[12,4,2],np.where((r_<Y*.035)[...,None],c,c*.45)),a[:Y,:Y]); x=ag['x']; j=np.nonzero(m)[0][g]; x[j,2]=guc; x[j,1]=200; return ag,Image.fromarray(a)
    return f
# ---- hareket takımları
K1=dict(stab=[['durt',.16,.26,1],['capraz',.2,.44,1]],lunge=[['ziplama',.3,.55,1]],slam=[['yarma',.3,.56,1],['kes',.19,.27,1]],sweep=[['savur',.08,.2,1],['capraz',.2,.44,1]],shoot=[['firlat',.38,.49,1]],cast=[['buyu_at',.1,.3,1]],x=[['kes',.19,.27,1],['capraz',.2,.44,1],['yarma',.3,.56,1]])
K2=dict(stab=[['durt2',.18,.27,1]],lunge=[['yarma2',.38,.51,1]],slam=[['yarma2',.38,.51,1]],sweep=[['savur2',.1,.3,1],['don2',.36,.49,1]],shoot=[['savur2',.1,.3,1]],cast=[['buyu_cagir',.4,.7,1]],x=[['yarma2',.38,.51,1],['savur2',.1,.3,1]])
KC=dict(stab=[['cift1',.2,.45,1],['durt',.16,.26,1]],lunge=[['ziplama',.3,.55,1]],slam=[['cift2',.2,.48,1]],sweep=[['cift3',.18,.27,1]],shoot=[['firlat',.38,.49,1]],cast=[['buyu_cagir',.4,.7,1]],claw=[['cift3',.18,.27,1]],x=[['cift1',.2,.45,1],['cift3',.18,.27,1]])
KB_=dict(stab=[['durt',.16,.26,1]],lunge=[['yarma',.3,.56,1]],slam=[['yarma',.3,.56,1]],sweep=[['savur',.08,.2,1]],shoot=[['buyu_at',.1,.3,1]],cast=[['buyu_cagir',.4,.7,1]],x=[['buyu_at',.1,.3,1]])
KO=dict(stab=[['tekme',.2,.35,1]],lunge=[['tekme',.2,.35,1]],slam=[['tekme',.2,.35,1]],sweep=[['tekme',.2,.35,1]],shoot=[['ok',.30,.52,1]],cast=[['ok',.30,.52,1]],x=[['ok',.30,.52,1]])
def al(dur='dur_m',gard='gard_kilic',yur='yur_m',kos='kos_m',**k): return dict(dur=dur,gard=gard,yur=yur,kos=kos,kukre='kizgin',yere='olum3',olum='olum1',olum2='olum2',**k)
