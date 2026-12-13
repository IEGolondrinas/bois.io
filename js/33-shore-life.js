/* BOIS.IO · 33-shore-life.js — Ribera viva: vegetación acuática
   (líneas 3545–3629 de BOIS_IO_v119_Optimizado.html) */
// v115 · Ribera viva: vegetación acuática y detalles naturales alrededor del lago.
// InstancedMesh mantiene pocos draw calls; la vegetación es decorativa y no altera colisiones.
{
 try{
  const nearLake=(x,z)=>{
   if(!window.__inLake||window.__inLake(x,z))return false;
   for(let a=0;a<8;a++){
    const ang=a*Math.PI/4;
    if(window.__inLake(x+Math.cos(ang)*7,z+Math.sin(ang)*7))return true;
   }
   return false;
  };
  const plantMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:0,side:THREE.DoubleSide,flatShading:true});
  const flowerMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,side:THREE.DoubleSide,flatShading:true});
  const stem=(r,h,y)=>new THREE.CylinderGeometry(r*.72,r,h,5).translate(0,y,0);
  const bladeParts=[];
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3,hh=.42+(i%3)*.12,rr=.045+(i%2)*.012;
   const g=new THREE.ConeGeometry(rr,hh,5);
   g.translate(Math.cos(a)*.12,hh*.48,Math.sin(a)*.12);g.rotateZ(-Math.cos(a)*.22);g.rotateX(Math.sin(a)*.22);
   bladeParts.push({g,c:lin(i%2?.22:.16,i%2?.45:.37,i%2?.12:.09)});
  }
  const grassGeo=merge(bladeParts);
  const reedParts=[];
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2,x=Math.cos(a)*.12,z=Math.sin(a)*.12,h=.85+(i%3)*.18;
   const g=stem(.025,h,h/2);g.translate(x,0,z);reedParts.push({g,c:lin(.18,.38,.13)});
   if(i%2===0){const tip=new THREE.CylinderGeometry(.036,.032,.17,5);tip.translate(x,h*.90,z);reedParts.push({g:tip,c:lin(.32,.19,.10)})}
   const leaf=new THREE.ConeGeometry(.035,.42,4);leaf.translate(x+Math.cos(a+1)*.10,h*.52,z+Math.sin(a+1)*.10);leaf.rotateZ(-Math.cos(a+1)*.55);leaf.rotateX(Math.sin(a+1)*.55);
   reedParts.push({g:leaf,c:lin(.26,.45,.16)});
  }
  const reedGeo=merge(reedParts);
  const flowerParts=[{g:stem(.018,.38,.19),c:lin(.16,.33,.12)}];
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5,petal=new THREE.ConeGeometry(.052,.13,4);
   petal.rotateZ(-Math.PI*.38);petal.rotateY(-a);petal.translate(Math.cos(a)*.065,.40,Math.sin(a)*.065);
   flowerParts.push({g:petal,c:lin(.96,.82,.84)});
  }
  const flowerCenter=new THREE.OctahedronGeometry(.036,0);flowerCenter.translate(0,.41,0);flowerParts.push({g:flowerCenter,c:lin(.98,.78,.22)});
  const flowerGeo=merge(flowerParts);
  const rockGeo=(()=>{
   const base=new THREE.IcosahedronGeometry(1,0),g=base.index?base.toNonIndexed():base;
   if(g!==base)base.dispose?.();
   const p=g.attributes.position.array;
   for(let i=0;i<p.length;i+=3){
    const vx=Math.round(p[i]*1e4)/1e4,vy=Math.round(p[i+1]*1e4)/1e4,vz=Math.round(p[i+2]*1e4)/1e4;
    const k=1+Math.sin(vx*3.3+vy*2.5+1.7)*Math.cos(vz*2.9-vy*3.1)*.22;
    p[i]*=k;p[i+2]*=k;p[i+1]=vy<-.22?(-.22+(vy+.22)*.35):vy*.85;
   }
   g.computeVertexNormals();
   const n=g.attributes.normal.array,cnt=p.length/3,C=new Float32Array(p.length);
   const cBot=lin(.24,.23,.22),cTop=lin(.54,.52,.48),cMoss=lin(.22,.37,.15);
   for(let i=0;i<cnt;i++){
    const hT=Math.max(0,Math.min(1,(p[i*3+1]+.35)/1.15)),moss=Math.max(0,Math.min(1,(n[i*3+1]-.45)/.40))*.48;
    const r0=cBot.r+(cTop.r-cBot.r)*hT,g0=cBot.g+(cTop.g-cBot.g)*hT,b0=cBot.b+(cTop.b-cBot.b)*hT;
    C[i*3]=r0+(cMoss.r-r0)*moss;C[i*3+1]=g0+(cMoss.g-g0)*moss;C[i*3+2]=b0+(cMoss.b-b0)*moss;
   }
   g.setAttribute('color',new THREE.BufferAttribute(C,3));return g;
  })();
  const makeInstances=(geo,mat,items)=>{
   if(!items.length)return null;
   const im=new THREE.InstancedMesh(geo,mat,items.length),dummy=new THREE.Object3D(),color=new THREE.Color();
   im.castShadow=false;im.receiveShadow=true;
   items.forEach((it,i)=>{
    dummy.position.set(it.x,it.y,it.z);dummy.rotation.set(it.rx||0,it.ry||0,it.rz||0);dummy.scale.set(it.sx,it.sy,it.sz);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);
    if(it.rgb)color.setRGB(it.rgb[0],it.rgb[1],it.rgb[2]);else{const v=it.tint||1;color.setRGB(v,v,v)}
    im.setColorAt(i,color);
   });
   im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;
   if(typeof window.__boisComputeInstBounds==='function')window.__boisComputeInstBounds(im);
   else{if(typeof im.computeBoundingSphere==='function')im.computeBoundingSphere();im.frustumCulled=true;}
   scene.add(im);return im;
  };
  const grass=[],reeds=[],flowers=[],rocks=[];
  const max=touch?1100:2600;
  for(let n=0;n<max*30&&(grass.length+reeds.length+flowers.length+rocks.length)<max;n++){
   const x=(Math.random()*2-1)*475,z=(Math.random()*2-1)*475;
   if(x>2&&x<23&&z>97&&z<111)continue;
   if(!window.__inLake||window.__inLake(x,z))continue;
   const ci=Math.floor(x/CS),cj=Math.floor(z/CS);let occupied=false;
   for(let a=-1;a<=1&&!occupied;a++)for(let b=-1;b<=1;b++)if(cells.has((ci+a)*4096+cj+b)){occupied=true;break}
   if(!occupied&&typeof arSpots!=='undefined'&&Array.isArray(arSpots)){for(let s=0;s<arSpots.length;s++){const rLim=s===0?5.0:3.0,dx=x-arSpots[s].x,dz=z-arSpots[s].z;if(dx*dx+dz*dz<rLim*rLim){occupied=true;break}}}
   if(occupied)continue;
   const h=hAt(x,z);
   if(h<1.48||h>6.8||!nearLake(x,z))continue;
   const slope=Math.hypot(hAt(x+2,z)-hAt(x-2,z),hAt(x,z+2)-hAt(x,z-2))*.25;
   if(slope>.62)continue;
   const y=h+.025,r=Math.random();
   if(r<.48)grass.push({x,y,z,rx:(Math.random()-.5)*.12,ry:Math.random()*Math.PI*2,rz:0,sx:.72+Math.random()*.65,sy:.72+Math.random()*.9,sz:.72+Math.random()*.65,tint:.82+Math.random()*.3});
   else if(r<.70)reeds.push({x,y,z,rx:(Math.random()-.5)*.08,ry:Math.random()*Math.PI*2,rz:0,sx:.72+Math.random()*.55,sy:.72+Math.random()*.9,sz:.72+Math.random()*.55,tint:.84+Math.random()*.25});
   else if(r<.80){const fc=Math.random(),rgb=fc<.34?[1,.98,.92]:fc<.68?[1,.84,.90]:[1,.96,.68];flowers.push({x,y,z,ry:Math.random()*Math.PI*2,sx:.78+Math.random()*.52,sy:.78+Math.random()*.52,sz:.78+Math.random()*.52,rgb})}
   else{const pb=Math.random()<.65;rocks.push({x,y:y-.06,z,rx:Math.random()*.3,ry:Math.random()*Math.PI,rz:Math.random()*.25,sx:pb?.06+Math.random()*.11:.24+Math.random()*.42,sy:pb?.035+Math.random()*.065:.14+Math.random()*.25,sz:pb?.06+Math.random()*.11:.22+Math.random()*.38,tint:.78+Math.random()*.32})}
  }
  const shoreMeshes=[
   makeInstances(grassGeo,plantMat,grass),
   makeInstances(reedGeo,plantMat,reeds),
   makeInstances(flowerGeo,flowerMat,flowers)
  ].filter(Boolean);
  const rockMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,flatShading:true});
  const rockIM=makeInstances(rockGeo,rockMat,rocks);if(rockIM)shoreMeshes.push(rockIM);
  // Hojas flotantes low-poly con borde más claro y flores de loto en parte de los nenúfares.
  const padGeo=(()=>{
   const base=new THREE.CircleGeometry(.58,10,.28,Math.PI*1.78),g=base.index?base.toNonIndexed():base;
   if(g!==base)base.dispose?.();
   const p=g.attributes.position.array,cnt=p.length/3,C=new Float32Array(p.length);
   const cIn=lin(.16,.39,.15),cOut=lin(.31,.57,.23);
   for(let i=0;i<cnt;i++){
    const d=Math.min(1,Math.hypot(p[i*3],p[i*3+1])/.58);
    C[i*3]=cIn.r+(cOut.r-cIn.r)*d;C[i*3+1]=cIn.g+(cOut.g-cIn.g)*d;C[i*3+2]=cIn.b+(cOut.b-cIn.b)*d;
   }
   g.setAttribute('color',new THREE.BufferAttribute(C,3));return g;
  })();
  const padMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,side:THREE.DoubleSide,flatShading:true});
  const lotusParts=[];
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3,p=new THREE.ConeGeometry(.062,.14,4);
   p.rotateZ(-Math.PI*.28);p.rotateY(-a);p.translate(Math.cos(a)*.07,.035,Math.sin(a)*.07);
   lotusParts.push({g:p,c:lin(.98,.74,.84)});
  }
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5+.3,p=new THREE.ConeGeometry(.045,.11,4);
   p.rotateZ(-Math.PI*.16);p.rotateY(-a);p.translate(Math.cos(a)*.035,.065,Math.sin(a)*.035);
   lotusParts.push({g:p,c:lin(1,.88,.92)});
  }
  const lotusCore=new THREE.OctahedronGeometry(.032,0);lotusCore.translate(0,.075,0);lotusParts.push({g:lotusCore,c:lin(.98,.82,.25)});
  const lotusGeo=merge(lotusParts);
  const padCount=touch?70:150,pads=new THREE.InstancedMesh(padGeo,padMat,padCount),pd=new THREE.Object3D(),padPos=[];
  for(let n=0;n<7000&&padPos.length<padCount;n++){
   const x=(Math.random()*2-1)*450,z=(Math.random()*2-1)*450;
   if(x>2&&x<23&&z>97&&z<111)continue;
   if(!window.__inLake(x,z)||hAt(x,z)>WL-.35)continue;
   if(padPos.some(q=>{const dx=q.x-x,dz=q.z-z;return dx*dx+dz*dz<30.25}))continue;
   padPos.push({x,z});
  }
  pads.count=padPos.length;pads.castShadow=false;pads.receiveShadow=false;
  const lotusItems=[];
  padPos.forEach((q,i)=>{
   const sc=.72+Math.random()*.65,ry=Math.random()*Math.PI*2;
   pd.position.set(q.x,WL+.17,q.z);pd.rotation.set(-Math.PI/2,ry,0);pd.scale.set(sc,sc,sc);pd.updateMatrix();pads.setMatrixAt(i,pd.matrix);
   if(i%3===0)lotusItems.push({x:q.x+Math.cos(ry)*.12,y:WL+.175,z:q.z+Math.sin(ry)*.12,ry,sx:sc,sy:sc,sz:sc,tint:1});
  });
  pads.instanceMatrix.needsUpdate=true;
  if(typeof window.__boisComputeInstBounds==='function')window.__boisComputeInstBounds(pads);
  else{if(typeof pads.computeBoundingSphere==='function')pads.computeBoundingSphere();pads.frustumCulled=true;}
  scene.add(pads);shoreMeshes.push(pads);
  const lotusIM=makeInstances(lotusGeo,flowerMat,lotusItems);if(lotusIM){lotusIM.receiveShadow=false;shoreMeshes.push(lotusIM)}
  window.__boisShoreMats={plant:plantMat,pad:padMat};
  window.__boisShoreDecor={grass:grass.length,reeds:reeds.length,flowers:flowers.length,rocks:rocks.length,lotus:lotusItems.length};
  if(typeof window.__boisRegisterDisposable==='function'){
   window.__boisRegisterDisposable(()=>{
    for(const im of shoreMeshes)scene.remove(im);
    grassGeo.dispose?.();reedGeo.dispose?.();flowerGeo.dispose?.();rockGeo.dispose?.();padGeo.dispose?.();lotusGeo.dispose?.();
    plantMat.dispose?.();flowerMat.dispose?.();rockMat.dispose?.();padMat.dispose?.();
   });
  }
 }catch(e){console.warn('v115: decoración de la ribera no disponible',e)}
}
