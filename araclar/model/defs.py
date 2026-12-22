from rig import *
i=WB.index
def setw(Z,m,d): # d: kemik->değer dizisi
    q=np.zeros((m.sum(),len(WB)))
    for k,v in d.items(): q[:,i(k)]=v[m] if hasattr(v,'__len__') else v
    Z[m]=q; return Z
def skirt(Y,Z,m,y0,y1,cx,a,sp=.06): # y0 bel, y1 etek ucu
    t=a*np.clip((y0-Y[:,1])/(y0-y1),0,1)**.8; l=ss(-sp,sp,Y[:,0]-cx); return setw(Z,m,{'torso':1-t,'legL':t*l,'legR':t*(1-l)})
# ---- Genç savaşçı
JB=dict(torso=(.115,.80,-.08),head=(.112,1.285,-.085),armR=(-.035,1.185,-.10),armL=(.265,1.185,-.10),foreR=(-.105,.955,-.115),foreL=(.335,.955,-.115),handR=(-.14,.675,-.085),handL=(.345,.675,-.10),legR=(.025,.80,-.08),legL=(.215,.80,-.08),shinR=(-.012,.43,-.075),shinL=(.247,.43,-.075),footR=(-.03,.09,-.12),footL=(.27,.09,-.12),floor=(.115,0,-.08),pit=1.10)
def sB(J): return dict(torso=([(J['torso'],(J['torso'][0],1.2,-.08)),((.02,1.0,-.08),(.03,1.16,-.09)),((.21,1.0,-.08),(.20,1.16,-.09)),((.03,.85,-.08),(.2,.85,-.08))],1.0),head=([((.112,1.33,-.08),(.112,1.46,-.04))],1.0),armR=([((-.05,1.15,-.10),J['foreR'])],1),armL=([((.28,1.15,-.10),J['foreL'])],1),foreR=([((-.108,.935,-.115),J['handR'])],1),foreL=([((.337,.935,-.115),J['handL'])],1),legR=([(J['legR'],J['shinR'])],1),legL=([(J['legL'],J['shinL'])],1),shinR=([((-.014,.41,-.08),J['footR']),(J['footR'],(-.09,.04,.03))],1),shinL=([((.249,.41,-.08),J['footL']),(J['footL'],(.31,.04,.03))],1))
def rB(Y,Z,st):
    x,y,z=Y.T; arm=(Z[:,i('foreR')]+Z[:,i('foreL')]+Z[:,i('armR')]+Z[:,i('armL')])>.5
    if st=='pre':
        hand=((x<-.10)&(y<.93)&(y>.6)&(z<.0)&(z>-.16)&(x<-.115+.03*(y<.74)))|((x>.315)&(y<.93)&(y>.62)&(z<-.03)&(x>.33-.02*(y<.75)))
        up=(y>=.93)&(y<1.14)&((x<-.034+.10*np.clip(y-.95,0,.3))|(x>.262)); Z=setw(Z,up&(x<.1),{'armR':1.}); Z=setw(Z,up&(x>.1),{'armL':1.}); inn=(y>.93)&(y<1.09)&~up; Z=setw(Z,inn,{'torso':1.}); rB.arm=hand|up|((arm)&(y>1.09)); m=(y<.95)&(y>.578)&~rB.arm&(x<.33)&~((x>.27)&(y<.62)); m&=~((y<.60)&(np.abs(z+.08)<.06)&0>0)
        # eteğin altındaki bacak yüzeyi zaten görünmüyor
        rB.sk=m; Z=skirt(Y,Z,m,.93,.59,.115,.62)
        rB.sc=(((x>.26+.0*y)&(y<.95)&(y>.28)&~rB.arm)&((z>-.0)|(x>.335)|((z<-.17)&(x>.33))|((y<.45)&(x>.36))|((y>.6)&(x>.29))))
        Z[rB.arm&(y<.93)]=0; Z[rB.arm&(y<.93)&(x<.1),i('foreR')]=1; Z[rB.arm&(y<.93)&(x>.1),i('foreL')]=1
        rB.d={'torso':.72,'legL':.28}; Z=setw(Z,rB.sc,rB.d)
        rB.bag=(x<-.045)&(x>-.12)&(y<.86)&(y>.66)&~rB.arm; Z=setw(Z,rB.bag,{'torso':.7,'legR':.3})
    if st=='end':
        Z=setw(Z,rB.sc,rB.d); rr=rB.arm&(y<.8); Z[rr]=0; Z[rr&(x<.1),i('foreR')]=1; Z[rr&(x>.1),i('foreL')]=1
        q=y>1.36; Z[q]=0; Z[q,0]=0; Z[q,i('head')]=1
    return Z
