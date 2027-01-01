# Columna de detalle para la vista de raíces: vértebras suaves, discos, médula, raicillas, ganglios y raíces.
# Uso: node columna.mjs leer CARPETA <z-anatomy-glb> · python3 -I columna.py CARPETA · node columna.mjs escribir CARPETA
import sys, numpy as np, trimesh, fast_simplification as fs, json, os
from scipy.interpolate import splprep, splev, interp1d
D=sys.argv[1]+'/'; rng=np.random.default_rng(4)
def L(n):
    m=trimesh.Trimesh(np.fromfile(D+n+'.v','f4').reshape(-1,3).astype('f8'),np.fromfile(D+n+'.f','u4').reshape(-1,3),process=False);m.merge_vertices(merge_tex=True,merge_norm=True,digits_vertex=5);return m
N=dict(C2='k_33',C3='k_8',C4='k_11',C5='k_9',C6='k_7',C7='k_10',T1='z_t1',T2='z_t2',T3='z_t3',T12='z_t12',L1='k_24',L2='k_25',L3='k_28',L4='k_26',L5='k_27',S1='z_sacrum')
def suave(m,meta):
    q=trimesh.Trimesh(m.vertices,m.faces,process=True)
    if len(q.faces)<3500: q=q.subdivide()
    trimesh.smoothing.filter_taubin(q,lamb=.5,nu=.52,iterations=14)
    q=q.subdivide();trimesh.smoothing.filter_taubin(q,lamb=.5,nu=.52,iterations=6)
    if len(q.faces)>meta: v,f=fs.simplify(q.vertices.astype('f4'),q.faces.astype('i4'),target_count=meta);q=trimesh.Trimesh(v,f,process=True)
    return trimesh.Trimesh(q.vertices,q.faces,process=False)
P={};V={k:suave(L(n),6000) for k,n in N.items()}
for k,m in V.items(): P['v|'+k]=m
# --- tubo por una curva, con sección elíptica y radio variable
def curva(p,n=60,s=0):
    p=np.asarray(p,float);t,_=splprep(p.T,s=s,k=min(3,len(p)-1));return np.array(splev(np.linspace(0,1,n),t)).T
def tubo(c,ra,rb=None,lados=14,ref=(0,0,1),surco=0):
    c=np.asarray(c);n=len(c);ra=np.broadcast_to(ra,n);rb=ra if rb is None else np.broadcast_to(rb,n);T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);u=np.cross(T[0],ref);u/=np.linalg.norm(u);v=[]
    for i in range(n):
        u=u-T[i]*(u@T[i]);u/=np.linalg.norm(u);w=np.cross(T[i],u);a=np.arange(lados)/lados*2*np.pi;f=1-surco*np.exp(-((np.angle(np.exp(1j*(a-np.pi/2))))/.16)**2)-surco*.5*np.exp(-((np.angle(np.exp(1j*(a+np.pi/2))))/.16)**2);v.append(c[i]+(np.cos(a)*ra[i]*f)[:,None]*u+(np.sin(a)*rb[i]*f)[:,None]*w)
    v=np.concatenate(v+[c[:1],c[-1:]]);F=[]
    for i in range(n-1):
        for j in range(lados):
            a,b=i*lados+j,i*lados+(j+1)%lados;F+=[[a,b,a+lados],[b,b+lados,a+lados]]
    e=n*lados
    for j in range(lados): F+=[[e,(j+1)%lados,j],[e+1,(n-1)*lados+j,(n-1)*lados+(j+1)%lados]]
    m=trimesh.Trimesh(v,F,process=False)
    if m.volume<0:m.invert()
    return m
# --- discos entre cuerpos, siguiendo las caras de las vértebras vecinas
def corte(m):
    b=m.bounds;y=b[0,1]+(b[1,1]-b[0,1])*.42;z=sorted(m.ray.intersects_location([[.0004,y,.2]],[[0,0,-1.]])[0][:,2],reverse=True);return y,z
orden=['C2','C3','C4','C5','C6','C7','T1','T2','T3',None,'T12','L1','L2','L3','L4','L5','S1']
ancho=dict(C2=.0078,C3=.0082,C4=.0086,C5=.009,C6=.0098,C7=.0112,T1=.0122,T2=.0122,T12=.0175,L1=.019,L2=.0205,L3=.0215,L4=.0225,L5=.0225)
canal={}
for k,m in V.items():
    y,z=corte(m);canal[k]=(y,z[0],z[1],z[2] if len(z)>2 else z[1]-.018)
