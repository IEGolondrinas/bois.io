/* BOIS.IO · 14-grass.js — Césped instanciado con viento
   (líneas 1658–1687 de BOIS_IO_v119_Optimizado.html) */
// ---------- v23: césped (matas instanciadas por celdas de 16 m, con viento y desvanecido en el borde)
// v123: césped denso y peludo: más matas por celda, más briznas por mata, radio más corto pero lleno.
const CSZ=16,GR=2,GN=touch?360:1050,gGeo=new THREE.BufferGeometry(),GU={t:{value:0},w:{value:.7},r:{value:GR*CSZ-4}};
{const P=[],C=[],N=[],R_=Math.random,NB=8,
 // v132: colores calibrados al albedo del suelo (≈ .04,.11,.01 lineal). Antes la punta era ~5× más clara que el terreno y la base ~3× más oscura:
 // cada brizna fina brillaba como un "punto". Ahora base ≈ suelo y punta solo un poco más clara/amarillenta.
 b0=new THREE.Color().setRGB(.26,.44,.16).convertSRGBToLinear(),b1=new THREE.Color().setRGB(.47,.68,.24).convertSRGBToLinear()/* v133: verdes más vivos: antes (.16,.29,.085)/(.33,.5,.16) quedaban ~negros con la iluminación */,c0=new THREE.Color(),c1=new THREE.Color();
 for(let k=0;k<NB;k++){const an=k*(6.283/NB)+R_*.7,r=.02+R_*.14,bx=Math.cos(an)*r,bz=Math.sin(an)*r,th=R_()*6.283,hw=.040+R_*.026,px=-Math.sin(th)*hw,pz=Math.cos(th)*hw,
   h=.26+Math.pow(R_(),1.45)*.46,l=.06+R_*.22,tx=bx+Math.cos(an)*l,tz=bz+Math.sin(an)*l,tv=.92+R_*.16,ye=R_();
  c0.copy(b0).multiplyScalar(tv);c1.copy(b1).multiplyScalar(tv);c1.r*=1+ye*.25;c1.b*=1-ye*.3; // variación por brizna (algunas más amarillentas)
  const L=[bx+px,0,bz+pz],Rr=[bx-px,0,bz-pz],T=[tx,h,tz];
  for(const tri of[[L,Rr,T],[Rr,L,T]])for(const v of tri){P.push(...v);const c=v[1]>0?c1:c0;C.push(c.r,c.g,c.b);N.push(0,1,0)}}
 gGeo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gGeo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));gGeo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3))}
const gMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,emissive:new THREE.Color(.016,.040,.008)/* v133: piso de luz verde: ni en sombra ni de noche se ven negras */});
// v132: el tono macro (manchas grandes claras/oscuras, tgMac del terreno) también se aplica a las briznas: se funden con el suelo en vez de verse como motas sueltas.
const G_FN=`uniform float uT,uW,uR;varying vec3 vGm;varying vec2 vGrassUv;
float gH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gH(i),gH(i+vec2(1.,0.)),f.x),mix(gH(i+vec2(0.,1.)),gH(i+vec2(1.,1.)),f.x),f.y);}
float gF(vec2 p){return gV(p)*.6+gV(p*2.13+vec2(7.7,3.1))*.4;}
vec3 gMac(vec2 P){float m1=gF(P*.0105+vec2(11.3,4.1)),m2=gF(P*.041+vec2(2.7,9.9)),m3=gF(P*.17+vec2(23.1,6.4));
 float b=mix(.74,1.32,m1)*mix(.88,1.12,m2)*mix(.9,1.1,m3);
 return b*mix(vec3(1.07,1.02,.88),vec3(.92,1.,1.1),gV(P*.018+vec2(40.,13.)));}
`;
gMat.onBeforeCompile=s=>{s.uniforms.uT=GU.t;s.uniforms.uW=GU.w;s.uniforms.uR=GU.r;s.uniforms.uGrassMask={value:spU.uSp.value};
 const hasSp=typeof spU!=='undefined'&&spU;
 s.uniforms.uWet=hasSp&&spU.uWet?spU.uWet:{value:0};
 s.uniforms.uSunDir=hasSp&&spU.uSunDir?spU.uSunDir:{value:new THREE.Vector3(-.45,.8,.4)};
 s.uniforms.uSunCol=hasSp&&spU.uSunCol?spU.uSunCol:{value:new THREE.Color(1,.95,.82)};
 s.uniforms.uNight=hasSp&&spU.uNight?spU.uNight:{value:0};
 s.uniforms.uFogH=hasSp&&spU.uFogH?spU.uFogH:{value:0};
 s.vertexShader=G_FN+'varying float vBladeH;varying vec3 vGrassWPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBladeH=clamp(position.y/.72,0.,1.);vec3 ip=instanceMatrix[3].xyz;vGm=gMac(ip.xz);vGrassUv=vec2((500.-ip.x)/1000.,(ip.z+500.)/1000.);float ph=ip.x*.7+ip.z*.9;float sw=(sin(uT*1.7+ph)+.5*sin(uT*3.3+ph*1.9))*uW*.1;transformed.x+=sw*position.y;transformed.z+=sw*.6*position.y;transformed*=1.-smoothstep(uR-14.,uR,length(ip.xz-cameraPosition.xz));vGrassWPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader='uniform sampler2D uGrassMask;uniform float uWet,uNight,uFogH;uniform vec3 uSunDir,uSunCol;varying vec2 vGrassUv;varying vec3 vGm;varying float vBladeH;varying vec3 vGrassWPos;\n'+s.fragmentShader
  .replace('#include <color_fragment>','#include <color_fragment>\nvec3 gm=texture2D(uGrassMask,vGrassUv).rgb;float pathMask=smoothstep(.30,.62,gm.g);float remain=1.-pathMask;float grassWeight=gm.b*remain/(gm.r*remain+gm.b*remain+pathMask+.001);if(grassWeight<.46)discard;diffuseColor.rgb*=vGm*mix(.60,1.06,vBladeH)*mix(1.,.82,clamp(uWet,0.,1.));')
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.95,.36,clamp(uWet,0.,1.)*vBladeH);')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{\n vec3 gV=normalize(cameraPosition-vGrassWPos);\n float gBack=pow(clamp(dot(-gV,uSunDir),0.,1.),2.8);\n float gSun=smoothstep(-.04,.16,uSunDir.y)*(1.-uNight);\n totalEmissiveRadiance+=diffuseColor.rgb*uSunCol*(gBack*.48+.08)*gSun*vBladeH*.42;\n}')
  .replace('#include <fog_fragment>','#include <fog_fragment>\n#ifdef USE_FOG\nif(uFogH>.001){\n float _gDist=length(vViewPosition);\n float _gHf=(1.-smoothstep(1.2,11.5,vGrassWPos.y))*uFogH*(1.-exp(-_gDist*.011))*smoothstep(5.,24.,_gDist);\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,clamp(_gHf,0.,.72));\n}\n#endif')};
