/* BOIS.IO · 04-buildings.js — Edificios remodelados, ventanas/puertas 3D exactas, señalización iluminada y parqueadero */
// ---------- buildings
const gp=new THREE.BufferAttribute(pos,3),gn=new THREE.BufferAttribute(nrm,3,true),wmRaw=new Uint8Array(buf,O.wm,NV),gwm=new THREE.BufferAttribute(wmRaw,1,true);
const aoRaw=new Uint8Array(NV);
for(let i=0;i<NV;i++){
 const vy=pos[i*3+1],gy=typeof hAt==='function'?hAt(pos[i*3],pos[i*3+2]):0;
 aoRaw[i]=Math.round(Math.max(0,Math.min(1,(vy-gy)/1.15))*255);
}
const gao=new THREE.BufferAttribute(aoRaw,1,true);
const BUILDING_WINDOWS=false;
const gwr=null;
var WIN={n:0,u:{value:0},t:{value:0},upd:null};
function winMat(){}

// Detalle procedural de fachadas, ladrillo, madera y tejas (sin afectar grupos especiales)
function detailMat(mat,brick,wood){
 mat.customProgramCacheKey=()=>'bd3_'+brick+'_'+wood;
 mat.onBeforeCompile=sh=>{
  const hasSp=typeof spU!=='undefined'&&spU;
  sh.uniforms.uWet=hasSp&&spU.uWet?spU.uWet:{value:0};
  sh.uniforms.uSunDir=hasSp&&spU.uSunDir?spU.uSunDir:{value:new THREE.Vector3(-.45,.8,.4)};
  sh.uniforms.uSunCol=hasSp&&spU.uSunCol?spU.uSunCol:{value:new THREE.Color(1,.95,.82)};
  sh.uniforms.uNight=hasSp&&spU.uNight?spU.uNight:{value:0};
  sh.vertexShader=sh.vertexShader
   .replace('#include <common>','#include <common>\nattribute float aGroundAo;\nvarying vec3 vBdP;varying vec3 vBdN;varying float vBdAo;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvBdP=(modelMatrix*vec4(position,1.)).xyz;vBdN=normalize(mat3(modelMatrix)*normal);vBdAo=aGroundAo;');
  sh.fragmentShader=sh.fragmentShader
   .replace('#include <common>','#include <common>\nuniform float uWet,uNight;uniform vec3 uSunDir,uSunCol;\nvarying vec3 vBdP;varying vec3 vBdN;varying float vBdAo;float bdH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}')
   .replace('#include <map_fragment>',['#include <map_fragment>',
    '{vec3 wp=vBdP;vec3 wn=normalize(vBdN);float bh=bdH(floor(wp.xz/14.));',
    ' float hLift=mix(.91,1.08,smoothstep(.2,7.5,wp.y));',
    ' diffuseColor.rgb*=(.92+.16*bh)*hLift*mix(.64,1.,vBdAo)*mix(1.,mix(.74,.92,vBdAo),clamp(uWet,0.,1.));',
    ' if(abs(wn.y)<.5){',
    '  float u=wp.x*abs(wn.z)+wp.z*abs(wn.x);float row=floor(wp.y*4.2);',
    '  float g=bdH(floor(vec2(u*5.,wp.y*5.)));diffuseColor.rgb*=.94+.10*g;',
    (brick?'  float ml=max(step(.9,fract(wp.y*4.2)),step(.955,fract(u*2.2+row*.5)));diffuseColor.rgb*=1.-.18*ml;diffuseColor.rgb*=.9+.2*bdH(vec2(floor(u*2.2+row*.5),row));':''),
    (wood?'  float pl=step(.92,fract(u*3.2));diffuseColor.rgb*=1.-.22*pl;':''),
    '  float zocalo=1.-.14*(1.-smoothstep(.0,.55,fract(wp.y*.25)));diffuseColor.rgb*=zocalo;',
    '  diffuseColor.rgb*=1.-.12*step(.968,fract(wp.y/3.2));',
    ' }else if(wn.y>.55){',
    '  float r=step(.88,fract((wp.x+wp.z*.6)*2.6));float g=bdH(floor(vec2(wp.x*2.6+wp.z*1.5,wp.z*2.)));',
    '  diffuseColor.rgb*=1.05*(1.-.18*r)*(.9+.15*g);}',
    '}'].join('\n'))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.38,clamp(uWet,0.,1.)*.55);')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float bdSun=smoothstep(-.05,.18,uSunDir.y)*(1.-uNight);float bdRim=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.4);totalEmissiveRadiance+=diffuseColor.rgb*uSunCol*bdRim*bdSun*.12;}');
 };
}

