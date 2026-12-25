import sys; k=sys.argv[1]; from giysi import *
gri=lambda c,q=(1,1,1),a=1.:np.repeat(c.mean(2,keepdims=True)*a,3,2)*np.array(q)
ASA=dict(dur='dur_asa',gard='dur_asa',yur='yur_asa')
KM=dict(al=dict(dur='dur_m',gard='dur_m',yur='yur_m',kos='kos_m'),oyala=['bak_m','kol_m','dusun_m']); KF=dict(al=dict(dur='dur_f',gard='dur_f',yur='yur_f',kos='kos_f'),oyala=['bak_f','toz_f','dusun_f'])
if k=='borin':
    s=Kisi('Delivery_Male_01','Wood_Male_01',irilik={'UpperArm':1.16,'Forearm':1.15,'Spine2':1.06,'Clavicle':1.08}); 
    s.etek(s.bel+.02,s.diz+.10,'6d5a45',.05,9,.016); s.govde(s.bel-.02,s.n('Spine2')[1]+.10,'5a3520',.020,'deri',(-52,52),nv=9,nu=26); s.etek(s.bel,s.diz-.06,'5a3520',.055,3,.010,.026,'deri',aci=(-62,62),nu=30,tohum=4); s.kusak(s.bel+.02,.055,'33200f',toka='b58a42',off=.034); s.kayis('33200f',1,.032); s.kayis('33200f',-1,.032); s.bileklik('4a2c17'); s.konc('3a2616',kivrik='523821'); s.kese(75,s.bel,.075,'6a4726')
    V,F=boru([[0,-.16,0],[0,.30,0]],.016,10); s.elde(V,F,'ahsap','6b4a2b'); V,F=boru([[-.085,.30,0],[-.075,.30,0],[.075,.30,0],[.085,.30,0]],[.028,.036,.036,.028],8); s.elde(V,F,'metal','8f949a',sert=True); V,F=boru([[0,.255,0],[0,.345,0]],.022,8); s.elde(V,F,'metal','6d7176')
    s.bitir(k,beden_boya('8a7357','4a4038','3b2817',s,kol='8a7357'),yuz=lambda h,*_:lekesiz(lekesiz(lekesiz(h,**DEMIRCI),r=4,guc=.75,**DEMIRCI),r=2,guc=.85,alan=IS_IZI,haric=DEMIRCI['haric']),**KM)
if k=='mira':
    s=Kisi('Female_Adult_07'); s.etek(s.bel+.05,.09,'4a5f46',.15,13,.030,arka=1.4); s.gizle(.15,s.bel-.04); s.yelek(s.bel-.02,'8a5a35','deri',.013,v=.17); s.etek(s.bel+.03,s.diz-.10,'d8cdb4',.10,7,.018,.018,'keten',aci=(-55,55),nu=30,tohum=5); s.kusak(s.bel+.03,.045,'5c3a20',toka='b08d4a',off=.026); s.omuz(.075,.215,'465a42',gen=.004); s.kese(70,s.bel+.02,.07,'7a5a35'); s.kese(-60,s.bel+.02,.055,'6b4e2c'); s.konc('4a3220',t0=.5); s.boyunluk('d9ceb4',.014,'keten',1,.075)
    s.bitir(k,beden_boya('d8ccb2','4f6b4a','4a3220',s,kol='d8ccb2'),**KF)

def asa(s,renk_='6a4a2c',boy=1.05,alt=-.75,tepe=None):
    t=np.linspace(alt,boy,22); g=np.random.default_rng(3); V,F=boru(np.c_[.012*sin(t*5),t,.010*cos(t*7)],np.linspace(.013,.021,22)*(1+.12*sin(t*23)),8); s.elde(V,F,'ahsap',renk_)
    if tepe:
        for q in range(4): a_=q*pi/2+.4; V,F=boru(egri([0,boy-.05,0],[cos(a_)*.012,boy+.20,sin(a_)*.012],[cos(a_)*.075,0,sin(a_)*.075],9),np.linspace(.013,.005,9),6); s.elde(V,F,'ahsap',renk_)
        V,F=kristal([0,boy+.0,0],[0,boy+.17,0],.034,6,3); s.elde(V,F,'isik',tepe,sert=True)