const gPool=[],gE=new THREE.Euler(),gQ=new THREE.Quaternion(),gM=new THREE.Matrix4(),gP=new THREE.Vector3(),gS=new THREE.Vector3(),gC=new THREE.Color();
for(let i=0;i<(2*GR+1)**2-4;i++){const m=new THREE.InstancedMesh(gGeo,gMat,GN);m.count=0;m.frustumCulled=false;m.visible=false;m.receiveShadow=!touch;m.setColorAt(0,gC.setRGB(1,1,1));scene.add(m);gPool.push({m,k:null,ax:0,az:0,cy:0,fullCount:0})}
const gNB=arNB;
const gTB=atob(TRAIL_MASK_B64),gTO=[[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]]/* v162e: constante hoisted (antes se creaba un array por brizna candidata) */,gOnTrail=(x,z)=>{for(const o of gTO){const ix=Math.max(0,Math.min(511,Math.round((500-x-o[0])*.511))),iy=Math.max(0,Math.min(511,Math.round((500-z-o[1])*.511))),k=iy*512+ix;if(gTB.charCodeAt(k>>3)&(1<<(k&7)))return true}return false};
const gTreeShade=(x,z)=>{if(typeof tCells==='undefined'||typeof TRUNK_COLS==='undefined'||typeof CS==='undefined')return 1;
 const ti=Math.floor(x/CS),tj=Math.floor(z/CS);let minD2=99,nearR=.3;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=tCells.get((ti+a)*4096+(tj+b));if(!L)continue;
  for(let k=0;k<L.length;k++){const c=TRUNK_COLS[L[k]],dx=x-c.x,dz=z-c.z,d2=dx*dx+dz*dz;if(d2<minD2){minD2=d2;nearR=c.r}}}
 const clearR=nearR+.42;if(minD2<clearR*clearR)return -1;
 if(minD2>=20.25)return 1;
 return Math.max(0,Math.min(1,(Math.sqrt(minD2)-clearR)/(4.5-clearR)))};
