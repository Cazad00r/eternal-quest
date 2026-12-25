# Leviathan ve Cam Yürüyen: "Dragon Head" ve "Horror Monster", grab3d (CC0) + bizim gövde, yüzgeç, kristal, boya, iskelet ve hareketler
import sys; k=sys.argv[1]; from insanla import *; pi=np.pi; from yapay import *; r=np.random.default_rng(8)
def ham(a,hedef):
    P=np.fromfile('/tmp/y/ham_%s.P'%a,'<f4').reshape(-1,3).astype(float); U=np.fromfile('/tmp/y/ham_%s.U'%a,'<f4').reshape(-1,2).astype(float); F=np.fromfile('/tmp/y/ham_%s.F'%a,'<u4').reshape(-1,3).astype(int); im=[Image.open('/tmp/y/ham_%s_%d.img'%(a,i)).convert('RGB') for i in(0,1)]; g=dict(P=P,F=F,U=np.c_[U[:,0],1-U[:,1]],W=None); Pn,Fn,Un,_=indir(g,hedef); return Pn,Fn,Un,im[1],im[0]
if k=='camyuru':
    P,F,U,ren,nor=ham('horror-monster',26000); p0=np.zeros((22,3)); J=dict(Pelvis=(0,1.26,.04),Spine=(0,1.36,.03),Spine1=(0,1.49,.01),Spine2=(0,1.63,-.02),Neck=(0,1.88,-.03),Head=(0,1.965,.01))
    for y,sx in(('L',1),('R',-1)): J.update({y+' Clavicle':(sx*.05,1.80,-.03),y+' UpperArm':(sx*.205,1.82,-.09),y+' Forearm':(sx*.335,1.40,-.10),y+' Hand':(sx*.415,1.10,-.045),y+' Thigh':(sx*.10,1.22,.06),y+' Calf':(sx*.165,.74,.09),y+' Foot':(sx*.215,.27,-.12),y+' Toe0':(sx*.25,.05,.04)})
    for b,v in J.items(): p0[KI[b]]=v
    uc={'Head':(0,2.18,.05)}; 
    for y,sx in(('L',1),('R',-1)): uc.update({y+' Hand':(sx*.46,.82,.03),y+' Toe0':(sx*.27,.02,.17)})
    seg=[]; co={'Pelvis':'Spine','Spine':'Spine1','Spine1':'Spine2','Spine2':'Neck','Neck':'Head'}
    for y in 'LR': co.update({y+' Clavicle':y+' UpperArm',y+' UpperArm':y+' Forearm',y+' Forearm':y+' Hand',y+' Thigh':y+' Calf',y+' Calf':y+' Foot',y+' Foot':y+' Toe0'})
    D=np.zeros((len(P),22))
    for i,b in enumerate(KB): a=p0[i]; e=np.asarray(uc[b]) if b in uc else p0[KI[co[b]]]; d_=e-a; t=np.clip(((P-a)@d_)/(d_@d_),0,1); D[:,i]=np.linalg.norm(P-a-t[:,None]*d_,axis=1)
    for y,sx in(('L',1),('R',-1)):
        m=P[:,0]*sx<-.0; D[m][:,0]
        for b in(' Thigh',' Calf',' Foot',' Toe0',' UpperArm',' Forearm',' Hand'): D[m,KI[y+b]]+=.5
    kol=(np.abs(P[:,0])>.24)&(P[:,1]<1.75); D[kol][:,0]; 
    for b in('Pelvis','Spine','Spine1','Spine2','L Thigh','R Thigh','L Calf','R Calf'): D[kol&(P[:,1]>.80)&(np.abs(P[:,0])>.27),KI[b]]+=.5
    W=1/(D+.012)**5; W[W<W.max(1,keepdims=True)*.06]=0; W/=W.sum(1,keepdims=True); W=yumusakW(W,F,len(P),3)
    P,n,q=poza(P,W,p0,uclar={y+' Hand':np.asarray(uc[y+' Hand'])-p0[KI[y+' Hand']] for y in 'LR'},duz=.8); P=irilt(P,W,n,{'Forearm':1.15,'UpperArm':1.12,'Spine2':1.10,'Spine1':1.05,'Calf':1.15,'Thigh':1.12})
    ag=agyap(P,F,U,W,26,.4); B=2048; a=np.asarray(ren.resize((B,B),Image.LANCZOS),float)/255; nm=np.asarray(nor.resize((B,B),Image.LANCZOS),float)/127.5-1; L=a.mean(2); L=(L-np.percentile(L,3))/(np.percentile(L,97)-np.percentile(L,3)); eg=np.clip(1-nm[...,2],0,1); tp,tn,_,M=texel(ag,B); h=hucre(tp,.085,3); hh=h[0] if isinstance(h,tuple) else h; print('hücre',type(h),np.shape(hh),np.min(hh),np.max(hh))
    n1=fbm(tp,5,4,2); isk=np.clip(nm[...,0]*.55+nm[...,1]*.65,0,1); t=np.clip(L*.55+isk*.9+.25*(n1-.5),0,1); C=kar(np.broadcast_to(renk('0c3542'),(B,B,3)),renk('4fb4c6'),t**1.2); C=kar(C,renk('e2fbff'),ss(isk,.38,.75)*.85); C=kar(C,renk('8a6ad0'),ss(fbm(tp,3,3,9),.52,.70)*.45); ct=ss(np.abs(fbm(tp,9,3,8)-.5),.010,.0); C=kar(C,renk('d8fbff'),ct*.9); im=resimYap(np.clip(C,0,1),M); ag['x'][:,1]=215; ag['x'][:,2]=26; ag['x'][:,0]=np.clip(ag['x'][:,0]*1.1,60,255); im,pal=palet(im,ag,[renk('bff4ff'),renk('6fd8f0'),renk('e8ffff'),renk('9a7ae8')]); ag0=dict(ag)
    say=0
    for b,ade,sp,bo,ka,yon in(('Spine2',16,(.14,.16,.10),.34,.034,(0,.55,-1.)),('Spine1',9,(.10,.12,.08),.24,.028,(0,.35,-1.)),('L UpperArm',9,(.09,.07,.09),.30,.032,(.7,1.,-.2)),('R UpperArm',9,(.09,.07,.09),.30,.032,(-.7,1.,-.2)),('Head',11,(.08,.05,.08),.20,.020,(0,1.,-.35)),('L Forearm',7,(.05,.14,.05),.26,.026,(.6,.2,-.7)),('R Forearm',7,(.05,.14,.05),.26,.026,(-.6,.2,-.7)),('L Calf',4,(.05,.12,.05),.18,.022,(.3,.3,-1.)),('R Calf',4,(.05,.12,.05),.18,.022,(-.3,.3,-1.)),('L Thigh',4,(.06,.12,.06),.14,.022,(1.,.2,0)),('R Thigh',4,(.06,.12,.06),.14,.022,(-1.,.2,0))):
        for i in range(ade):
            c=n[KI[b]]+r.normal(size=3)*np.asarray(sp)+[0,.10 if b=='Head' else .0,-.06 if b.startswith('Spine') else 0]; p,no,w=yuzde(ag0,c); dy=bir(no*.45+np.asarray(yon)+r.normal(size=3)*.28); V,Fk=kristal(p-dy*.03,p+dy*bo*r.uniform(.4,1.2),ka*r.uniform(.6,1.2),5+i%2,i+say); ag=ekle(ag,V,Fk,pal[[0,1,1,2,3][r.integers(5)]],w,(245,250,70,0),True); say+=1
    # göğüste ışık, gözler
    fr=ag0['p'][(ag0['w'][:,KI['Spine2']]>.5)&(np.abs(ag0['p'][:,0])<.03)]; z=fr[:,2].max(); V,Fk=kristal([0,n[KI['Spine2']][1]-.06,z-.02],[0,n[KI['Spine2']][1]+.12,z-.01],.040,6,2); ag=ekle(ag,V,Fk,pal[2],KI['Spine2'],(255,250,220,0),True)
    hv=ag0['p'][ag0['w'][:,KI['Head']]>.7]; 
    for sx in(1,-1):
        m=hv[(np.abs(hv[:,0]-sx*.034)<.012)&(np.abs(hv[:,1]-(n[KI['Head']][1]+.085))<.02)]; p=m[m[:,2].argmax()] if len(m) else np.array([sx*.034,n[KI['Head']][1]+.085,.1]); V,Fk=kure(p-[0,0,.004],(.017,.011,.012),10,7); ag=ekle(ag,V,Fk,pal[2],KI['Head'],(255,240,240,0))
    # sağ kolda cam kılıç
    P_=np.array(X0['R Hand'])*0; V,Fk=kristal([0,-.05,0],[0,.95,.0],.055,6,4); V=V*[1,1,.45]; ag=ekle(ag,takili(V,n,1.,'R',.05),Fk,pal[0],KI['R Hand'],(250,250,85,0),True)
    al=dict(dur='dur_agir',gard='gard_yum',yur='yur_agir',kos='kos_agir',kukre='kizgin',yere='olum3',olum='olum1',olum2='olum2'); bitir(k,ag,n,im,kb=.006,lod=(18000,5600,2200),al=al,vur=dict(stab=[['durt',.16,.26,1],['capraz',.2,.44,1]],lunge=[['ziplama',.3,.55,1]],slam=[['yarma',.3,.56,1],['yarma2',.38,.51,1]],sweep=[['savur',.08,.2,1],['capraz',.2,.44,1]],shoot=[['firlat',.38,.49,1]],cast=[['buyu_cagir',.4,.7,1]],x=[['capraz',.2,.44,1],['yarma',.3,.56,1]]))
