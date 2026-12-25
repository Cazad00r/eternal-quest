import sys,json,numpy as np
k=int(sys.argv[1]); o=[]
for a in sys.argv[2:]:
    ad,_,r=a.partition(':'); z=np.load('/home/user/rbx/klip/'+ad+'.npz'); n=len(z['q']); i0,i1=(map(int,r.split('-')) if r else (0,n-1))
    for i in np.linspace(i0,i1,k).round().astype(int): o.append([z['q'][i].reshape(-1).round(4).tolist(),z['p'][i].round(3).tolist()])
print(json.dumps(o))
