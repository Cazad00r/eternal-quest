from bodyb import *
import fast_simplification as fs, struct, io
WB=['torso','legL','legR','shinL','shinR','armL','armR','foreL','foreR','head']; NB=13380
OUT='/home/user/eternal-quest/insan/'
@nb.njit(parallel=True,fastmath=True)
def rayfar(o,d,a,e1,e2,cap):
    r=np.zeros(len(o))
    for i in nb.prange(len(o)):
        best=0.0; dx,dy,dz=d[i]
        for t in range(len(a)):
            px=dy*e2[t,2]-dz*e2[t,1]; py=dz*e2[t,0]-dx*e2[t,2]; pz=dx*e2[t,1]-dy*e2[t,0]; det=e1[t,0]*px+e1[t,1]*py+e1[t,2]*pz
            if abs(det)<1e-12: continue
            iv=1/det; tx=o[i,0]-a[t,0]; ty=o[i,1]-a[t,1]; tz=o[i,2]-a[t,2]; u=(tx*px+ty*py+tz*pz)*iv
            if u<-1e-6 or u>1.000001: continue
            qx=ty*e1[t,2]-tz*e1[t,1]; qy=tz*e1[t,0]-tx*e1[t,2]; qz=tx*e1[t,1]-ty*e1[t,0]; v=(dx*qx+dy*qy+dz*qz)*iv
            if v<-1e-6 or u+v>1.000001: continue
            s=(e2[t,0]*qx+e2[t,1]*qy+e2[t,2]*qz)*iv
            if s>best and s<cap: best=s
        r[i]=best
    return r
class Bin:
    def __init__(s): s.b=bytearray(); s.h={'bodies':{},'heads':{}}
    def put(s,a):
        while len(s.b)%4: s.b.append(0)
        o=len(s.b); s.b+=a.tobytes(); return [o,int(a.size),{'int16':'h','uint16':'H','int8':'b','uint8':'B','float32':'f'}[str(a.dtype)]]
    def save(s,f):
        h=json.dumps(s.h,separators=(',',':')).encode(); h+=b' '*((4-(len(h)+4)%4)%4); open(f,'wb').write(struct.pack('<I',len(h))+h+bytes(s.b)); print(f,len(h)+len(s.b))
def simp(P,T,ratio):
    if ratio>=1 or len(T)<50: return P,T
    v,t=fs.simplify(P.astype(np.float32),T.astype(np.int32),1-ratio,agg=3); return v.astype(np.float64),t.astype(int)
