/* BOIS.IO · 04b-buildings-lore.js — Detalle arquitectónico y huellas humanas fieles al lore
   Casas habitadas al anochecer, pizzerías con horno artesanal y terraza, enfermerías clínicas,
   cafés/posadas, suministros, paradas de bus, parqueadero, hangar del este y boyas del regreso. */
(()=>{
 if(typeof THREE==='undefined'||typeof scene==='undefined'||typeof META==='undefined'||typeof pos==='undefined'||typeof idx==='undefined'||typeof nrm==='undefined')return;

 const loreGrp=new THREE.Group();
 loreGrp.name='BOIS_LORE_ARCHITECTURE';
 scene.add(loreGrp);

 const ownedGeos=[],ownedMats=[],ownedTexs=[];
 const trackGeo=g=>{if(g)ownedGeos.push(g);return g};
 const trackMat=m=>{if(m)ownedMats.push(m);return m};
 const trackTex=t=>{if(t)ownedTexs.push(t);return t};
 const mkGeo=(g,shared)=>{trackGeo(g);if(shared){g.userData=g.userData||{};g.userData.shared=true;}return g};

 const glowRegs=[],animParts=[];
 const nightHalos=[],nightPools=[],nightLightPts=[];
 const addNightHalo=(x,y,z,col,sz,ph=0)=>{nightHalos.push({x,y,z,col,sz,ph})};
 const addNightPool=(x,y,z,sx,sz,ry,col)=>{nightPools.push({x,y,z,sx,sz,ry,col})};
 const addNightLight=(x,y,z,col,int=2.8)=>{nightLightPts.push({x,y,z,r:col[0],g:col[1],b:col[2],int})};
 let nightPoolMat=null,nightHaloMat=null,nightGlowMesh=null;
 const regGlow=(mat,base,night)=>{glowRegs.push({mat,base,night});mat.emissiveIntensity=base;return mat};
 let lastW=-1;
 const watcher=new THREE.Mesh(trackGeo(new THREE.BoxGeometry(.02,.02,.02)),trackMat(new THREE.MeshBasicMaterial({color:0x000000})));
 watcher.position.set(0,-125,0);watcher.frustumCulled=false;watcher.userData.noMerge=true;
 watcher.onBeforeRender=()=>{
  const w=(typeof WIN!=='undefined'&&WIN&&WIN.u)?WIN.u.value:0;
  if(Math.abs(w-lastW)>.005){
   lastW=w;
   for(let i=0;i<glowRegs.length;i++)glowRegs[i].mat.emissiveIntensity=glowRegs[i].base+glowRegs[i].night*w;
   mWarmGlass.opacity=.48+.34*w;
   mCoolGlass.opacity=.56+.28*w;
   if(nightPoolMat)nightPoolMat.opacity=w*.72;
   if(nightHaloMat)nightHaloMat.uniforms.uNight.value=w;
   if(nightGlowMesh)nightGlowMesh.visible=w>.015;
  }
  const t=(typeof performance!=='undefined'?performance.now():Date.now())*.001;
  if(nightHaloMat&&nightHaloMat.uniforms)nightHaloMat.uniforms.uTime.value=t;
  if(animParts.length){
   for(let i=0;i<animParts.length;i++){
    const a=animParts[i];
    if(a.kind==='spin')a.obj.rotation.y=t*a.spd;
    else if(a.kind==='vane')a.obj.rotation.y=a.base+Math.sin(t*.48)*a.amp;
    else if(a.kind==='dial')a.obj.rotation.z=-t*a.spd;
    else if(a.kind==='shimmer'&&a.obj.material)a.obj.material.opacity=a.base+Math.sin(t*2.1)*a.amp;
   }
  }
 };
 loreGrp.add(watcher);

 const loreHash=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453123;return v-Math.floor(v)};
 const colorLin=(r,g,b)=>typeof lin==='function'?lin(r,g,b):new THREE.Color(r,g,b);
 const makeCanvas=(w,h,draw)=>{
  if(typeof canvasTex==='function'){const t=canvasTex(w,h,draw);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return trackTex(t)}
  return null;
 };

 const groundAt=(x,z,hint)=>{
  if(typeof ground==='function'){const gy=ground(x,z,hint);if(Number.isFinite(gy))return gy}
  if(typeof hAt==='function'){const hy=hAt(x,z);if(Number.isFinite(hy))return hy}
  return 4;
 };
 const isBlockedAt=(x,y,z)=>typeof blocked==='function'?!!blocked(x,y,z,false):false;
 const nearLadder=(x,z,rad=1.9)=>{
  if(typeof LADDERS==='undefined'||!Array.isArray(LADDERS))return false;
  for(let i=0;i<LADDERS.length;i++){
   const l=LADDERS[i];
   if(Math.hypot(x-l.x,z-l.z)<rad||Math.hypot(x-l.climbX,z-l.climbZ)<rad)return true;
  }
  return false;
 };
 const addSolidBox=(x,y,z,sx,sy,sz,tag)=>{
  if(typeof window!=='undefined'&&typeof window.__boisAddBlockBox==='function'){
   window.__boisAddBlockBox(x-sx*.5,x+sx*.5,y-sy*.5,y+sy*.5,z-sz*.5,z+sz*.5,tag);
  }
 };

 // --- Materiales compartidos ---
 const mShutter=trackMat(new THREE.MeshStandardMaterial({color:colorLin(1,1,1),roughness:.82,metalness:.04}));
 const mPlanterWood=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.38,.23,.13),roughness:.84}));
 const mFoliage=trackMat(new THREE.MeshStandardMaterial({color:colorLin(1,1,1),roughness:.92}));
 const mCurtain=trackMat(regGlow(new THREE.MeshStandardMaterial({color:colorLin(.90,.84,.72),emissive:new THREE.Color(1,.78,.44),roughness:.92}),.04,1.75));
 const mCanopyRoof=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.28,.19,.13),roughness:.86}));
 const mMailboxBody=trackMat(new THREE.MeshStandardMaterial({color:colorLin(1,1,1),roughness:.48,metalness:.42}));
 const mMailboxFlag=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.78,.16,.14),roughness:.55}));
 const mSlateCap=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.22,.24,.26),roughness:.85}));
 const mFluePot=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.62,.28,.20),roughness:.82}));
 const mFirewood=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.48,.31,.18),roughness:.94}));
 const mSteelDark=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.14,.17,.21),roughness:.44,metalness:.62}));
 const mSteelLight=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.74,.77,.80),roughness:.36,metalness:.68}));
 const mWoodWarm=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.44,.25,.13),roughness:.76}));
 const mWoodDark=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.25,.15,.09),roughness:.80}));
 const mBrickOven=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.54,.19,.14),roughness:.88}));
 const mSoot=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.10,.09,.09),roughness:.95}));
 const mEmberGlow=trackMat(regGlow(new THREE.MeshStandardMaterial({color:colorLin(.95,.32,.08),emissive:new THREE.Color(1,.36,.08),roughness:.60}),.40,3.20));
 const mWarmGlass=trackMat(regGlow(new THREE.MeshStandardMaterial({color:colorLin(.18,.26,.34),emissive:new THREE.Color(1,.76,.40),roughness:.14,metalness:.42,transparent:true,opacity:.48,side:THREE.DoubleSide}),.05,2.75));
 const mCoolGlass=trackMat(regGlow(new THREE.MeshStandardMaterial({color:colorLin(.76,.88,.92),emissive:new THREE.Color(.72,.96,.95),roughness:.16,metalness:.28,transparent:true,opacity:.56,side:THREE.DoubleSide}),.04,2.25));
 const mShelterGlass=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.68,.80,.88),roughness:.12,metalness:.36,transparent:true,opacity:.42,side:THREE.DoubleSide}));
 const mLampWarm=trackMat(regGlow(new THREE.MeshStandardMaterial({color:colorLin(1,.95,.84),emissive:new THREE.Color(1,.78,.42),roughness:.25}),.18,3.80));
 const mLampClin=trackMat(regGlow(new THREE.MeshStandardMaterial({color:colorLin(.94,.99,1),emissive:new THREE.Color(.82,.96,1),roughness:.22}),.15,3.20));
 const mWhiteClean=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.90,.92,.93),roughness:.58,metalness:.06}));
 const mTealClin=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.09,.44,.40),roughness:.58}));
 const mRedAccent=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.76,.16,.15),roughness:.55}));
 const mCrateWood=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.62,.46,.28),roughness:.88}));
 const mCanvasCream=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.88,.84,.74),roughness:.88}));
 const mSafetyYel=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.92,.68,.12),roughness:.46}));
 const mBlueDrum=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.14,.32,.56),roughness:.48,metalness:.35}));
 const mLeather=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.36,.20,.12),roughness:.74}));
 const mBrass=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.78,.60,.26),roughness:.28,metalness:.80}));
 const mPoolTile=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.88,.93,.94),roughness:.28,metalness:.08}));
 const mBuoyGreen=trackMat(regGlow(new THREE.MeshStandardMaterial({color:colorLin(.14,.62,.36),emissive:new THREE.Color(.18,.95,.46),roughness:.35}),.22,1.65));
 const mBuoyRed=trackMat(regGlow(new THREE.MeshStandardMaterial({color:colorLin(.74,.18,.16),emissive:new THREE.Color(1,.24,.18),roughness:.35}),.22,1.65));

 // --- Texturas procedurales específicas del lore ---
 const texAwningPizza=makeCanvas(256,128,(x,w,h)=>{
  for(let i=0;i<8;i++){x.fillStyle=i%2?'#f1e5cd':'#a62620';x.fillRect(i*w/8,0,w/8+1,h)}
  x.fillStyle='rgba(0,0,0,.16)';x.fillRect(0,h-14,w,14);
 });
 const mAwningPizza=trackMat(new THREE.MeshStandardMaterial({map:texAwningPizza,roughness:.82,side:THREE.DoubleSide}));

 const texAwningCafe=makeCanvas(256,128,(x,w,h)=>{
  for(let i=0;i<8;i++){x.fillStyle=i%2?'#efe4ce':'#224a36';x.fillRect(i*w/8,0,w/8+1,h)}
  x.fillStyle='rgba(0,0,0,.15)';x.fillRect(0,h-12,w,12);
 });
 const mAwningCafe=trackMat(new THREE.MeshStandardMaterial({map:texAwningCafe,roughness:.84,side:THREE.DoubleSide}));

 const texCheckCloth=makeCanvas(128,128,(x,w,h)=>{
  x.fillStyle='#f4ebd8';x.fillRect(0,0,w,h);
  x.fillStyle='#b62c25';
  for(let r=0;r<8;r++)for(let c=0;c<8;c++)if((r+c)%2)x.fillRect(c*16,r*16,16,16);
  x.fillStyle='rgba(182,44,37,.45)';
  for(let r=0;r<8;r++)x.fillRect(0,r*16,w,16);
  for(let c=0;c<8;c++)if(c%2)x.fillRect(c*16,0,16,h);
 });
 const mCheckCloth=trackMat(new THREE.MeshStandardMaterial({map:texCheckCloth,roughness:.88}));

 const texPizzaBox=makeCanvas(128,128,(x,w,h)=>{
  x.fillStyle='#cfa978';x.fillRect(0,0,w,h);
  x.strokeStyle='#9b251c';x.lineWidth=4;x.strokeRect(8,8,w-16,h-16);
  x.fillStyle='#9b251c';x.font='bold 18px sans-serif';x.textAlign='center';
  x.fillText('PIZZERÍA',w/2,44);x.fillText('BOIS.IO',w/2,68);
  x.font='12px sans-serif';x.fillStyle='#3d2415';x.fillText('HORNO A LEÑA',w/2,94);
 });
 const mPizzaBox=trackMat(new THREE.MeshStandardMaterial({map:texPizzaBox,roughness:.86}));

 const texPizzaMenu=makeCanvas(512,320,(x,w,h)=>{
  x.fillStyle='#1b221e';x.fillRect(0,0,w,h);
  x.strokeStyle='#b98548';x.lineWidth=14;x.strokeRect(7,7,w-14,h-14);
  x.fillStyle='#f4d484';x.font='bold 34px Georgia,serif';x.textAlign='center';
  x.fillText('MENÚ · PIZZERÍA BOIS',w/2,58);
  x.fillStyle='#e8e2d2';x.font='22px Georgia,serif';x.textAlign='left';
  x.fillText('Margarita clásica (albahaca)',44,116);
  x.fillText('Funghi del bosque y queso',44,154);
  x.fillText('Prosciutto & masa madre',44,192);
  x.fillText('Calzone al horno de leña',44,230);
  x.fillStyle='#e58b72';x.font='bold 20px sans-serif';x.textAlign='center';
  x.fillText('— CERRADO POR TEMPORADA (OCT. 2025) —',w/2,280);
 });
 const mPizzaMenu=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texPizzaMenu,emissiveMap:texPizzaMenu,emissive:new THREE.Color(0xffffff),roughness:.75}),.06,.45));

 const texMedChart=makeCanvas(256,384,(x,w,h)=>{
  x.fillStyle='#f4f8f7';x.fillRect(0,0,w,h);
  x.strokeStyle='#0e7c7b';x.lineWidth=8;x.strokeRect(4,4,w-8,h-8);
  x.fillStyle='#d62828';x.fillRect(w/2-12,24,24,60);x.fillRect(w/2-30,42,60,24);
  x.fillStyle='#102e30';x.textAlign='center';
  x.font='bold 24px sans-serif';x.fillText('PRIMEROS AUXILIOS',w/2,116);
  x.font='bold 42px monospace';x.fillText('E',w/2,168);
  x.font='bold 28px monospace';x.fillText('F  P',w/2,212);
  x.font='bold 20px monospace';x.fillText('T  O  Z',w/2,248);
  x.font='bold 15px monospace';x.fillText('L  P  E  D',w/2,280);
  x.fillStyle='#0e7c7b';x.font='14px sans-serif';x.fillText('Dra. Valeria · Turno cerrado',w/2,344);
 });
 const mMedChart=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texMedChart,emissiveMap:texMedChart,emissive:new THREE.Color(0xffffff),roughness:.68}),.05,.38));

 const texMedLedger=makeCanvas(256,192,(x,w,h)=>{
  x.fillStyle='#ede5d4';x.fillRect(0,0,w,h);
  x.strokeStyle='#7a6a52';x.lineWidth=6;x.strokeRect(3,3,w-6,h-6);
  x.fillStyle='#5c5042';x.fillRect(w/2-2,6,4,h-12);
  x.fillStyle='#1b3a3c';x.font='bold 16px Georgia,serif';x.fillText('REGISTRO CLÍNICO',18,34);
  x.fillStyle='#3a3a38';x.font='12px monospace';
  x.fillText('24 Oct · Revisión isla',18,64);
  x.fillText('27 Oct · Botiquín OK',18,88);
  x.fillText('Dra. Valeria —',18,128);
  x.fillText('Traslado a Nivel 37',142,58);
  x.fillText('Sin incidencias.',142,84);
 });
 const mMedLedger=trackMat(new THREE.MeshStandardMaterial({map:texMedLedger,roughness:.88}));

 const texCafeMenu=makeCanvas(512,320,(x,w,h)=>{
  x.fillStyle='#241c16';x.fillRect(0,0,w,h);
  x.strokeStyle='#d6ab6d';x.lineWidth=12;x.strokeRect(6,6,w-12,h-12);
  x.fillStyle='#ffe4b2';x.font='bold 34px Georgia,serif';x.textAlign='center';
  x.fillText('CAFÉ · POSADA BOIS',w/2,58);
  x.fillStyle='#e6dccb';x.font='22px Georgia,serif';x.textAlign='left';
  x.fillText('Espresso de la costa · Americano',44,118);
  x.fillText('Té de aguja de pino y miel',44,158);
  x.fillText('Pan dulce tibio de manzana',44,198);
  x.fillStyle='#d6ab6d';x.font='italic 21px Georgia,serif';x.textAlign='center';
  x.fillText('«Pase, siéntese y mire la lluvia»',w/2,268);
 });
 const mCafeMenu=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texCafeMenu,emissiveMap:texCafeMenu,emissive:new THREE.Color(0xffffff),roughness:.76}),.06,.42));

 const texSupplyNotice=makeCanvas(384,256,(x,w,h)=>{
  x.fillStyle='#1b2734';x.fillRect(0,0,w,h);
  x.strokeStyle='#e09f3e';x.lineWidth=10;x.strokeRect(5,5,w-10,h-10);
  x.fillStyle='#e09f3e';x.font='bold 30px sans-serif';x.textAlign='center';
  x.fillText('INVENTARIO · SUMINISTROS',w/2,56);
  x.fillStyle='#e6edf2';x.font='20px monospace';x.textAlign='left';
  x.fillText('[x] Faroles y pilas · OK',36,112);
  x.fillText('[x] Cuerdas de muelle · OK',36,148);
  x.fillText('[ ] Relevo barcaza · 17:00',36,184);
 });
 const mSupplyNotice=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texSupplyNotice,emissiveMap:texSupplyNotice,emissive:new THREE.Color(0xffffff),roughness:.64}),.05,.40));

 const texPizzaArt=makeCanvas(384,256,(x,w,h)=>{
  x.fillStyle='#2b1b14';x.fillRect(0,0,w,h);
  x.strokeStyle='#d6ab6d';x.lineWidth=10;x.strokeRect(8,8,w-16,h-16);
  x.fillStyle='#f4e8d2';x.fillRect(24,24,w-48,h-48);
  x.fillStyle='#a62620';x.beginPath();x.arc(w/2,h/2-8,54,0,Math.PI*2);x.fill();
  x.fillStyle='#e8b856';x.beginPath();x.arc(w/2,h/2-8,44,0,Math.PI*2);x.fill();
  x.fillStyle='#a62620';
  for(const [px,py] of [[-18,-14],[16,-18],[2,12],[-16,14],[20,8]]){x.beginPath();x.arc(w/2+px,h/2-8+py,7,0,Math.PI*2);x.fill();}
  x.fillStyle='#243b2a';x.font='bold 22px Georgia,serif';x.textAlign='center';
  x.fillText('MASA MADRE · HORNO DE LEÑA',w/2,h-36);
 });
 const mPizzaArt=trackMat(new THREE.MeshStandardMaterial({map:texPizzaArt,roughness:.74}));

 const texXrayScreen=makeCanvas(256,256,(x,w,h)=>{
  x.fillStyle='#0a1b24';x.fillRect(0,0,w,h);
  x.strokeStyle='#88dce6';x.lineWidth=8;x.strokeRect(6,6,w-12,h-12);
  x.strokeStyle='rgba(195,242,250,.72)';x.lineWidth=6;
  x.beginPath();x.moveTo(w/2,38);x.lineTo(w/2,208);x.stroke();
  for(let r=0;r<5;r++){
   const y=62+r*26,hw=58-r*4;
   x.beginPath();
   for(let s=0;s<=8;s++){
    const ang=Math.PI*.12+s*(Math.PI*.76/8);
    const px=w/2+Math.cos(ang)*hw,py=y+Math.sin(ang)*12;
    if(s===0)x.moveTo(px,py);else x.lineTo(px,py);
   }
   x.stroke();
  }
  x.fillStyle='#9ef0f8';x.font='bold 14px monospace';x.textAlign='center';
  x.fillText('RX · ARCHIVO CLÍNICO',w/2,236);
 });
 const mXrayScreen=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texXrayScreen,emissiveMap:texXrayScreen,emissive:new THREE.Color(0xffffff),roughness:.28}),.22,1.15));

 const texClinicBoard=makeCanvas(384,256,(x,w,h)=>{
  x.fillStyle='#f1f6f5';x.fillRect(0,0,w,h);
  x.strokeStyle='#0e7c7b';x.lineWidth=10;x.strokeRect(6,6,w-12,h-12);
  x.fillStyle='#0e7c7b';x.fillRect(14,14,w-28,46);
  x.fillStyle='#ffffff';x.font='bold 22px sans-serif';x.textAlign='center';
  x.fillText('ENFERMERÍA · SECTOR ISLA BOIS',w/2,44);
  x.fillStyle='#1b3a3c';x.font='17px monospace';x.textAlign='left';
  x.fillText('• Botiquín y suero: ESTANTE OESTE',28,96);
  x.fillText('• Guardias nocturnas: DRA. VALERIA',28,132);
  x.fillText('• Evacuación: MUELLE SUR / HANGAR',28,168);
  x.fillStyle='#c92622';x.font='bold 16px sans-serif';
  x.fillText('EMERGENCIAS · CANAL 29.0 MHz',28,214);
 });
 const mClinicBoard=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texClinicBoard,emissiveMap:texClinicBoard,emissive:new THREE.Color(0xffffff),roughness:.64}),.05,.38));

 const texCafePoster=makeCanvas(256,320,(x,w,h)=>{
  x.fillStyle='#241912';x.fillRect(0,0,w,h);
  x.strokeStyle='#d6ab6d';x.lineWidth=10;x.strokeRect(6,6,w-12,h-12);
  x.fillStyle='#f2e4ca';x.fillRect(22,22,w-44,h-44);
  x.fillStyle='#3b2416';x.beginPath();x.arc(w/2,124,42,0,Math.PI);x.fill();
  x.strokeStyle='#3b2416';x.lineWidth=6;x.beginPath();x.arc(w/2+42,138,14,-Math.PI*.5,Math.PI*.5);x.stroke();
  x.fillStyle='#a62620';x.font='bold 22px Georgia,serif';x.textAlign='center';
  x.fillText('POSADA BOIS',w/2,216);
  x.fillStyle='#3b2416';x.font='15px Georgia,serif';
  x.fillText('Tueste de Octubre',w/2,248);
  x.fillText('Abierta al refugio',w/2,272);
 });
 const mCafePoster=trackMat(new THREE.MeshStandardMaterial({map:texCafePoster,roughness:.76}));

 const texToolPegboard=makeCanvas(384,224,(x,w,h)=>{
  x.fillStyle='#262b30';x.fillRect(0,0,w,h);
  x.strokeStyle='#6d747b';x.lineWidth=8;x.strokeRect(4,4,w-8,h-8);
  x.fillStyle='#14181b';
  for(let gy=20;gy<h-16;gy+=16)for(let gx=20;gx<w-16;gx+=16)x.fillRect(gx,gy,3,3);
  x.fillStyle='#b8c0c8';
  for(let i=0;i<5;i++){x.fillRect(36+i*68,36,14,96);x.fillRect(28+i*68,36,30,18);}
  x.fillStyle='#e09f3e';x.fillRect(42,154,88,36);x.fillStyle='#a62620';x.fillRect(164,154,96,36);
  x.fillStyle='#2b6b74';x.fillRect(288,154,62,36);
 });
 const mToolPegboard=trackMat(new THREE.MeshStandardMaterial({map:texToolPegboard,roughness:.62,metalness:.36}));

 const texBusMap=makeCanvas(640,320,(x,w,h)=>{
  x.fillStyle='#f6f1e4';x.fillRect(0,0,w,h);
  x.fillStyle='#7e1f1c';x.fillRect(0,0,w,58);
  x.fillStyle='#ffffff';x.font='bold 28px sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText('PARADA · RUTA CIRCULAR BOIS.IO',w/2,29);
  x.strokeStyle='#1d4e56';x.lineWidth=8;
  x.beginPath();x.moveTo(74,162);x.lineTo(234,126);x.lineTo(404,174);x.lineTo(566,136);x.stroke();
  [[74,162,'Pueblo SO'],[234,126,'Centro'],[404,174,'Pueblo NE'],[566,136,'Playa']].forEach(([px,py,lb])=>{
   x.fillStyle='#ffffff';x.beginPath();x.arc(px,py,14,0,Math.PI*2);x.fill();
   x.fillStyle='#c92622';x.beginPath();x.arc(px,py,10,0,Math.PI*2);x.fill();
   x.fillStyle='#131a1d';x.font='bold 21px sans-serif';x.fillText(lb,px,py+34);
  });
  x.fillStyle='#2b3033';x.font='bold 20px sans-serif';
  x.fillText('Última barcaza al muelle: 17:00 · Servicio en pausa',w/2,282);
 });
 const mBusMap=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texBusMap,emissiveMap:texBusMap,emissive:new THREE.Color(0xffffff),roughness:.72}),.03,.85));

 const texHangarCrate=makeCanvas(256,256,(x,w,h)=>{
  x.fillStyle='#a8804e';x.fillRect(0,0,w,h);
  x.strokeStyle='#5a4021';x.lineWidth=14;x.strokeRect(7,7,w-14,h-14);
  x.fillStyle='#1c2623';x.font='bold 24px monospace';x.textAlign='center';
  x.fillText('LOTE #37',w/2,84);
  x.font='bold 18px sans-serif';x.fillText('AZULEJO BLANCO',w/2,124);
  x.fillText('GALERÍA LAGO',w/2,154);
  x.fillStyle='#b83228';x.font='bold 17px monospace';x.fillText('TRASLADO COMPLETO',w/2,198);
 });
 const mHangarCrate=trackMat(new THREE.MeshStandardMaterial({map:texHangarCrate,roughness:.86}));

 const texFloorPlank=makeCanvas(256,256,(x,w,h)=>{
  x.fillStyle='#6c472b';x.fillRect(0,0,w,h);
  for(let r=0;r<8;r++){
   const y=r*(h/8);
   x.fillStyle=r%2?'#764f31':'#654126';
   x.fillRect(0,y+2,w,h/8-3);
   x.fillStyle='rgba(36,20,10,.32)';
   x.fillRect(0,y,w,2);
   x.fillRect(((r*97)%w),y,2,h/8);
  }
 });
 const mFloorPlank=trackMat(new THREE.MeshStandardMaterial({map:texFloorPlank,roughness:.80,metalness:.03}));
 if(texFloorPlank){texFloorPlank.wrapS=texFloorPlank.wrapT=THREE.RepeatWrapping;texFloorPlank.repeat.set(4,3);texFloorPlank.needsUpdate=true}

 const texCrtScreen=makeCanvas(128,128,(x,w,h)=>{
  x.fillStyle='#081c22';x.fillRect(0,0,w,h);
  x.strokeStyle='#194e5a';x.lineWidth=2;
  for(let g=24;g<w;g+=24){x.beginPath();x.moveTo(g,8);x.lineTo(g,h-8);x.stroke()}
  x.strokeStyle='#6be8f2';x.lineWidth=3;x.beginPath();
  for(let i=8;i<=w-8;i+=6){const yy=h*.52+Math.sin(i*.18)*18+Math.cos(i*.07)*8;if(i===8)x.moveTo(i,yy);else x.lineTo(i,yy)}
  x.stroke();
  x.fillStyle='#ffd27a';x.font='bold 14px monospace';x.fillText('29.0 MHz',12,24);
  x.fillStyle='#9eeaf2';x.font='11px monospace';x.fillText('BOIS · LOG',12,h-14);
 });
 const mCrtScreen=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texCrtScreen,emissiveMap:texCrtScreen,emissive:new THREE.Color(0xffffff),roughness:.24}),.24,1.35));

 const texHangarSeal=makeCanvas(512,128,(x,w,h)=>{
  x.fillStyle='#1f2622';x.fillRect(0,0,w,h);
  x.fillStyle='#f2be38';
  for(let i=0;i<16;i+=2)x.fillRect(i*32,0,32,16),x.fillRect(i*32,h-16,32,16);
  x.strokeStyle='#f2be38';x.lineWidth=4;x.strokeRect(8,18,w-16,h-36);
  x.fillStyle='#f6f2e8';x.font='bold 24px monospace';x.textAlign='center';
  x.fillText('ACCESO DE SERVICIO SELLADO · NOV. 2025',w/2,58);
  x.fillStyle='#9cdbb3';x.font='16px sans-serif';
  x.fillText('LOTE #37 TRANSFERIDO AL SUBSUELO DEL LAGO',w/2,92);
 });
 const mHangarSeal=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texHangarSeal,emissiveMap:texHangarSeal,emissive:new THREE.Color(0xffffff),roughness:.58}),.08,.48));

 const texHangarPlan=makeCanvas(384,256,(x,w,h)=>{
  x.fillStyle='#162a3d';x.fillRect(0,0,w,h);
  x.strokeStyle='#8ad8ec';x.lineWidth=6;x.strokeRect(10,10,w-20,h-20);
  x.fillStyle='rgba(138,216,236,.18)';
  for(let gx=32;gx<w-24;gx+=32)x.fillRect(gx,24,1,h-48);
  for(let gy=32;gy<h-24;gy+=32)x.fillRect(24,gy,w-48,1);
  x.strokeStyle='#ffffff';x.lineWidth=3;
  x.strokeRect(56,64,120,86);x.strokeRect(210,74,110,66);
  x.fillStyle='#ffe89c';x.font='bold 18px monospace';x.textAlign='left';
  x.fillText('GALERÍA NIVEL 37 · LOTE #37',24,38);
  x.fillStyle='#e8f4f8';x.font='14px monospace';
  x.fillText('Azulejo blanco: ENTREGADO',24,186);
  x.fillStyle='#ff9f80';
  x.fillText('Nota lápiz: "Tren dic. no figura en planos"',24,218);
 });
 const mHangarPlan=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texHangarPlan,emissiveMap:texHangarPlan,emissive:new THREE.Color(0xffffff),roughness:.62}),.06,.40));

 const texPlazaDial=makeCanvas(256,256,(x,w,h)=>{
  x.fillStyle='#131d25';x.fillRect(0,0,w,h);
  x.strokeStyle='#c99a54';x.lineWidth=10;x.strokeRect(6,6,w-12,h-12);
  x.strokeStyle='#8be6f5';x.lineWidth=4;x.beginPath();x.arc(w/2,h/2,88,0,Math.PI*2);x.stroke();
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   x.strokeStyle=i%3===0?'#ffd166':'#8be6f5';x.lineWidth=i%3===0?4:2;
   x.beginPath();x.moveTo(w/2+Math.cos(a)*70,h/2+Math.sin(a)*70);x.lineTo(w/2+Math.cos(a)*86,h/2+Math.sin(a)*86);x.stroke();
  }
  x.fillStyle='#f4ead4';x.font='bold 18px sans-serif';x.textAlign='center';
  x.fillText('CALIBRACIÓN',w/2,102);
  x.fillStyle='#8be6f5';x.font='bold 20px monospace';
  x.fillText('FREC. 29 MHz',w/2,134);
  x.fillStyle='#ffd166';x.font='13px monospace';
  x.fillText('RELOJ DE TORRES',w/2,168);
 });
 const mPlazaDial=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texPlazaDial,emissiveMap:texPlazaDial,emissive:new THREE.Color(0xffffff),roughness:.45}),.10,.65));

 const texPierSign=makeCanvas(384,192,(x,w,h)=>{
  x.fillStyle='#241a12';x.fillRect(0,0,w,h);
  x.strokeStyle='#d6ab6d';x.lineWidth=8;x.strokeRect(8,8,w-16,h-16);
  x.fillStyle='#ffe8bd';x.font='bold 30px Georgia,serif';x.textAlign='center';
  x.fillText('MUELLE SUR',w/2,64);
  x.fillStyle='#f2be38';x.font='bold 22px monospace';
  x.fillText('ÚLTIMA BARCAZA · 17:00',w/2,114);
  x.fillStyle='#9cdbb3';x.font='16px sans-serif';
  x.fillText('Boyas encendidas en el canal',w/2,154);
 });
 const mPierSign=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texPierSign,emissiveMap:texPierSign,emissive:new THREE.Color(0xffffff),roughness:.76}),.06,.42));

 const texBridgePlaque=makeCanvas(384,192,(x,w,h)=>{
  x.fillStyle='#1d252b';x.fillRect(0,0,w,h);
  x.strokeStyle='#c99a54';x.lineWidth=10;x.strokeRect(8,8,w-16,h-16);
  x.fillStyle='#f2e8d2';x.font='bold 26px Georgia,serif';x.textAlign='center';
  x.fillText('PUENTE DE LA SALIDA',w/2,68);
  x.fillStyle='#ffd166';x.font='bold 22px monospace';
  x.fillText('KM 0.5 · CIRCUITO FAROLAS',w/2,118);
  x.fillStyle='#a8d8e4';x.font='16px sans-serif';
  x.fillText('Enlace Norte–Sur · Bois.io',w/2,154);
 });
 const mBridgePlaque=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texBridgePlaque,emissiveMap:texBridgePlaque,emissive:new THREE.Color(0xffffff),roughness:.60}),.06,.45));

 const texTireTrack=makeCanvas(128,256,(x,w,h)=>{
  x.clearRect(0,0,w,h);
  x.fillStyle='rgba(88,68,44,.42)';
  x.fillRect(14,0,26,h);x.fillRect(w-40,0,26,h);
  x.fillStyle='rgba(62,48,30,.36)';
  for(let y=0;y<h;y+=16){
   x.fillRect(16,y,22,7);x.fillRect(w-38,y+4,22,7);
  }
 });
 const mTireTrack=trackMat(new THREE.MeshStandardMaterial({map:texTireTrack,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,roughness:.96}));

 const texPoolWall=makeCanvas(256,256,(x,w,h)=>{
  x.fillStyle='#b8c9cb';x.fillRect(0,0,w,h);
  const n=8,st=w/n;
  for(let iy=0;iy<n;iy++)for(let ix=0;ix<n;ix++){
   const k=.96+loreHash(ix*13+iy*7,5.2)*.05;
   const r=Math.round(238*k),g=Math.round(244*k),b=Math.round(242*k);
   x.fillStyle=`rgb(${r},${g},${b})`;
   x.fillRect(ix*st+2,iy*st+2,st-4,st-4);
  }
 });
 const mPoolWall=trackMat(new THREE.MeshStandardMaterial({map:texPoolWall,roughness:.30,metalness:.06}));

 const texPoolAqua=makeCanvas(256,256,(x,w,h)=>{
  x.fillStyle='#cfedf0';x.fillRect(0,0,w,h);
  const n=8,st=w/n;
  for(let iy=0;iy<n;iy++)for(let ix=0;ix<n;ix++){
   const k=.92+loreHash(ix*17+iy*11,9.1)*.11;
   const r=Math.min(255,Math.round(92*k)),g=Math.min(255,Math.round(202*k)),b=Math.min(255,Math.round(216*k));
   x.fillStyle=`rgb(${r},${g},${b})`;
   x.fillRect(ix*st+2,iy*st+2,st-4,st-4);
  }
 });
 const mPoolAqua=trackMat(new THREE.MeshStandardMaterial({map:texPoolAqua,roughness:.24,metalness:.08}));

 const texPoolHeader=makeCanvas(512,160,(x,w,h)=>{
  x.fillStyle='#0e272e';x.fillRect(0,0,w,h);
  x.strokeStyle='#48c4d3';x.lineWidth=8;x.strokeRect(8,8,w-16,h-16);
  x.strokeStyle='#b89046';x.lineWidth=3;x.strokeRect(18,18,w-36,h-36);
  x.fillStyle='#e9fbfd';x.font='bold 34px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText('GALERÍA DEL LAGO · NIVEL 37',w/2,64);
  x.fillStyle='#8ee5ef';x.font='600 18px monospace';
  x.fillText('ACCESO SUBTERRÁNEO · LOTE #37',w/2,110);
 });
 const mPoolHeader=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texPoolHeader,emissiveMap:texPoolHeader,emissive:new THREE.Color(0xffffff),roughness:.44}),.14,.62));

 const texPoolLakeSign=makeCanvas(384,128,(x,w,h)=>{
  x.fillStyle='#102a31';x.fillRect(0,0,w,h);
  x.strokeStyle='#6be0ec';x.lineWidth=6;x.strokeRect(6,6,w-12,h-12);
  x.fillStyle='#e8fbfd';x.font='bold 26px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText('ENTRADA LAGO · NIVEL 37',w/2,46);
  x.fillStyle='#90dce4';x.font='16px monospace';
  x.fillText('COMPUERTA DE SERVICIO',w/2,86);
 });
 const mPoolLakeSign=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texPoolLakeSign,emissiveMap:texPoolLakeSign,emissive:new THREE.Color(0xffffff),roughness:.45}),.12,.58));

 const mPoolPortalVeil=trackMat(new THREE.MeshBasicMaterial({color:0x7ff2ff,transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
 const mPoolShallowWater=trackMat(new THREE.MeshStandardMaterial({color:colorLin(.18,.78,.86),emissive:new THREE.Color(.08,.36,.42),roughness:.08,metalness:.12,transparent:true,opacity:.68}));
 const texPoolPortalBack=makeCanvas(256,256,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#092730');g.addColorStop(.38,'#155b6c');g.addColorStop(.72,'#3dc9d8');g.addColorStop(1,'#bdf7fb');
  x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=2;
  for(let i=1;i<8;i++){const p=i*(w/8);x.beginPath();x.moveTo(p,0);x.lineTo(p,h);x.stroke();x.beginPath();x.moveTo(0,p);x.lineTo(w,p);x.stroke()}
  const rg=x.createRadialGradient(w/2,h*.56,8,w/2,h*.56,w*.56);
  rg.addColorStop(0,'rgba(225,255,255,.92)');rg.addColorStop(.45,'rgba(105,235,245,.42)');rg.addColorStop(1,'rgba(12,50,62,0)');
  x.fillStyle=rg;x.fillRect(0,0,w,h);
 });
 const mPoolPortalBack=trackMat(regGlow(new THREE.MeshStandardMaterial({map:texPoolPortalBack,emissiveMap:texPoolPortalBack,emissive:new THREE.Color(.85,1,1),roughness:.22}),.58,1.15));
 const mPoolGlowFloor=trackMat(regGlow(new THREE.MeshStandardMaterial({color:colorLin(.28,.86,.94),emissive:new THREE.Color(.32,.92,1),roughness:.20}),.55,.85));

 // ============================================================================
 // 1) 78 CASAS RESIDENCIALES — DETALLES DE VIDA PASADA Y LUCES DE INTERIOR
 // ============================================================================
 {
  const vKey=i=>`${Math.round(pos[i*3]*20)},${Math.round(pos[i*3+1]*20)},${Math.round(pos[i*3+2]*20)}`;
  const rawTris=[];
  for(const G of META.groups){
   if(G.name!=='Gray'&&G.name!=='Tree')continue;
   for(let k=0;k<G.count;k+=3)rawTris.push({g:G.name,a:idx[G.start+k],b:idx[G.start+k+1],c:idx[G.start+k+2]});
  }
  const par=new Int32Array(rawTris.length);for(let i=0;i<rawTris.length;i++)par[i]=i;
  const find=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};
  const vmap=new Map();
  for(let t=0;t<rawTris.length;t++){
   const tr=rawTris[t];
   for(const vi of [tr.a,tr.b,tr.c]){
    const k=vKey(vi),p=vmap.get(k);
    if(p!==undefined){const ra=find(t),rb=find(p);if(ra!==rb)par[ra]=rb}else vmap.set(k,t);
   }
  }
  const comps=new Map();
  for(let t=0;t<rawTris.length;t++){const r=find(t);let c=comps.get(r);if(!c){c=[];comps.set(r,c)}c.push(rawTris[t])}

  const rawHouses=[];
  for(const h0 of comps.values()){
   let h=h0;
   if(h0[0].g==='Tree'){
    const seen=new Set();h=[];
    for(const t of h0){
     const tk=`${Math.round(((pos[t.a*3]+pos[t.b*3]+pos[t.c*3])/3)*100)},${Math.round(((pos[t.a*3+1]+pos[t.b*3+1]+pos[t.c*3+1])/3)*100)},${Math.round(((pos[t.a*3+2]+pos[t.b*3+2]+pos[t.c*3+2])/3)*100)}`;
     if(!seen.has(tk)){seen.add(tk);h.push(t)}
    }
   }
   if(h.length!==118)continue;
   let mnX=1e9,mxX=-1e9,mnY=1e9,mxY=-1e9,mnZ=1e9,mxZ=-1e9;
   for(const t of h)for(const vi of [t.a,t.b,t.c]){
    const vx=pos[vi*3],vy=pos[vi*3+1],vz=pos[vi*3+2];
    if(vx<mnX)mnX=vx;if(vx>mxX)mxX=vx;if(vy<mnY)mnY=vy;if(vy>mxY)mxY=vy;if(vz<mnZ)mnZ=vz;if(vz>mxZ)mxZ=vz;
   }
   if(mxY-mnY<=2.5)continue;
   rawHouses.push({h,g:h[0].g,mnX,mxX,mnY,mxY,mnZ,mxZ,cx:(mnX+mxX)*.5,cz:(mnZ+mxZ)*.5});
  }
  // Deduplicación idéntica a 04-buildings.js sobre el grupo Tree
  const houses=rawHouses.filter(it=>!(it.g==='Tree'&&rawHouses.some(o=>o!==it&&o.g==='Tree'&&Math.hypot(o.cx-it.cx,o.cz-it.cz)<.2&&o.mxY>it.mxY+.1)));

  const shutterMats=[],shutterCols=[];
  const planterMats=[],foliageMats=[],foliageCols=[];
  const curtainMats=[],canopyMats=[],bracketMats=[];
  const mailPostMats=[],mailBoxMats=[],mailBoxCols=[],mailFlagMats=[];
  const capMats=[],flueMats=[];
  const benchSeatMats=[],benchLegMats=[],firewoodMats=[];
  const floorDeckMats=[],houseTrimDarkMats=[],extUnitMats=[],extCrateMats=[];
  const bedFrameMats=[],bedMattressMats=[],bedPillowMats=[],bedBlanketMats=[],bedBlanketCols=[];
  const nightStandMats=[],deskTopMats=[],deskLegMats=[],monitorBodyMats=[],monitorScreenMats=[];
  const radioBodyMats=[],radioDialMats=[],radioAntMats=[],shelfWoodMats=[],bookMats=[],bookCols=[];
  const counterBaseMats=[],counterTopMats=[],stoveMats=[],kettleMats=[],fridgeBodyMats=[],fridgeHandleMats=[];
  const lockerMats=[],trunkMats=[],sofaFrameMats=[],sofaCushionMats=[],sofaCushionCols=[];
  const pendantCordMats=[],pendantCapMats=[],pendantShadeMats=[],mugMats=[];
  const rugMats=[],rugCols=[],tableTopMats=[],tableLegMats=[],chairSeatMats=[],chairBackMats=[],inLampBaseMats=[],inLampShadeMats=[],inCupMats=[];

  const shutterPalette=[[0.23,0.34,0.42],[0.24,0.36,0.28],[0.48,0.20,0.16],[0.42,0.27,0.15],[0.54,0.45,0.31]];
  const mailboxPalette=[[0.20,0.24,0.28],[0.18,0.36,0.48],[0.52,0.22,0.18],[0.28,0.38,0.28]];
  const foliagePalette=[[0.20,0.40,0.16],[0.26,0.44,0.18],[0.52,0.34,0.16],[0.44,0.24,0.18]];
  const rugPalette=[[0.56,0.24,0.20],[0.22,0.38,0.34],[0.54,0.42,0.24],[0.28,0.32,0.46]];
  const bookPalette=[[0.58,0.20,0.17],[0.18,0.38,0.42],[0.62,0.48,0.22],[0.26,0.34,0.24],[0.30,0.34,0.48],[0.76,0.70,0.58]];

  const dummy=new THREE.Object3D();
  for(let hi=0;hi<houses.length;hi++){
   const H=houses[hi],h=H.h;
   let doorRect=null,doorSign=1;
   const hCol=shutterPalette[Math.floor(loreHash(hi,1.7)*shutterPalette.length)];
   const mbCol=mailboxPalette[Math.floor(loreHash(hi,3.9)*mailboxPalette.length)];
   const flCol=foliagePalette[Math.floor(loreHash(hi,6.3)*foliagePalette.length)];
   const hGlow=loreHash(hi,31.3)<.5?[1,.74,.36]:[1,.80,.46];
   addNightHalo(H.cx,H.mnY+2.35,H.cz,hGlow,13.5,hi*1.37);

   // Sombrerete y caño cerámico en cada chimenea
   dummy.position.set(H.cx,H.mxY+3.04,H.cz);dummy.rotation.set(0,0,0);dummy.scale.set(.82,.10,.82);dummy.updateMatrix();
   capMats.push(dummy.matrix.clone());
   dummy.position.set(H.cx,H.mxY+3.22,H.cz);dummy.scale.set(.26,.34,.26);dummy.updateMatrix();
   flueMats.push(dummy.matrix.clone());

   const htris=[];
   for(const t of h){
    const ny=(nrm[t.a*3+1]+nrm[t.b*3+1]+nrm[t.c*3+1])/381;
    const y=(pos[t.a*3+1]+pos[t.b*3+1]+pos[t.c*3+1])/3;
    if(Math.abs(ny)>.85&&y>H.mnY+.1&&y<H.mxY-.1)htris.push({t,ny,y});
   }
   const hp=new Int32Array(htris.length);for(let i=0;i<htris.length;i++)hp[i]=i;
   const hf=x=>{while(hp[x]!==x){hp[x]=hp[hp[x]];x=hp[x]}return x};
   const hmap=new Map();
   for(let i=0;i<htris.length;i++){
    const {t,ny}=htris[i],dir=ny>0?'U':'D';
    for(const vi of [t.a,t.b,t.c]){
     const k=`${dir}_${vKey(vi)}`,p=hmap.get(k);
     if(p!==undefined){const ra=hf(i),rb=hf(p);if(ra!==rb)hp[ra]=rb}else hmap.set(k,i);
    }
   }
   const qMap=new Map();
   for(let i=0;i<htris.length;i++){
    const r=hf(i);let q=qMap.get(r);if(!q){q={up:htris[i].ny>0,pts:[]};qMap.set(r,q)}
    for(const vi of [htris[i].t.a,htris[i].t.b,htris[i].t.c])q.pts.push([pos[vi*3],pos[vi*3+1],pos[vi*3+2]]);
   }
   const rects=[];
   for(const q of qMap.values()){
    const u=[];for(const p of q.pts)if(!u.some(e=>Math.hypot(e[0]-p[0],e[2]-p[2])<.02))u.push(p);
    let sx=0,sy=0,sz=0;for(const p of u){sx+=p[0];sy+=p[1];sz+=p[2]}
    const rcx=sx/u.length,rcz=sz/u.length;
    u.sort((a,b)=>Math.atan2(a[2]-rcz,a[0]-rcx)-Math.atan2(b[2]-rcz,b[0]-rcx));
    let bestD=0,ux=1,uz=0;
    for(let i=0;i<u.length;i++){
     const p0=u[i],p1=u[(i+1)%u.length],dx=p1[0]-p0[0],dz=p1[2]-p0[2],d=Math.hypot(dx,dz);
     if(d>bestD){bestD=d;ux=dx/d;uz=dz/d}
    }
    rects.push({up:q.up,x:rcx,y:sy/u.length,z:rcz,w:bestD,ang:Math.atan2(-uz,ux)});
   }

   for(const dn of rects){
    if(dn.up)continue;
    const sill=rects.find(u=>u.up&&Math.hypot(u.x-dn.x,u.z-dn.z)<.28&&dn.y>u.y+.5);
    const nx=Math.sin(dn.ang),nz=Math.cos(dn.ang),tx=Math.cos(dn.ang),tz=-Math.sin(dn.ang);
    const sign=((dn.x-H.cx)*nx+(dn.z-H.cz)*nz)>=0?1:-1;
    const onx=nx*sign,onz=nz*sign;

    if(sill){
     const cy=(sill.y+dn.y)*.5,vh=Math.max(.9,dn.y-sill.y),vw=Math.max(.75,dn.w);
     // Contraventanas laterales exteriores
     for(const side of [-1,1]){
      const sx=dn.x+onx*.155+tx*side*(vw*.5+.18),sz=dn.z+onz*.155+tz*side*(vw*.5+.18);
      dummy.position.set(sx,cy,sz);dummy.rotation.set(0,dn.ang,0);dummy.scale.set(.32,vh*.95,.05);dummy.updateMatrix();
      shutterMats.push(dummy.matrix.clone());shutterCols.push(hCol);
      // Cortinas interiores cálidas
      const cx2=dn.x-onx*.13+tx*side*(vw*.34),cz2=dn.z-onz*.13+tz*side*(vw*.34);
      dummy.position.set(cx2,cy,cz2);dummy.rotation.set(0,dn.ang,0);dummy.scale.set(vw*.24,vh*.88,.04);dummy.updateMatrix();
      curtainMats.push(dummy.matrix.clone());
     }
     // Jardinera bajo alféizar + follaje estacional
     const px=dn.x+onx*.22,pz=dn.z+onz*.22;
     dummy.position.set(px,sill.y+.06,pz);dummy.rotation.set(0,dn.ang,0);dummy.scale.set(vw*.96,.18,.22);dummy.updateMatrix();
     planterMats.push(dummy.matrix.clone());
     dummy.position.set(px,sill.y+.20,pz);dummy.rotation.set(0,dn.ang,0);dummy.scale.set(vw*.88,.16,.20);dummy.updateMatrix();
     foliageMats.push(dummy.matrix.clone());foliageCols.push(flCol);
     // Charco de luz cálida de ventana sobre el césped exterior
     const lwx=dn.x+onx*1.65,lwz=dn.z+onz*1.65,lwy=groundAt(lwx,lwz,H.mnY+.35);
     if(Math.abs(lwy-H.mnY)<1.1)addNightPool(lwx,lwy+.05,lwz,vw*2.8,3.8,dn.ang,hGlow);
    }else if(dn.w<=4.5){
     doorRect=dn;doorSign=sign;
     const vh=Math.max(2.0,dn.y-H.mnY),vw=Math.max(1.1,dn.w);
     // Tejadillo de porche inclinado sobre la puerta + ménsulas laterales
     dummy.position.set(dn.x+onx*.44,H.mnY+vh+.24,dn.z+onz*.44);
     dummy.rotation.set(0,dn.ang,0);
     dummy.rotateX(sign*.18);
     dummy.scale.set(vw+.68,.09,.92);dummy.updateMatrix();
     canopyMats.push(dummy.matrix.clone());
     for(const side of [-1,1]){
      dummy.position.set(dn.x+onx*.34+tx*side*(vw*.5+.14),H.mnY+vh+.04,dn.z+onz*.34+tz*side*(vw*.5+.14));
      dummy.rotation.set(0,dn.ang,0);dummy.scale.set(.09,.38,.58);dummy.updateMatrix();
      bracketMats.push(dummy.matrix.clone());
     }
     const plx=dn.x+onx*.20+tx*(vw*.52),ply=H.mnY+vh-.18,plz=dn.z+onz*.20+tz*(vw*.52);
     addNightHalo(plx,ply,plz,hGlow,6.8,hi*2.1);
     const fdx=dn.x+onx*2.1,fdz=dn.z+onz*2.1,fdy=groundAt(fdx,fdz,H.mnY+.35);
     if(Math.abs(fdy-H.mnY)<1.1)addNightPool(fdx,fdy+.05,fdz,5.4,5.4,dn.ang,hGlow);
     addNightLight(dn.x+onx*1.35,H.mnY+2.45,dn.z+onz*1.35,hGlow,2.8);
     // Buzón de correo al costado del escalón (sin estorbar la entrada)
     const mbSide=loreHash(hi,9.1)<.5?1:-1;
     const mx=dn.x+onx*.62+tx*mbSide*(vw*.68+.16),mz=dn.z+onz*.62+tz*mbSide*(vw*.68+.16);
     dummy.position.set(mx,H.mnY+.50,mz);dummy.rotation.set(0,dn.ang,0);dummy.scale.set(.09,1.00,.09);dummy.updateMatrix();
     mailPostMats.push(dummy.matrix.clone());
     dummy.position.set(mx,H.mnY+1.06,mz);dummy.rotation.set(0,dn.ang,0);dummy.scale.set(.26,.22,.40);dummy.updateMatrix();
     mailBoxMats.push(dummy.matrix.clone());mailBoxCols.push(mbCol);
     dummy.position.set(mx+tx*.145,H.mnY+1.10,mz+tz*.145);dummy.rotation.set(0,dn.ang,0);dummy.scale.set(.02,.14,.05);dummy.updateMatrix();
     mailFlagMats.push(dummy.matrix.clone());

     // Huella habitada al otro lado de la fachada: banca de madera o pila de leña bajo alero
     const propSide=-mbSide;
     const bx=dn.x+onx*.56+tx*propSide*1.85,bz=dn.z+onz*.56+tz*propSide*1.85;
     const bgy=groundAt(bx,bz,H.mnY+.35);
     if(Math.abs(bgy-H.mnY)<.55&&!nearLadder(bx,bz,1.6)){
      if(loreHash(hi,12.7)<.56){
       dummy.position.set(bx,bgy+.42,bz);dummy.rotation.set(0,dn.ang,0);dummy.scale.set(1.26,.07,.44);dummy.updateMatrix();
       benchSeatMats.push(dummy.matrix.clone());
       for(const ls of [-1,1]){
        dummy.position.set(bx+tx*ls*.52,bgy+.21,bz+tz*ls*.52);dummy.rotation.set(0,dn.ang,0);dummy.scale.set(.08,.42,.38);dummy.updateMatrix();
        benchLegMats.push(dummy.matrix.clone());
       }
      }else{
       for(let row=0;row<2;row++)for(let col=-1;col<=1;col++){
        dummy.position.set(bx+tx*col*.24,bgy+.11+row*.19,bz+tz*col*.24);
        dummy.rotation.set(0,dn.ang,0);dummy.scale.set(.20,.17,.48);dummy.updateMatrix();
        firewoodMats.push(dummy.matrix.clone());
       }
      }
     }
    }
   }
   // Vivienda temporal completa de investigadores/técnicos (suelo de duela, cama, escritorio F29, librero, cocineta, nevera y estar)
   {
    const nxD=doorRect?Math.sin(doorRect.ang):0,nzD=doorRect?Math.cos(doorRect.ang):1;
    const onx=nxD*doorSign,onz=nzD*doorSign;
    const ryH=Math.atan2(onx,onz),ux=onz,uz=-onx;
    const mirror=loreHash(hi,13.7)<.5?1:-1;

    // Medir suelo interior (terreno + losa metálica previa) para que la duela de madera quede siempre por encima
    let maxH=H.mnY;
    for(const su of [-2.8,0,2.8])for(const sv of [-2.2,0,2.2]){
     const sxW=H.cx+ux*su+onx*sv,szW=H.cz+uz*su+onz*sv;
     const hy=typeof hAt==='function'?hAt(sxW,szW):H.mnY;
     const gy=typeof ground==='function'?ground(sxW,szW,H.mnY+.40):hy;
     if(Number.isFinite(hy)&&hy>maxH)maxH=hy;
     if(Number.isFinite(gy)&&gy>maxH)maxH=gy;
    }
    const floorY=Math.max(H.mnY+.05,Math.min(H.mnY+.64,maxH+.025));
    const wallH=Math.max(2.8,H.mxY-H.mnY);
    const ceilOff=Math.max(2.65,H.mxY-floorY-.06);

    if(typeof window!=='undefined'&&typeof window.__boisAddWalkBox==='function'){
     const isOrth=Math.abs(Math.sin(ryH*2))<.05;
     const hx=isOrth?(Math.abs(ux)*3.82+Math.abs(onx)*3.16):2.70;
     const hz=isOrth?(Math.abs(uz)*3.82+Math.abs(onz)*3.16):2.70;
     window.__boisAddWalkBox(H.cx-hx,H.cx+hx,H.mnY-.35,floorY,H.cz-hz,H.cz+hz,'house_floor_'+hi);
     if(!isOrth){
      let dk=0;
      for(const su of [-2.4,0,2.4])for(const sv of [-1.75,0,1.75]){
       if(su===0&&sv===0)continue;
       const wx=H.cx+ux*su+onx*sv,wz=H.cz+uz*su+onz*sv;
       window.__boisAddWalkBox(wx-1.18,wx+1.18,H.mnY-.35,floorY,wz-1.18,wz+1.18,'house_deck_'+hi+'_'+(dk++));
      }
     }
    }

    const putLocal=(arr,u,yOff,v,sx,sy,sz,rotY=0,cols,col)=>{
     dummy.position.set(H.cx+ux*u+onx*v,floorY+yOff,H.cz+uz*u+onz*v);
     dummy.rotation.set(0,ryH+rotY,0);
     dummy.scale.set(sx,sy,sz);
     dummy.updateMatrix();
     arr.push(dummy.matrix.clone());
     if(cols&&col)cols.push(col);
    };

    // 1) Estructura de la casa: duela interior, zócalos, vigas de techo, postes esquineros exteriores y equipo técnico exterior
    putLocal(floorDeckMats,0,-.32,0,7.92,.64,6.56,0);
    for(const cu of [-4.22,4.22])for(const cv of [-3.54,3.54]){
     dummy.position.set(H.cx+ux*cu+onx*cv,H.mnY+wallH*.5,H.cz+uz*cu+onz*cv);
     dummy.rotation.set(0,ryH,0);dummy.scale.set(.20,wallH+.04,.20);dummy.updateMatrix();
     houseTrimDarkMats.push(dummy.matrix.clone());
    }
    putLocal(houseTrimDarkMats,0,.06,-3.24,7.88,.12,.06,0);
    putLocal(houseTrimDarkMats,-3.92,.06,0,.06,.12,6.50,0);
    putLocal(houseTrimDarkMats,3.92,.06,0,.06,.12,6.50,0);
    for(const rv of [-1.35,1.35])putLocal(houseTrimDarkMats,0,ceilOff-.12,rv,7.86,.18,.18,0);

    // Equipo exterior de investigación junto al muro lateral trasero (sensor climático o caja de campo)
    const extSide=mirror;
    const exW=H.cx+ux*(4.44*extSide)-onx*2.15,ezW=H.cz+uz*(4.44*extSide)-onz*2.15;
    const egy=groundAt(exW,ezW,H.mnY+.4);
    if(Math.abs(egy-H.mnY)<.75){
     dummy.position.set(exW,egy+(loreHash(hi,37.1)<.5?.95:.28),ezW);
     dummy.rotation.set(0,ryH,0);
     if(loreHash(hi,37.1)<.5){dummy.scale.set(.34,.62,.72);dummy.updateMatrix();extUnitMats.push(dummy.matrix.clone())}
     else{dummy.scale.set(.48,.52,.82);dummy.updateMatrix();extCrateMats.push(dummy.matrix.clone())}
    }

    // Lámpara colgante central desde las vigas del techo (despejada sobre la altura del jugador)
    const pendY=Math.max(2.30,ceilOff-.82);
    const cordLen=Math.max(.20,ceilOff-pendY-.06);
    putLocal(pendantCordMats,-.15*mirror,ceilOff-cordLen*.5-.04,.10,.03,cordLen,.03,0);
    putLocal(pendantCapMats,-.15*mirror,pendY+.12,.10,.14,.08,.14,0);
    putLocal(pendantShadeMats,-.15*mirror,pendY,.10,.44,.18,.44,0);

    // 2) Zona de descanso (esquina trasera -mirror): cama de campaña con cabecero, colchón, almohada, manta y mesita de noche
    const rCol=rugPalette[Math.floor(loreHash(hi,23.1)*rugPalette.length)];
    const bCol=rugPalette[(Math.floor(loreHash(hi,23.1)*rugPalette.length)+1)%rugPalette.length];
    const bu=-2.68*mirror,bv=-2.15;
    putLocal(bedFrameMats,bu,.24,bv,1.22,.12,2.06,0);
    putLocal(bedFrameMats,bu,.62,bv-.99,1.26,.92,.08,0);
    putLocal(bedMattressMats,bu,.39,bv,1.12,.18,1.96,0);
    putLocal(bedPillowMats,bu,.52,bv-.72,.70,.12,.38,0);
    putLocal(bedBlanketMats,bu,.50,bv+.28,1.16,.06,1.30,0,bedBlanketCols,bCol);

    const nsu=-1.60*mirror,nsv=-2.94;
    putLocal(nightStandMats,nsu,.28,nsv,.54,.56,.46,0);
    putLocal(inLampBaseMats,nsu,.63,nsv,.09,.14,.09,0);
    putLocal(inLampShadeMats,nsu,.78,nsv,.24,.17,.24,0);

    // 3) Zona de trabajo técnico (muro trasero +mirror): escritorio, monitor F29, transmisor radio, flexo, libreta y silla con patas
    const du=1.96*mirror,dv=-2.84;
    putLocal(deskTopMats,du,.78,dv,1.86,.055,.78,0);
    for(const lx of [-.84,.84])for(const lz of [-.30,.30])putLocal(deskLegMats,du+lx,.38,dv+lz,.06,.76,.06,0);
    putLocal(monitorBodyMats,du-.35*mirror,.85,dv-.12,.28,.08,.24,0);
    putLocal(monitorBodyMats,du-.35*mirror,1.08,dv-.14,.58,.44,.28,0);
    putLocal(monitorScreenMats,du-.35*mirror,1.08,dv+.01,.50,.36,.02,0);
    // Estación portátil Frecuencia 29 sobre el escritorio
    putLocal(radioBodyMats,du+.46*mirror,.90,dv-.10,.36,.20,.24,0);
    putLocal(radioDialMats,du+.46*mirror,.90,dv+.03,.26,.11,.02,0);
    putLocal(radioAntMats,du+.58*mirror,1.16,dv-.14,.02,.34,.02,0);
    // Flexo y libreta abierta
    putLocal(inLampBaseMats,du-.74*mirror,.87,dv+.10,.10,.15,.10,0);
    putLocal(inLampShadeMats,du-.74*mirror,1.02,dv+.10,.24,.15,.24,0);
    putLocal(inCupMats,du+.06*mirror,.82,dv+.08,.36,.03,.25,mirror*.15);
    // Silla frente al escritorio con 4 patas metálicas (mirando hacia el muro trasero v = -3.3)
    const dChairY=Math.PI;
    putLocal(chairSeatMats,du,.46,dv+.66,.46,.05,.44,dChairY);
    putLocal(chairBackMats,du,.72,dv+.86,.46,.48,.05,dChairY);
    for(const clx of [-.18,.18])for(const clz of [-.17,.17])putLocal(deskLegMats,du+clx,.22,dv+.66+clz,.04,.44,.04,dChairY);

    // Librero / archivo alto contra el muro trasero central (2.18m de altura, por encima del jugador)
    const su=-.12*mirror,sv=-3.05;
    for(const sx of [-.74,.74])putLocal(shelfWoodMats,su+sx,1.09,sv,.05,2.18,.42,0);
    for(const sy of [.10,.58,1.06,1.54,2.02,2.16])putLocal(shelfWoodMats,su,sy,sv,1.44,.04,.42,0);
    for(let bi=0;bi<6;bi++){
     const row=bi<3?0:1,colIdx=bi%3;
     const bx=su+(-.44+colIdx*.42)*mirror,by=row===0?.74:1.22;
     const bkC=bookPalette[(hi+bi)%bookPalette.length];
     putLocal(bookMats,bx,by,sv,.33,.28,.26,0,bookCols,bkC);
    }

    // 4) Zona de cocina / víveres y almacenaje (encimera 0.90m, nevera de cuerpo entero 1.94m y taquilla 1.98m)
    const ku=3.54*mirror,kv=1.68;
    putLocal(counterBaseMats,ku,.44,kv,.66,.86,1.76,0);
    putLocal(counterTopMats,ku,.90,kv,.70,.06,1.80,0);
    putLocal(stoveMats,ku,.96,kv-.34,.50,.06,.50,0);
    putLocal(kettleMats,ku,1.08,kv-.34,.24,.20,.24,0);
    putLocal(mugMats,ku,.99,kv+.38,.12,.13,.12,0);
    // Nevera de tamaño real (1.94m de altura, doble puerta con tiradores cromados)
    const fru=3.50*mirror,frv=-2.86;
    putLocal(fridgeBodyMats,fru,.97,frv,.74,1.94,.68,0);
    putLocal(deskLegMats,fru,1.36,frv+.342,.72,.02,.02,0);
    putLocal(fridgeHandleMats,fru-.24*mirror,1.62,frv+.355,.04,.28,.04,0);
    putLocal(fridgeHandleMats,fru-.24*mirror,.92,frv+.355,.04,.56,.04,0);
    // Taquilla alta de equipo (1.98m) y baúl de campaña en esquina delantera -mirror
    putLocal(lockerMats,-3.54*mirror,.99,2.82,.64,1.98,.58,0);
    putLocal(trunkMats,-2.48*mirror,.24,2.84,.88,.48,.48,0);

    // 5) Zona central de estar (alfombra amplia, mesa de comedor/planos 0.78m, 2 sillas con patas, sofá bajo ventana y menaje)
    const tu=-.22*mirror,tv=.12;
    const ryTab=(loreHash(hi,17.1)-.5)*.14;
    putLocal(rugMats,tu,.014,tv,2.68,.024,1.88,ryTab,rugCols,rCol);
    putLocal(tableTopMats,tu,.78,tv,1.44,.055,.88,ryTab);
    const cT=Math.cos(ryTab),sT=Math.sin(ryTab);
    for(const lx of [-.58,.58])for(const lz of [-.34,.34]){
     putLocal(tableLegMats,tu+lx*cT+lz*sT,.38,tv-lx*sT+lz*cT,.06,.76,.06,ryTab);
    }
    for(const cs of [-1,1]){
     const cu=tu+cs*.86*cT,cv=tv-cs*.86*sT;
     const cyaw=ryTab+(cs>0?-Math.PI*.5:Math.PI*.5);
     const cc=Math.cos(cyaw),ss=Math.sin(cyaw);
     putLocal(chairSeatMats,cu,.46,cv,.44,.05,.42,cyaw);
     putLocal(chairBackMats,cu-ss*.19,.72,cv-cc*.19,.44,.48,.05,cyaw);
     for(const clx of [-.17,.17])for(const clz of [-.16,.16]){
      putLocal(tableLegMats,cu+clx*cc+clz*ss,.22,cv-clx*ss+clz*cc,.04,.44,.04,cyaw);
     }
    }
    putLocal(inLampBaseMats,tu+.30*cT,.88,tv-.30*sT,.10,.15,.10,ryTab);
    putLocal(inLampShadeMats,tu+.30*cT,1.03,tv-.30*sT,.26,.18,.26,ryTab);
    putLocal(inCupMats,tu-.24*cT,.83,tv+.24*sT,.30,.04,.24,ryTab+.25);
    putLocal(mugMats,tu-.42*cT,.87,tv-.14*sT,.11,.13,.11,0);

    // Sofá bajo bajo la ventana lateral (-mirror): altura 0.80m < alféizar 0.85m
    const sfu=-3.46*mirror,sfv=-.11;
    putLocal(sofaFrameMats,sfu,.17,sfv,.78,.30,1.80,0);
    putLocal(sofaCushionMats,sfu,.38,sfv,.70,.14,1.68,0,sofaCushionCols,rCol);
    putLocal(sofaCushionMats,sfu-.28*mirror,.62,sfv,.18,.36,1.68,0,sofaCushionCols,bCol);
   }
  }

  const unitBox=mkGeo(new THREE.BoxGeometry(1,1,1),true);
  const unitCyl=mkGeo(new THREE.CylinderGeometry(.5,.5,1,10),true);
  const pushInst=(geo,mat,mats,cols,cast,isHouseIn=false)=>{
   if(!mats.length)return null;
   const im=new THREE.InstancedMesh(geo,mat,mats.length);
   const col=new THREE.Color();
   for(let i=0;i<mats.length;i++){
    im.setMatrixAt(i,mats[i]);
    if(cols){const c=cols[i];col.setRGB(c[0],c[1],c[2]);if(col.convertSRGBToLinear)col.convertSRGBToLinear();im.setColorAt(i,col)}
   }
   im.instanceMatrix.needsUpdate=true;
   if(im.instanceColor)im.instanceColor.needsUpdate=true;
   if(typeof window.__boisComputeInstBounds==='function')window.__boisComputeInstBounds(im);
   else im.frustumCulled=false;
   im.castShadow=!!cast;im.receiveShadow=true;
   if(isHouseIn)im.userData.houseInterior=true;
   loreGrp.add(im);return im;
  };
  pushInst(unitBox,mShutter,shutterMats,shutterCols,false);
  pushInst(unitBox,mPlanterWood,planterMats,null,false);
  pushInst(unitBox,mFoliage,foliageMats,foliageCols,false);
  pushInst(unitBox,mCurtain,curtainMats,null,false);
  pushInst(unitBox,mCanopyRoof,canopyMats,null,true);
  pushInst(unitBox,mWoodDark,bracketMats,null,false);
  pushInst(unitBox,mWoodDark,mailPostMats,null,true);
  pushInst(unitBox,mMailboxBody,mailBoxMats,mailBoxCols,true);
  pushInst(unitBox,mMailboxFlag,mailFlagMats,null,false);
  pushInst(unitBox,mSlateCap,capMats,null,true);
  pushInst(unitCyl,mFluePot,flueMats,null,false);
  pushInst(unitBox,mWoodWarm,benchSeatMats,null,true);
  pushInst(unitBox,mSteelDark,benchLegMats,null,false);
  pushInst(unitBox,mFirewood,firewoodMats,null,false);
  pushInst(unitBox,mFloorPlank,floorDeckMats,null,false,true);
  pushInst(unitBox,mWoodDark,houseTrimDarkMats,null,true,true);
  pushInst(unitBox,mSteelLight,extUnitMats,null,true);
  pushInst(unitBox,mCrateWood,extCrateMats,null,true);
  pushInst(unitCyl,mSteelDark,pendantCordMats,null,false,true);
  pushInst(unitCyl,mBrass,pendantCapMats,null,false,true);
  pushInst(unitCyl,mLampWarm,pendantShadeMats,null,false,true);
  pushInst(unitBox,mWoodDark,bedFrameMats,null,true,true);
  pushInst(unitBox,mCanvasCream,bedMattressMats,null,false,true);
  pushInst(unitBox,mWhiteClean,bedPillowMats,null,false,true);
  pushInst(unitBox,mShutter,bedBlanketMats,bedBlanketCols,false,true);
  pushInst(unitBox,mWoodWarm,nightStandMats,null,true,true);
  pushInst(unitBox,mWoodWarm,deskTopMats,null,true,true);
  pushInst(unitBox,mSteelDark,deskLegMats,null,false,true);
  pushInst(unitBox,mSteelDark,monitorBodyMats,null,false,true);
  pushInst(unitBox,mCrtScreen,monitorScreenMats,null,false,true);
  pushInst(unitBox,mSteelDark,radioBodyMats,null,false,true);
  pushInst(unitBox,mBrass,radioDialMats,null,false,true);
  pushInst(unitCyl,mSteelLight,radioAntMats,null,false,true);
  pushInst(unitBox,mWoodDark,shelfWoodMats,null,true,true);
  pushInst(unitBox,mShutter,bookMats,bookCols,false,true);
  pushInst(unitBox,mWhiteClean,counterBaseMats,null,true,true);
  pushInst(unitBox,mWoodDark,counterTopMats,null,false,true);
  pushInst(unitBox,mSteelDark,stoveMats,null,false,true);
  pushInst(unitCyl,mSteelLight,kettleMats,null,false,true);
  pushInst(unitBox,mWhiteClean,fridgeBodyMats,null,true,true);
  pushInst(unitBox,mSteelLight,fridgeHandleMats,null,false,true);
  pushInst(unitBox,mBlueDrum,lockerMats,null,true,true);
  pushInst(unitBox,mCrateWood,trunkMats,null,true,true);
  pushInst(unitBox,mWoodDark,sofaFrameMats,null,true,true);
  pushInst(unitBox,mShutter,sofaCushionMats,sofaCushionCols,false,true);
  pushInst(unitCyl,mWhiteClean,mugMats,null,false,true);
  pushInst(unitBox,mShutter,rugMats,rugCols,false,true);
  pushInst(unitBox,mWoodWarm,tableTopMats,null,true,true);
  pushInst(unitBox,mWoodDark,tableLegMats,null,false,true);
  pushInst(unitBox,mWoodWarm,chairSeatMats,null,false,true);
  pushInst(unitBox,mWoodWarm,chairBackMats,null,false,true);
  pushInst(unitCyl,mBrass,inLampBaseMats,null,false,true);
  pushInst(unitCyl,mLampWarm,inLampShadeMats,null,false,true);
  pushInst(unitBox,mMedLedger,inCupMats,null,false,true);
 }

 // ============================================================================
 // 2) PAVILIONES COMERCIALES (14) — VIDRIERAS, HORNOS, MOSTRADORES Y TERRAZAS
 // ============================================================================
 const addBox=(parent,w,h,d,x,y,z,mat,ry=0,rx=0,rz=0,cast=true)=>{
  const m=new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w,h,d)),mat);
  m.position.set(x,y,z);if(ry)m.rotation.y=ry;if(rx)m.rotation.x=rx;if(rz)m.rotation.z=rz;
  if(cast)m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
 };
 const addCyl=(parent,rt,rb,h,seg,x,y,z,mat,ry=0,rx=0,rz=0,cast=true)=>{
  const m=new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(rt,rb,h,seg)),mat);
  m.position.set(x,y,z);if(ry)m.rotation.y=ry;if(rx)m.rotation.x=rx;if(rz)m.rotation.z=rz;
  if(cast)m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
 };
 const addPlane=(parent,w,h,x,y,z,mat,ry=0,rx=0)=>{
  const m=new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w,h)),mat);
  m.position.set(x,y,z);if(ry)m.rotation.y=ry;if(rx)m.rotation.x=rx;
  parent.add(m);return m;
 };

 const comGrayUpTris=[],comGrayDnTris=[];
 for(const G of META.groups){
  if(G.name!=='Gray')continue;
  for(let k=0;k<G.count;k+=3){
   const a=idx[G.start+k],b=idx[G.start+k+1],c=idx[G.start+k+2];
   const ny=(nrm[a*3+1]+nrm[b*3+1]+nrm[c*3+1])/381;
   if(Math.abs(ny)<.85)continue;
   const xs=[pos[a*3],pos[b*3],pos[c*3]],ys=[pos[a*3+1],pos[b*3+1],pos[c*3+1]],zs=[pos[a*3+2],pos[b*3+2],pos[c*3+2]];
   const tri={cx:(xs[0]+xs[1]+xs[2])/3,cy:(ys[0]+ys[1]+ys[2])/3,cz:(zs[0]+zs[1]+zs[2])/3,pts:[[xs[0],zs[0]],[xs[1],zs[1]],[xs[2],zs[2]]]};
   if(ny>0)comGrayUpTris.push(tri);else comGrayDnTris.push(tri);
  }
 }

 const DIRS={E:[1,0],W:[-1,0],S:[0,1],N:[0,-1]};
 const createComFrame=(cx,cz,side)=>{
  const [fx,fz]=DIRS[side],rx=-fz,rz=fx;
  const hBase=typeof hAt==='function'?hAt(cx,cz):4;
  const floorY=groundAt(cx+fx*2.0+rx*2.0,cz+fz*2.0+rz*2.0,hBase+.35);
  const g=new THREE.Group();
  g.position.set(cx,floorY,cz);
  const ang=Math.atan2(fx,fz);
  g.rotation.y=ang;
  // Nota: con rotation.y = atan2(fx, fz), el eje local +Z apunta a (fx, fz) y local +X apunta a (fz, -fx) = -R.
  // Para trabajar con (r, f) sin confusión: f = local +Z, r = -local +X (así lx = -r, lz = f).
  const toWorld=(f,r)=>[cx+fx*f+rx*r,cz+fz*f+rz*r];
  return{g,cx,cz,floorY,fx,fz,rx,rz,ang,toWorld};
 };

 const measureStorefront=(cf,defaultTop=2.80)=>{
  const leftPts=[],rightPts=[];
  let sillSum=0,sillCnt=0,topMin=99;
  for(const t of comGrayUpTris){
   const df=(t.cx-cf.cx)*cf.fx+(t.cz-cf.cz)*cf.fz;
   const dr=(t.cx-cf.cx)*cf.rx+(t.cz-cf.cz)*cf.rz;
   const dy=t.cy-cf.floorY;
   if(df>3.1&&df<4.7&&Math.abs(dr)<6.3&&dy>.40&&dy<.78){
    sillSum+=dy;sillCnt++;
    const arr=dr<0?leftPts:rightPts;
    for(const [vx,vz] of t.pts)arr.push([(vx-cf.cx)*cf.fx+(vz-cf.cz)*cf.fz,(vx-cf.cx)*cf.rx+(vz-cf.cz)*cf.rz]);
   }
  }
  for(const t of comGrayDnTris){
   const df=(t.cx-cf.cx)*cf.fx+(t.cz-cf.cz)*cf.fz;
   const dr=(t.cx-cf.cx)*cf.rx+(t.cz-cf.cz)*cf.rz;
   const dy=t.cy-cf.floorY;
   if(df>3.1&&df<4.7&&Math.abs(dr)<6.0&&dy>2.35&&dy<3.05&&dy<topMin)topMin=dy;
  }
  const sillY=sillCnt?sillSum/sillCnt:.57;
  const yTop=topMin<90?topMin:defaultTop;
  const fitBay=(pts,isLeft)=>{
   if(!pts.length)return{lx:isLeft?3.495:-3.44,lz:3.98,w:isLeft?3.91:4.04,sillY,yTop};
   let mnF=1e9,mxF=-1e9,mnR=1e9,mxR=-1e9;
   for(const [f,r] of pts){if(f<mnF)mnF=f;if(f>mxF)mxF=f;if(r<mnR)mnR=r;if(r>mxR)mxR=r}
   // Descontar solape de pilar de esquina y pilar de puerta central para ajustar exactamente el vano visible
   const rStart=isLeft?mnR+.22:mnR+.10;
   const rEnd=isLeft?mxR-.07:mxR-.06;
   const rMid=(rStart+rEnd)*.5;
   return{lx:-rMid,lz:(mnF+mxF)*.5,w:Math.max(2.8,rEnd-rStart),sillY,yTop};
  };
  const bL=fitBay(leftPts,true),bR=fitBay(rightPts,false);
  const ry=Math.atan2(-(bL.lz-bR.lz),bL.lx-bR.lx);
  bL.ry=ry;bR.ry=ry;
  return{bays:[bL,bR],ry,sillY,yTop};
 };

 const glazeStorefront=(cf,frameMat,glassMat,awningMat,withDivider,defaultTop=2.80)=>{
  const g=cf.g;
  const sf=measureStorefront(cf,defaultTop);
  for(const b of sf.bays){
   const vh=Math.max(1.6,b.yTop-b.sillY);
   const cy=(b.sillY+b.yTop)*.5;
   const bg=new THREE.Group();
   bg.position.set(b.lx,0,b.lz);
   if(b.ry)bg.rotation.y=b.ry;
   addBox(bg,b.w-.04,vh-.04,.04,0,cy,0,glassMat,0,0,0,false);
   addBox(bg,b.w+.02,.08,.26,0,b.yTop-.03,0,frameMat,0,0,0,false);
   addBox(bg,b.w+.02,.07,.28,0,b.sillY+.035,0,frameMat,0,0,0,false);
   for(const sx of [-1,1])addBox(bg,.07,vh,.24,sx*(b.w*.5-.035),cy,0,frameMat,0,0,0,false);
   if(withDivider){
    addBox(bg,.055,vh-.06,.08,0,cy,0,frameMat,0,0,0,false);
    addBox(bg,b.w-.06,.05,.08,0,b.sillY+vh*.58,0,frameMat,0,0,0,false);
   }
   if(awningMat){
    const aw=b.w-.04;
    addBox(bg,aw,.06,1.22,0,b.yTop-.22,.64,awningMat,0,.28,0,true);
    addBox(bg,.06,.06,1.12,-aw*.5+.08,b.yTop-.33,.58,mSteelDark,0,.18,0,false);
    addBox(bg,.06,.06,1.12,aw*.5-.08,b.yTop-.33,.58,mSteelDark,0,.18,0,false);
   }
   g.add(bg);
  }
  // Marco de puerta trasera/lateral (f = -5.435, r ∈ [+3.49..+5.46] → lx = -4.475)
  addBox(g,.11,sf.yTop-.04,.34,-3.54,sf.yTop*.5,-5.435,frameMat,0,0,0,false);
  addBox(g,.11,sf.yTop-.04,.34,-5.41,sf.yTop*.5,-5.435,frameMat,0,0,0,false);
  addBox(g,1.98,.10,.34,-4.475,sf.yTop-.05,-5.435,frameMat,0,0,0,false);
  return sf;
 };

 const buildBistroSet=(parent,cx,cz,r,f,floorY,clothMat)=>{
  const g=new THREE.Group();
  const y=groundAt(cx,cz,floorY+.35);
  g.position.set(-r,y-floorY,f);
  addCyl(g,.045,.045,.72,8,0,.36,0,mSteelDark);
  addCyl(g,.32,.36,.04,10,0,.02,0,mSteelDark);
  addCyl(g,.54,.54,.05,14,0,.74,0,mWoodWarm);
  addCyl(g,.55,.55,.03,14,0,.76,0,clothMat,0,0,0,false);
  // Caja de pizza o plato + farolito en la mesa
  addBox(g,.34,.05,.34,-.12,.80,.06,mPizzaBox,.24,0,0,false);
  addCyl(g,.07,.09,.16,8,.20,.86,-.10,mLampWarm,0,0,0,false);
  // Dos sillas alrededor
  for(const s of [-1,1]){
   const sg=new THREE.Group();sg.position.set(s*.74,0,.12*s);sg.rotation.y=-s*1.25;
   addBox(sg,.40,.04,.38,0,.44,0,mWoodWarm);
   addBox(sg,.40,.42,.04,0,.66,-.17,mWoodWarm);
   for(const lx of [-.16,.16])for(const lz of [-.15,.15])addBox(sg,.04,.44,.04,lx,.22,lz,mSteelDark);
   g.add(sg);
  }
  parent.add(g);
 };

 const addComNight=(cf,sf,col,int=3.2)=>{
  const [fx0,fz0]=cf.toWorld(6.6,0);
  const fy0=groundAt(fx0,fz0,cf.floorY+.3);
  addNightPool(fx0,fy0+.05,fz0,9.5,5.8,cf.ang,col);
  addNightLight(fx0,cf.floorY+2.7,fz0,col,int);
  for(let bi=0;bi<sf.bays.length;bi++){
   const b=sf.bays[bi];
   const [bx,bz]=cf.toWorld(b.lz,-b.lx);
   addNightHalo(bx,cf.floorY+2.2,bz,col,12.0,bi*1.4+cf.cx*.03);
  }
  const [rx,rz]=cf.toWorld(5.6,0);
  addNightHalo(rx,cf.floorY+3.8,rz,col,14.5,cf.cz*.02);
 };

 const addComBoxCol=(cf,lx,y,lz,lw,lh,ld,tag)=>{
  const [wx,wz]=cf.toWorld(lz,-lx);
  const ew=Math.abs(cf.fx)>.5;
  addSolidBox(wx,cf.floorY+y,wz,ew?ld:lw,lh,ew?lw:ld,tag);
 };
 const addComChair=(parent,x,y,z,ry,seatMat,backMat,legMat=mSteelDark)=>{
  const sg=new THREE.Group();sg.position.set(x,y,z);if(ry)sg.rotation.y=ry;
  addBox(sg,.44,.05,.42,0,.45,0,seatMat);
  addBox(sg,.44,.42,.05,0,.68,-.18,backMat);
  for(const lx of [-.17,.17])for(const lz of [-.16,.16])addBox(sg,.045,.45,.045,lx,.225,lz,legMat);
  parent.add(sg);return sg;
 };
 const addComFramedArt=(parent,w,h,x,y,z,artMat,frameMat,ry=0)=>{
  const fg=new THREE.Group();fg.position.set(x,y,z);if(ry)fg.rotation.y=ry;
  addBox(fg,w+.12,h+.12,.05,0,0,-.03,frameMat,0,0,0,false);
  addPlane(fg,w,h,0,0,0,artMat,0);
  parent.add(fg);return fg;
 };
 const addComLantern=(parent,x,y,z,matBody=mBrass,matGlow=mLampWarm)=>{
  addCyl(parent,.09,.10,.04,8,x,y+.02,z,matBody,0,0,0,false);
  addCyl(parent,.065,.065,.14,8,x,y+.11,z,matGlow,0,0,0,false);
  addCyl(parent,.08,.05,.04,8,x,y+.20,z,matBody,0,0,0,false);
 };

 // 2A) 4 PIZZERÍAS
 [
  {cx:-30.81,cz:-46.90,side:'E'},
  {cx:284.57,cz:-446.57,side:'E'},
  {cx:-405.38,cz:324.36,side:'E'},
  {cx:283.57,cz:-390.57,side:'N'}
 ].forEach((spec,idxP)=>{
  const cf=createComFrame(spec.cx,spec.cz,spec.side);
  const g=cf.g;
  const sf=glazeStorefront(cf,mWoodDark,mWarmGlass,mAwningPizza,true,2.80);
  addComNight(cf,sf,[1,.78,.40],3.4);

  // Horno artesanal de ladrillo en esquina trasera izquierda (f=-3.75, r=-3.7 → lx=+3.7, lz=-3.75)
  const ox=3.7,oz=-3.75;
  addBox(g,1.95,.86,1.85,ox,.43,oz,mBrickOven);
  addBox(g,1.50,.50,.55,ox,.25,oz+.48,mSoot,0,0,0,false);
  for(let k=-2;k<=2;k++)addCyl(g,.07,.08,.44,6,ox+k*.20,.14,oz+.64,mFirewood,0,Math.PI/2,0,false);
  const dome=new THREE.Mesh(trackGeo(new THREE.SphereGeometry(.86,14,10,0,Math.PI*2,0,Math.PI*.55)),mBrickOven);
  dome.position.set(ox,.86,oz);dome.castShadow=true;dome.receiveShadow=true;g.add(dome);
  addBox(g,.76,.58,.46,ox,1.12,oz+.76,mBrickOven);
  addBox(g,.54,.40,.14,ox,1.06,oz+.95,mSoot,0,0,0,false);
  addBox(g,.44,.12,.34,ox,.94,oz+.70,mEmberGlow,0,0,0,false);
  addCyl(g,.16,.18,1.55,10,ox,2.15,oz-.25,mSteelDark);
  // Pala pizzera de madera apoyada junto al horno
  addBox(g,.32,.36,.03,2.56,.44,oz+.45,mWoodWarm,0,0,-.14,false);
  addCyl(g,.022,.024,1.25,6,2.48,1.12,oz+.45,mWoodWarm,0,0,-.14,false);
  addComBoxCol(cf,ox,.9,oz,2.0,1.8,1.9,'pizza_oven_'+idxP);

  // Mesa de preparación trasera + repisa de salsas e ingredientes (despeja puerta trasera lx in [-5.5..-3.3])
  addBox(g,1.86,.88,.72,.45,.44,-4.68,mWoodDark);
  addBox(g,1.92,.06,.78,.45,.91,-4.68,mWhiteClean);
  addBox(g,.52,.03,.40,.20,.955,-4.66,mWoodWarm,0,0,0,false);
  addCyl(g,.15,.15,.025,10,.20,.98,-4.66,mCanvasCream,0,0,0,false);
  addCyl(g,.03,.03,.32,8,.52,.99,-4.58,mWoodWarm,.3,Math.PI/2,0,false);
  addBox(g,.36,.34,.28,-.26,1.11,-4.72,mCanvasCream,.12,0,0,false);
  for(let b=0;b<2;b++)addBox(g,.42,.06,.42,1.06,.97+b*.062,-4.68,mPizzaBox,-b*.08,0,0,false);
  addBox(g,1.76,.05,.32,.45,1.68,-4.98,mWoodWarm,0,0,0,false);
  for(const [sx,mat] of [[-.22,mRedAccent],[.12,mBuoyGreen],[.44,mFluePot],[.78,mBrass]]){
   addCyl(g,.06,.065,.20,8,sx,1.80,-4.98,mat,0,0,0,false);
  }
  addComBoxCol(cf,.45,.5,-4.68,1.92,1.05,.78,'pizza_prep_'+idxP);

  // Vitrina refrigerada alta de bebidas junto al fondo (lx=-1.75, lz=-4.65 — a más de 1.0m de puerta trasera)
  addBox(g,1.12,1.98,.72,-1.75,.99,-4.65,mSteelLight);
  addBox(g,.94,1.38,.05,-1.75,.96,-4.28,mCoolGlass,0,0,0,false);
  addBox(g,.96,.22,.06,-1.75,1.80,-4.28,mRedAccent,0,0,0,false);
  for(const sy of [.56,1.00,1.42]){
   addBox(g,.96,.03,.48,-1.75,sy,-4.52,mWhiteClean,0,0,0,false);
   for(let bi=0;bi<4;bi++){
    const bMat=bi===0?mBuoyGreen:(bi===1?mRedAccent:(bi===2?mSafetyYel:mCoolGlass));
    addCyl(g,.042,.045,.20,6,-2.08+bi*.22,sy+.11,-4.44,bMat,0,0,0,false);
   }
  }
  addComBoxCol(cf,-1.75,1.0,-4.65,1.16,2.0,.76,'pizza_cooler_'+idxP);

  // Mostrador de servicio frente al horno (lx=+1.6, lz=+0.2) + vitrina de porciones + taburetes
  addBox(g,3.2,.92,.72,1.6,.46,.2,mWoodWarm);
  addBox(g,3.28,.07,.82,1.6,.95,.2,mWhiteClean);
  for(let b=0;b<3;b++)addBox(g,.42,.06,.42,2.45,1.01+b*.062,.18,mPizzaBox,b*.09,0,0,false);
  addBox(g,.82,.32,.46,.72,1.14,.20,mCoolGlass,0,0,0,false);
  addCyl(g,.17,.17,.025,10,.72,1.01,.20,mEmberGlow,0,0,0,false);
  addBox(g,.38,.28,.32,1.72,1.12,.22,mSteelDark,0,0,0,false);
  addCyl(g,.07,.09,.18,8,1.32,1.07,.20,mBrass);
  addComBoxCol(cf,1.6,.52,.2,3.28,1.04,.82,'pizza_counter_'+idxP);
  for(const slx of [1.05,2.25]){
   addCyl(g,.19,.19,.06,10,slx,.68,.96,mLeather);
   addCyl(g,.04,.05,.65,8,slx,.33,.96,mSteelDark);
   addCyl(g,.18,.20,.03,8,slx,.02,.96,mSteelDark);
  }

  // Dos mesas interiores con mantel a cuadros y sillas en el ala derecha (lx=-2.85, despejando pasillo central y puertas)
  [1.85,-0.75].forEach((tz,ti)=>{
   const tx=-2.85;
   addCyl(g,.045,.045,.72,8,tx,.36,tz,mSteelDark);
   addCyl(g,.32,.36,.04,10,tx,.02,tz,mSteelDark);
   addBox(g,.96,.05,.96,tx,.74,tz,mWoodWarm);
   addBox(g,.98,.03,.98,tx,.775,tz,mCheckCloth,0,0,0,false);
   addCyl(g,.06,.08,.16,8,tx+.18,.86,tz-.12,mLampWarm,0,0,0,false);
   addCyl(g,.045,.05,.24,8,tx-.18,.90,tz+.14,mBuoyGreen,0,0,0,false);
   addBox(g,.34,.05,.34,tx-.06,.80,tz-.12,mPizzaBox,.20,0,0,false);
   addComChair(g,tx,0,tz+.74,Math.PI,mWoodWarm,mWoodWarm);
   addComChair(g,tx,0,tz-.74,0,mWoodWarm,mWoodWarm);
   addComBoxCol(cf,tx,.45,tz,1.02,.9,1.02,'pizza_tbl'+(ti+1)+'_'+idxP);
  });

  // Lámparas cálidas colgantes + menú y cuadro mural en muros laterales
  for(const [lx,lz] of [[1.2,.25],[2.6,.25],[-2.85,1.85],[-2.85,-.75]]){
   addCyl(g,.015,.015,.65,6,lx,2.68,lz,mSteelDark,0,0,0,false);
   addCyl(g,.18,.24,.14,10,lx,2.34,lz,mLampWarm,0,0,0,false);
  }
  addBox(g,.08,1.35,2.25,5.12,1.88,-1.1,mWoodDark,0,0,0,false);
  addPlane(g,2.08,1.22,5.07,1.88,-1.1,mPizzaMenu,-Math.PI/2);
  addComFramedArt(g,1.38,.92,-5.08,1.74,.55,mPizzaArt,mWoodDark,Math.PI/2);

  // Terraza exterior bajo cada ventanal (f=+5.15, r=±3.3) dejando libre el acceso central
  for(const tr of [-3.3,3.3]){
   const [wx,wz]=cf.toWorld(5.15,tr);
   if(!nearLadder(wx,wz,2.0)&&!isBlockedAt(wx,cf.floorY+.5,wz)){
    buildBistroSet(g,wx,wz,tr,5.15,cf.floorY,mCheckCloth);
   }
  }
  const [ovx,ovz]=cf.toWorld(-3.9,-3.7);
  addNightHalo(ovx,cf.floorY+3.2,ovz,[1,.54,.18],10.5,idxP*1.7);
  loreGrp.add(g);
 });

 // 2B) 4 ENFERMERÍAS
 [
  {cx:-4.22,cz:-44.40,side:'W'},
  {cx:311.16,cz:-445.72,side:'W'},
  {cx:-405.47,cz:381.00,side:'E'},
  {cx:364.25,cz:272.47,side:'E'}
 ].forEach((spec,idxM)=>{
  const cf=createComFrame(spec.cx,spec.cz,spec.side);
  const g=cf.g;
  const sf=glazeStorefront(cf,mTealClin,mCoolGlass,null,false,2.67);
  addComNight(cf,sf,[.70,.96,.95],3.2);
  for(const b of sf.bays){
   const bg=new THREE.Group();bg.position.set(b.lx,0,b.lz);if(b.ry)bg.rotation.y=b.ry;
   addBox(bg,b.w-.06,.78,.05,0,b.sillY+.41,0,mWhiteClean,0,0,0,false);
   addBox(bg,.10,.34,.06,0,b.sillY+1.34,0,mRedAccent,0,0,0,false);
   addBox(bg,.34,.10,.06,0,b.sillY+1.34,0,mRedAccent,0,0,0,false);
   g.add(bg);
  }
  const mg=new THREE.Group();mg.position.set((sf.bays[0].lx+sf.bays[1].lx)*.5,sf.yTop+.10,(sf.bays[0].lz+sf.bays[1].lz)*.5+.68);
  if(sf.ry)mg.rotation.y=sf.ry;
  addBox(mg,10.95,.14,1.35,0,0,0,mTealClin,0,0,0,true);
  for(const lx of [-3.45,3.45])addBox(mg,2.0,.07,.24,lx,-.09,.10,mLampClin,0,0,0,false);
  g.add(mg);

  // Camilla de exploración clínica + mesa Mayo + taburete clínico + cubo pedal
  const bx=3.45,bz=-3.05;
  addBox(g,1.02,.12,2.04,bx,.58,bz,mSteelLight);
  addBox(g,.96,.16,1.96,bx,.72,bz,mWhiteClean);
  addBox(g,.76,.10,.42,bx,.83,bz-.68,mWhiteClean);
  addBox(g,.98,.10,.92,bx,.83,bz+.42,mTealClin);
  for(const px of [-.42,.42])for(const pz of [-.88,.88])addCyl(g,.03,.03,.54,6,bx+px,.27,bz+pz,mSteelLight);
  addCyl(g,.022,.025,1.85,6,bx-.72,.92,bz-.78,mSteelLight);
  addCyl(g,.24,.24,.04,8,bx-.72,.02,bz-.78,mSteelLight);
  addCyl(g,.05,.05,.24,8,bx-.62,1.62,bz-.78,mCoolGlass,0,0,0,false);
  addBox(g,.04,2.05,1.15,bx-1.08,1.52,bz-.1,mCanvasCream,0,0,0,false);
  // Mesa auxiliar de instrumental Mayo y taburete rodante
  addCyl(g,.22,.22,.04,8,2.28,.02,-3.42,mSteelLight);
  addCyl(g,.02,.022,.88,6,2.28,.46,-3.42,mSteelLight);
  addBox(g,.52,.04,.38,2.28,.91,-3.42,mSteelLight,0,0,0,false);
  addBox(g,.20,.05,.16,2.20,.95,-3.42,mWhiteClean,0,0,0,false);
  addCyl(g,.18,.18,.07,10,2.28,.54,-2.45,mTealClin);
  addCyl(g,.03,.04,.48,6,2.28,.26,-2.45,mSteelLight);
  addCyl(g,.20,.20,.03,8,2.28,.02,-2.45,mSteelDark);
  // Papelera clínica roja de pedal junto a la camilla
  addCyl(g,.16,.15,.44,10,4.45,.22,-4.25,mRedAccent);
  addCyl(g,.17,.17,.04,10,4.45,.45,-4.25,mSteelLight,0,0,0,false);
  addComBoxCol(cf,bx,.5,bz,1.2,1.0,2.1,'med_bed_'+idxM);

  // Vitrina y botiquín colgados sobre el mostrador Gold izquierdo (lx=+4.90, yMax=0.80)
  addBox(g,.38,1.08,1.48,4.90,1.42,.40,mWhiteClean);
  addBox(g,.05,.84,1.34,4.69,1.44,.40,mCoolGlass,0,0,0,false);
  for(let r=0;r<3;r++)addCyl(g,.04,.04,.16,6,4.86,1.22+r*.18,.05+.32*r,r%2?mTealClin:mRedAccent,0,0,0,false);
  addBox(g,.16,.36,.44,4.95,1.65,1.62,mWhiteClean,0,0,0,false);
  addBox(g,.04,.20,.07,4.86,1.65,1.62,mRedAccent,0,0,0,false);
  addBox(g,.04,.07,.20,4.86,1.65,1.62,mRedAccent,0,0,0,false);

  // Equipo clínico y frascos sobre el mostrador Gold derecho antes vacío (lx in [-5.50..-4.50], yMax=0.80) + cartel de guardia
  addBox(g,.36,.32,.46,-4.94,.96,.25,mWhiteClean);
  addBox(g,.02,.18,.28,-4.75,.98,.25,mCrtScreen,0,0,0,false);
  addBox(g,.30,.12,.38,-4.95,.86,1.08,mWhiteClean,0,0,0,false);
  addBox(g,.30,.10,.34,-4.95,.85,1.56,mTealClin,.08,0,0,false);
  for(let v=0;v<5;v++){
   addCyl(g,.032,.032,.14,6,-4.94,.87,2.05+v*.13,mCoolGlass,0,0,0,false);
   addCyl(g,.024,.024,.03,6,-4.94,.95,2.05+v*.13,v%2?mTealClin:mRedAccent,0,0,0,false);
  }
  addComFramedArt(g,1.56,1.04,-5.10,1.76,1.25,mClinicBoard,mTealClin,Math.PI/2);

  // Autoclave, nevera de vacunas y archivadores sobre el mostrador Gold trasero (lz=-4.80, yMax=0.78) + negatoscopio RX + Snellen
  addBox(g,.54,.36,.42,1.65,.96,-4.80,mSteelLight);
  addCyl(g,.05,.05,.04,8,1.65,.98,-4.58,mBrass,0,Math.PI/2,0,false);
  addBox(g,.48,.28,.36,.55,.92,-4.80,mWhiteClean);
  addBox(g,.50,.06,.38,.55,1.07,-4.80,mTealClin,0,0,0,false);
  for(let a=0;a<5;a++){
   const am=a%3===0?mTealClin:(a%3===1?mBlueDrum:mRedAccent);
   addBox(g,.08,.30,.26,-1.45+a*.11,.93,-4.80,am,0,0,0,false);
  }
  addBox(g,1.06,1.06,.09,-.55,1.76,-5.14,mSteelLight,0,0,0,false);
  addPlane(g,.94,.94,-.55,1.76,-5.09,mXrayScreen,0);
  addPlane(g,.76,1.14,1.0,1.76,-5.16,mMedChart,0);

  // Lavamanos clínico con espejo entre estante Gold trasero y puerta trasera (lx=-2.65, lz=-4.86)
  addBox(g,.76,.80,.52,-2.65,.40,-4.86,mWhiteClean);
  addBox(g,.80,.06,.56,-2.65,.83,-4.86,mSteelLight);
  addCyl(g,.022,.025,.22,6,-2.65,.96,-5.02,mSteelLight,0,0,0,false);
  addBox(g,.68,.84,.05,-2.65,1.52,-5.12,mSteelLight,0,0,0,false);
  addBox(g,.60,.76,.02,-2.65,1.52,-5.09,mCoolGlass,0,0,0,false);
  addComBoxCol(cf,-2.65,.5,-4.86,.80,1.0,.58,'med_sink_'+idxM);

  // Mostrador central Gold (yMax=0.75): registro, lámpara, monitor CRT y silla giratoria de guardia
  addBox(g,.54,.04,.40,.15,.775,-.12,mMedLedger,.18,0,0,false);
  addCyl(g,.07,.10,.26,8,-.45,.88,-.08,mLampClin,0,0,0,false);
  addBox(g,.44,.34,.36,-1.18,.92,-.04,mSteelLight);
  addBox(g,.36,.26,.02,-1.18,.93,.15,mCrtScreen,0,0,0,false);
  addBox(g,.34,.04,.26,1.12,.77,.10,mWhiteClean,-.14,0,0,false);
  addComChair(g,.12,0,-1.35,0,mTealClin,mTealClin,mSteelLight);

  // Zona de espera interior (delante derecha lx=-2.65, lz=+2.35, despejando puerta central y estante Gold derecho)
  addBox(g,1.56,.08,.50,-2.65,.44,2.35,mTealClin);
  addBox(g,1.56,.42,.07,-2.65,.69,2.57,mTealClin);
  for(const sx of [-3.30,-2.00])for(const sz of [2.14,2.56])addBox(g,.05,.42,.05,sx,.21,sz,mSteelLight);
  addComBoxCol(cf,-2.65,.45,2.35,1.60,.9,.54,'med_wait_'+idxM);
  addBox(g,.52,.05,.52,-3.82,.48,2.35,mWhiteClean);
  for(const sx of [-4.02,-3.62])for(const sz of [2.15,2.55])addBox(g,.04,.46,.04,sx,.23,sz,mSteelLight);
  addBox(g,.32,.04,.24,-3.82,.52,2.35,mMedLedger,.22,0,0,false);
  addBox(g,1.80,.02,.92,0,.012,3.10,mTealClin,0,0,0,false);

  for(const lx of [-2.2,2.2]){
   addCyl(g,.015,.015,.60,6,lx,2.68,.4,mSteelLight,0,0,0,false);
   addBox(g,.95,.08,.20,lx,2.36,.4,mLampClin,0,0,0,false);
  }
  const [wbx,wbz]=cf.toWorld(5.15,-2.5);
  if(!nearLadder(wbx,wbz,2.0)&&!isBlockedAt(wbx,cf.floorY+.5,wbz)){
   const by=groundAt(wbx,wbz,cf.floorY+.35)-cf.floorY;
   addBox(g,1.95,.07,.48,2.5,by+.44,5.15,mWhiteClean);
   addBox(g,1.95,.38,.06,2.5,by+.70,4.93,mTealClin);
   for(const lx of [1.65,3.35])addBox(g,.08,.44,.42,lx,by+.22,5.15,mSteelDark);
  }
  loreGrp.add(g);
 });

 // 2C) 3 CAFÉS / POSADAS
 [
  {cx:-30.80,cz:3.60,side:'S'},
  {cx:-381.56,cz:347.16,side:'W'},
  {cx:309.70,cz:-471.30,side:'W'}
 ].forEach((spec,idxC)=>{
  const cf=createComFrame(spec.cx,spec.cz,spec.side);
  const g=cf.g;
  const sf=glazeStorefront(cf,mWoodWarm,mWarmGlass,mAwningCafe,true,2.80);
  addComNight(cf,sf,[1,.78,.42],3.3);

  // Barra de espresso, vitrina de pastelería, molinillo y tazas (lx=+1.5, lz=-1.8)
  addBox(g,3.4,.96,.78,1.5,.48,-1.8,mWoodDark);
  addBox(g,3.5,.07,.88,1.5,.99,-1.8,mWoodWarm);
  addBox(g,.68,.44,.48,2.1,1.24,-1.9,mSteelLight);
  addBox(g,.62,.12,.38,2.1,1.48,-1.92,mBrass,0,0,0,false);
  addCyl(g,.12,.14,.32,8,2.82,1.18,-1.90,mSteelDark,0,0,0,false);
  addCyl(g,.11,.05,.12,8,2.82,1.38,-1.90,mBrass,0,0,0,false);
  addBox(g,.96,.42,.48,.62,1.22,-1.76,mCoolGlass,0,0,0,false);
  addBox(g,.98,.04,.50,.62,1.44,-1.76,mWoodDark,0,0,0,false);
  addCyl(g,.14,.14,.06,10,.42,1.06,-1.76,mCrateWood,0,0,0,false);
  addCyl(g,.14,.14,.06,10,.82,1.06,-1.76,mSafetyYel,0,0,0,false);
  addCyl(g,.06,.05,.10,8,1.40,1.08,-1.65,mWhiteClean,0,0,0,false);
  addCyl(g,.06,.05,.10,8,1.56,1.08,-1.65,mTealClin,0,0,0,false);
  addComBoxCol(cf,1.5,.55,-1.8,3.45,1.1,.9,'cafe_bar_'+idxC);
  for(const lx of [.6,1.5,2.4]){
   addCyl(g,.19,.19,.05,10,lx,.68,-.95,mLeather);
   addCyl(g,.04,.05,.66,8,lx,.33,-.95,mSteelDark);
   addCyl(g,.18,.20,.03,8,lx,.02,-.95,mSteelDark);
  }

  // Estantería trasera + menú pizarra + librero de lectura (lz=-4.85, despejando puerta trasera lx in [-5.5..-3.3])
  addBox(g,3.4,1.9,.38,1.5,.95,-4.85,mWoodDark);
  addPlane(g,2.2,1.28,1.5,2.08,-4.64,mCafeMenu,0);
  for(let ti=0;ti<4;ti++){
   addCyl(g,.07,.07,.22,8,-.05+ti*.24,2.01,-4.82,ti%2?mBrass:mRedAccent,0,0,0,false);
   addCyl(g,.07,.07,.22,8,2.40+ti*.22,2.01,-4.82,ti%2?mTealClin:mCrateWood,0,0,0,false);
  }
  // Librero abierto de madera junto al mostrador trasero (lx=-1.45, lz=-4.78)
  for(const sx of [-2.18,-.72])addBox(g,.06,2.04,.42,sx,1.02,-4.78,mWoodDark);
  for(const sy of [.08,.56,1.06,1.56,2.02])addBox(g,1.48,.04,.42,-1.45,sy,-4.78,mWoodDark);
  for(let bi=0;bi<6;bi++){
   const row=bi<3?0:1,colIdx=bi%3;
   const bMat=bi%3===0?mRedAccent:(bi%3===1?mTealClin:mSafetyYel);
   addBox(g,.32,.26,.24,-1.88+colIdx*.42,row===0?.71:1.21,-4.78,bMat,0,0,0,false);
  }
  addComBoxCol(cf,-1.45,1.0,-4.78,1.52,2.05,.46,'cafe_shelf_'+idxC);

  // Mesa de lectura #1 (lx=-2.1, lz=+1.4) con 2 sillas y mesa #2 junto al ventanal izquierdo (lx=+3.25, lz=+1.85)
  addCyl(g,.56,.56,.05,12,-2.1,.74,1.4,mWoodWarm);
  addCyl(g,.05,.24,.72,8,-2.1,.36,1.4,mSteelDark);
  addBox(g,.28,.04,.22,-2.22,.78,1.35,mWhiteClean,.25,0,0,false);
  addCyl(g,.06,.08,.16,8,-1.92,.84,1.50,mLampWarm,0,0,0,false);
  addCyl(g,.05,.04,.09,8,-2.05,.81,1.20,mWhiteClean,0,0,0,false);
  addComChair(g,-2.1,0,2.14,Math.PI,mLeather,mWoodWarm);
  addComChair(g,-2.1,0,.66,0,mLeather,mWoodWarm);
  addComBoxCol(cf,-2.1,.45,1.4,1.12,.9,1.12,'cafe_tbl1_'+idxC);

  addCyl(g,.52,.52,.05,12,3.25,.74,1.85,mWoodWarm);
  addCyl(g,.05,.22,.72,8,3.25,.36,1.85,mSteelDark);
  addCyl(g,.06,.08,.16,8,3.38,.84,1.92,mLampWarm,0,0,0,false);
  addCyl(g,.05,.04,.09,8,3.10,.81,1.76,mTealClin,0,0,0,false);
  addComChair(g,3.25,0,2.56,Math.PI,mLeather,mWoodWarm);
  addComChair(g,3.25,0,1.14,0,mLeather,mWoodWarm);
  addComBoxCol(cf,3.25,.45,1.85,1.06,.9,1.06,'cafe_tbl2_'+idxC);

  // Rincón de lectura con alfombra, sofá de cuero y mesita baja en pared derecha (lx=-4.55, lz=+0.65)
  addBox(g,2.0,.02,2.45,-3.85,.012,.65,mCheckCloth,0,0,0,false);
  addBox(g,.82,.26,1.98,-4.65,.15,.65,mWoodDark);
  addBox(g,.72,.14,1.82,-4.60,.35,.65,mLeather);
  addBox(g,.20,.42,1.82,-4.92,.62,.65,mLeather);
  for(const sz of [-.34,1.64])addBox(g,.78,.28,.14,-4.65,.44,sz,mLeather);
  addComBoxCol(cf,-4.65,.45,.65,.88,.9,2.04,'cafe_sofa_'+idxC);
  addBox(g,.54,.05,1.06,-3.70,.42,.65,mWoodWarm);
  for(const lx of [-3.90,-3.50])for(const lz of [.22,1.08])addBox(g,.05,.40,.05,lx,.20,lz,mWoodDark);
  addBox(g,.26,.04,.20,-3.70,.46,.52,mMedLedger,.15,0,0,false);
  addCyl(g,.05,.07,.14,8,-3.70,.51,.88,mLampWarm,0,0,0,false);
  addComBoxCol(cf,-3.70,.3,.65,.58,.6,1.10,'cafe_lounge_'+idxC);

  // Póster en pared izquierda + macetas en esquinas de fachada
  addComFramedArt(g,1.08,1.36,5.08,1.78,-.35,mCafePoster,mWoodDark,-Math.PI/2);
  for(const px of [-4.45,4.45]){
   addBox(g,.44,.42,.44,px,.21,3.18,mPlanterWood);
   addCyl(g,.24,.18,.52,8,px,.66,3.18,mFoliage,0,0,0,false);
   addCyl(g,.16,.10,.34,8,px,.98,3.18,mFoliage,0,0,0,false);
  }

  for(const lx of [-2.4,0,2.4]){
   addCyl(g,.014,.014,.70,6,lx,2.65,1.2,mSteelDark,0,0,0,false);
   addCyl(g,.16,.22,.16,10,lx,2.24,1.2,mLampWarm,0,0,0,false);
  }
  const [cbx,cbz]=cf.toWorld(5.15,-2.5);
  if(!nearLadder(cbx,cbz,2.0)&&!isBlockedAt(cbx,cf.floorY+.5,cbz)){
   const by=groundAt(cbx,cbz,cf.floorY+.35)-cf.floorY;
   addBox(g,1.9,.07,.48,2.5,by+.44,5.15,mWoodWarm);
   addBox(g,1.9,.40,.06,2.5,by+.70,4.93,mWoodWarm);
   for(const lx of [1.7,3.3])addBox(g,.08,.44,.42,lx,by+.22,5.15,mWoodDark);
  }
  loreGrp.add(g);
 });

 // 2D) 3 SUMINISTROS / ARMERÍA
 [
  {cx:-381.57,cz:380.10,side:'N'},
  {cx:-7.00,cz:10.49,side:'N'},
  {cx:284.30,cz:-472.20,side:'E'}
 ].forEach((spec,idxS)=>{
  const cf=createComFrame(spec.cx,spec.cz,spec.side);
  const g=cf.g;
  const sf=glazeStorefront(cf,mSteelDark,mWarmGlass,null,true,2.67);
  addComNight(cf,sf,[1,.80,.46],3.2);
  for(const b of sf.bays){
   const bg=new THREE.Group();bg.position.set(b.lx,b.yTop-.12,b.lz+.14);if(b.ry)bg.rotation.y=b.ry;
   addBox(bg,b.w+.04,.34,.34,0,0,0,mSteelDark,0,0,0,true);
   addBox(bg,.34,.14,.26,0,-.06,.24,mLampWarm,0,0,0,false);
   g.add(bg);
  }
  // Estantería metálica de piso en esquina trasera izquierda + cajas extra
  addBox(g,1.8,2.15,.68,3.9,1.08,-4.65,mSteelDark);
  addBox(g,.65,.38,.46,3.45,.92,-4.65,mCrateWood,.06,0,0,false);
  addBox(g,.58,.36,.44,4.28,1.52,-4.65,mSafetyYel,-.08,0,0,false);
  addBox(g,.56,.32,.42,3.42,1.90,-4.65,mBlueDrum,.04,0,0,false);
  addComBoxCol(cf,3.9,1.0,-4.65,1.9,2.1,.75,'sup_rack_'+idxS);

  // Equipo sobre mostrador Gold trasero (y=0.77) y mostrador central (y=0.75) + caja registradora + radio F29 + taburete
  addBox(g,3.2,1.15,.44,.35,1.62,-4.92,mSteelDark);
  addBox(g,.62,.36,.38,-.45,1.52,-4.88,mCrateWood,.05,0,0,false);
  addBox(g,.58,.34,.38,.85,.94,-4.78,mSafetyYel,-.07,0,0,false);
  addBox(g,.52,.34,.38,-.75,.94,-4.78,mHangarCrate,.04,0,0,false);
  addCyl(g,.08,.10,.26,8,-.45,.88,-.05,mLampWarm,0,0,0,false);
  addBox(g,.42,.04,.32,.20,.77,-.10,mMedLedger,.15,0,0,false);
  addBox(g,.40,.28,.34,1.05,.89,-.05,mSteelDark);
  addBox(g,.32,.08,.14,1.05,.79,.12,mBrass,0,0,0,false);
  addBox(g,.38,.22,.24,-1.25,.86,-.05,mSteelDark);
  addBox(g,.26,.11,.02,-1.25,.87,.08,mBrass,0,0,0,false);
  addCyl(g,.01,.012,.34,6,-1.12,1.12,-.10,mSteelLight,0,0,0,false);
  addCyl(g,.19,.19,.05,10,.15,.68,-1.35,mLeather);
  addCyl(g,.04,.05,.65,8,.15,.33,-1.35,mSteelDark);
  addCyl(g,.18,.20,.03,8,.15,.02,-1.35,mSteelDark);

  // Surtido sobre el mostrador Gold izquierdo (lx=+4.92, y=0.80): faroles y batería + tablero perforado de herramientas
  for(const lz of [.25,.95,1.65])addComLantern(g,4.92,.80,lz,mBrass,mLampWarm);
  addBox(g,.42,.30,.36,4.94,.95,2.38,mSafetyYel);
  addBox(g,.12,.06,.12,4.88,1.12,2.28,mSteelDark,0,0,0,false);
  addComFramedArt(g,1.80,1.05,5.10,1.76,1.35,mToolPegboard,mSteelDark,-Math.PI/2);

  // Surtido sobre el mostrador Gold derecho (lx=-4.92, y=0.80): maletines, rollos de cuerda y tablero perforado
  addBox(g,.44,.22,.56,-4.94,.91,.35,mSteelDark,.05,0,0,false);
  addBox(g,.40,.20,.50,-4.94,.90,1.25,mBlueDrum,-.06,0,0,false);
  for(let r=0;r<2;r++){
   const rope=new THREE.Mesh(trackGeo(new THREE.TorusGeometry(.20,.055,8,16)),mCanvasCream);
   rope.rotation.x=Math.PI/2;rope.position.set(-4.92,.855+r*.105,2.28);rope.receiveShadow=true;g.add(rope);
  }
  addComFramedArt(g,1.80,1.05,-5.10,1.76,1.35,mToolPegboard,mSteelDark,Math.PI/2);

  // Banco de taller e inspección (lx=-2.15, lz=-2.80 — despeja puerta trasera, estante Gold y mostrador central)
  addBox(g,1.45,.07,.72,-2.15,.88,-2.80,mCrateWood);
  for(const lx of [-2.78,-1.52])for(const lz of [-3.08,-2.52])addBox(g,.07,.85,.07,lx,.425,lz,mSteelDark);
  addBox(g,.50,.22,.28,-2.45,1.02,-2.82,mRedAccent,.08,0,0,false);
  addBox(g,.16,.14,.22,-1.65,.98,-2.65,mSteelDark);
  addComLantern(g,-2.05,.915,-2.72,mBrass,mLampWarm);
  addComBoxCol(cf,-2.15,.5,-2.80,1.50,1.05,.76,'sup_bench_'+idxS);

  // Tarima expositora delantera izquierda (lx=+2.85, lz=+2.15, despeja entrada central y mostrador izquierdo)
  addBox(g,1.22,.12,1.02,2.85,.06,2.15,mCrateWood);
  addBox(g,.64,.52,.58,2.68,.38,2.15,mHangarCrate,.08,0,0,true);
  addBox(g,.32,.40,.22,3.22,.32,2.24,mRedAccent,-.15,0,0,false);
  addComLantern(g,2.68,.64,2.15,mBrass,mLampWarm);
  addComBoxCol(cf,2.85,.45,2.15,1.26,.9,1.06,'sup_island_'+idxS);

  // Lámparas industriales colgantes + tablero de inventario en pared lateral izquierda
  for(const lx of [-2.2,2.2]){
   addCyl(g,.015,.015,.65,6,lx,2.68,1.4,mSteelDark,0,0,0,false);
   addCyl(g,.12,.28,.16,10,lx,2.30,1.4,mSteelDark,0,0,0,false);
   addCyl(g,.08,.08,.08,8,lx,2.22,1.4,mLampWarm,0,0,0,false);
  }
  addPlane(g,1.35,.90,5.12,1.76,-1.2,mSupplyNotice,-Math.PI/2);

  // Cajas y bidón en porche exterior (f=+5.1, r=-2.9 → lx=+2.9, lz=+5.1)
  const [sx,sz]=cf.toWorld(5.1,-2.9);
  if(!nearLadder(sx,sz,2.0)&&!isBlockedAt(sx,cf.floorY+.5,sz)){
   const sy=groundAt(sx,sz,cf.floorY+.35)-cf.floorY;
   addBox(g,1.15,.12,.95,2.9,sy+.06,5.1,mCrateWood);
   addBox(g,.66,.52,.58,2.75,sy+.38,5.1,mCrateWood,.12,0,0,true);
   addCyl(g,.24,.24,.78,10,3.8,sy+.39,5.05,mBlueDrum);
   addSolidBox(sx,cf.floorY+.5,sz,1.5,1.0,1.1,'sup_ext_'+idxS);
  }
  loreGrp.add(g);
 });

 // ============================================================================
 // 3) PARADAS DE BUS, CARTELERAS, PARQUEADERO, HANGAR ESTE Y BOYAS DE PLAYA
 // ============================================================================
 // 3A) 3 Paradas de Bus cubiertas
 [
  {cx:308.63,cz:-434.71,roofY:8.94},
  {cx:-368.78,cz:380.00,roofY:9.14},
  {cx:5.79,cz:10.38,roofY:7.74}
 ].forEach((bs,bi)=>{
  const g=new THREE.Group();
  const padY=bs.roofY-3.22;
  const ceilH=bs.roofY-padY;
  g.position.set(bs.cx,padY,bs.cz);
  // Cristal cortavientos trasero completo (de losa al techo, justo detrás de pilares verdes en z=+1.16)
  addBox(g,3.88,ceilH-.04,.06,-.16,ceilH*.5,1.16,mShelterGlass,0,0,0,false);
  addBox(g,3.96,.08,.10,-.16,ceilH-.04,1.16,mSteelDark,0,0,0,false);
  addBox(g,3.96,.08,.10,-.16,.04,1.16,mSteelDark,0,0,0,false);
  for(const mx of [-2.12,-.16,1.80])addBox(g,.07,ceilH,.09,mx,ceilH*.5,1.16,mSteelDark,0,0,0,false);
  // Tablero de ruta y horario centrado entre los pilares sobre el respaldo (doble cara legible + visera cálida)
  addBox(g,2.68,1.26,.08,-.16,2.14,1.08,mSteelDark);
  addPlane(g,2.54,1.14,-.16,2.14,1.035,mBusMap,Math.PI);
  addPlane(g,2.54,1.14,-.16,2.14,1.125,mBusMap,0);
  addBox(g,2.50,.06,.24,-.16,2.80,.98,mSteelDark,0,0,0,false);
  addBox(g,2.20,.05,.10,-.16,2.76,.94,mLampWarm,0,0,0,false);
  // Banca alineada sobre la losa de concreto (z=+0.06) frente a los pedestales grises + patas + apoyabrazos
  addBox(g,2.68,.38,.07,-.16,.70,.29,mWoodWarm);
  for(const lx of [-1.26,.94])addBox(g,.08,.44,.46,lx,.22,.06,mSteelDark);
  for(const lx of [-1.46,1.14])addBox(g,.08,.22,.50,lx,.58,.06,mSteelDark);
  // Maleta clara con correas, periódico doblado y paraguas amarillo visibles sobre la losa/banca
  addBox(g,.52,.34,.24,-.98,.66,.05,mCrateWood,.14,0,0,true);
  addBox(g,.54,.06,.26,-.98,.66,.05,mLeather,.14,0,0,false);
  addBox(g,.16,.06,.07,-.98,.85,.05,mBrass,.14,0,0,false);
  addBox(g,.32,.04,.24,.36,.51,.04,mWhiteClean,-.18,0,0,false);
  addCyl(g,.055,.018,.78,8,1.24,.40,-.02,mSafetyYel,0,.06,.16,false);
  addBox(g,.09,.09,.03,1.18,.80,-.02,mWoodDark,0,0,.16,false);
  // Bote de basura sobre la losa al costado este + poste indicador de parada en esquina oeste
  addCyl(g,.21,.18,.68,10,2.34,.34,.42,mSteelDark);
  addCyl(g,.22,.22,.05,10,2.34,.69,.42,mSteelLight,0,0,0,false);
  addCyl(g,.045,.05,2.55,8,-2.72,1.28,.16,mSteelDark);
  addBox(g,.56,.56,.08,-2.72,2.28,.16,mRedAccent);
  addBox(g,.38,.38,.10,-2.72,2.28,.16,mWhiteClean,0,0,0,false);
  addCyl(g,.09,.10,.16,8,-2.72,2.64,.16,mLampWarm,0,0,0,false);
  addNightPool(bs.cx-.16,padY+.04,bs.cz+.35,7.2,5.4,0,[1,.80,.44]);
  addNightHalo(bs.cx-.16,padY+2.7,bs.cz+.4,[1,.80,.44],12.5,bi*1.8);
  addNightHalo(bs.cx-2.72,padY+2.64,bs.cz+.16,[1,.80,.44],8.5,bi*2.3+.7);
  addNightLight(bs.cx-.16,padY+2.6,bs.cz+.3,[1,.80,.44],3.2);
  loreGrp.add(g);
 });

 // 3B) 3 Carteleras (Billboard_1) — macetero inferior + luminarias + avisos en marco
 for(const G of META.groups){
  if(G.name!=='Billboard_1')continue;
  for(let q=0;q<G.count;q+=6){
   let mnX=1e9,mxX=-1e9,mnY=1e9,mxY=-1e9,mnZ=1e9,mxZ=-1e9,nx=0,nz=0;
   for(let k=0;k<6;k++){
    const vi=idx[G.start+q+k],vx=pos[vi*3],vy=pos[vi*3+1],vz=pos[vi*3+2];
    if(vx<mnX)mnX=vx;if(vx>mxX)mxX=vx;if(vy<mnY)mnY=vy;if(vy>mxY)mxY=vy;if(vz<mnZ)mnZ=vz;if(vz>mxZ)mxZ=vz;
    nx+=nrm[vi*3];nz+=nrm[vi*3+2];
   }
   const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;
   const cx=(mnX+mxX)*.5,cz=(mnZ+mxZ)*.5,w=Math.max(2.2,Math.hypot(mxX-mnX,mxZ-mnZ));
   const gy=groundAt(cx,cz,mnY+1);
   const bg=new THREE.Group();bg.position.set(cx,gy,cz);bg.rotation.y=Math.atan2(nx,nz);
   // Jardineras laterales bajo los postes (despejan el centro para el atril de lore en cartelera sur)
   for(const sx of [-1,1]){
    addBox(bg,.95,.34,.55,sx*(w*.5+.14),.17,0,mWoodDark);
    addBox(bg,.82,.18,.42,sx*(w*.5+.14),.38,0,mFoliage,0,0,0,false);
    addBox(bg,.26,.09,.18,sx*(w*.38),.42,.36,mLampWarm,0,0,0,false);
   }
   addNightPool(cx+nx*1.3,gy+.05,cz+nz*1.3,6.8,4.6,Math.atan2(nx,nz),[1,.82,.48]);
   addNightHalo(cx+nx*.6,gy+2.8,cz+nz*.6,[1,.82,.48],12.0,q*.11);
   addNightLight(cx+nx*1.6,gy+2.2,cz+nz*1.6,[1,.82,.48],2.8);
   loreGrp.add(bg);
  }
 }

 // 3C) Parqueadero (52.1, 7.25) — caseta de control + pluma abierta junto al acceso norte (X[41.6..47.1])
 {
  const gx=39.2,gz=-19.6,gy=groundAt(gx,gz,6);
  const pg=new THREE.Group();pg.position.set(gx,gy,gz);
  addBox(pg,2.2,2.4,2.0,0,1.2,0,mTealClin);
  addBox(pg,2.5,.16,2.3,0,2.46,0,mSteelDark);
  addBox(pg,1.6,.95,2.04,0,1.42,0,mWarmGlass,0,0,0,false);
  addBox(pg,.36,1.15,.36,2.1,.58,.6,mSafetyYel);
  // Pluma levantada (~72 grados) dejando paso libre por el carril de acceso norte
  addBox(pg,.09,3.1,.09,2.1,2.35,.6,mRedAccent,0,0,-.30);
  addBox(pg,.10,.70,.10,2.1,1.45,.6,mWhiteClean,0,0,-.30,false);
  addSolidBox(gx,gy+1.2,gz,2.3,2.4,2.1,'parking_booth');
  // Conos reflectivos flanqueando el acceso sin invadir el carril
  addCyl(pg,.05,.20,.56,8,1.9,.28,-1.1,mRedAccent);
  addCyl(pg,.05,.20,.56,8,8.3,.28,-1.1,mRedAccent);
  // Losa caminable/conducible del Nivel 1 del Parqueadero (top Y=4.38)
  if(typeof window!=='undefined'&&typeof window.__boisAddWalkBox==='function'){
   window.__boisAddWalkBox(34.55,69.69,3.8,4.38,-18.45,32.95,'parking_ground_slab');
  }
  addNightPool(gx,gy+.05,gz,6.4,6.4,0,[1,.80,.46]);
  addNightHalo(gx,gy+1.9,gz,[1,.80,.46],11.0,1.1);
  addNightLight(gx+2.4,gy+2.3,gz,[1,.80,.46],3.2);
  for(const dy of [4.42,9.10,13.80]){
   for(const dz of [-8.0,8.0,22.0]){
    addNightPool(52.1,dy,dz,16.5,14.5,0,[.96,.88,.70]);
    addNightHalo(52.1,dy+3.2,dz,[.96,.88,.70],15.5,dy+dz*.1);
   }
   addNightLight(52.1,dy+3.1,7.0,[.96,.88,.70],3.2);
  }
  loreGrp.add(pg);
 }

 // 3D) Hangar Este — exterior oeste + interior completo con grúa puente, Lote #37 y portones sellados
 {
  const hx=344.2,hz=372.0,hy=groundAt(hx,hz,6);
  const hg=new THREE.Group();hg.position.set(hx,hy,hz);
  for(const dz of [-4.2,4.2]){
   addBox(hg,1.25,.14,1.25,0,.07,dz,mCrateWood);
   addBox(hg,.96,.52,.96,0,.40,dz,mPoolTile);
   addBox(hg,.74,.58,.74,0,.95,dz,mHangarCrate,.15,0,0,true);
   addSolidBox(hx,hy+.6,hz+dz,1.3,1.2,1.3,'hangar_pallet_'+dz);
  }
  addBox(hg,.14,.14,10.2,.9,1.02,0,mSafetyYel);
  for(const pz of [-5.2,0,5.2])addCyl(hg,.06,.06,1.12,8,.9,.56,pz,mSteelDark);
  loreGrp.add(hg);

  // Interior del Hangar (X[346..422], Z[312..432], suelo Y=4.0, techo interior Y=24.5)
  const hin=new THREE.Group();
  const hFl=groundAt(384.0,372.0,6);
  hin.position.set(384.0,hFl,372.0);
  // Vigas del techo y grúa puente amarilla
  for(const dz of [-32,-10,12,34]){
   addBox(hin,68.0,.65,.55,0,18.2,dz,mSteelDark,0,0,0,false);
   addCyl(hin,.03,.03,1.4,6,-14,17.3,dz,mSteelDark,0,0,0,false);
   addCyl(hin,.03,.03,1.4,6,14,17.3,dz,mSteelDark,0,0,0,false);
   addBox(hin,4.2,.14,.32,-14,16.5,dz,mLampClin,0,0,0,false);
   addBox(hin,4.2,.14,.32,14,16.5,dz,mLampClin,0,0,0,false);
  }
  // Puente grúa viajero + polipasto
  addBox(hin,66.0,.85,.80,0,16.9,-4.0,mSafetyYel,0,0,0,false);
  addBox(hin,2.4,1.1,1.6,-2.0,16.2,-4.0,mSteelDark,0,0,0,false);
  addCyl(hin,.03,.03,6.4,6,-2.0,12.5,-4.0,mSteelLight,0,0,0,false);
  addBox(hin,.55,.45,.55,-2.0,9.2,-4.0,mSafetyYel,0,0,0,false);

  // Portones abiertos Norte (Z≈314, X[364..399]) y Sur (Z≈429, X[399..411]) con sellos de servicio
  addBox(hin,14.5,1.05,.38,-2.2,11.6,-58.0,mSteelDark,0,0,0,false);
  addPlane(hin,13.6,.88,-2.2,11.6,-58.22,mHangarSeal,Math.PI);
  addPlane(hin,13.6,.88,-2.2,11.6,-57.78,mHangarSeal,0);
  addBox(hin,10.8,1.05,.38,21.1,11.6,57.2,mSteelDark,0,0,0,false);
  addPlane(hin,10.0,.88,21.1,11.6,57.42,mHangarSeal,0);
  addPlane(hin,10.0,.88,21.1,11.6,56.98,mHangarSeal,Math.PI);

  // Estibado Lote #37, cajas abiertas, diablito y mesa logística junto al muro oeste interior
  for(const [dx,dz] of [[-26,-18],[-26,-8],[-26,12],[25,-22],[25,6]]){
   addBox(hin,1.9,.16,1.9,dx,.08,dz,mCrateWood);
   addBox(hin,1.35,.72,1.35,dx,.52,dz,mPoolTile);
   addBox(hin,.94,.78,.94,dx+.18,1.27,dz-.12,mHangarCrate,.18,0,0,true);
   addBox(hin,.94,.08,.94,dx+.78,.04,dz+.75,mCrateWood,.42,0,0,false);
   addCyl(hin,.26,.26,.88,10,dx-1.45,.44,dz+.85,mBlueDrum);
   addSolidBox(384.0+dx,hFl+.8,372.0+dz,2.5,1.6,2.5,'hangar_in_'+dx+'_'+dz);
  }
  // Diablito rojo de carga junto a los palés
  addBox(hin,.58,.06,.48,-24.2,.04,-14.0,mRedAccent,0,0,0,false);
  addBox(hin,.06,1.25,.06,-24.48,.62,-13.75,mRedAccent,-.24,0,0,false);
  addBox(hin,.06,1.25,.06,-23.92,.62,-13.75,mRedAccent,-.24,0,0,false);
  // Mesa logística con plano de Poolrooms y referencia al Tren de diciembre
  addBox(hin,2.2,.08,1.05,-25.5,.82,2.0,mWoodWarm);
  for(const lx of [-.95,.95])for(const lz of [-.40,.40])addBox(hin,.08,.80,.08,-25.5+lx,.40,2.0+lz,mSteelDark);
  addPlane(hin,1.25,.82,-25.5,.87,2.0,mHangarPlan,0,-Math.PI/2);
  addCyl(hin,.09,.12,.26,8,-24.7,.98,1.72,mLampWarm,0,0,0,false);
  addSolidBox(384.0-25.5,hFl+.5,372.0+2.0,2.3,1.0,1.2,'hangar_desk');
  for(const dz of [-24,24]){
   addNightPool(384.0,hFl+.06,372.0+dz,32,32,0,[.84,.94,1]);
   addNightHalo(384.0,hFl+14,372.0+dz,[.84,.94,1],18.0,dz);
  }
  addNightPool(342.0,hy+.06,372.0,12,12,0,[1,.82,.48]);
  addNightHalo(344.0,hy+4.0,372.0,[1,.82,.48],12.0,2.2);
  addNightLight(342.0,hy+3.2,372.0,[1,.82,.48],3.4);
  loreGrp.add(hin);
 }

 // 3E) Playa del Regreso (BEACH ~ [420,-380]) — muelle corto, cabos, letrero, huellas de auto y boyas
 {
  let bx=420,bz=-380,waterLvl=1.4;
  try{if(Array.isArray(BEACH)){bx=BEACH[0];bz=BEACH[1]}}catch(_){}
  try{if(typeof WL==='number')waterLvl=WL}catch(_){}
  let seaDir=null,bestSea=-1;
  for(let a=0;a<16;a++){
   const ang=a*Math.PI/8,dx=Math.cos(ang),dz=Math.sin(ang);
   let score=0;
   for(let d=18;d<=70;d+=10)if(hAt(bx+dx*d,bz+dz*d)<waterLvl-.5)score++;
   if(score>bestSea){bestSea=score;seaDir={dx,dz,ang}}
  }
  if(seaDir&&bestSea>=2){
   let shoreD=0;
   for(let d=6;d<=75;d+=2){if(hAt(bx+seaDir.dx*d,bz+seaDir.dz*d)<waterLvl-.08){shoreD=d;break}}
   if(shoreD>=10){
    const px=bx+seaDir.dx*(shoreD+4),pz=bz+seaDir.dz*(shoreD+4);
    const pg=new THREE.Group();pg.position.set(px,waterLvl,pz);pg.rotation.y=Math.atan2(seaDir.dx,seaDir.dz);
    addBox(pg,2.2,.14,9.6,0,.55,0,mWoodWarm);
    for(const lx of [-.95,.95])for(const lz of [-4.0,0,4.0]){
     addCyl(pg,.10,.12,1.8,8,lx,-.05,lz,mWoodDark);
     const coil=new THREE.Mesh(trackGeo(new THREE.TorusGeometry(.16,.045,8,14)),mCanvasCream);
     coil.rotation.x=Math.PI/2;coil.position.set(lx,.64,lz);pg.add(coil);
    }
    addBox(pg,.68,.46,.58,-.45,.85,-2.6,mCrateWood,.18,0,0,true);
    addBox(pg,.48,.12,.48,.55,.68,3.6,mSafetyYel,0,0,0,false);
    // Poste con farol cálido y letrero de última barcaza en arranque del muelle
    addCyl(pg,.05,.06,2.15,8,-.92,1.62,-3.8,mWoodDark);
    addCyl(pg,.13,.15,.22,8,-.92,2.72,-3.8,mLampWarm,0,0,0,false);
    addNightHalo(px-Math.cos(seaDir.ang)*.92-seaDir.dx*3.8,waterLvl+2.72,pz+Math.sin(seaDir.ang)*.92-seaDir.dz*3.8,[1,.78,.42],10.0,3.1);
    addNightPool(px,waterLvl+.58,pz,4.2,9.2,pg.rotation.y,[1,.76,.38]);
    addNightLight(px-seaDir.dx*2.5,waterLvl+2.6,pz-seaDir.dz*2.5,[1,.78,.42],2.9);
    addBox(pg,1.18,.62,.08,.92,1.52,-3.6,mWoodDark,0,.35,0);
    addPlane(pg,1.08,.54,.90,1.52,-3.55,mPierSign,0);
    for(let bi=0;bi<2;bi++){
     const bd=shoreD+22+bi*18,side=(bi===0?-7:8);
     const bxx=bx+seaDir.dx*bd-seaDir.dz*side,bzz=bz+seaDir.dz*bd+seaDir.dx*side;
     if(hAt(bxx,bzz)<waterLvl-.4){
      const bg=new THREE.Group();bg.position.set(bxx,waterLvl,bzz);
      addCyl(bg,.52,.58,.46,12,0,.15,0,bi?mRedAccent:mTealClin);
      addCyl(bg,.08,.12,1.25,8,0,.95,0,mSteelDark);
      addCyl(bg,.14,.14,.22,8,0,1.65,0,bi?mBuoyRed:mBuoyGreen,0,0,0,false);
      loreGrp.add(bg);
     }
    }
    loreGrp.add(pg);
    // Huellas persistentes de neumáticos sobre la arena hacia el embarcadero
    const txGrp=new THREE.Group();
    const sx0=bx-8,sz0=bz+10,ex0=bx+seaDir.dx*(shoreD-3.5),ez0=bz+seaDir.dz*(shoreD-3.5);
    const steps=8;
    for(let ti=0;ti<steps;ti++){
     const f0=ti/steps,f1=(ti+1)/steps;
     const xA=sx0+(ex0-sx0)*f0,zA=sz0+(ez0-sz0)*f0;
     const xB=sx0+(ex0-sx0)*f1,zB=sz0+(ez0-sz0)*f1;
     const mx=(xA+xB)*.5,mz=(zA+zB)*.5,segL=Math.hypot(xB-xA,zB-zA)+.2;
     const gy=groundAt(mx,mz,6);
     if(gy>waterLvl+.06){
      const tr=new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75,segL)),mTireTrack);
      tr.rotation.order='YXZ';
      tr.rotation.y=Math.atan2(xB-xA,zB-zA);
      tr.rotation.x=-Math.PI/2;
      tr.position.set(mx,gy+.04,mz);
      tr.receiveShadow=true;
      txGrp.add(tr);
     }
    }
    loreGrp.add(txGrp);
   }
  }
 }

 // 3F) La Cumbre (Mirador -174.93, -268.45) — estación meteorológica en techo + mesa con binoculares
 {
  const cx=-174.93,cz=-268.45,deckY=60.26,roofY=62.77;
  const cg=new THREE.Group();cg.position.set(cx,0,cz);
  // Mástil meteorológico sobre la cubierta del techo (no añade BLOCK_BOXES altos)
  addCyl(cg,.045,.065,2.25,8,-.65,roofY+1.12,-.55,mSteelLight);
  addBox(cg,.36,.44,.24,-.65,roofY+.68,-.36,mBrass);
  addBox(cg,.09,.09,.06,-.65,roofY+.78,-.23,mEmberGlow,0,0,0,false);
  // Pluviómetro + antena Yagi apuntando a las Torres Gemelas
  addCyl(cg,.11,.11,.36,10,.82,roofY+.18,-.58,mSteelLight);
  const yagiYaw=Math.atan2(-18.3-cx,-16.5-cz);
  const yg=new THREE.Group();yg.position.set(.58,roofY+.78,.48);yg.rotation.y=yagiYaw;
  addCyl(yg,.03,.04,.82,6,0,-.36,0,mSteelDark);
  addBox(yg,.04,.04,1.25,0,.04,0,mBrass);
  for(const oz of [-.42,-.12,.18,.48])addBox(yg,.56,.03,.03,0,.04,oz,mSteelLight);
  cg.add(yg);
  // Anemómetro de 3 cazoletas giratorio (noMerge)
  const anem=new THREE.Group();anem.userData.noMerge=true;anem.position.set(-.65,roofY+2.28,-.55);
  const aHub=new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(.05,.05,.08,8)),mBrass);
  anem.add(aHub);
  for(let k=0;k<3;k++){
   const ang=k*(Math.PI*2/3);
   const arm=new THREE.Mesh(trackGeo(new THREE.BoxGeometry(.34,.02,.02)),mSteelLight);
   arm.position.set(Math.cos(ang)*.17,0,Math.sin(ang)*.17);arm.rotation.y=-ang;
   const cup=new THREE.Mesh(trackGeo(new THREE.SphereGeometry(.055,8,6)),mBrass);
   cup.position.set(Math.cos(ang)*.34,0,Math.sin(ang)*.34);
   anem.add(arm,cup);
  }
  cg.add(anem);animParts.push({kind:'spin',obj:anem,spd:1.9});
  // Veleta oscilante
  const vane=new THREE.Group();vane.userData.noMerge=true;vane.position.set(-.65,roofY+1.88,-.55);
  const vRod=new THREE.Mesh(trackGeo(new THREE.BoxGeometry(.025,.025,.58)),mBrass);
  const vFin=new THREE.Mesh(trackGeo(new THREE.BoxGeometry(.02,.15,.18)),mRedAccent);vFin.position.z=-.24;
  vane.add(vRod,vFin);cg.add(vane);animParts.push({kind:'vane',obj:vane,base:.45,amp:.30});
  // Mesa de campaña con bitácora y binoculares en el rincón NO de la plataforma (despeja escalera en +Z)
  addBox(cg,.78,.05,.48,-1.10,deckY+.74,-1.00,mWoodWarm);
  for(const lx of [-.32,.32])for(const lz of [-.18,.18])addBox(cg,.04,.74,.04,-1.10+lx,deckY+.37,-1.00+lz,mSteelDark);
  addBox(cg,.30,.03,.22,-1.24,deckY+.78,-1.02,mMedLedger,.22,0,0,false);
  const bYaw=Math.atan2(0-cx,-55-cz);
  addCyl(cg,.035,.045,.26,8,-.92,deckY+.84,-.94,mSteelDark,bYaw,Math.PI*.45,0,false);
  addCyl(cg,.035,.045,.26,8,-.84,deckY+.84,-.94,mBrass,bYaw,Math.PI*.45,0,false);
  loreGrp.add(cg);
 }

 // 3G) Plaza Central — Pedestal astronómico de calibración entre las Torres Gemelas
 {
  const px=-18.3,pz=-16.5,py=groundAt(px,pz,6);
  const pzg=new THREE.Group();pzg.position.set(px,py,pz);
  addBox(pzg,1.55,.24,1.55,0,.12,0,mSlateCap);
  addBox(pzg,.92,.90,.92,0,.69,0,mSteelDark);
  addBox(pzg,1.02,.08,1.02,0,1.16,0,mBrass);
  const head=new THREE.Group();head.position.set(0,1.26,0);head.rotation.x=-.52;
  const dialBox=new THREE.Mesh(trackGeo(new THREE.BoxGeometry(.76,.08,.76)),mSteelDark);
  const dialFace=new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(.66,.66)),mPlazaDial);
  dialFace.rotation.x=-Math.PI/2;dialFace.position.y=.045;
  head.add(dialBox,dialFace);
  const needlePiv=new THREE.Group();needlePiv.userData.noMerge=true;needlePiv.position.set(0,.055,0);needlePiv.rotation.x=-Math.PI/2;
  const handMesh=new THREE.Mesh(trackGeo(new THREE.BoxGeometry(.03,.26,.02)),mBrass);
  handMesh.position.y=.11;
  needlePiv.add(handMesh);head.add(needlePiv);animParts.push({kind:'dial',obj:needlePiv,spd:.16});
  pzg.add(head);
  addSolidBox(px,py+.6,pz,1.5,1.2,1.5,'plaza_calibrator');
  loreGrp.add(pzg);
 }

 // 3H) Graderías del Sur (-17.5, 394.5) caminables + huella oculta del tren de diciembre (-28.5, 384.0)
 {
  const gx=-17.5,gz=394.0;
  let baseY=groundAt(gx,gz,8);
  for(const tz of [392.0,394.0,396.0])baseY=Math.min(baseY,groundAt(gx,tz,8));
  const gg=new THREE.Group();gg.position.set(gx,baseY,gz);
  const tiers=[{z:1.4,h:.45},{z:0,h:.92},{z:-1.4,h:1.40}];
  for(const tr of tiers){
   addBox(gg,10.6,tr.h+.75,1.42,0,(tr.h-.75)*.5,tr.z,mSlateCap);
   addBox(gg,10.2,.08,.56,0,tr.h+.06,tr.z-.18,mWoodWarm);
   if(typeof window!=='undefined'&&typeof window.__boisAddWalkBox==='function'){
    window.__boisAddWalkBox(gx-5.2,gx+5.2,baseY-.6,baseY+tr.h+.08,gz+tr.z-.71,gz+tr.z+.71,'bleacher_tier_'+tr.z);
   }
  }
  // Baranda trasera + postes laterales + farolillos cálidos + manta y termos
  addBox(gg,10.6,.95,.14,0,1.88,-2.12,mSteelDark);
  addSolidBox(gx,baseY+1.4,gz-2.12,10.6,2.2,.24,'bleacher_back');
  for(const sx of [-5.2,5.2]){
   addBox(gg,.12,1.55,4.2,sx,.85,0,mSteelDark);
   addCyl(gg,.06,.07,1.45,8,sx,1.15,2.05,mSteelDark);
   addCyl(gg,.13,.15,.22,8,sx,1.94,2.05,mLampWarm,0,0,0,false);
  }
  addBox(gg,.68,.09,.48,-1.8,tiers[1].h+.13,tiers[1].z-.15,mRedAccent,.18,0,0,false);
  addCyl(gg,.06,.06,.24,8,1.3,tiers[0].h+.22,tiers[0].z-.12,mSteelLight);
  addCyl(gg,.055,.055,.22,8,1.55,tiers[0].h+.21,tiers[0].z-.18,mBrass);
  loreGrp.add(gg);

  // Ramal fantasma aislado entre los pinos al oeste de las gradas (sin vía continua)
  const rx=-28.5,rz=384.0,ry=groundAt(rx,rz,8);
  const rg=new THREE.Group();rg.position.set(rx,ry,rz);rg.rotation.y=.42;
  for(const dz of [-.75,.0,.75])addBox(rg,1.55,.12,.22,0,.04,dz,mWoodDark,.04,0,0,true);
  for(const sx of [-.52,.52])addBox(rg,.07,.10,2.55,sx,.13,0,mBrickOven);
  addCyl(rg,.07,.08,1.05,8,-1.25,.52,-.2,mSlateCap);
  addBox(rg,.42,.26,.08,-1.25,.92,-.2,mWhiteClean,0,0,0,false);
  loreGrp.add(rg);
 }

 // 3I) El Puente (99, -174.4, ang=0.98283) — ducto eléctrico interno + placa KM 0.5 al costado de Lore #07
 {
  const BR={cx:99,cz:-174.4,ang:.98283,L:140.7,W:9.8,yt:1.97};
  const pg=new THREE.Group();pg.position.set(BR.cx,BR.yt,BR.cz);pg.rotation.y=BR.ang;
  // Ducto metálico continuo por el bordillo opuesto (z=-4.56) + caja de registro en mitad del tramo
  addBox(pg,BR.L-4,.09,.09,0,.29,-4.56,mSteelDark,0,0,0,false);
  addBox(pg,.68,.46,.22,0,.44,-4.50,mSteelDark);
  addBox(pg,.10,.10,.05,0,.48,-4.38,mLampWarm,0,0,0,false);
  // Hito kilométrico junto a la baranda sur (lx=+4.4 m, lejos del atril de Lore #07 en lx=0)
  addCyl(pg,.05,.06,1.25,8,4.4,.62,4.58,mSteelDark);
  addBox(pg,1.15,.56,.08,4.4,1.22,4.55,mSteelDark);
  addPlane(pg,1.06,.48,4.4,1.22,4.50,mBridgePlaque,Math.PI);
  loreGrp.add(pg);
 }

  // 3J) Galería del Lago (X[3.3..17.5], Z=104) — Acceso físico peatonal y acuático a los Poolrooms (Nivel 37)
 {
  const cz=104.0,deckY=2.52,entryPadY=2.36,basinY=1.15,roofY=5.45;
  const gg=new THREE.Group();gg.position.set(0,0,cz);
  const addWalk=(x0,x1,yMin,yTop,z0,z1,tag)=>{
   if(typeof window!=='undefined'&&typeof window.__boisAddWalkBox==='function'){
    window.__boisAddWalkBox(x0,x1,yMin,yTop,cz+z0,cz+z1,tag);
   }
  };

  // Plataforma de acceso en la orilla este (bloques adyacentes sin caras coplanares para evitar Z-fighting)
  addBox(gg,1.8,2.72,4.8,16.70,entryPadY-1.44,0,mSlateCap);
  addBox(gg,1.8,.08,4.8,16.70,entryPadY-.04,0,mPoolWall);
  addWalk(15.80,17.65,.6,entryPadY,-2.4,2.4,'pool_entry_pad');

  addBox(gg,2.6,2.91,4.8,14.50,deckY-1.545,0,mSlateCap);
  addBox(gg,2.6,.09,4.8,14.50,deckY-.045,0,mPoolWall);
  addWalk(13.15,15.80,.6,deckY,-2.4,2.4,'pool_entry_deck');

  // Muretes laterales cerrando los huecos de la terraza de llegada y barandillas de acceso
  for(const sz of [-2.52,2.52]){
   addBox(gg,2.56,1.18,.24,14.52,deckY+.59,sz,mPoolWall);
   addBox(gg,2.58,.10,.28,14.52,deckY+1.23,sz,mSlateCap);
   addSolidBox(14.52,deckY+.6,cz+sz,2.60,1.4,.32,'pool_deck_parapet_'+sz);
   // Pasamanos sobre la rampa de acceso (X=15.9..17.45)
   addCyl(gg,.035,.035,.92,8,16.05,entryPadY+.46,sz*.96,mSteelDark);
   addCyl(gg,.035,.035,.92,8,17.30,entryPadY+.46,sz*.96,mSteelDark);
   addCyl(gg,.032,.032,1.50,8,16.68,entryPadY+.92,sz*.96,mBrass,0,0,Math.PI/2);
   addSolidBox(16.68,entryPadY+.5,cz+sz*.96,1.60,1.1,.24,'pool_entry_rail_'+sz);
  }

  // Pilotes y bolardos de bronce/acero para frenar el auto y guiar el paso peatonal
  for(const lx of [13.5,16.2])for(const lz of [-2.15,2.15])addCyl(gg,.13,.15,3.2,8,lx,0.9,lz,mSlateCap);
  for(const lz of [-2.05,2.05]){
   addCyl(gg,.11,.13,.92,10,16.95,entryPadY+.46,lz,mSteelDark);
   addCyl(gg,.13,.13,.08,10,16.95,entryPadY+.94,lz,mBrass);
   addSolidBox(16.95,entryPadY+.5,cz+lz,.42,1.1,.42,'pool_bollard_'+lz);
  }

  // Caja de suministros de servicio y linterna cálida (sin losa estirada de azulejo encima)
  addBox(gg,.78,.46,.78,14.1,deckY+.23,1.88,mCrateWood);
  addBox(gg,.82,.06,.82,14.1,deckY+.48,1.88,mWoodDark);
  addCyl(gg,.09,.09,.04,8,14.1,deckY+.53,1.88,mBrass);
  addCyl(gg,.07,.09,.22,8,14.1,deckY+.65,1.88,mLampWarm,0,0,0,false);
  addSolidBox(14.1,deckY+.4,cz+1.88,.92,.9,.92,'pool_crate');

  // Pabellón cerámico cubierto sobre el agua (X[3.11..13.23], Z[-3.82..+3.82])
  // Muros laterales norte y sur (X=3.59..13.20): zócalo aguamarina abajo (0..1.65) y azulejo blanco arriba (1.65..roofY)
  for(const sz of [-3.6,3.6]){
   addBox(gg,9.61,roofY-1.65,0.44,8.395,1.65+(roofY-1.65)*.5,sz,mPoolWall);
   addBox(gg,9.61,1.65,0.46,8.395,.825,sz,mPoolAqua);
   addSolidBox(8.395,2.8,cz+sz,9.7,5.6,.56,'pool_wall_'+sz);
  }
  // Pilares de entrada este (X=13.0, Z=±2.10..±3.38) cerrando a ras contra los muros laterales
  for(const sz of [-2.74,2.74]){
   addBox(gg,.46,roofY-1.65,1.28,13.0,1.65+(roofY-1.65)*.5,sz,mPoolWall);
   addBox(gg,.48,1.65,1.28,13.0,.825,sz,mPoolAqua);
   addSolidBox(13.0,2.8,cz+sz,.56,5.6,1.38,'pool_pillar_13_'+sz);
  }
  // Muro de cierre oeste (X=3.35, Z=-3.82..+3.82): sella completamente el hueco al final de la escalera
  addBox(gg,.48,roofY-1.65,7.64,3.35,1.65+(roofY-1.65)*.5,0,mPoolWall);
  addBox(gg,.50,1.65,7.64,3.35,.825,0,mPoolAqua);
  addSolidBox(3.35,2.8,cz,0.58,5.6,7.64,'pool_west_wall');

  // Dinteles entre pilares (Z=-2.10..+2.10) y letreros centrados sin solapamientos
  addBox(gg,.46,1.35,4.20,13.0,4.775,0,mPoolWall);
  addBox(gg,.08,1.02,3.72,13.27,4.52,0,mSlateCap);
  addPlane(gg,3.60,.94,13.315,4.52,0,mPoolHeader,Math.PI/2);
  addBox(gg,.44,1.35,4.20,5.4,4.775,0,mPoolWall);
  addPlane(gg,3.2,.82,5.625,4.78,0,mPoolLakeSign,Math.PI/2);

  // Techo de pizarra y cielo raso con hueco de tragaluz y zona oscura sobre el portal
  addBox(gg,10.3,.36,2.2,8.20,roofY+.18,-2.8,mSlateCap);
  addBox(gg,10.3,.36,2.2,8.20,roofY+.18,2.8,mSlateCap);
  addBox(gg,2.6,.36,3.4,12.0,roofY+.18,0,mSlateCap);
  addBox(gg,2.8,.36,3.4,4.5,roofY+.18,0,mSlateCap);
  addBox(gg,4.8,.10,3.4,8.3,roofY+.28,0,mCoolGlass,0,0,0,false);
  for(const lx of [4.6,6.8,10.0])addBox(gg,1.8,.08,.46,lx,roofY-.04,0,mLampClin,0,0,0,false);

  // 6 peldaños cerámicos descendentes sin Z-fighting (cuerpo blanco abajo + huella aguamarina arriba)
  const stepYs=[2.38,2.22,2.06,1.90,1.74,1.56];
  for(let si=0;si<stepYs.length;si++){
   const sx1=13.2-si*1.0,sx0=sx1-1.0,sy=stepYs[si];
   addBox(gg,1.00,sy+0.24,4.20,(sx0+sx1)*.5,(sy-0.36)*.5,0,mPoolWall);
   addBox(gg,1.02,.06,4.20,(sx0+sx1)*.5,sy-.03,0,mPoolAqua);
   addWalk(sx0,sx1,0.0,sy,-2.10,2.10,'pool_step_'+si);
  }
  // Bordillos escalonados laterales con postes verticales uniformes y pasamanos paralelo a la escalera
  const railSlope=Math.atan2(3.42-2.46,13.2-7.2);
  const railLen=Math.hypot(6.0,0.96)+0.16;
  for(const sz of [-2.28,2.28]){
   for(let si=0;si<stepYs.length;si++){
    const sx1=13.2-si*1.0,sx0=sx1-1.0,cx=(sx0+sx1)*.5,curbY=stepYs[si]+.34;
    addBox(gg,1.00,curbY-.06,.36,cx,(curbY-.06)*.5,sz,mPoolAqua);
    addBox(gg,1.00,.06,.38,cx,curbY-.03,sz,mPoolWall);
    if(si===0||si===2||si===4||si===5){
     const railY=2.94+(cx-10.2)*(0.96/6.0);
     const postH=railY-curbY;
     addCyl(gg,.035,.035,postH,8,cx,curbY+postH*.5,sz,mSteelDark);
    }
   }
   addCyl(gg,.045,.045,railLen,8,10.2,2.94,sz,mBrass,0,0,-Math.PI/2+railSlope);
   addSolidBox(10.2,2.4,cz+sz,6.2,2.2,.38,'pool_rail_'+sz);
  }

  // Vestíbulo inundado de agua cristalina a la altura del tobillo (yTop=1.15 < WL=1.40, sin activar nado)
  addBox(gg,4.2,1.35,6.8,5.3,basinY-.675,0,mPoolAqua);
  addPlane(gg,3.61,6.72,5.395,basinY+.10,0,mPoolShallowWater,0,-Math.PI/2);
  addWalk(3.2,7.4,-0.5,basinY,-3.4,3.4,'pool_basin_floor');

  // Arco interior del umbral, fondo luminoso del portal (tapa el horizonte) y rejilla sumergida (X=5.4)
  for(const sz of [-2.74,2.74]){
   addBox(gg,.44,roofY-1.65,1.28,5.4,1.65+(roofY-1.65)*.5,sz,mPoolWall);
   addBox(gg,.46,1.65,1.28,5.4,.825,sz,mPoolAqua);
   addSolidBox(5.4,2.8,cz+sz,.52,5.6,1.36,'pool_inner_pier_'+sz);
  }
  addBox(gg,1.52,.04,2.32,5.4,basinY+.02,0,mBrass,0,0,0,false);
  addBox(gg,1.34,.05,2.14,5.4,basinY+.025,0,mPoolGlowFloor,0,0,0,false);

  // Fondo luminoso del nicho oeste (X=3.615) para profundidad infinita de Poolrooms al mirar desde arriba
  addPlane(gg,6.72,3.80,3.615,2.76,0,mPoolPortalBack,Math.PI/2);

  // Velo luminoso turquesa animado del umbral (noMerge)
  const veil=new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.2,3.2)),mPoolPortalVeil);
  veil.position.set(5.4,2.72,0);
  veil.rotation.y=Math.PI/2;
  veil.userData.noMerge=true;
  gg.add(veil);
  animParts.push({kind:'shimmer',obj:veil,base:.30,amp:.10});
  addNightHalo(13.3,4.55,cz,[.55,.94,1],10.5,4.1);
  addNightHalo(8.2,roofY-.1,cz,[.45,.95,1],12.5,5.3);
  addNightHalo(4.6,2.72,cz,[.50,.98,1],11.0,2.7);
  addNightPool(15.2,deckY+.04,cz,5.6,4.8,0,[.55,.92,1]);
  addNightLight(14.4,deckY+2.6,cz,[.55,.94,1],3.0);
  addNightLight(5.2,3.1,cz,[.48,.96,1],3.6);

  loreGrp.add(gg);

  // Control físico de entrada al Nivel 37 sin teletransporte
  let portalCd=0,portalHinted=false;
  window.__boisSetPoolPortalCooldown=sec=>{portalCd=Math.max(portalCd,Number(sec)||3.0);portalHinted=true};
  window.__boisStepPoolPortal=dt=>{
   if(portalCd>0)portalCd=Math.max(0,portalCd-dt);
   if(typeof S==='undefined'||!S.on||S.fly)return;
   if(typeof PR==='undefined'||PR.on||typeof PR.enter!=='function')return;
   if(typeof CAR!=='undefined'&&CAR.on)return;
   if(typeof AP!=='undefined'&&AP.lock)return;
   const nearApproach=S.x>=6.5&&S.x<=12.5&&Math.abs(S.z-cz)<=2.6&&S.y<=4.2;
   if(nearApproach&&!portalHinted&&portalCd<=0){
    portalHinted=true;
    if(typeof showMsg==='function')showMsg('🏊 Galería del Lago · Desciende al umbral turquesa para entrar a los Poolrooms');
   }else if(S.x>14.2||Math.abs(S.z-cz)>5.5){
    portalHinted=false;
   }
   const inPortal=S.x>=3.25&&S.x<=6.25&&Math.abs(S.z-cz)<=2.15&&S.y>=0.15&&S.y<=3.7;
   if(inPortal&&portalCd<=0){
    portalCd=3.2;
    portalHinted=true;
    PR.enter([15.4,cz],-Math.PI/2);
   }
  };
 }

 // 3K) Farolas de pueblo, charcos de luz en el suelo, halos atmosféricos y luces dinámicas de cercanía
 const nightLights=[];
 {
  const nightGlowGrp=new THREE.Group();
  nightGlowGrp.name='BOIS_NIGHT_GLOW';
  nightGlowGrp.userData.noMerge=true;
  loreGrp.add(nightGlowGrp);

  // Faroles en torres mirador existentes
  if(typeof __treeWatchtowers!=='undefined'&&Array.isArray(__treeWatchtowers)){
   for(let ti=0;ti<__treeWatchtowers.length;ti++){
    const tw=__treeWatchtowers[ti];
    addNightHalo(tw.cx,tw.mxY+.2,tw.cz,[1,.80,.42],12.5,ti*1.9);
   }
  }

  // Farolas cálidas en los bordes de los caminos de Plaza Central, Pueblo SO y Pueblo NE
  const villageLamps=[];
  const trailBits=typeof TRAIL_MASK_B64==='string'?atob(TRAIL_MASK_B64):'';
  if(trailBits){
   const isTrail=(x,z)=>{
    const ix=Math.max(0,Math.min(511,Math.round((500-x)*.511)));
    const iy=Math.max(0,Math.min(511,Math.round((500-z)*.511)));
    const k=iy*512+ix;
    return (trailBits.charCodeAt(k>>3)&(1<<(k&7)))!==0;
   };
   const zones=[
    {x0:-60,x1:35,z0:-68,z1:55,max:10},
    {x0:-430,x1:-220,z0:300,z1:410,max:7},
    {x0:175,x1:350,z0:-485,z1:-290,max:7}
   ];
   const avoidPts=[
    [420,-380],[-13,42.5],[52,40],[-18,-32],[336,372],[-175,-280],[102.33,-172.18],[-15,-55],[-17.5,400],
    [-30.81,-46.9],[284.57,-446.57],[-405.38,324.36],[283.57,-390.57],
    [-4.22,-44.4],[311.16,-445.72],[-405.47,381],[364.25,272.47],
    [-30.8,3.6],[-381.56,347.16],[309.7,-471.3],
    [-381.57,380.1],[-7,10.49],[284.3,-472.2]
   ];
   for(const zn of zones){
    let cnt=0;
    for(let x=zn.x0;x<=zn.x1&&cnt<zn.max;x+=5){
     for(let z=zn.z0;z<=zn.z1&&cnt<zn.max;z+=5){
      if(isTrail(x,z))continue;
      if(!(isTrail(x+2.6,z)||isTrail(x-2.6,z)||isTrail(x,z+2.6)||isTrail(x,z-2.6)))continue;
      const gy=groundAt(x,z,20),hy=typeof hAt==='function'?hAt(x,z):gy;
      if(hy<2.4||Math.abs(gy-hy)>.35)continue;
      if(isBlockedAt(x,gy+.5,z))continue;
      if(typeof hAt==='function'&&Math.hypot(hAt(x+2,z)-hAt(x-2,z),hAt(x,z+2)-hAt(x,z-2))*.25>.32)continue;
      if(nearLadder(x,z,3.5))continue;
      if(avoidPts.some(p=>Math.hypot(x-p[0],z-p[1])<8.5))continue;
      if(villageLamps.some(l=>Math.hypot(x-l.x,z-l.z)<22))continue;
      if(x>34&&x<72&&z>-25&&z<38)continue;
      if(x>2&&x<23&&z>97&&z<111)continue;
      villageLamps.push({x,y:gy,z});
      cnt++;
     }
    }
   }
  }
  if(villageLamps.length&&typeof THREE.InstancedMesh==='function'){
   const dm=new THREE.Object3D();
   const pGeo=mkGeo(new THREE.CylinderGeometry(.06,.08,2.9,8),false);
   const cGeo=mkGeo(new THREE.BoxGeometry(.36,.10,.36),false);
   const bGeo=mkGeo(new THREE.SphereGeometry(.19,8,6),false);
   const pIm=new THREE.InstancedMesh(pGeo,mSteelDark,villageLamps.length);
   const cIm=new THREE.InstancedMesh(cGeo,mSteelDark,villageLamps.length);
   const bIm=new THREE.InstancedMesh(bGeo,mLampWarm,villageLamps.length);
   for(let i=0;i<villageLamps.length;i++){
    const l=villageLamps[i];
    dm.rotation.set(0,0,0);dm.scale.set(1,1,1);
    dm.position.set(l.x,l.y+1.45,l.z);dm.updateMatrix();pIm.setMatrixAt(i,dm.matrix);
    dm.position.set(l.x,l.y+3.02,l.z);dm.updateMatrix();cIm.setMatrixAt(i,dm.matrix);
    dm.position.set(l.x,l.y+2.82,l.z);dm.updateMatrix();bIm.setMatrixAt(i,dm.matrix);
    addNightPool(l.x,l.y+.05,l.z,8.8,8.8,0,[1,.78,.42]);
    addNightHalo(l.x,l.y+2.85,l.z,[1,.78,.42],11.5,i*1.1);
    addNightLight(l.x,l.y+2.75,l.z,[1,.78,.42],3.4);
   }
   for(const im of [pIm,cIm,bIm]){
    im.instanceMatrix.needsUpdate=true;
    if(typeof window.__boisComputeInstBounds==='function')window.__boisComputeInstBounds(im);
    else im.frustumCulled=false;
    im.castShadow=false;im.receiveShadow=false;
    nightGlowGrp.add(im);
   }
  }

  // Charcos de luz cálida en porches, ventanas, comercios, farolas y niveles del parqueadero
  if(nightPools.length&&typeof THREE.InstancedMesh==='function'){
   const spillTex=makeCanvas(128,128,(x,w,h)=>{
    const g=x.createRadialGradient(w*.5,h*.5,2,w*.5,h*.5,w*.5);
    g.addColorStop(0,'rgba(255,255,255,.72)');
    g.addColorStop(.38,'rgba(255,244,218,.34)');
    g.addColorStop(.72,'rgba(255,220,165,.10)');
    g.addColorStop(1,'rgba(255,205,130,0)');
    x.fillStyle=g;x.fillRect(0,0,w,h);
   });
   const poolGeo=mkGeo(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),false);
   nightPoolMat=trackMat(new THREE.MeshBasicMaterial({
    map:spillTex,color:0xffffff,transparent:true,opacity:0,depthWrite:false,
    blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
   }));
   const poolIm=new THREE.InstancedMesh(poolGeo,nightPoolMat,nightPools.length);
   const dm=new THREE.Object3D(),c=new THREE.Color();
   for(let i=0;i<nightPools.length;i++){
    const p=nightPools[i];
    dm.position.set(p.x,p.y,p.z);dm.rotation.set(0,p.ry||0,0);dm.scale.set(p.sx,1,p.sz);dm.updateMatrix();
    poolIm.setMatrixAt(i,dm.matrix);
    c.setRGB(p.col[0],p.col[1],p.col[2]);if(c.convertSRGBToLinear)c.convertSRGBToLinear();
    poolIm.setColorAt(i,c);
   }
   poolIm.instanceMatrix.needsUpdate=true;
   if(poolIm.instanceColor)poolIm.instanceColor.needsUpdate=true;
   if(typeof window.__boisComputeInstBounds==='function')window.__boisComputeInstBounds(poolIm);
   else poolIm.frustumCulled=false;
   poolIm.castShadow=false;poolIm.receiveShadow=false;
   nightGlowGrp.add(poolIm);
  }

  // Halos suaves visibles en todo el valle para que las casas dibujen su forma al anochecer
  if(nightHalos.length&&typeof THREE.Points==='function'&&typeof THREE.ShaderMaterial==='function'){
   const N=nightHalos.length;
   const hPos=new Float32Array(N*3),hCol=new Float32Array(N*3),hSz=new Float32Array(N),hPh=new Float32Array(N);
   for(let i=0;i<N;i++){
    const h=nightHalos[i];
    hPos[i*3]=h.x;hPos[i*3+1]=h.y;hPos[i*3+2]=h.z;
    hCol[i*3]=h.col[0];hCol[i*3+1]=h.col[1];hCol[i*3+2]=h.col[2];
    hSz[i]=h.sz;hPh[i]=h.ph||0;
   }
   const hGeo=trackGeo(new THREE.BufferGeometry());
   hGeo.setAttribute('position',new THREE.BufferAttribute(hPos,3));
   hGeo.setAttribute('aCol',new THREE.BufferAttribute(hCol,3));
   hGeo.setAttribute('aSz',new THREE.BufferAttribute(hSz,1));
   hGeo.setAttribute('aPh',new THREE.BufferAttribute(hPh,1));
   nightHaloMat=trackMat(new THREE.ShaderMaterial({
    uniforms:{uNight:{value:0},uTime:{value:0}},
    vertexShader:'attribute vec3 aCol;attribute float aSz,aPh;uniform float uNight,uTime;varying vec3 vC;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float dist=max(-mv.z,1.);gl_PointSize=clamp(aSz*(260./dist),2.2,84.);float pulse=.94+.06*sin(uTime*1.35+aPh);vC=aCol;vA=uNight*pulse*smoothstep(3.5,11.,dist);}',
    fragmentShader:'varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=pow(1.-r,2.2)*.42*vA;gl_FragColor=vec4(vC*a,1.);}',
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false
   }));
   nightGlowMesh=new THREE.Points(hGeo,nightHaloMat);
   nightGlowMesh.frustumCulled=false;nightGlowMesh.visible=false;
   nightGlowGrp.add(nightGlowMesh);
  }

  // Pool de 3 luces puntuales dinámicas para iluminar fachadas, aceras y vegetación cercana al caminar
  if(nightLightPts.length&&typeof THREE.PointLight==='function'){
   for(let i=0;i<3;i++){
    const pl=new THREE.PointLight(0xffbe66,0,34,1.35);
    pl.castShadow=false;pl.userData.dyn=true;
    scene.add(pl);nightLights.push(pl);
   }
   const _topI=new Int32Array(3),_topD2=new Float64Array(3);
   window.__boisStepNightLights=(dt,tt)=>{
    const w=(typeof WIN!=='undefined'&&WIN&&WIN.u)?WIN.u.value:0;
    const off=(typeof PR!=='undefined'&&PR&&PR.on)||(typeof uw!=='undefined'&&uw)||w<=.015||typeof cam==='undefined'||!cam;
    if(off){for(let i=0;i<nightLights.length;i++)nightLights[i].intensity=0;return}
    const cx=cam.position.x,cz=cam.position.z,kMax=nightLights.length;
    for(let k=0;k<kMax;k++){_topI[k]=-1;_topD2[k]=3136}
    for(let i=0;i<nightLightPts.length;i++){
     const p=nightLightPts[i],dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;
     if(d2>=_topD2[kMax-1])continue;
     let q=kMax-1;while(q>0&&d2<_topD2[q-1]){_topD2[q]=_topD2[q-1];_topI[q]=_topI[q-1];q--}
     _topD2[q]=d2;_topI[q]=i;
    }
    for(let k=0;k<kMax;k++){
     const pl=nightLights[k],idx=_topI[k];
     if(idx<0){pl.intensity=0;continue}
     const p=nightLightPts[idx],fade=Math.max(0,1-Math.sqrt(_topD2[k])/56);
     pl.position.set(p.x,p.y,p.z);
     pl.color.setRGB(p.r,p.g,p.b);
     pl.intensity=p.int*w*fade*(.97+.03*Math.sin((tt||0)*1.9+idx*1.7));
    }
   };
  }
 }

 // Fusionar geometrías estáticas por material manteniendo watcher e InstancedMeshes intactos
 if(typeof window!=='undefined'&&typeof window.__boisMergeStaticGroup==='function'){
  window.__boisMergeStaticGroup(loreGrp);
 }
 loreGrp.updateMatrix();
 loreGrp.matrixAutoUpdate=false;

 // Registro de limpieza idempotente (respetando geometrías compartidas)
 let disposed=false;
 const disposeLoreArch=()=>{
  if(disposed)return;disposed=true;
  for(let i=0;i<nightLights.length;i++){
   nightLights[i].intensity=0;
   if(nightLights[i].parent)nightLights[i].parent.remove(nightLights[i]);
  }
  nightLights.length=0;
  const runtimeGeos=new Set();
  loreGrp.traverse?.(o=>{
   if((o.isMesh||o.isInstancedMesh)&&o.geometry&&!(o.geometry.userData&&o.geometry.userData.shared))runtimeGeos.add(o.geometry);
  });
  if(loreGrp.parent)loreGrp.parent.remove(loreGrp);
  runtimeGeos.forEach(g=>{try{g.dispose?.()}catch(_){}});
  for(let i=0;i<ownedGeos.length;i++){
   const g=ownedGeos[i];
   if(g&&!(g.userData&&g.userData.shared)&&typeof g.dispose==='function')try{g.dispose()}catch(_){}
  }
  for(let i=0;i<ownedMats.length;i++)try{ownedMats[i]?.dispose?.()}catch(_){}
  for(let i=0;i<ownedTexs.length;i++)try{ownedTexs[i]?.dispose?.()}catch(_){}
  ownedGeos.length=0;ownedMats.length=0;ownedTexs.length=0;glowRegs.length=0;animParts.length=0;
  nightHalos.length=0;nightPools.length=0;nightLightPts.length=0;
 };
 if(typeof window!=='undefined'){
  window.__boisLoreArchDispose=disposeLoreArch;
  window.__boisLoreArchGroup=loreGrp;
  if(typeof window.__boisRegisterDisposable==='function')window.__boisRegisterDisposable(disposeLoreArch);
 }
})();