def yay(s,sirt=True,renk_='5b3a20'):
    t=np.linspace(-1,1,26); X=np.stack([np.zeros(26),t*.62,-.20*(1-t**2)+.05*np.abs(t)**6],1); V,F=boru(X,.017*(1-.65*np.abs(t)),8); M=R.from_euler('ZX',[38,0],degrees=True); c=s.n('Spine2')+[0,-.02,-.185]
    s.kati(M.apply(V*[1,1,.45])+c,F,KI['Spine2'],'ahsap',renk_); V,F=boru(X[[0,-1]]*[1,1,.45],.003,4); s.kati(M.apply(V)+c,F,KI['Spine2'],'keten','d8d0bc')
def sadak(s,renk_='5a3a22',n=7):
    M=R.from_euler('ZX',[-28,8],degrees=True); c=s.n('Spine2')+[.03,.02,-.165]; V,F=boru([[0,-.27,0],[0,-.20,0],[0,.22,0],[0,.25,0]],[.040,.050,.058,.060],12); s.kati(M.apply(V)+c,F,KI['Spine2'],'deri',renk_)
    for i in range(n): a_=i*2.4; o=np.array([cos(a_),0,sin(a_)])*.030; V,F=boru([o+[0,.1,0],o*1.3+[0,.36,0]],.005,5); s.kati(M.apply(V)+c,F,KI['Spine2'],'ahsap','a98a5c'); V=np.array([[0,.28,.0],[0,.38,.0],[.016,.29,0],[.016,.37,0],[-.016,.29,0],[-.016,.37,0]])+o*1.3; F=np.array([[0,2,3],[0,3,1],[0,1,5],[0,5,4]]); s.kati(M.apply(V)+c,F,KI['Spine2'],'keten',['c9c2ae','8c3a2a','4a5a3a'][i%3])
def cekic(s,b=.36):
    V,F=boru([[0,-.16,0],[0,b,0]],.016,10); s.elde(V,F,'ahsap','6b4a2b'); V,F=boru([[-.085,b,0],[-.075,b,0],[.075,b,0],[.085,b,0]],[.028,.036,.036,.028],8); s.elde(V,F,'metal','8f949a',sert=True)
SAP=dict(hasir=[(.30,.055),(.80,.030),(1.0,-.02),(1.05,-.085),(1.10,-.095),(1.9,-.12),(1.88,-.128),(1.0,-.10)],kece=[(.05,.030),(.62,.026),(.92,-.005),(1.04,-.085),(1.42,-.11),(1.40,-.12),(1.0,-.10)],bere=[(.05,.045),(.70,.045),(1.22,.015),(1.30,-.02),(1.12,-.055),(1.02,-.075),(1.03,-.10),(1.0,-.10)],takke=[(.10,.022),(.55,.012),(.90,-.03),(1.03,-.085),(1.05,-.105),(1.0,-.11)],kulah=[(.03,.16),(.25,.13),(.60,.06),(.95,-.02),(1.06,-.08),(1.10,-.10),(1.10,-.12),(1.0,-.12)])
if k=='elara':
    s=Kisi('Business_Female_02'); s.etek(s.bel+.04,.05,'3f4a6b',.16,13,.030,arka=1.5,off=.018); s.gizle(.13,s.bel-.04); s.yelek(s.bel-.02,'3f4a6b','kumas',.012,yaka=.07,kol=.85); s.etek(s.bel+.02,.16,'cfc6ae',.10,3,.006,.020,'keten',aci=(-15,15),nu=12,tohum=5); s.kusak(s.bel+.03,.06,'8a6a35',off=.028,tur='kumas'); s.omuz(.070,.235,'323b58',gen=.006,kat=9); s.pelerin('2c3450',.12,1.2); s.boyunluk('323b58',.034,'kumas',2,.080,arka=.05); s.kati(*kure(s.n('Neck')+[0,-.055,.130],(.017,.022,.010),12,8),KI['Spine2'],'metal','d0a552'); s.kese(-65,s.bel+.02,.06,'5c4026'); s.tup('L Forearm','L Hand',.05,1.0,[.012,.020,.045,.07],'3f4a6b','kumas'); s.tup('R Forearm','R Hand',.05,1.0,[.012,.020,.045,.07],'3f4a6b','kumas'); asa(s,tepe='7fd8ff')
    s.bitir(k,beden_boya('3f4a6b','2c3450','3a2a20',s),sac_renk=lambda c:gri(c,(1.05,1.05,1.08),1.05),yuz=lambda h,*_:ksac(h,lambda c:gri(c,(1.05,1.05,1.08),1.05),YUZ_ELARA),**{**KF,'al':{**KF['al'],**ASA}})
