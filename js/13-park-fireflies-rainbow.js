/* BOIS.IO · 13-park-fireflies-rainbow.js — Parque de cisnes, luciérnagas, arcoíris, sonidos de naturaleza
   (líneas 1601–1657 de BOIS_IO_v119_Optimizado.html) */
// ---------- v19: parque de los cisnes, luciérnagas, arcoíris tras la tormenta y música ambiental
const arGlow=canvasTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const arNB=(x,z)=>{const i=Math.floor(x/CS),j=Math.floor(z/CS);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(cells.has((i+a)*4096+j+b))return true;return false};
const arBox=(w,h,d,x,y,z,c)=>({g:new THREE.BoxGeometry(w,h,d).translate(x,y,z),c:lin(...c)});
const arSpots=[],arLamps=[];
for(let k=0;k<3000&&arSpots.length<7;k++){const x=-15+(hash(k,11.3)*2-1)*280,z=-55+(hash(k,23.9)*2-1)*280,h=hAt(x,z);
 if(h<2.7||h>9||arNB(x,z)||Math.hypot(hAt(x+2,z)-hAt(x-2,z),hAt(x,z+2)-hAt(x,z-2))/4>.3)continue;
 let ang=-1;for(let q=0;q<8&&ang<0;q++){const a=q*.7854,px=x+Math.sin(a)*7,pz=z+Math.cos(a)*7;if(hAt(px,pz)<WL-.3&&__inLake(px,pz))ang=a}
 if(ang<0||arSpots.some(s=>Math.hypot(s.x-x,s.z-z)<28))continue;arSpots.push({x,z,h,a:ang})}
// v193: farolas cálidas también a lo largo de los senderos de la isla
{const trailBits=typeof TRAIL_MASK_B64==='string'?atob(TRAIL_MASK_B64):'';
 const isTrail=(x,z)=>{if(!trailBits)return false;const ix=Math.max(0,Math.min(511,Math.round((500-x)*.511))),iy=Math.max(0,Math.min(511,Math.round((500-z)*.511))),k=iy*512+ix;return (trailBits.charCodeAt(k>>3)&(1<<(k&7)))!==0};
 for(const s of arSpots){const lx=s.x+Math.cos(s.a)*1.7,lz=s.z-Math.sin(s.a)*1.7,lh=hAt(lx,lz);arLamps.push({x:lx,y:lh,z:lz,a:s.a})}
 if(trailBits){
  for(let k=0;k<22000&&arLamps.length<23;k++){
   const x=(hash(k,41.7)*2-1)*430,z=(hash(k,73.1)*2-1)*430;
   if(isTrail(x,z))continue;
   if(!(isTrail(x+2.4,z)||isTrail(x-2.4,z)||isTrail(x,z+2.4)||isTrail(x,z-2.4)))continue;
   const h=hAt(x,z);if(h<2.5||h>36||arNB(x,z))continue;
   if(window.__inLake&&window.__inLake(x,z))continue;
   if(Math.hypot(hAt(x+2,z)-hAt(x-2,z),hAt(x,z+2)-hAt(x,z-2))*.25>.35)continue;
   if(arSpots.some(s=>Math.hypot(s.x-x,s.z-z)<24))continue;
   if(arLamps.some(l=>Math.hypot(l.x-x,l.z-z)<42))continue;
   arLamps.push({x,y:h,z,a:hash(k,91.3)*6.283});
  }
 }
}
const arBulbMat=new THREE.MeshStandardMaterial({color:new THREE.Color(0x6e7a86).convertSRGBToLinear(),roughness:.28,metalness:.1,emissive:new THREE.Color(0xffb24d).convertSRGBToLinear(),emissiveIntensity:.04});
const arLights=[],arMeshes=[];
for(let i=0;i<(touch?2:3);i++){const pl=new THREE.PointLight(0xffb454,0,32,1.4);pl.castShadow=false;pl.userData.dyn=true;scene.add(pl);arLights.push(pl)}
{const wd=[.45,.3,.18],dk=[.12,.12,.14],N=arSpots.length,NL=arLamps.length,M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),E4=new THREE.Euler(),P4=new THREE.Vector3(),S4=new THREE.Vector3(1,1,1),
 mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,flatShading:true}),
 bI=new THREE.InstancedMesh(merge([arBox(1.7,.08,.5,0,.5,0,wd),arBox(1.7,.5,.06,0,.82,-.22,wd),arBox(.08,.5,.45,-.7,.25,0,dk),arBox(.08,.5,.45,.7,.25,0,dk)]),mat,Math.max(1,N)),
 lI=new THREE.InstancedMesh(merge([arBox(.1,2.7,.1,0,1.35,0,dk),arBox(.34,.08,.34,0,2.76,0,dk)]),mat,Math.max(1,NL)),
 uI=new THREE.InstancedMesh(new THREE.SphereGeometry(.18,10,8),arBulbMat,Math.max(1,NL)),gp=new Float32Array(Math.max(1,NL)*3);
 arSpots.forEach((s,i)=>{E4.set(0,s.a,0);Q4.setFromEuler(E4);M4.compose(P4.set(s.x,s.h,s.z),Q4,S4);bI.setMatrixAt(i,M4)});
 arLamps.forEach((l,i)=>{E4.set(0,l.a,0);Q4.setFromEuler(E4);M4.compose(P4.set(l.x,l.y,l.z),Q4,S4);lI.setMatrixAt(i,M4);M4.compose(P4.set(l.x,l.y+2.62,l.z),Q4,S4);uI.setMatrixAt(i,M4);gp[i*3]=l.x;gp[i*3+1]=l.y+2.62;gp[i*3+2]=l.z});
 bI.count=N;lI.count=NL;uI.count=NL;
 for(const m of[bI,lI,uI]){if(window.__boisComputeInstBounds)window.__boisComputeInstBounds(m);else m.frustumCulled=false;scene.add(m);arMeshes.push(m)}bI.castShadow=lI.castShadow=!touch;
 var arGP=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(gp,3)),new THREE.PointsMaterial({map:arGlow,size:11.5,sizeAttenuation:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffca7a,fog:false,opacity:0}));arGP.frustumCulled=false;scene.add(arGP);arMeshes.push(arGP);
 // Despeja árboles de procedimiento que invadan las bancas del Parque de los Cisnes (especialmente la banca principal).
 if(N&&typeof treeChunks!=='undefined'&&Array.isArray(treeChunks)){
  const _tm=new THREE.Matrix4(),_tp=new THREE.Vector3(),_tc=new THREE.Color();
  for(const tc of treeChunks){
   const im=tc&&tc.m;if(!im||!im.count)continue;
   const cnt=im.count;let keep=0,changed=false;
   for(let i=0;i<cnt;i++){
    im.getMatrixAt(i,_tm);_tp.setFromMatrixPosition(_tm);
    let block=false;
    for(let j=0;j<N;j++){
     const rLim=j===0?8.5:4.5,dx=_tp.x-arSpots[j].x,dz=_tp.z-arSpots[j].z;
     if(dx*dx+dz*dz<rLim*rLim){block=true;break}
    }
    if(block){changed=true;continue}
    if(keep!==i){im.setMatrixAt(keep,_tm);if(im.instanceColor){im.getColorAt(i,_tc);im.setColorAt(keep,_tc)}}
    keep++
   }
   if(changed){im.count=keep;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;if(window.__boisComputeInstBounds)window.__boisComputeInstBounds(im)}
  }
  if(typeof syncTreeCols==='function')syncTreeCols();
 }
 if(N){const s=arSpots[0],tx=canvasTex(512,256,(x,w,h)=>{x.fillStyle='#4a3320';x.fillRect(0,0,w,h);x.strokeStyle='#c9a46a';x.lineWidth=8;x.strokeRect(10,10,w-20,h-20);x.fillStyle='#f3e3c3';x.textAlign='center';x.font='bold 46px Georgia,serif';x.fillText('Parque de los Cisnes',w/2,100);x.font='italic 28px Georgia,serif';x.fillText('Para Exneyder, tester oficial',w/2,160);x.fillText('de Bois.io  ·  2026',w/2,200)}),
  px=s.x-Math.sin(s.a)*3,pz=s.z-Math.cos(s.a)*3,ph=hAt(px,pz),pl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.3),new THREE.MeshStandardMaterial({map:tx,roughness:.8,side:THREE.FrontSide})),
  bk=new THREE.Mesh(new THREE.BoxGeometry(2.68,1.38,.08),new THREE.MeshStandardMaterial({color:new THREE.Color(0x3a2617).convertSRGBToLinear(),roughness:.9})),
  po=new THREE.Mesh(new THREE.BoxGeometry(.14,2.3,.14),new THREE.MeshStandardMaterial({color:new THREE.Color(0x2a1d12).convertSRGBToLinear(),roughness:.9}));
  // El tablero trasero opaco evita leer el texto invertido desde la banca o el lago.
  pl.rotation.y=s.a+Math.PI;pl.position.set(px-Math.sin(s.a)*.18,ph+1.7,pz-Math.cos(s.a)*.18);
  bk.rotation.y=s.a+Math.PI;bk.position.set(px-Math.sin(s.a)*.13,ph+1.7,pz-Math.cos(s.a)*.13);
  po.position.set(px,ph+1.15,pz);po.castShadow=bk.castShadow=pl.castShadow=!touch;scene.add(bk,pl,po);arMeshes.push(bk,pl,po)}}
