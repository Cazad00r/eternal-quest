import sys; sys.path.insert(0,'/tmp/w/at'); from dae import *; from goster import ciz; from PIL import Image,ImageDraw; import glob,os
S=.43; TM=np.array([[1,0,0],[0,0,1],[0,-1,0]],float); L=[]
for p in sorted(glob.glob(A+'meshes/skeletal/horse*.dae')):
    try: m=mesh(p); c=list(m['C'].values())[0]; g=m['G'][c['geo']]
    except Exception as e: print(p,e); continue
    V=(np.c_[g['V'],np.ones(len(g['V']))]@c['B'].T)[:,:3]@TM.T*S; mat,inp,ix,vc=g['P'][0]; F=ix[:,[i[2] for i in inp if i[0]=='VERTEX'][0]].reshape(-1,3); print(os.path.basename(p),len(V),len(F),len(c['J']),len(m['G']))
    im=Image.fromarray(np.concatenate([ciz(V,F,np.array([.75,.6,.5]),a,430,380,130,(0,1.1,.3)) for a in(90,35)],1)); ImageDraw.Draw(im).text((5,5),os.path.basename(p)); L.append(np.asarray(im))
while len(L)%3: L.append(L[0]*0)
Image.fromarray(np.concatenate([np.concatenate(L[i:i+3],1) for i in range(0,len(L),3)],0)).resize((1935,-(-len(L)//3)*285)).save('irk.jpg')
