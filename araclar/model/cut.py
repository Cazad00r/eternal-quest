import numpy as np
f='urw6es6e'; z=np.load(f'/tmp/glb/{f}.npz'); P=z['P'].astype(np.float32); I=z['I'].astype(np.uint32)
c=(P[:,1]>.2)&(((P[:,0]<-.112)&(P[:,2]>-.036)&(P[:,1]<.735))|((P[:,0]<-.21)&(P[:,1]<.7))); I=I[~c[I].any(1)]; P.tofile(f'/tmp/glb/{f}.p'); np.c_[z['U'],z['N']].astype(np.float32).tofile(f'/tmp/glb/{f}.a'); I.tofile(f'/tmp/glb/{f}.i')