canal.update(T12=(1.139,-.002,-.031,-.051),L1=(1.104,.008,-.021,-.040),S1=(.955,.004,-.036,-.058))  # el corte recto falla aquí por la inclinación
print({k:np.round(v,4).tolist() for k,v in canal.items()})
for a,b in zip(orden,orden[1:]):
    if not a or not b: continue
    f=(canal[a][1]+(canal[b][1]))/2;q=(canal[a][2]+(canal[b][2]))/2;zc=(f+q)/2;rz=(f-q)/2*.94;rx=ancho[a];R=np.linspace(0,1,9)[1:];A=np.arange(40)/40*2*np.pi
    pts=[[0,0]]+[[rx*r*np.sign(np.cos(t))*abs(np.cos(t))**.85,rz*r*np.sign(np.sin(t))*abs(np.sin(t))**.85] for r in R for t in A];pts=np.array(pts);X=pts[:,0];Z=pts[:,1]+zc;ym=(V[a].bounds[0,1]+V[b].bounds[1,1])/2
    def golpe(m,arriba):
        y0=(canal[a][0] if arriba else canal[b][0]);o=np.c_[X,np.full(len(X),y0),Z]
        # desde el centro del cuerpo hacia el disco: última cara que se cruza
        loc,ir,_=m.ray.intersects_location(o,np.tile([0,-1. if arriba else 1.,0],(len(X),1)));y=np.full(len(X),np.nan)
        for i in range(len(X)):
            h=loc[ir==i][:,1]
            if len(h): y[i]=h.min() if arriba else h.max()
        r=np.r_[0,np.repeat(R,40)];ok=~np.isnan(y)&(r<.9);B=np.c_[np.ones(len(X)),X**2,Z-zc,(Z-zc)**2];c=np.linalg.lstsq(B[ok],y[ok],rcond=None)[0];e=y-B@c;ok&=abs(np.nan_to_num(e,nan=9))<.0015;c=np.linalg.lstsq(B[ok],y[ok],rcond=None)[0];return B@c
    U=golpe(V[a],True);W=golpe(V[b],False);med=(U+W)/2;g=np.clip((U-W)/2,.0016 if a[0]!='L' and a!='T12' else .003,.0065)+.0006;r=np.r_[0,np.repeat(R,40)];g=g*np.where(r>.93,.55,1)
    n=len(X);v=np.r_[np.c_[X,med+g,Z],np.c_[X,med-g,Z]];F=[]
    for s,o in ((0,1),(n,-1)):
        for j in range(40):
            t=[s,s+1+j,s+1+(j+1)%40];F.append(t[::o])
            for i in range(7):
                p=s+1+i*40+j;q_=s+1+i*40+(j+1)%40;F+=[[p,p+40,q_][::o],[q_,p+40,q_+40][::o]]
    e=1+7*40
    for j in range(40): p=e+j;q_=e+(j+1)%40;F+=[[p,p+n,q_],[q_,p+n,q_+n]]
    d=trimesh.Trimesh(v,F,process=False);
    d.fix_normals()
    P[f'd|{a}-{b}']=suave(d,1500);print(a,b,'disco mm',round((U-W).mean()*1000,1),round(rz*2000,1))
# --- médula
med=L('n_Medula_');ys=np.arange(1.108,1.556,.01);cz=[med.vertices[abs(med.vertices[:,1]-y)<.008][:,2].mean() for y in ys]
zc=interp1d(ys,cz,fill_value='extrapolate');y=np.linspace(1.545,1.092,130);c=np.c_[0*y,y,zc(np.clip(y,1.108,1.555))]
w=np.interp(y,[1.092,1.10,1.12,1.15,1.20,1.38,1.42,1.45,1.49,1.52,1.55],[.0006,.0022,.0045,.0053,.0045,.0044,.0052,.0064,.0066,.0061,.0058]);h=np.interp(y,[1.092,1.10,1.12,1.15,1.20,1.38,1.45,1.49,1.55],[.0006,.0019,.0036,.0041,.0036,.0036,.0041,.0042,.0043])
M=tubo(c,w,h,36,surco=.13);P['a|Medula']=M
# --- raíces
gan=sorted([g.centroid for g in L('n_Spinal-ganglion_r').split(only_watertight=False)],key=lambda g:-g[1])
G=dict(C3=gan[2],C4=np.array([-.0135,1.5044,-.0157]),C5=gan[3],C6=gan[4],C7=gan[5],C8=gan[6],T1=gan[7],T2=gan[8],L1=gan[19],L2=gan[20])
G['C3']=gan[1]
for k,y0,x,z in (('L3',1.036,-.0165,-.0245),('L4',1.0075,-.0185,-.0275),('L5',.9745,-.0215,-.0365),('S1',.9485,-.0145,-.0455)): G[k]=np.array([x,y0,z])
def eje(n):
    m=L(n);v=m.vertices;x=np.linspace(v[:,0].max()-.0012,v[:,0].min()+.0012,26);return np.array([v[abs(v[:,0]-a)<.0017].mean(0) for a in x if (abs(v[:,0]-a)<.0017).sum()>3])