if k=='leviathan':
    P,F,U,ren,nor=ham('dragon-head',17000); s=1.12; P=P*s; B=2048; H_=B//2; base=P[P[:,1]<.03*s]; c0=base.mean(0); rx,rz=np.ptp(base[:,0])/2,np.ptp(base[:,2])/2; print('taban',c0,rx,rz); kal=.92; P=P+[0,kal,0]
    yol=np.array([[0,kal+.05,c0[2]],[0,kal-.25,c0[2]-.015],[0,kal-.62,c0[2]-.10],[0,.02,c0[2]-.34],[0,-.12,c0[2]-.72],[0,.26,c0[2]-1.10],[0,.58,c0[2]-1.46],[0,.24,c0[2]-1.84],[0,-.14,c0[2]-2.16],[0,.10,c0[2]-2.48],[0,.36,c0[2]-2.72],[0,.42,c0[2]-2.98]]); from scipy.interpolate import CubicSpline as CS
    ty=np.r_[0,np.cumsum(np.linalg.norm(np.diff(yol,axis=0),axis=1))]; ty/=ty[-1]; n_=96; T=np.linspace(0,1,n_); Y=CS(ty,yol)(T); tn_=bir(np.gradient(Y,axis=0)); yan=np.array([1.,0,0]); ust=bir(np.cross(tn_,yan)*1.); ust=np.where((ust@np.array([0,0,-1.]) if 0 else ust[:,2]*0+1)[:,None]>0,ust,ust); ust=bir(np.cross(yan,tn_)) # sırt yönü
    # baştaki sırt -z yönündedir
    sg=1 if ust[0][2]<0 else -1; ust=ust*sg; R0=np.interp(T,[0,.10,.22,.45,.62,.80,.93,1],[1.,1.02,1.12,1.05,.86,.52,.22,.10]); seg=30; th=np.arange(seg)*2*pi/seg if 'pi' in globals() else np.arange(seg)*2*np.pi/seg; X=np.array([Y[i]+np.outer(np.sin(th)*rx*.98*R0[i],yan)+np.outer(np.cos(th)*rz*.98*R0[i],ust[i]) for i in range(n_)]); Fb=[]
    for i in range(n_-1):
        for j in range(seg): a,b=i*seg+j,i*seg+(j+1)%seg; Fb+=[[a,a+seg,b+seg],[a,b+seg,b]]
    Fb=np.array(Fb); Vb=X.reshape(-1,3); nn=normal(Vb,Fb); Fb=Fb if ((nn*(Vb-np.repeat(Y,seg,0))).sum(1).mean()>0) else Fb[:,::-1]
    Ub=np.zeros((len(Fb),3,2)); jj=Fb%seg; ii=Fb//seg; ju=jj.astype(float); m=(ju.max(1)-ju.min(1))>seg/2; ju[m]=np.where(ju[m]<seg/2,ju[m]+seg,ju[m]); Ub[...,0]=.5+.5*(ju/(seg)*.96+.02)*.5; Ub[...,1]=1-(ii/(n_-1))*.98-.01; Ub[...,1]=Ub[...,1]*1. # sağ yarıda 512 genişlik, tam boy
    # iskelet
    JJ=['kok','b1','b2','bas','k1','k2','k3','k4','k5','k6','k7']; par=[-1,0,1,2,0,4,5,6,7,8,9]; yk=lambda t:CS(ty,yol)(t); q=[.30,.17,.03]; hb=np.array([0,kal+.62*s,c0[2]+.02]); p0=np.array([yk(q[0]),yk(q[1]),yk(q[2]),hb]+[yk(t) for t in(.38,.48,.57,.66,.75,.84,.92)]); 
    tb=np.array([q[0],q[1],q[2]]+[.38,.48,.57,.66,.75,.84,.92]); ib=[0,1,2,4,5,6,7,8,9,10]
    def Wt(t): 
        o=np.zeros((len(t),11)); sr=np.argsort(tb); tt=tb[sr]; ii_=np.array(ib)[sr]; k_=np.clip(np.searchsorted(tt,t)-1,0,len(tt)-2); f=np.clip((t-tt[k_])/(tt[k_+1]-tt[k_]),0,1); f=f*f*(3-2*f); o[np.arange(len(t)),ii_[k_]]+=1-f; o[np.arange(len(t)),ii_[k_+1]]+=f; return o
    Wb=Wt(np.repeat(T,seg)); hy=(P[:,1]-kal)/s; w3=ss(hy,.26,.62)[:,None]; Wh=np.zeros((len(P),11)); Wh[:,2]=1; Wh=Wh*(1-w3)+np.eye(11)[np.full(len(P),3)]*w3
    S=np.zeros((B,B,3)); a=np.asarray(ren.resize((H_,H_),Image.LANCZOS),float)/255; nm=np.asarray(nor.resize((H_,H_),Image.LANCZOS),float)/127.5-1; L=a.mean(2); yes=ss(a[...,1]-a[...,0],-.02,.07); ker=np.clip(L/(np.median(L)+.02),0,2.2); tg=kar(renk('8d8a6c')*(ker*.72)[...,None],renk('12404e')*(ker**1.1)[...,None],yes); kr=(a[...,0]>.45)&(a[...,1]<.32); tg=np.where(kr[...,None],a*[.75,.5,.55],tg); isk=np.clip(nm[...,1]*.8+nm[...,0]*.3,0,1); tg=np.clip(tg*(1-.7*(1-np.clip(nm[...,2],0,1)))[...,None]+isk[...,None]*renk('3f8f98')*.35,0,1); S[:H_,:H_]=tg
    # pullu gövde kaplaması: sağ yarı
    hh,ww=B,H_//1; v,u=np.mgrid[:hh,:512]; SL=26; ST=150; row=v/hh*ST; off=(np.floor(row)%2)*.5; cu=(u/512*SL+off)%1-.5; cv=row%1; dd=np.sqrt((cu*1.05)**2+(cv-.15)**2*.9); pul=np.clip(1-dd/.72,0,1); kon=ss(dd,.62,.74); kar_=np.random.default_rng(3).random((200,60))[(row.astype(int))%200,((u/512*SL+off).astype(int))%60]; ph=u/512*2*np.pi; kn_=np.cos(ph/ .96); sirt_=ss(kn_,.35,.95); ka_=ss(-kn_,.45,.85); g=np.broadcast_to(renk('12404e'),(hh,512,3))*(.55+.75*pul+.35*(kar_-.5))[...,None]; g=kar(g,renk('0a2230')*(.6+.8*pul)[...,None],sirt_*.75); bant=np.abs(((v/hh*46)%1)-.5)*2; g=kar(g,renk('a8a884')*(.45+.6*ss(bant,.0,.35))[...,None],ka_); g=g*(1-.55*kon*(1-ka_))[...,None]; nk=ss(fbm(np.stack([u/512*3,v/hh*18,0*u],2),2.,3,4),.56,.66)*(1-ka_); g=kar(g,renk('49c6c0')*(.5+.7*pul)[...,None],nk*.55); S[:,H_:H_+512]=g
    # sağ kenar: yüzgeç zarı ve düz renkler
    v2,u2=np.mgrid[:H_,:480]; ram=np.abs(((u2/480*9)%1)-.5)*2; z=kar(renk('1c6a78')*(.5+.5*(1-v2/H_))[...,None],renk('d06a4a')*.8,ss(v2/H_,.55,1.)*.6); z=z*(.62+.5*ram)[...,None]; S[:H_,H_+528:H_+528+480]=z; pal=[]
    for i,c in enumerate(('7ff0ea','e8d8a0','c9c4a4','0a2230')): S[H_+20+i*120:H_+120+i*120,H_+540:H_+1000]=renk(c); pal.append(((H_+770)/B,1-(H_+70+i*120)/B))
    pal=[pal[i] for i in range(4)]; S[H_:,:H_]=renk('12404e'); im=Image.fromarray((S.clip(0,1)*255).astype('u1'))
    ag1=ayir(P,F,U*.5+[0,.5],Wh); Ub2=Ub.copy(); Ub2[...,0]=(H_+4+(ju/seg)*504)/B; ag2=ayir(Vb,Fb,Ub2,Wb); m=len(ag1['p']); ag={q:np.r_[ag1[q],ag2[q]+(m if q=='f' else 0)] for q in('p','f','u','w')}; ag['n']=normal(ag['p'],ag['f'],np.unique(np.round(ag['p'],5),axis=0,return_inverse=True)[1].reshape(-1)); ao=golge(ag['p'],ag['f'],ag['n'],20,.5,zemin=False) ; n0=len(ao); ag['x']=np.c_[ao*255,np.full(n0,165),np.full(n0,14),np.zeros(n0)]; ag['kn']=np.zeros(n0); ag0=dict(ag)
    FU=lambda u,v:np.c_[(H_+532+np.asarray(u)*470)/B,1-(6+(1-np.asarray(v))*(H_-12))/B]
    def yuzgec(ag,X,W,x=(240,140,38,0)):
        a,b=X.shape[:2]; Fz=[]
        for i in range(a-1):
            for j in range(b-1): q=i*b+j; Fz+=[[q,q+1,q+b],[q+1,q+b+1,q+b]]
        V=X.reshape(-1,3); uu=FU(np.repeat(np.linspace(0,1,a),b),1-np.tile(np.linspace(0,1,b),a)); Fz=np.array(Fz); 
        for ff in(Fz,Fz[:,::-1]): ag=ekle(ag,V+normal(V,ff)*.002,ff,uu,W,x)
        return ag
    # sırt yelkenleri: boyun, hörgüçler
    for a0,a1,h_ in((.16,.40,.30),(.44,.66,.40),(.72,.93,.26)):
        t=np.linspace(a0,a1,19); C_=CS(ty,yol)(t); dr=np.stack([np.interp(t,T,ust[:,i]) for i in range(3)],1); dr=bir(dr); tg_=bir(np.gradient(C_,axis=0)); rr=np.interp(t,T,R0)*rz; prof=np.sin(np.linspace(.08,.96,19)*np.pi)**.7*h_*(1-.22*(np.arange(19)%2)); X=np.stack([C_+dr*(rr*.88+prof*q)[:,None]+tg_*(prof*.55*q)[:,None] for q in np.linspace(0,1,5)],1); ag=yuzgec(ag,X,Wt(np.repeat(t,5)))
        for i in range(0,19,2): V,Fk=boru(np.stack([C_[i]+dr[i]*(rr[i]*.8+prof[i]*1.05*q)+tg_[i]*(prof[i]*.58*q) for q in np.linspace(0,1,5)]),[.018,.015,.012,.008,.002],6); ag=ekle(ag,V,Fk,pal[2],Wt(np.full(len(V),t[i])),(230,120,0,0))
    # yan yüzgeçler ve kuyruk
    for sx in(1,-1):
        o=yk(.20)+np.array([sx*rx*.95,0,.02]); el=[o+np.array([sx*.62,.10-.16*i,-.10-.17*i])*(1-.07*i) for i in range(7)]; X=np.array([[o+np.array([0,.03-.035*i,-.03*i])+(e-o)*q+np.array([0,.07*np.sin(q*np.pi),0]) for q in np.linspace(0,1,8)] for i,e in enumerate(el)]); W=Wt(np.full(56,.20)); ag=yuzgec(ag,X,W)
        for i in range(7): V,Fk=boru(X[i],np.linspace(.020,.003,8),6); ag=ekle(ag,V,Fk,pal[2],Wt(np.full(len(V),.20)),(230,120,0,0))
        o=yk(.985); el=[o+np.array([sx*(.46-.05*i),.30-.13*i,-.34-.05*i]) for i in range(6)]; X=np.array([[o+(e-o)*q for q in np.linspace(0,1,6)] for e in el]); ag=yuzgec(ag,X,Wt(np.full(36,.98)))
        for i in range(6): V,Fk=boru(X[i],np.linspace(.016,.002,6),6); ag=ekle(ag,V,Fk,pal[2],Wt(np.full(len(V),.98)),(230,120,0,0))
        # solungaç yelpazesi
        o=hb+np.array([sx*.19*s,-.05,-.03]); el=[o+np.array([sx*(.30-.02*abs(i-2)),.26-.13*i,-.20]) for i in range(6)]; X=np.array([[o+(e-o)*q for q in np.linspace(0,1,6)] for e in el]); ag=yuzgec(ag,X,np.eye(11)[np.full(36,3)])
        for i in range(6): V,Fk=boru(X[i],np.linspace(.014,.002,6),6); ag=ekle(ag,V,Fk,pal[2],3,(230,120,0,0))
    # gözler: koyu göz çukurundaki en öndeki nokta aranır
    hd=ag0['p'][:m]; 
    for sx in(1,-1):
        c=np.array([sx*.105*s,kal+.585*s,.115*s]); i=np.argmin(((hd-c)**2).sum(1)); V,Fk=kure(hd[i]-ag0['n'][i]*.006,.020*s,10,8); ag=ekle(ag,V,Fk,pal[0],3,(255,230,230,0))
    par_=par; d=dict(J=JJ,par=par_,p0=p0); bz=(np.tile([0,0,0,1.],(11,1)),np.zeros(3)); si=lambda f,a,ax=2:None; H={}
    def dalga(sn,g,b,kf=9):
        A=[]
        for t in np.linspace(0,1,kf): f=2*np.pi*t; A.append((t,{'b1':(3*g*np.sin(f),0,5*g*np.sin(f+.6)),'b2':(4*g*np.sin(f-.5),4*g*np.sin(f),5*g*np.sin(f)),'bas':(-6*g*np.sin(f-.9),7*g*np.sin(f-.4),3*g*np.sin(f-.8)),'k1':(6*b*np.sin(f),5*b*np.sin(f),0),'k2':(-9*b*np.sin(f-.7),6*b*np.sin(f-.7),0),'k3':(9*b*np.sin(f-1.4),6*b*np.sin(f-1.4),0),'k4':(-9*b*np.sin(f-2.1),8*b*np.sin(f-2.1),0),'k5':(10*b*np.sin(f-2.8),9*b*np.sin(f-2.8),0),'k6':(-10*b*np.sin(f-3.5),10*b*np.sin(f-3.5),0),'k7':(12*b*np.sin(f-4.2),14*b*np.sin(f-4.2),0)},(0,.05*np.sin(f),0)))
        return yapay(d,bz,sn,A,dongu=True)
    H['dur']=dalga(4.2,1,.8); H['yur']=dalga(1.9,1.2,1.4)
    H['isir']=yapay(d,bz,1.4,[(0,{}),(.34,{'kok':(-6,0,0),'b1':(-16,0,0),'b2':(-20,0,0),'bas':(26,0,0)},(0,.08,-.20)),(.44,{'kok':(-7,0,0),'b1':(-18,0,0),'b2':(-22,0,0),'bas':(28,0,0)},(0,.09,-.22)),(.58,{'kok':(12,0,0),'b1':(30,0,0),'b2':(34,0,0),'bas':(-42,0,0)},(0,-.05,.35)),(.70,{'kok':(12,0,0),'b1':(31,0,0),'b2':(36,0,0),'bas':(-38,8,0)},(0,-.05,.35)),(1,{})])
    H['sup']=yapay(d,bz,1.5,[(0,{}),(.36,{'b1':(4,-26,18),'b2':(8,-34,16),'bas':(4,-20,0)}),(.46,{'b1':(4,-28,20),'b2':(8,-36,18),'bas':(4,-22,0)}),(.62,{'b1':(18,30,-18),'b2':(22,38,-16),'bas':(-16,26,0)}),(.72,{'b1':(18,36,-20),'b2':(22,44,-18),'bas':(-14,30,0)}),(1,{})])
    H['puskur']=yapay(d,bz,1.5,[(0,{}),(.38,{'b1':(-14,0,0),'b2':(-22,0,0),'bas':(-18,0,0)},(0,.10,-.10)),(.48,{'b1':(-15,0,0),'b2':(-24,0,0),'bas':(-20,0,0)},(0,.11,-.12)),(.60,{'b1':(8,0,0),'b2':(14,0,0),'bas':(8,0,0)},(0,.0,.12)),(.80,{'b1':(8,0,0),'b2':(14,4,0),'bas':(6,-4,0)},(0,.0,.12)),(1,{})])
    H['kukre']=yapay(d,bz,2.,[(0,{}),(.25,{'b1':(10,0,0),'b2':(14,0,0),'bas':(18,0,0)}),(.42,{'b1':(-10,0,0),'b2':(-18,0,0),'bas':(-34,0,0)},(0,.14,0)),(.6,{'b1':(-11,0,4),'b2':(-20,10,0),'bas':(-36,8,6)},(0,.15,0)),(.78,{'b1':(-10,0,-4),'b2':(-19,-10,0),'bas':(-35,-8,-6)},(0,.14,0)),(1,{})])
    H['olum']=yapay(d,bz,2.6,[(0,{}),(.2,{'b1':(-14,0,0),'b2':(-20,0,0),'bas':(-34,0,0)},(0,.1,0)),(.55,{'kok':(4,0,20),'b1':(20,0,34),'b2':(24,0,30),'bas':(10,0,24)},(0,-.35,0)),(.75,{'kok':(4,0,26),'b1':(22,0,44),'b2':(24,0,36),'bas':(4,0,20)},(0,-.62,0)),(1,{'kok':(4,0,28),'b1':(22,0,46),'b2':(24,0,38),'bas':(2,0,18)},(0,-.80,0))])
    kl={a:(c[0],1.6 if a=='yur' else 0.,c[2],c[3]) for a,c in H.items()}; V_=[['isir',.40,.57,1]]; print(ag['p'].min(0),ag['p'].max(0),len(ag['f']))
    yaz(k,ag,JJ,par_,p0,kl,im,kay=[],bas=3,yuz=[0,.08,.25],uz=dict(boyun=[2,3],govde=[1]),kb=.008,lod=(20000,6500,2600),vur=dict(stab=V_,lunge=V_,slam=[['isir',.40,.57,1]],sweep=[['sup',.40,.60,1]],shoot=[['puskur',.42,.60,1]],cast=[['puskur',.42,.60,1]],x=V_))
