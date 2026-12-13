/* BOIS.IO · 06-vegetation.js — Vegetación: árboles remodelados, arbustos, máscara de sendero
   (líneas 646–677 de BOIS_IO_v119_Optimizado.html) */
// ---------- vegetación
function merge(parts){const gs=parts.map(p=>p.g.index?p.g.toNonIndexed():p.g);let np=0;for(const g of gs)np+=g.attributes.position.count;
 const P_=new Float32Array(np*3),N_=new Float32Array(np*3),C_=new Float32Array(np*3);let o=0;
 gs.forEach((g,k)=>{const cnt=g.attributes.position.count,c=parts[k].c;P_.set(g.attributes.position.array,o*3);N_.set(g.attributes.normal.array,o*3);for(let i=0;i<cnt;i++){C_[(o+i)*3]=c.r;C_[(o+i)*3+1]=c.g;C_[(o+i)*3+2]=c.b}o+=cnt;if(g!==parts[k].g)g.dispose?.();if(!parts[k].g.userData?.shared)parts[k].g.dispose?.()});
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P_,3));G.setAttribute('normal',new THREE.BufferAttribute(N_,3));G.setAttribute('color',new THREE.BufferAttribute(C_,3));return G}

{const _up=new THREE.Vector3(0,1,0),_dir=new THREE.Vector3(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4();
 const limb=(x0,y0,z0,x1,y1,z1,r0,r1,segs,col)=>{
  const dx=x1-x0,dy=y1-y0,dz=z1-z0,len=Math.hypot(dx,dy,dz)||.001;
  const g=new THREE.CylinderGeometry(r1,r0,len,segs||6,1);
  _dir.set(dx/len,dy/len,dz/len);_q.setFromUnitVectors(_up,_dir);
  _m.compose(new THREE.Vector3((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5),_q,new THREE.Vector3(1,1,1));
  g.applyMatrix4(_m);return{g,c:lin(...col)};
 };
 const sculpt=(g,amp,seed,sy)=>{
  const p=g.attributes.position.array;
  for(let i=0;i<p.length;i+=3){
   const x=Math.round(p[i]*1e4)/1e4,y=Math.round(p[i+1]*1e4)/1e4,z=Math.round(p[i+2]*1e4)/1e4;
   const d1=Math.sin(x*3.7+y*2.3+seed)*Math.cos(z*3.1-y*2.9+seed*.7);
   const d2=Math.sin(z*4.9-x*2.7+seed*1.3)*Math.cos(y*4.1+x*1.9);
   const k=1+(d1*.65+d2*.35)*amp;
   p[i]*=k;p[i+1]*=1+(d2*.5-d1*.3)*amp*(sy||.7);p[i+2]*=k;
  }
  g.computeVertexNormals();return g;
 };
 const foliage=(r,x,y,z,sx,sy,sz,amp,seed,col)=>{
  const g=sculpt(new THREE.IcosahedronGeometry(r,1),amp,seed,.8);
  g.scale(sx||1,sy||1,sz||1).rotateY((seed*1.37)%6.28).translate(x,y,z);
  return{g,c:lin(...col)};
 };
 const pineTier=(rTop,rBot,h,y,ox,oz,tips,flare,seed,col)=>{
  const g=new THREE.CylinderGeometry(rTop,rBot,h,tips*2,2,false);
  const p=g.attributes.position.array,hh=h*.5;
  for(let i=0;i<p.length;i+=3){
   const px=p[i],py=p[i+1],pz=p[i+2],rad=Math.hypot(px,pz);
   if(rad>1e-4){
    const ang=Math.atan2(pz,px),wave=Math.cos(ang*tips+seed);
    const bot=Math.max(0,(hh*.35-py)/h);
    const sc=1+bot*(wave*flare+Math.sin(ang*3-seed)*.08);
    p[i]*=sc;p[i+2]*=sc;
    p[i+1]-=bot*Math.max(0,wave)*.16*h;
   }
  }
  g.translate(ox,y,oz);g.computeVertexNormals();
  return{g,c:lin(...col)};
 };

 // Pinos: raíces acampanadas visibles, fuste continuo hasta la cima y 5 pisos festoneados
 const pBk=[.27,.18,.10],pBkDk=[.20,.13,.07];
 const pine=merge([
  limb(0,-.14,0, .05,1.4,.04, .34,.22, 6, pBk),
  limb(.05,1.36,.04, -.04,3.1,-.03, .22,.13, 6, pBk),
  limb(-.04,3.05,-.03, .02,5.6,.02, .13,.04, 5, pBk),
  limb(0,.24,0, .48,-.12,.22, .16,.05, 5, pBkDk),
  limb(0,.24,0, -.38,-.12,.36, .16,.05, 5, pBkDk),
  limb(0,.24,0, -.12,-.12,-.48, .15,.05, 5, pBkDk),
  pineTier(.45,2.15, 1.55, 2.05, .04,.02, 5,.26, .4, [.09,.25,.12]),
  pineTier(.38,1.82, 1.48, 3.08, -.03,.03, 5,.24, 1.7, [.11,.30,.14]),
  pineTier(.30,1.48, 1.42, 4.08, .02,-.03, 5,.22, 3.1, [.13,.35,.16]),
  pineTier(.22,1.12, 1.32, 5.02, -.02,.01, 4,.20, 4.5, [.16,.40,.18]),
  pineTier(.02,.76, 1.38, 6.02, .01,0, 4,.16, 5.8, [.19,.45,.20])
 ]);
 // Variante 2 de pino: abeto alpino más esbelto y alto (6 pisos)
 const pine2=merge([
  limb(0,-.14,0, -.04,1.65,.05, .31,.20, 6, pBk),
  limb(-.04,1.60,.05, .03,3.8,-.04, .20,.12, 6, pBk),
  limb(.03,3.75,-.04, -.01,6.4,.01, .12,.03, 5, pBk),
  limb(0,.22,0, .42,-.12,-.24, .15,.05, 5, pBkDk),
  limb(0,.22,0, -.44,-.12,.14, .15,.05, 5, pBkDk),
  limb(0,.22,0, .08,-.12,.45, .14,.05, 5, pBkDk),
  pineTier(.38,1.82, 1.45, 2.35, -.02,.02, 5,.24, 1.1, [.08,.23,.11]),
  pineTier(.34,1.62, 1.42, 3.25, .03,-.02, 5,.22, 2.4, [.10,.28,.13]),
  pineTier(.28,1.38, 1.35, 4.15, -.02,.02, 5,.21, 3.7, [.12,.33,.15]),
  pineTier(.22,1.12, 1.28, 5.00, .02,-.01, 4,.19, 4.9, [.15,.38,.17]),
  pineTier(.15,.85, 1.22, 5.82, -.01,.01, 4,.17, 6.1, [.17,.42,.19]),
  pineTier(.02,.56, 1.28, 6.68, 0,0, 4,.15, 7.4, [.20,.46,.21])
 ]);
 var PINE=pine;

 const bh=(i,j,s)=>{const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-Math.floor(v)},bn=(x,z,s)=>{const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),w=fz*fz*(3-2*fz);return(bh(i,j,s)*(1-u)+bh(i+1,j,s)*u)*(1-w)+(bh(i,j+1,s)*(1-u)+bh(i+1,j+1,s)*u)*w};
 const trailBits=atob(TRAIL_MASK_B64);
 const nearTrail=(x,z)=>{const ix=Math.max(0,Math.min(511,Math.round((500-x)*.511))),iy=Math.max(0,Math.min(511,Math.round((500-z)*.511))),k=iy*512+ix;return (trailBits.charCodeAt(k>>3)&(1<<(k&7)))!==0};
 const trees=[];const treeMax=touch?3000:5200;for(let n=0;n<60000&&trees.length<treeMax;n++){const x=(hash(n,1.7)*2-1)*480,z=(hash(n,9.3)*2-1)*480;if(nearTrail(x,z))continue;if(x>2&&x<23&&z>97&&z<111)continue;const h=hAt(x,z);if(h<2.7)continue;
  if(Math.hypot(hAt(x+2,z)-hAt(x-2,z),hAt(x,z+2)-hAt(x,z-2))/4>(h>40?.35:.62)||(h>44&&hash(n,5.5)<(h-44)/14)||(bn(x/90,z/90,5)<.4&&hash(n,6.6)<.78))continue;
  const ci=Math.floor(x/CS),cj=Math.floor(z/CS);let near=false;for(let a=-1;a<=1&&!near;a++)for(let b=-1;b<=1;b++)if(cells.has((ci+a)*4096+cj+b)){near=true;break}if(!near)trees.push([x,h,z,n])}
 var treeChunks=[];const mt_=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,flatShading:true}),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Color(),vp=new THREE.Vector3(),vs=new THREE.Vector3(),ch=new Map();const TW={t:{value:0},aut:{value:0}};window.__boisTreeWind=TW;
 mt_.onBeforeCompile=s=>{s.uniforms.uT=TW.t;s.uniforms.uW=GU.w;s.uniforms.uAut=TW.aut;
  const hasSp=typeof spU!=='undefined'&&spU;
  s.uniforms.uWet=hasSp&&spU.uWet?spU.uWet:{value:0};
  s.uniforms.uSunDir=hasSp&&spU.uSunDir?spU.uSunDir:{value:new THREE.Vector3(-.45,.8,.4)};
  s.uniforms.uSunCol=hasSp&&spU.uSunCol?spU.uSunCol:{value:new THREE.Color(1,.95,.82)};
  s.uniforms.uNight=hasSp&&spU.uNight?spU.uNight:{value:0};
  s.uniforms.uFogH=hasSp&&spU.uFogH?spU.uFogH:{value:0};
  s.vertexShader="uniform float uT,uW;\nvarying float vTreeH;\nvarying vec3 vTreeWPos;\nvarying vec3 vTreeVertCol;\nvarying vec3 vTreeInstCol;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvTreeH=position.y;\nvTreeVertCol=color;\n#ifdef USE_INSTANCING_COLOR\nvTreeInstCol=instanceColor;\n#else\nvTreeInstCol=vec3(1.);\n#endif\nmat3 M3=mat3(instanceMatrix);vec3 ip=instanceMatrix[3].xyz;float ph=ip.x*.05+ip.z*.07;float sw=(sin(uT*1.4+ph)+.5*sin(uT*2.9+ph*1.7+1.3))*(.25+uW)*.024;float hh=min(position.y,7.5);hh=hh*hh*.12;transformed+=(transpose(M3)*vec3(sw,0.,sw*.6))/dot(M3[0],M3[0])*hh;\nvTreeWPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;");
  s.fragmentShader="uniform float uWet,uNight,uFogH,uAut;\nuniform vec3 uSunDir,uSunCol;\nvarying float vTreeH;\nvarying vec3 vTreeWPos;\nvarying vec3 vTreeVertCol;\nvarying vec3 vTreeInstCol;\n"+s.fragmentShader
   .replace("#include <color_fragment>","#include <color_fragment>\nfloat tFol=smoothstep(1.15,2.05,vTreeH)*smoothstep(.04,.16,max(vTreeVertCol.g-vTreeVertCol.r*.95,(vTreeVertCol.r-vTreeVertCol.g*1.28)*smoothstep(.45,.72,vTreeVertCol.r)));\nfloat tInstLum=clamp(dot(vTreeInstCol,vec3(.299,.587,.114)),.72,1.18);\nvec3 tBarkCol=vTreeVertCol*mix(.86,1.08,clamp((tInstLum-.72)/.46,0.,1.));\ndiffuseColor.rgb=mix(tBarkCol,diffuseColor.rgb,tFol);\nfloat tIsEver=smoothstep(.26,.16,vTreeVertCol.g)*smoothstep(.16,.08,vTreeVertCol.b);\nfloat tIsPink=smoothstep(.45,.72,vTreeVertCol.r)*step(vTreeVertCol.g,vTreeVertCol.r*.85);\nfloat tAutHue=fract(sin(dot(floor(vTreeWPos.xz*.25),vec2(12.9898,78.233)))*43758.5453);\nvec3 tAutGold=mix(vec3(.78,.42,.06),vec3(.64,.16,.05),smoothstep(.48,.92,tAutHue));\nvec3 tAutCol=mix(tAutGold,vec3(.52,.22,.16),tIsPink*.65);\nfloat tAutMask=tFol*(1.-tIsEver*.82)*clamp(uAut,0.,1.);\ndiffuseColor.rgb=mix(diffuseColor.rgb,tAutCol*tInstLum,tAutMask*.88);\nfloat tAo=mix(.64,1.06,smoothstep(-.15,3.1,vTreeH));\ndiffuseColor.rgb*=tAo*mix(1.,.82,clamp(uWet,0.,1.));")
   .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.42,clamp(uWet,0.,1.)*.75);")
   .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n{\n vec3 tV=normalize(cameraPosition-vTreeWPos);\n float tBack=pow(clamp(dot(-tV,normalize(uSunDir)),0.,1.),2.8);\n float tLowSun=1.-smoothstep(.08,.55,max(0.,uSunDir.y));\n float tSunUp=smoothstep(-.06,.16,uSunDir.y)*(1.-uNight);\n float tSss=(tBack*(.55+.38*tLowSun)+.14+.08*tLowSun)*tSunUp*smoothstep(1.2,3.8,vTreeH)*tFol;\n float tRim=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.9)*tSunUp*smoothstep(1.1,3.4,vTreeH)*tFol;\n totalEmissiveRadiance+=diffuseColor.rgb*uSunCol*tSss*.62+uSunCol*diffuseColor.rgb*tRim*.24;\n}")
   .replace("#include <fog_fragment>","#include <fog_fragment>\n#ifdef USE_FOG\nif(uFogH>.001){\n float _tDist=length(vViewPosition);\n float _tHf=(1.-smoothstep(1.2,11.5,vTreeWPos.y))*uFogH*(1.-exp(-_tDist*.011))*smoothstep(5.,24.,_tDist);\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,clamp(_tHf,0.,.72));\n}\n#endif");};
  for(const t of trees){const k=Math.floor(t[0]/100)*64+Math.floor(t[2]/100);let a=ch.get(k);if(!a)ch.set(k,a=[]);a.push(t)}

 // Robles: contrafuertes visibles, fuste continuo hasta el interior de la copa y ramas envueltas por racimos
 const oBk=[.29,.19,.11],oBkDk=[.22,.14,.08];
 const oak=merge([
  limb(0,-.16,0, .08,1.35,.04, .40,.28, 7, oBk),
  limb(.08,1.32,.04, -.04,2.65,-.05, .28,.18, 6, oBk),
  limb(-.04,2.60,-.05, .04,3.85,.02, .18,.08, 6, oBk),
  limb(0,.28,0, .58,-.12,.18, .20,.06, 5, oBkDk),
  limb(0,.28,0, -.46,-.12,.40, .19,.06, 5, oBkDk),
  limb(0,.28,0, -.14,-.12,-.56, .18,.06, 5, oBkDk),
  limb(.02,2.15,0, 1.05,3.25,.42, .14,.05, 5, oBk),
  limb(-.02,2.25,-.02, -.98,3.35,-.50, .14,.05, 5, oBk),
  limb(-.03,2.40,-.04, -.18,3.45,1.02, .13,.05, 5, oBk),
  limb(.02,2.85,0, .38,3.85,-.42, .10,.04, 5, oBk),
  foliage(1.48, 1.02,3.30,.40, 1.10,.78,1.04, .18, 1.2, [.14,.33,.10]),
  foliage(1.44, -.96,3.36,-.48, 1.06,.80,1.06, .18, 2.5, [.15,.36,.11]),
  foliage(1.32, -.16,3.48,.96, 1.04,.78,.98, .17, 3.8, [.16,.38,.12]),
  foliage(1.38, .38,3.72,-.54, 1.04,.80,1.02, .17, 4.5, [.17,.40,.13]),
  foliage(1.56, .18,4.15,-.18, 1.14,.84,1.06, .17, 5.1, [.19,.43,.14]),
  foliage(1.34, -.60,4.28,.44, 1.02,.84,.98, .16, 6.4, [.22,.47,.15]),
  foliage(1.16, .10,4.88,.08, 1.06,.80,1.02, .16, 7.9, [.25,.51,.17])
 ]);
 // Variante 2 de roble: copa alta y asimétrica para romper repetición en bosques densos
 const oak2=merge([
  limb(0,-.16,0, -.06,1.55,.05, .38,.26, 7, oBk),
  limb(-.06,1.50,.05, .10,3.05,-.06, .26,.16, 6, oBk),
  limb(.10,3.00,-.06, -.02,4.35,.04, .16,.07, 6, oBk),
  limb(0,.28,0, .52,-.12,-.30, .19,.05, 5, oBkDk),
  limb(0,.28,0, -.50,-.12,.22, .19,.05, 5, oBkDk),
  limb(0,.28,0, .06,-.12,.52, .17,.05, 5, oBkDk),
  limb(.02,2.45,0, .92,3.62,-.36, .13,.05, 5, oBk),
  limb(.04,2.65,-.03, -.86,3.78,.48, .13,.05, 5, oBk),
  limb(.06,3.10,-.04, .22,4.15,.72, .11,.04, 5, oBk),
  foliage(1.38, .92,3.62,-.36, 1.06,.82,1.02, .19, 1.8, [.13,.32,.10]),
  foliage(1.42, -.86,3.76,.46, 1.08,.80,1.04, .18, 3.1, [.16,.37,.12]),
  foliage(1.26, .20,4.02,.76, 1.00,.82,.96, .17, 4.4, [.18,.41,.13]),
  foliage(1.48, -.28,4.45,-.40, 1.10,.86,1.06, .17, 5.7, [.20,.45,.15]),
  foliage(1.28, .45,4.78,.18, 1.02,.84,1.00, .16, 6.9, [.23,.48,.16]),
  foliage(1.04, -.08,5.32,-.02, 1.04,.82,.98, .15, 8.2, [.26,.52,.18])
 ]);

 // Abedules: fuste doble esbelto, corteza blanca con anillos oscuros y copa aireada
 const bWh=[.86,.83,.76],bSt=[.78,.75,.68],bMk=[.23,.20,.18];
 const birch=merge([
  limb(-.10,-.14,0, -.04,1.65,.06, .20,.14, 6, bWh),
  limb(-.04,1.62,.06, .06,3.45,-.04, .14,.09, 6, bWh),
  limb(.06,3.42,-.04, .02,4.85,.02, .09,.04, 5, bWh),
  limb(-.08,-.14,0, .28,1.45,-.12, .12,.08, 5, bSt),
  limb(.28,1.42,-.12, .56,3.05,-.22, .08,.04, 5, bSt),
  limb(-.07,.72,.02, -.05,.86,.03, .17,.16, 6, bMk),
  limb(.01,2.22,.01, .03,2.34,0, .13,.12, 6, bMk),
  limb(.04,3.10,-.02, .05,3.21,-.03, .10,.09, 6, bMk),
  limb(.02,3.15,-.02, -.62,4.15,.36, .07,.03, 5, bWh),
  limb(.04,3.40,-.03, .65,4.35,.28, .06,.03, 5, bWh),
  foliage(.92, .68,3.28,-.26, 1.05,.74,.96, .20, 1.9, [.29,.50,.15]),
  foliage(1.02, -.68,4.18,.40, 1.08,.76,1.0, .19, 3.2, [.33,.56,.17]),
  foliage(.96, .70,4.38,.32, 1.0,.78,.95, .19, 4.6, [.35,.58,.18]),
  foliage(1.08, -.12,4.82,-.34, 1.12,.80,1.02, .18, 5.9, [.37,.60,.19]),
  foliage(.88, .16,5.42,.10, 1.0,.82,.96, .18, 7.2, [.41,.64,.21])
 ]);
 // Variante 2 de abedul: fuste único esbelto y alto con ramificación superior abierta
 const birch2=merge([
  limb(0,-.14,0, .06,2.10,-.05, .19,.13, 6, bWh),
  limb(.06,2.05,-.05, -.05,4.10,.06, .13,.08, 6, bWh),
  limb(-.05,4.05,.06, .02,5.75,-.02, .08,.03, 5, bWh),
  limb(.02,.96,-.02, .03,1.10,-.03, .16,.15, 6, bMk),
  limb(.01,2.65,0, 0,2.78,.01, .12,.11, 6, bMk),
  limb(-.03,3.70,.04, -.04,3.82,.05, .10,.09, 6, bMk),
  limb(-.02,3.60,.03, .68,4.65,-.32, .06,.03, 5, bWh),
  limb(-.03,3.95,.05, -.64,4.95,.28, .06,.03, 5, bWh),
  foliage(.94, .70,4.62,-.32, 1.04,.76,.98, .20, 2.3, [.30,.52,.16]),
  foliage(.96, -.66,4.92,.28, 1.06,.78,.96, .19, 3.8, [.34,.57,.18]),
  foliage(1.02, .08,5.32,.36, 1.08,.80,1.02, .18, 5.2, [.37,.60,.19]),
  foliage(.90, -.10,5.88,-.18, 1.02,.84,.96, .17, 6.7, [.42,.65,.22])
 ]);

 // Cipreses: tronco firme y llama vertical esculpida (w < 2.2 para detección Shinkai)
 const cyp=merge([
  limb(0,-.14,0, .02,1.65,0, .23,.14, 6, [.26,.17,.08]),
  limb(0,.22,0, .32,-.10,.18, .12,.04, 5, [.20,.13,.06]),
  limb(0,.22,0, -.28,-.10,-.20, .12,.04, 5, [.20,.13,.06]),
  foliage(.82, 0,2.25,0, .92,1.65,.92, .14, 1.1, [.06,.19,.08]),
  foliage(.88, .04,3.45,-.03, .88,1.80,.88, .14, 2.6, [.08,.23,.10]),
  foliage(.78, -.03,4.65,.04, .82,1.70,.82, .15, 4.1, [.09,.26,.11]),
  foliage(.60, .02,5.75,-.02, .75,1.55,.75, .15, 5.7, [.11,.29,.12]),
  foliage(.38, 0,6.65,0, .66,1.45,.66, .14, 7.3, [.12,.32,.13])
 ]);
 // Variante 2 de ciprés: más esbelto y alto, con ligera curvatura de copa (w < 2.2)
 const cyp2=merge([
  limb(0,-.14,0, -.03,1.85,.02, .21,.12, 6, [.25,.16,.08]),
  limb(0,.22,0, -.30,-.10,.16, .11,.04, 5, [.19,.12,.06]),
  limb(0,.22,0, .26,-.10,-.22, .11,.04, 5, [.19,.12,.06]),
  foliage(.74, -.02,2.45,.02, .88,1.75,.88, .15, 1.9, [.05,.18,.08]),
  foliage(.80, .03,3.75,-.02, .84,1.85,.84, .15, 3.4, [.07,.22,.10]),
  foliage(.70, -.02,5.05,.03, .78,1.75,.78, .15, 4.9, [.09,.25,.11]),
  foliage(.54, .04,6.25,-.03, .70,1.65,.70, .16, 6.4, [.10,.28,.12]),
  foliage(.34, .06,7.25,-.04, .60,1.50,.60, .14, 8.1, [.12,.31,.13])
 ]);

 // Cerezos: tronco oscuro continuo, contrafuertes visibles y nubes florales que envuelven las ramas
 const sBk=[.24,.14,.10],sBkDk=[.18,.11,.08];
 const sak=merge([
  limb(0,-.16,0, -.08,1.25,.06, .34,.24, 7, sBk),
  limb(-.08,1.22,.06, .04,2.45,-.04, .24,.15, 6, sBk),
  limb(.04,2.40,-.04, -.02,3.45,.02, .15,.07, 6, sBk),
  limb(0,.26,0, .52,-.12,.18, .17,.05, 5, sBkDk),
  limb(0,.26,0, -.44,-.12,-.34, .16,.05, 5, sBkDk),
  limb(.01,1.95,-.02, .98,2.95,.36, .12,.04, 5, sBk),
  limb(.02,2.05,-.03, -.92,3.05,-.44, .12,.04, 5, sBk),
  limb(.04,2.15,-.04, -.12,3.15,.92, .11,.04, 5, sBk),
  foliage(1.32, 1.02,3.00,.38, 1.12,.72,1.02, .18, 1.4, [.86,.44,.58]),
  foliage(1.28, -.96,3.08,-.44, 1.08,.74,1.04, .18, 2.9, [.89,.48,.62]),
  foliage(1.18, -.14,3.20,.96, 1.06,.74,.98, .17, 4.3, [.92,.54,.66]),
  foliage(1.44, .16,3.70,-.18, 1.16,.78,1.08, .17, 5.7, [.96,.60,.70]),
  foliage(1.20, -.56,3.86,.40, 1.06,.76,1.0, .16, 7.1, [.98,.66,.75]),
  foliage(1.04, .12,4.36,.04, 1.04,.74,.98, .16, 8.5, [1.0,.74,.80])
 ]);
 // Variante 2 de cerezo: copa abierta en dos brazos florales asimétricos
 const sak2=merge([
  limb(0,-.16,0, .10,1.35,-.04, .32,.22, 7, sBk),
  limb(.10,1.30,-.04, -.06,2.60,.06, .22,.14, 6, sBk),
  limb(-.06,2.55,.06, .02,3.65,-.02, .14,.06, 6, sBk),
  limb(0,.26,0, -.48,-.12,.24, .17,.05, 5, sBkDk),
  limb(0,.26,0, .44,-.12,-.36, .16,.05, 5, sBkDk),
  limb(.04,1.98,0, -1.04,3.15,.34, .12,.04, 5, sBk),
  limb(.02,2.18,-.02, 1.02,3.30,-.38, .11,.04, 5, sBk),
  limb(-.02,2.35,.04, .16,3.42,.98, .10,.04, 5, sBk),
  foliage(1.28, -1.05,3.20,.36, 1.10,.70,1.04, .18, 2.1, [.85,.42,.56]),
  foliage(1.26, 1.04,3.36,-.38, 1.08,.72,1.02, .18, 3.6, [.90,.50,.63]),
  foliage(1.16, .16,3.46,1.00, 1.04,.74,.96, .17, 5.1, [.94,.57,.69]),
  foliage(1.42, -.20,3.96,-.14, 1.14,.78,1.06, .17, 6.4, [.97,.63,.73]),
  foliage(1.12, .52,4.18,.28, 1.04,.76,.98, .16, 7.8, [.99,.70,.78]),
  foliage(.96, -.08,4.66,-.04, 1.02,.72,.96, .15, 9.2, [1.0,.77,.83])
 ]);

 const SPG=[pine,oak,birch,cyp,sak],SPG_VARS=[[pine,pine2],[oak,oak2],[birch,birch2],[cyp,cyp2],[sak,sak2]],spOf=t=>{const u=hash(t[3],3.3),h=t[1],x=t[0]+(hash(t[3],7.1)-.5)*14,z=t[2]+(hash(t[3],7.7)-.5)*14,B=bn(x/170,z/170,1)*.65+bn(x/70,z/70,2)*.35;
  if(h>34)return u<.9?0:3;
  if(h<12&&bn(x/110,z/110,9)>.75)return u<.85?4:1;
  if(h>16&&hash(t[3],4.4)<(h-16)/22)return 0;
  if(B<.42)return u<.92?0:2;if(B<.58)return u<.85?1:u<.95?2:0;if(B<.7)return u<.88?2:1;return u<.7?3:0};
 for(let sp=0;sp<5;sp++)for(const g of SPG_VARS[sp])if(g.userData)g.userData.__treeSp=sp;
 for(const a0 of ch.values())for(let sp=0;sp<5;sp++){const aAll=a0.filter(t=>spOf(t)===sp);if(!aAll.length)continue;
  const vars=SPG_VARS[sp],buckets=vars.map(()=>[]);
  for(const t of aAll){const vi=vars.length>1?(hash(t[3],9.1)<.52?0:1):0;buckets[vi].push(t)}
  for(let vi=0;vi<vars.length;vi++){const a=buckets[vi];if(!a.length)continue;
   const im=new THREE.InstancedMesh(vars[vi],mt_,a.length);
   let mnX=1e9,mnY=1e9,mnZ=1e9,mxX=-1e9,mxY=-1e9,mxZ=-1e9;
   a.forEach((t,i)=>{
    const su=hash(t[3],4.1);
    const s=su<.15?(.54+su*1.2):su>.86?(1.42+(su-.86)*3.0):(.82+((su-.15)/.71)*.56);
    e.set((hash(t[3],1.1)-.5)*.08,hash(t[3],6.2)*6.28,(hash(t[3],2.7)-.5)*.08);q.setFromEuler(e);
    m4.compose(vp.set(t[0],t[1]-.20,t[2]),q,vs.set(s,s*(.9+hash(t[3],8.8)*.32),s));im.setMatrixAt(i,m4);
    const v=.78+hash(t[3],2.2)*.34,hue=hash(t[3],5.9);
    c.setRGB(v*(.90+hue*.18),v*(.97+hue*.07),v*(.95-.14*hue));im.setColorAt(i,c);
    if(t[0]<mnX)mnX=t[0];if(t[0]>mxX)mxX=t[0];if(t[1]<mnY)mnY=t[1];if(t[1]>mxY)mxY=t[1];if(t[2]<mnZ)mnZ=t[2];if(t[2]>mxZ)mxZ=t[2]});
   im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;
   const bx=(mnX+mxX)*.5,by=(mnY+mxY)*.5+3.5,bz=(mnZ+mxZ)*.5;
   const sph=new THREE.Sphere(new THREE.Vector3(bx,by,bz),Math.hypot(mxX-bx,mxY+9-by,mxZ-bz)+5.5);
   im.boundingSphere=sph;im.frustumCulled=true;im.castShadow=!touch;im.receiveShadow=true;scene.add(im);
   const tc={m:im,s:sph,a:a,sp:sp,hid:-1};
   treeChunks.push(tc)}}
 if(typeof syncTreeCols==='function')syncTreeCols();
 let __vegDisposed=false;
 if(typeof window!=='undefined'&&typeof window.__boisRegisterDisposable==='function'){
  window.__boisRegisterDisposable(()=>{
   if(__vegDisposed)return;__vegDisposed=true;
   for(const tc of treeChunks){try{tc&&tc.m&&typeof scene!=='undefined'&&scene&&scene.remove?.(tc.m)}catch(_){}}
   treeChunks.length=0;
   for(const vars of SPG_VARS)for(const g of vars){try{g?.dispose?.()}catch(_){}}
   try{mt_.dispose?.()}catch(_){}
  });
 }
}