const special={pizzaLogo:[.78,.22,.18],medicine_logo:[.22,.62,.38],igunlogo:[.17,.23,.42],Billboard_1:[.93,.93,.9]};
const solid=[],GM={},__boisBuildingMeshes=[];
let __treeGroup=null;
for(const G of META.groups){
 if(G.name==='Tree'){__treeGroup=G;continue}
 const g=new THREE.BufferGeometry();g.setAttribute('position',gp);g.setAttribute('normal',gn);g.setAttribute('aGroundAo',gao);
 let sub=idx.subarray(G.start,G.start+G.count);
 if(G.name==='metal'){
  const mTris=[];for(let k=0;k<sub.length;k+=3)mTris.push([sub[k],sub[k+1],sub[k+2]]);
  const mPar=new Int32Array(mTris.length);for(let i=0;i<mTris.length;i++)mPar[i]=i;
  const mFind=x=>{while(mPar[x]!==x){mPar[x]=mPar[mPar[x]];x=mPar[x]}return x};
  const mKey=vi=>`${Math.round(pos[vi*3]*20)},${Math.round(pos[vi*3+1]*20)},${Math.round(pos[vi*3+2]*20)}`;
  const mMap=new Map();
  for(let t=0;t<mTris.length;t++)for(const vi of mTris[t]){const k=mKey(vi),p=mMap.get(k);if(p!==undefined){const ra=mFind(t),rb=mFind(p);if(ra!==rb)mPar[ra]=rb}else mMap.set(k,t)}
  const mRaw=new Map();for(let t=0;t<mTris.length;t++){const r=mFind(t);let c=mRaw.get(r);if(!c){c=[];mRaw.set(r,c)}c.push(mTris[t])}
  const mItems=[];
  for(const c0 of mRaw.values()){
   const seen=new Set(),c=[];
   for(const t of c0){
    const tk=`${Math.round(((pos[t[0]*3]+pos[t[1]*3]+pos[t[2]*3])/3)*100)},${Math.round(((pos[t[0]*3+1]+pos[t[1]*3+1]+pos[t[2]*3+1])/3)*100)},${Math.round(((pos[t[0]*3+2]+pos[t[1]*3+2]+pos[t[2]*3+2])/3)*100)}`;
    if(!seen.has(tk)){seen.add(tk);c.push(t)}
   }
   let mnX=1e9,mnY=1e9,mnZ=1e9,mxX=-1e9,mxY=-1e9,mxZ=-1e9;
   for(const t of c)for(const vi of t){const vx=pos[vi*3],vy=pos[vi*3+1],vz=pos[vi*3+2];if(vx<mnX)mnX=vx;if(vx>mxX)mxX=vx;if(vy<mnY)mnY=vy;if(vy>mxY)mxY=vy;if(vz<mnZ)mnZ=vz;if(vz>mxZ)mxZ=vz}
   mItems.push({c,cx:(mnX+mxX)*.5,cz:(mnZ+mxZ)*.5,sy:mxY-mnY,sx:mxX-mnX,sz:mxZ-mnZ,mxY});
  }
  const mArr=[];
  for(const it of mItems){
   if(it.c.length===12&&it.sy<1.5&&it.sx>8&&it.sz>8&&mItems.some(o=>o!==it&&o.c.length===12&&o.sy<1.5&&Math.hypot(o.cx-it.cx,o.cz-it.cz)<.2&&o.mxY>it.mxY+.1))continue;
   for(const t of it.c)mArr.push(t[0],t[1],t[2]);
  }
  sub=new Uint16Array(mArr);
 }else if(G.name==='Gray'){
  const TWRS=[
   {x0:-46.8,x1:-24.8,z0:-27.4,z1:-6.3,ix0:-45.32,ix1:-26.32,iz0:-25.88,iz1:-7.88},
   {x0:-10.2,x1:11.8,z0:-26.8,z1:-5.7,ix0:-8.74,ix1:10.26,iz0:-25.25,iz1:-7.25}
  ];
  const matchTwr=(cx,cy,cz)=>{if(cy<3.5)return null;for(let i=0;i<TWRS.length;i++){const t=TWRS[i];if(cx>=t.x0&&cx<=t.x1&&cz>=t.z0&&cz<=t.z1)return t}return null};
  const outArr=[],twrTris=[];
  for(let k=0;k<sub.length;k+=3){
   const a=sub[k],b2=sub[k+1],c=sub[k+2];
   const cx=(pos[a*3]+pos[b2*3]+pos[c*3])/3,cy=(pos[a*3+1]+pos[b2*3+1]+pos[c*3+1])/3,cz=(pos[a*3+2]+pos[b2*3+2]+pos[c*3+2])/3;
   const tw=matchTwr(cx,cy,cz);
   if(tw)twrTris.push({a,b:b2,c,tw});else outArr.push(a,b2,c);
  }
  if(twrTris.length){
   const tPar=new Int32Array(twrTris.length);for(let i=0;i<twrTris.length;i++)tPar[i]=i;
   const tFind=x=>{while(tPar[x]!==x){tPar[x]=tPar[tPar[x]];x=tPar[x]}return x};
   const tKey=vi=>`${Math.round(pos[vi*3]*20)},${Math.round(pos[vi*3+1]*20)},${Math.round(pos[vi*3+2]*20)}`;
   const tMap=new Map();
   for(let t=0;t<twrTris.length;t++)for(const vi of[twrTris[t].a,twrTris[t].b,twrTris[t].c]){
    const k=tKey(vi),p=tMap.get(k);
    if(p!==undefined){const ra=tFind(t),rb=tFind(p);if(ra!==rb)tPar[ra]=rb}else tMap.set(k,t);
   }
   const tComps=new Map();
   for(let t=0;t<twrTris.length;t++){const r=tFind(t);let c=tComps.get(r);if(!c){c=[];tComps.set(r,c)}c.push(twrTris[t])}
   for(const c of tComps.values()){
    if(c.length===44||c.length===200)continue;
    if(c.length===164){
     const tw=c[0].tw;
     for(const tr of c){
      let mnX=1e9,mxX=-1e9,mnY=1e9,mxY=-1e9,mnZ=1e9,mxZ=-1e9;
      for(const vi of[tr.a,tr.b,tr.c]){
       const vx=pos[vi*3],vy=pos[vi*3+1],vz=pos[vi*3+2];
       if(vx<mnX)mnX=vx;if(vx>mxX)mxX=vx;if(vy<mnY)mnY=vy;if(vy>mxY)mxY=vy;if(vz<mnZ)mnZ=vz;if(vz>mxZ)mxZ=vz;
      }
      const isCeiling=(Math.abs(mnY-9.17)<.08&&Math.abs(mxY-9.17)<.08)||(Math.abs(mnY-10.17)<.08&&Math.abs(mxY-10.17)<.08&&(mxX-mnX>4||mxZ-mnZ>4));
      const isStairBox=mxY<=10.25&&mnX>tw.ix0+.15&&mxX<tw.ix1-.15&&mnZ>=tw.iz0-.05&&mxZ<=tw.iz1+.05&&(mxX-mnX<12&&mxZ-mnZ<12);
      if(!isCeiling&&!isStairBox)outArr.push(tr.a,tr.b,tr.c);
     }
     continue;
    }
    for(const tr of c)outArr.push(tr.a,tr.b,tr.c);
   }
  }
  sub=new Uint16Array(outArr);
 }
 g.setIndex(new THREE.BufferAttribute(sub,1));
 const col=special[G.name]||G.color;let mat;
 if(G.name==='Default-Diffuse'){mat=new THREE.MeshStandardMaterial({color:lin(.72,.86,.96),roughness:.06,metalness:.55,envMapIntensity:1.25,transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide})}
 else{mat=G.name==='metal'?new THREE.MeshStandardMaterial({color:lin(.36,.39,.44),roughness:.38,metalness:.55}):new THREE.MeshStandardMaterial({color:lin(col[0],col[1],col[2]),roughness:.80,metalness:.03});}
 if(!['Default-Diffuse','igunlogo','medicine_logo','pizzaLogo','Billboard_1','metal'].includes(G.name)){
  detailMat(mat,G.name==='Red'||G.name==='Orange'?1:0,G.name==='wood'?1:0);
 }
 if(sub.length){
  let mnX=1e9,mnY=1e9,mnZ=1e9,mxX=-1e9,mxY=-1e9,mxZ=-1e9;
  for(let k=0;k<sub.length;k++){
   const vi=sub[k]*3,vx=pos[vi],vy=pos[vi+1],vz=pos[vi+2];
   if(vx<mnX)mnX=vx;if(vx>mxX)mxX=vx;
   if(vy<mnY)mnY=vy;if(vy>mxY)mxY=vy;
   if(vz<mnZ)mnZ=vz;if(vz>mxZ)mxZ=vz;
  }
  if(mnX<=mxX){
   const bx=(mnX+mxX)*.5,by=(mnY+mxY)*.5,bz=(mnZ+mxZ)*.5;
   g.boundingSphere=new THREE.Sphere(new THREE.Vector3(bx,by,bz),Math.hypot(mxX-bx,mxY-by,mxZ-bz)+1);
  }
 }
 GM[G.name]=mat;const m=new THREE.Mesh(g,mat);m.frustumCulled=!!g.boundingSphere;if(G.name!=='Default-Diffuse'){m.castShadow=true;m.receiveShadow=true}scene.add(m);__boisBuildingMeshes.push(m);
 if(G.name!=='Default-Diffuse')solid.push(sub);
}
const __treeHouseComps=[],__treeWatchtowers=[],__boisRawLadders=[];
if(typeof window!=='undefined')window.__boisRawLadders=__boisRawLadders;
function __addLadderPairs(rails,wood,decks){
 const used=new Set();
 for(let i=0;i<rails.length;i++){
  if(used.has(i))continue;
  let best=-1,bestD=99;
  for(let j=i+1;j<rails.length;j++){
   if(used.has(j))continue;
   const d=Math.hypot(rails[i].cx-rails[j].cx,rails[i].cz-rails[j].cz);
   if(d>0.25&&d<1.3&&Math.abs(rails[i].mnY-rails[j].mnY)<0.35&&Math.abs(rails[i].mxY-rails[j].mxY)<0.35&&d<bestD){bestD=d;best=j}
  }
  if(best<0)continue;
  used.add(i);used.add(best);
  const a=rails[i],b=rails[best],lx=(a.cx+b.cx)*.5,lz=(a.cz+b.cz)*.5,dx=b.cx-a.cx,dz=b.cz-a.cz,dl=Math.hypot(dx,dz)||1;
  let nx=-dz/dl,nz=dx/dl,deckYHint=NaN;
  if(wood&&decks&&decks.length){
   let nd=99,deck=null;
   for(const d of decks){const dd=Math.hypot(lx-d.cx,lz-d.cz);if(dd<5&&dd<nd){nd=dd;deck=d}}
   if(deck){
    const ox=lx-deck.cx,oz=lz-deck.cz;
    if(ox*nx+oz*nz<0){nx=-nx;nz=-nz}
    deckYHint=deck.mnY+0.5;
   }
  }
  __boisRawLadders.push({x:lx,z:lz,nx,nz,yMin:Math.min(a.mnY,b.mnY),yMax:Math.max(a.mxY,b.mxY),halfW:dl*.5,wood:!!wood,deckYHint});
 }
}
if(__treeGroup){
 const G=__treeGroup,tris=[];
 for(let k=0;k<G.count;k+=3)tris.push([idx[G.start+k],idx[G.start+k+1],idx[G.start+k+2]]);
 const par=new Int32Array(tris.length);for(let i=0;i<tris.length;i++)par[i]=i;
 const find=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};
 const vKey=vi=>`${Math.round(pos[vi*3]*20)},${Math.round(pos[vi*3+1]*20)},${Math.round(pos[vi*3+2]*20)}`;
 const vmap=new Map();
 for(let t=0;t<tris.length;t++)for(const vi of tris[t]){
  const k=vKey(vi),p=vmap.get(k);
  if(p!==undefined){const ra=find(t),rb=find(p);if(ra!==rb)par[ra]=rb}else vmap.set(k,t);
 }
 const rawComps=new Map();
 for(let t=0;t<tris.length;t++){const r=find(t);let c=rawComps.get(r);if(!c){c=[];rawComps.set(r,c)}c.push(tris[t])}
 const parsed=[];
 for(const c0 of rawComps.values()){
  const seen=new Set(),c=[];
  for(const t of c0){
   const tcx=Math.round(((pos[t[0]*3]+pos[t[1]*3]+pos[t[2]*3])/3)*100);
   const tcy=Math.round(((pos[t[0]*3+1]+pos[t[1]*3+1]+pos[t[2]*3+1])/3)*100);
   const tcz=Math.round(((pos[t[0]*3+2]+pos[t[1]*3+2]+pos[t[2]*3+2])/3)*100);
   const tk=tcx+','+tcy+','+tcz;
   if(!seen.has(tk)){seen.add(tk);c.push(t)}
  }
  let mnX=1e9,mnY=1e9,mnZ=1e9,mxX=-1e9,mxY=-1e9,mxZ=-1e9;
  for(const t of c)for(const vi of t){
   const vx=pos[vi*3],vy=pos[vi*3+1],vz=pos[vi*3+2];
   if(vx<mnX)mnX=vx;if(vx>mxX)mxX=vx;
   if(vy<mnY)mnY=vy;if(vy>mxY)mxY=vy;
   if(vz<mnZ)mnZ=vz;if(vz>mxZ)mxZ=vz;
  }
  const sx=mxX-mnX,sy=mxY-mnY,sz=mxZ-mnZ,cx=(mnX+mxX)*.5,cz=(mnZ+mxZ)*.5;
  let role='other',target='Gray';
  if(c.length===118&&sy>2.5){role='houseWall';target='Gray'}
  else if(c.length===28&&sx>6&&sz>6){role='houseRoof';target=['Orange','Red','wood'][Math.abs(Math.round(cx*.73+cz*1.37))%3]}
  else if(c.length===12&&sy<.4&&sx>8&&sz>8){role='floorSlab';target='metal'}
  else if(c.length===10&&sy>9){role='windmillLeg';target='Gray'}
  else if(c.length===12&&sx>3&&sx<4.5&&sy<.8&&sz>2&&sz<4){role='towerCap';target='Red'}
  else if(c.length===28&&sx>3&&sx<4.5&&sy>1&&sy<2&&sz>3&&sz<4.5){role='towerDeck';target='wood'}
  else if((c.length===12&&sy>7&&sx<2&&sz<2.5)||(c.length===12&&sy>4.5&&sx<.4&&sz<.4)||(c.length===12&&sx<1&&sy<.3&&sz<.3)){role='towerWood';target='wood'}
  else if(c.length===36&&sy<.3&&sx<4&&sz<4){role='patioDisc';target='wood'}
  parsed.push({c,mnX,mxX,mnY,mxY,mnZ,mxZ,sx,sy,sz,cx,cz,role,target});
 }
 const buckets=new Map(),__towerRails=[],__towerDecks=[];
 for(const item of parsed){
  if((item.role==='houseWall'||item.role==='houseRoof')&&parsed.some(o=>o!==item&&o.role===item.role&&Math.hypot(o.cx-item.cx,o.cz-item.cz)<.2&&o.mxY>item.mxY+.1))continue;
  if(item.role==='houseWall')__treeHouseComps.push(item.c.map(t=>({g:'Gray',a:t[0],b:t[1],c:t[2]})));
  else if(item.role==='towerCap')__treeWatchtowers.push({cx:item.cx,mxY:item.mxY,cz:item.cz,sx:item.sx,sz:item.sz});
  else if(item.role==='towerDeck')__towerDecks.push({cx:item.cx,cz:item.cz,mnY:item.mnY,mxY:item.mxY});
  else if(item.role==='towerWood'&&item.sy>4.5&&item.sx<.4&&item.sz<.4)__towerRails.push({cx:item.cx,cz:item.cz,mnY:item.mnY,mxY:item.mxY});
  let arr=buckets.get(item.target);if(!arr){arr=[];buckets.set(item.target,arr)}
  for(const t of item.c)arr.push(t[0],t[1],t[2]);
 }
 __addLadderPairs(__towerRails,true,__towerDecks);
 for(const [target,arr] of buckets){
  if(!arr.length)continue;
  const sub=new Uint16Array(arr);
  const g=new THREE.BufferGeometry();g.setAttribute('position',gp);g.setAttribute('normal',gn);g.setAttribute('aGroundAo',gao);g.setIndex(new THREE.BufferAttribute(sub,1));
  let mnX=1e9,mnY=1e9,mnZ=1e9,mxX=-1e9,mxY=-1e9,mxZ=-1e9;
  for(let k=0;k<sub.length;k++){
   const vi=sub[k]*3,vx=pos[vi],vy=pos[vi+1],vz=pos[vi+2];
   if(vx<mnX)mnX=vx;if(vx>mxX)mxX=vx;
   if(vy<mnY)mnY=vy;if(vy>mxY)mxY=vy;
   if(vz<mnZ)mnZ=vz;if(vz>mxZ)mxZ=vz;
  }
  if(mnX<=mxX){
   const bx=(mnX+mxX)*.5,by=(mnY+mxY)*.5,bz=(mnZ+mxZ)*.5;
   g.boundingSphere=new THREE.Sphere(new THREE.Vector3(bx,by,bz),Math.hypot(mxX-bx,mxY-by,mxZ-bz)+1);
  }
  const m=new THREE.Mesh(g,GM[target]||GM.Gray);m.frustumCulled=!!g.boundingSphere;m.castShadow=true;m.receiveShadow=true;scene.add(m);__boisBuildingMeshes.push(m);
  solid.push(sub);
 }
}