function gFill(p,cx,cz){const m=p.m;let n=0;const ca=AP.cr||[];
 for(let i=0;i<GN;i++){const k=((cx*73856+cz*19349)%100003)+i*83,x=(cx+hash(k,1.3))*CSZ,z=(cz+hash(k,2.7))*CSZ,h=hAt(x,z);
  if(h<3.25||h>54||gNB(x,z)||gOnTrail(x,z))continue;
  if(Math.abs(hAt(x+1.5,z)-h)+Math.abs(hAt(x,z+1.5)-h)>1.8)continue;
  let bad=0;for(const c of ca)if((x-c[0])**2+(z-c[1])**2<144){bad=1;break}
  if(!bad&&typeof arSpots!=='undefined'&&Array.isArray(arSpots)){for(let s=0;s<arSpots.length;s++){const rLim=s===0?3.2:2.2,dx=x-arSpots[s].x,dz=z-arSpots[s].z;if(dx*dx+dz*dz<rLim*rLim){bad=1;break}}}
  if(bad)continue;
  const sh=gTreeShade(x,z);if(sh<0)continue;
  const s=(.85+hash(k,3.9)*.35)*(.76+.24*sh);gE.set(0,hash(k,5.1)*6.28,0);gQ.setFromEuler(gE);gM.compose(gP.set(x,h-.03,z),gQ,gS.set(s,s*(.82+hash(k,6.3)*.32),s));m.setMatrixAt(n,gM);
  const v=(.92+hash(k,7.7)*.16)*(.80+.20*sh);m.setColorAt(n,gC.setRGB(v*(.94+.06*sh),v*(.97+hash(k,8.3)*.06),v*(.88+hash(k,9.1)*.14)));n++}
 p.fullCount=n;m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
let gcx=1e9,gcz=1e9,gLc=null,gVis=false;
const gSph=new THREE.Sphere(),_gHave=new Set(),_gFree=[];
/* v139: las briznas se descartan en el shader si el splat map no indica césped; ya no invaden arena, tierra ni caminos.
   v132: grass() NO se llamaba desde el bucle principal (solo quedaba el comentario "grass static"): las matas 3D no se dibujaban.
   Se reactiva, ahora con culling por celda (frustum + radio de desvanecido) para dibujar solo ~la mitad de las celdas activas. */
let _lastGrassAu=-1;
function grass(dt,tt){GU.t.value=tt;GU.w.value=.7+(WX.st.rain||0)*1.6+(WX.st.sc||0)*1.1+(WX.st.gust||0)*1.85;const au=WX.st.aut||0;if(Math.abs(au-_lastGrassAu)>1e-4){_lastGrassAu=au;gMat.color.setRGB(1+.5*au,1-.12*au,1-.5*au)}
 const gx=(typeof S!=='undefined'&&S.on)?S.x:cam.position.x,gy=(typeof S!=='undefined'&&S.on)?S.y:cam.position.y,gz=(typeof S!=='undefined'&&S.on)?S.z:cam.position.z;
 if(AP.lock||uw||PR.on||gy-Math.max(hAt(gx,gz),WL)>28||qi===0){if(gVis){for(const p of gPool)p.m.visible=false;gVis=false;gcx=1e9}return}
 const cx=Math.floor(gx/CSZ),cz=Math.floor(gz/CSZ),ca=AP.cr||[],lc=ca[ca.length-1];
 if(!(gVis&&cx===gcx&&cz===gcz&&lc===gLc)){
  const force=lc!==gLc;gLc=lc;gcx=cx;gcz=cz;gVis=true;_gHave.clear();_gFree.length=0;
  for(const p of gPool){if(p.k!==null&&(force||Math.abs(p.ax-cx)>GR||Math.abs(p.az-cz)>GR||(Math.abs(p.ax-cx)===GR&&Math.abs(p.az-cz)===GR)))p.k=null;if(p.k===null)_gFree.push(p);else _gHave.add(p.k)}
  let nFill=0,pend=false;/* máx. 1 celda por frame para evitar tirones al cruzar o entrar en paseo libre */
  for(let dz=-GR;dz<=GR;dz++)for(let dx=-GR;dx<=GR;dx++){if(Math.abs(dx)===GR&&Math.abs(dz)===GR)continue;const ax=cx+dx,az=cz+dz,key=ax+','+az;if(_gHave.has(key))continue;if(nFill>=1){pend=true;continue}const p=_gFree.pop();if(!p)continue;p.k=key;p.ax=ax;p.az=az;p.cy=hAt((ax+.5)*CSZ,(az+.5)*CSZ);gFill(p,ax,az);nFill++}
  if(pend)gcx=1e9}
 // culling por celda cada frame + recorte adaptativo bajo DPR reducido
 const px=cam.position.x,pz=cam.position.z,lim=(GU.r.value+8)**2;
 const gScale=(typeof dpr!=='undefined'&&typeof dprMax!=='undefined'&&dpr<dprMax)?0.6:(qi<=1?0.8:1);
 for(const p of gPool){let v=p.k!==null&&p.fullCount>0;
  if(v){const dx=(p.ax+.5)*CSZ-px,dz=(p.az+.5)*CSZ-pz,d2=dx*dx+dz*dz;
   if(d2>lim)v=false;else if(d2>400){gSph.center.set(px+dx,p.cy,pz+dz);gSph.radius=17;v=FR.intersectsSphere(gSph)}}
  if(p.m.visible!==v)p.m.visible=v;if(v){const cnt=gScale<1?Math.floor(p.fullCount*gScale):p.fullCount;if(p.m.count!==cnt)p.m.count=cnt}}}
// v52: mecánica del DeLorean retirada; se conserva el mundo y su ambientación.
let __grassDisposed=false;
if(typeof window!=='undefined'&&typeof window.__boisRegisterDisposable==='function'){
 window.__boisRegisterDisposable(()=>{
  if(__grassDisposed)return;__grassDisposed=true;
  for(const p of gPool){try{p&&p.m&&typeof scene!=='undefined'&&scene&&scene.remove?.(p.m)}catch(_){}}
  gPool.length=0;_gFree.length=0;_gHave.clear();
  try{gGeo.dispose?.()}catch(_){}
  try{gMat.dispose?.()}catch(_){}
 });
}
