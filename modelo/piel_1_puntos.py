import sys;sys.path.insert(0,'/tmp/work/lib');from ver import *;import pymeshlab as ml,time
from scipy.spatial import cKDTree
t0=time.time();R=trimesh.Trimesh(np.fromfile('sv.bin','f4').reshape(-1,3),np.fromfile('sf.bin','u4').reshape(-1,3),process=False)
A=trimesh.Trimesh(np.fromfile('nv.bin','f4').reshape(-1,3),np.fromfile('nf.bin','u4').reshape(-1,3),process=False)
n=90;i=np.arange(n)+.5;ph=np.arccos(1-2*i/n);th=np.pi*(1+5**.5)*i;D=np.c_[np.cos(th)*np.sin(ph),np.cos(ph)*.8,np.sin(th)*np.sin(ph)];D/=np.linalg.norm(D,axis=1,keepdims=True)
lo,hi=R.bounds;c=(lo+hi)/2;P=[];N=[];rng=np.random.default_rng(1);tn=R.face_normals
def tirar(d,cen,ex,ey,paso):
    u=np.cross(d,[0,1,0]);u/=np.linalg.norm(u);w=np.cross(u,d);a=np.arange(-ex,ex,paso);b=np.arange(-ey,ey,paso);X,Y=np.meshgrid(a,b);X=X.ravel()+rng.random(X.size)*paso;Y=Y.ravel()+rng.random(Y.size)*paso;o=cen+X[:,None]*u+Y[:,None]*w+d*2;dd=np.tile(-d,(len(o),1));f=R.ray.intersects_first(o,dd);ok=f>=0;o=o[ok];f=f[ok];T=R.triangles[f];nn=tn[f];s=np.einsum('ij,j->i',nn,d);p=o-d*((np.einsum('ij,ij->i',o-T[:,0],nn)/np.where(abs(s)<1e-6,1,s))[:,None]);nn=nn*np.sign(s)[:,None];g=abs(s)>.3;return p[g],nn[g]
for d in D:
    p,q=tirar(d,c,.5,.95,.0026);P.append(p);N.append(q)
    p,q=tirar(d,np.array([0,1.61,0]),.16,.17,.0011);P.append(p);N.append(q)
P=np.concatenate(P);N=np.concatenate(N);print('golpes',len(P),round(time.time()-t0))
# lo que cae dentro de una grieta queda por debajo de la superficie cerrada que ya teníamos
k=cKDTree(A.vertices);dd,j=k.query(P,workers=-1);h=np.einsum('ij,ij->i',P-A.vertices[j],A.vertex_normals[j]);al=np.einsum('ij,ij->i',N,A.vertex_normals[j])
cara=P[:,1]>1.47;mano=(abs(P[:,0])>.19)&(P[:,1]<.9);pie=P[:,1]<.1
ok=np.where(cara,(h>-.0045)&((al>.0)|(dd<.0)|(abs(P[:,0])>.06)),np.where(mano|pie,(h>-.003)&(al>-.2),(h>-.0035)&(al>.55)));print('dentro',ok.mean(),np.percentile(h[cara],[1,10,50,90,99]).round(4))
np.savez('pn1.npz',P=P[ok].astype('f4'),N=N[ok].astype('f4'));print(ok.sum())
