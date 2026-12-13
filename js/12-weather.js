/* BOIS.IO · 12-weather.js — Clima dinámico avanzado: lluvia intensa multicapa, neblina rasante, tormenta eléctrica, supercélula y truenos
   (líneas 1444–1600 de BOIS_IO_v119_Optimizado.html) */
// ---------- v191+: clima dinámico avanzado (lluvia multicapa, ráfagas de viento, relámpagos ramificados con corona, truenos multicapa y estación)
// Todo es procedural. Lluvia, cortinas lejanas, bruma rasante y hojas se reciclan alrededor de la cámara sin asignaciones por frame.
const WX=(()=>{
const NAMES=['Automático','Despejado','Supercélula','Lluvia','Tormenta','Niebla'];
const TG=[[0,.03,0],[.05,.14,1],[.62,.22,.3],[1,.4,.45],[.04,1,0]];// [lluvia, niebla, supercélula] por estado: despejado, supercélula, lluvia, tormenta, niebla
const st={mode:0,auto:0,timer:110,rain:0,fog:0,wet:0,rainT:0,fogT:0,sc:0,scT:0,nextFlick:14,aut:0,autT:0,applied:0,flash:0,cloudFlash:0,flashDir:[0,1,0],pulses:[],nextBolt:8,shake:0,tt:0,ra:null,raDeep:null,wind:0,windX:0,windZ:0,gust:0,gustAng:.45,stormAge:0,stormGust:0,squallPhase:1.3,rainRate:0};
const c1=new THREE.Color(),c2=new THREE.Color(),c3=new THREE.Color(),camV=new THREE.Vector3(),camP=new THREE.Vector3(),rV=new THREE.Vector3(),rel=new THREE.Vector3();let camInit=false;
const lum=c=>c.r*.3+c.g*.55+c.b*.15,bolts=[],thunderTimers=new Set(),thunderOscs=new Set(),boltGroup=new THREE.Group(),LF=$('lfl');
boltGroup.userData.dyn=true;scene.add(boltGroup);
// --- niebla: cúpula translúcida (el cielo ignora la niebla de escena, así el horizonte se funde con el terreno;
// incluye dispersión solar para que el sol siga viéndose difuso a través de la niebla)
const dome=new THREE.Mesh(new THREE.SphereGeometry(2250,24,14),new THREE.ShaderMaterial({
 uniforms:{uColor:{value:new THREE.Color()},uOpacity:{value:0},uSunDir:{value:new THREE.Vector3(0,1,0)},uSunCol:{value:new THREE.Color(1,.95,.85)},uSunVis:{value:0}},
 vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 vD;
uniform vec3 uColor,uSunDir,uSunCol;
uniform float uOpacity,uSunVis;
void main(){
 vec3 d=normalize(vD);
 float cy=1.0-(asin(clamp(d.y,-1.0,1.0))/3.14159265+0.5);
 float g=cy<0.42?mix(0.20,0.75,cy/0.42):mix(0.75,1.0,clamp((cy-0.42)/0.08,0.0,1.0));
 float sd=dot(d,normalize(uSunDir));
 float ang=sqrt(max(2.0*(1.0-sd),0.0));
 float halo=exp(-ang*3.0)*0.36+exp(-ang*9.5)*0.56;
 float orb=smoothstep(0.085,0.016,ang);
 float mask=smoothstep(-0.04,0.03,d.y)*uSunVis;
 vec3 sCol=mix(vec3(1.0,0.98,0.92),uSunCol,0.45);
 vec3 col=mix(uColor,sCol*1.35,clamp((halo*0.55+orb*0.85)*mask,0.0,0.92));
 float a=clamp(g*uOpacity,0.0,1.0);
 a=max(a,clamp((halo*0.35+orb*0.7)*mask,0.0,0.92));
 gl_FragColor=vec4(col,a);
 #include <encodings_fragment>
}`,
 side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,toneMapped:false
}));
dome.renderOrder=-2.5;dome.frustumCulled=false;dome.userData.dyn=true;dome.visible=false;scene.add(dome);
// --- nubes de tormenta (capa alta, grande y oscura)
const stormTex=canvasTex(128,128,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,.78)');g.addColorStop(.45,'rgba(240,245,255,.42)');g.addColorStop(.78,'rgba(220,230,245,.12)');g.addColorStop(1,'rgba(220,230,245,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const stormMat=new THREE.SpriteMaterial({map:stormTex,transparent:true,depthWrite:false,fog:false,toneMapped:false,opacity:0}),storm=[];
for(let i=0;i<20;i++){const s=new THREE.Sprite(stormMat),w=1300+hash(i,11)*1200;s.scale.set(w,w*.42,1);s.renderOrder=-1;s.frustumCulled=false;s.userData={az:hash(i,13)*6.283,el:.26+hash(i,17)*.62};storm.push(s);scene.add(s)}
// --- lluvia cercana/media: rayas inclinadas por ráfagas de viento con velocidad individual por gota
const NR=touch?1200:2800,HX=26,HY=16,rp=new Float32Array(NR*6),rd=new Float32Array(NR*3),rs=new Float32Array(NR);
for(let i=0;i<NR;i++){rd[i*3]=(Math.random()*2-1)*HX;rd[i*3+1]=(Math.random()*2-1)*HY;rd[i*3+2]=(Math.random()*2-1)*HX;rs[i]=.78+Math.random()*.56}
const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rp,3));rg.setDrawRange(0,0);
const rm=new THREE.LineBasicMaterial({color:0xaec2d6,transparent:true,opacity:.45,depthWrite:false,fog:false});
const rainL=new THREE.LineSegments(rg,rm);rainL.frustumCulled=false;rainL.visible=false;rainL.renderOrder=5;rainL.userData.dyn=true;scene.add(rainL);
// --- cortinas lejanas de aguacero: láminas diagonales que barren colinas, árboles y lago durante lluvia intensa y tormentas
const NR2=touch?320:860,HX2=64,HY2=28,rp2=new Float32Array(NR2*6),rd2=new Float32Array(NR2*3),rs2=new Float32Array(NR2);
for(let i=0;i<NR2;i++){
 const an=Math.random()*6.283,rad=16+Math.random()*(HX2-16);
 rd2[i*3]=Math.cos(an)*rad;rd2[i*3+1]=(Math.random()*2-1)*HY2;rd2[i*3+2]=Math.sin(an)*rad;rs2[i]=.85+Math.random()*.45;
}
const rg2=new THREE.BufferGeometry();rg2.setAttribute('position',new THREE.BufferAttribute(rp2,3));rg2.setDrawRange(0,0);
const rm2=new THREE.LineBasicMaterial({color:0x96acc2,transparent:true,opacity:.22,depthWrite:false,fog:true});
const rainFar=new THREE.LineSegments(rg2,rm2);rainFar.frustumCulled=false;rainFar.visible=false;rainFar.renderOrder=4.8;rainFar.userData.dyn=true;scene.add(rainFar);
// --- bruma húmeda rasante impulsada por el viento sobre el suelo y el agua en aguaceros fuertes
const NM=touch?46:115,HX3=38,mp=new Float32Array(NM*3),md=new Float32Array(NM*3);
for(let i=0;i<NM;i++){md[i*3]=(Math.random()*2-1)*HX3;md[i*3+1]=.7+Math.random()*2.9;md[i*3+2]=(Math.random()*2-1)*HX3}
const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(mp,3));mg.setDrawRange(0,0);
const mm=new THREE.PointsMaterial({map:stormTex,color:0xb8cad8,size:touch?7.0:8.8,transparent:true,opacity:0,depthWrite:false,sizeAttenuation:true,fog:true});
const rainMist=new THREE.Points(mg,mm);rainMist.frustumCulled=false;rainMist.visible=false;rainMist.renderOrder=4.6;rainMist.userData.dyn=true;scene.add(rainMist);
// --- hojas de otoño
const NL=touch?120:260,lp=new Float32Array(NL*3),lc=new Float32Array(NL*3),lph=new Float32Array(NL),LPAL=[[.85,.4,.06],[.9,.62,.1],[.62,.14,.06],[.5,.28,.08],[.95,.75,.2]];
for(let i=0;i<NL;i++){lp[i*3]=(Math.random()*2-1)*HX;lp[i*3+1]=(Math.random()*2-1)*HY;lp[i*3+2]=(Math.random()*2-1)*HX;lph[i]=Math.random()*6.28;const c=LPAL[i%5],v=.8+Math.random()*.4;lc[i*3]=c[0]*v;lc[i*3+1]=c[1]*v;lc[i*3+2]=c[2]*v}
const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(lp,3));lg.setAttribute('color',new THREE.BufferAttribute(lc,3));
const leafT=canvasTex(32,32,(x,w,h)=>{x.fillStyle='#fff';x.beginPath();x.ellipse(16,16,12,7,.6,0,7);x.fill();x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1.2;x.beginPath();x.moveTo(5,23);x.lineTo(27,9);x.stroke()});
const leaves=new THREE.Points(lg,new THREE.PointsMaterial({map:leafT,size:.55,vertexColors:true,transparent:true,alphaTest:.35,depthWrite:false,sizeAttenuation:true,opacity:0}));
leaves.frustumCulled=false;leaves.visible=false;leaves.userData.dyn=true;scene.add(leaves);
const wrap=(v,c,H)=>{const d=((v-c+H)%(2*H)+2*H)%(2*H)-H;return c+d};
// --- relámpagos ramificados con corona luminosa + relámpagos intranube + trueno multicapa realista según distancia
function jag(a,b,disp,dp,out){if(dp===0){out.push(a,b);return}
 const m=[(a[0]+b[0])/2+(Math.random()-.5)*disp,(a[1]+b[1])/2+(Math.random()-.5)*disp*.35,(a[2]+b[2])/2+(Math.random()-.5)*disp];jag(a,m,disp*.55,dp-1,out);jag(m,b,disp*.55,dp-1,out)}
function buildBoltMesh(segs,cp,w,colHex,opBase,isCorona){
 const pos=[];
 for(let i=0;i<segs.length;i+=2){
  const a=segs[i],b=segs[i+1],mx=(a[0]+b[0])/2-cp.x,my=(a[1]+b[1])/2-cp.y,mz=(a[2]+b[2])/2-cp.z;
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
  let sx=uy*mz-uz*my,sy=uz*mx-ux*mz,sz=ux*my-uy*mx;
  const l=Math.hypot(sx,sy,sz)||1,hw=w*(i>26?.55:1);
  sx=sx/l*hw;sy=sy/l*hw;sz=sz/l*hw;
  pos.push(a[0]-sx,a[1]-sy,a[2]-sz,a[0]+sx,a[1]+sy,a[2]+sz,b[0]+sx,b[1]+sy,b[2]+sz,a[0]-sx,a[1]-sy,a[2]-sz,b[0]+sx,b[1]+sy,b[2]+sz,b[0]-sx,b[1]-sy,b[2]-sz);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:colHex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide,opacity:opBase}));
 m.frustumCulled=false;m.renderOrder=isCorona?5.9:6;
 boltGroup.add(m);
 bolts.push({m,t:0,baseOp:opBase});
}
function scheduleThunder(delayMs,fn){
 const tid=setTimeout(()=>{thunderTimers.delete(tid);if(AU.ctx&&AU.on&&S.on&&!PR.on&&!document.hidden)fn()},delayMs);
 thunderTimers.add(tid);
}
function thunderBoom(v,freqStart,freqEnd,dur){
 const C=AU.ctx;if(!C||!AU.on||typeof C.createOscillator!=='function'||typeof C.createGain!=='function')return;
 try{
  const now=C.currentTime,osc=C.createOscillator(),g=C.createGain(),lp=typeof C.createBiquadFilter==='function'?C.createBiquadFilter():null;
  osc.type='triangle';
  osc.frequency.setValueAtTime(freqStart,now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(22,freqEnd),now+dur*.85);
  g.gain.setValueAtTime(.0001,now);
  g.gain.linearRampToValueAtTime(Math.min(.22,v*.24),now+.06);
  g.gain.exponentialRampToValueAtTime(.0001,now+dur);
  if(lp){lp.type='lowpass';lp.frequency.setValueAtTime(160,now);osc.connect(lp);lp.connect(g)}else osc.connect(g);
  g.connect(C.destination);
  thunderOscs.add(osc);
  osc.onended=()=>{thunderOscs.delete(osc);try{osc.disconnect();if(lp)lp.disconnect();g.disconnect()}catch(_){}};
  osc.start(now);osc.stop(now+dur+.05);
 }catch(_){}
}
function playThunder(dist,isCloud){
 const baseDelay=Math.min(5800,(dist/340)*1000);
 scheduleThunder(baseDelay,()=>{
  const zm=1-(typeof __boisAudioZoneMute==='function'?__boisAudioZoneMute():0);
  const nd=typeof __boisNatureDuck==='function'?__boisNatureDuck():1;
  const uwAtt=uw?.16:1;
  const v=Math.max(.18,Math.min(1,1.20-dist/1950))*zm*nd*uwAtt;
  if(v<=.02)return;
  if(!isCloud&&dist<540){
   // Trueno cercano: chasquido supersónico agudo + estruendo subgrave + retumbos por eco
   if(!uw)auHit(1950,.24,v*.62,'highpass');
   auHit(uw?140:440,.48,v*.70,'bandpass');
   auHit(uw?65:88,3.6,v*.98,'lowpass');
   if(!uw)thunderBoom(v,56,28,2.6);
   scheduleThunder(380+Math.random()*180,()=>{auHit(135,2.4,v*.62,'lowpass')});
   scheduleThunder(920+Math.random()*320,()=>{auHit(88,2.9,v*.44,'lowpass')});
   scheduleThunder(1650+Math.random()*420,()=>{auHit(62,2.4,v*.26,'lowpass')});
  }else{
   // Trueno lejano o intranube: retumbo profundo rodante en varias oleadas
   auHit(uw?60:84,3.4,v*(isCloud?.62:.84),'lowpass');
   if(!uw)thunderBoom(v*.72,48,26,2.2);
   scheduleThunder(520+Math.random()*280,()=>{auHit(120,2.2,v*.52,'lowpass')});
   scheduleThunder(1240+Math.random()*450,()=>{auHit(68,2.6,v*.30,'lowpass')});
  }
 });
}
function strike(cloudOnly){const cp=cam.position,isCloud=!!cloudOnly,far=!isCloud&&Math.random()<.28,ang=Math.random()*6.283,dist=isCloud?(420+Math.random()*820):far?(1100+Math.random()*900):(220+Math.random()*720);
 let x=cp.x+Math.cos(ang)*dist,z=cp.z+Math.sin(ang)*dist,ey=Math.max(typeof hAt==='function'?hAt(x,z):WL,WL),roof=false;
 if(!far&&!isCloud&&Math.random()<.65){if(!st.ck)st.ck=Array.from(cells.keys());
  for(let t=0;t<30;t++){const k=st.ck[Math.random()*st.ck.length|0],ci=Math.round(k/4096),cj=k-ci*4096,qx=(ci+.5)*CS,qz=(cj+.5)*CS,d=Math.hypot(qx-cp.x,qz-cp.z);
   if(d<175||d>950)continue;const gy=ground(qx,qz,500);if(gy-hAt(qx,qz)>14){x=qx;z=qz;ey=gy;roof=true;break}}}
 const dx=x-cp.x,dz=z-cp.z,d=Math.hypot(dx,dz);
 const flashY=isCloud?(290+Math.random()*130):220;
 const fLen=Math.hypot(dx,flashY-cp.y,dz)||1;
 st.flashDir[0]=dx/fLen;st.flashDir[1]=(flashY-cp.y)/fLen;st.flashDir[2]=dz/fLen;
 if(!far){
  const mainSegs=[],branchSegs=[];
  if(isCloud){
   const aAng=ang+(Math.random()-.5)*1.4,span=260+Math.random()*220;
   const p0=[x-Math.cos(aAng)*span*.5,290+Math.random()*110,z-Math.sin(aAng)*span*.5];
   const p1=[x+Math.cos(aAng)*span*.5,330+Math.random()*130,z+Math.sin(aAng)*span*.5];
   jag(p0,p1,64,5,mainSegs);
   for(let b=0;b<3;b++){const i=2*(Math.random()*Math.max(1,(mainSegs.length/2-3))|0)+2,p=mainSegs[i]||p0,e=[p[0]+(Math.random()-.5)*150,p[1]+(Math.random()-.5)*90,p[2]+(Math.random()-.5)*150];jag(p,e,38,4,branchSegs)}
  }else{
   const top=[x+(Math.random()-.5)*130,450+Math.random()*95,z+(Math.random()-.5)*130],end=[x,ey,z];
   jag(top,end,76,6,mainSegs);
   const forks=4+(Math.random()*3|0);
   for(let b=0;b<forks;b++){
    const idxMax=Math.max(2,mainSegs.length/2-4),i=2*(Math.random()*idxMax|0)+2,p=mainSegs[i]||top;
    const e=[p[0]+(Math.random()-.5)*185,Math.max(ey,p[1]-95-Math.random()*175),p[2]+(Math.random()-.5)*185];
    jag(p,e,48,4,branchSegs);
    if(b<2&&branchSegs.length>=6){
     const sp=branchSegs[branchSegs.length-4]||p,se=[sp[0]+(Math.random()-.5)*95,Math.max(ey,sp[1]-55-Math.random()*85),sp[2]+(Math.random()-.5)*95];
     jag(sp,se,26,3,branchSegs);
    }
   }
  }
  const w=(isCloud?.22:.32)+d*.0011;
  buildBoltMesh(mainSegs,cp,w*2.75,0x64a2ff,isCloud?.30:.42,true);
  buildBoltMesh(mainSegs,cp,w,0xf2f7ff,isCloud?.72:1.0,false);
  if(branchSegs.length)buildBoltMesh(branchSegs,cp,w*.52,0xc4deff,isCloud?.55:.82,false);
  if(!isCloud&&roof&&AP.dmg)AP.dmg([x,ey,z],[0,1,0],.5,1.2);
 }
 const k=isCloud?.62:far?.38:Math.max(.58,1.32-d/1050);
 st.pulses=isCloud?[{t:0,i:k},{t:.09,i:k*.55},{t:.21,i:k*.82}]:[{t:0,i:k},{t:.08,i:k*.48},{t:.17,i:k*.96},{t:.30,i:k*.52},{t:.44,i:k*.28}];
 st.pt=0;
 if(!isCloud&&d<620&&S.on)st.shake=d<240?.52:d<450?.32:.14;
 playThunder(d,isCloud);
}
// --- estación: otoño (terreno, pinos, árboles y arbustos del mapa)
let SI=null;
function seasonInit(){if(SI||!TER)return;const tc=TER.tc,tc0=tc.slice(),n=HR*HR,tg=new Float32Array(n),tk=new Float32Array(n*3);
 for(let j=0;j<HR;j++)for(let i=0;i<HR;i++){const k=j*HR+i,r=tc0[k*3],g=tc0[k*3+1],t=hash(i>>1,j>>1)*.55+hash(i>>3,j>>3)*.45;
  tg[k]=Math.max(0,Math.min(1,(g-r-.03)/.1));tk[k*3]=1.9+.9*t;tk[k*3+1]=.95-.3*t;tk[k*3+2]=.5-.15*t}
 const pc=PINE.attributes.color.array,pg0=pc.slice(),pa=new Float32Array(pc.length),pf=[];
 for(let i=0;i<pc.length/3;i++){const r=pg0[i*3],g=pg0[i*3+1],b=pg0[i*3+2];if(g>r*1.25&&g>b){const l=r*.3+g*.59+b*.11;pa[i*3]=l*2.6;pa[i*3+1]=l*1.15;pa[i*3+2]=l*.28;pf.push(i)}}
 const mats=[['Green',lin(.62,.52,.2)]].map(a=>GM[a[0]]?{m:GM[a[0]],c0:GM[a[0]].color.clone(),c1:a[1]}:null).filter(Boolean);
 if(window.__boisShoreMats){
  if(window.__boisShoreMats.plant)mats.push({m:window.__boisShoreMats.plant,c0:window.__boisShoreMats.plant.color.clone(),c1:new THREE.Color(1.38,.88,.45)});
  if(window.__boisShoreMats.pad)mats.push({m:window.__boisShoreMats.pad,c0:window.__boisShoreMats.pad.color.clone(),c1:lin(.58,.46,.16)});
 }
 if(window.__boisPolishMats){
  if(window.__boisPolishMats.shrub)mats.push({m:window.__boisPolishMats.shrub,c0:window.__boisPolishMats.shrub.color.clone(),c1:new THREE.Color(1.35,.84,.42)});
  if(window.__boisPolishMats.fern)mats.push({m:window.__boisPolishMats.fern,c0:window.__boisPolishMats.fern.color.clone(),c1:new THREE.Color(1.22,.82,.38)});
 }
 SI={tg,tk,tc0,pg0,pa,pf,mats}}
const TINT=[[1.05,1.25,1.5],[1,1,1],[1.05,.65,.8],[.8,.85,.9]];
function applySeason(a){if(typeof window!=='undefined'&&window.__boisTreeWind&&window.__boisTreeWind.aut)window.__boisTreeWind.aut.value=a;
 seasonInit();if(!SI)return;const tc=TER.tc,{tg,tk,tc0,pg0,pa,pf,mats}=SI;
 for(let k=0;k<tg.length;k++){const f=tg[k];if(f<=.001)continue;for(let c=0;c<3;c++){const K=tk[k*3+c];tc[k*3+c]=tc0[k*3+c]*(1+f*(K-1)*a)}}
 TER.g.attributes.color.needsUpdate=true;
 if(!(typeof window!=='undefined'&&window.__boisTreeWind&&window.__boisTreeWind.aut)){
  const pc=PINE.attributes.color.array;for(const i of pf)for(let c=0;c<3;c++)pc[i*3+c]=pg0[i*3+c]+(pa[i*3+c]-pg0[i*3+c])*a;PINE.attributes.color.needsUpdate=true;
  for(const ch of treeChunks){const im=ch.m;ch.a.forEach((t,i)=>{const v=.8+hash(t[3],2.2)*.35,h=hash(t[3],5.5),T=TINT[h<.25?0:h<.6?1:h<.8?2:3];im.setColorAt(i,c3.setRGB(v*(1+(T[0]-1)*a),v*(1+(T[1]-1)*a),v*(1+(T[2]-1)*a)))});im.instanceColor.needsUpdate=true}
 }
 for(const o of mats)o.m.color.copy(o.c0).lerp(o.c1,a);
 st.applied=a;document.body.classList.toggle('aut',a>.5)}
// --- ciclo automático de estados del clima
// Estados: 0 despejado · 1 supercélula · 2 lluvia · 3 tormenta · 4 niebla
function pick(){
 const c=st.auto;
 const W=c===1?[.10,.02,.46,.35,.07]:c===2||c===3?[.62,.20,.05,.04,.09]:[.60,.18,.06,.03,.13];
 let r=Math.random()*W.reduce((a,b)=>a+b,0),i=0;while(i<4&&r>W[i]){r-=W[i];i++}
 st.auto=i;
 st.timer=i===1?78+Math.random()*38:[125+Math.random()*145,0,58+Math.random()*36,48+Math.random()*30,65+Math.random()*55][i];
 if(i!==1)st.timer=Math.max(35,st.timer);
 st.stormAge=0;st.stormGust=0;st.squallPhase=Math.random()*6.28;
}
function targets(){const g=TG[st.mode===0?st.auto:st.mode-1];st.rainT=g[0];st.fogT=g[1];st.scT=g[2]}
function stepRain(dt,k){
 const n=Math.floor(NR*Math.min(1,k*1.12));rg.setDrawRange(0,n*2);if(n<1)return;
 const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;
 const fallBase=18.5+8.5*k+3.5*st.gust;
 const wx=st.windX*1.55,wz=st.windZ*1.55;
 for(let i=0;i<n;i++){
  const sp=rs[i],vx=wx,vy=-fallBase*sp,vz=wz;
  let x=rd[i*3]+vx*dt,y=rd[i*3+1]+vy*dt,z=rd[i*3+2]+vz*dt;
  x=wrap(x,cx,HX);y=wrap(y,cy,HY);z=wrap(z,cz,HX);
  rd[i*3]=x;rd[i*3+1]=y;rd[i*3+2]=z;
  const rx=vx-camV.x,ry=vy-camV.y,rz=vz-camV.z;
  const rl=Math.hypot(rx,ry,rz)||1,L=Math.min(3.4,Math.max(.55,rl*.028))*(.85+.30*k),iv=L/rl;
  const o=i*6;rp[o]=x;rp[o+1]=y;rp[o+2]=z;rp[o+3]=x-rx*iv;rp[o+4]=y-ry*iv;rp[o+5]=z-rz*iv;
 }
 rg.attributes.position.needsUpdate=true;
}
function stepFarRain(dt,k){
 const n=k>.24?Math.floor(NR2*Math.min(1,(k-.20)/.80)):0;
 rg2.setDrawRange(0,n*2);if(n<1){rainFar.visible=false;return}
 rainFar.visible=true;
 const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;
 const fallBase=22+9*k+4*st.gust,wx=st.windX*1.9,wz=st.windZ*1.9;
 for(let i=0;i<n;i++){
  const sp=rs2[i],vx=wx,vy=-fallBase*sp,vz=wz;
  let x=rd2[i*3]+vx*dt,y=rd2[i*3+1]+vy*dt,z=rd2[i*3+2]+vz*dt;
  x=wrap(x,cx,HX2);y=wrap(y,cy,HY2);z=wrap(z,cz,HX2);
  rd2[i*3]=x;rd2[i*3+1]=y;rd2[i*3+2]=z;
  const rl=Math.hypot(vx,vy,vz)||1,L=(2.4+1.9*k)*sp,iv=L/rl;
  const o=i*6;rp2[o]=x;rp2[o+1]=y;rp2[o+2]=z;rp2[o+3]=x-vx*iv;rp2[o+4]=y-vy*iv;rp2[o+5]=z-vz*iv;
 }
 rg2.attributes.position.needsUpdate=true;
}
function stepMist(dt,k){
 const mFrac=Math.max(0,(k-.32)/.68);
 const n=mFrac>.02?Math.floor(NM*Math.min(1,mFrac)):0;
 mg.setDrawRange(0,n);if(n<1){rainMist.visible=false;return}
 rainMist.visible=true;
 mm.opacity=Math.min(.22,mFrac*(.15+.07*st.gust));
 const cx=cam.position.x,cz=cam.position.z,wx=st.windX*.95,wz=st.windZ*.95;
 const hasH=typeof hAt==='function',wl=typeof WL==='number'?WL:1.4;
 for(let i=0;i<n;i++){
  let x=md[i*3]+wx*dt,z=md[i*3+2]+wz*dt;
  x=wrap(x,cx,HX3);z=wrap(z,cz,HX3);
  md[i*3]=x;md[i*3+2]=z;
  const gy=Math.max(hasH?hAt(x,z):wl,wl);
  const o=i*3;mp[o]=x;mp[o+1]=gy+md[i*3+1];mp[o+2]=z;
 }
 mg.attributes.position.needsUpdate=true;
}
let lastLfOp='',stormWasVis=false;
function stepLeaves(dt,k){const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z,n=Math.floor(NL*Math.min(1,k*1.2)),tt=st.tt;lg.setDrawRange(0,n);
 for(let i=0;i<n;i++){const ph=lph[i];let x=lp[i*3]+(Math.sin(tt*.9+ph)*1.3+1.1+st.windX*.52)*dt,y=lp[i*3+1]-(1.1+Math.sin(tt*1.7+ph)*.35)*dt,z=lp[i*3+2]+(Math.cos(tt*.8+ph*1.3)*1.1+st.windZ*.45)*dt;
  x=wrap(x,cx,HX);y=wrap(y,cy,HY);z=wrap(z,cz,HX);lp[i*3]=x;lp[i*3+1]=y;lp[i*3+2]=z}
 lg.attributes.position.needsUpdate=true}
const api={
 cycle(){st.mode=(st.mode+1)%NAMES.length;if(st.mode===0)pick();targets();showMsg('Clima: '+NAMES[st.mode]+(st.mode===0?' (cambia solo)':''));if(AU.ctx&&AU.on&&st.mode>0)auHit(500,.25,.12,'bandpass')},
 setMode(i){st.mode=((i|0)%NAMES.length+NAMES.length)%NAMES.length;if(st.mode===0)pick();targets();return st.mode},names:NAMES,
 season(){st.autT=st.autT>.5?0:1;showMsg('Estación: '+(st.autT?'Otoño 🍂':'Verano ☀')+'')},
 // para pruebas y para el HUD
 st,tag(){const r=st.rain,f=st.fog,nm=r>.8?'⛈ Tormenta':r>.25?'🌧 Lluvia':f>.4?'🌫 Niebla':st.sc>.4?'🟣 Supercélula':PC.night>.6?'🌙 Despejado':'☀ Despejado';return nm+' · '+(st.autT?'Otoño':'Verano')+(st.mode===0?' (auto)':'')},
 strike,
 upd(dt,tt){st.tt=tt;
  if(st.mode===0){st.timer-=dt;if(st.timer<=0)pick()}targets();
  // La supercélula y la tormenta evolucionan en oleadas con ráfagas de viento y chubascos
  if(st.scT>.2||st.sc>.2){
   st.stormAge+=dt;
   const build=Math.min(1,st.stormAge/28);
   const gustTarget=Math.max(0,.42+.58*Math.sin(st.stormAge*.22-.8))*build;
   st.stormGust+=(gustTarget-st.stormGust)*(1-Math.exp(-dt/2.4));
  }else{st.stormAge=0;st.stormGust+=(0-st.stormGust)*(1-Math.exp(-dt/5))}
  st.rain+=(st.rainT-st.rain)*(1-Math.exp(-dt/(st.rainT>st.rain?6.2:3.8)));st.fog+=(st.fogT-st.fog)*(1-Math.exp(-dt/(st.fogT>st.fog?9:6)));
  if(st.rain<.01&&st.rainT===0)st.rain=0;st.sc+=(st.scT-st.sc)*(1-Math.exp(-dt/(st.scT>st.sc?9:6)));if(st.sc<.004&&st.scT===0)st.sc=0;
  st.aut+=(st.autT-st.aut)*(1-Math.exp(-dt/1.3));if(Math.abs(st.aut-st.autT)<.004)st.aut=st.autT;
  st.sa=(st.sa||0)-dt;if(st.sa<=0&&(Math.abs(st.aut-st.applied)>.02||(st.aut===st.autT&&st.applied!==st.aut))){st.sa=.12;applySeason(st.aut)}
  // Ráfagas y dirección de viento 2D
  const squall=.5+.5*Math.sin(tt*.11+st.squallPhase);
  const gustGoal=Math.max(0,Math.min(1.25,st.stormGust*(.65+.45*squall)+Math.max(0,st.rain-.55)*.65*(.55+.45*Math.sin(tt*.47+1.7))));
  st.gust+=(gustGoal-st.gust)*(1-Math.exp(-dt/2.2));
  st.gustAng+=dt*(.035+.04*st.rain);
  const windMag=(.8+st.rain*4.2+st.sc*2.1)+st.gust*(3.2+1.8*Math.sin(tt*.85));
  const ang=st.gustAng+Math.sin(tt*.17)*.32;
  st.windX=Math.cos(ang)*windMag;st.windZ=Math.sin(ang)*windMag;
  st.wind=(Math.sin(tt*.13)+Math.sin(tt*.31+2))*(.8+st.rain*3.2+st.sc*1.8)+st.stormGust*(2.2+1.8*Math.sin(tt*.9));
  st.rainRate=st.rain>0.02?Math.min(1.22,st.rain*(st.rain>.75?(.86+.32*squall):(.85+.20*squall))):0;
  const subOff=uw||PR.on;
  const subRainOff=uw||PR.on;
  // relámpagos a tierra y descargas eléctricas dentro de la nube
  const el=Math.max(0,(st.rain-.52)/.48);
  if(el>.05&&!subOff){
   st.nextBolt-=dt;
   if(st.nextBolt<=0){
    const cloudArc=st.rain<.82&&Math.random()<.45;
    strike(cloudArc);
    st.nextBolt=(3.8+Math.random()*9.5)/Math.max(.42,el*(.85+.35*squall));
   }
  }else st.nextBolt=Math.max(st.nextBolt,4.5);
  // Relámpagos intranube durante supercélula o antes de que descargue fuerte
  if((st.sc>.45||st.rain>.65)&&!subOff){
   st.nextFlick-=dt;
   if(st.nextFlick<=0){
    if(st.sc>.6&&st.rain<.55){strike(true);st.nextFlick=6+Math.random()*11}
    else{
     const fa=Math.random()*6.283;
     st.flashDir[0]=Math.cos(fa)*.85;st.flashDir[1]=.48;st.flashDir[2]=Math.sin(fa)*.85;
     st.pulses=[{t:0,i:.42},{t:.11,i:.75},{t:.26,i:.38}];st.pt=0;
     st.nextFlick=7+Math.random()*13;
     playThunder(780+Math.random()*750,true);
    }
   }
  }else st.nextFlick=Math.max(st.nextFlick,6);
  let fl=0;if(st.pulses.length){st.pt+=dt;for(const p of st.pulses)if(st.pt>=p.t)fl=Math.max(fl,p.i*Math.exp(-(st.pt-p.t)*12.5));if(st.pt>1.25)st.pulses=[]}
  st.flash=fl;
  st.cloudFlash=Math.min(1.4,fl*1.25);
  const lfStr=subOff||fl<=.002?'0':Math.min(.42,fl*.36).toFixed(3);
  if(lfStr!==lastLfOp){lastLfOp=lfStr;LF.style.opacity=lfStr}
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.t+=dt;const f=b.t<.10?1:b.t<.18?.18:b.t<.32?.88:Math.max(0,1-(b.t-.32)/.22);b.m.material.opacity=f*(b.baseOp||1);b.m.visible=!subOff;
   if(b.t>.56){boltGroup.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();bolts.splice(i,1)}}
  if(st.shake>0){if(!S.on){st.shake=0}else{st.shake=Math.max(0,st.shake-dt*.75);if(!subOff){const q=st.shake*.52;cam.position.x+=(Math.random()-.5)*q;cam.position.y+=(Math.random()-.5)*q;cam.position.z+=(Math.random()-.5)*q}}}
  // atmósfera: luz, cielo, niebla, nubes
  const p=skyStep(dt),ov=Math.min(1,st.rain*.9+st.fog*.3),au=st.aut,sm=Math.max(.1,1-.8*ov-.5*st.sc);if(!subOff&&waterMat.userData.waterShader){const wu=waterMat.userData.waterShader.uniforms;wu.uWaterNight.value=p.night;wu.uWaterStorm.value=st.sc;wu.uWaterRain.value=st.rainRate;}
  if(subOff){st.wet=0}else{const wetT=st.rain>.16?Math.min(1,.28+st.rain*.85):0;st.wet+=(wetT-st.wet)*(1-Math.exp(-dt/(wetT>st.wet?7:28)));if(st.wet<.005&&wetT===0)st.wet=0}
  if(typeof spU!=='undefined'&&spU){if(spU.uWet)spU.uWet.value=subOff?0:st.wet;if(spU.uRain)spU.uRain.value=subOff?0:st.rainRate;if(spU.uTime)spU.uTime.value=tt;if(spU.uFogH){const duskK=(p&&p.dusk)||0,nightK=(p&&p.night)||0;spU.uFogH.value=subOff?0:Math.min(.88,st.fog*.85+st.rain*.48+st.sc*.36+duskK*.32+nightK*.14)}}
  sun.intensity=p.si*sm*(1-.08*au)+fl*1.9;sun.color.setRGB(p.sc[0]*(1+.06*au),p.sc[1]*(1-.04*au),p.sc[2]*(1-.2*au));sun.color.lerp(c3.setRGB(.84,.96,.60),st.sc*.5);if(fl>.02)sun.color.lerp(c3.setRGB(.78,.88,1),Math.min(.75,fl*.7));
  hemi.intensity=p.hi*(1-.32*ov-.22*st.sc)+fl*3.0;hemi.color.setRGB(p.hs[0]*(1+.05*au),p.hs[1]*(1-.02*au),p.hs[2]*(1-.14*au));hemi.groundColor.setRGB(p.hg[0]*(1+.2*au),p.hg[1]*(1+.05*au),p.hg[2]);hemi.color.lerp(c3.setRGB(.52,.60,.78),st.sc*.55);hemi.groundColor.lerp(c3.setRGB(.2,.22,.2),st.sc*.5);if(fl>.02)hemi.color.lerp(c3.setRGB(.76,.88,1),Math.min(.8,fl*.75));
  R.toneMappingExposure=p.ex*(1-.07*ov)*(1-.03*au)*(1-.12*st.sc);
  if(!subOff&&typeof boisEnvFrame==='function')boisEnvFrame(dt,p.night,p.dusk,ov,st.sc,fl);
  c1.setRGB(p.fog[0],p.fog[1],p.fog[2]).convertSRGBToLinear();const lm=lum(c1);c2.setRGB(lm*.76,lm*.82,lm*.92);c1.lerp(c2,Math.min(1,ov*1.15));c1.r*=1+.07*au;c1.b*=1-.12*au;c1.lerp(c3.setRGB(.10,.15,.09).multiplyScalar(1-p.night*.8),Math.min(1,st.sc*.8));c1.lerp(c3.setRGB(.86,.93,1),Math.min(.85,fl*.55));
  if(!subOff)scene.fog.color.copy(c1);
  if(!subOff)scene.fog.density=QS[qi].fog*(1+st.rain*1.75+st.fog*10+st.sc*1.15);
  const fo=Math.min(.92,st.fog*.9+st.rain*.25+st.sc*.20);dome.visible=!subOff&&fo>.01;
  if(dome.visible){const du=dome.material.uniforms;du.uOpacity.value=fo;du.uColor.value.copy(c1);du.uSunDir.value.set(p.sd[0],p.sd[1],p.sd[2]).normalize();du.uSunCol.value.setRGB(p.sc[0],p.sc[1],p.sc[2]).convertSRGBToLinear();du.uSunVis.value=Math.max(0,Math.min(1,st.fog*(1-p.night)*Math.max(0,1-st.rain*1.1-st.sc*1.2)));dome.position.copy(cam.position);}
  const sk=(1-.48*ov)*(1-.18*st.sc),fb=1+fl*2.4;sky.material.color.setRGB(sk*(.965+fl*.04)*fb,sk*(.985+fl*.03)*fb,sk*(1.015+fl*.08)*fb);
  SKY.ov=ov;SKY.sc=st.sc;sunSpr.material.opacity=Math.max(0,1-ov*1.4-st.sc*1.3);
  c2.setRGB(p.cc[0],p.cc[1],p.cc[2]).convertSRGBToLinear();const cl=lum(c2)*.36;c2.lerp(c3.setRGB(cl,cl*1.03,cl*1.1),ov);c2.lerp(c3.setRGB(.13,.14,.18),st.sc*.72);c2.lerp(c3.setRGB(.86,.93,1),Math.min(.85,fl*.62));cloudMat.color.copy(c2);cloudMat.opacity=Math.min(1,(.92-.24*p.night)+ov*.25);
  stormMat.color.copy(c2).multiplyScalar(.74);stormMat.color.lerp(c3.setRGB(.10,.09,.15),st.sc*.55);if(fl>.02)stormMat.color.lerp(c3.setRGB(.78,.88,1),Math.min(.7,fl*.55));stormMat.opacity=Math.max(0,Math.min(.97,Math.max((ov-.10)*1.32,st.sc*(.68+.22*Math.min(1,st.stormAge/38)))))*(subOff?0:1);
  const stormVis=!subOff&&stormMat.opacity>.01;
  if(stormVis){stormWasVis=true;for(const c of storm){const u=c.userData;u.az+=dt*(.004+st.sc*.009+st.stormGust*.004);const ce=Math.cos(u.el);c.position.set(cam.position.x+Math.sin(u.az)*ce*1750,cam.position.y+Math.sin(u.el)*1750,cam.position.z+Math.cos(u.az)*ce*1750);c.visible=true}}else if(stormWasVis){stormWasVis=false;for(const c of storm)c.visible=false}
  if(!subOff)stars.visible=p.night>.02&&ov<.55;else stars.visible=false;
  // partículas: lluvia cercana + cortinas lejanas + bruma rasante + hojas
  const rk=subRainOff?0:st.rainRate;rainL.visible=rk>.02;
  if(rainL.visible){
   if(!camInit||camP.distanceToSquared(cam.position)>2500){camP.copy(cam.position);camV.set(0,0,0);camInit=true}
   else{rel.copy(cam.position).sub(camP).multiplyScalar(1/Math.max(dt,.001));if(rel.length()>140)rel.set(0,0,0);camV.lerp(rel,.25);camP.copy(cam.position)}
   rm.color.copy(c1).multiplyScalar(1.65).lerp(c3.setRGB(.72,.80,.90),.38);
   if(fl>.02)rm.color.lerp(c3.setRGB(.88,.95,1),Math.min(.85,fl*.75));
   rm.opacity=Math.min(.62,.32+.24*rk+fl*.14);
   stepRain(dt,rk);
   rm2.color.copy(c1).multiplyScalar(1.35).lerp(c3.setRGB(.64,.72,.82),.42);
   if(fl>.02)rm2.color.lerp(c3.setRGB(.82,.92,1),Math.min(.8,fl*.7));
   rm2.opacity=Math.min(.32,Math.max(0,(rk-.22)*.34)+fl*.12);
   stepFarRain(dt,rk);
   mm.color.copy(c1).multiplyScalar(1.25).lerp(c3.setRGB(.74,.80,.88),.45);
   stepMist(dt,rk);
  }else camInit=false;
  if(!rainL.visible){if(rainFar.visible)rainFar.visible=false;if(rainMist.visible)rainMist.visible=false}
  const lk=subOff?0:au*(1-st.rain*.7);leaves.visible=lk>.05;if(leaves.visible){leaves.material.opacity=Math.min(1,lk*1.4);stepLeaves(dt,lk)}
  // sonido de lluvia bicapa (brillo fino + cuerpo grave de aguacero)
  if(AU.ctx&&AU.nb){if(!st.ra){const C=AU.ctx,s=C.createBufferSource(),hp=C.createBiquadFilter(),lpf=C.createBiquadFilter(),g=C.createGain(),bp=C.createBiquadFilter(),gd=C.createGain();s.buffer=AU.nb;s.loop=true;hp.type='highpass';hp.frequency.value=900;lpf.type='lowpass';lpf.frequency.value=6800;g.gain.value=0;bp.type='bandpass';bp.frequency.value=360;gd.gain.value=0;s.connect(hp);hp.connect(lpf);lpf.connect(g);g.connect(C.destination);s.connect(bp);bp.connect(gd);gd.connect(C.destination);s.start();st.ra=g;st.raDeep=gd;st._raSrc=s;st._raNodes=[hp,lpf,g,bp,gd]}
   const azm=1-(typeof __boisAudioZoneMute==='function'?__boisAudioZoneMute():0);
   const nd=typeof __boisNatureDuck==='function'?__boisNatureDuck():1;
   const rAud=AU.on&&S.on&&!subRainOff?Math.min(.24,rk*.21)*azm*nd:0;
   const rDeep=AU.on&&S.on&&!subRainOff?Math.min(.16,Math.max(0,rk-.35)*.22)*azm*nd:0;
   st.ra.gain.setTargetAtTime(rAud,AU.ctx.currentTime,.28);
   if(st.raDeep)st.raDeep.gain.setTargetAtTime(rDeep,AU.ctx.currentTime,.35)}}};
if(typeof window!=='undefined'&&typeof window.__boisRegisterDisposable==='function'){
 window.__boisRegisterDisposable(()=>{
  for(const tid of thunderTimers)clearTimeout(tid);
  thunderTimers.clear();
  for(const osc of thunderOscs){try{osc.stop()}catch(_){}try{osc.disconnect()}catch(_){}}
  thunderOscs.clear();
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];boltGroup.remove(b.m);b.m.geometry?.dispose?.();b.m.material?.dispose?.()}
  bolts.length=0;
  scene.remove(boltGroup);scene.remove(dome);scene.remove(rainL);scene.remove(rainFar);scene.remove(rainMist);scene.remove(leaves);
  for(const s of storm)scene.remove(s);
  dome.geometry?.dispose?.();dome.material?.dispose?.();
  stormTex?.dispose?.();stormMat?.dispose?.();
  rg?.dispose?.();rm?.dispose?.();
  rg2?.dispose?.();rm2?.dispose?.();
  mg?.dispose?.();mm?.dispose?.();
  lg?.dispose?.();leafT?.dispose?.();leaves.material?.dispose?.();
  if(st._raSrc){try{st._raSrc.stop()}catch(_){}try{st._raSrc.disconnect()}catch(_){}st._raSrc=null}
  if(st._raNodes){for(const n of st._raNodes){try{n.disconnect()}catch(_){}}st._raNodes=null}
  st.ra=null;st.raDeep=null;
 });
}
return api})();