def raiz(k):
    g=G[k];cerv=k[0] in 'CT';p=[]
    try: e=eje(f'n_{k}_r');e=e[e[:,0]<g[0]-.004]
    except FileNotFoundError: e=np.array([g+[-.006,-.0025,.003],g+[-.014,-.006,.006]])
    if k=='L5' : e=e[e[:,1]<g[1]-.004]
    u=e[0]-g;u/=np.linalg.norm(u);d0=np.array([.0045,.0008,-.0004]) if cerv else np.array([.003,.006,-.0004]);r=.00185 if cerv else .0021
    c=curva(np.vstack([g+d0*.9,g+u*.004,e[::4],e[-1:]]),42);rr=np.full(42,r);P_=[tubo(c,rr,lados=14)]
    # ganglio: engrosamiento de la raíz posterior
    gl=trimesh.creation.icosphere(subdivisions=2,radius=1);gl.apply_scale([.0042,.0027,.0027]);ax=d0/np.linalg.norm(d0);gl.apply_transform(trimesh.geometry.align_vectors([1,0,0],ax if ax[0]>0 else -ax));gl.apply_translation(g+[.0006,0,-.0009]);P_.append(gl)
    if cerv:
        ym=g[1]+(.006 if k[0]=='C' else .009);
        for s,zz in ((-1,-.9),(1,.75)):  # posteriores y anteriores
            for i in range(6):
                yy=ym+(i-2.5)*.0022;a=np.interp(yy,y[::-1],w[::-1]);b=np.interp(yy,y[::-1],h[::-1]);th=1.0;o=np.array([-a*.80,yy,float(zc(yy))+zz*b*.72]);f=g+d0*1.0+[0,(i-2.5)*.00012,-.0009 if s<0 else .0012]
                P_.append(tubo(curva([o,o*.55+f*.45+[-.0008,.0008,(-.0006 if s<0 else .0006)],f],10),np.linspace(.00042,.00062,10),lados=5))
    else:
        for i in range(5):
            o=np.array([-.0012-.0006*(i%3),1.103-.002*i,float(zc(1.108))+(-.002+.001*i)]);q=[o];
            for yy in np.arange(1.088,g[1]+.018,-.017):
                kk=min(canal,key=lambda s:abs(canal[s][0]-yy));zz=(canal[kk][2]*.5+canal[kk][3]*.5) if kk!='S1' else -.045;f=(1.10-yy)/(1.10-g[1]);q.append([-.0025-.0045*f-.0005*i,yy,zz+(-.0022+.0011*i)+rng.normal(0,.0003)])
            q.append(g+d0+[0,0,(i-2)*.0004]);P_.append(tubo(curva(q,34),.00055,lados=5))
    return trimesh.util.concatenate(P_)
for k in ('C3','C4','C5','C6','C7','C8','T1','T2','L1','L2','L3','L4','L5','S1'):
    m=raiz(k);P[f'r|{k}|r']=m;e=m.copy();e.vertices[:,0]*=-1;e.invert();P[f'r|{k}|l']=e
# resto de la cola de caballo, hacia el sacro
ca=[]
for i in range(14):
    x=(i/13-.5)*.011;q=[[x*.25,1.102,float(zc(1.108))]]
    for yy in np.arange(1.085,.93,-.02): kk=min(canal,key=lambda s:abs(canal[s][0]-yy));q.append([x*(1-.35*(1.085-yy)/.15)+rng.normal(0,.0004),yy,((canal[kk][2]+canal[kk][3])/2 if kk!='S1' else (-.045 if yy>.94 else -.055))-.0022+rng.normal(0,.0008)])
    ca.append(tubo(curva(q,40),.0005,lados=5))
P['a|Cola']=trimesh.util.concatenate(ca)
# --- sombra de contacto
T=trimesh.util.concatenate([m for k,m in P.items() if k[0] in 'vd']);hem=rng.normal(size=(40,3));hem/=np.linalg.norm(hem,axis=1,keepdims=True)
tot=0;idx=[]
for k,m in P.items():
    v=m.vertices;n=m.vertex_normals;ao=np.ones(len(v))
    if k[0] in 'vd':
        ac=np.zeros(len(v));
        for q in hem:
            d=q+n*1.02;d/=np.linalg.norm(d,axis=1,keepdims=True);loc=T.ray.intersects_any(v+n*.0003,d) if False else None
            hit=T.ray.intersects_first(v+n*.0003,d);ac+=hit<0
        ao=ac/len(hem)
    nom=k.replace('|','_');v.astype('f4').tofile(D+nom+'.cv');n.astype('f4').tofile(D+nom+'.cn');m.faces.astype('u4').tofile(D+nom+'.cf');(np.clip(ao**.8,0,1)).astype('f4').tofile(D+nom+'.ca');idx.append(k);tot+=len(m.faces)
json.dump(idx,open(D+'piezas.json','w'));print('triángulos',tot,len(idx))