if k=='can':
    s=Kisi('Male_Adult_20','Male_Adult_17'); s.etek(s.bel+.02,s.diz+.14,'55603a',.045,8,.014); s.yelek(s.bel-.02,'6a4a2c','deri',.013,v=.17); s.kusak(s.bel+.02,.05,'3a2616',toka='9a8a5a',off=.026); s.kayis('3a2616',1); s.omuz(.075,.20,'48542f',gen=.004); s.boyunluk('48542f',.034,'kumas',2,.080,arka=.07); s.bileklik('4a2f1a'); s.konc('4a3220',kivrik='6a4a2c'); s.kese(80,s.bel,.06,'5a3c22'); yay(s); sadak(s)
    s.bitir(k,beden_boya('9a8a62','544a38','3c2a1a',s),**KM)
if k=='ada':
    s=Kisi('Male_Adult_13','Wood_Male_01',irilik={'Spine':1.05,'Spine1':1.05}); s.etek(s.bel+.02,s.diz+.12,'a3875a',.05,8,.016,tur='keten'); s.yelek(s.bel-.02,'6f5a3a','yun',.013,v=.17); s.kusak(s.bel+.02,.035,'5a4326',off=.024,tur='keten'); s.boyunluk('9a3f2c',.017,'keten',2,.078); s.sapka(SAP['hasir'],'c9a75c','keten',egim=(-6,3),kat=9,gen=.008); s.kese(70,s.bel,.06,'7a5a35'); s.konc('6b5236',t0=.55,tur='keten')
    s.bitir(k,beden_boya('cbbd98','6a5a42','4a3521',s,kirli=.6),**KM)
if k=='deniz':
    s=Kisi('Male_Adult_05','Delivery_Male_01'); s.etek(s.bel+.02,s.diz+.05,'2f4652',.05,7,.014,tur='yun'); s.yelek(s.bel-.02,'2f4652','yun',.013,v=.17); s.kusak(s.bel+.02,.04,'5a4326',off=.026,toka='8d949a'); s.boyunluk('8e3b2f',.022,'yun',2,.082); s.sapka(SAP['takke'],'384c54','yun',dy=.012); s.konc('24303a',t0=.12,off=(.030,.020,.012,.014),kivrik='3a4a54'); s.kese(-70,s.bel,.06,'5c4a30')
    t=np.linspace(-.28,1.75,20); V,F=boru(np.c_[0*t,t,.10*np.clip(t,0,9)**2*.35],np.linspace(.015,.004,20),7); s.elde(V,F,'ahsap','8a6a3c'); u_=np.array([0,1.75,.375*.86]); V,F=boru([u_,u_+[0,-.9,.35]],.0018,4); s.elde(V,F,'keten','e8e4d8')
    s.bitir(k,beden_boya('c9c4b2','4a4a48','24303a',s),**KM)
