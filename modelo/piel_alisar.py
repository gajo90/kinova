import numpy as np, trimesh, scipy.sparse as sp
r=lambda f,t='f4':np.fromfile('/tmp/work/'+f,t)
V=r('nv.bin').reshape(-1,3).astype('f8');F=r('nf.bin','u4').reshape(-1,3).astype('i8')
m=trimesh.Trimesh(V,F,process=False);e=m.edges_unique;n=len(V)
A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr();A=sp.diags(1/np.maximum(A.sum(1).A1 if hasattr(A.sum(1),'A1') else np.asarray(A.sum(1)).ravel(),1))@A
# motas: vértices cuya normal se aparta mucho de la de su entorno
N=m.vertex_normals
E=N.copy()
for _ in range(6): E=A@E;E/=np.linalg.norm(E,axis=1,keepdims=True)+1e-9
lim=(V[:,1]<1.46)&(V[:,1]>.1)&~((abs(V[:,0])>.2)&(V[:,1]<.87))
mal=lim&((N*E).sum(1)<.9);print('motas',mal.sum())
for _ in range(2): mal=(A@mal.astype(float)>0)&lim|mal
for _ in range(40): V[mal]=(A@V)[mal]
m=trimesh.Trimesh(V,F,process=False);N=m.vertex_normals.copy();k=np.where(lim,1.,.4)[:,None]
for _ in range(3): N=(1-k)*N+k*(.5*N+.5*(A@N));N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
print('cerrada',m.is_watertight);V.astype('f4').tofile('/tmp/work/nv.bin');N.astype('f4').tofile('/tmp/work/nn.bin')
