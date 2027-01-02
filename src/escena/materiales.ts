import * as THREE from "three";
import art from "../data/articulaciones.json";

// Postura compartida por todos los materiales: abducción, flexión de hombro, codo y muñeca (radianes).
export const comun = { uA: { value: new THREE.Vector4(0, 0, 0, 0) }, uT: { value: 0 }, uL: { value: new THREE.Vector2(0, 0) }, uBz: { value: new THREE.Vector4(0, 0, 0, 0) }, uCd: { value: new THREE.Vector4(0, 0, 0, 0) }, uTr: { value: new THREE.Vector4(0, 0, 0, 0) }, uRz: { value: new THREE.Vector4(0, 0, 0, 0) }, /** dedos: cerrar, separar, dedo gordo */ uDd: { value: new THREE.Vector4(0, 0, 0, 0) }, uEx: { value: new THREE.Vector4() }, /** brazo y pierna izquierdos cuando hacen otra cosa que los derechos; w dice cuánto */ uLf: { value: new THREE.Vector4() }, uLi: { value: new THREE.Vector4() }, /** franja de piel: altura, medio ancho, visible */ uBd: { value: new THREE.Vector3(0, 0.014, 0) }, uBc: { value: new THREE.Color("#E69F00") }, uZ: { value: 3 }, /** cuánto hueso se ve en la vista de raíces: 0 nada, 1 sólido */ uH: { value: 0.5 } };
/** Lo que queda por detrás del punto enfocado se hunde en sombra al acercarse. */
const HONDO = `uniform float uZ; float hondo(float z){ return mix(.16,1.,exp(-max(0.,z-uZ*1.06)*1.9/max(uZ,.08)*smoothstep(1.7,.5,uZ))); }`;
/** Ruido suave en el espacio, para poros, manchas y vasos. */
const RUIDO = `float ph(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float pn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ph(i),ph(i+vec3(1,0,0)),f.x),mix(ph(i+vec3(0,1,0)),ph(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph(i+vec3(0,0,1)),ph(i+vec3(1,0,1)),f.x),mix(ph(i+vec3(0,1,1)),ph(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float bola(vec3 c,float r){return smoothstep(r,0.,length(vec3(abs(vP.x),vP.yz)-c));}`;
const v3 = (a: number[]) => `vec3(${a.map((n) => n.toFixed(5)).join(",")})`;
// uBz: rotación del brazo, subir y llevar atrás la escápula · uCd: cadera (flexión, separación, solo derecha), bajar el cuerpo · uTr: tronco, giro e inclinación del cuello, fondo
export const POSTURA = `
uniform vec4 uA; uniform vec2 uL; uniform vec4 uBz; uniform vec4 uCd; uniform vec4 uTr; uniform vec4 uRz; uniform vec4 uDd; uniform vec4 uEx; uniform vec4 uLf; uniform vec4 uLi; attribute vec4 _p; attribute vec4 _k; attribute float _h;
vec3 gx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec3 gy(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
vec3 gz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
vec3 ge(vec3 p,vec3 e,float a){float c=cos(a),s=sin(a);return p*c+cross(e,p)*s+e*dot(e,p)*(1.-c);}
const vec3 jS=${v3(art.hombro)},jE=${v3(art.codo)},jW=${v3(art.muneca)},jC=${v3(art.escapula)},jK=${v3(art.rodilla)},jA=${v3(art.tobillo)},jH=vec3(-.09,.862,-.02),jT=vec3(0.,1.,-.04),jN=vec3(0.,1.46,-.035);
// dobla lo que pasa de un nudillo como si se enrollara: f es hacia dónde apunta, n hacia dónde cierra
vec3 enrolla(vec3 p,float d,float t,float h,vec3 f,vec3 n,float k){ if(t<=0.||k<.01) return p; float a=k*t,c=cos(a),s=sin(a); if(d<.5){ float u=dot(p,f),w=dot(p,n); return p+f*(u*c-w*s-u)+n*(u*s+w*c-w); } float R=1./k; return p-f*t-n*h+n*R+(f*s-n*c)*(R-h); }
vec3 dedos(vec3 p,float d,vec3 r){ vec3 q=vec3(-abs(r.x),r.yz)-jW,f=vec3(0.,-.876,.482),n=vec3(0.,.482,.876); float t=max(0.,dot(q,f)-.086); p.x+=d*uDd.y*t*clamp(q.x+.0015,-.05,.05)*9.; return enrolla(p,d,t,dot(q,n),f,n,uDd.x*40.*mix(1.,mix(.10,1.,smoothstep(-.001,.008,q.x)),max(uDd.w,0.))); }
// pulgar: se separa de la palma girando sobre su base; uDd.w negativo dice cuánto
vec3 pulgar(vec3 p,float d,vec3 r){ vec3 q=vec3(-abs(r.x),r.yz)-jW,f=vec3(0.,-.876,.482),n=vec3(0.,.482,.876),u=normalize(vec3(-.55,0.,0.)+f*.835),b=jW+vec3(-.016,0.,0.)+f*.027; float t=dot(q,f),m=smoothstep(0.,.009,-q.x-.013-max(t-.03,0.)*.45)*smoothstep(.022,.05,t); return d*b+ge(p-d*b,normalize(cross(u,n)),-uDd.w*.62*m); }
vec3 gordo(vec3 p,float d,vec3 r){ if(uDd.z<0.) return enrolla(p,d,max(0.,r.z-.092),.012-r.y,vec3(0.,0.,1.),vec3(0.,-1.,0.),-uDd.z*24.); return enrolla(p,d,max(0.,r.z-.086),r.y-.012,vec3(0.,0.,1.),vec3(0.,1.,0.),uDd.z*19.*(.25+.75*smoothstep(-.103,-.094,-abs(r.x)))); }
// mueve un punto (d=1) o una dirección (d=0); r es la posición en reposo
vec3 poseG(vec3 p,float d,vec3 r){ float s=r.x<0.?1.:-1.; bool brazo=_p.x>0.||_p.w>0.; p.x*=s;
 if(uDd.w<-.001&&_p.z>0.&&brazo) p=pulgar(p,d,r);
 if(uDd.x+uDd.y>.001&&_p.z>0.&&brazo) p=dedos(p,d,r); if(abs(uDd.z)>.001&&!brazo&&r.y<.07) p=gordo(p,d,r);
 // uEx: tronco de lado, pie hacia afuera, giro del cuerpo sobre su eje, rodillas hacia adentro. uBz.w: giro del antebrazo
 if(!brazo){ if(_p.y>0.||_h>0.){ p.x+=d*uEx.w*smoothstep(0.,1.,r.y>jK.y?(jH.y-r.y)/(jH.y-jK.y):(r.y-jA.y)/(jK.y-jA.y)); p=d*jA+gz(p-d*jA,uEx.y*_p.z); float L=(uCd.z>.5&&uCd.z<1.5&&r.x>0.)?0.:1.,w=r.x>0.?uLi.w:0.; vec3 q=mix(vec3(uCd.x,uL.x,uL.y)*L,uLi.xyz,w); p=d*jA+gx(p-d*jA,q.z*_p.z); p=d*jK+gx(p-d*jK,q.y*_p.y); p=d*jH+gx(p-d*jH,-q.x*_h); if(uCd.z<1.5) p=d*jH+gz(p-d*jH,-uCd.y*_h*L*(1.-w)); else if(r.x<0.){ vec3 e=gx(jK+gx(jA-jK,uL.x)-jH,-uCd.x); p=d*jH+ge(p-d*jH,normalize(e),uCd.y*_h); } } }
 else { float w=r.x>0.?uLf.w:0.; vec4 A=vec4(mix(uA.xyz,uLf.xyz,w),mix(uA.w,.35*min(1.,uLf.z*1.5),w)); float P=mix(uBz.w,-min(2.5,.9+uLf.z*2.6),w); p=d*jW+gx(p-d*jW,A.w*_p.z); if(abs(P)>.001&&_p.y>0.){ vec3 ab=jW-jE,rr=vec3(-abs(r.x),r.yz)-jE; p=d*jE+ge(p-d*jE,normalize(ab),P*_p.y*clamp(dot(rr,ab)/dot(ab,ab),0.,1.)); } p=d*jE+gx(p-d*jE,-A.z*_p.y); p=d*jS+ge(p-d*jS,normalize(jE-jS),uBz.x*_p.x); p=d*jS+gz(gx(p-d*jS,-A.y*.667*_p.x),-A.x*.667*_p.x); p=d*jC+gz(gx(p-d*jC,-A.y*.333*_p.w*_p.x),-(A.x+A.y*.35)*.333*_p.w); p+=d*_p.w*vec3(uBz.z*.7,uBz.y,-uBz.z); }
 p.x*=s; float wn=smoothstep(1.415,1.52,r.y)*(1.-_p.w); p=d*jN+gz(gy(p-d*jN,uTr.y*wn),-uTr.z*wn); float wt=max(smoothstep(.98,1.34,r.y),brazo?_p.w:0.); p=d*jT+gx(p-d*jT,uTr.x*wt); p=d*jT+gz(p-d*jT,uEx.x*wt); p-=d*vec3(0.,uCd.w,uTr.w); return gz(gx(gy(p,uEx.z),uRz.x),uRz.y)+d*vec3(0.,uRz.z,uRz.w); }
vec3 poseP(vec3 p){ return poseG(p,1.,p); }
vec3 poseN(vec3 n,vec3 r){ return poseG(n,0.,r); }`;

