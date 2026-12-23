# Boyalar: her biri nokta bağlamını (konum, ayrıntılı normal, eğrilik, gölge) alıp renk verir
from yon import *
from head import paint as skinpaint, eyepaint
from hair import mix as mixw, L as LRt
lin=lambda c:np.array(hexc(c),float)
def lit(c,col,cv=.32,ao=.62,spec=0.,rough=8.):
    # boyanmış yumuşak ışık: gölge, kenar aydınlığı, üstten gelen ton
    a=np.clip(c.ao,0,1)[:,None]; n=c.nh; k=(1-ao)+ao*a**.85; up=n[:,1:2]*.5+.5; fr=np.clip(n[:,2:3],0,1); col=col*k*(.68+.21*up+.07*fr); col=col*np.exp(cv*np.clip(c.cv,-1,1)[:,None]); col=col*np.array([1,1,1])+(1-a)*np.array([-.004,0,.006])
    if np.any(spec): h=np.clip((n*np.array([.25,.80,.55])).sum(1),0,1)[:,None]; col=col+spec*h**rough*a
    return col
def fr3(*v): return np.array(v,float)
def wear(c,lo=.10,hi=.55,seed=3,f=60): return ss(lo,hi,c.cv+.35*noise(c.p,f,seed,2))
def dirt(c,seed=5): return ss(.0,.7,noise(c.p,9,seed,3)+.35-c.ao*.5)
def cloth(c0,c1=None,weave=520.,var=.10,dirty=.35,hem=None,trim=None,fade=.18,seed=1):
    a=lin(c0); b=lin(c1) if c1 else a*.72
    def f(c):
        p=c.p; v=noise(p,14,seed,3); col=a*(1+var*v[:,None]); col=col*(1-.5*ss(.1,.8,-c.cv)[:,None])+b*(.5*ss(.1,.8,-c.cv))[:,None]
        th=np.arctan2(p[:,0],p[:,2]); w=(np.sin(p[:,1]*weave)*.5+np.sin((p[:,0]*.7+p[:,2]*.7)*weave)*.5)*.05+noise(p,(260,90,260),seed+3)*.07; col=col*(1+w[:,None])
        col=col*(1-fade*0+fade*ss(.15,.7,c.cv)[:,None]*1.2); d=dirt(c,seed+7)*dirty; 
        if hem is not None: d=np.clip(d+.75*ss(hem+.22,hem,p[:,1]+.05*noise(p,12,8)),0,.85)
        d=d[:,None]; col=col*(1-d)+(col*.35+lin('#4a3b28')*.35)*d
        if trim: 
            for q in trim: col=q(c,col)
        return lit(c,col)
    return f
def band(col,mask,pat=None): # kenar şeridi
    a=lin(col)
    def f(c,x): m=mask(c.p)[:,None]; q=a*(1+.12*noise(c.p,120,4)[:,None]); 
    def f(c,x):
        m=np.clip(mask(c.p),0,1)[:,None]; q=a*(1+.14*noise(c.p,140,4)[:,None])
        if pat is not None: q=q*(1-.3*pat(c.p)[:,None])
        return x*(1-m)+q*m
    return f
def leather(c0,edge=None,scr=1.,seed=2,dirty=.3):
    a=lin(c0); e=lin(edge) if edge else np.clip(a*1.55+.035,0,1)
    def f(c):
        p=c.p; g=worley(p,95,seed); gr=np.clip((g[:,1]-g[:,0])*1.6,0,1); v=noise(p,18,seed,3); col=a*(1+.22*v[:,None])*(.80+.24*gr[:,None]); w=wear(c,.35,.95,seed,70)*.5; s=ss(.62,.8,noise(p,(30,190,60),seed+4))*.35*scr+ss(.66,.82,noise(p,(170,40,50),seed+6))*.3*scr; w=np.clip(w+s,0,.85)[:,None]; col=col*(1-w)+e*w; d=(dirt(c,seed+2)*dirty)[:,None]; col=col*(1-d)+lin('#2a2118')*d; return lit(c,col,spec=.10,rough=10)
    return f
