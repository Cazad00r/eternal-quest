import sys; sys.path.insert(0,'/tmp/y'); from dae import *
for f in ['wolf','animal_boar','deer_mesh','Croc','mastiff_no_spikes','chicken','rabbit_01','hawk']:
    m=mesh(A+'meshes/skeletal/'+f+'.dae'); print(f,m['up'],m['unit'],[(k,g['V'].shape,g['V'].min(0).round(2),g['V'].max(0).round(2),[(q[0],[getattr(z,'shape',z) for z in q[1:]]) for q in g['P']]) for k,g in m['G'].items()])
    for k,c in m['C'].items(): print('  ',k,len(c['J']),c['J'][:60],(c['W'].sum(0)>.01).sum())