# ---- Zırhlı savaşçı
JW=dict(torso=(-.008,.93,-.02),head=(-.018,1.635,.02),armR=(-.265,1.485,-.035),armL=(.245,1.485,-.035),foreR=(-.395,1.215,-.05),foreL=(.38,1.215,-.05),handR=(-.455,.885,.02),handL=(.445,.885,.02),legR=(-.125,.93,-.03),legL=(.108,.93,-.03),shinR=(-.215,.485,-.025),shinL=(.20,.485,-.025),footR=(-.262,.10,-.07),footL=(.262,.10,-.07),floor=(-.008,0,-.02),pit=1.36)
def sW(J): return dict(torso=([(J['torso'],(-.01,1.5,0)),((-.13,1.05,0),(-.13,1.45,-.02)),((.12,1.05,0),(.12,1.45,-.02)),((-.17,1.54,-.03),(.15,1.54,-.03))],1),head=([((-.018,1.68,.03),(-.018,1.82,.07))],1),armR=([((-.285,1.45,-.035),J['foreR'])],1),armL=([((.265,1.45,-.035),J['foreL'])],1),foreR=([((-.40,1.20,-.05),J['handR'])],1),foreL=([((.385,1.20,-.05),J['handL'])],1),legR=([(J['legR'],J['shinR'])],1),legL=([(J['legL'],J['shinL'])],1),shinR=([((-.217,.46,-.03),J['footR']),(J['footR'],(-.32,.05,.12))],1),shinL=([((.202,.46,-.03),J['footL']),(J['footL'],(.32,.05,.12))],1))
def rW(Y,Z,st):
    x,y,z=Y.T; arm=(Z[:,i('foreR')]+Z[:,i('foreL')])>.5
    if st=='pre':
        rW.far=(np.abs(x+.008)>.33+.0*y)&(y>.78); rW.fr=(np.abs(x+.008)>np.where(y<1.0,.36,.30+.25*np.clip(y-1.2,0,.2)))&(y>.78)&(y<1.355)&(np.abs(x+.008)+.45*(y-1.2)>.33)
        m=(y<1.06)&(y>.60)&~rW.far; m|=(y<=.62)&(y>.495)&(np.abs(x+.01)<.075)&(np.abs(z+.02)>.0); m|=(y<=.62)&(y>.48)&(z<-.16); m|=(y<=.62)&(y>.495)&(x>.05)&(x<.13)&(z>.12)
        rW.sk=m; Z=skirt(Y,Z,m,1.05,.55,-.008,.6)
        g=rW.fr; Z[g]=0; Z[g&(x<0),i('foreR')]=1; Z[g&(x>0),i('foreL')]=1
    if st=='end':
        # omuzluk plakaları gövdeyle kolu eşit paylaşır, bileklik ve eldiven sert kalır
        g=rW.fr&(y<1.12); Z[g]=0; Z[g&(x<0),i('foreR')]=1; Z[g&(x>0),i('foreL')]=1
        q=y>1.70; Z[q]=0; Z[q,i('head')]=1
    return Z