def metal(c0='#50565e',rust=.25,edge='#a9b0b8',dark='#23262b',pat=None,seed=4,rc='#7a4526',hammer=.25):
    a=lin(c0); e=lin(edge)
    def f(c):
        p=c.p; g=worley(p,55,seed)[:,0]; v=noise(p,22,seed,3); br=noise(p,(40,260,40),seed+1); col=a*(1+.16*v+.07*br+hammer*.25*(g-.45))[:,None]; w=wear(c,.32,.85,seed,40)[:,None]; col=col*(1-.7*w)+e*.7*w; k=ss(.12,.75,-c.cv+.25*v)[:,None]; col=col*(1-.75*k)+lin(dark)*.75*k
        r=np.clip(ss(.25,.8,noise(p,16,seed+5,3)+.55*(1-c.ao)+.3*np.clip(-c.cv,0,1))*rust*1.6,0,.92)[:,None]; rcv=lin(rc)*(1+.5*noise(p,90,seed+8,2)[:,None]); col=col*(1-r)+rcv*r
        s=ss(.70,.80,noise(p,(20,20,210),seed+9))*.25; col=col*(1+s[:,None])
        if pat: col=pat(c,col)
        return lit(c,col,spec=.22*(1-r),rough=14)
    return f
def bone(c0='#cdbf9c',c1='#6b5636',seed=6):
    a=lin(c0); b=lin(c1)
    def f(c):
        p=c.p; v=noise(p,26,seed,3); cr=worley(p,(34,22,34),seed); ck=ss(.09,.0,cr[:,1]-cr[:,0])*ss(.0,.5,noise(p,11,seed+3)); k=np.clip(ss(-.05,.9,-c.cv+.35*v)+.55*(1-c.ao)+.5*ck,0,.95)[:,None]; col=a*(1+.12*v[:,None]); col=col*(1-k)+b*k; col=col*(1+.10*noise(p,(60,300,60),seed+2)[:,None]); w=wear(c,.2,.7,seed,50)[:,None]*.35; return lit(c,col*(1-w)+lin('#efe6cd')*w)
    return f
def wood(c0='#6f4c2e',c1='#3a2617',ax=1,seed=7,f=1.):
    a=lin(c0); b=lin(c1); q=np.full(3,150.*f); q[ax]=9*f
    def g(c): p=c.p; n=noise(p,q,seed,3); m=noise(p,q*.35,seed+2,2); k=np.clip(.5+.55*n+.35*m,0,1)[:,None]; col=a*(1-k)+b*k; w=wear(c,.15,.6,seed,60)[:,None]*.45; return lit(c,col*(1-w)+a*1.45*w)
    return g
def hairp(c0,c1,c2,across,seed=8,f=1.): # across(p) -> tellere dik koordinat, boyuna koordinat
    a,b,d=lin(c0),lin(c1),lin(c2)
    def g(c):
        u,v=across(c.p); s=noise(np.stack([u*22*f,v*.8,np.zeros(len(u))],1),1,seed,3); t=noise(np.stack([u*64*f,v*1.1,np.zeros(len(u))],1),1,seed+3,2); k=np.clip(.42+.55*s+.38*t,0,1)[:,None]; col=np.where(k<.5,a*(1-k*2)+b*k*2,b*(2-2*k)+d*(2*k-1)); hi=np.exp(-((c.nh[:,1]-.45+.12*t)/.22)**2)[:,None]*.35; col=col*(1+hi)+d*hi*.25; return lit(c,col,cv=.5,ao=.75)
    return g
def fur(c0,c1,c2,flow,seed=9,f=1.):
    a,b,d=lin(c0),lin(c1),lin(c2)
    def g(c): u,v=flow(c.p); s=noise(np.c_[u*f,v*.12*f,np.zeros(len(u))],1,seed,3) if u.ndim==1 else None; k=np.clip(.45+.8*s,0,1)[:,None]; col=np.where(k<.5,a*(1-k*2)+b*k*2,b*(2-2*k)+d*(2*k-1)); return lit(c,col,cv=.45)
    return g
def glow(c0,c1): 
    a,b=lin(c0),lin(c1)
    def g(c): k=np.clip(.5+.6*noise(c.p,30,3,2)+.4*c.cv,0,1)[:,None]; return a*(1-k)+b*k
    return g
def flat(c0,cv=.3,var=.1,seed=1):
    a=lin(c0); return lambda c:lit(c,a*(1+var*noise(c.p,30,seed,3)[:,None]),cv=cv)
def kirpik(c,col,o): # kirpik dibi, kapak kıvrımı, gözenek, dudak arası
    q=c.q; k=o.get('kirpik',.6); 
    for g in c.goz:
        d=q-g; r=np.linalg.norm(d,axis=1); y=d[:,1]; x=d[:,0]*np.sign(g[0]); on=(d[:,2]>.02)&(r<.34); R=np.percentile(r[on],1.5) if on.sum()>50 else .13
        u=r/max(R,1e-6); ust=ss(-.02,.05,y); m=on*ss(1.30,1.06,u)*(.35+.65*ust)*k; m=np.maximum(m,on*ss(1.22,1.02,u)*.30); col=col*(1-m[:,None]*np.array([.72,.78,.80])); kv=on*np.exp(-((y-.105-.04*(1-(x/.16)**2))/.022)**2)*np.exp(-(x/.17)**4)*.34; col=col*(1-kv[:,None]*np.array([.8,1,1]))
    hd=q[:,1]>c.ey-1.7
    if hd.any(): v=noise(q[hd],26,5,2)*.055+noise(q[hd],7,9,2)*.045; col[hd]=col[hd]*(1+v[:,None]*np.array([.8,1.05,1.1]))
    return col
