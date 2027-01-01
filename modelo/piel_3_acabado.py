import sys;sys.path.insert(0,'/tmp/work/lib');from ver import *;import fast_simplification as fs,scipy.sparse as sp
from scipy.spatial import cKDTree
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def ady(F,n):
    e=np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),axis=1),axis=0);A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr();return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def taubin(A,V,n,w):
    for _ in range(n): V=V+.55*w*(A@V-V);V=V-.57*w*(A@V-V)
    return V
hp=np.load('pn1.npz')['P'];kd=cKDTree(hp[hp[:,1]>1.56])
def mascaras(V):
    x,y,z=V.T;ax=abs(x);fr=z>.02
    ojo=np.where(fr,np.hypot((ax-.0303)/.019,(y-1.593)/.012),9);xb=np.clip((ax-.0112)/.0365,0,1);yb=1.6135+.0052*np.sin(np.pi*np.clip(xb*1.05+.1,0,1))-.0005*xb
    ce=np.where(fr,np.maximum(abs(y-yb)-.0009,0)/.004+np.maximum(0,abs(ax-.0295)-.018)/.003,9);return ojo,ce
def cortar(V,F,ok):
    f=ok[F].all(1);F=F[f];u,i=np.unique(F,return_inverse=True);return u,i.reshape(-1,3)
