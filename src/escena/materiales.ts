import * as THREE from "three";
import art from "../data/articulaciones.json";

// Postura compartida por todos los materiales: abducción, flexión de hombro, codo y muñeca (radianes).
export const comun = { uA: { value: new THREE.Vector4(0, 0, 0, 0) }, uT: { value: 0 }, uL: { value: new THREE.Vector2(0, 0) }, uBz: { value: new THREE.Vector4(0, 0, 0, 0) }, uCd: { value: new THREE.Vector4(0, 0, 0, 0) }, uTr: { value: new THREE.Vector4(0, 0, 0, 0) }, uRz: { value: new THREE.Vector4(0, 0, 0, 0) }, uZ: { value: 3 }, /** cuánto hueso se ve en la vista de raíces: 0 nada, 1 sólido */ uH: { value: 0.5 } };
/** Lo que queda por detrás del punto enfocado se hunde en sombra al acercarse. */
const HONDO = `uniform float uZ; float hondo(float z){ return mix(.16,1.,exp(-max(0.,z-uZ*1.06)*1.9/max(uZ,.08)*smoothstep(1.7,.5,uZ))); }`;
const v3 = (a: number[]) => `vec3(${a.map((n) => n.toFixed(5)).join(",")})`;
// uBz: rotación del brazo, subir y llevar atrás la escápula · uCd: cadera (flexión, separación, solo derecha), bajar el cuerpo · uTr: tronco, giro e inclinación del cuello, fondo
export const POSTURA = `
uniform vec4 uA; uniform vec2 uL; uniform vec4 uBz; uniform vec4 uCd; uniform vec4 uTr; uniform vec4 uRz; attribute vec4 _p; attribute vec4 _k; attribute float _h;
vec3 gx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec3 gy(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
vec3 gz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
vec3 ge(vec3 p,vec3 e,float a){float c=cos(a),s=sin(a);return p*c+cross(e,p)*s+e*dot(e,p)*(1.-c);}
const vec3 jS=${v3(art.hombro)},jE=${v3(art.codo)},jW=${v3(art.muneca)},jC=${v3(art.escapula)},jK=${v3(art.rodilla)},jA=${v3(art.tobillo)},jH=vec3(-.09,.862,-.02),jT=vec3(0.,1.,-.04),jN=vec3(0.,1.46,-.035);
// mueve un punto (d=1) o una dirección (d=0); r es la posición en reposo
vec3 poseG(vec3 p,float d,vec3 r){ float s=r.x<0.?1.:-1.; bool brazo=_p.x>0.||_p.w>0.; p.x*=s;
 if(!brazo){ if(_p.y>0.||_h>0.){ float L=(uCd.z>.5&&uCd.z<1.5&&r.x>0.)?0.:1.; p=d*jA+gx(p-d*jA,uL.y*_p.z*L); p=d*jK+gx(p-d*jK,uL.x*_p.y*L); p=d*jH+gx(p-d*jH,-uCd.x*_h*L); if(uCd.z<1.5) p=d*jH+gz(p-d*jH,-uCd.y*_h*L); else if(r.x<0.){ vec3 e=gx(jK+gx(jA-jK,uL.x)-jH,-uCd.x); p=d*jH+ge(p-d*jH,normalize(e),uCd.y*_h); } } }
 else { p=d*jW+gx(p-d*jW,uA.w*_p.z); p=d*jE+gx(p-d*jE,-uA.z*_p.y); p=d*jS+ge(p-d*jS,normalize(jE-jS),uBz.x*_p.x); p=d*jS+gz(gx(p-d*jS,-uA.y*.667*_p.x),-uA.x*.667*_p.x); p=d*jC+gz(gx(p-d*jC,-uA.y*.333*_p.w*_p.x),-(uA.x+uA.y*.35)*.333*_p.w); p+=d*_p.w*vec3(uBz.z*.7,uBz.y,-uBz.z); }
 p.x*=s; float wn=smoothstep(1.415,1.52,r.y)*(1.-_p.w); p=d*jN+gz(gy(p-d*jN,uTr.y*wn),-uTr.z*wn); float wt=max(smoothstep(.98,1.34,r.y),brazo?_p.w:0.); p=d*jT+gx(p-d*jT,uTr.x*wt); p-=d*vec3(0.,uCd.w,uTr.w); return gz(gx(p,uRz.x),uRz.y)+d*vec3(0.,uRz.z,uRz.w); }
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
  const u = { uF: { value: datos }, uR: { value: new THREE.Color("#ffffff") }, uBrillo: { value: activo ? 1 : 0 }, uG: { value: apagado ? 1 : 0 }, uC: { value: 0 }, uP: { value: new THREE.Vector4(0, 0, 0, 99) } };
  const m = new THREE.MeshPhysicalMaterial({ map: datos, normalMap: normal, normalScale: new THREE.Vector2(1.15, 1.15), roughness: 0.5, clearcoat: 0.32, clearcoatRoughness: 0.42, sheen: 0.12, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ff8a76"), envMapIntensity: 0.75, side: THREE.DoubleSide });
  conPostura(m, u, (f) => f
    .replace("#include <map_pars_fragment>", `#include <map_pars_fragment>