const conPostura = (m: THREE.Material, u: Record<string, { value: unknown }>, frag: (s: string) => string, clave: string, inflar = false) => {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, comun, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>\n${POSTURA}\nuniform float uC; varying vec4 vK; varying vec3 vP;`)
      .replace("#include <defaultnormal_vertex>", `#include <defaultnormal_vertex>
        vec3 nw=normalize(mat3(modelMatrix)*objectNormal); vec3 lx=(modelMatrix*vec4(position,1.)).xyz; transformedNormal=mat3(viewMatrix)*poseN(nw,lx);`)
      .replace("#include <project_vertex>", `vec4 wp=modelMatrix*vec4(transformed,1.); vP=wp.xyz; vK=_k;
        ${inflar ? "wp.xyz+=nw*uC*.006*pow(max(sin(3.14159*_k.z),0.),2.)*(1.-_k.y);" : ""}
        wp.xyz=poseP(wp.xyz); vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;`)
      .replace("#include <worldpos_vertex>", "vec4 worldPosition=wp;");
    sh.fragmentShader = frag(sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vK; varying vec3 vP;\n" + HONDO));
  };
  m.customProgramCacheKey = () => clave;
  return m;
};

/** Tejido muscular: fascículos, vetas, tendón nacarado y sombra húmeda entre músculos. */
export const musculo = (datos: THREE.Texture, normal: THREE.Texture, activo: boolean, apagado = false) => {
  const u = { uF: { value: datos }, uR: { value: new THREE.Color("#ffffff") }, uBrillo: { value: activo ? 1 : 0 }, uG: { value: apagado ? 1 : 0 }, /** 0 a 1: se apaga para que resalte el elegido */ uAp: { value: 0 }, uC: { value: 0 }, uP: { value: new THREE.Vector4(0, 0, 0, 99) } };
  const m = new THREE.MeshPhysicalMaterial({ map: datos, normalMap: normal, normalScale: new THREE.Vector2(1.7, 1.7), roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.34, sheen: 0.12, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ff8a76"), envMapIntensity: 0.75, side: THREE.DoubleSide });
  conPostura(m, u, (f) => f
    .replace("#include <map_pars_fragment>", `#include <map_pars_fragment>
uniform vec3 uR; uniform float uAp; uniform float uBrillo; uniform float uG; uniform vec4 uP; float zt; float zh; float tapa; float zG; float zF; float zC;
      float bola(vec3 c,float r){return smoothstep(r,0.,length(vec3(abs(vP.x),vP.yz)-c));}
      float hz(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      vec3 vz(vec2 x){vec2 n=floor(x),f=fract(x);float a=9.,b=9.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j);vec2 o=vec2(hz(vec3(n+g,1.)),hz(vec3(n+g,7.)))*.8+.1;float d=length(g+o-f);if(d<a){b=a;a=d;id=hz(vec3(n+g,3.));}else if(d<b)b=d;}return vec3(a,b-a,id);}`)
    .replace("#include <map_fragment>", `
      if(dot(vP,uP.xyz)>uP.w) discard; tapa=(uP.w<90.&&!gl_FrontFacing)?1.:0.;
      vec3 d=texture2D(map,vMapUv).rgb; float ce=smoothstep(1.9,.25,vViewPosition.z); zC=ce; vec3 fi=texture2D(map,vMapUv*vec2(4.3,2.1)+.13).rgb;
      // haces gruesos en glúteo, deltoides, pectoral y muslo; finos en cara, manos y pies
      float gru=.5; zG=0.; zF=0.; if(uZ<2.6){ float cz=smoothstep(2.6,1.9,uZ); zG=clamp(bola(vec3(.09,.90,-.08),.19)*1.5+bola(vec3(.19,1.36,-.01),.13)*1.5+bola(vec3(.10,.62,.03),.24)*1.1+bola(vec3(.08,1.28,.09),.13)+bola(vec3(.07,.33,-.05),.13),0.,1.); zF=max(max(smoothstep(1.46,1.53,vP.y),smoothstep(.92,.86,vP.y)*step(.2,abs(vP.x))),smoothstep(.13,.08,vP.y)); zG*=cz; zF*=cz;
      gru=texture2D(map,vMapUv*vec2(.46,.5)+.21).r; float del=texture2D(map,vMapUv*vec2(2.3,1.5)+.57).r; d.r=mix(d.r,clamp(gru*.72+d.r*.42-.06,0.,1.),zG*.85); d.r=mix(d.r,clamp(del*.8+d.r*.25,0.,1.),zF*.7); }
      d.r=mix(d.r,clamp(d.r*.66+fi.r*.62-.14,0.,1.),ce); vec3 g=texture2D(map,vMapUv*vec2(.23,.31)+.37).rgb; zh=d.r;
      zt=smoothstep(.34,.66,vK.y+((d.r-.5)*.55+(fi.r-.5)*.42)*smoothstep(0.,.25,vK.y)*smoothstep(1.,.75,vK.y));
      vec3 oscuro=vec3(.034,.003,.003), medio=vec3(.205,.013,.011), claro=vec3(.430,.060,.040);
      float h=clamp(d.r*1.25-.12+(g.r-.5)*.35,0.,1.);
      vec3 carne=h<.5?mix(oscuro,medio,h*2.):mix(medio,claro,h*2.-1.);
      carne*=mix(1.,.22+.78*smoothstep(.16,.46,gru),zG*.9); carne=mix(carne,vec3(.62,.37,.28),zG*.30*smoothstep(.20,.10,gru)*smoothstep(.45,.7,fi.r)); carne*=.74+.50*vK.w; carne*=mix(1.,smoothstep(.10,.42,d.r),.45); carne=mix(carne,vec3(.66,.40,.31),d.g*.46*smoothstep(.2,.7,fi.r+.15));
      float heb=clamp(d.r*.45+fi.r*.75-.08,0.,1.); vec3 ten=mix(vec3(.20,.135,.085),vec3(.60,.535,.435),smoothstep(.16,.80,heb)); ten*=1.-.07*ce*(.5+.5*sin(vK.z*520.+d.r*9.)); ten=mix(ten,ten*vec3(1.05,.80,.72),(1.-smoothstep(.34,.75,vK.y))*.6);
      vec3 col=mix(carne,ten,zt);
      vec3 som=pow(vec3(clamp(mix(vK.x*1.12,1.,uBrillo*(1.-uG)*.7),0.,1.)),vec3(1.35,1.9,1.95)); som=mix(som,vec3(1.),zt*.40); col*=mix(vec3(.13,.06,.06),vec3(1.),som);
      if(tapa>.5){ // cara del corte: fascículos rodeados de perimisio y, dentro, las fibras
        vec3 o=cameraPosition,r=normalize(vP-o); vec3 h=o+r*((uP.w-dot(o,uP.xyz))/dot(r,uP.xyz)); vec3 e1=normalize(cross(uP.xyz,vec3(.31,.2,.93))),e2=cross(uP.xyz,e1); vec2 q=vec2(dot(h,e1),dot(h,e2));
        vec3 F=vz(q*210.+.3*vec2(sin(q.y*300.),cos(q.x*260.))),f=vz(q*1150.); float pe=smoothstep(.03,.12,F.y),en=smoothstep(.04,.22,f.y); vec3 in_=mix(vec3(.46,.060,.045),vec3(.66,.140,.100),F.z*.6+f.z*.4); in_=mix(vec3(.74,.42,.34),in_,mix(1.,en,1.-smoothstep(.5,1.1,length(vViewPosition)))); col=mix(vec3(.90,.80,.70),in_,pe); zh=pe*.7+en*.3; zt=0.; }
      col=mix(col,vec3(dot(col,vec3(.5,.35,.15)))*vec3(.80,.92,1.12)*1.35+.02,uG*.93);
      diffuseColor.rgb=col;`)
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { float q=smoothstep(1.9,.25,vViewPosition.z); vec3 fn=texture2D(normalMap,vNormalMapUv*vec2(4.3,2.1)+.13).xyz*2.-1.; vec3 gn=vec3(0.); if(uZ<2.6) gn=texture2D(normalMap,vNormalMapUv*vec2(.46,.5)+.21).xyz*2.-1.; normal=normalize(normal+tbn*vec3(fn.xy*(.75+.35*zF+.45*zt)*q+gn.xy*1.1*zG*(1.-zt),0.)); }`)
    .replace("#include <clearcoat_normal_fragment_begin>", "if(tapa>.5) normal=normalize(mat3(viewMatrix)*uP.xyz);\n#include <clearcoat_normal_fragment_begin>")
    .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(.60-.16*zh,.44-.12*zh,zt);")
    .replace("#include <opaque_fragment>", `float bo=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6); outgoingLight*=1.-.62*smoothstep(.25,.95,bo)*(1.-tapa); outgoingLight+=uBrillo*(uR*bo*.35+(1.-uG)*diffuseColor.rgb*.62); { float nac=zt*(1.-tapa)*(1.-uG); outgoingLight+=nac*.10*(.5+.5*cos(6.2832*(bo*1.4+vec3(.0,.30,.62))))*smoothstep(.02,.5,bo); } outgoingLight*=mix(.55,1.,max(vK.x,uBrillo*(1.-uG)))*hondo(vViewPosition.z); outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.45,.4,.15)))*vec3(1.16,1.1,1.1)+vec3(.045),uAp*.62);
      #include <opaque_fragment>`), activo ? "mus-a" : "mus", activo);
  return { m, u };
};

