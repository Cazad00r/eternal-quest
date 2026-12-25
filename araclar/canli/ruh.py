# Ayaz ruhu (beden Rocketbox, giysi bizim) ve mantar adam (bütünüyle bizim yontumuz)
import sys; k=sys.argv[1]; from silah import *; r=np.random.default_rng(7)
if k=='wisp':
    s=Kisi('Female_Adult_08',irilik={'Forearm':.90,'UpperArm':.90,'Hand':1.12}); s.etek(s.bel+.05,-.16,'9fc4dc',.02,15,.030,arka=1.5,yir=.42,nu=96,nv=18); s.gizle(-.2,s.bel-.02); s.etek(s.bel+.03,s.diz-.10,'cfe6f2',.10,11,.024,.024,'keten',yir=.32,tohum=5); s.yelek(s.bel-.02,'8fb6d2','kumas',.011,v=.14,kol=.8); s.kusak(s.bel+.03,.05,'d9f1fb',off=.026,tur='kumas'); s.omuz(.066,.23,'c2deee',gen=.012,kat=11,tur='keten'); s.pelerin('a9cde2',.05,1.5,acik=.20,kat=9,tur='keten')
    for y in 'LR': s.tup(y+' Forearm',y+' Hand',-.05,1.0,[.012,.024,.060,.110],'b4d4e8','keten',gen=.010)
    u,zc,rx,rz=s.kafa()
    for i in range(13): # buz tacı
        a=(i-6)/6*1.9; o=np.array([sin(a)*(rx+.004),u-.050-.012*abs(a),zc+cos(a)*(rz+.004)]); V,F=kristal(o-[0,.03,0],o+np.array([sin(a)*.07,(.19 if i==6 else .15 if i%2==0 else .08),cos(a)*.045]),.013,6,i); s.kati(V,F,KI['Head'],'isik',['bff2ff','e9fcff'][i%2],sert=True)
    for y,sx in(('L',1),('R',-1)): # omuz ve parmak buzları
        for i in range(6): o=s.n(y+' UpperArm')+[sx*(.02+.02*i),.055-.012*i,.02*(i%3-1)]; V,F=kristal(o-[0,.03,0],o+np.array([sx*(.07+.02*i),.17-.018*i,-.05+.02*(i%3)]),.014,6,i+20); s.kati(V,F,KI[y+' UpperArm'],'isik',['bff2ff','e9fcff'][i%2],sert=True)
    for i in range(3): a=i*2.1; V,F=kristal([0,.0+.05*i,.05],[.03*sin(a),.16+.05*i,.05+.03*cos(a)],.022,6,i+40); s.elde(V,F,'isik','c9f6ff',sert=True)
    def g(c,*_): l=(c*[.35,.45,.2]).sum(2,keepdims=True); return np.clip(kar(renk('2c5674')*(.4+1.2*l),renk('dff4ff'),ss(l[...,0],.22,.62)),0,1)
    def son(ag,im,s_):
        ag,im=gozisik('d8fbff',235)(ag,im,s_); x=ag['x']; y=ag['p'][:,1]; m=x[:,2]<20; x[m,2]=(34+62*ss(y,.75,.0))[m]; x[m,1]=np.maximum(x[m,1],70); return ag,im
    s.bitir(k,beden_boya('a9cde2','8fb6d2','8fb6d2',s,el=g),yuz=lambda h,P,N,M,s_:(lambda m,l:np.clip(kar(g(h),renk('b9dcec')*(.50+2.6*l)[...,None],m),0,1))(ss(h.mean(2),.26,.14)*np.maximum(ss(P[...,2],s_.kafa()[1]+.075,s_.kafa()[1]+.045),ss(P[...,1],s_.kafa()[0]-.075,s_.kafa()[0]-.05)),h.mean(2)),sac_renk=lambda c:np.clip(gri(c,(.86,.97,1.08),1.5)+.22,0,1),son=son,dosya_lod=(11000,3300,1200),pr=.38,uc=.62,al=al('dur_f','gard_buyu','ziril','ziril') if 0 else dict(dur='dur_f',gard='gard_buyu',yur='dur_f',kos='dur_f',kukre='buyu_cagir',yere='olum3',olum='olum2',olum2='olum1'),vur=dict(stab=[['buyu_at',.1,.3,1]],lunge=[['firlat',.38,.49,1]],slam=[['buyu_cagir',.4,.7,1]],sweep=[['savur',.08,.2,1]],shoot=[['buyu_at',.1,.3,1]],cast=[['buyu_cagir',.4,.7,1]],x=[['buyu_at',.1,.3,1]]))