// arcoíris
const arRing=new THREE.RingGeometry(1700,1770,96,7,0,Math.PI),arRc=[[.55,.2,.8],[.3,.3,.9],[.2,.6,.95],[.3,.85,.4],[.95,.9,.25],[1,.55,.2],[.95,.25,.2],[.95,.25,.2]];
{const n=arRing.attributes.position.count,col=new Float32Array(n*3);for(let i=0;i<n;i++)col.set(arRc[Math.min(7,(i/97)|0)],i*3);arRing.setAttribute('color',new THREE.BufferAttribute(col,3))}
const arRB=new THREE.Mesh(arRing,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));arRB.renderOrder=-2;arRB.frustumCulled=false;arRB.visible=false;arRB.userData.dyn=1;scene.add(arRB);
let arRT=0,arArm=0,arRA=0,arSeen=0;
window.__boisTriggerRainbow=function(sec){arRT=Math.max(10,Number(sec)||140);arRA=Math.max(arRA,0.35);};
const _arTopIdx=new Int32Array(4),_arTopD2=new Float64Array(4);
function art(dt,tt){aurFrame(dt,tt);const st=WX.st,rain=st.rain||0,dk=Math.max(PC.night,PC.dusk*.72,Math.min(1,Math.max(0,(SKY.ov||0)-.32)*.7+(SKY.sc||0)*.45));
 if(rain>.35)arArm=1;if(arArm&&rain<.08&&SD.y>.05&&!uw){arArm=0;arRT=140;if(S.on)showMsg('🌈 Después de la tormenta… sale el arcoíris')}
 if(arRT>0)arRT-=dt;arRA+=((arRT>0&&rain<.2&&SD.y>.03?1:0)-arRA)*Math.min(1,dt*.5);
 arRB.visible=arRA>.01&&!uw;
 if(typeof window!=='undefined')window.__boisRainbowOn=arRB.visible;
 if(arRB.visible){arRB.material.opacity=.5*arRA;arRB.scale.setScalar(1);arRB.position.copy(cam.position).addScaledVector(SD,-1900);arRB.lookAt(cam.position)}
 const hideL=uw||(typeof PR!=='undefined'&&PR.on);
 const lampK=hideL?0:Math.max(0,Math.min(1,dk*1.05));
 arBulbMat.emissiveIntensity=.04+lampK*2.5;
 arGP.material.opacity=Math.min(.95,lampK*1.1);arGP.visible=lampK>.02&&!uw;
 if(lampK<=.015||!arLamps.length){for(const pl of arLights)pl.intensity=0}
 else{
  const cx=cam.position.x,cz=cam.position.z,kMax=arLights.length;
  for(let k=0;k<kMax;k++){_arTopIdx[k]=-1;_arTopD2[k]=3600}
  for(let i=0;i<arLamps.length;i++){
   const l=arLamps[i],d2=(l.x-cx)*(l.x-cx)+(l.z-cz)*(l.z-cz);
   if(d2>=_arTopD2[kMax-1])continue;
   let p=kMax-1;while(p>0&&d2<_arTopD2[p-1]){_arTopD2[p]=_arTopD2[p-1];_arTopIdx[p]=_arTopIdx[p-1];p--}
   _arTopD2[p]=d2;_arTopIdx[p]=i;
  }
  for(let k=0;k<kMax;k++){
   const pl=arLights[k],idx=_arTopIdx[k];
   if(idx<0){pl.intensity=0;continue}
   const l=arLamps[idx],fade=Math.max(0,1-Math.sqrt(_arTopD2[k])/58);
   pl.position.set(l.x,l.y+2.52,l.z);
   pl.intensity=3.4*lampK*fade*(.975+.025*Math.sin(tt*2.1+idx*1.7));
  }
 }
 if(S.on&&arSpots[0]){const d=Math.hypot(S.x-arSpots[0].x,S.z-arSpots[0].z);if(!arSeen&&d<10){arSeen=1;showMsg('🦢 Parque de los Cisnes · dedicado a Exneyder')}else if(d>45)arSeen=0}}