/** Hueso: marfil con manchas, poros y zonas rugosas donde tiran los tendones. */
export const hueso = () => conPostura(new THREE.MeshPhysicalMaterial({ roughness: 0.62, clearcoat: 0.12, envMapIntensity: 0.6 }), { uC: { value: 0 } }, (f) => f
  .replace("#include <map_pars_fragment>", `#include <map_pars_fragment>\n${RUIDO} float hc; float hr;`)
  .replace("#include <map_fragment>", `hc=smoothstep(1.4,.25,vViewPosition.z); float h1=pn(vP*46.),h2=pn(vP*170.); hr=smoothstep(.52,.78,h1*.65+h2*.35);
    vec3 col=mix(vec3(.66,.55,.40),vec3(.90,.85,.74),clamp(vK.w*.3+.25+h1*.5,0.,1.)); col=mix(col,vec3(.70,.50,.36),hr*.38); col*=.93+.12*h2;
    if(hc>.02){ float po=smoothstep(.70,.84,pn(vP*1150.)); col*=1.-.42*po*hc*(.35+.65*hr); col*=1.-.10*hc*smoothstep(.55,.8,pn(vP*vec3(620.,90.,620.))); }
    diffuseColor.rgb=col*mix(vec3(.24,.17,.13),vec3(1.),pow(vec3(vK.x),vec3(.9,1.,1.12)));`)
  .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
    if(hc>.02){ vec3 q=vP*640.; float a=pn(q); vec3 gr=vec3(pn(q+vec3(.25,0,0)),pn(q+vec3(0,.25,0)),pn(q+vec3(0,0,.25)))-a; normal=normalize(normal-mat3(viewMatrix)*gr*hc*(.35+1.2*hr)); }`)
  .replace("#include <opaque_fragment>", "outgoingLight*=hondo(vViewPosition.z);\n#include <opaque_fragment>"), "hue");

/** Hueso o disco traslúcido: sólido en los bordes y claro de frente, para ver la médula por dentro. */
export const vidrioOseo = (disco: boolean) => conPostura(new THREE.MeshPhysicalMaterial({ roughness: disco ? 0.35 : 0.5, clearcoat: disco ? 0.5 : 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.8, transparent: true, depthWrite: false }), { uC: { value: 0 } }, (f) => f
  .replace("#include <map_fragment>", `vec3 col=${disco ? "vec3(.36,.54,.64)" : "vec3(.74,.64,.48)"}; diffuseColor.rgb=col*mix(vec3(.26,.18,.14),vec3(1.),smoothstep(.1,1.,vK.x));`)
  .replace("#include <map_pars_fragment>", "#include <map_pars_fragment>\nuniform float uH;").replace("#include <opaque_fragment>", `float bo=1.-abs(dot(normalize(normal),normalize(vViewPosition))); diffuseColor.a=mix(${disco ? ".55,.95" : ".52,1."},smoothstep(.05,.66,bo)); diffuseColor.a=mix(1.,diffuseColor.a,smoothstep(.25,.75,vK.x)); diffuseColor.a=mix(diffuseColor.a,1.,max(0.,uH*2.-1.))*min(1.,uH*2.); outgoingLight*=1.-.34*smoothstep(.3,.95,bo); outgoingLight*=hondo(vViewPosition.z);
#include <opaque_fragment>`), disco ? "vdis" : "vhue");
export const tapaOsea = () => { const m = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }); m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, comun); sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>\n${POSTURA}`).replace("#include <project_vertex>", "vec4 wp=modelMatrix*vec4(transformed,1.); wp.xyz=poseP(wp.xyz); vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;"); }; return m; };

/** Profundidad para las sombras, con la misma postura. */
export const sombra = () => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, comun); sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>\n${POSTURA}`).replace("#include <project_vertex>", "vec4 wp=modelMatrix*vec4(transformed,1.); wp.xyz=poseP(wp.xyz); vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;"); }; return m; };