if k=='sarp':
    s=Kisi('Male_Adult_18','Male_Adult_15'); s.etek(s.bel+.04,.07,'5b4330',.13,11,.030,arka=1.4,tur='yun',off=.018); s.gizle(.14,s.bel-.04); s.yelek(s.bel-.02,'5b4330','yun',.013,v=.17); s.kusak(s.bel+.03,.030,'cbb78a',off=.026,tur='keten'); V,F=boru(np.array([[.05,s.bel+.02,.155],[.055,s.bel-.15,.185],[.05,s.bel-.32,.215]]),.009,6); s.parca(V,F,s.etekW(V,s.bel,.8),'keten','cbb78a'); s.omuz(.072,.225,'4e3929',gen=.006,tur='yun'); s.boyunluk('4e3929',.026,'yun',1,.080,arka=.03); s.baslik('4e3929',tur='yun'); s.tup('L Forearm','L Hand',.05,1.0,[.012,.02,.04,.06],'5b4330','yun'); s.tup('R Forearm','R Hand',.05,1.0,[.012,.02,.04,.06],'5b4330','yun'); V,F=boru([[0,s.n('Spine2')[1]+.05,.150],[0,s.n('Spine2')[1]-.05,.155]],.007,6); s.kati(V,F,KI['Spine2'],'metal','b9975a'); V,F=boru([[-.03,s.n('Spine2')[1]+.02,.153],[.03,s.n('Spine2')[1]+.02,.153]],.007,6); s.kati(V,F,KI['Spine2'],'metal','b9975a'); asa(s,'5a4028',.95)
    s.bitir(k,beden_boya('5b4330','4a3626','33241a',s),yuz=lambda h,P,N,M,s_:np.where(((np.ptp(h,axis=2)<.10)&(h.mean(2)>.30))[...,None],h.mean(2,keepdims=True)*renk('8a6a4c')*1.5,h),**{**KM,'al':{**KM['al'],**ASA}})
if k=='silahci':
    s=Kisi('Business_Male_07','Male_Adult_03',irilik={'Spine':1.08,'Spine1':1.08,'UpperArm':1.08}); s.etek(s.bel+.02,s.diz+.06,'6b2f27',.05,8,.015); s.yelek(s.bel-.02,'3a2a20','deri',.013,v=.17); s.kusak(s.bel+.02,.06,'2a1c12',toka='c7a253',off=.030); s.kayis('2a1c12',-1,.04); s.bileklik('2e2018'); s.konc('2a1e16',kivrik='4a3422'); s.boyunluk('6b2f27',.020,'kumas',1,.082); s.kese(-75,s.bel,.07,'5a3c22')
    for i,(b_,c_) in enumerate(((.20,'9aa1a8'),(.24,'8f949a'))): V,F=boru([[0,0,0],[0,-b_,0]],[.018,.004],4); h=s.hal(s.bel-.03,off=.045); a_=np.radians(68+14*i); r_=np.interp(a_,h[0],h[1]); s.parca(V*[1,1,.35]+[sin(a_)*r_,s.bel-.02,cos(a_)*r_+h[2]],F,s.etekW(V*[1,1,.35]+[sin(a_)*r_,s.bel-.02,cos(a_)*r_+h[2]],s.bel,.4),'metal',c_); V,F=boru([[0,0,0],[0,.09,0]],.012,7); V=V+[sin(a_)*r_,s.bel-.01,cos(a_)*r_+h[2]]; s.parca(V,F,s.etekW(V,s.bel,.3),'ahsap','4a3020')
    s.bitir(k,beden_boya('8a6a50','443a34','2a1e16',s),**KM)
if k=='zirhci':
    s=Kisi('Business_Male_05','Sports_Male_01',irilik={'UpperArm':1.12,'Forearm':1.08,'Spine2':1.05}); s.etek(s.bel+.02,s.diz+.08,'33495f',.05,8,.015); s.yelek(s.bel-.02,'7d8790','metal',.020,yaka=.060,yum=26); s.ayak('2c2018'); s.kusak(s.bel+.02,.055,'3a2718',toka='c7a253',off=.036); 
    for y_,sx in(('L',1),('R',-1)):
        c=s.n(y_+' UpperArm')
        for i in range(3): V,F=kure((0,0,0),(.085-.006*i,.060,.085-.006*i),16,8); V[:,1]=np.maximum(V[:,1],-.012); s.parca(R.from_euler('z',-sx*(24+16*i),degrees=True).apply(V)+c+[sx*(.018+.040*i),.022-.040*i,0],F,s.agirlik(V+c),'metal','8a949d')
    s.bileklik('7d8790',.30,.95,(.014,.012,.014),'metal'); s.konc('6f7880',t0=.10,off=(.020,.014,.012,.014),tur='metal'); s.boyunluk('33495f',.022,'kumas',1,.084); s.kese(-75,s.bel,.06,'5a3c22')
    s.bitir(k,beden_boya('b8a988','3e3a38','2c2018',s,tenvar=False),**KM)