// sonidos de naturaleza (U): pájaros de día, grillos y búho de noche (sintetizados, sin archivos)
const MU={on:true,next:0,nc:0,no:0,bus:null};
const onNatKey=e=>{if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;if(e.code==='KeyU'&&!e.repeat&&S.on&&!window.__boisGuideOverlayOpen){MU.on=!MU.on;window.__saveBoisCfg?.();showMsg(MU.on?'🐦 Sonidos de naturaleza activados':'🐦 Sonidos de naturaleza apagados')}};
addEventListener('keydown',onNatKey);
if(typeof window!=='undefined'&&typeof window.__boisRegisterDisposable==='function')window.__boisRegisterDisposable(()=>removeEventListener('keydown',onNatKey));
function musTick(){const C=AU.ctx;if(!C)return;const air=typeof __boisAirFactor==='function'?__boisAirFactor():1;const paused=!S.on;if(!AU.on||!MU.on||uw||paused||(typeof PR!=='undefined'&&PR.on)||air<=.001){if(MU.bus)MU.bus.gain.setTargetAtTime(0,C.currentTime,.18);return}const t=C.currentTime,st=WX.st,rn=Math.max(st.rain||0,st.sc||0),nt=PC.night||0,nd=typeof __boisNatureDuck==='function'?__boisNatureDuck():1;
 if(MU.bus)MU.bus.gain.setTargetAtTime(.7*air*nd,C.currentTime,.18);
 if(!MU.bus){const b=C.createGain(),d=C.createDelay(1),fb=C.createGain(),lp=C.createBiquadFilter();b.gain.value=.7*air*nd;d.delayTime.value=.14;fb.gain.value=.22;lp.type='lowpass';lp.frequency.value=4500;b.connect(C.destination);b.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(C.destination);MU.bus=b}
 const out=(g,pan)=>{if(C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(MU.bus);return p}g.connect(MU.bus);return null};
 const tone=(at,f0,f1,dur,vol,pan)=>{if(typeof PR!=='undefined'&&PR.on)return;const o=C.createOscillator(),g=C.createGain(),p=out(g,pan);o.type='sine';o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+dur);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+Math.min(.015,dur/3));g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);o.onended=()=>{o.disconnect();g.disconnect();if(p)p.disconnect()};o.start(at);o.stop(at+dur+.05)};
 if(t>=MU.next){const act=(1-nt)*(1-Math.min(1,rn*1.4));
  if(act>.25){const pan=Math.random()*1.6-.8,b=2200+Math.random()*1800,v=.028+Math.random()*.03,k=Math.random();
   if(k<.35){const n=2+(Math.random()*3|0);for(let i=0;i<n;i++)tone(t+i*.13,b*(1+i*.06),b*(1.35+i*.06),.09,v,pan)}
   else if(k<.6){const n=8+(Math.random()*8|0);for(let i=0;i<n;i++)tone(t+i*.05,b*1.2,b*1.2*(1.05+(i%2)*.12),.035,v*.7,pan)}
   else if(k<.85){tone(t,b*1.5,b,.14,v,pan);tone(t+.2,b*1.4,b*.9,.16,v,pan);if(Math.random()<.5)tone(t+.42,b*1.3,b*.85,.18,v*.9,pan)}
   else{tone(t,520,430,.35,v*1.6,pan);tone(t+.5,520,420,.4,v*1.6,pan)}
   MU.next=t+(1.2+Math.random()*3.5)/Math.max(.25,act)}else MU.next=t+2}
 if(nt>.3&&rn<.7&&t>=MU.nc){const pan=Math.random()*1.4-.7,f=4300+Math.random()*900;for(let i=0;i<3;i++)tone(t+i*.07,f,f*1.02,.05,.012+nt*.012,pan);MU.nc=t+.35+Math.random()*.8}
 if(nt>.5&&rn<.5&&t>=MU.no){const pan=Math.random()-.5;tone(t,420,360,.45,.05,pan);tone(t+.6,400,330,.6,.05,pan);MU.no=t+9+Math.random()*14}}