# ---- Cehennem şövalyesi
JH=dict(torso=(.04,.85,-.14),head=(.04,1.47,-.08),armR=(-.29,1.36,-.17),armL=(.39,1.36,-.17),foreR=(-.43,1.03,-.12),foreL=(.555,1.04,-.18),handR=(-.44,1.0,.23),handL=(.565,.62,-.13),weapon=(-.44,1.0,.235),legR=(-.09,.82,-.15),legL=(.18,.82,-.15),shinR=(-.21,.50,-.13),shinL=(.31,.50,-.13),footR=(-.27,.13,-.20),footL=(.35,.13,-.20),floor=(.04,0,-.15),pit=1.2)
def sH(J): return dict(torso=([(J['torso'],(.04,1.36,-.16)),((-.10,1.0,-.15),(-.12,1.32,-.17)),((.18,1.0,-.15),(.2,1.32,-.17))],1),head=([((.04,1.55,-.05),(.04,1.72,-.02))],1),armR=([((-.33,1.32,-.17),J['foreR'])],1),armL=([((.43,1.32,-.17),J['foreL'])],1),foreR=([((-.43,1.03,-.08),J['handR'])],1),foreL=([((.555,1.02,-.18),J['handL'])],1),legR=([(J['legR'],J['shinR'])],1),legL=([(J['legL'],J['shinL'])],1),shinR=([((-.215,.47,-.13),J['footR']),(J['footR'],(-.31,.06,0))],1),shinL=([((.315,.47,-.13),J['footL']),(J['footL'],(.4,.06,0))],1))
def rH(Y,Z,st):
    x,y,z=Y.T
    if st=='pre':
        A=np.array([-.405,.10,.03]);B=np.array([-.485,1.55,.33]); d=B-A; l=np.linalg.norm(d); d/=l; q=(Y-A)@d; r=np.linalg.norm(Y-A-q[:,None]*d,axis=1)
        rH.st=((r<np.where(y<.30,.085,.062))&((y<.895)|(y>1.125))&(y<1.6))|((y>1.46)&(x<-.2)&(z>.16)); rH.st&=~((y<.12)&(z<-.03))
        Z=setw(Z,rH.st,{'weapon':1.}); rH.hl=(x>.395+.05*(z<-.2))&(y>.45)&(y<1.02)&(z>-.42); Z=setw(Z,rH.hl,{'foreL':1.}); rH.hr=(x<-.285)&(y>.84)&(y<1.165)&~rH.st; Z=setw(Z,rH.hr,{'foreR':1.}); hh=rH.hl|rH.hr
        rH.cape=(z<-.27)&(y<1.36)&(y>.1)&(np.abs(x-.04)<.42)&~rH.st&(Z[:,i('foreL')]+Z[:,i('armL')]+Z[:,i('armR')]<.5); m=(y<.95)&(y>.145)&(np.abs(x-.04)<.30+.12*np.clip((.8-y)/.5,0,1))&~rH.st&~hh; leg=(y<.70)&~hh&(np.hypot(x-np.where(x<.05,-.245,.335),(z+.13)*.8)<.155)
        m&=~leg; rH.cape&=~hh; rH.sk=m&~rH.cape; Z=skirt(Y,Z,rH.sk,.95,.25,.04,.5); t=.32*np.clip((.95-y)/.75,0,1); lf=ss(-.12,.12,x-.04); Z=setw(Z,rH.cape,{'torso':1-t,'legL':t*lf,'legR':t*(1-lf)})
    if st=='end':
        Z=setw(Z,rH.st,{'weapon':1.}); q=(y>1.60)&(np.abs(x-.04)<.42)&~rH.st&(z>-.16)&~((np.abs(x-.04)>.33)&(y<1.68)); Z[q]=0; Z[q,i('head')]=1
        g=rH.hl&(y<.9); Z[g]=0; Z[g,i('foreL')]=1
    return Z
M=dict(genc=('urw6es6e',JB,sB,rB),savasci=('plhat',JW,sW,rW),cehennem=('sjfny7oo',JH,sH,rH))