# ---------- Deri: özgün gövde dokusundan ----------
def skin(m,o):
    src=tex(m.skin if 'skin' not in o else o['skin'])[...,:3]; kc=cKDTree(m.V[m.T].mean(1)); N=m.N; post=o.get('over')
    ey=m.P0[J_['eye.L____head']].mean(0)[1]; cq=m.P0[m.T].mean(1); nz_=(np.abs(cq[:,0])<.40)&(cq[:,1]>ey-.70)&(cq[:,1]<ey-.18)&(cq[:,2]>.6); sc=rs.EmbreeScene(); TriangleMesh(sc,m.V[m.T].astype(np.float32)); ix=np.nonzero(nz_)[0]; a_,b_,c_=[m.V[m.T[ix,i]] for i in range(3)]; n_=np.cross(b_-a_,c_-a_); n_/=np.maximum(np.linalg.norm(n_,axis=1,keepdims=True),1e-12); p_=(a_+b_+c_)/3; op=np.zeros(len(ix)); tt=np.zeros(len(ix))
    for d in fib(64): k=n_@d; q=k>.05; h=sc.run((p_[q]+n_[q]*.0004).astype(np.float32),np.repeat(d[None].astype(np.float32),q.sum(),0),query='DISTANCE'); op[q]+=k[q]*(h>.03); tt[q]+=k[q]
    keep=np.ones(len(m.T),bool); keep[ix[op/np.maximum(tt,1e-9)<.5]]=False; TT=m.T[keep]; UU2=UU[keep]
    def f(c):
        X=c.p; ids,bc=closest(m.V,TT,X,c.n); q=(m.P0[TT[ids]]*bc[...,None]).sum(1); uv=(UV[UU2[ids]]*bc[...,None]).sum(1); n=(N[TT[ids]]*bc[...,None]).sum(1); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); c.nh=n; c.q=q; c.ey=ey; c.goz=[(m.P0[J_['eye.'+a+'____head']].mean(0)) for a in 'LR']; col=samp(src,uv); hd=q[:,1]>ey-1.6
        if hd.any(): col=col.astype(np.float64); jj,ii=c.ix; burunk=hd&(np.abs(q[:,0])<.46)&(np.abs(q[:,0])>.10)&(q[:,1]<ey-.16)&(q[:,1]>ey-.70)&(q[:,2]>.6)&(c.n[:,1]>-.45); md=np.median(col[hd&(q[:,1]<ey-.1)&(q[:,1]>ey-.7)&(q[:,2]>.6)],0); lm_=col.mean(1); dk_=burunk&(lm_<md.mean()*.86); col[dk_]=md*np.clip(lm_[dk_]/md.mean(),.86,1)[:,None]; c.ao=np.where(burunk,np.maximum(c.ao,.72),c.ao); h_=col[hd]; yy_=q[hd][:,1]-ey; k_=np.maximum(ss(-.85,-1.15,yy_),ss(-.35,-.6,yy_)*ss(1.,.6,q[hd][:,2]))[:,None]; M_=h_.mean(0); nk=k_[:,0]>.9; L_=h_.mean(1,keepdims=True); L_=L_*(M_.mean()/max(np.median(L_[nk]),.05) if nk.any() else 1.); col[hd]=h_*(1-k_)+k_*M_*np.clip(L_/M_.mean(),.8,1.2); col[hd]=skinpaint(o,col[hd],q[hd],n[hd],c.ao[hd]*1.0,m.P0,(jj[hd],ii[hd]),c.size)
        if (~hd).any():
            g=col[~hd]/np.maximum(np.median(col[~hd],0),.01); g=np.clip(g.mean(1,keepdims=True)*.7+g*.3,.75,1.25); t=lin(o.get('tone','#c99b78')); a=c.ao[~hd][:,None]; col[~hd]=t*(1+(g-1)*1.5)*(1-(1-a)*np.array([.75,.9,.95]))*(.9+.14*n[~hd][:,1:2])
        col=kirpik(c,col,o)
        if post: col=post(c,col)
        if o.get('post2'): col=o['post2'](c,col)
        return col
    return f
