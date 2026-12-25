import numpy as np, sys
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates, distance_transform_edt
A='/tmp/at/oadr/binaries/data/mods/public/art/textures/skins/skeletal/'; O=sys.argv[1]; W,H=1024,512
d=np.load('/tmp/w/at/govde.npz'); P=d['P']; Nn=d['N']; vi=d['vi']; U=d['U']; F=d['Fb']
pos=np.zeros((H,W,3)); nor=np.zeros((H,W,3)); var=np.zeros((H,W),bool); xy=np.c_[U[:,0]*W-.5,(1-U[:,1])*H-.5]
for t in F:
    a,b,c=xy[t]; x0,x1=int(np.floor(min(a[0],b[0],c[0]))),int(np.ceil(max(a[0],b[0],c[0])))+1; y0,y1=int(np.floor(min(a[1],b[1],c[1]))),int(np.ceil(max(a[1],b[1],c[1])))+1
    x0=max(x0,0);y0=max(y0,0);x1=min(x1,W);y1=min(y1,H)
    if x1<=x0 or y1<=y0: continue
    gx,gy=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
    if abs(D)<1e-9: continue
    u=((b[1]-c[1])*(gx-c[0])+(c[0]-b[0])*(gy-c[1]))/D; v=((c[1]-a[1])*(gx-c[0])+(a[0]-c[0])*(gy-c[1]))/D; w=1-u-v; k=(u>=-.02)&(v>=-.02)&(w>=-.02)
    B=np.stack([u[k],v[k],w[k]],1); pos[y0:y1,x0:x1][k]=B@P[vi[t]]; nor[y0:y1,x0:x1][k]=B@Nn[vi[t]]; var[y0:y1,x0:x1]|=k
ix=distance_transform_edt(~var,return_distances=False,return_indices=True); don=lambda a:a[ix[0],ix[1]]
pos=don(pos); nor=don(nor); x,y,z=np.abs(pos[...,0]),pos[...,1],pos[...,2]; ny=nor[...,1]
def oku(n,ek=0): return np.asarray(Image.open(A+n).convert('RGB').resize((W,H),Image.LANCZOS)).astype(float)/255
bay=oku('horse_bay_01.png'); src_ok=np.asarray(Image.open(A+'horse_bay_01.png').convert('L').resize((W,H)))>18
L=np.log(bay.mean(2)+.02); ix2=distance_transform_edt(~(src_ok&var),return_distances=False,return_indices=True); L=L[ix2[0],ix2[1]]; kir=np.clip(gf(L,.8)-gf(L,20),-.7,.5) # boyanmış kas ve damar izleri
rng=np.random.RandomState(4)
def gur(s,sy=None): g=gf(rng.randn(H,W),(s if sy is None else sy,s),mode='wrap'); return g/g.std()
def ob(sc,seed):  # uzayda gürültü: dikişte kopmaz, iki yan farklı olmasın diye simetriktir
    r=np.random.RandomState(seed); q=np.zeros((H,W)); G=r.rand(24,40,48); G=gf(G,1,mode='wrap'); G=(G-G.mean())/G.std(); return map_coordinates(G,[(x/sc)%24,(y/sc)%40,((z+3)/sc)%48],order=1,mode='wrap')