// ============================================================================
// REMODELACIÓN ARQUITECTÓNICA, VENTANAS/PUERTAS ALINEADAS Y PARQUEADERO EXACTO
// ============================================================================
(function remodelBoisCity(){
 const cityGrp=new THREE.Group();cityGrp.name='BOIS_CITY_REMODEL';scene.add(cityGrp);
 const glowRegs=[];
 const regGlow=(mat,base,night)=>{glowRegs.push({mat,base,night});mat.emissiveIntensity=base;return mat};

 // Controlador nocturno ligero sincronizado con WIN.u.value (sin shaders custom extra)
 let lastW=-1;
 const watcher=new THREE.Mesh(new THREE.BoxGeometry(.02,.02,.02),new THREE.MeshBasicMaterial({color:0x000000}));
 watcher.position.set(0,-120,0);watcher.frustumCulled=false;watcher.userData.noMerge=true;
 watcher.onBeforeRender=()=>{
  const w=WIN&&WIN.u?WIN.u.value:0;
  if(Math.abs(w-lastW)>.005){lastW=w;for(let i=0;i<glowRegs.length;i++)glowRegs[i].mat.emissiveIntensity=glowRegs[i].base+glowRegs[i].night*w;mWinGlass.opacity=.32+.52*w}
 };
 cityGrp.add(watcher);

 const signTex=(w,h,draw)=>{const t=canvasTex(w,h,draw);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t};
 const mkSignMat=(tex,base=.10,night=2.05)=>regGlow(new THREE.MeshStandardMaterial({
  map:tex,emissiveMap:tex,emissive:new THREE.Color(0xffffff),roughness:.40,metalness:.05
 }),base,night);

 // --- Texturas de letreros y marcas viales ---
 const texPizza=signTex(768,256,(x,w,h)=>{
  x.fillStyle='#241513';x.fillRect(0,0,w,h);
  x.fillStyle='#1d8a4e';x.fillRect(14,14,w-28,18);
  x.fillStyle='#c93428';x.fillRect(14,h-32,w-28,18);
  x.strokeStyle='#f7cf73';x.lineWidth=6;x.strokeRect(14,14,w-28,h-28);
  x.save();x.translate(106,h/2+6);
  x.fillStyle='#f4b749';x.beginPath();x.moveTo(0,-48);x.lineTo(48,38);x.lineTo(-48,38);x.closePath();x.fill();
  x.fillStyle='#cf6220';x.fillRect(-52,32,104,14);
  x.fillStyle='#b82924';
  [[0,-10],[-14,15],[15,16]].forEach(([px,py])=>{x.beginPath();x.arc(px,py,9,0,Math.PI*2);x.fill()});
  x.restore();
  x.fillStyle='#fff6e2';x.font='bold 84px sans-serif';x.textAlign='left';x.textBaseline='middle';
  x.fillText('PIZZERÍA',186,h/2-14);
  x.fillStyle='#ffd166';x.font='bold 30px sans-serif';x.fillText('HORNO ARTESANAL · BOIS.IO',188,h/2+46);
 });

 const texMed=signTex(768,256,(x,w,h)=>{
  x.fillStyle='#f4faf9';x.fillRect(0,0,w,h);
  x.fillStyle='#0e7c7b';x.fillRect(0,0,w,24);x.fillRect(0,h-24,w,24);
  x.strokeStyle='#18a397';x.lineWidth=6;x.strokeRect(12,12,w-24,h-24);
  x.fillStyle='#d62828';x.fillRect(72,68,38,120);x.fillRect(31,109,120,38);
  x.fillStyle='#0d3b3e';x.font='bold 74px sans-serif';x.textAlign='left';x.textBaseline='middle';
  x.fillText('ENFERMERÍA',184,h/2-14);
  x.fillStyle='#0e7c7b';x.font='bold 28px sans-serif';x.fillText('PRIMEROS AUXILIOS · 24H',188,h/2+44);
 });

 const texGun=signTex(768,224,(x,w,h)=>{
  x.fillStyle='#162131';x.fillRect(0,0,w,h);
  x.strokeStyle='#e09f3e';x.lineWidth=7;x.strokeRect(12,12,w-24,h-24);
  x.fillStyle='#e09f3e';x.fillRect(40,52,74,120);
  x.fillStyle='#162131';x.beginPath();x.arc(77,112,26,0,Math.PI*2);x.fill();
  x.strokeStyle='#162131';x.lineWidth=6;x.beginPath();x.moveTo(77,72);x.lineTo(77,152);x.moveTo(37,112);x.lineTo(117,112);x.stroke();
  x.fillStyle='#f3f5f8';x.font='bold 62px sans-serif';x.textAlign='left';x.textBaseline='middle';
  x.fillText('SUMINISTROS',148,h/2-16);
  x.fillStyle='#e09f3e';x.font='bold 28px sans-serif';x.fillText('EQUIPO · ARMERÍA BOIS.IO',150,h/2+40);
 });

 const texPark=signTex(768,224,(x,w,h)=>{
  x.fillStyle='#10243b';x.fillRect(0,0,w,h);
  x.strokeStyle='#5fb3ff';x.lineWidth=8;x.strokeRect(12,12,w-24,h-24);
  x.fillStyle='#1d6fd9';x.fillRect(34,34,154,156);
  x.strokeStyle='#ffffff';x.lineWidth=7;x.strokeRect(34,34,154,156);
  x.fillStyle='#ffffff';x.font='bold 116px sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText('P',111,h/2+6);
  x.textAlign='left';x.font='bold 60px sans-serif';x.fillText('PARQUEADERO',214,h/2-18);
  x.fillStyle='#ffd166';x.font='bold 28px sans-serif';x.fillText('3 NIVELES · ACCESO LIBRE',216,h/2+40);
 });

 const texBillboards=[
  signTex(640,256,(x,w,h)=>{
   const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#10283d');g.addColorStop(1,'#1b4d5a');
   x.fillStyle=g;x.fillRect(0,0,w,h);
   x.strokeStyle='#d6b87c';x.lineWidth=8;x.strokeRect(12,12,w-24,h-24);
   x.fillStyle='#d6b87c';x.fillRect(28,68,w-56,3);
   x.fillStyle='#f6efe0';x.font='bold 34px sans-serif';x.textAlign='center';x.fillText('PLAZA CENTRAL · BOIS.IO',w/2,48);
   x.fillStyle='#ffd166';x.font='bold 22px sans-serif';x.fillText('Encendido automático al anochecer — Mateo',w/2,116);
   x.fillStyle='#d4e9ec';x.font='20px sans-serif';x.fillText('Torres Diapasón · Pizzería · Enfermería · Parqueadero',w/2,162);
   x.fillStyle='#9cdbb3';x.font='18px monospace';x.fillText('ARCHIVO DEL VALLE · SIN HORARIO DE CIERRE',w/2,206);
  }),
  signTex(640,256,(x,w,h)=>{
   const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a2b25');g.addColorStop(1,'#27493d');
   x.fillStyle=g;x.fillRect(0,0,w,h);
   x.strokeStyle='#f2be38';x.lineWidth=8;x.strokeRect(12,12,w-24,h-24);
   x.fillStyle='#f2be38';x.fillRect(28,68,w-56,3);
   x.fillStyle='#f4f6f0';x.font='bold 34px sans-serif';x.textAlign='center';x.fillText('SECTOR ESTE · RUTA LOGÍSTICA',w/2,48);
   x.fillStyle='#ffd166';x.font='bold 22px sans-serif';x.fillText('Hangar del Este (Lote #37) · Muelle Sur',w/2,116);
   x.fillStyle='#d7e8df';x.font='20px sans-serif';x.fillText('Último traslado al subsuelo completado · Nov. 2025',w/2,162);
   x.fillStyle='#9cdbb3';x.font='18px monospace';x.fillText('ÚLTIMA BARCAZA 17:00 · BOYAS EN CANAL',w/2,206);
  }),
  signTex(640,256,(x,w,h)=>{
   const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#162238');g.addColorStop(1,'#2a4468');
   x.fillStyle=g;x.fillRect(0,0,w,h);
   x.strokeStyle='#8be6f5';x.lineWidth=8;x.strokeRect(12,12,w-24,h-24);
   x.fillStyle='#8be6f5';x.fillRect(28,68,w-56,3);
   x.fillStyle='#f2f8fc';x.font='bold 34px sans-serif';x.textAlign='center';x.fillText('SECTOR NORTE · LA CUMBRE',w/2,48);
   x.fillStyle='#ffd166';x.font='bold 22px sans-serif';x.fillText('Mirador meteorológico · Ciclo Verano / Octubre',w/2,116);
   x.fillStyle='#cfe8f4';x.font='20px sans-serif';x.fillText('Repetidor Frecuencia 29 MHz · Reloj Astronómico',w/2,162);
   x.fillStyle='#a8e6cf';x.font='18px monospace';x.fillText('LAGO CENTRAL · PASARELA ENTRE TORRES',w/2,206);
  })
 ];

 const texCafe=signTex(640,192,(x,w,h)=>{
  x.fillStyle='#3d2415';x.fillRect(0,0,w,h);
  x.strokeStyle='#e8ba74';x.lineWidth=6;x.strokeRect(10,10,w-20,h-20);
  x.fillStyle='#ffe7ba';x.font='bold 56px sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText('CAFÉ · POSADA',w/2,h/2-14);
  x.fillStyle='#e8ba74';x.font='bold 25px sans-serif';x.fillText('DESCANSO Y BEBIDAS',w/2,h/2+40);
 });

 const texStop=signTex(640,160,(x,w,h)=>{
  x.fillStyle='#7e1f1c';x.fillRect(0,0,w,h);
  x.strokeStyle='#f8d58c';x.lineWidth=5;x.strokeRect(8,8,w-16,h-16);
  x.fillStyle='#ffffff';x.font='bold 52px sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText('PARADA · BOIS.IO',w/2,h/2);
 });

 const texHangar=signTex(768,192,(x,w,h)=>{
  x.fillStyle='#1f2d27';x.fillRect(0,0,w,h);
  x.strokeStyle='#f2be38';x.lineWidth=8;x.strokeRect(12,12,w-24,h-24);
  x.fillStyle='#f2be38';x.fillRect(24,24,42,h-48);x.fillRect(w-66,24,42,h-48);
  x.fillStyle='#f3f6f4';x.font='bold 56px sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText('ALMACÉN · HANGAR ESTE',w/2,h/2-12);
  x.fillStyle='#9cdbb3';x.font='bold 26px sans-serif';x.fillText('ZONA LOGÍSTICA Y CARGA',w/2,h/2+42);
 });

 const texTower=signTex(512,160,(x,w,h)=>{
  x.fillStyle='#2b313a';x.fillRect(0,0,w,h);
  x.strokeStyle='#d6c5a3';x.lineWidth=5;x.strokeRect(8,8,w-16,h-16);
  x.fillStyle='#f5efe2';x.font='bold 48px sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText('MIRADOR',w/2,h/2);
 });

 // Textura exacta para las alas laterales (Oeste/Este) del Parqueadero: cajones perpendiculares al pasillo
 const texWingStalls=signTex(128,512,(x,w,h)=>{
  x.clearRect(0,0,w,h);
  x.fillStyle='rgba(242,190,56,.90)';x.fillRect(8,8,6,h-16);
  x.fillStyle='rgba(244,247,250,.86)';
  for(let i=0;i<=10;i++){const y=14+i*((h-28)/10);x.fillRect(10,y-2,w-18,4)}
 });

 // Textura exacta para cada medio-patio central (21m x 17.5m): carril + cajones internos + flechas
 const texCenterBay=signTex(512,512,(x,w,h)=>{
  x.clearRect(0,0,w,h);
  x.strokeStyle='rgba(242,190,56,.88)';x.lineWidth=6;x.strokeRect(16,16,w-32,h-32);
  x.fillStyle='rgba(244,247,250,.82)';
  for(let i=0;i<=5;i++){
   const px=96+i*64;
   x.fillRect(px-3,22,6,86);
   x.fillRect(px-3,h-108,6,86);
  }
  // Línea amarilla central discontinua del carril de circulación
  x.fillStyle='rgba(242,190,56,.90)';
  for(let lx=56;lx<w-56;lx+=48)x.fillRect(lx,h/2-3,26,6);
  // Flechas direccionales en ambos carriles
  [168,344].forEach((cy,idx)=>{
   const dir=idx===0?1:-1;
   x.fillStyle='rgba(255,255,255,.78)';x.beginPath();
   const cx=w/2;
   x.moveTo(cx+dir*42,cy);x.lineTo(cx+dir*10,cy-18);x.lineTo(cx+dir*10,cy-7);
   x.lineTo(cx-dir*36,cy-7);x.lineTo(cx-dir*36,cy+7);x.lineTo(cx+dir*10,cy+7);x.lineTo(cx+dir*10,cy+18);
   x.closePath();x.fill();
  });
 });

 // --- Materiales compartidos ---
 const mPizzaSign=mkSignMat(texPizza,.12,2.10);
 const mMedSign=mkSignMat(texMed,.12,1.95);
 const mGunSign=mkSignMat(texGun,.12,2.05);
 const mParkSign=mkSignMat(texPark,.14,2.15);
 const mBillSigns=texBillboards.map(t=>mkSignMat(t,.14,1.95));
 const mBillSign=mBillSigns[0];
 const mCafeSign=mkSignMat(texCafe,.12,2.05);
 const mStopSign=mkSignMat(texStop,.14,2.10);
 const mHangarSign=mkSignMat(texHangar,.12,2.00);
 const mTowerSign=mkSignMat(texTower,.08,1.75);

 const mDarkSteel=new THREE.MeshStandardMaterial({color:lin(.14,.17,.21),roughness:.45,metalness:.55});
 const mWoodTrim=new THREE.MeshStandardMaterial({color:lin(.38,.22,.11),roughness:.78});
 const mDoorWood=new THREE.MeshStandardMaterial({color:lin(.48,.27,.14),roughness:.72});
 const mConcrete=new THREE.MeshStandardMaterial({color:lin(.62,.64,.66),roughness:.85});
 const mAsphaltDeck=new THREE.MeshStandardMaterial({color:lin(.25,.27,.30),roughness:.88,metalness:.04});
 const mBrickRed=new THREE.MeshStandardMaterial({color:lin(.58,.20,.16),roughness:.82});
 const mTealTrim=new THREE.MeshStandardMaterial({color:lin(.08,.42,.36),roughness:.65});
 const mYellowSafety=new THREE.MeshStandardMaterial({color:lin(.92,.68,.12),roughness:.48});
 const mWinGlass=regGlow(new THREE.MeshStandardMaterial({
  color:lin(.16,.28,.38),emissive:new THREE.Color(1.,.75,.36),roughness:.12,metalness:.36,
  transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide
 }),.05,2.70);
 const mBulb=regGlow(new THREE.MeshStandardMaterial({
  color:lin(1.,.95,.82),emissive:new THREE.Color(1.,.78,.42),roughness:.25
 }),.15,3.60);
 const mCrossRed=regGlow(new THREE.MeshStandardMaterial({
  color:lin(.92,.22,.22),emissive:new THREE.Color(1.,.24,.24),roughness:.30
 }),.18,2.45);
 const mWingDecal=new THREE.MeshStandardMaterial({
  map:texWingStalls,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,roughness:.85
 });
 const mBayDecal=new THREE.MeshStandardMaterial({
  map:texCenterBay,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,roughness:.85
 });

 const addBox=(parent,w,h,d,x,y,z,mat,ry=0,rx=0,rz=0,cast=true)=>{
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  mesh.position.set(x,y,z);if(ry)mesh.rotation.y=ry;if(rx)mesh.rotation.x=rx;if(rz)mesh.rotation.z=rz;
  if(cast)mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 };

 const addSignBoard=(w,h,cx,cy,cz,nx,nz,mat,backMat=mDarkSteel)=>{
  const ry=Math.atan2(nx,nz);
  const g=new THREE.Group();g.position.set(cx+nx*.12,cy,cz+nz*.12);g.rotation.y=ry;
  addBox(g,w+.16,h+.16,.12,0,0,-.04,backMat,0,0,0,false);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
  face.position.z=.025;g.add(face);
  cityGrp.add(g);return g;
 };

 // 1) LETREROS UV-MAPEADOS EN LAS FACHADAS ORIGINALES (sin cajas flotando en el aire)
 const logoCfg={
  pizzaLogo:{mat:mPizzaSign,back:mDarkSteel,pad:.12},
  medicine_logo:{mat:mMedSign,back:mTealTrim,pad:.14},
  igunlogo:{mat:mGunSign,back:mDarkSteel,pad:.12},
  Billboard_1:{mat:mBillSign,back:mDarkSteel,pad:.08}
 };
 for(const G of META.groups){
  const cfg=logoCfg[G.name];if(!cfg)continue;
  let billIdx=0;
  for(let q=0;q<G.count;q+=6){
   let mnX=1e9,mxX=-1e9,mnY=1e9,mxY=-1e9,mnZ=1e9,mxZ=-1e9,nx=0,nz=0;
   for(let k=0;k<6;k++){
    const vi=idx[G.start+q+k],vx=pos[vi*3],vy=pos[vi*3+1],vz=pos[vi*3+2];
    if(vx<mnX)mnX=vx;if(vx>mxX)mxX=vx;if(vy<mnY)mnY=vy;if(vy>mxY)mxY=vy;if(vz<mnZ)mnZ=vz;if(vz>mxZ)mxZ=vz;
    nx+=nrm[vi*3];nz+=nrm[vi*3+2];
   }
   const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;
   const cx=(mnX+mxX)/2,cz=(mnZ+mxZ)/2;
   let cy=(mnY+mxY)/2;
   const w=Math.max(1.2,Math.hypot(mxX-mnX,mxZ-mnZ)),h=Math.max(.8,mxY-mnY);
   // En Enfermerías Centro/Este el quad original estaba enterrado a Y~3.57; subirlo limpio a la cornisa del techo
   if(G.name==='medicine_logo'&&cy<5.0)cy=cx<0?7.95:7.55;
   const signMat=G.name==='Billboard_1'?mBillSigns[(billIdx++)%mBillSigns.length]:cfg.mat;
   addSignBoard(w+cfg.pad,h+cfg.pad,cx,cy,cz,nx,nz,signMat,cfg.back);

   const ry=Math.atan2(nx,nz);
   if(G.name==='medicine_logo'){
    const mg=new THREE.Group();mg.position.set(cx+nx*.14,cy+h*.5+.62,cz+nz*.14);mg.rotation.y=ry;
    addBox(mg,.28,.85,.12,0,0,0,mCrossRed,0,0,0,false);
    addBox(mg,.85,.28,.12,0,0,0,mCrossRed,0,0,0,false);
    cityGrp.add(mg);
   }else if(G.name==='Billboard_1'){
    const bg=new THREE.Group();bg.position.set(cx,cy,cz);bg.rotation.y=ry;
    addBox(bg,.12,2.5,.16,-w/2-.14,-1.05,-.02,mDarkSteel,0,0,0,true);
    addBox(bg,.12,2.5,.16,w/2+.14,-1.05,-.02,mDarkSteel,0,0,0,true);
    addBox(bg,w*.7,.08,.12,0,h/2+.12,.14,mBulb,0,0,0,false);
    cityGrp.add(bg);
   }else{
    // Luz cálida bajo la cornisa del letrero
    const lg=new THREE.Group();lg.position.set(cx-nx*.35,cy-h*.5-.22,cz-nz*.35);lg.rotation.y=ry;
    addBox(lg,w*.85,.08,.16,0,0,0,mBulb,0,0,0,false);
    cityGrp.add(lg);
   }
  }
 }

 // 2) PARQUEADERO (C#3: X[34.5..69.7] Y[4.3..18.4] Z[-18.5..33.0]) — 3 NIVELES + PISO REAL EN NIVEL 1
 {
  const px=52.1,pz=7.25;
  // Letreros apoyados en vigas estructurales reales (sin postes flotando ni tapar rampas)
  addSignBoard(7.6,1.85,34.35,14.15,pz,-1,0,mParkSign,mDarkSteel);
  addBox(cityGrp,21.8,.44,.42,52.0,17.95,-18.45,mDarkSteel);
  addSignBoard(9.8,2.35,px,17.95,-18.62,0,-1,mParkSign,mDarkSteel);
  addBox(cityGrp,21.8,.44,.42,52.0,17.95,32.98,mDarkSteel);
  addSignBoard(9.8,2.35,px,17.95,33.15,0,1,mParkSign,mDarkSteel);

  // Losa sólida de concreto/asfalto en Nivel 1 (cubre todo el predio y ambas alas laterales) + umbrales de acceso
  addBox(cityGrp,35.14,.24,51.40,52.12,4.26,7.25,mAsphaltDeck);
  addBox(cityGrp,6.2,.14,1.55,44.4,4.26,-19.15,mAsphaltDeck,0,-.09,0);
  addBox(cityGrp,6.2,.14,1.45,59.6,4.26,33.65,mAsphaltDeck,0,.09,0);

  const addDecal=(w,l,x,y,z,mat,ry=0)=>{
   const dec=new THREE.Mesh(new THREE.PlaneGeometry(w,l),mat);
   dec.rotation.x=-Math.PI/2;if(ry)dec.rotation.z=ry;
   dec.position.set(x,y,z);dec.receiveShadow=true;cityGrp.add(dec);
  };

  // Patios centrales exactos en los 3 niveles transitables (Niveles 1, 2 y 3; la cubierta 18.43 no es un 4º piso)
  [4.395,9.08,13.78].forEach(dy=>{
   addDecal(19.6,16.8,52.1,dy,-2.2,mBayDecal);
   addDecal(19.6,16.8,52.1,dy,16.4,mBayDecal);
   for(const lz of [-6,2,12,20]){
    addBox(cityGrp,3.4,.08,.22,47.5,dy+3.91,lz,mBulb,0,0,0,false);
    addBox(cityGrp,3.4,.08,.22,56.7,dy+3.91,lz,mBulb,0,0,0,false);
   }
  });

  // Alas laterales Oeste (X[35.2..41.0]) y Este (X[63.1..69.0]) en los 3 niveles (1, 2 y 3)
  [4.395,9.05,13.76].forEach(dy=>{
   addDecal(5.4,44.0,38.1,dy,6.2,mWingDecal,0);
   addDecal(5.4,44.0,66.05,dy,8.5,mWingDecal,Math.PI);
  });

  for(let z=-12;z<=28;z+=6)addBox(cityGrp,.24,.95,.24,33.6,4.82,z,mYellowSafety);
 }

 // 3) DETECCIÓN EXACTA DE HUECOS EN LAS 62 CASAS + ESTRUCTURAS SECUNDARIAS
 const vKey=i=>`${Math.round(pos[i*3]*20)},${Math.round(pos[i*3+1]*20)},${Math.round(pos[i*3+2]*20)}`;
 const tris=[];
 for(const G of META.groups){
  if(G.name==='Tree'||G.name==='Default-Diffuse'||logoCfg[G.name])continue;
  for(let k=0;k<G.count;k+=3)tris.push({g:G.name,a:idx[G.start+k],b:idx[G.start+k+1],c:idx[G.start+k+2]});
 }
 const par=new Int32Array(tris.length);for(let i=0;i<tris.length;i++)par[i]=i;
 const find=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};
 const vmap=new Map();
 for(let t=0;t<tris.length;t++){
  const tr=tris[t];
  for(const vi of [tr.a,tr.b,tr.c]){
   const k=vKey(vi),p=vmap.get(k);
   if(p!==undefined){const ra=find(t),rb=find(p);if(ra!==rb)par[ra]=rb}else vmap.set(k,t);
  }
 }
 const comps=new Map();
 for(let t=0;t<tris.length;t++){
  const r=find(t);let c=comps.get(r);if(!c){c=[];comps.set(r,c)}c.push(tris[t]);
 }

 const winMatrices=[],frameMatrices=[],sillMatrices=[],mullVMatrices=[],mullHMatrices=[];
 const doorMatrices=[],doorFrameMatrices=[],doorGlassMatrices=[],doorStepMatrices=[],porchLampMatrices=[],chimneyMatrices=[];
 const dummy=new THREE.Object3D();

 const __grayRails=[];
 for(const h of [...comps.values(),...__treeHouseComps]){
  if(h[0].g==='Gray'&&h.length<=24){
   let mnX=1e9,mxX=-1e9,mnY=1e9,mxY=-1e9,mnZ=1e9,mxZ=-1e9;
   for(const t of h)for(const vi of [t.a,t.b,t.c]){
    const vx=pos[vi*3],vy=pos[vi*3+1],vz=pos[vi*3+2];
    if(vx<mnX)mnX=vx;if(vx>mxX)mxX=vx;if(vy<mnY)mnY=vy;if(vy>mxY)mxY=vy;if(vz<mnZ)mnZ=vz;if(vz>mxZ)mxZ=vz;
   }
   if(mxY-mnY>2.5&&mxX-mnX<.4&&mxZ-mnZ<.4)__grayRails.push({cx:(mnX+mxX)*.5,cz:(mnZ+mxZ)*.5,mnY,mxY});
  }
  // --- A) 62 CASAS RESIDENCIALES (Gray:118) ---
  if(h.length===118&&h[0].g==='Gray'){
   let mnX=1e9,mxX=-1e9,mnY=1e9,mxY=-1e9,mnZ=1e9,mxZ=-1e9;
   for(const t of h)for(const vi of [t.a,t.b,t.c]){
    const vx=pos[vi*3],vy=pos[vi*3+1],vz=pos[vi*3+2];
    if(vx<mnX)mnX=vx;if(vx>mxX)mxX=vx;if(vy<mnY)mnY=vy;if(vy>mxY)mxY=vy;if(vz<mnZ)mnZ=vz;if(vz>mxZ)mxZ=vz;
   }
   // Chimenea sobresaliendo limpiamente por la cumbrera del techo (mxY + 2.45)
   dummy.position.set((mnX+mxX)/2,mxY+2.45,(mnZ+mxZ)/2);dummy.rotation.set(0,0,0);dummy.scale.set(.62,1.10,.62);dummy.updateMatrix();
   chimneyMatrices.push(dummy.matrix.clone());

   const htris=[];
   for(const t of h){
    const ny=(nrm[t.a*3+1]+nrm[t.b*3+1]+nrm[t.c*3+1])/381;
    const y=(pos[t.a*3+1]+pos[t.b*3+1]+pos[t.c*3+1])/3;
    if(Math.abs(ny)>.85&&y>mnY+.1&&y<mxY-.1)htris.push({t,ny,y});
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
    // Ordenar vértices en círculo alrededor del centro para medir LADOS DEL PERÍMETRO (¡no diagonales!)
    u.sort((a,b)=>Math.atan2(a[2]-rcz,a[0]-rcx)-Math.atan2(b[2]-rcz,b[0]-rcx));
    let bestD=0,ux=1,uz=0;
    for(let i=0;i<u.length;i++){
     const p0=u[i],p1=u[(i+1)%u.length],dx=p1[0]-p0[0],dz=p1[2]-p0[2],d=Math.hypot(dx,dz);
     if(d>bestD){bestD=d;ux=dx/d;uz=dz/d}
    }
    rects.push({up:q.up,x:rcx,y:sy/u.length,z:rcz,w:bestD,ang:Math.atan2(-uz,ux)});
   }
   const hcx=(mnX+mxX)/2,hcz=(mnZ+mxZ)/2;
   for(const dn of rects){
    if(dn.up)continue;
    const sill=rects.find(u=>u.up&&Math.hypot(u.x-dn.x,u.z-dn.z)<.28&&dn.y>u.y+.5);
    if(sill){
     // Ventana 100% paralela al muro (0° de error) encajada dentro del hueco exacto
     const cy=(sill.y+dn.y)/2,vh=Math.max(.9,dn.y-sill.y),vw=Math.max(.75,dn.w);
     dummy.position.set(dn.x,cy,dn.z);dummy.rotation.set(0,dn.ang,0);
     dummy.scale.set(vw-.06,vh-.06,.29);dummy.updateMatrix();winMatrices.push(dummy.matrix.clone());
     dummy.scale.set(vw+.04,vh+.04,.27);dummy.updateMatrix();frameMatrices.push(dummy.matrix.clone());
     dummy.scale.set(.05,vh-.06,.305);dummy.updateMatrix();mullVMatrices.push(dummy.matrix.clone());
     dummy.scale.set(vw-.06,.05,.305);dummy.updateMatrix();mullHMatrices.push(dummy.matrix.clone());
     dummy.position.set(dn.x,sill.y-.01,dn.z);dummy.scale.set(vw+.14,.09,.36);dummy.updateMatrix();
     sillMatrices.push(dummy.matrix.clone());
    }else{
     if(dn.w>4.5)continue;
     // Puerta entreabierta ~58 grados hacia adentro + vidrio superior + marco hueco (jambas y dintel) + escalón + farol
     const vh=Math.max(2.0,dn.y-mnY),vw=Math.max(1.1,dn.w);
     const nx=Math.sin(dn.ang),nz=Math.cos(dn.ang);
     const tx=Math.cos(dn.ang),tz=-Math.sin(dn.ang);
     const sign=((dn.x-hcx)*nx+(dn.z-hcz)*nz)>=0?1:-1;
     const openAng=1.02,cO=Math.cos(openAng),sO=Math.sin(openAng);
     const hingeX=dn.x-tx*(vw*.47),hingeZ=dn.z-tz*(vw*.47);
     const leafDx=tx*cO-nx*sign*sO,leafDz=tz*cO-nz*sign*sO;
     const ryDoor=Math.atan2(-leafDz,leafDx),midLeaf=(vw-.06)*.5;
     dummy.position.set(hingeX+leafDx*midLeaf,mnY+vh/2,hingeZ+leafDz*midLeaf);dummy.rotation.set(0,ryDoor,0);
     dummy.scale.set(vw-.06,vh-.04,.10);dummy.updateMatrix();doorMatrices.push(dummy.matrix.clone());
     dummy.position.set(hingeX+leafDx*midLeaf,mnY+vh*.68,hingeZ+leafDz*midLeaf);dummy.rotation.set(0,ryDoor,0);
     dummy.scale.set(vw*.52,vh*.26,.12);dummy.updateMatrix();doorGlassMatrices.push(dummy.matrix.clone());
     // Marco hueco en 3 piezas (jamba izquierda, jamba derecha y dintel) para dejar el paso totalmente despejado
     dummy.rotation.set(0,dn.ang,0);
     dummy.position.set(dn.x-tx*(vw*.50),mnY+vh/2,dn.z-tz*(vw*.50));dummy.scale.set(.11,vh+.04,.30);dummy.updateMatrix();doorFrameMatrices.push(dummy.matrix.clone());
     dummy.position.set(dn.x+tx*(vw*.50),mnY+vh/2,dn.z+tz*(vw*.50));dummy.scale.set(.11,vh+.04,.30);dummy.updateMatrix();doorFrameMatrices.push(dummy.matrix.clone());
     dummy.position.set(dn.x,mnY+vh-.02,dn.z);dummy.scale.set(vw+.14,.11,.30);dummy.updateMatrix();doorFrameMatrices.push(dummy.matrix.clone());
     dummy.position.set(dn.x+nx*sign*.34,mnY+.06,dn.z+nz*sign*.34);dummy.scale.set(vw+.22,.12,.68);dummy.updateMatrix();
     doorStepMatrices.push(dummy.matrix.clone());
     dummy.position.set(dn.x+nx*sign*.20+tx*(vw*.52),mnY+vh-.18,dn.z+nz*sign*.20+tz*(vw*.52));
     dummy.scale.set(.20,.24,.18);dummy.updateMatrix();porchLampMatrices.push(dummy.matrix.clone());
    }
   }
   continue;
  }

  let mnX=1e9,mxX=-1e9,mnY=1e9,mxY=-1e9,mnZ=1e9,mxZ=-1e9;
  for(const t of h)for(const vi of [t.a,t.b,t.c]){
   const vx=pos[vi*3],vy=pos[vi*3+1],vz=pos[vi*3+2];
   if(vx<mnX)mnX=vx;if(vx>mxX)mxX=vx;if(vy<mnY)mnY=vy;if(vy>mxY)mxY=vy;if(vz<mnZ)mnZ=vz;if(vz>mxZ)mxZ=vz;
  }
  const sx=mxX-mnX,sy=mxY-mnY,sz=mxZ-mnZ,cx=(mnX+mxX)/2,cz=(mnZ+mxZ)/2;

  // --- B) PARADAS DE BUS CUBIERTAS ---
  if(h.length===12&&h[0].g==='Red'&&sx>9&&sx<11&&sz>6.8&&sz<8.4&&sy<1.2){
   const padTop=mnY-3.22;
   addSignBoard(4.6,.76,cx,mnY+.32,mxZ+.06,0,1,mStopSign,mDarkSteel);
   addSignBoard(4.6,.76,cx,mnY+.32,mnZ-.06,0,-1,mStopSign,mDarkSteel);
   addBox(cityGrp,2.68,.10,.52,cx-.16,padTop+.44,cz+.06,mWoodTrim);
   addBox(cityGrp,3.0,.08,.22,cx-.16,mnY-.08,cz-.65,mBulb,0,0,0,false);
   addBox(cityGrp,3.0,.08,.22,cx-.16,mnY-.08,cz+.45,mBulb,0,0,0,false);
  }
  // --- C) HANGAR / ALMACÉN ESTE ---
  else if(h[0].g==='Green'&&sx>60&&sz>80){
   addSignBoard(22,4.6,cx,mxY-6.5,mnZ-.2,0,-1,mHangarSign,mDarkSteel);
   addSignBoard(22,4.6,cx,mxY-6.5,mxZ+.2,0,1,mHangarSign,mDarkSteel);
   for(let z=mnZ+18;z<mxZ-16;z+=22){
    addBox(cityGrp,.18,2.2,11.5,mnX-.10,mnY+16.5,z,mWinGlass,0,0,0,false);
    addBox(cityGrp,.18,2.2,11.5,mxX+.10,mnY+16.5,z,mWinGlass,0,0,0,false);
    addBox(cityGrp,.35,.28,1.4,mnX-.18,mnY+14.2,z,mBulb,0,0,0,false);
    addBox(cityGrp,.35,.28,1.4,mxX+.18,mnY+14.2,z,mBulb,0,0,0,false);
   }
  }
 }
 __addLadderPairs(__grayRails,false,null);
 // --- D) TORRES MIRADOR REALES (reclasificadas desde Tree) ---
 for(const tw of __treeWatchtowers){
  addSignBoard(3.0,.85,tw.cx,tw.mxY-.25,tw.cz+tw.sz*.5+.12,0,1,mTowerSign,mDarkSteel);
  addBox(cityGrp,.42,.26,.42,tw.cx,tw.mxY+.13,tw.cz,mBulb,0,0,0,false);
 }

 const makeInst=(geo,mat,mats,cast=false)=>{
  if(!mats.length)return;
  const im=new THREE.InstancedMesh(geo,mat,mats.length);
  for(let i=0;i<mats.length;i++)im.setMatrixAt(i,mats[i]);
  im.instanceMatrix.needsUpdate=true;
  if(window.__boisComputeInstBounds)window.__boisComputeInstBounds(im);else im.frustumCulled=false;
  im.castShadow=cast;im.receiveShadow=true;cityGrp.add(im);
 };
 // Profundidad calibrada respecto a los 0.26m exactos de muro en mesh-data (consolidado por material sobre un BoxGeometry unitario):
 const unitBoxGeo=new THREE.BoxGeometry(1,1,1);
 unitBoxGeo.userData=unitBoxGeo.userData||{};unitBoxGeo.userData.shared=true;
 makeInst(unitBoxGeo,mWinGlass,winMatrices.concat(doorGlassMatrices),false);
 makeInst(unitBoxGeo,mWoodTrim,frameMatrices.concat(mullVMatrices,mullHMatrices,doorFrameMatrices),false);
 makeInst(unitBoxGeo,mConcrete,sillMatrices.concat(doorStepMatrices),false);
 makeInst(unitBoxGeo,mDoorWood,doorMatrices,true);
 makeInst(unitBoxGeo,mBulb,porchLampMatrices,false);
 makeInst(unitBoxGeo,mBrickRed,chimneyMatrices,true);

 // 4) ESTRUCTURAS COMERCIALES SIN ETIQUETAR (alineadas estrictamente a sus cornisas)
 // 4a) 4ª Enfermería en Pueblo SO (C#15: X[-411.7..-399.3] Z[374.7..387.2])
 addSignBoard(4.2,1.35,-399.2,9.2,381.0,1,0,mMedSign,mTealTrim);
 addSignBoard(4.2,1.35,-405.5,9.2,374.6,0,-1,mMedSign,mTealTrim);
 addBox(cityGrp,.2,.95,.32,-399.1,10.3,381.0,mCrossRed,0,0,0,false);
 addBox(cityGrp,.2,.32,.95,-399.1,10.3,381.0,mCrossRed,0,0,0,false);

 // 4b) Cafés / Posadas con cornisa de madera (Centro, SO y NE)
 [[-30.8,7.9,3.6,1,0],[-381.5,9.2,347.1,1,0],[309.7,9.0,-471.3,-1,0]].forEach(([cx,cy,cz,nx,nz])=>{
  addSignBoard(4.8,1.35,cx+nx*6.15,cy,cz,nx,nz,mCafeSign,mWoodTrim);
  addBox(cityGrp,.16,.10,4.2,cx+nx*5.8,cy-.85,cz,mBulb,0,0,0,false);
 });

 // 4c) Pizzería NE Sur sin logo (283.55, 9.4, -390.55)
 addSignBoard(5.4,1.55,283.55+6.15,9.4,-390.55,1,0,mPizzaSign,mDarkSteel);
 addBox(cityGrp,.16,.10,4.4,283.55+5.8,8.4,-390.55,mBulb,0,0,0,false);
 window.__boisMergeStaticGroup?.(cityGrp);
 cityGrp.updateMatrix();cityGrp.matrixAutoUpdate=false;
 let __bldDisposed=false;
 const __bldDispose=()=>{
  if(__bldDisposed)return;__bldDisposed=true;
  for(const m of __boisBuildingMeshes){
   try{typeof scene!=='undefined'&&scene&&scene.remove?.(m)}catch(_){}
   try{m.geometry?.dispose?.()}catch(_){}
  }
  __boisBuildingMeshes.length=0;
  for(const k of Object.keys(GM)){try{GM[k]?.dispose?.()}catch(_){}delete GM[k]}
  try{typeof scene!=='undefined'&&scene&&scene.remove?.(cityGrp)}catch(_){}
  try{
   cityGrp.traverse?.(o=>{
    try{if(o.geometry&&!(o.geometry.userData&&o.geometry.userData.shared))o.geometry.dispose?.()}catch(_){}
    const ms=Array.isArray(o.material)?o.material:[o.material];
    for(const mt of ms)try{mt?.dispose?.()}catch(_){}
   });
  }catch(_){}
  try{unitBoxGeo.dispose?.()}catch(_){}
  for(const t of [texPizza,texMed,texGun,texPark,texCafe,texStop,texHangar,texTower,texWingStalls,texCenterBay,...texBillboards]){try{t?.dispose?.()}catch(_){}}
  for(const mt of [mPizzaSign,mMedSign,mGunSign,mParkSign,mCafeSign,mStopSign,mHangarSign,mTowerSign,mDarkSteel,mWoodTrim,mDoorWood,mConcrete,mAsphaltDeck,mBrickRed,mTealTrim,mYellowSafety,mWinGlass,mBulb,mCrossRed,mWingDecal,mBayDecal,...mBillSigns]){try{mt?.dispose?.()}catch(_){}}
  glowRegs.length=0;
 };
 if(typeof window!=='undefined'&&typeof window.__boisRegisterDisposable==='function')window.__boisRegisterDisposable(__bldDispose);
})();