if k=='shroom':
    from yontu import _ob,_al
    p0=np.zeros((22,3)); J=dict(Pelvis=(0,.255,0),Spine=(0,.315,0),Spine1=(0,.385,0),Spine2=(0,.455,-.005),Neck=(0,.535,-.005),Head=(0,.575,0))
    for y,sx in(('L',1),('R',-1)): J.update({y+' Clavicle':(sx*.05,.500,-.005),y+' UpperArm':(sx*.135,.490,-.005),y+' Forearm':(sx*.225,.375,-.005),y+' Hand':(sx*.290,.265,.010),y+' Thigh':(sx*.075,.240,0),y+' Calf':(sx*.090,.145,.008),y+' Foot':(sx*.100,.050,-.005),y+' Toe0':(sx*.106,.022,.060)})
    for b,v in J.items(): p0[KI[b]]=v
    def don_(pr,n=40,kx=1.,kz=1.): # döndürme gövdesi
        P=np.array([[sin(a)*q*kx,y,cos(a)*q*kz] for q,y in pr for a in np.arange(n)*2*pi/n]); F=[]; m=len(pr)
        for i in range(m-1):
            for j in range(n): a,b=i*n+j,i*n+(j+1)%n; F+=[[a,b,b+n],[a,b+n,a+n]]
        P=np.r_[P,[[0,pr[0][1],0],[0,pr[-1][1],0]]]; c=len(P)-2
        for j in range(n): F+=[[c,(j+1)%n,j],[c+1,(m-1)*n+j,(m-1)*n+(j+1)%n]]
        return P,np.array(F)
    govde=don_([(.075,.175),(.125,.20),(.150,.25),(.155,.31),(.142,.38),(.128,.45),(.118,.52),(.112,.58),(.105,.66)],40,1.,.90)
    L=[govde]
    for y,sx in(('L',1),('R',-1)):
        q=lambda b:np.array(J[y+' '+b]); L+=[boru([q('UpperArm')*[.7,1,1],q('UpperArm')+[0,.005,0],(q('UpperArm')+q('Forearm'))/2+[sx*.006,0,0],q('Forearm'),(q('Forearm')+q('Hand'))/2,q('Hand')],[.050,.046,.036,.036,.040,.036],12),boru([q('Thigh')+[0,.03,0],q('Thigh'),q('Calf'),q('Foot')+[0,.02,0],q('Foot')-[0,.035,0]],[.066,.070,.056,.058,.066],12),kure(q('Hand')+[sx*.010,-.022,.004],(.040,.044,.040),12,9)]
        for i,(dx,dz) in enumerate(((.030,.040),(.044,.010),(.036,-.022),(-.010,.046))): a=q('Hand')+[sx*(.010+dx*.4),-.045,dz*.5]; L.append(boru([a,a+[sx*dx*.55,-.050,dz*.35],a+[sx*dx*.45,-.100,dz*.55+.014],a+[sx*dx*.2,-.135,dz*.55+.034]],[.0165,.0140,.0105,.0035],8))
        for i in range(5): a=(i-2)*.52; d=np.array([sin(a)*1.,0,cos(a)]); o=q('Foot')+[0,-.030,.010]; L.append(boru([o,o+d*.055+[0,-.002,0],o+d*.100+[0,-.010,0],o+d*(.135+.02*(i%2))+[0,-.017,0]],[.026,.020,.013,.004],8))
    # yüz: kaş çıkıntısı, burun kökü, ağız çevresi
    Zf=lambda y:np.interp(y,[.25,.31,.38,.45,.52,.58,.66],[.150,.155,.142,.128,.118,.112,.105])*.90
    L+=[boru(egri([-.105,.560,Zf(.56)-.022],[.105,.560,Zf(.56)-.022],[0,-.030,.050],12),[.012,.018,.022,.023,.021,.018,.018,.021,.023,.022,.018,.012],9),boru([[0,.545,.10],[0,.505,.128],[0,.470,.142],[0,.455,.125]],[.012,.016,.024,.012],10)]
    P,F=erit([kapat(*a) for a in L],.0062,3,.5)
    def oy(P,F,v,f):
        a,b=_ob(P,F),_ob(v,f); m=a.modifiers.new('b','BOOLEAN'); m.object=b; m.operation='DIFFERENCE'; m.solver='EXACT'; R_=_al(a); bpy.data.objects.remove(a); bpy.data.objects.remove(b); return R_
    P,F=oy(P,F,*kure((0,.378,.150),(.088,.044,.070),28,16))
    for sx in(1,-1): P,F=oy(P,F,*kure((sx*.050,.520,.118),(.030,.021,.032),18,12))
    N=normal(P,F); lif=fbm(P*[1,.16,1],42,3,4)-.5; P=P+N*(lif*.012*ss(P[:,1],.02,.10))[:,None]+N*((fbm(P,16,3,2)-.5)*.010)[:,None]
    seg=[(KI['Pelvis'],(0,.20,0),(0,.29,0),.15),(KI['Spine'],(0,.31,0),(0,.36,0),.15),(KI['Spine1'],(0,.385,0),(0,.43,0),.14),(KI['Spine2'],(0,.455,0),(0,.51,0),.13),(KI['Head'],(0,.575,0),(0,.70,0),.12)]
    for y in 'LR':
        q=lambda b:np.array(J[y+' '+b]); seg+=[(KI[y+' UpperArm'],q('UpperArm')*[1.12,1,1],q('Forearm'),.045),(KI[y+' Forearm'],q('Forearm'),q('Hand'),.042),(KI[y+' Hand'],q('Hand'),q('Hand')+[0,-.15,.02],.045),(KI[y+' Thigh'],q('Thigh')-[0,.02,0],q('Calf'),.065),(KI[y+' Calf'],q('Calf'),q('Foot'),.058),(KI[y+' Foot'],q('Foot'),q('Toe0'),.055),(KI[y+' Toe0'],q('Toe0'),q('Toe0')+[0,0,.08],.05)]
    def agr(P,F,t=5): W=yakinAg(P,seg,.35,22); return yumusakW(W,F,len(P),t)
    P1,F1=seyrelt(P,F,9500); W1=agr(P1,F1)
    # şapka: sarkık, çatlak kenarlı, altı lamelli
    nu,pr=96,[(.012,.905),(.10,.893),(.20,.853),(.285,.785),(.335,.705),(.352,.640),(.340,.612),(.318,.606),(.250,.632),(.160,.655),(.100,.662)]
    th=np.arange(nu)*2*pi/nu; X=[]
    for i,(q,y) in enumerate(pr):
        t=q/.352; qq0_=q; dl=.030*sin(3*th+.7)+.018*sin(7*th+2.); lam=(.0085*sin(nu/2*th+pi/2) if 7<=i<=9 else 0); yy_=y+.055+.16*(cos(th)*qq0_)+dl*t**2*(1 if i<8 else .8)+lam-.035*t**2*(cos(th)<-.3)*(-cos(th)); qq=q*(1+.05*sin(2*th+1.2)*t+.03*sin(5*th)*t); X.append(np.stack([sin(th)*qq+.02*(y-.6),yy_,cos(th)*qq*.98-.012+.05*(y-.6)*-1],1))
    X=np.array(X); a,b=X.shape[:2]; Fc=[]
    for i in range(a-1):
        for j in range(b): p_,q_=i*b+j,i*b+(j+1)%b; Fc+=[[p_,p_+b,q_+b],[p_,q_+b,q_]]
    Pc=np.r_[X.reshape(-1,3),[[X[0][:,0].mean(),.908,X[0][:,2].mean()]]]; Fc+=[[a*b,j,(j+1)%b] for j in range(b)]; Fc=np.array(Fc); ust=np.r_[np.repeat(np.arange(a)<6,b),True]; Wc=np.eye(22)[np.full(len(Pc),KI['Head'])]
    # yaka: yırtık etek halkası
    m=64; tt=np.arange(m)*2*pi/m; Xy=np.array([np.stack([sin(tt)*q,y+w*(.018*sin(5*tt)+.022*sin(11*tt+1)),cos(tt)*q*.92],1) for q,y,w in((.108,.475,0),(.150,.462,.2),(.182,.425,.6),(.198,.385,1.),(.192,.386,1.),(.172,.425,.6),(.140,.452,.2),(.106,.462,0))]); Xy[:,:,1]-=.0; on=np.maximum(cos(tt),0)**2; Xy[1:7,:,0]*=1; 
    # öne düşmesin: ağzı kapatmaması için önde yukarı kıvrılır
    Xy[1:7,:,1]+=.030*on; Fy=[]
    for i in range(7):
        for j in range(m): p_,q_=i*m+j,i*m+(j+1)%m; Fy+=[[p_,p_+m,q_+m],[p_,q_+m,q_]]
    Py=Xy.reshape(-1,3); Fy=np.array(Fy); Wy=np.eye(22)[np.full(len(Py),KI['Spine2'])]*.8+np.eye(22)[np.full(len(Py),KI['Spine1'])]*.2
    fx=lambda P_,F_:F_ if (normal(P_,F_)*(P_-P_.mean(0))).sum()>0 else F_[:,::-1]
    Fc,Fy=fx(Pc,Fc),fx(Py,Fy); V=np.r_[P1,Pc,Py]; Fa=np.r_[F1,Fc+len(P1),Fy+len(P1)+len(Pc)]; Wa=np.r_[W1,Wc,Wy]; bo=np.r_[np.zeros(len(P1)),np.where(ust,1,2),np.full(len(Py),3)]
    # siğiller
    g=[]; 
    while len(g)<46:
        h_=np.arccos(1-r.random()*.80); a_=r.uniform(0,2*pi); i=np.interp(sin(h_)*.352,[q for q,_ in pr[:6]],range(6)); j=a_/(2*pi)*b; i0=min(4,int(i)); c=X[i0,int(j)%b]*(1-i+i0)+X[i0+1,int(j)%b]*(i-i0); R_=r.uniform(.013,.036)*(1.15-.35*(i/5))
        if all(np.linalg.norm(c-q)>(R_+w)*1.02 for q,w in g): g.append((c,R_))
    Nc=normal(Pc,Fc); tc=cKDTree(Pc)
    for c,R_ in g:
        n_=bir(Nc[tc.query(c)[1]]); v,f=kure((0,0,0),(R_,R_*.55,R_),10,6); v=v*(1+.9*(fbm(v/R_*.9+c*50,1.3,2,3)-.5))[:,None]; y_=n_; x_=bir(np.cross(y_,[.3,.1,1.])); z_=np.cross(x_,y_); v=v@np.array([x_,y_,z_])+c+n_*R_*.10; Fa=np.r_[Fa,f+len(V)]; V=np.r_[V,v]; Wa=np.r_[Wa,np.eye(22)[np.full(len(v),KI['Head'])]]; bo=np.r_[bo,np.full(len(v),4)]
    P,n,q=poza(V,Wa,p0,uclar={y+' Hand':np.array([.0,-1,.1]) for y in 'LR'},duz=.7); sakla=P
    B=2048; ag=kur(P,Fa,Wa,58,30,.35); kk=ag['k']; ek=np.c_[bo[kk][:,None]==np.arange(5),V[kk]].astype(float); pP,pN,pE,M=texel(ag,B,ek); no=pE[...,:5].argmax(2); q0=pE[...,5:8]
    n1=fbm(q0,14,4,2); n2=fbm(q0,60,3,5); lf=fbm(q0*[1,.10,1],70,3,6); C=kar(renk('8f7f5c'),renk('d8c9a0'),ss(lf*.7+n1*.3,.32,.62)); C=kar(C,renk('5b5a34'),.65*ss(q0[...,1],.24,.05)+.35*ss(n1,.55,.72)); C=C*(.80+.35*n2)[...,None]; C=kar(C,renk('4a2f22'),.8*ss(np.abs(q0[...,0]),.27,.33)*(q0[...,1]<.27)) # parmak uçları koyu
    ag_=((q0[...,0]/.094)**2+((q0[...,1]-.378)/.050)**2<1)&(q0[...,2]>.03); gz=(((np.abs(q0[...,0])-.050)/.036)**2+((q0[...,1]-.520)/.028)**2<1)&(q0[...,2]>.03); C=kar(C,renk('2a0d0c'),ag_*.92); C=kar(C,renk('1a100c'),gz*.85)
    kir=kar(renk('6e0d0a'),renk('c4281a'),ss(n1,.30,.62)); ry=np.hypot(q0[...,0],q0[...,2]); kir=kar(kir,renk('e8702a'),.45*ss(ry,.27,.36)); kir=kir*(.78+.35*fbm(q0*[1,.4,1],46,3,8))[...,None]; ct=ss(np.abs(fbm(q0,9,3,12)-.5),.012,0); kir=kar(kir,renk('3a0806'),ct*.7); lm=kar(renk('6a5a40'),renk('d9c9a2'),.5+.5*sin(np.arctan2(q0[...,0],q0[...,2]+.012)*nu/2+pi/2)); lm=lm*(.45+.6*ss(ry,.10,.33))[...,None]; yk=kar(renk('b8a67e'),renk('e6dab8'),lf)*(.7+.4*n2)[...,None]; sg_=renk('ece2c6')*(.62+.5*n2)[...,None]
    for i,c in((1,kir),(2,lm),(3,yk),(4,sg_)): C=np.where((no==i)[...,None],c,C)
    im=resimYap(C,M); im,pal=palet(im,ag,[renk('b6ff5a'),renk('e6dcb8'),renk('ff9a30')]); x=ag['x']; bk=bo[kk]; x[:,1]=np.select([bk==1,bk==4],[185,60],55); x[bk==2,2]=44; W_=ag['w']; T0=np.linalg.inv(np.eye(3)) 
    # dişler ve gözler: gövde duruşu poza ile gövdede değişmez
    top=lambda b:np.eye(22)[b]
    dn=n-p0; ks=dn[KI['Spine1']]; ka=dn[KI['Head']]
    for u_ in(1,-1):
        for i in range(8 if u_>0 else 7):
            x_=(i-(3.5 if u_>0 else 3))*.021; e=np.sqrt(max(0,1-(x_/.092)**2)); y_=.378+u_*.044*e; z_=Zf(y_)*np.sqrt(max(0,1-(x_/.14)**2))-.010; V_,Fk=boru(np.array([[x_,y_+u_*.008,z_-.004],[x_*.98,y_-u_*.012,z_+.004],[x_*.93,y_-u_*(.034+.010*(i%2)),z_+.001]])+ks,[.0085,.0070,.0008],7); ag=ekle(ag,V_,Fk,pal[1],KI['Spine1'],(235,150,0,0))
    for sx in(1,-1): V_,Fk=kure(np.array([sx*.050,.519,.098])+dn[KI['Spine2']],(.019,.015,.013),12,8); ag=ekle(ag,V_,Fk,pal[0],KI['Spine2'],(255,235,215,0))
    # sırtında ve omzunda küçük mantarlar
    for c,R_,b_ in(((.11,.475,-.075),.050,'Spine2'),((-.095,.43,-.10),.040,'Spine1'),((-.12,.505,-.03),.034,'Spine2'),((.06,.36,-.135),.032,'Spine1')):
        c=np.array(c); d=bir(c*[1,0,1]+[0,.10,0]); o=c+dn[KI[b_]]; V_,Fk=boru([o-d*.02,o+d*R_*.9],[R_*.22,R_*.2],8); ag=ekle(ag,V_,Fk,pal[1],KI[b_],(210,50,0,0)); v,f=kure((0,0,0),(R_,R_*.62,R_),14,8); v[:,1]=np.maximum(v[:,1],-R_*.12); x_=bir(np.cross(d,[.2,.1,1.])); v=v@np.array([x_,d,np.cross(x_,d)])+o+d*R_*.95; ag=ekle(ag,v,f,pal[2],KI[b_],(235,170,28,0))
    bitir(k,ag,n,im,kb=.005,lod=(11000,3300,1200),al=dict(dur='gard_yum',gard='gard_yum',yur='yur_ziril',kos='kos_agir',kukre='kizgin',yere='olum3',olum='olum1',olum2='olum2'),vur=dict(claw=[['cift3',.18,.27,1],['capraz',.2,.44,1]],puff=[['buyu_cagir',.4,.7,1]],stab=[['yumruk',.29,.36,1]],slam=[['yarma',.3,.56,1]],cast=[['buyu_cagir',.4,.7,1]],x=[['kros',.13,.21,1],['cift3',.18,.27,1]]))