if k=='efsuncu':
    s=Kisi('Male_Adult_15','Male_Adult_15'); s.etek(s.bel+.04,.06,'4a2f63',.15,12,.030,arka=1.4,off=.018); s.gizle(.14,s.bel-.04); s.yelek(s.bel-.02,'4a2f63','kumas',.012,yaka=.07,kol=.85); s.etek(s.bel+.02,.10,'b48a3c',.10,2,.004,.020,aci=(-9,9),nu=8,tohum=5); s.kusak(s.bel+.03,.075,'b48a3c',off=.028,tur='kumas'); s.omuz(.072,.25,'372249',gen=.005); s.pelerin('2c1b3c',.10,1.15); s.sapka([(.05,.045),(.55,.050),(1.0,.028),(1.20,-.012),(1.18,-.055),(1.06,-.085),(1.0,-.085)],'7a4aa0',egim=(-4,0),kat=8,gen=.035,dy=.01); s.kati(*kure(np.array([0,s.kafa()[0]-.005,s.kafa()[1]+s.kafa()[3]*1.42]),(.017,.022,.010),12,8),KI['Head'],'isik','8ff0ff')
    for y_ in 'LR': s.tup(y_+' Forearm',y_+' Hand',.05,1.02,[.012,.022,.05,.085],'4a2f63','kumas')
    for i in range(3): a_=np.radians(-50+i*50); h=s.hal(s.bel+.0,off=.05); r_=np.interp(a_%(2*pi),h[0],h[1]); V,F=kristal([sin(a_)*r_,s.bel+.0,cos(a_)*r_+h[2]],[sin(a_)*r_,s.bel-.085,cos(a_)*r_+h[2]],.016,6,i); s.parca(V,F,s.etekW(V,s.bel,.4),'isik',['7fd8ff','c79bff','7dffd0'][i],sert=True)
    s.bitir(k,beden_boya('4a2f63','372249','2a1c30',s),**{**KM,'al':{**KM['al'],'yur':'yur_gez'}})
if k=='seyis':
    s=Kisi('Male_Adult_16','Male_Adult_17'); s.etek(s.bel+.02,s.diz+.16,'8a5f36',.045,7,.014,tur='yun'); s.yelek(s.bel-.02,'8a5f36','yun',.013,v=.17); s.kusak(s.bel+.02,.045,'3a2616',toka='a9a9a0',off=.026); s.boyunluk('46603f',.019,'keten',2,.080); s.sapka(SAP['kece'],'6a5a3e','yun',egim=(-5,4)); s.bileklik('5a3c22',.45,.95); s.konc('3a2616',t0=.08,off=(.028,.018,.012,.014),kivrik='5a3c22'); s.kese(-70,s.bel,.055,'6a4726')
    s.bitir(k,beden_boya('d2c6a6','5c4c36','3a2616',s,kirli=.55),**KM)