def reducir(V,F,N,meta,ag=4):
    a,b=fs.simplify(V.astype('f4'),F.astype('i4'),target_count=meta,agg=ag);m=trimesh.Trimesh(a,b,process=True);q,j=cKDTree(V).query(m.vertices,k=3);w=1/(q+1e-5);w/=w.sum(1,keepdims=True);n=(N[j]*w[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True);return m.vertices.copy(),m.faces.copy(),n
def normales(A,V,F,it):
    N=trimesh.Trimesh(V,F,process=False).vertex_normals.copy()
    for _ in range(it): N=.5*N+.5*(A@N);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    return N
# --- cabeza
H=trimesh.load('pnh.ply',process=True);V=H.vertices.copy();F=H.faces;A=ady(F,len(V));x,y,z=V.T;ax=abs(x);ojo,ce=mascaras(V)
det=np.zeros(len(V));fr=z>.02
for m,a,b in ((ojo,1.,1.5),(np.where(fr,np.hypot(x/.036,(y-1.5325)/.016),9),1.,1.5),(np.where(fr,np.hypot(x/.022,(y-1.562)/.02),9),1.,1.5)): det=np.maximum(det,1-ss(a,b,m))
det=np.maximum(det,((ax>.066)&(y>1.535)&(y<1.645))*1.)
for _ in range(20): det=A@det
V=taubin(A,V,10,(det*.8)[:,None]);V=taubin(A,V,160,(1-det)[:,None]*.98)
cj=1-ss(1.,2.4,ce)
for _ in range(20): cj=A@cj
for _ in range(220): V=V+(cj*.85)[:,None]*(A@V-V)
L=(1-det)*(1-ss(0,1,np.zeros(len(V))))
for _ in range(45): V=V+(.5*L)[:,None]*(A@V-V)
# hueco de los párpados: la tapa se hunde y se pone un globo ocular
dd,_=kd.query(V,workers=-1);tapa=((ojo<1.05)&(dd>.0011)).astype(float)
for _ in range(2): tapa=np.maximum(tapa,(A@tapa>.5)*1.)
cen=[]
for s in (-1,1):
    i=(tapa>0)&(x*s>0);cen.append(np.array([s*.0298,1.5925,np.percentile(V[i,2],97)-.0119]));V[i,2]-=.009;print('ojo',i.sum(),cen[-1].round(4))
u,Fh=cortar(V,F,V[:,1]>1.449);Vh=V[u];Ah=ady(Fh,len(Vh));Nh=normales(Ah,Vh,Fh,2);print('cabeza',len(Fh));sup=trimesh.Trimesh(Vh,Fh,process=False)
hv,hf,hn=reducir(Vh,Fh,Nh,74000)
# --- cuerpo
B=trimesh.load('pnc.ply',process=False);V=B.vertices.copy();F=B.faces;A=ady(F,len(V));x,y,z=V.T;ax=abs(x);mano=(ax>.2)*(1-ss(.83,.9,y));pie=1-ss(.07,.12,y);d2=np.maximum(mano,pie)
V=taubin(A,V,80,(1-d2*.9)[:,None])
for _ in range(14): V=V+(.5*(1-d2))[:,None]*(A@V-V)
L=V.copy()
for _ in range(500): L=L+.9*(A@L-L)
N=normales(A,V,F,2);h=np.einsum('ij,ij->i',V-L,N);h-=np.median(h);cad=ss(.72,.74,y)*(1-ss(.945,.965,y))*(ax<.2);V=V+N*(np.clip(h,-.006,.006)*.6*(1-ss(1.40,1.44,y))*(1-d2)*(1-cad))[:,None]
for _ in range(6): V=V+(.5*(1-d2)*(1-cad))[:,None]*(A@V-V)
q=np.where((V[:,1]>1.425)&(V[:,1]<1.47))[0];c,d,_=trimesh.proximity.closest_point(trimesh.load('pnh.ply',process=True) if False else sup,V[q]);w=ss(1.436,1.451,V[q,1])*(d<.006);V[q]+=(c-V[q])*w[:,None]
u,Fb=cortar(V,F,V[:,1]<1.4535);Vb=V[u];Ab=ady(Fb,len(Vb));Nb=normales(Ab,Vb,Fb,3);bv,bf,bn=reducir(Vb,Fb,Nb,104000)
# --- globos oculares y fondo del oído
ex=[]
for c in cen: e=trimesh.creation.icosphere(subdivisions=4,radius=.0122);e.apply_translation(c);ex.append((e.vertices,e.faces,e.vertex_normals,1.))
for s in (-1,1):
    r=np.array([s*.0735,1.577]);i=np.hypot(Vh[:,0]-r[0],Vh[:,1]-r[1]).argmin();e=trimesh.creation.icosphere(subdivisions=2,radius=.0062);k=(np.hypot(Vh[:,0]-r[0],Vh[:,1]-r[1])<.006);e.apply_scale([1,1.25,.6]);e.apply_translation([r[0]-s*.001,r[1],np.percentile(Vh[k,2],35)]);e.fix_normals();ex.append((e.vertices,e.faces,e.vertex_normals,0.))
P=[(hv,hf,hn,0.),(bv,bf,bn,0.)]+ex;V=np.vstack([p[0] for p in P]);N=np.vstack([p[2] for p in P]);o=np.cumsum([0]+[len(p[0]) for p in P]);F=np.vstack([p[1]+o[i] for i,p in enumerate(P)]);oj=np.concatenate([np.full(len(p[0]),p[3]) for p in P]);M=trimesh.Trimesh(V,F,process=False)
x,y,z=V.T;ax=abs(x);_,ce=mascaras(V);pos=oj<.5
lu=.0088*np.sqrt(np.clip(1-(x/.0295)**2,0,1))*(1-.16*np.exp(-(x/.0035)**2))+1e-5;lb=.0118*np.sqrt(np.clip(1-(x/.0265)**2,0,1))+1e-5
labio=np.where((z>.05)&(ax<.0295),np.where(y>1.5327,1-ss(.7,1.15,(y-1.5327)/lu),1-ss(.7,1.15,(1.5327-y)/lb)),0);tono=np.maximum(labio,np.where(z>.04,1-ss(.3,1.5,ce),0))*pos;ropa=ss(.7335,.7375,y)*(1-ss(.9525,.9565,y))*(ax<.2)
rng=np.random.default_rng(0);h=rng.normal(size=(96,3));h/=np.linalg.norm(h,axis=1,keepdims=True);ac=np.zeros(len(V))
for g in h:
    e=N+g*.98;e/=np.linalg.norm(e,axis=1,keepdims=True);ac+=M.ray.intersects_first(V+N*.0012,e)<0
ao=ac/96
R=np.fromfile('sv.bin','f4').reshape(-1,3);W=np.fromfile('sw.bin','f4').reshape(-1,4);d,i=cKDTree(R).query(V,k=8);w=1/(d+2e-3);w/=w.sum(1,keepdims=True);W2=(W[i]*w[...,None]).sum(1)
V.astype('f4').tofile('nv.bin');N.astype('f4').tofile('nn.bin');F.astype('u4').tofile('nf.bin');W2.astype('f4').tofile('nw.bin');np.c_[ao,ropa,tono,oj].astype('f4').tofile('nk.bin')
print('final',len(F),len(V),ao.mean());M.vertex_normals=N
hoja(M,[(0,(0,1.59,0),.14),(-.6,(0,1.59,0),.14),(0,(.0,1.58,0),.07),(0,(0,1.2,0),.3),(3.14,(0,1.2,0),.3),(0,(0,.85,0),.3)],'v3.png')