def pack_body(bn_,name,w,S=S,ratio=dict(hand=.24,foot=.24),grip=(1.15,1.45,.9),open_=False,hipy=None):
    P=body(w); Q,jo=pose(P,grip,open_); Q=Q[:NB]; H=np.array([0,jo['legL'][1],0]); Q=(Q-H)*S; J={k:np.round((v-H)*S,4).tolist() for k,v in jo.items() if k!='floor'}; J['hip']=round(float((jo['legL'][1]-jo['floor'])*S),4); J['head']=np.round((PIV+o_shift(P)-H)*S,4).tolist(); J['S']=S
    rbi=np.array([RB.index(rb(b)) for b in BN]); W=np.zeros((NB,10)); 
    for i in range(len(BN)): W[:,rbi[i]]+=W_[:NB,i]
    dom=W.argmax(1); fine=np.array(['hand' if b.startswith(('wrist','finger','meta')) else 'foot' if b.startswith(('foot','toe')) else '' for b in BN]); fw=np.array([fine[i] for i in W_[:NB].argmax(1)])
    reg=np.array([RB[d] for d in dom],dtype='<U8'); tv=reg[T1[:,0]]; th=np.where((fw[T1]=='hand').sum(1)>=2,'hand',np.where((fw[T1]=='foot').sum(1)>=2,'foot','')); s=np.where(Q[T1].mean(1)[:,0]>0,'L','R')
    names=['torso','armL','armR','foreL','foreR','handL','handR','legL','legR','shinL','shinR','footL','footR']; N=normals(Q,T1); parts={}
    big=np.isin(LT,[l for l in np.unique(LT) if (LT==l).sum()>=568]) # göz çukuru gibi iç parçalar dışarıda
    for n in names:
        if n[:4] in('hand','foot'): k=(th==n[:4])&(s==n[4])
        else: k=(tv==n)&(th=='')
        k&=(tv!='head')&(LT!=HC_)
        T=T1[k]; v,ix=np.unique(T,return_inverse=True); p=Q[v]; t=ix.reshape(-1,3); r=ratio.get(n[:4],ratio.get(n[:-1],ratio.get(n,ratio.get('*',1)))); p2,t2=simp(p,t,r); d,i=cKDTree(p).query(p2); src=v[i]; n2=N[src]
        ww=np.stack([W[src][:,RB.index(b)] for b in WB],1); ww/=ww.sum(1,keepdims=True); col=np.round(np.clip(samp(_sk,uvof(src)),0,1)*255).astype(np.uint8)
        parts[n]=dict(p=bn_.put(np.round(p2*10000).astype(np.int16)),n=bn_.put(np.round(n2*127).astype(np.int8)),w=bn_.put(np.round(ww*255).astype(np.uint8)),c=bn_.put(col),i=bn_.put(t2.astype(np.uint16)))
    # alan tabloları: eksen çevresinde yarıçap
    NA=48; F={}
    def field(n,org,sel,y0,y1,ny,ax,cap):
        T=T1[sel]; A_=Q[T[:,0]]; ys=np.linspace(y0,y1,ny); an=np.arange(NA)/NA*2*np.pi; o=np.array([[org[0]+ax(y)[0],org[1]+y,org[2]+ax(y)[1]] for y in ys for a in an]); d=np.array([[np.sin(a),0,np.cos(a)] for y in ys for a in an]); r=rayfar(o,d,A_,Q[T[:,1]]-A_,Q[T[:,2]]-A_,cap).reshape(ny,NA)
        for c in range(NA): # boşlukları doldur
            q=r[:,c]; g=q>1e-5
            if g.any(): r[:,c]=np.interp(ys,ys[g],q[g])
        F[n]=dict(y=[round(y0,4),round(y1,4),ny],r=bn_.put(np.round(np.clip(r,0,1)*10000).astype(np.int16)))
    cen=Q[T1].mean(1); 
    field('torso',[0,0,0],(np.isin(tv,['torso','legL','legR']))&((cen[:,1]>-.03)|1),-.10,J['armL'][1]+.125,46,lambda y:(0,0),.42)
    for q,ln,ot in (('arm',J['armL'][1]-J['foreL'][1],('torso','fore')),('fore',J['foreL'][1]-J['wristL'][1]+.05,('arm',)),('leg',J['legL'][1]-J['shinL'][1],('shin',)),('shin',J['shinL'][1]-J['footL'][1]+.03,('leg',))):
        o=J[q+'L']; sel=(np.isin(tv,[q+'L']+[z+'L' for z in ot if z!='torso']))&(cen[:,0]>0)&(th!='foot') if q!='fore' else (tv=='foreL')|(tv=='armL')
        field(q,o,sel,-ln-.02,.06 if q!='arm' else .05,26,lambda y:(0,0),.16)
    bn_.h['bodies'][name]=dict(J=J,parts=parts,F=F); print(name,{k:v['i'][1]//3 for k,v in parts.items()},J['hip'])
    return P
def o_shift(P): # baş eklemi yüze göre: çene hizası sabit kalsın
    return np.array([0,P[J_['head____head']].mean(0)[1]-7.83,0])
_sk=tex('skin_young_caucasian_male.jpg')[...,:3]; _uvv=np.zeros((len(BP),2)); _uvv[T1.reshape(-1)]=UV[UU.reshape(-1)]
uvof=lambda v:_uvv[v]
HC_=[l for l in np.unique(LT) if (LT==l).sum()==6232][0]
def pack_head(bn_,name,o,size,q=88,ratio=1):
    import head as HM
    P,parts,at=HM.head(o,size); piv=PIV+o_shift(P); Vp=[];Vu=[];Vn=[];Vk=[];I=[];b=0
    for p,u,ix,kind,nn in parts:
        ix=np.asarray(ix).reshape(-1,3); n=nn if nn is not None else normals(p,ix)
        if kind==0 and ratio<1:
            pu=np.c_[p,u*2.0]; p2,t2=simp(p,ix,ratio); d,i=cKDTree(p).query(p2); u=u[i]; n=n[i]; p=p2; ix=t2
        Vp.append((p-piv)*S);Vu.append(u);Vn.append(n);Vk.append(np.full(len(p),kind,np.uint8));I.append(ix+b);b+=len(p)
    p=np.concatenate(Vp);u=np.concatenate(Vu);n=np.concatenate(Vn);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);i=np.concatenate(I)
    bn_.h['heads'][name]=dict(p=bn_.put(np.round(p*10000).astype(np.int16)),u=bn_.put(np.round(np.clip(u,0,1)*65535).astype(np.uint16)),n=bn_.put(np.round(n*127).astype(np.int8)),k=bn_.put(np.concatenate(Vk)),i=bn_.put(i.astype(np.uint16)),top=round(float(p[:,1].max()),4))
    im=Image.fromarray((np.clip(at,0,1)*255).astype(np.uint8)); im.save(OUT+name+'.webp',quality=q,method=6,exact=True); import os; print(name,len(i),'üçgen',os.path.getsize(OUT+name+'.webp'))