// ---------- Cisnes y vida ornamental del Parque de los Cisnes ----------
(() => {
  if (!arSpots.length || typeof scene === 'undefined' || !scene) return;
  const isTouch = typeof touch !== 'undefined' && !!touch;
  const waterY = typeof WL !== 'undefined' ? WL : 0;
  const bench = arSpots.reduce(
    (best, q) => (Math.hypot(q.x + 15, q.z + 55) < Math.hypot(best.x + 15, best.z + 55) ? q : best),
    arSpots[0]
  );
  window.__boisParkBench = bench;

  function parkMergeStaticChildren(rootGroup, ownedTemplates = null) {
    if (!rootGroup) return;
    const buckets = new Map();
    const toRemove = [];
    for (let i = 0; i < rootGroup.children.length; i++) {
      const child = rootGroup.children[i];
      if (!child || !child.isMesh || child.userData.dyn || child.isInstancedMesh) continue;
      const m = child.material;
      if (!m || Array.isArray(m) || !child.geometry || !child.geometry.attributes || !child.geometry.attributes.position) continue;
      child.updateMatrix();
      const key = m.uuid + '_' + (child.castShadow ? 1 : 0) + '_' + (child.receiveShadow ? 1 : 0) + '_' + (child.renderOrder || 0);
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = { mat: m, cast: !!child.castShadow, recv: !!child.receiveShadow, order: child.renderOrder || 0, items: [] };
        buckets.set(key, bucket);
      }
      bucket.items.push(child);
      toRemove.push(child);
    }
    for (const bucket of buckets.values()) {
      if (bucket.items.length < 2) {
        const only = bucket.items[0];
        only.updateMatrix();
        only.matrixAutoUpdate = false;
        const idx = toRemove.indexOf(only);
        if (idx >= 0) toRemove.splice(idx, 1);
        continue;
      }
      const baked = [];
      let totalVerts = 0;
      for (const mesh of bucket.items) {
        let geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        geo.applyMatrix4(mesh.matrix);
        if (!geo.attributes.normal) geo.computeVertexNormals();
        totalVerts += geo.attributes.position.count;
        baked.push(geo);
      }
      const posArr = new Float32Array(totalVerts * 3);
      const nrmArr = new Float32Array(totalVerts * 3);
      let offset = 0;
      for (const geo of baked) {
        posArr.set(geo.attributes.position.array, offset * 3);
        nrmArr.set(geo.attributes.normal.array, offset * 3);
        offset += geo.attributes.position.count;
        geo.dispose();
      }
      const mergedGeo = new THREE.BufferGeometry();
      mergedGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
      mergedGeo.setAttribute('normal', new THREE.BufferAttribute(nrmArr, 3));
      mergedGeo.computeBoundingSphere();
      const mergedMesh = new THREE.Mesh(mergedGeo, bucket.mat);
      mergedMesh.castShadow = bucket.cast;
      mergedMesh.receiveShadow = bucket.recv;
      mergedMesh.renderOrder = bucket.order;
      mergedMesh.updateMatrix();
      mergedMesh.matrixAutoUpdate = false;
      rootGroup.add(mergedMesh);
    }
    for (const oldMesh of toRemove) {
      rootGroup.remove(oldMesh);
      if (oldMesh.geometry && (!ownedTemplates || !ownedTemplates.has(oldMesh.geometry))) {
        oldMesh.geometry.dispose();
      }
    }
  }

  const gradData = new Uint8Array([125, 125, 125, 255, 182, 182, 182, 255, 228, 228, 228, 255, 255, 255, 255, 255]);
  const grad = new THREE.DataTexture(gradData, 4, 1, THREE.RGBAFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter;
  grad.generateMipmaps = false;
  if ('NoColorSpace' in THREE) grad.colorSpace = THREE.NoColorSpace;
  grad.needsUpdate = true;
  const mat = (color) => new THREE.MeshToonMaterial({ color, gradientMap: grad });

  const fx = Math.sin(bench.a), fz = Math.cos(bench.a);
  const rx = Math.cos(bench.a), rz = -Math.sin(bench.a);
  const sampleGround = (wx, wz, refY = bench.h + 2) => {
    if (typeof ground === 'function') return ground(wx, wz, refY);
    if (typeof hAt === 'function') return hAt(wx, wz);
    return bench.h;
  };
  const isLakeWater = (wx, wz, minDepth = 0.28) => {
    const h = typeof hAt === 'function' ? hAt(wx, wz) : sampleGround(wx, wz, bench.h);
    const inLk = typeof window.__inLake === 'function' ? window.__inLake(wx, wz) : true;
    return Number.isFinite(h) && h < waterY - minDepth && inLk;
  };
  const isDryLand = (cx, cz) => {
    const gy = sampleGround(cx, cz, bench.h + 2);
    const inLk = typeof window.__inLake === 'function' ? window.__inLake(cx, cz) : false;
    return Number.isFinite(gy) && !inLk && gy >= waterY + 0.45 && Math.abs(gy - bench.h) < 1.2 ? gy : null;
  };

  const swanGroup = new THREE.Group();
  const swanBodyMat = mat(0xf5f2ea), swanWingMat = mat(0xe0ddd3);
  const swanBeakMat = mat(0xdf892b), swanBlackMat = mat(0x1e1d1b);
  const swanBodyGeo = new THREE.SphereGeometry(1, 18, 12);
  const swanTailGeo = new THREE.ConeGeometry(0.14, 0.34, 8);
  const swanWingGeo = new THREE.SphereGeometry(1, 14, 10);
  const swanNeckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.22, 0.34),
    new THREE.Vector3(0, 0.44, 0.42),
    new THREE.Vector3(0, 0.66, 0.37),
    new THREE.Vector3(0, 0.77, 0.42)
  ]);
  const swanNeckGeo = new THREE.TubeGeometry(swanNeckCurve, 16, 0.068, 9, false);
  const swanHeadGeo = new THREE.SphereGeometry(0.105, 14, 10);
  const swanKnobGeo = new THREE.SphereGeometry(0.036, 9, 7);
  const swanBeakGeo = new THREE.ConeGeometry(0.052, 0.17, 9);
  const swanEyeGeo = new THREE.SphereGeometry(0.019, 8, 6);
  const swanTemplates = new Set([swanBodyGeo, swanTailGeo, swanWingGeo, swanNeckGeo, swanHeadGeo, swanKnobGeo, swanBeakGeo, swanEyeGeo]);

  function makeSwan(px, pz, side) {
    const sw = new THREE.Group();
    const sBody = new THREE.Mesh(swanBodyGeo, swanBodyMat);
    sBody.scale.set(0.32, 0.21, 0.56);
    sBody.position.set(0, 0.20, 0);
    sw.add(sBody);
    const tail = new THREE.Mesh(swanTailGeo, swanBodyMat);
    tail.rotation.x = -Math.PI * 0.38;
    tail.scale.set(1.2, 1, 0.45);
    tail.position.set(0, 0.31, -0.52);
    sw.add(tail);
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(swanWingGeo, swanWingMat);
      wing.scale.set(0.11, 0.14, 0.42);
      wing.position.set(sx * 0.24, 0.31, -0.06);
      wing.rotation.set(0.08, sx * -0.10, sx * -0.25);
      sw.add(wing);
    }
    sw.add(new THREE.Mesh(swanNeckGeo, swanBodyMat));
    parkMergeStaticChildren(sw, swanTemplates);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.78, 0.43);
    sw.add(headPivot);
    const head = new THREE.Mesh(swanHeadGeo, swanBodyMat);
    head.scale.set(0.92, 0.94, 1.12);
    headPivot.add(head);
    const knob = new THREE.Mesh(swanKnobGeo, swanBlackMat);
    knob.position.set(0, 0.025, 0.105);
    headPivot.add(knob);
    const beak = new THREE.Mesh(swanBeakGeo, swanBeakMat);
    beak.rotation.x = Math.PI / 2;
    beak.scale.set(1.0, 1.0, 0.62);
    beak.position.set(0, -0.015, 0.165);
    headPivot.add(beak);
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(swanEyeGeo, swanBlackMat);
      eye.position.set(sx * 0.082, 0.025, 0.045);
      headPivot.add(eye);
    }
    parkMergeStaticChildren(headPivot, swanTemplates);

    sw.position.set(px, waterY + 0.015, pz);
    const rot0 = bench.a + Math.PI + side * 0.42;
    sw.userData = { x0: px, z0: pz, y0: sw.position.y, rot0, side, headPivot };
    sw.rotation.y = rot0;
    sw.scale.setScalar(0.9);
    swanGroup.add(sw);
  }

  function findLakeWaterSpot(sideOffset, avoidPos = null) {
    for (const da of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8]) {
      const ang = bench.a + da;
      const sx = Math.sin(ang), sz = Math.cos(ang);
      for (let dist = 5.0; dist <= 24.0; dist += 0.8) {
        const px = bench.x + sx * dist + rx * sideOffset;
        const pz = bench.z + sz * dist + rz * sideOffset;
        if (avoidPos && Math.hypot(px - avoidPos[0], pz - avoidPos[1]) < 1.8) continue;
        if (isLakeWater(px, pz) && isLakeWater(px + 0.55, pz) && isLakeWater(px - 0.55, pz) && isLakeWater(px, pz + 0.55) && isLakeWater(px, pz - 0.55)) {
          return [px, pz];
        }
      }
    }
    return [bench.x + fx * 8.5 + rx * sideOffset, bench.z + fz * 8.5 + rz * sideOffset];
  }

  const swPosL = findLakeWaterSpot(-1.1);
  const swPosR = findLakeWaterSpot(1.1, swPosL);
  makeSwan(swPosL[0], swPosL[1], -1);
  makeSwan(swPosR[0], swPosR[1], 1);
  swanTemplates.forEach((tpl) => tpl.dispose());
  swanTemplates.clear();
  swanGroup.userData.isParkSwans = true;
  scene.add(swanGroup);
  window.__boisParkSwans = swanGroup;

  const parkDecor = new THREE.Group();
  scene.add(parkDecor);
  window.__boisParkDecor = parkDecor;
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  {
    const shCv = document.createElement('canvas');
    shCv.width = shCv.height = 64;
    const shCtx = shCv.getContext('2d');
    const gr = shCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
    gr.addColorStop(0, 'rgba(10,16,12,0.44)');
    gr.addColorStop(0.55, 'rgba(10,16,12,0.18)');
    gr.addColorStop(1, 'rgba(10,16,12,0)');
    shCtx.fillStyle = gr;
    shCtx.fillRect(0, 0, 64, 64);
    const shTex = new THREE.CanvasTexture(shCv);
    const shPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 1.35),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    );
    shPlane.rotation.x = -Math.PI / 2;
    shPlane.rotation.z = bench.a;
    shPlane.position.set(bench.x, bench.h + 0.025, bench.z);
    shPlane.updateMatrix();
    shPlane.matrixAutoUpdate = false;
    parkDecor.add(shPlane);
  }

  const flowerSpecs = [
    [bench.x - rx * 1.45 - fx * 0.35, bench.z - rz * 1.45 - fz * 0.35, 6, 0xff8fab],
    [bench.x + rx * 1.55 - fx * 0.25, bench.z + rz * 1.55 - fz * 0.25, 5, 0xffffff],
    [bench.x - rx * 2.15 + fx * 0.35, bench.z - rz * 2.15 + fz * 0.35, 6, 0xffe066]
  ];
  const flowerEntries = [];
  for (const [cx, cz, count, hex] of flowerSpecs) {
    const gy = isDryLand(cx, cz);
    if (gy === null) continue;
    for (let i = 0; i < count; i++) {
      const ang = i * 2.399, d = 0.08 + (i % 3) * 0.08, h = 0.18 + (i % 4) * 0.045;
      const wx = cx + Math.cos(ang) * d, wz = cz + Math.sin(ang) * d;
      const wy = sampleGround(wx, wz, gy);
      flowerEntries.push({ x: wx, y: Math.abs(wy - gy) < 0.25 ? wy : gy, z: wz, h, hex });
    }
  }
  if (flowerEntries.length) {
    const stemGeo = new THREE.CylinderGeometry(0.008, 0.011, 1, 5);
    const centerGeo = new THREE.SphereGeometry(0.028, 7, 5);
    const petalGeo = new THREE.SphereGeometry(0.042, 7, 5);
    petalGeo.scale(0.65, 0.2, 1.25);
    const stemMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x2f6d2c).convertSRGBToLinear(), roughness: 0.9 });
    const centerMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xf4c430).convertSRGBToLinear(), roughness: 0.6 });
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, side: THREE.DoubleSide });
    const stemsIM = new THREE.InstancedMesh(stemGeo, stemMat, flowerEntries.length);
    const centersIM = new THREE.InstancedMesh(centerGeo, centerMat, flowerEntries.length);
    const petalsIM = new THREE.InstancedMesh(petalGeo, petalMat, flowerEntries.length * 5);
    let pIdx = 0;
    flowerEntries.forEach((f, idx) => {
      dummy.position.set(f.x, f.y + f.h * 0.5, f.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, f.h, 1); dummy.updateMatrix();
      stemsIM.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(f.x, f.y + f.h, f.z); dummy.rotation.set(0.25, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      centersIM.setMatrixAt(idx, dummy.matrix);
      tmpColor.setHex(f.hex).convertSRGBToLinear();
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        dummy.position.set(f.x + Math.sin(pa) * 0.042, f.y + f.h, f.z + Math.cos(pa) * 0.042);
        dummy.rotation.set(0.18, pa, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        petalsIM.setMatrixAt(pIdx, dummy.matrix); petalsIM.setColorAt(pIdx, tmpColor); pIdx++;
      }
    });
    if (petalsIM.instanceColor) petalsIM.instanceColor.needsUpdate = true;
    [stemsIM, centersIM, petalsIM].forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
      if (typeof im.computeBoundingSphere === 'function') im.computeBoundingSphere();
      im.updateMatrix(); im.matrixAutoUpdate = false; parkDecor.add(im);
    });
  }

  const lilySpots = [];
  for (const side of [-3.4, -2.2, 2.3, 3.6]) {
    for (let dist = 2.6; dist <= 9.0; dist += 0.7) {
      const lx = bench.x + fx * dist + rx * side, lz = bench.z + fz * dist + rz * side;
      if (isLakeWater(lx, lz, 0.14)) {
        for (let k = 0; k < 3; k++) {
          const ox = Math.cos(k * 2.1 + side) * (0.35 + k * 0.16), oz = Math.sin(k * 2.1 + side) * (0.35 + k * 0.16);
          if (isLakeWater(lx + ox, lz + oz, 0.10)) lilySpots.push({ x: lx + ox, z: lz + oz, r: 0.18 + (k % 3) * 0.06, rot: k * 1.9 + side, flower: k === 0 });
        }
        break;
      }
    }
  }
  if (lilySpots.length) {
    const padGeo = new THREE.CircleGeometry(1, 14, 0, Math.PI * 1.85);
    padGeo.rotateX(-Math.PI / 2);
    const padMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x3b7a42).convertSRGBToLinear(), roughness: 0.8, side: THREE.DoubleSide });
    const padsIM = new THREE.InstancedMesh(padGeo, padMat, lilySpots.length);
    const lotusSpots = lilySpots.filter((s) => s.flower);
    const lotusGeo = new THREE.ConeGeometry(0.085, 0.08, 7);
    lotusGeo.rotateX(Math.PI);
    const lotusMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xffe4ec).convertSRGBToLinear(), roughness: 0.65 });
    const lotusIM = lotusSpots.length ? new THREE.InstancedMesh(lotusGeo, lotusMat, lotusSpots.length) : null;
    let lIdx = 0;
    lilySpots.forEach((s, idx) => {
      dummy.position.set(s.x, waterY + 0.016, s.z); dummy.rotation.set(0, s.rot, 0); dummy.scale.set(s.r, 1, s.r); dummy.updateMatrix();
      padsIM.setMatrixAt(idx, dummy.matrix);
      if (s.flower && lotusIM) {
        dummy.position.set(s.x, waterY + 0.055, s.z); dummy.rotation.set(0, s.rot, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        lotusIM.setMatrixAt(lIdx++, dummy.matrix);
      }
    });
    padsIM.instanceMatrix.needsUpdate = true;
    if (typeof padsIM.computeBoundingSphere === 'function') padsIM.computeBoundingSphere();
    padsIM.updateMatrix(); padsIM.matrixAutoUpdate = false; parkDecor.add(padsIM);
    if (lotusIM) {
      lotusIM.instanceMatrix.needsUpdate = true;
      if (typeof lotusIM.computeBoundingSphere === 'function') lotusIM.computeBoundingSphere();
      lotusIM.updateMatrix(); lotusIM.matrixAutoUpdate = false; parkDecor.add(lotusIM);
    }
  }

  const reedSpots = [];
  for (const side of [-4.2, -3.0, 3.1, 4.4]) {
    for (let dist = 1.2; dist <= 8.5; dist += 0.5) {
      const jx = bench.x + fx * dist + rx * side, jz = bench.z + fz * dist + rz * side;
      const gy = sampleGround(jx, jz, bench.h + 1);
      if (Number.isFinite(gy) && gy >= waterY - 0.16 && gy <= waterY + 0.32) {
        for (let k = 0; k < 5; k++) {
          const a = k * 1.25 + side, r = 0.08 + (k % 3) * 0.11, h = 0.65 + (k % 4) * 0.14;
          reedSpots.push({ x: jx + Math.cos(a) * r, y: gy, z: jz + Math.sin(a) * r, h, tiltX: Math.sin(a) * 0.08, tiltZ: Math.cos(a) * 0.08, hasTip: k % 2 === 0 });
        }
        break;
      }
    }
  }
  if (reedSpots.length) {
    const reedGeo = new THREE.CylinderGeometry(0.011, 0.018, 1, 5);
    const reedMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x456b34).convertSRGBToLinear(), roughness: 0.9 });
    const reedsIM = new THREE.InstancedMesh(reedGeo, reedMat, reedSpots.length);
    const tipSpots = reedSpots.filter((r) => r.hasTip);
    const tipGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.16, 6);
    const tipMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x5c3a24).convertSRGBToLinear(), roughness: 0.95 });
    const tipsIM = tipSpots.length ? new THREE.InstancedMesh(tipGeo, tipMat, tipSpots.length) : null;
    let tIdx = 0;
    reedSpots.forEach((r, idx) => {
      dummy.position.set(r.x, r.y + r.h * 0.5, r.z); dummy.rotation.set(r.tiltX, 0, r.tiltZ); dummy.scale.set(1, r.h, 1); dummy.updateMatrix();
      reedsIM.setMatrixAt(idx, dummy.matrix);
      if (r.hasTip && tipsIM) {
        dummy.position.set(r.x + r.tiltZ * -0.15, r.y + r.h - 0.1, r.z + r.tiltX * 0.15); dummy.rotation.set(r.tiltX, 0, r.tiltZ); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        tipsIM.setMatrixAt(tIdx++, dummy.matrix);
      }
    });
    reedsIM.instanceMatrix.needsUpdate = true;
    if (typeof reedsIM.computeBoundingSphere === 'function') reedsIM.computeBoundingSphere();
    reedsIM.updateMatrix(); reedsIM.matrixAutoUpdate = false; parkDecor.add(reedsIM);
    if (tipsIM) {
      tipsIM.instanceMatrix.needsUpdate = true;
      if (typeof tipsIM.computeBoundingSphere === 'function') tipsIM.computeBoundingSphere();
      tipsIM.updateMatrix(); tipsIM.matrixAutoUpdate = false; parkDecor.add(tipsIM);
    }
  }

  const tx = bench.x - rx * 2.7 - fx * 1.5;
  const tz = bench.z - rz * 2.7 - fz * 1.5;
  const ty = isDryLand(tx, tz);
  let sakuraAnchor = null;
  if (ty !== null) {
    sakuraAnchor = new THREE.Vector3(tx, ty, tz);
    const sak = new THREE.Group();
    sak.position.set(tx, ty - 0.06, tz);
    const UP = new THREE.Vector3(0, 1, 0);
    const barkM = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x4b3329).convertSRGBToLinear(), roughness: 0.92, flatShading: true });
    const sakM = [
      new THREE.MeshStandardMaterial({ color: new THREE.Color(0xf7a8bd).convertSRGBToLinear(), roughness: 0.85, flatShading: true }),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(0xfdc5d4).convertSRGBToLinear(), roughness: 0.85, flatShading: true })
    ];
    const br = (a, b, r0, r1) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
      const dr = new THREE.Vector3().subVectors(B, A);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, dr.length(), 7), barkM);
      m.position.copy(A).add(B).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(UP, dr.normalize());
      m.castShadow = !isTouch;
      sak.add(m);
    };
    br([0, 0, 0], [0.08, 1.55, -0.05], 0.32, 0.19);
    br([0.08, 1.45, -0.05], [0.92, 2.45, 0.30], 0.15, 0.08);
    br([0.08, 1.48, -0.05], [-0.85, 2.55, -0.28], 0.14, 0.08);
    const canopyGeo = new THREE.IcosahedronGeometry(1, 1);
    const sakTemplates = new Set([canopyGeo]);
    [
      [0.05, 3.2, 0, 1.4, 0.85, 1.3, 0],
      [1.0, 2.65, 0.35, 1.0, 0.68, 0.98, 1],
      [-0.9, 2.7, -0.32, 1.05, 0.7, 1.0, 0]
    ].forEach((p) => {
      const pf = new THREE.Mesh(canopyGeo, sakM[p[6]]);
      pf.position.set(p[0], p[1], p[2]); pf.scale.set(p[3], p[4], p[5]); pf.castShadow = !isTouch;
      sak.add(pf);
    });
    parkMergeStaticChildren(sak, sakTemplates);
    canopyGeo.dispose();
    sak.updateMatrix(); sak.matrixAutoUpdate = false;
    parkDecor.add(sak);
    if (typeof addTreeCol === 'function') addTreeCol(tx, tz, 0.30, ty - 0.30, ty + 2.4, 'park_sakura');
  }

  let petalsIM = null;
  const petalStates = [];
  if (sakuraAnchor) {
    const leafMat = new THREE.MeshBasicMaterial({ color: 0xffc6d6, side: THREE.DoubleSide });
    const leafGeo = new THREE.PlaneGeometry(0.068, 0.046);
    const fallenIM = new THREE.InstancedMesh(leafGeo, leafMat, 16);
    for (let i = 0; i < 16; i++) {
      const ang = i * 2.39996, dist = 0.5 + (i % 5) * 0.55;
      const px = bench.x - rx * 0.6 + Math.cos(ang) * dist, pz = bench.z - rz * 0.6 + Math.sin(ang) * dist;
      const py = sampleGround(px, pz, bench.h + 1);
      dummy.position.set(px, Math.max(waterY + 0.02, py + 0.024), pz);
      dummy.rotation.set(-Math.PI / 2, ang * 1.7, 0);
      const sc = 0.75 + (i % 3) * 0.22;
      dummy.scale.set(sc, sc, 1); dummy.updateMatrix();
      fallenIM.setMatrixAt(i, dummy.matrix);
    }
    fallenIM.instanceMatrix.needsUpdate = true;
    if (typeof fallenIM.computeBoundingSphere === 'function') fallenIM.computeBoundingSphere();
    fallenIM.updateMatrix(); fallenIM.matrixAutoUpdate = false;
    parkDecor.add(fallenIM);

    const PETAL_N = 12;
    petalsIM = new THREE.InstancedMesh(leafGeo, leafMat, PETAL_N);
    petalsIM.frustumCulled = false;
    for (let i = 0; i < PETAL_N; i++) {
      petalStates.push({ ox: (Math.random() - 0.5) * 2.8, oz: (Math.random() - 0.5) * 2.8, y: Math.random() * 3.1, sp: 0.18 + Math.random() * 0.16, ph: Math.random() * 6.283 });
    }
    parkDecor.add(petalsIM);
  }

  const _petalDummy = new THREE.Object3D();
  window.__boisParkLifeFrame = function stepParkLife(dt, t) {
    const sOk = typeof S !== 'undefined' && !!S;
    const prOn = typeof PR !== 'undefined' && !!PR.on;
    if (document.hidden || !sOk || !S.on || prOn) return;
    const stepDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
    const time = Number.isFinite(t) ? t : performance.now() / 1000;
    const distBench = Math.hypot(S.x - bench.x, S.z - bench.z);
    const nearBench = distBench < 38;
    const nearParkEnv = distBench < 110;
    const nearSwans = distBench < 120;
    if (parkDecor.visible !== nearParkEnv) parkDecor.visible = nearParkEnv;
    if (swanGroup.visible !== nearSwans) swanGroup.visible = nearSwans;

    if (nearBench) {
      const swCh = swanGroup.children;
      for (let i = 0, swN = swCh.length; i < swN; i++) {
        const sw = swCh[i], u = sw.userData;
        const driftPhase = time * 0.22 + i * 2.8;
        sw.position.set(u.x0 + Math.sin(driftPhase) * 0.28, u.y0 + Math.sin(time * 1.1 + i * 2) * 0.012, u.z0 + Math.cos(driftPhase * 0.7) * 0.22);
        sw.rotation.y = u.rot0 + Math.sin(time * 0.35 + i) * 0.14;
        if (u.headPivot) {
          u.headPivot.rotation.y = Math.sin(time * 0.75 + i * 2.4) * 0.16;
          u.headPivot.rotation.x = Math.sin(time * 0.55 + i) * 0.04;
        }
      }
      if (sakuraAnchor && petalsIM) {
        petalsIM.visible = true;
        for (let i = 0; i < petalStates.length; i++) {
          const u = petalStates[i];
          u.y -= u.sp * stepDt;
          if (u.y < 0.05) u.y = 3.1;
          const fallRatio = 1 - u.y / 3.1;
          _petalDummy.position.set(
            sakuraAnchor.x + u.ox + rx * fallRatio * 1.4 + Math.sin(time * 0.7 + u.ph) * 0.45,
            sakuraAnchor.y + u.y,
            sakuraAnchor.z + u.oz + rz * fallRatio * 1.4 + Math.cos(time * 0.6 + u.ph) * 0.35
          );
          _petalDummy.rotation.set(time * 0.8 + u.ph, time * 0.5, time * 0.3);
          _petalDummy.updateMatrix();
          petalsIM.setMatrixAt(i, _petalDummy.matrix);
        }
        petalsIM.instanceMatrix.needsUpdate = true;
      }
    } else if (petalsIM && petalsIM.visible) {
      petalsIM.visible = false;
    }
  };

  if (typeof window.__boisRegisterDisposable === 'function') {
    window.__boisRegisterDisposable(() => {
      const disposeTree = (root) => {
        if (!root) return;
        const geos = new Set(), mats = new Set(), texs = new Set();
        root.traverse((obj) => {
          if (obj.geometry) geos.add(obj.geometry);
          if (obj.material) {
            const list = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of list) {
              if (!m) continue;
              mats.add(m);
              if (m.map) texs.add(m.map);
              if (m.gradientMap) texs.add(m.gradientMap);
            }
          }
        });
        if (root.parent) root.parent.remove(root);
        geos.forEach((g) => g.dispose());
        mats.forEach((m) => m.dispose());
        texs.forEach((t) => t.dispose());
      };
      disposeTree(swanGroup);
      disposeTree(parkDecor);
      for (const m of arMeshes) disposeTree(m);
      disposeTree(arRB);
      for (const l of arLights) if (l && l.parent) l.parent.remove(l);
      arLights.length = 0;
      arMeshes.length = 0;
      arGlow?.dispose?.();
      arBulbMat?.dispose?.();
      grad.dispose();
      window.__boisParkSwans = null;
      window.__boisParkDecor = null;
      window.__boisParkLifeFrame = null;
    });
  }
})();