if k=='corvin':
    s=Kisi('Male_Adult_11','Sports_Male_01',irilik={'UpperArm':1.10,'Spine2':1.05}); s.etek(s.bel+.02,s.diz+.02,'2c3a4a',.055,8,.016); s.yelek(s.bel-.02,'59636d','metal',.020,yaka=.060,yum=26); s.ayak('241e18'); s.kusak(s.bel+.02,.055,'241a12',toka='b9bfc4',off=.036); s.kayis('241a12',1,.035,off=.034); s.pelerin('1d2733',.22,1.2,tur='yun'); s.omuz(.075,.24,'55483a',gen=.012,kat=17,tur='kurk',off=.024); s.bileklik('59636d',.30,.95,(.014,.012,.014),'metal'); s.konc('2a2620',t0=.08,off=(.026,.018,.012,.014),kivrik='55483a')
    V,F=boru([[0,-.02,0],[0,-.62,0]],[.022,.012],6); h=s.hal(s.bel,off=.05); o_=np.array([h[1][12],s.bel+.02,h[2]]); M=R.from_euler('x',22,degrees=True); V=M.apply(V*[.5,1,1.3])+o_; s.parca(V,F,s.etekW(V,s.bel,.35),'deri','2c2018'); V,F=boru([[0,0,0],[0,.17,0]],.013,8); V=M.apply(V)+o_; s.parca(V,F,s.etekW(V,s.bel,.35),'deri','4a3422'); V,F=boru([[0,.0,-.09],[0,.0,.09]],.011,6); V=M.apply(V)+o_; s.parca(V,F,s.etekW(V,s.bel,.35),'metal','a7adb3')
    s.bitir(k,beden_boya('3a3a3e','33312f','241e18',s,eldiven='33271c',tenvar=False),**{**KM,'al':{**KM['al'],'yur':'yur_kabadayi'}})
if k=='maeve':
    s=Kisi('Female_Adult_12','Female_Adult_14'); s.etek(s.bel+.02,s.diz+.12,'5c2f2a',.05,8,.016); s.yelek(s.bel-.02,'3e2a1e','deri',.013,v=.17); s.kusak(s.bel+.02,.05,'2a1c12',toka='b9bfc4',off=.028); s.kayis('2a1c12',-1,.03); s.omuz(.072,.20,'4a4038',gen=.010,kat=15,tur='kurk',off=.020); s.bileklik('3e2a1e',.25,.95); s.konc('33241a',t0=.06,off=(.026,.016,.010,.012),kivrik='4a4038'); s.kese(70,s.bel,.05,'5a3c22')
    s.bitir(k,beden_boya('8d8574','463c34','33241a',s),**{**KF,'al':{**KF['al'],'yur':'yur_f'}})
if k=='isolde':
    s=Kisi('Female_Adult_17','Female_Adult_09'); s.etek(s.bel+.05,.05,'e4e2ea',.17,13,.030,arka=1.6,off=.016); s.gizle(.13,s.bel-.04); s.yelek(s.bel-.02,'8b2f4a','kumas',.012,yaka=.07,kol=.85); s.etek(s.bel+.03,.12,'8b2f4a',.12,4,.010,.018,aci=(-160,-22),nu=40,tohum=5); s.etek(s.bel+.03,.12,'8b2f4a',.12,4,.010,.018,aci=(22,160),nu=40,tohum=6); s.kusak(s.bel+.04,.045,'c9a04a',off=.024,tur='metal',toka='e6c878'); s.omuz(.080,.21,'e9e4e0',gen=.010,kat=17,tur='kurk',off=.018); s.pelerin('6f243b',.07,1.1,acik=.20)
    for y_ in 'LR': s.tup(y_+' Forearm',y_+' Hand',.0,.98,[.010,.014,.02,.03],'8b2f4a','kumas')
    u,zc,rx,rz=s.kafa()
    for i in range(9): a_=np.radians(-88+22*i); V,F=boru([[sin(a_)*(rx+.008),u-.062,zc+cos(a_)*(rz+.008)],[sin(a_)*(rx+.012),u-.030+.020*cos(a_)**2+.012*(i%2==0),zc+cos(a_)*(rz+.010)]],[.007,.003],6); s.kati(V,F,KI['Head'],'metal','e0b95a')
    th=np.linspace(-1.62,1.62,28); V,F=boru(np.stack([sin(th)*(rx+.010),np.full(28,u-.062),zc+cos(th)*(rz+.010)],1),.006,6); s.kati(V,F,KI['Head'],'metal','e0b95a')
    s.bitir(k,beden_boya('8b2f4a','e4e2ea','6f243b',s),**{**KF,'al':{**KF['al'],'yur':'yur_gezf'}})