/** Contorno translúcido de lo que no está elegido. */
export const fantasma = (color: string, base: number, borde: number) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { ...comun, c: { value: new THREE.Color(color) }, a: { value: base }, r: { value: borde } },
  vertexShader: `${POSTURA} varying vec3 n; varying vec3 v; void main(){ vec4 w=modelMatrix*vec4(position,1.); vec3 m=normalize(mat3(modelMatrix)*normal); n=mat3(viewMatrix)*poseN(m,w.xyz); w.xyz=poseP(w.xyz); vec4 p=viewMatrix*w; v=-p.xyz; gl_Position=projectionMatrix*p; }`,
  fragmentShader: `uniform vec3 c; uniform float a; uniform float r; varying vec3 n; varying vec3 v; void main(){ float f=pow(1.-abs(dot(normalize(n),normalize(v))),3.); gl_FragColor=vec4(c,a+f*r); 
  #include <colorspace_fragment>
  }`,
});

/** Nervio con vaina y pulso que baja desde el cuello. */
export const nervio = (halo: boolean) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: !halo, depthTest: true, blending: THREE.NormalBlending,
  uniforms: { ...comun, c: { value: new THREE.Color("#E9B93A") }, vivo: { value: 0 }, corte: { value: -9 }, paso: { value: 2.2 }, alfa: { value: 1 }, g: { value: halo ? 0.0032 : 0.0006 }, o: { value: new THREE.Vector3(0, 1.47, -0.015) } },
  vertexShader: `${POSTURA} uniform float g; varying vec3 n; varying vec3 v; varying vec3 w0; void main(){ vec4 w=modelMatrix*vec4(position,1.); w0=w.xyz; vec3 m=normalize(mat3(modelMatrix)*normal); w.xyz+=m*g; n=mat3(viewMatrix)*poseN(m,w0); w.xyz=poseP(w.xyz); vec4 p=viewMatrix*w; v=-p.xyz; gl_Position=projectionMatrix*p; }`,
  fragmentShader: `${HONDO} uniform float uT; uniform vec3 c; uniform float vivo; uniform float corte; uniform float paso; uniform float alfa; uniform vec3 o; varying vec3 n; varying vec3 v; varying vec3 w0;
  ${halo ? "" : RUIDO.replaceAll("vP", "w0")}
  void main(){ float p=pow(fract(uT*.55-distance(w0,o)*paso),10.)*vivo; float muerto=1.-smoothstep(corte-.004,corte+.004,w0.y); p*=1.-muerto; float l=abs(dot(normalize(n),normalize(v)));
  ${halo ? "gl_FragColor=vec4(c,(.10*vivo+p*.45)*l*alfa*(1.-muerto));" : "vec3 h=normalize(n); vec3 cc=mix(c,vec3(.26,.30,.36),muerto); float lz=.5+.5*dot(h,normalize(vec3(-.5,.65,.6))); float nc=smoothstep(1.1,.22,length(v)); if(nc>.02){ float an=asin(clamp(length(h.xy),0.,1.)); float ve=.5+.5*sin(an*13.+pn(w0*150.)*3.2); cc*=mix(1.,.70+.36*smoothstep(.12,.75,ve),nc); cc=mix(cc,vec3(1.,.95,.84),nc*.16*smoothstep(.6,.95,ve)); float va=abs(pn(w0*vec3(260.,120.,260.))-.5); cc=mix(cc,vec3(.52,.07,.06),nc*.62*smoothstep(.030,.010,va)*smoothstep(.45,.62,pn(w0*70.))*(1.-muerto)); } vec3 k=cc*(.22+.85*lz)*(.7+.3*l)+pow(max(lz,0.),18.)*.35; gl_FragColor=vec4(mix(k,vec3(1.),p*.6)*hondo(length(v)),alfa);"}
  #include <colorspace_fragment>
  }`,
});