uniform vec3 uR; uniform float uBrillo; uniform float uG; uniform vec4 uP; float zt; float zh; float tapa;
      float hz(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      vec3 vz(vec2 x){vec2 n=floor(x),f=fract(x);float a=9.,b=9.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j);vec2 o=vec2(hz(vec3(n+g,1.)),hz(vec3(n+g,7.)))*.8+.1;float d=length(g+o-f);if(d<a){b=a;a=d;id=hz(vec3(n+g,3.));}else if(d<b)b=d;}return vec3(a,b-a,id);}`)
    .replace("#include <map_fragment>", `
      if(dot(vP,uP.xyz)>uP.w) discard; tapa=(uP.w<90.&&!gl_FrontFacing)?1.:0.;
      vec3 d=texture2D(map,vMapUv).rgb; float ce=smoothstep(.75,.18,vViewPosition.z); vec3 fi=texture2D(map,vMapUv*vec2(4.3,2.1)+.13).rgb; d.r=mix(d.r,clamp(d.r*.62+fi.r*.5-.05,0.,1.),ce); vec3 g=texture2D(map,vMapUv*vec2(.23,.31)+.37).rgb; zh=d.r;
      zt=smoothstep(.34,.66,vK.y+(d.r-.5)*.55*smoothstep(0.,.25,vK.y)*smoothstep(1.,.75,vK.y));
      vec3 oscuro=vec3(.060,.004,.004), medio=vec3(.235,.020,.016), claro=vec3(.440,.078,.052);
      float h=clamp(d.r*1.25-.12+(g.r-.5)*.35,0.,1.);
      vec3 carne=h<.5?mix(oscuro,medio,h*2.):mix(medio,claro,h*2.-1.);
      carne*=.74+.50*vK.w; carne=mix(carne,vec3(.62,.36,.27),d.g*.38);
      vec3 ten=mix(vec3(.50,.40,.30),vec3(.86,.79,.67),clamp(d.r*1.1,0.,1.));
      vec3 col=mix(carne,ten,zt);
      vec3 som=pow(vec3(clamp(mix(vK.x*1.12,1.,uBrillo*(1.-uG)*.7),0.,1.)),vec3(1.35,1.9,1.95)); som=mix(som,vec3(1.),zt*.62); col*=mix(vec3(.13,.06,.06),vec3(1.),som);
      if(tapa>.5){ // cara del corte: fascículos rodeados de perimisio y, dentro, las fibras
        vec3 o=cameraPosition,r=normalize(vP-o); vec3 h=o+r*((uP.w-dot(o,uP.xyz))/dot(r,uP.xyz)); vec3 e1=normalize(cross(uP.xyz,vec3(.31,.2,.93))),e2=cross(uP.xyz,e1); vec2 q=vec2(dot(h,e1),dot(h,e2));
        vec3 F=vz(q*210.+.3*vec2(sin(q.y*300.),cos(q.x*260.))),f=vz(q*1150.); float pe=smoothstep(.03,.12,F.y),en=smoothstep(.04,.22,f.y); vec3 in_=mix(vec3(.46,.060,.045),vec3(.66,.140,.100),F.z*.6+f.z*.4); in_=mix(vec3(.74,.42,.34),in_,mix(1.,en,1.-smoothstep(.5,1.1,length(vViewPosition)))); col=mix(vec3(.90,.80,.70),in_,pe); zh=pe*.7+en*.3; zt=0.; }
      col=mix(col,vec3(dot(col,vec3(.5,.35,.15)))*vec3(.80,.92,1.12)*1.35+.02,uG*.93);
      diffuseColor.rgb=col;`)
    .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { float q=smoothstep(.75,.18,vViewPosition.z); vec3 fn=texture2D(normalMap,vNormalMapUv*vec2(4.3,2.1)+.13).xyz*2.-1.; normal=normalize(normal+tbn*vec3(fn.xy*.75*q,0.)); }`)
    .replace("#include <clearcoat_normal_fragment_begin>", "if(tapa>.5) normal=normalize(mat3(viewMatrix)*uP.xyz);\n#include <clearcoat_normal_fragment_begin>")
    .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(.60-.16*zh,.36,zt);")
    .replace("#include <opaque_fragment>", `float bo=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6); outgoingLight*=1.-.62*smoothstep(.25,.95,bo)*(1.-tapa); outgoingLight+=uBrillo*(uR*bo*.35+(1.-uG)*diffuseColor.rgb*.62); outgoingLight*=mix(.55,1.,max(vK.x,uBrillo*(1.-uG)))*hondo(vViewPosition.z);
      #include <opaque_fragment>`), activo ? "mus-a" : "mus", activo);
  return { m, u };
};