if k=='otto':
    s=Kisi('Sports_Male_03','Sports_Male_01',irilik={'UpperArm':1.20,'Forearm':1.16,'Spine2':1.08,'Clavicle':1.08}); s.etek(s.bel+.02,s.diz+.12,'4a4f55',.05,8,.015); s.yelek(s.bel-.02,'6f6a60','keten',.010,yaka=.062,kol=.85); s.govde(s.bel-.02,s.n('Spine2')[1]+.10,'4b3a2c',.020,'deri',(-52,52),nv=9,nu=26); s.etek(s.bel,s.diz-.10,'4b3a2c',.055,3,.010,.018,'deri',aci=(-62,62),nu=30,tohum=4); s.ayak('2e2218'); s.kusak(s.bel+.02,.06,'2a1e14',toka='9aa1a8',off=.034); s.kayis('2a1e14',1,.032); s.kayis('2a1e14',-1,.032); s.bileklik('33261a',.30,.98); s.konc('2e2218',kivrik='4b3a2c'); s.kese(75,s.bel,.07,'5a4028'); cekic(s,.32)
    s.bitir(k,beden_boya('6f6a60','3d3a38','2e2218',s,kolten=.30),**KM)
if k=='greta':
    s=Kisi('Business_Female_03'); s.etek(s.bel+.05,.08,'51405f',.14,12,.030,arka=1.4,tur='yun',off=.016); s.gizle(.15,s.bel-.04); s.yelek(s.bel-.02,'51405f','yun',.013,v=.17); s.etek(s.bel+.03,s.diz-.16,'cfc4a8',.10,6,.016,.018,'keten',aci=(-58,58),nu=30,tohum=5); s.kusak(s.bel+.03,.04,'5a4326',off=.026); s.omuz(.075,.24,'7a5f4a',gen=.008,kat=11,tur='yun'); s.boyunluk('7a5f4a',.022,'yun',1,.080); s.kese(65,s.bel+.02,.07,'7a5a35'); s.kese(-62,s.bel+.02,.06,'5f6b3a')
    s.bitir(k,beden_boya('51405f','51405f','3a2a20',s),**KF)
if k=='hugo':
    s=Kisi('Medical_Male_01','Male_Adult_15'); s.etek(s.bel+.04,.06,'1f4a4e',.14,12,.030,arka=1.4,off=.018); s.gizle(.14,s.bel-.04); s.yelek(s.bel-.02,'1f4a4e','kumas',.012,yaka=.07,kol=.85); s.etek(s.bel+.02,.10,'b9c4c8',.10,2,.004,.020,aci=(-10,10),nu=8,tohum=5); s.kusak(s.bel+.03,.06,'8d9aa0',off=.028,tur='metal'); s.omuz(.072,.25,'e6ebee',gen=.012,kat=17,tur='kurk',off=.024); s.pelerin('16363a',.10,1.15); s.sapka(SAP['kulah'],'1f4a4e',egim=(8,0),kat=5,gen=.02,dy=.03); 
    for y_ in 'LR': s.tup(y_+' Forearm',y_+' Hand',.05,1.02,[.012,.022,.045,.07],'1f4a4e','kumas')
    asa(s,'8a8f94',tepe='bfe8ff')
    s.bitir(k,beden_boya('1f4a4e','16363a','2a2a30',s),**{**KM,'al':{**KM['al'],**ASA}})
if k=='nell':
    s=Kisi('Female_Adult_13','Female_Adult_14'); s.etek(s.bel+.02,s.diz+.16,'6b6f58',.045,7,.014,tur='yun'); s.yelek(s.bel-.02,'5a4a38','deri',.013,v=.17); s.kusak(s.bel+.02,.045,'33241a',toka='b9bfc4',off=.026); s.kayis('33241a',1); s.omuz(.072,.215,'8d8272',gen=.012,kat=17,tur='kurk',off=.022); s.boyunluk('6b6f58',.030,'yun',2,.080,arka=.06); s.bileklik('4a3626'); s.konc('4a3626',t0=.10,off=(.028,.018,.010,.012),kivrik='8d8272'); yay(s,renk_='6d5a44'); sadak(s,'4a3626')
    s.bitir(k,beden_boya('8a8672','4c463a','4a3626',s),**KF)
if __name__=='__main__': s.atlas.resize((700,700)).save('/tmp/y/atlas.jpg')
