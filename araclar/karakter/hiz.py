import numpy as np,glob,os
for f in sorted(glob.glob('/home/user/rbx/npz/*.npz')):
    ad=os.path.basename(f)[:-4]
    z=np.load(f); x=z['x']; q=z['q']; n=len(x); p=x[:,0]; d=p[-1]-p[0]; 
    seam=np.degrees(2*np.arccos(np.clip(abs((q[0]*q[-1]).sum(-1)),0,1))).max()
    h=p[:,1]; ft=np.minimum(x[:,16,1],x[:,20,1])
    print(f"{ad:28s} n={n:4d} sn={(n-1)/30:5.2f} yol={np.hypot(d[0],d[2]):5.2f} hiz={np.hypot(d[0],d[2])/max(1e-3,(n-1)/30):4.2f} dikis={seam:5.1f} kalca={h.min():.2f}-{h.max():.2f} yon=({d[0]:.2f},{d[2]:.2f})")
