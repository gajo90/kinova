import numpy as np, trimesh, glob
r=lambda f,t='f4':np.fromfile('/tmp/work/'+f,t)
S=trimesh.Trimesh(r('nv.bin').reshape(-1,3),r('nf.bin','u4').reshape(-1,3),process=False);N=r('nn.bin').reshape(-1,3);mx=[]
for f in glob.glob('/tmp/work/z*.bin'):
    b=f.split('/')[-1][:-4]
    if b[-1] in 'pn': continue
    q,d,t=trimesh.proximity.closest_point(S,np.fromfile(f,'f4').reshape(-1,3));bc=trimesh.triangles.points_to_barycentric(S.triangles[t],q);n=(N[S.faces[t]]*bc[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True);(q+n*.002).astype('f4').tofile(f'/tmp/work/{b}p.bin');n.astype('f4').tofile(f'/tmp/work/{b}n.bin');mx.append(np.percentile(d,95)*1000)
print('zonas',len(mx),'ajuste p95 mm',round(max(mx),1))
