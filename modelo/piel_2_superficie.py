import sys;sys.path.insert(0,'/tmp/work/lib');from ver import *;import pymeshlab as ml,gc
z=np.load('pn1.npz');P=z['P'];N=z['N']
def poi(P,N,paso,prof,pw,out):
    q=np.round(P/paso).astype(int);_,i=np.unique(q,axis=0,return_index=True);p=P[i].astype('f8');n=N[i].astype('f8');print(out,len(p),flush=True);ms=ml.MeshSet();ms.add_mesh(ml.Mesh(vertex_matrix=p,v_normals_matrix=n));ms.generate_surface_reconstruction_screened_poisson(depth=prof,samplespernode=3,pointweight=pw,preclean=True,threads=4);r=ms.current_mesh();S=trimesh.Trimesh(r.vertex_matrix(),r.face_matrix(),process=True);S=max(S.split(only_watertight=False),key=lambda q:len(q.faces));print(len(S.faces),S.is_watertight,S.bounds.round(3).tolist(),flush=True);S.export(out);return S
if sys.argv[1]=='c':
    S=poi(P,N,.0015,10,3,'pnc.ply');hoja(S,[(0,(0,1.2,0),.3),(3.14,(0,1.2,0),.3),(0,(0,.9,0),.3),(0,(0,.35,0),.36),(-1.2,(-.27,.77,0),.12),(-.5,(-.09,.06,0),.14)],'v2.png')
else:
    k=P[:,1]>1.40;S=poi(P[k],N[k],.0008,9,4,'pnh.ply');hoja(S,[(0,(0,1.59,0),.14),(-.6,(0,1.59,0),.14),(-1.57,(0,1.59,0),.14),(3.14,(0,1.59,0),.14)],'v1.png')
