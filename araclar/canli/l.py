import json,sys
# python l.py k1,k2 kayit:u,... -> json
K=sys.argv[1].split(','); A=[a.split(':') for a in sys.argv[2].split(',')]; y=float(sys.argv[3]) if len(sys.argv)>3 else -.6
print(json.dumps([dict(k=k,a=a,u=float(u),yon=y) for k in K for a,u in A]))