st=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); mix=lambda a,b,t:a*(1-t[...,None])+np.asarray(b)*t[...,None]
bacak=(y<1.0)&((z>.45)&(z<1.15)|(z<-.35)); leg=st(.86,.5,y+.05*ob(.05,1)); toy=st(.135,.10,y) # bacak karası, toynak
burun=st(1.50,1.64,z+.02*ob(.04,2)+.10*(1.92-y)); sirt=st(.55,1.,ny)*st(1.2,1.6,y); karin=st(-.2,-.8,ny)*(y>.8); kulak=(y>2.2)&(z<1.36)&(z>1.2)&(x>.03)
yuz=st(1.25,1.4,z); lek=st(.045,.03,np.hypot(x*1.1,(y-2.10)*.55)+.008*ob(.02,3))*(z>1.42)*(nor[...,2]>.2) # alın yıldızı
seri=st(.026,.016,x+.004*ob(.03,5))*(z>1.45)*(nor[...,2]>.15)*(y>1.93); lek=np.maximum(lek,seri*.95)
corap=lambda h:st(h,h-.05,y+.018*ob(.03,6))
def renk(ad):
    n1=ob(.16,11)*.5+ob(.07,12)*.3; b=np.ones((H,W,3))
    if ad=='doru': c=b*[.205,.078,.032]; c=mix(c,[.125,.044,.021],sirt*.75); c=mix(c,[.30,.14,.065],karin*.7); c=mix(c,[.045,.032,.028],leg*.96); c=mix(c,[.060,.042,.036],burun*.95); c=mix(c,[.06,.04,.03],kulak*.4); lk=lek; so=corap(.27)*(z<0)
    if ad=='al': c=b*[.32,.118,.045]; c=mix(c,[.225,.075,.030],sirt*.6); c=mix(c,[.66,.36,.17],karin*.7); c=mix(c,[.40,.17,.08],leg*.5); c=mix(c,[.38,.19,.13],burun*.7); lk=np.maximum(lek,st(.034,.024,x+.005*ob(.03,5))*(z>1.4)*(nor[...,2]>.1)*(y>1.8)); so=corap(.52)
    if ad=='yagiz': c=b*[.052,.050,.058]; c=mix(c,[.075,.070,.080],sirt*.4); c=mix(c,[.030,.028,.032],leg*.7); c=mix(c,[.045,.04,.042],burun*.8); lk=lek*.96; so=corap(.20)*(z<0)
    if ad=='kir':
        c=b*[.58,.59,.62]; from scipy.spatial import cKDTree; r=np.random.RandomState(9); pt=[]
        for q in np.c_[r.rand(60000)*.4,r.rand(60000)*2.2,r.rand(60000)*3-1.1]:
            if all((abs(q-o)).max()>.055 or ((q-o)**2).sum()>.055**2 for o in pt[-2500:]): pt.append(q)
        ds,_=cKDTree(np.array(pt)).query(np.stack([x,y,z],-1).reshape(-1,3)+0,1); bn=np.exp(-(ds.reshape(H,W)/.030)**2)*(.75+.35*ob(.06,55)).clip(.2,1.2); bn=np.clip(bn,0,1); kap=st(.62,.95,y)*st(1.25,.7,z)*(1-.55*st(.3,.95,ny))*(.75+.2*ob(.2,56)).clip(.3,1) # açık benekler, arası demir kırı
        c=mix(c,[.17,.18,.21],kap*(1-bn)*.85); c=mix(c,[.17,.175,.20],leg*.88); c=mix(c,[.13,.12,.13],burun*.92); c=mix(c,[.30,.30,.33],kulak*.5); lk=lek*0; so=corap(.1)*0
    if ad=='kula': c=b*[.70,.46,.215]; c=mix(c,[.60,.36,.15],sirt*.6); c=mix(c,[.80,.60,.36],karin*.7); c=mix(c,[.060,.042,.034],leg*.94); c=mix(c,[.085,.06,.05],burun*.92); lk=lek*.9; so=corap(.1)*0
    if ad=='alaca':
        c=b*[.30,.11,.045]; q=ob(.30,24)+.35*ob(.12,22)+.05*ob(.03,23); be=st(.02,.09,q+.05+.5*karin-.5*st(1.2,1.35,z)); c=mix(c,[.055,.04,.036],burun*.9*(1-be)); c=mix(c,[.82,.79,.74],be); lk=np.maximum(lek,seri); so=corap(.62)
    be=np.maximum(lk,so)*(y>.13); c=mix(c,[.80,.77,.73],be); c=mix(c,[.55,.40,.36],be*burun*.6)
    c=c*(1+.10*n1[...,None]*(1 if ad!='kir' else .4)); lum=np.exp(kir*(1.5 if ad!='yagiz' else 1.2))[...,None]; c=c*lum
    tn=[.12,.095,.075] if ad not in('al','alaca') else [.30,.22,.16]; c=mix(c,np.array(tn)*(1+.25*np.sin(y*210+3*ob(.05,31)))[...,None],toy)
    # göz çevresi koyu
    g=st(.05,.022,np.sqrt((y-2.068)**2+((z-1.43)*.8)**2)); g=np.where(x>.07,g,0); c=mix(c,np.array([.05,.035,.03]),g*.75)
    s=np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-5,1)**(1/2.4)-.055); return (np.clip(s,0,1)*255+.5).astype('u1')
