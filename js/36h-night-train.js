/* BOIS.IO · 36h-night-train.js — SECRETO: el tren de medianoche (solo en diciembre, de noche)
   No forma parte de la historia: sin misión, sin brújula, sin libreta, sin pistas. Si lo encuentras, es tuyo.
   - Solo existe en diciembre (fecha real) y al anochecer/de noche. En cualquier otro momento no hace nada ni consume nada.
   - La vía se construye la primera vez que hace falta, sobre tierra firme y cerca de donde estés, con farolillos cálidos.
   - Cada 1,5–3 min de noche pasa un tren (locomotora + 4 vagones iluminados) con humo, silbato y traqueteo.
   Pruebas desde la consola: __boisTren() lo lanza ya (aunque no sea diciembre ni de noche) · __boisTren('ruta') rehace la vía
   junto a ti · __boisTren(false) lo detiene y oculta. Ajustes en TRN (abajo). */
try{(()=>{
 const TRN={scale:1.6,speed:20,cars:4,minWait:90,maxWait:180,firstWait:20,dark:.45};
 const K=TRN.scale,STEP=2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),inM=(x,z)=>Math.abs(x)<465&&Math.abs(z)<465;
 const isDec=()=>{try{return new Date().getMonth()===11}catch(e){return false}};
 let forced=false,warned=false,last=0;
 let G=null,P=null,L=0,N=0,train=null,smoke=null,smokePts=null,smokePos=null,smokeSize=null,smokeAlpha=null;
 const _wPos=new THREE.Vector3(),_wQuat=new THREE.Quaternion(),_wSc=new THREE.Vector3(),_wMat=new THREE.Matrix4(),_wZero=(_wMat&&typeof _wMat.makeScale==='function')?new THREE.Matrix4().makeScale(0,0,0):_wMat;
 let prepPhase=0,prepTries=0,prepBest=null,prepRoute=null,trackBuild=null,trainBuild=null,warmCooldown=0,warmQueue=null,warmAll=null,warmRT=null,warmCam=null;
 const ST={mode:'wait',wait:TRN.firstWait,s:0,dir:1,told:false,w1:false,w2:false,chug:0,puff:0};

 // ---------- ruta: tramo recto de tierra firme, suave y largo, cerca del jugador ----------
 const badSpot=(x,z)=>{
  if(typeof arNB==='function'&&arNB(x,z))return true;
  if(typeof arSpots!=='undefined'&&arSpots.some(q=>Math.hypot(q.x-x,q.z-z)<16))return true;
  return false;
 };
 function testRouteCandidate(wide){
  const cx=wide?rnd(-380,380):clamp(S.x+rnd(-220,220),-380,380),cz=wide?rnd(-380,380):clamp(S.z+rnd(-220,220),-380,380);
  if(hAt(cx,cz)<WL+.8||badSpot(cx,cz))return null;
  const a=rnd(0,6.283),ux=Math.cos(a),uz=Math.sin(a);
  const walk=sg=>{const o=[];let py=hAt(cx,cz);for(let i=1;i<=175;i++){const x=cx+ux*STEP*i*sg,z=cz+uz*STEP*i*sg;if(!inM(x,z))break;const h=hAt(x,z);if(h<WL+.8||Math.abs(h-py)>.8)break;const lx=x-uz*3.4*K,lz=z+ux*3.4*K,rx=x+uz*3.4*K,rz=z-ux*3.4*K;if(hAt(lx,lz)<WL+.5||hAt(rx,rz)<WL+.5||badSpot(x,z)||badSpot(lx,lz)||badSpot(rx,rz))break;o.push([x,z]);py=h}return o};
  const A=walk(1),B=walk(-1),len=(A.length+B.length)*STEP;
  return{len,pts:B.reverse().concat([[cx,cz]],A)};
 }
 function findRoute(){
  let best=null;
  for(let n=0;n<420;n++){
   const cand=testRouteCandidate(n>=240);
   if(cand&&(!best||cand.len>best.len))best=cand;
   if(best&&best.len>=520)break;
  }
  return best&&best.len>=220?best.pts:null}
 function stepRouteSearch(budget){
  for(let k=0;k<budget&&prepTries<420;k++,prepTries++){
   const cand=testRouteCandidate(prepTries>=240);
   if(cand&&(!prepBest||cand.len>prepBest.len))prepBest=cand;
   if(prepBest&&prepBest.len>=520){prepTries=420;break}
  }
  if(prepTries<420)return false;
  const pts=prepBest&&prepBest.len>=220?prepBest.pts:null;
  prepBest=null;prepTries=0;
  if(!pts){console.warn('[BOIS] no hay tierra firme suficiente para la vía');prepPhase=-1;return true}
  prepRoute=pts;prepPhase=1;return true;
 }

  // ---------- vía: raíles helados, durmientes oscuros y farolillos espectrales (repartida por lotes) ----------
  const dirAtPt=(arr,n,i)=>{const a=arr[Math.max(0,i-1)],b=arr[Math.min(n-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]};
  function startTrackBuild(pts){
   if(G){scene.remove(G);G.traverse(o=>{if(o.geometry)o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m&&m.dispose)m.dispose()})}
   G=new THREE.Group();G.name='nightTrainTrack';G.visible=false;
   N=pts.length;P=pts.map(p=>({x:p[0],z:p[1],y:0}));L=(N-1)*STEP;
   trackBuild={stage:0,idx:0};
  }
  function stepTrackBuild(){
   if(!trackBuild||!P)return true;
   const tb=trackBuild;
   if(tb.stage===0){
    const end=Math.min(N,tb.idx+45);
    for(let i=tb.idx;i<end;i++){let s=0,c=0;for(let k=-3;k<=3;k++){const j=i+k;if(j>=0&&j<N){s+=hAt(P[j].x,P[j].z);c++}}P[i].y=s/c+.14}
    tb.idx=end;if(tb.idx>=N){tb.stage=1;tb.idx=0}
    return false;
   }
   if(tb.stage===1){
    const pos=[],idx=[];
    for(const side of[-1.05*K,1.05*K])for(let i=0;i<N;i++){const[dx,dz]=dirAtPt(P,N,i),nx=-dz,nz=dx,b=pos.length/3;
     for(const w of[-.09*K,.09*K])pos.push(P[i].x+nx*(side+w),P[i].y+.1*K,P[i].z+nz*(side+w));
     if(i<N-1)idx.push(b,b+1,b+2,b+1,b+3,b+2)}
    const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));rg.setIndex(idx);rg.computeVertexNormals();
    if(typeof rg.computeBoundingSphere==='function')rg.computeBoundingSphere();
    const rails=new THREE.Mesh(rg,new THREE.MeshLambertMaterial({color:0x7c9eb0,emissive:0x102a36,side:THREE.DoubleSide}));
    rails.frustumCulled=!!rg.boundingSphere;G.add(rails);
    tb.stage=2;return false;
   }
   if(tb.stage===2){
    const sl=new THREE.InstancedMesh(new THREE.BoxGeometry(2.7*K,.1*K,.4*K),new THREE.MeshLambertMaterial({color:0x22262e,emissive:0x060b10}),N),d=new THREE.Object3D();
    for(let i=0;i<N;i++){const[dx,dz]=dirAtPt(P,N,i);d.position.set(P[i].x,P[i].y,P[i].z);d.rotation.set(0,-(Math.atan2(dz,dx)+Math.PI/2),0);d.updateMatrix();sl.setMatrixAt(i,d.matrix)}
    sl.instanceMatrix.needsUpdate=true;
    if(window.__boisComputeInstBounds)window.__boisComputeInstBounds(sl);else sl.frustumCulled=false;
    G.add(sl);tb.stage=3;return false;
   }
   const d=new THREE.Object3D();
   const NL=Math.floor(N/15),posts=new THREE.InstancedMesh(new THREE.BoxGeometry(.12*K,2.4*K,.12*K),new THREE.MeshLambertMaterial({color:0x1b2028,emissive:0x05090e}),NL),
    heads=new THREE.InstancedMesh(new THREE.SphereGeometry(.24*K,8,6),new THREE.MeshBasicMaterial({color:0x8beeff}),NL);
   for(let k=0;k<NL;k++){const i=k*15+7,[dx,dz]=dirAtPt(P,N,i),x=P[i].x-dz*2.6*K,z=P[i].z+dx*2.6*K,y=hAt(x,z);
    d.rotation.set(0,0,0);d.position.set(x,y+1.2*K,z);d.updateMatrix();posts.setMatrixAt(k,d.matrix);
    d.position.set(x,y+2.55*K,z);d.updateMatrix();heads.setMatrixAt(k,d.matrix)}
   posts.instanceMatrix.needsUpdate=true;heads.instanceMatrix.needsUpdate=true;
   if(window.__boisComputeInstBounds){window.__boisComputeInstBounds(posts);window.__boisComputeInstBounds(heads)}else posts.frustumCulled=heads.frustumCulled=false;
   G.add(posts,heads);G.updateMatrix();G.matrixAutoUpdate=false;scene.add(G);trackBuild=null;
   return true;
  }
  function buildTrack(pts){startTrackBuild(pts);while(!stepTrackBuild()){}}

  // ---------- el tren fantasma (geometrías, shaders Fresnel espectrales, esqueleto y ruedas móviles) ----------
  const BRASS=0x7aa49e,IRON=0x141b22,GREEN=0x0d2630,WINE=0x162133,ECTO=0x88f4ff,SOUL=0xc8ffff,TAIL=0x7a9cff;
  const geoCache={},matCache={};
  const GHOST_U={t:{value:0},pulse:{value:1}};
  const getGeo=(k,fn)=>{let g=geoCache[k];if(!g){g=geoCache[k]=fn();if(g){g.userData=g.userData||{};g.userData.shared=true}}return g};
  const boxGeo=(w,h,d)=>getGeo('b:'+w+':'+h+':'+d,()=>new THREE.BoxGeometry(w,h,d));
  const cylGeo=(r1,r2,h,s)=>getGeo('c:'+r1+':'+r2+':'+h+':'+(s||14),()=>new THREE.CylinderGeometry(r1,r2,h,s||14));
  const torGeo=(r,t,rs,ts)=>getGeo('t:'+r+':'+t+':'+(rs||8)+':'+(ts||18),()=>typeof THREE.TorusGeometry==='function'?new THREE.TorusGeometry(r,t,rs||8,ts||18):new THREE.CylinderGeometry(r,r,t*2,ts||16));
  const mergeGeos=list=>{
   if(!list.length)return new THREE.BoxGeometry(.1,.1,.1);
   if(list.length===1)return list[0];
   if(!list[0].attributes||!list[0].attributes.position||!THREE.BufferGeometry||!THREE.Float32BufferAttribute)return list[0];
   let vTot=0,iTot=0,allIdx=true;
   for(const g of list){const a=g.attributes;if(!a||!a.position){allIdx=false;continue}vTot+=a.position.count;if(g.index)iTot+=g.index.count;else allIdx=false}
   if(!vTot)return list[0];
   const P=new Float32Array(vTot*3),N=new Float32Array(vTot*3),U=new Float32Array(vTot*2);
   const I=allIdx?(vTot>65535?new Uint32Array(iTot):new Uint16Array(iTot)):null;
   let vo=0,io=0;
   for(const g of list){
    const a=g.attributes,vc=a.position.count,pa=a.position.array,na=a.normal&&a.normal.array,ua=a.uv&&a.uv.array;
    for(let i=0;i<vc;i++){
     const o3=(vo+i)*3,o2=(vo+i)*2;
     P[o3]=pa[i*3];P[o3+1]=pa[i*3+1];P[o3+2]=pa[i*3+2];
     if(na){N[o3]=na[i*3];N[o3+1]=na[i*3+1];N[o3+2]=na[i*3+2]}else{N[o3+1]=1}
     if(ua){U[o2]=ua[i*2];U[o2+1]=ua[i*2+1]}
    }
    if(I&&g.index){const gi=g.index.array;for(let k=0;k<gi.length;k++)I[io+k]=gi[k]+vo;io+=gi.length}
    vo+=vc;
    if(g.dispose&&!(g.userData&&g.userData.shared))g.dispose();
   }
   const out=new THREE.BufferGeometry();
   out.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
   out.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
   out.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
   if(I)out.setIndex(new THREE.BufferAttribute(I,1));
   if(typeof out.computeBoundingSphere==='function')out.computeBoundingSphere();
   return out;
  };
  const mkColor=c=>typeof THREE.Color==='function'?new THREE.Color(c):{r:0.4,g:0.9,b:1.0};
  const ghostMat=(c,rim,op,wave,add)=>{
   const key='gm:'+c+':'+rim+':'+op+':'+(wave||0)+':'+(add?1:0);
   if(matCache[key])return matCache[key];
   if(typeof THREE.ShaderMaterial!=='function'){
    return matCache[key]=new THREE.MeshBasicMaterial({color:rim,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
   }
   return matCache[key]=new THREE.ShaderMaterial({
    uniforms:{uTime:GHOST_U.t,uPulse:GHOST_U.pulse,uBase: {value:mkColor(c)},uRim:{value:mkColor(rim)},uOp:{value:op},uWave:{value:wave||0}},
    vertexShader:`
     uniform float uTime;
     uniform float uWave;
     varying vec3 vNormal;
     varying vec3 vViewPos;
     varying vec3 vLocal;
     varying vec2 vUv;
     void main(){
      vUv = uv;
      vec3 p = position;
      if(uWave > 0.0){
       float tFactor = clamp(1.0 - uv.y, 0.0, 1.0);
       p.z += sin(p.x * 2.2 - uTime * 5.2 + p.y * 1.8) * uWave * tFactor;
       p.y += cos(p.x * 1.7 - uTime * 4.1) * (uWave * 0.45) * tFactor;
      }
      vLocal = p;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vViewPos = -mv.xyz;
      vNormal = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * mv;
     }`,
    fragmentShader:`
     uniform float uTime;
     uniform float uPulse;
     uniform vec3 uBase;
     uniform vec3 uRim;
     uniform float uOp;
     uniform float uWave;
     varying vec3 vNormal;
     varying vec3 vViewPos;
     varying vec3 vLocal;
     varying vec2 vUv;
     void main(){
      vec3 n = normalize(vNormal);
      vec3 v = normalize(vViewPos);
      float ndv = abs(dot(n, v));
      float fresnel = pow(clamp(1.0 - ndv, 0.0, 1.0), 1.85);
      float streak = 0.55 + 0.45 * sin(vLocal.x * 1.45 - uTime * 3.1 + sin(vLocal.y * 2.3 + uTime * 1.8));
      float wisp = 0.65 + 0.35 * cos(vLocal.z * 2.1 + vLocal.y * 3.0 - uTime * 2.4);
      float dist = length(vViewPos);
      float mist = smoothstep(285.0, 48.0, dist);
      float alpha = clamp((uOp * 0.48 + fresnel * (uOp * 0.92 + 0.24)) * mix(0.75, 1.15, streak * wisp), 0.04, 0.95) * mist;
      if(uWave > 0.0){
       float edge = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
       float rag = 0.55 + 0.45 * sin(vUv.x * 22.0 + uTime * 4.8);
       alpha *= smoothstep(0.0, 0.42, vUv.y) * (0.42 + 0.58 * rag) * edge;
      }
      vec3 col = mix(uBase, uRim, clamp(fresnel * 0.88 + streak * 0.26, 0.0, 1.0)) * (0.86 + 0.28 * uPulse);
      gl_FragColor = vec4(col, alpha);
     }`,
    transparent:true,
    depthWrite:false,
    side:THREE.DoubleSide,
    blending:add?THREE.AdditiveBlending:THREE.NormalBlending
   });
  };
  const lam=(c,e,r,m,op)=>{
   const em=e||(c===BRASS?0x0e2a2e:(c===IRON?0x07131a:0x081a24)),isStd=typeof THREE.MeshStandardMaterial==='function';
   const alpha=typeof op==='number'?op:(c===IRON?.86:(c===BRASS?.88:.76));
   if(isStd){
    const isBrass=c===BRASS,isIron=c===IRON||c===0x9aa0a6||c===0x23272d||c===0x30353b||c===0x15181c;
    const rough=typeof r==='number'?r:(isBrass?.30:(isIron?.48:.65));
    const metal=typeof m==='number'?m:(isBrass?.80:(isIron?.66:.28));
    const k='s:'+c+':'+em+':'+rough+':'+metal+':'+alpha;
    return matCache[k]||(matCache[k]=new THREE.MeshStandardMaterial({color:c,emissive:em,roughness:rough,metalness:metal,transparent:alpha<1,opacity:alpha}));
   }
   const k='l:'+c+':'+em+':'+alpha;
   return matCache[k]||(matCache[k]=new THREE.MeshLambertMaterial({color:c,emissive:em,transparent:alpha<1,opacity:alpha}));
  };
  const bas=(c,op)=>{
   const alpha=typeof op==='number'?op:.88,k='bas:'+c+':'+alpha;
   return matCache[k]||(matCache[k]=new THREE.MeshBasicMaterial({color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha>=.95}));
  };
  const soulMat=(c,op)=>ghostMat(c,0xffffff,op||.72,0,true);
  const box=(w,h,d,c,x,y,z,glow,op)=>{
   const mat=glow===true?soulMat(c,op||.8):lam(c,0,undefined,undefined,op);
   const m=new THREE.Mesh(boxGeo(w,h,d),mat);
   if(glow===true)m.renderOrder=2;
   m.position.set(x,y,z);return m;
  };
  const shellBox=(w,h,d,c,rim,op,x,y,z,wave)=>{
   const m=new THREE.Mesh(boxGeo(w,h,d),ghostMat(c,rim,op,wave||0,false));
   m.renderOrder=1;m.position.set(x,y,z);return m;
  };
  const cyl=(r1,r2,h,c,x,y,z,ax,op)=>{
   const m=new THREE.Mesh(cylGeo(r1,r2,h),lam(c,0,undefined,undefined,op));
   m.position.set(x,y,z);if(ax==='x')m.rotation.z=Math.PI/2;if(ax==='z')m.rotation.x=Math.PI/2;return m;
  };
  const shellCyl=(r1,r2,h,c,rim,op,x,y,z,ax)=>{
   const m=new THREE.Mesh(cylGeo(r1,r2,h,16),ghostMat(c,rim,op,0,false));
   m.renderOrder=1;m.position.set(x,y,z);if(ax==='x')m.rotation.z=Math.PI/2;if(ax==='z')m.rotation.x=Math.PI/2;return m;
  };
  const wheelIronGeo=(r,spokes,fSide)=>getGeo('wI:'+r+':'+spokes+':'+fSide,()=>{
   const parts=[];
   const rim=typeof THREE.TorusGeometry==='function'?new THREE.TorusGeometry(r*.91,r*.11,8,20):new THREE.CylinderGeometry(r,r,.18,16);
   if(!rim.isTorusGeometry&&typeof rim.rotateX==='function')rim.rotateX(Math.PI/2);
   parts.push(rim);
   const flange=typeof THREE.TorusGeometry==='function'?new THREE.TorusGeometry(r*1.01,r*.045,6,20):new THREE.CylinderGeometry(r*1.04,r*1.04,.06,16);
   if(!flange.isTorusGeometry&&typeof flange.rotateX==='function')flange.rotateX(Math.PI/2);
   flange.translate(0,0,fSide*.07);
   parts.push(flange);
   const hub=new THREE.CylinderGeometry(r*.24,r*.24,.24,10);hub.rotateX(Math.PI/2);parts.push(hub);
   for(let i=0;i<spokes;i++){
    const sp=new THREE.BoxGeometry(r*1.65,r*.085,.075);
    sp.rotateZ((i*Math.PI)/spokes);
    parts.push(sp);
   }
   return mergeGeos(parts);
  });
  const wheelGlowGeo=r=>getGeo('wG:'+r,()=>{
   const ring=typeof THREE.TorusGeometry==='function'?new THREE.TorusGeometry(r*.77,r*.04,6,18):new THREE.CylinderGeometry(r*.75,r*.75,.08,14);
   if(!ring.isTorusGeometry&&typeof ring.rotateX==='function')ring.rotateX(Math.PI/2);
   const cap=new THREE.CylinderGeometry(r*.13,r*.13,.27,8);cap.rotateX(Math.PI/2);
   return mergeGeos([ring,cap]);
  });
  const addWheel=(g,wheelsArr,x,z,r,spokes)=>{
   const wg=new THREE.Group();wg.position.set(x,r,z);wg.userData.noMerge=true;wg.userData.dyn=true;wg.userData.wheelR=r;
   const mI=new THREE.Mesh(wheelIronGeo(r,spokes||5,z<0?1:-1),lam(IRON,0x081922,.42,.74,.88));
   const mG=new THREE.Mesh(wheelGlowGeo(r),soulMat(ECTO,.65));mG.renderOrder=2;
   wg.add(mI,mG);
   g.add(wg);if(wheelsArr)wheelsArr.push(wg);return wg;
  };
  let glowTex=null;try{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),gr=q.createRadialGradient(32,32,2,32,32,32);
   gr.addColorStop(0,'rgba(145,246,255,.95)');gr.addColorStop(.45,'rgba(85,205,245,.42)');gr.addColorStop(1,'rgba(60,170,220,0)');q.fillStyle=gr;q.fillRect(0,0,64,64);glowTex=new THREE.CanvasTexture(c)}catch(e){}
  const pool=(w,d)=>{
   const pm=matCache['pool']||(matCache['pool']=new THREE.MeshBasicMaterial({map:glowTex,color:glowTex?0xffffff:0x78e8ff,transparent:true,opacity:glowTex?.55:.14,depthWrite:false,blending:THREE.AdditiveBlending}));
   const m=new THREE.Mesh(getGeo('plane1',()=>new THREE.PlaneGeometry(1,1)),pm);
   m.renderOrder=2;m.scale.set(w,d,1);m.rotation.x=-Math.PI/2;m.position.y=.08;return m};
  const addShroud=(g,w,h,x,y,z,rotY,wave)=>{
   const pg=getGeo('shroud:'+w+':'+h,()=>new THREE.PlaneGeometry(w,h,8,2));
   const p=new THREE.Mesh(pg,ghostMat(0x164a5e,ECTO,.52,wave||.18,true));
   p.renderOrder=2;p.position.set(x,y,z);if(rotY)p.rotation.y=rotY;g.add(p);return p;
  };
  function mkCar(len,wheelsArr){const g=new THREE.Group();
   // Bastidor esquelético inferior y vigas de refuerzo
   g.add(box(len,.28,2.25,IRON,0,.78,0),box(len-.6,.08,.12,IRON,0,.55,.8),box(len-.6,.08,.12,IRON,0,.55,-.8));
   // Casco espectral translúcido (permite ver el interior fantasmal)
   g.add(shellBox(len,1.88,2.66,WINE,ECTO,.32,0,1.94,0,0));
   // Costillas estructurales externas y molduras de latón pálido
   for(const rx of[-len*.48,-len*.24,0,len*.24,len*.48])g.add(box(.12,1.92,2.7,IRON,rx,1.94,0));
   g.add(box(len+.06,.12,2.72,BRASS,0,1.02,0),box(len+.06,.12,2.72,BRASS,0,2.94,0));
   // Techo Pullman escalonado (doble nivel) + cintas espectrales ondeando
   const roof=shellCyl(1.42,1.42,len+.32,0x10202e,ECTO,.46,0,3.04,0,'x');roof.scale.set(.26,1,1);g.add(roof);
   g.add(shellBox(len-.4,.34,1.25,0x0c1b29,SOUL,.5,0,3.44,0,0),box(len-.36,.06,1.3,IRON,0,3.62,0));
   for(const z of[-.63,.63])g.add(box(len-.7,.1,.04,SOUL,0,3.44,z,true,.7));
   addShroud(g,len*.86,.68,-0.4,2.62,1.39,0,.18);addShroud(g,len*.86,.68,-0.4,2.62,-1.39,0,.18);
   // Ventanales góticos espectrales + interior iluminado (bancos, arañas colgantes y siluetas de pasajeros)
   const n=5,sp=(len-1.8)/(n-1);
   for(const z of[-1,1])for(let i=0;i<n;i++){const x=-len/2+.9+i*sp;
    g.add(box(1.06,1.04,.05,IRON,x,2.16,z*1.35),box(.84,.82,.04,SOUL,x,2.16,z*1.36,true,.28));
   }
   for(let i=0;i<4;i++){
    const bx=-len*.32+i*(len*.21);
    for(const sz of[-.76,.76])g.add(box(.45,.52,.78,IRON,bx,1.35,sz,false,.72));
    if(i<3){
     const orb=new THREE.Mesh(getGeo('chOrb',()=>new THREE.SphereGeometry(.17,8,6)),soulMat(SOUL,.92));
     orb.renderOrder=2;orb.position.set(bx+.4,2.76,0);g.add(orb);
    }
    if(i%2===0){
     const gz=i===0?.74:-.74;
     g.add(shellCyl(.16,.24,.72,0x337788,SOUL,.62,bx,1.88,gz));
     const gh=new THREE.Mesh(getGeo('gHead',()=>new THREE.SphereGeometry(.15,8,6)),ghostMat(0x2a6678,SOUL,.7,0,false));
     gh.position.set(bx,2.35,gz);gh.renderOrder=1;g.add(gh);
    }
   }
   // Plataformas abiertas en extremos, barandillas y fuelles de acoplamiento
   for(const e of[-1,1]){
    g.add(box(.1,1.98,1.15,IRON,e*len/2,1.95,0),box(.06,.85,2.2,IRON,e*(len/2+.36),1.36,0),
     cyl(.15,.15,.48,IRON,e*(len/2+.2),.96,.7,'x'),cyl(.15,.15,.48,IRON,e*(len/2+.2),0.96,-.7,'x'),
     box(1.25,.1,.14,IRON,e*(len/2+.62),.86,0));
   }
   // Bogies y ruedas con radios giratorias
   for(const bx of[-len*.3,len*.3]){
    for(const z of[-1.12,1.12])g.add(box(1.9,.18,.12,IRON,bx,.48,z));
    for(const dx of[-.72,.72])for(const z of[-1.06,1.06])addWheel(g,wheelsArr,bx+dx,z,.42,5);
   }
   g.add(pool(len+3.5,5.6));g.rotation.order='YZX';return g}
  function mkTender(wheelsArr){const g=new THREE.Group(),LT=4.4;
   g.add(box(LT,.3,2.25,IRON,0,.78,0),shellBox(LT,1.48,2.56,0x0c1924,ECTO,.46,0,1.72,0,0));
   for(const rx of[-LT*.46,0,LT*.46])g.add(box(.12,1.52,2.6,IRON,rx,1.72,0));
   g.add(box(LT+.06,.12,2.62,BRASS,0,2.48,0));
   // Carbón espectral con brasas azules vivas en su interior
   const coal=new THREE.Mesh(getGeo('coal',()=>new THREE.SphereGeometry(1.18,10,8)),lam(0x091118,0x092c38,.9,.1,.92));
   coal.scale.set(1.52,.52,1);coal.position.set(0,2.48,0);g.add(coal);
   for(const ex of[-.85,-.2,.55]){
    const emb=new THREE.Mesh(getGeo('emb',()=>new THREE.SphereGeometry(.26,7,6)),soulMat(ECTO,.88));
    emb.renderOrder=2;emb.position.set(ex,2.62,ex*.3);g.add(emb);
   }
   addShroud(g,LT*.9,.6,-0.2,2.15,1.32,0,.2);addShroud(g,LT*.9,.6,-0.2,2.15,-1.32,0,.2);
   for(const dx of[-1.2,1.2])for(const z of[-1.06,1.06])addWheel(g,wheelsArr,dx,z,.42,5);
   g.add(box(1.3,.1,.14,IRON,LT/2+.65,.86,0),pool(LT+2.4,4.5));g.rotation.order='YZX';return g}
  function mkLoco(wheelsArr,rodsArr){const g=new THREE.Group();
   // Bastidor principal, pasarelas laterales y tope delantero
   g.add(box(7.5,.34,2.46,IRON,.35,.82,0),box(.22,.46,2.68,IRON,4.08,.9,0));
   for(const z of[-1.28,1.28])g.add(box(4.8,.08,.36,IRON,1.4,1.32,z),box(4.6,.04,.04,BRASS,1.4,2.2,z));
   // Limpiavías (quitapiedras) de costillas abiertas con marco en V y aura interior
   for(let i=-3;i<=3;i++){
    const bar=box(1.5,.09,.09,IRON,4.65,.62-Math.abs(i)*.02,i*.18);
    bar.rotation.z=-.38;bar.rotation.y=i*-.09;g.add(bar);
   }
   for(const z of[-1,1]){
    const vbar=box(1.45,.1,.12,IRON,4.68,.38,z*.56);
    vbar.rotation.y=z*.62;g.add(vbar);
   }
   const prowGlow=new THREE.Mesh(getGeo('prowG',()=>new THREE.SphereGeometry(.38,8,6)),soulMat(ECTO,.58));
   prowGlow.renderOrder=2;prowGlow.position.set(4.3,.78,0);g.add(prowGlow);
   // Caldera translúcida con nervaduras internas y núcleo de alma incandescente
   g.add(shellCyl(1.12,1.12,4.65,GREEN,ECTO,.42,1.3,2.1,0,'x'));
   const auraShell=new THREE.Mesh(cylGeo(1.24,1.24,4.72,16),ghostMat(0x0b3a4a,SOUL,.22,0,true));
   auraShell.renderOrder=2;auraShell.rotation.z=Math.PI/2;auraShell.position.set(1.3,2.1,0);g.add(auraShell);
   for(const x of[-.3,.5,1.3,2.1,2.9])g.add(cyl(1.15,1.15,.1,BRASS,x,2.1,0,'x'));
   const coreOrb=new THREE.Mesh(getGeo('soulCore',()=>new THREE.SphereGeometry(.68,12,10)),soulMat(SOUL,.92));
   coreOrb.renderOrder=2;coreOrb.scale.set(2.2,.85,.85);coreOrb.position.set(1.2,2.08,0);g.add(coreOrb);
   // Caja de humos frontal biselada y compuerta con emblema
   g.add(shellCyl(1.15,1.15,.76,0x101c24,ECTO,.64,3.55,2.1,0,'x'),cyl(.92,.82,.14,IRON,3.96,2.1,0,'x'));
   // Chimenea acampanada histórica (LatheGeometry si existe, con respaldo seguro) + garganta brillante
   const stackGeo=getGeo('ghostStack',()=>{
    if(typeof THREE.LatheGeometry==='function'&&typeof THREE.Vector2==='function'){
     const pts=[new THREE.Vector2(.46,0),new THREE.Vector2(.32,.4),new THREE.Vector2(.30,.95),new THREE.Vector2(.56,1.32),new THREE.Vector2(.64,1.44),new THREE.Vector2(.46,1.46),new THREE.Vector2(.36,1.28)];
     return new THREE.LatheGeometry(pts,14);
    }
    return new THREE.CylinderGeometry(.56,.34,1.45,14);
   });
   const stackMesh=new THREE.Mesh(stackGeo,lam(IRON,0x0a1c26,.42,.72,.88));stackMesh.position.set(3.0,3.05,0);g.add(stackMesh);
   const stackGlow=new THREE.Mesh(getGeo('stGlow',()=>new THREE.CylinderGeometry(.42,.22,.16,12)),soulMat(ECTO,.9));
   stackGlow.renderOrder=2;stackGlow.position.set(3.0,4.45,0);g.add(stackGlow);
   // Domo de vapor, arenero y campana fantasmal
   g.add(shellCyl(.44,.48,.66,BRASS,SOUL,.62,1.25,3.34,0),cyl(.28,.32,.52,BRASS,.15,3.28,0));
   const bell=new THREE.Mesh(getGeo('bell',()=>new THREE.ConeGeometry(.22,.32,10)),lam(BRASS,0x18484f,.25,.85,.9));
   bell.position.set(2.15,3.38,0);g.add(bell);
   // Cabina del maquinista translúcida con techo arqueado, ventanas luminosas y figura espectral dentro
   g.add(shellBox(2.55,2.95,2.78,GREEN,ECTO,.38,-2.3,2.38,0,0));
   for(const cx of[-3.52,-1.08])for(const cz of[-1.36,1.36])g.add(box(.12,2.98,.12,IRON,cx,2.38,cz));
   const cabRoof=shellCyl(1.5,1.5,3.16,0x101c26,ECTO,.52,-2.3,3.92,0,'x');cabRoof.scale.set(.26,1,1);g.add(cabRoof);
   g.add(box(2.6,.12,2.84,BRASS,-2.3,1.06,0));
   // Silueta espectral del maquinista y hogar brillante en cabina
   g.add(shellCyl(.2,.28,.85,0x2a6678,SOUL,.62,-2.15,1.95,.38),box(.55,.6,.5,SOUL,-1.25,1.55,0,true,.92));
   const engHead=new THREE.Mesh(getGeo('gHead',()=>new THREE.SphereGeometry(.15,8,6)),ghostMat(0x2a6678,SOUL,.7,0,false));
   engHead.renderOrder=1;engHead.position.set(-2.15,2.52,.38);g.add(engHead);
   addShroud(g,2.9,.72,-2.95,3.5,1.42,0,.22);addShroud(g,2.9,.72,-2.95,3.5,-1.42,0,.22);
   for(const z of[-1,1]){
    g.add(box(1.24,1.04,.05,IRON,-2.3,2.74,z*1.41),box(.98,.8,.05,SOUL,-2.3,2.74,z*1.42,true,.52));
    // Cilindro de vapor delantero
    g.add(cyl(.36,.36,1.1,IRON,2.95,.88,z*1.18,'x'));
    // Biela motriz animada
    const rod=box(3.45,.11,.08,BRASS,.2,.8,z*1.26,false,.9);
    rod.userData.noMerge=true;rod.userData.dyn=true;rod.userData.side=z;
    g.add(rod);if(rodsArr)rodsArr.push(rod);
   }
   // Ruedas motrices con radios y piloto delantero
   for(const x of[-1.4,.2,1.8])for(const z of[-1.06,1.06])addWheel(g,wheelsArr,x,z,.8,7);
   for(const z of[-1.1,1.1])addWheel(g,wheelsArr,3.15,z,.45,5);
   // Foco ciclópeo frontal + halo espectral + faroles laterales + doble cono volumétrico
   g.add(cyl(.34,.38,.45,IRON,3.96,2.18,0,'x'));
   const lamp=new THREE.Mesh(getGeo('lamp',()=>new THREE.SphereGeometry(.29,10,8)),soulMat(SOUL,.98));
   lamp.renderOrder=2;lamp.position.set(4.14,2.18,0);g.add(lamp);
   const lampHalo=new THREE.Mesh(getGeo('lampH',()=>new THREE.SphereGeometry(.62,10,8)),soulMat(ECTO,.32));
   lampHalo.renderOrder=2;lampHalo.position.set(4.2,2.18,0);g.add(lampHalo);
   for(const z of[-1.02,1.02]){
    const ml=new THREE.Mesh(getGeo('mlamp',()=>new THREE.SphereGeometry(.14,8,6)),soulMat(ECTO,.9));
    ml.renderOrder=2;ml.position.set(4.15,1.15,z);g.add(ml);
   }
   const beamMat=matCache['beam']||(matCache['beam']=new THREE.MeshBasicMaterial({color:0x88f4ff,transparent:true,opacity:.14,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
   const beam=new THREE.Mesh(getGeo('beam',()=>new THREE.ConeGeometry(3.4,26,16,1,true)),beamMat);
   beam.renderOrder=2;beam.rotation.z=Math.PI/2;beam.position.set(17.1,2.08,0);g.add(beam);
   const beamInMat=matCache['beamIn']||(matCache['beamIn']=new THREE.MeshBasicMaterial({color:0xd4ffff,transparent:true,opacity:.11,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
   const beamIn=new THREE.Mesh(getGeo('beamIn',()=>new THREE.ConeGeometry(1.5,16,12,1,true)),beamInMat);
   beamIn.renderOrder=2;beamIn.rotation.z=Math.PI/2;beamIn.position.set(12.1,2.12,0);g.add(beamIn);
   g.add(pool(10.5,5.8));g.rotation.order='YZX';return g}
  function stepTrainBuild(){
   if(train)return true;
   if(!trainBuild){
    const T=new THREE.Group();T.name='nightTrain';T.visible=false;scene.add(T);
    trainBuild={T,loco:null,cars:[],offs:[],wheels:[],rods:[],step:0,mergeTarget:null};
   }
   const b=trainBuild;
   if(b.mergeTarget){
    window.__boisMergeStaticGroup?.(b.mergeTarget);
    b.mergeTarget=null;
    return false;
   }
   if(b.step===0){
    b.loco=mkLoco(b.wheels,b.rods);b.T.add(b.loco);b.loco.scale.setScalar(K);
    b.mergeTarget=b.loco;b.step=1;return false;
   }
   if(b.step===1){
    const tender=mkTender(b.wheels);tender.scale.setScalar(K);
    b.cars.push(tender);b.offs.push(6.9*K);b.T.add(tender);
    b.mergeTarget=tender;b.step=2;return false;
   }
   if(b.step<2+TRN.cars){
    const i=b.step-2,c=mkCar(8.2,b.wheels);c.scale.setScalar(K);
    b.cars.push(c);b.offs.push((14.2+i*9.3)*K);b.T.add(c);
    if(i===TRN.cars-1){
     const tail=box(.34,.34,.34,TAIL,0,0,0,true,.92);tail.position.set(-4.5,2.2,0);c.add(tail);
     const tailHalo=new THREE.Mesh(getGeo('tailH',()=>new THREE.SphereGeometry(.55,10,8)),soulMat(TAIL,.45));
     tailHalo.renderOrder=2;tailHalo.position.set(-4.55,2.2,0);c.add(tailHalo);
    }
    b.mergeTarget=c;b.step++;return false;
   }
   const SM_N=16,sm=[],sPos=new Float32Array(SM_N*3),sSz=new Float32Array(SM_N),sAl=new Float32Array(SM_N);
   for(let i=0;i<SM_N;i++)sm.push({visible:false,t:0,x:0,y:0,z:0,vx:0,vy:0,vz:0});
   const sGeo=new THREE.BufferGeometry();
   sGeo.setAttribute('position',new THREE.Float32BufferAttribute(sPos,3));
   sGeo.setAttribute('aSize',new THREE.Float32BufferAttribute(sSz,1));
   sGeo.setAttribute('aAlpha',new THREE.Float32BufferAttribute(sAl,1));
   const sMat=typeof THREE.ShaderMaterial==='function'?new THREE.ShaderMaterial({
    uniforms:{uCol:{value:mkColor(0x9eeeff)},uMap:{value:glowTex||null},uHasMap:{value:glowTex?1:0}},
    vertexShader:'attribute float aSize,aAlpha;varying float vA;void main(){vA=aAlpha;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSize*(360.0/max(-mv.z,1.0)),2.0,160.0);}',
    fragmentShader:'uniform vec3 uCol;uniform sampler2D uMap;uniform float uHasMap;varying float vA;void main(){if(vA<=0.004)discard;vec2 uv=gl_PointCoord;float r=length(uv-0.5)*2.0;if(r>1.0)discard;float m=uHasMap>0.5?texture2D(uMap,uv).a:exp(-r*r*3.6);gl_FragColor=vec4(uCol,m*vA);}',
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false
   }):new THREE.PointsMaterial({size:1.2,color:0x9eeeff,map:glowTex||null,transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending});
   const sPts=new THREE.Points(sGeo,sMat);
   sPts.renderOrder=2;sPts.frustumCulled=false;sPts.visible=false;scene.add(sPts);
   smokePts=sPts;smokePos=sPos;smokeSize=sSz;smokeAlpha=sAl;

   const WP_N=14,wp=[],wg=getGeo('wisp',()=>new THREE.SphereGeometry(.18,6,5));
   const wMat=matCache['wisp']||(matCache['wisp']=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending}));
   const wMesh=new THREE.InstancedMesh(wg,wMat,WP_N);
   wMesh.renderOrder=2;wMesh.frustumCulled=false;wMesh.visible=false;
   const cTmp=mkColor(0x9ffcff);
   for(let i=0;i<WP_N;i++){
    wp.push({ph:i*1.17,spd:1.4+(i%5)*.35,off:i/WP_N,visible:false});
    if(typeof wMesh.setMatrixAt==='function')wMesh.setMatrixAt(i,_wZero);
    if(typeof wMesh.setColorAt==='function'){if(cTmp.setHex)cTmp.setHex(i%2?0x9ffcff:0x78c8ff);wMesh.setColorAt(i,cTmp)}
   }
   if(wMesh.instanceMatrix)wMesh.instanceMatrix.needsUpdate=true;
   if(wMesh.instanceColor)wMesh.instanceColor.needsUpdate=true;
   scene.add(wMesh);
   train={T:b.T,loco:b.loco,cars:b.cars,offs:b.offs,wheels:b.wheels,rods:b.rods,wisps:wp,wispMesh:wMesh,len:b.offs[b.offs.length-1]+(4.1+4.8)*K};smoke=sm;trainBuild=null;
   return true;
  }
  function buildTrain(){
   if(train)return;
   while(!stepTrainBuild()){}
  }
  const _trnV=new THREE.Vector3();

  function at(t){t=clamp(t,0,L);const f=t/STEP,i=Math.min(N-2,Math.floor(f)),u=f-i,a=P[i],b=P[i+1];
   return{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u,dx:b.x-a.x,dy:b.y-a.y,dz:b.z-a.z}}
  function place(obj,u){ // u = distancia recorrida por este elemento desde el inicio de su sentido
   const t=ST.dir>0?u:L-u;if(u<0||u>L){obj.visible=false;return null}
   obj.visible=true;const p=at(t),s=ST.dir>0?1:-1,dx=p.dx*s,dy=p.dy*s,dz=p.dz*s;
   obj.position.set(p.x,p.y,p.z);obj.rotation.y=-Math.atan2(dz,dx);obj.rotation.z=Math.atan2(dy,Math.hypot(dx,dz));return p}

  // ---------- sonido ----------
  const whistleTimers=new Set();
  function whistle(vol){try{const C=AU.ctx;if(!C||!AU.on||vol<.02)return;const t0=C.currentTime,g=C.createGain(),lp=C.createBiquadFilter();
   lp.type='lowpass';lp.frequency.value=1350;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.048*vol,t0+.16);g.gain.setValueAtTime(.046*vol,t0+.85);g.gain.exponentialRampToValueAtTime(.0001,t0+1.9);
   g.connect(lp);lp.connect(C.destination);
   for(const f of[311.13,392,466.16]){const o=C.createOscillator();o.type='triangle';o.frequency.setValueAtTime(f,t0);o.frequency.linearRampToValueAtTime(f*.955,t0+1.8);o.connect(g);o.onended=()=>{try{o.disconnect()}catch(e){}};o.start(t0);o.stop(t0+2.0)}
   const wt=setTimeout(()=>{whistleTimers.delete(wt);try{g.disconnect();lp.disconnect()}catch(e){}},2400);
   whistleTimers.add(wt)}catch(e){typeof __bw==='function'&&__bw('36h-night-train#w',e)}}

  // ---------- control ----------
  function stop(){ST.mode='wait';ST.wait=rnd(TRN.minWait,TRN.maxWait);if(train){train.T.visible=false;if(train.wispMesh)train.wispMesh.visible=false;if(train.wisps)for(const m of train.wisps)m.visible=false}if(smokePts)smokePts.visible=false;if(smoke)for(const m of smoke)m.visible=false}
  function ensureRoute(){disposeWarmTmp();if(P&&train){prepPhase=4;return true}if(!P){const r=findRoute();if(!r){console.warn('[BOIS] no hay tierra firme suficiente para la vía');return false}buildTrack(r)}buildTrain();prepPhase=4;return true}
  function disposeWarmTmp(){
   if(warmAll){for(const r of warmAll){r.m.visible=r.mv;r.m.frustumCulled=r.mc}warmAll=null}
   warmQueue=null;warmCooldown=0;if(warmRT&&warmRT.dispose){try{warmRT.dispose()}catch(_){}}warmRT=null;warmCam=null
  }
  function stepWarmup(){
   if(typeof R==='undefined'||!R||typeof R.render!=='function'||typeof R.setRenderTarget!=='function'||typeof THREE.WebGLRenderTarget!=='function'||typeof THREE.PerspectiveCamera!=='function'){disposeWarmTmp();prepPhase=4;return true}
   if(warmCooldown>0){warmCooldown--;return false}
   if(!warmQueue){
    const seen=new Set();warmQueue=[];warmAll=[];
    const collect=root=>{if(!root||typeof root.traverse!=='function')return;root.traverse(o=>{if(!o.isMesh||!o.material)return;const rec={m:o,mv:o.visible,mc:o.frustumCulled,p:root};warmAll.push(rec);o.visible=false;const ms=Array.isArray(o.material)?o.material:[o.material],gid=o.geometry?o.geometry.uuid:'';let add=false;for(const m of ms){if(!m)continue;const k=`${m.uuid}:${o.castShadow?1:0}:${gid}`;if(!seen.has(k)){seen.add(k);add=true}}if(add)warmQueue.push(rec)})};
    collect(G);if(train){collect(train.T);if(train.wispMesh)warmQueue.push({m:train.wispMesh,mv:train.wispMesh.visible,mc:train.wispMesh.frustumCulled,p:null})}if(smokePts)warmQueue.push({m:smokePts,mv:smokePts.visible,mc:smokePts.frustumCulled,p:null});
   }
   if(!warmQueue.length){disposeWarmTmp();prepPhase=4;return true}
   if(!warmRT)warmRT=new THREE.WebGLRenderTarget(8,8,{depthBuffer:true,stencilBuffer:false});
   if(warmRT.texture&&typeof R.outputEncoding!=='undefined')warmRT.texture.encoding=R.outputEncoding;
   if(!warmCam)warmCam=new THREE.PerspectiveCamera(60,1,0.1,40);
   const batch=warmQueue.splice(0,1);
   const prevT=typeof R.getRenderTarget==='function'?R.getRenderTarget():null;
   const prevSh=R.shadowMap?R.shadowMap.needsUpdate:false;
   const pStates=new Map();
   for(const rec of batch){
    if(rec.p&&!pStates.has(rec.p)){pStates.set(rec.p,rec.p.visible);rec.p.visible=true}
    rec.m.visible=true;rec.m.frustumCulled=false;
   }
   const wt0=typeof performance!=='undefined'&&performance.now?performance.now():0;
   try{
    if(R.shadowMap)R.shadowMap.needsUpdate=false;
    R.setRenderTarget(warmRT);R.render(scene,warmCam);
   }catch(_){}finally{
    if(wt0&&performance.now()-wt0>4)warmCooldown=2;
    if(R.shadowMap)R.shadowMap.needsUpdate=prevSh;
    try{R.setRenderTarget(prevT)}catch(_){}
    for(const rec of batch){rec.m.visible=false;rec.m.frustumCulled=rec.mc}
    pStates.forEach((pv,p)=>{p.visible=pv});
   }
   if(!warmQueue.length){disposeWarmTmp();prepPhase=4;return true}
   return false;
  }
  function stepPrep(){
   if(prepPhase===4)return true;
   if(prepPhase===-1){ST.wait=120;prepPhase=0;return false}
   if(prepPhase===0){stepRouteSearch(forced?90:35);return false}
   if(prepPhase===1){if(!trackBuild){if(prepRoute){startTrackBuild(prepRoute);prepRoute=null}else{prepPhase=0;return false}}if(stepTrackBuild())prepPhase=2;return false}
   if(prepPhase===2){if(stepTrainBuild()){disposeWarmTmp();prepPhase=3}return false}
   if(prepPhase===3){return stepWarmup()}
   return false;
  }
  function start(){
   if(!ensureRoute()){ST.wait=120;return}
   disposeWarmTmp();buildTrain();ST.mode='run';ST.dir=Math.random()<.5?1:-1;ST.s=0;ST.told=false;ST.w1=ST.w2=false;ST.chug=0;ST.puff=0;train.T.visible=true}

   function tick(p,tt){
    if(typeof PR!=='undefined'&&PR.on){if(G)G.visible=false;if(smoke)for(const m of smoke)m.visible=false;if(smokePts)smokePts.visible=false;if(train){train.T.visible=false;if(train.wispMesh)train.wispMesh.visible=false;if(train.wisps)for(const m of train.wisps)m.visible=false}return}
    const dt=Math.min(.1,Math.max(0,tt-last));last=tt;if(!dt)return;
    GHOST_U.t.value=tt;GHOST_U.pulse.value=.82+.18*Math.sin(tt*3.4);
    if(!forced&&!isDec()){if(G&&G.visible){G.visible=false;stop()}return}
    const nf=Math.max(p.night||0,(p.dusk||0)*.55),dark=forced||nf>TRN.dark;
    if(G)G.visible=forced||nf>.2;
    if(ST.mode==='wait'){
     if(!S.on||!dark)return;
     ST.wait-=dt;
     if(prepPhase<4&&(ST.wait<=5.5||forced)){
      stepPrep();
      if(G)G.visible=forced||nf>.2;
      if(prepPhase<4)return;
     }
     if(ST.wait<=0&&prepPhase===4)start();
     if(ST.mode==='wait'&&G)G.visible=forced||nf>.2;
     return}
    // --- en marcha ---
    if(!train||!P){stop();return}
    ST.s+=TRN.speed*dt;
    place(train.loco,ST.s);
    for(let i=0;i<train.cars.length;i++)place(train.cars[i],ST.s-train.offs[i]);
    // Rotación de ruedas con radios y vaivén sincronizado de bielas
    if(train.wheels){
     for(let i=0;i<train.wheels.length;i++){const w=train.wheels[i];w.rotation.z=-(ST.s/(w.userData.wheelR*K))}
    }
    const rodAng=-(ST.s/(.8*K));
    if(train.rods){
     const ox=Math.cos(rodAng)*.32,oy=Math.sin(rodAng)*.32;
     for(let i=0;i<train.rods.length;i++){const r=train.rods[i];r.position.set(.2+ox,.8+oy,r.userData.side*1.26)}
    }
    train.loco.updateMatrixWorld();
    const lp=train.loco.position,d=Math.hypot(S.x-lp.x,S.z-lp.z),prox=clamp(1-d/200,0,1);
    if(train.loco.visible){
     if(!ST.w1&&d<320){ST.w1=true;whistle(prox+.25)}
     if(!ST.w2&&d<90){ST.w2=true;whistle(Math.min(1,prox+.3))}
     if(!ST.told&&d<45){ST.told=true;showMsg('Un tren fantasma se desliza entre los árboles. No sale en ningún mapa.')}
     if((ST.chug-=dt)<=0){ST.chug=.3;if(prox>.05)auHit(190+Math.random()*75,.12,.045*prox*prox)}
     if((ST.puff-=dt)<=0){ST.puff=.17;const m=smoke.find(q=>!q.visible);if(m){const w=train.loco.localToWorld(_trnV.set(3.0,4.5,0));m.x=w.x;m.y=w.y;m.z=w.z;m.t=0;m.vx=rnd(-.45,.45);m.vy=rnd(1.5,2.5);m.vz=rnd(-.45,.45);m.visible=true}}
    }
    if(train.wisps&&train.wispMesh){
     let anyWisp=false;
     for(let i=0;i<train.wisps.length;i++){
      const u=train.wisps[i],span=u.off*train.len,tPos=ST.s-span;
      if(tPos<0||tPos>L||d>260){
       if(u.visible){u.visible=false;train.wispMesh.setMatrixAt(i,_wZero)}
       continue;
      }
      const pPos=at(ST.dir>0?tPos:L-tPos);
      _wPos.set(pPos.x+Math.cos(tt*u.spd+u.ph)*2.4*K,pPos.y+(1.4+Math.sin(tt*1.6+u.ph)*1.3)*K,pPos.z+Math.sin(tt*u.spd*1.2+u.ph)*2.4*K);
      _wSc.setScalar((.55+.35*Math.sin(tt*4.2+u.ph))*K);
      _wMat.compose(_wPos,_wQuat,_wSc);
      train.wispMesh.setMatrixAt(i,_wMat);
      u.visible=true;anyWisp=true;
     }
     train.wispMesh.visible=anyWisp;
     if(anyWisp&&train.wispMesh.instanceMatrix)train.wispMesh.instanceMatrix.needsUpdate=true;
    }
    let anySmoke=false;
    for(let i=0;i<smoke.length;i++){
     const m=smoke[i];
     if(!m.visible){smokeAlpha[i]=0;continue}
     m.t+=dt;
     if(m.t>4.2){m.visible=false;smokeAlpha[i]=0;continue}
     m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;
     smokePos[i*3]=m.x;smokePos[i*3+1]=m.y;smokePos[i*3+2]=m.z;
     smokeSize[i]=(.72+m.t*.95)*K*1.15;
     smokeAlpha[i]=.46*(1-m.t/4.2);
     anySmoke=true;
    }
    if(smokePts){
     smokePts.visible=anySmoke;
     if(anySmoke&&smokePts.geometry&&smokePts.geometry.attributes){
      smokePts.geometry.attributes.position.needsUpdate=true;
      smokePts.geometry.attributes.aSize.needsUpdate=true;
      smokePts.geometry.attributes.aAlpha.needsUpdate=true;
     }
    }
    if(ST.s>L+train.len+10)stop()}

  const prev=globalThis.BOIS_LIFE;
  const trnLife=(p,tt)=>{if(prev)prev(p,tt);try{tick(p,tt)}catch(e){if(!warned){warned=true;console.warn('Tren de medianoche:',e);try{stop();if(G)G.visible=false}catch(_){}}}};
  globalThis.BOIS_LIFE=trnLife;

  function disposeObj(root){
   if(!root)return;
   if(typeof scene!=='undefined'&&scene&&scene.remove)scene.remove(root);
   if(typeof root.traverse==='function'){
    root.traverse(o=>{
     if(o.geometry&&o.geometry.dispose)o.geometry.dispose();
     const ms=Array.isArray(o.material)?o.material:[o.material];
     for(const m of ms)if(m&&m.dispose)m.dispose();
    });
   }
  }
  window.__boisNightTrainDispose=function(){
   forced=false;stop();
   if(typeof clearTimeout==='function')for(const id of whistleTimers)clearTimeout(id);
   whistleTimers.clear();
   if(G){disposeObj(G);G=null}
   if(trainBuild){disposeObj(trainBuild.T);trainBuild=null}
   if(train){if(train.wispMesh)disposeObj(train.wispMesh);disposeObj(train.T);train=null}
   if(smokePts){disposeObj(smokePts);smokePts=null}
   smoke=null;smokePos=null;smokeSize=null;smokeAlpha=null;
   for(const k of Object.keys(geoCache)){try{geoCache[k]&&geoCache[k].dispose&&geoCache[k].dispose()}catch(_){}delete geoCache[k]}
   for(const k of Object.keys(matCache)){try{matCache[k]&&matCache[k].dispose&&matCache[k].dispose()}catch(_){}delete matCache[k]}
   if(glowTex&&glowTex.dispose){glowTex.dispose();glowTex=null}
   disposeWarmTmp();
   P=null;L=0;N=0;prepPhase=0;prepTries=0;prepBest=null;prepRoute=null;
   if(globalThis.BOIS_LIFE===trnLife)globalThis.BOIS_LIFE=prev;
  };
  if(typeof window.__boisRegisterDisposable==='function')window.__boisRegisterDisposable(window.__boisNightTrainDispose);

  window.__boisTrenInfo=()=>{
   if(!P)return null;
   const mid=P[Math.floor(N/2)];
   const a=P[Math.max(0,Math.floor(N/2)-1)],b=P[Math.min(N-1,Math.floor(N/2)+1)];
   const dx=b.x-a.x,dz=b.z-a.z,ln=Math.hypot(dx,dz)||1;
   const loc=at(ST.dir>0?ST.s:L-ST.s),sg=ST.dir>0?1:-1;
   const ldx=loc.dx*sg,ldz=loc.dz*sg,lln=Math.hypot(ldx,ldz)||1;
   const lux=ldx/lln,luz=ldz/lln;
   const isActive=ST.mode==='run'&&!!(train&&train.T&&train.T.visible&&train.loco&&train.loco.visible);
   return{active:isActive,len:L,mid,ux:dx/ln,uz:dz/ln,nx:-dz/ln,nz:dx/ln,lux,luz,lnx:-luz,lnz:lux,mode:ST.mode,s:ST.s,dir:ST.dir,loco:train&&train.loco?{x:train.loco.position.x,y:train.loco.position.y,z:train.loco.position.z}:null};
  };
  window.__boisTren=v=>{
   if(v===false){forced=false;stop();if(G)G.visible=false;return}
   if(v==='ruta'||v==='demo'){try{if(G){disposeObj(G);G=null}P=null;prepPhase=0;prepTries=0;prepBest=null;prepRoute=null;ensureRoute()}catch(e){console.warn(e)}if(v==='ruta')return;forced=true;warned=false;start();if(P&&train){ST.dir=1;ST.s=Math.max(12,L*0.42);place(train.loco,ST.s);for(let i=0;i<train.cars.length;i++)place(train.cars[i],ST.s-train.offs[i]);if(G)G.visible=true;train.T.visible=true}return}
   forced=true;warned=false;ST.mode='wait';ST.wait=0;console.log('Tren de medianoche: en camino. Busca la vía (mira la consola) y espera unos segundos.')};
 })()}catch(__trnErr){console.error('Tren de medianoche no pudo inicializarse; se conserva el juego base:',__trnErr)}