/** Piel: tono con manchas y rubor, poros, labios, cejas, pelo rapado, ojos y ropa. _k: sombra, ropa, labios o cejas, ojo. */
export const piel = () => conPostura(new THREE.MeshPhysicalMaterial({ roughness: 0.56, sheen: 0.25, sheenColor: new THREE.Color("#FFB79A"), sheenRoughness: 0.5, clearcoat: 0.02, clearcoatRoughness: 0.08, envMapIntensity: 0.55, side: THREE.DoubleSide }), { uC: { value: 0 } }, (f) => f
  .replace("#include <map_pars_fragment>", `#include <map_pars_fragment>
    ${RUIDO}
    uniform vec3 uBd; uniform vec3 uBc; float ce; float sRopa; float sOjo; float sLab; float sPelo;`)
  .replace("#include <map_fragment>", `ce=smoothstep(1.5,.35,vViewPosition.z); sRopa=step(abs(vP.x),.2)*smoothstep(.7352,.7360,vP.y)*smoothstep(.9562,.9554,vP.y); sOjo=smoothstep(.4,.6,vK.w); float ax=abs(vP.x); sLab=vP.y<1.58?vK.z:0.; float ceja=vP.y>=1.58?vK.z:0.;
    float m1=pn(vP*38.),m2=pn(vP*130.),m3=pn(vP*520.);
    vec3 col=mix(vec3(.41,.200,.125),vec3(.53,.288,.190),m1*.6+m2*.4); col*=.93+.14*m3;
    float rubor=bola(vec3(.045,1.562,.066),.034)*.75+bola(vec3(0.,1.566,.104),.020)*.8+bola(vec3(.078,1.585,-.005),.034)*.8+bola(vec3(.088,.46,.02),.07)*.5+bola(vec3(.215,1.09,-.03),.06)*.5+smoothstep(.84,.74,vP.y)*step(.2,ax)*.55+smoothstep(.06,.0,vP.y)*.5;
    col=mix(col,col*vec3(1.16,.70,.62),clamp(rubor*(.7+.5*m2),0.,1.));
    if(ce>.02){ float peca=smoothstep(.80,.90,pn(vP*330.))*smoothstep(.45,.8,m1); col*=1.-.22*peca*ce; }
    float lin=vP.z>0.?1.600+.064*pow(clamp(vP.z/.082,0.,1.),1.6):1.600+vP.z*.62; sPelo=smoothstep(-.007,.012,vP.y-lin+.006*(m2-.5))*(1.-smoothstep(.0735,.0775,ax)*smoothstep(1.652,1.630,vP.y)); float raiz=sPelo*ce>.01?pn(vP*vec3(1900.,1500.,1900.)):.5; col=mix(col,vec3(.055,.036,.028),sPelo*mix(.74,.50+.45*raiz,ce));
    if(ceja>.01) col=mix(col,vec3(.040,.024,.018),ceja*mix(.8,.45+.6*pn(vP*vec3(900.,2600.,900.)+vec3(vP.y*1200.,0.,0.)),ce));
    if(sLab>.01) col=mix(col,vec3(.46,.165,.135)*(.86+.28*pn(vP*vec3(1300.,160.,300.))),sLab*.75);
    vec3 sombra=mix(vec3(.30,.105,.070),vec3(1.),smoothstep(.02,.92,vK.x)); 
    vec3 tela=mix(vec3(.030,.050,.085),vec3(.048,.076,.120),.5+.5*sin(vP.y*5200.)*sin((vP.x+vP.z)*5200.)*ce)*(.88+.24*m2); tela*=mix(.55,1.,smoothstep(0.,.006,min(abs(vP.y-.742),abs(vP.y-.936))+.0035)); col=mix(col,tela,sRopa); sombra=mix(sombra,vec3(mix(.35,1.,vK.x)),sRopa);
    if(sOjo>.01){ vec2 g=vec2(ax-.0298,vP.y-1.5925); float re=length(g),an=atan(g.y,g.x); vec3 iris=mix(vec3(.105,.045,.018),vec3(.235,.115,.045),smoothstep(.0020,.0052,re)*(.55+.9*pn(vec3(an*9.,re*300.,1.)))); iris*=smoothstep(.0068,.0057,re); vec3 ojo=mix(iris,vec3(.47,.415,.38)-.08*pn(vP*600.),smoothstep(.0061,.0068,re)); ojo=mix(vec3(.004),ojo,smoothstep(.0023,.0028,re)); ojo*=mix(.22,1.,smoothstep(.0075,.0005,g.y)); col=mix(col,ojo,sOjo); sombra=mix(sombra,vec3(mix(.5,1.,vK.x)),sOjo); }
    if(uBd.z>.01){ float yb=vP.y-(.055*smoothstep(.07,-.09,vP.z)); float fr=smoothstep(uBd.y+.0025,uBd.y-.0005,abs(yb-uBd.x))*step(ax,.168+.02*step(1.3,vP.y))*uBd.z; col=mix(col,uBc*(.75+.5*m2),fr*.72); }
    diffuseColor.rgb=col*sombra;`)
  .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
    if(ce>.02){ float e=.00035,fr=980.; vec3 q=vP*fr; float a=pn(q)+.5*pn(vP*310.); vec3 gr=vec3(pn(q+vec3(e*fr,0,0))+.5*pn((vP+vec3(e,0,0))*310.)-a,pn(q+vec3(0,e*fr,0))+.5*pn((vP+vec3(0,e,0))*310.)-a,pn(q+vec3(0,0,e*fr))+.5*pn((vP+vec3(0,0,e))*310.)-a); normal=normalize(normal-mat3(viewMatrix)*gr*.42*ce*(1.-sOjo)*(1.+sLab*.5)); }`)
  .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(mix(mix(mix(.60,.46,bola(vec3(0.,1.60,.09),.07)),.46,sLab),.92,max(sRopa,sPelo*.6)),.12,sOjo);")
  .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n material.clearcoat=sOjo+.0001;")
  .replace("#include <opaque_fragment>", `{ float bo=1.-abs(dot(normalize(vNormal),normalize(vViewPosition))); float pz=(1.-sOjo)*(1.-sRopa)*(1.-sPelo*.7); outgoingLight+=diffuseColor.rgb*vec3(.55,.12,.05)*pow(bo,2.2)*pz; outgoingLight*=1.-.30*smoothstep(.55,1.,bo); }
#include <opaque_fragment>`), "piel");

/** Territorio de sensibilidad: color sobre la piel con puntos que titilan como hormigueo. */
export const territorio = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ...comun, c: { value: new THREE.Color("#E69F00") }, a: { value: 0.8 } },
  vertexShader: `${POSTURA} varying vec3 n; varying vec3 w0; varying float k; void main(){ vec4 w=modelMatrix*vec4(position,1.); w0=w.xyz; k=_k.y; vec3 m=normalize(mat3(modelMatrix)*normal); w.xyz+=m*.0008; n=mat3(viewMatrix)*m; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float uT; uniform vec3 c; uniform float a; varying vec3 n; varying vec3 w0; varying float k;
  float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
  void main(){ vec3 g=w0*150.; vec3 i=floor(g); float r=h(i); vec3 o=vec3(h(i+1.),h(i+2.),h(i+3.))*.5+.25; float d=smoothstep(.34,.16,length(fract(g)-o)); float t=.5+.5*sin(uT*(2.+r*4.)+r*40.); float l=.55+.45*max(dot(normalize(n),normalize(vec3(-.4,.6,.7))),0.);
  gl_FragColor=vec4(mix(c*l,vec3(1.),d*t*.75),a*smoothstep(.3,.62,k)); 
  #include <colorspace_fragment>
  }`,
});