for i,ad in enumerate(['doru','al','yagiz','kir','kula','alaca']): Image.fromarray(renk(ad)).save(f'{O}/at-{ad}.webp',quality=90,method=6)
nm=oku('horse_norm.png'); nm=nm[ix2[0],ix2[1]]; s=.55+.45*st(1.2,1.4,z); nx=(nm[...,0]*2-1)*1.25; nyy=(nm[...,1]*2-1)*1.25
pur=np.clip(.52+.10*ob(.1,41)-.10*st(.3,1,ny)+.12*st(.9,.4,y)-.18*burun-.12*toy,.25,.9); Image.fromarray((np.clip(np.stack([nx*.5+.5,nyy*.5+.5,pur],-1),0,1)*255+.5).astype('u1')).save(f'{O}/at-nor.webp',quality=94,method=6)
# tüy karosu: kısa, hafif eğik kıl izleri (yatay akış)
S=256; g=np.zeros((S,S)); r=np.random.RandomState(3)
for k in range(5200):
    l=r.randint(14,34); x0,y0=r.rand(2)*S; eg=(r.rand()-.5)*.28; v=r.randn()*.5; t=np.arange(l); px=(x0+t).astype(int)%S; py=(y0+eg*t+r.randn()*.6*np.sin(t*.2)).astype(int)%S; g[py,px]=g[py,px]*.35+v*np.sin(np.pi*(t+1)/(l+1))
g=gf(g,(.55,.8),mode='wrap'); g=(g-g.mean())/g.std(); Image.fromarray((np.clip(.5+g*.17,0,1)*255).astype('u1')).save(f'{O}/at-tuy.webp',quality=88)
# saç kartları: dört tutam; R parlaklık, G saydamlık, B derinlik
Wk,Hk=512,512; ss=2; R=np.zeros((Hk*ss,Wk*ss)); Al=np.zeros_like(R); Z=np.zeros_like(R); r=np.random.RandomState(8); cw=Wk*ss//4
for c in range(4):
    n=[190,150,120,90][c]
    for k in range(n):
        x0=.5+(r.rand()-.5)*.80; sp=(r.rand()-.5)*.35; am=.02+.05*r.rand(); fr=1+1.6*r.rand(); ph=r.rand()*6.3; ln=(.62+.38*r.rand()**.6) if r.rand()<.85 else .45+.3*r.rand(); t=np.linspace(0,ln,int(Hk*ss*1.1)); xc=.5+(x0-.5)*(1-.35*t)+sp*t*t*.5+am*np.sin(t*fr*5+ph)*t; xc=np.clip(xc,.03,.97); w=(1.0+2.4*r.rand())*ss*(1-(t/ln)**3)*.62+.35; l=.18+.82*r.rand(); dz=r.rand()
        cx=c*cw+xc*cw; yy=np.minimum((t*(Hk*ss-6)+3).astype(int),Hk*ss-1)
        for o in range(-4,5):
            px=(cx+o).astype(int); a=np.clip(w-np.abs(px-cx)+.5,0,1); px=np.clip(px,c*cw,(c+1)*cw-1); q=a>.02; q&=(dz>=Z[yy,px]-.02)|(Al[yy,px]<.3)
            sh=l*(1-.35*(np.abs(px-cx)/(w+.5))**2)*(.80+.2*np.sin(t*9+ph)); R[yy[q],px[q]]=R[yy[q],px[q]]*(1-a[q])+sh[q]*a[q]; Al[yy[q],px[q]]=np.maximum(Al[yy[q],px[q]],a[q]); Z[yy[q],px[q]]=dz
kuc=lambda a:a.reshape(Hk,ss,Wk,ss).mean((1,3)); Al2=kuc(Al); R2=kuc(R*Al)/np.maximum(Al2,1e-3); ii=distance_transform_edt(Al2<.25,return_distances=False,return_indices=True); R2=R2[ii[0],ii[1]]; Z2=kuc(Z)[ii[0],ii[1]]
Image.fromarray((np.clip(np.stack([R2,Al2,Z2],-1),0,1)*255).astype('u1')).save(f'{O}/at-kil.webp',quality=92,method=6)
