exec(open('sk2.py').read().split("t=time.time();s1")[0])
import pymeshlab as ml
def exterior(r):
    a=d<=r;l,_=nd.label(~a);ext=l==l[0,0,0];return nd.distance_transform_edt(~ext)<=r+1.2
P,fi=trimesh.sample.sample_surface(m,2_600_000,seed=2);N=m.face_normals[fi];c=m.triangles_center
E9=exterior(9);E5=exterior(5.2);E6=exterior(6);i=((P-o)/h).astype(int);ax=np.abs(P[:,0]);mano=(ax>.2)&(P[:,1]<.87);pie=P[:,1]<.07
def en(E):return E[i[:,0],i[:,1],i[:,2]]
ok=np.where(mano,en(E5),np.where(pie,en(E6),en(E9)))
# la normal debe mirar al exterior
j=((P+N*.006-o)/h).astype(int);a=d<=2.0;big=E9|(E5&(X>.2)&(Y<.87))|(E6&(Y<.07));ok&=big[j[:,0],j[:,1],j[:,2]]
P=P[ok];N=N[ok];print('puntos',len(P))
ms=ml.MeshSet();ms.add_mesh(ml.Mesh(vertex_matrix=P,v_normals_matrix=N));ms.generate_surface_reconstruction_screened_poisson(depth=10,samplespernode=6,pointweight=2.5,preclean=True)
r=ms.current_mesh();S=trimesh.Trimesh(r.vertex_matrix(),r.face_matrix(),process=True);S=max(S.split(only_watertight=False),key=lambda q:len(q.faces));print('poisson',len(S.faces),S.is_watertight,S.volume,S.bounds)
S.export('poi.ply')
# volumen con signo: se suaviza más donde se unían las piezas y menos en cara, manos y pies
h2=.0025;o2=S.bounds[0]-.03;n2=np.ceil((S.bounds[1]-o2+.03)/h2).astype(int);P2,_=trimesh.sample.sample_surface(S,7_000_000,seed=3);g2=np.zeros(n2,bool);q=((P2-o2)/h2).astype(int);g2[q[:,0],q[:,1],q[:,2]]=1
l,_=nd.label(~g2);sol=l!=l[0,0,0];sd=(nd.distance_transform_edt(sol)-nd.distance_transform_edt(~sol)).astype('f4');sd=np.clip(sd,-14,14)
Y2=(o2[1]+np.arange(n2[1])*h2)[None,:,None];X2=np.abs(o2[0]+np.arange(n2[0])*h2)[:,None,None]
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
fino=nd.gaussian_filter(sd,.9);medio=nd.gaussian_filter(sd,2.6);grueso=nd.gaussian_filter(sd,5.2);grueso=nd.gaussian_filter(grueso,(2,5,2))
cara=ss(1.475,1.52,Y2);pie=1-ss(.07,.13,Y2);mano=ss(.19,.21,X2)*(1-ss(.825,.85,Y2));brazo=ss(.15,.19,X2)*(1-ss(1.30,1.36,Y2));pier=(1-ss(.5,.62,Y2))
wf=np.maximum(np.maximum(cara,pie),mano);wm=np.maximum(brazo,pier)
sd=wf*fino+(1-wf)*(wm*medio+(1-wm)*grueso);v,f,_,_=measure.marching_cubes(sd.astype('f4'),0);v=v*h2+o2+h2*.5;S=trimesh.Trimesh(v,f[:,::-1],process=True);S=max(S.split(only_watertight=False),key=lambda q:len(q.faces));trimesh.smoothing.filter_taubin(S,iterations=8);print('mc',len(S.faces))
v,f=fs.simplify(S.vertices.astype('f4'),S.faces.astype('i4'),target_count=92000);S=trimesh.Trimesh(v,f,process=True);trimesh.smoothing.filter_taubin(S,iterations=3)
if S.volume<0:S.invert()
print('final',len(S.faces),S.is_watertight);k=cKDTree(V);dd,ii=k.query(S.vertices,k=6);w=1/(dd+1e-4);w/=w.sum(1,keepdims=True);W2=(W[ii]*w[...,None]).sum(1)
S.vertices.astype('f4').tofile('nv.bin');S.vertex_normals.astype('f4').tofile('nn.bin');W2.astype('f4').tofile('nw.bin');S.faces.astype('u4').tofile('nf.bin')
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig=plt.figure(figsize=(16,9));L=np.array([.4,.5,.76])
def ver(k,ang,cx,cy,r):
    c,s=np.cos(ang),np.sin(ang);Rm=np.array([[c,0,-s],[0,1,0],[s,0,c]]);Q=S.vertices@Rm.T;T=Q[S.faces];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;v=n[:,2]>0;T=T[v];q=np.clip(.25+.75*(n[v]@L),0,1);z=np.argsort(T[:,:,2].mean(1))
    from matplotlib.collections import PolyCollection
    a=fig.add_subplot(1,5,k);a.add_collection(PolyCollection(T[z][:,:,:2],facecolors=plt.cm.gray(q[z]),edgecolors='face',linewidths=.2));a.set_xlim(cx-r*.5,cx+r*.5);a.set_ylim(cy-r,cy+r);a.set_aspect('equal');a.axis('off')
ver(1,0,0,.86,.88);ver(2,1.5,0,.86,.88);ver(3,.4,0,1.6,.13);ver(4,0,-.27,.77,.13);ver(5,np.pi,0,1.15,.45);plt.tight_layout();plt.savefig('sk.png',dpi=75)