export const hueso = () => conPostura(new THREE.MeshPhysicalMaterial({ roughness: 0.62, clearcoat: 0.12, envMapIntensity: 0.6 }), { uC: { value: 0 } }, (f) => f
  .replace("#include <map_fragment>", `float q=fract(sin(dot(floor(vP*900.),vec3(12.9,78.2,37.7)))*43758.5); vec3 col=mix(vec3(.76,.68,.54),vec3(.90,.85,.74),vK.w*.4+.45)*(.95+.05*q);
    diffuseColor.rgb=col*mix(vec3(.24,.17,.13),vec3(1.),pow(vec3(vK.x),vec3(.9,1.,1.12)));`)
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
  void main(){ float p=pow(fract(uT*.55-distance(w0,o)*paso),10.)*vivo; float muerto=1.-smoothstep(corte-.004,corte+.004,w0.y); p*=1.-muerto; float l=abs(dot(normalize(n),normalize(v)));
  ${halo ? "gl_FragColor=vec4(c,(.10*vivo+p*.45)*l*alfa*(1.-muerto));" : "vec3 h=normalize(n); vec3 cc=mix(c,vec3(.26,.30,.36),muerto); float lz=.5+.5*dot(h,normalize(vec3(-.5,.65,.6))); vec3 k=cc*(.22+.85*lz)*(.7+.3*l)+pow(max(lz,0.),18.)*.35; gl_FragColor=vec4(mix(k,vec3(1.),p*.6)*hondo(length(v)),alfa);"}
  #include <colorspace_fragment>
  }`,
});

export const piel = () => conPostura(new THREE.MeshPhysicalMaterial({ color: "#D9BBA7", roughness: 0.66, sheen: 0.35, sheenColor: new THREE.Color("#F3D9C8"), sheenRoughness: 0.6, envMapIntensity: 0.5, side: THREE.DoubleSide }), { uC: { value: 0 } }, (f) => f, "piel");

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
