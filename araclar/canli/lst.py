from anima import *
import os
r='/tmp/kay/animaJS'
for d,_,f in os.walk(r):
    if '.git' in d: continue
    m=[x for x in f if x.endswith(('.glb','.js','.ts','.json'))]
    if m: print(d[len(r):],len(m),m[:12])
