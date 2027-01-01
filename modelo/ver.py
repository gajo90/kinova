import numpy as np,trimesh,matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
from PIL import Image
def render(S,ang,c,r,px=620,ao=None):
    # pinta con rayos: profundidad, luz lateral
    cs,sn=np.cos(ang),np.sin(ang);f=np.array([sn,0,cs]);ri=np.array([cs,0,-sn]);up=np.array([0,1,0.]);g=np.linspace(-r,r,px);X,Y=np.meshgrid(g,-g);o=np.asarray(c)+X[...,None]*ri+Y[...,None]*up+f*1.0;o=o.reshape(-1,3);d=np.tile(-f,(len(o),1))
    t=S.ray.intersects_first(o,d);im=np.full(len(o),235.);h=t>=0;loc,ir,it=S.ray.intersects_location(o,d,multiple_hits=False);b=trimesh.triangles.points_to_barycentric(S.triangles[it],loc);n=(S.vertex_normals[S.faces[it]]*b[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;L=ri*-.6+up*.55+f*.55;L/=np.linalg.norm(L);q=30+205*np.clip(n@L,0,1)**.9
    im[:]=235;im[ir]=q;return im.reshape(px,px).astype('u1')
def hoja(S,vs,out): Image.fromarray(np.hstack([render(S,*v) for v in vs])).save(out)
