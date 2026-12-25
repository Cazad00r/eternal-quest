p='/tmp/y/ciftlik.py'; s=open(p).read()
def d(a,b):
    global s; assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
d("eg=(egil(1,-.012*q,eg[1],by,.012*q),eg[1]);","""
    def yat(by_,hx,gx): # gövde eğimi gx iken gereken boyun açısı
        return egil(gx,-.012*q,hx,by_,.012*q)
    gx,hx=next(((g,-34) for g in range(2,22,2) if yat(by,-34,g)<96),(20,-34)); eg=(yat(by,hx,gx),hx); print('eğim',gx,eg)
    """)
d("(1*g_(t),0,0)","(gx*g_(t),0,0)")
open(p,'w').write(s)
