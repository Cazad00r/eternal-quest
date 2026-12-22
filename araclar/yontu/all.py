from pack import *
import os; os.makedirs(OUT,exist_ok=True)
from hero0 import hero
B_=Bin(); pack_body(B_,'m',hero['w']); pack_head(B_,'hero',hero,1024); B_.save(OUT+'insan.bin')
