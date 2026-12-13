/* BOIS.IO · 26-guide-map.js — Guía de exploración libre, mapa de la isla, minimapa y modo dev (F3) */
const BOIS_GUIDE={dev:false,map:false,journal:false,lastUI:0,points:[]};
try{BOIS_GUIDE.points=JSON.parse(localStorage.getItem('bois_dev_points')||'[]');if(!Array.isArray(BOIS_GUIDE.points))BOIS_GUIDE.points=[];else if(typeof window.__bkPoints==='function')BOIS_GUIDE.points=window.__bkPoints(BOIS_GUIDE.points)}catch(e){BOIS_GUIDE.points=[]}
const guideStyle=document.createElement('style');guideStyle.textContent=`
.bgPanel{position:fixed;inset:0;z-index:12;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(3,7,10,.82);touch-action:auto}
.bgPanel.open{display:flex}.bgCard{width:min(640px,96vw);max-height:min(84vh,780px);overflow:auto;background:rgba(17,23,26,.96);border:1px solid rgba(220,215,195,.2);padding:22px;color:#eee9dd;box-shadow:0 18px 70px #0009;touch-action:pan-y}
.bgCard h2{font:300 24px Georgia,serif;letter-spacing:1px;margin:0 0 6px}.bgSub{color:#b8b6aa;font:12px/1.5 system-ui;margin:0 0 18px}.bgClose{float:right;width:auto;padding:5px 10px;background:transparent;color:#c9c2b1;border:1px solid #ffffff30;border-radius:0;font-size:11px;cursor:pointer}.bgBlock{padding:13px 0;border-top:1px solid #ffffff18}.bgBlock strong{font:14px Georgia,serif;color:#eee9dd}.bgBlock p{font:13px/1.55 Georgia,serif;color:#c1c0b7;margin:5px 0 0}.bgMuted{color:#9da49f;font:12px/1.5 system-ui}.bgControls{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.bgControls button{width:auto;padding:7px 12px;background:rgba(255,255,255,.04);border:1px solid #ffffff30;color:#e6dfce;border-radius:0;font-size:11px;cursor:pointer}.bgControls button:hover{background:rgba(255,255,255,.11)}.bgMapWrap{background:#10191c;border:1px solid #ffffff20;padding:8px;margin-top:12px}.bgMapWrap canvas{position:relative;inset:auto;width:100%;height:auto;display:block;aspect-ratio:1}.bgLegend{display:flex;gap:14px;flex-wrap:wrap;color:#aeb7b2;font:11px system-ui;margin-top:10px}.bgDot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;background:#e9d7a9}.bgDev{position:fixed;left:16px;bottom:16px;z-index:11;display:none;max-width:min(390px,calc(100vw - 32px));padding:12px;background:rgba(8,13,17,.94);border:1px solid #9db6c044;color:#e5e7e3;font:12px/1.5 ui-monospace,Consolas,monospace;pointer-events:auto}.bgDev.on{display:block}.bgDev button{width:auto;padding:6px 9px;margin:6px 5px 0 0;background:transparent;border:1px solid #ffffff40;color:#eee;border-radius:0;font-size:10px;cursor:pointer}.bgDev .bgDevList{max-height:110px;overflow:auto;color:#aebbb5;font-size:10px;margin-top:6px}
@media(max-width:600px){.bgCard{padding:16px}.bgDev{left:8px;bottom:8px}}
`;document.head.appendChild(guideStyle);
const bgMinimap=document.createElement('div');bgMinimap.id='gtaMinimap';bgMinimap.setAttribute?.('aria-hidden','true');bgMinimap.title='Abrir mapa completo (M)';bgMinimap.innerHTML='<div class="gtaMiniFrame"><canvas id="gtaMinimapCanvas" width="352" height="236"></canvas><div class="gtaMiniVignette"></div><span id="gtaMiniNorth">N</span></div><div class="gtaMiniBar"><span id="gtaMiniZone">Isla Bois</span><span class="gtaMiniHint">M · MAPA</span></div>';document.body.appendChild(bgMinimap);
bgMinimap.addEventListener('click',e=>{e.stopPropagation();if(typeof S!=='undefined'&&S.on&&!window.__boisGuideOverlayOpen)bgOpen('map')});
const bgJournal=document.createElement('div');bgJournal.className='bgPanel';bgJournal.id='bgJournal';bgJournal.setAttribute?.('aria-hidden','true');bgJournal.innerHTML='<section class="bgCard"><button class="bgClose" data-close="journal">CERRAR · J</button><h2>Guía de exploración</h2><p class="bgSub">Recorre libremente la isla a pie o en auto: ajusta la hora, el clima o la estación, acércate a cualquier lugar o usa tu cámara (P).</p><div id="bgJournalBody"></div><div class="bgControls"><button data-open="map">CONSULTAR MAPA · M</button></div></section>';document.body.appendChild(bgJournal);
const bgMap=document.createElement('div');bgMap.className='bgPanel';bgMap.id='bgMap';bgMap.setAttribute?.('aria-hidden','true');bgMap.innerHTML='<section class="bgCard"><button class="bgClose" data-close="map">CERRAR · M</button><h2>Mapa de la isla</h2><p class="bgSub">El mapa se revela a medida que recorres la isla · <strong id="bgMapPct" style="color:#e6cf9b;font-weight:600">0% explorado</strong>.</p><div class="bgMapWrap"><canvas id="bgMapCanvas" width="800" height="800"></canvas></div><div class="bgLegend"><span><i class="bgDot" style="background:#fff4d4"></i>Tú (la flecha marca hacia dónde miras)</span><span><i class="bgDot" style="background:#4eb8a8"></i>Tu auto</span><span><i class="bgDot" style="background:#96463a"></i>Construcciones</span><span><i class="bgDot" style="background:#b89868"></i>Senderos</span><span><i class="bgDot" style="background:#d2a36f"></i>Punto personal (modo desarrollador)</span></div><div class="bgControls"><button type="button" id="bgCallCar">TRAER EL AUTO CERCA</button><button data-open="journal">ABRIR GUÍA · J</button></div><p class="bgMuted" style="margin-top:12px">Norte arriba · Lo oscuro aún no lo has recorrido · M o Esc para cerrar · J abre la guía.</p></section>';document.body.appendChild(bgMap);
const bgDev=document.createElement('div');bgDev.className='bgDev';bgDev.id='bgDev';bgDev.setAttribute?.('aria-hidden','true');bgDev.innerHTML='<div><b>BOIS.IO · HERRAMIENTAS PRIVADAS</b></div><div id="bgCoords">X: 0 · Y: 0 · Z: 0</div><div style="margin-top:6px;color:#c8d5ce">G · Activar/desactivar vuelo</div><div style="color:#aebbb5">WASD · desplazarse · Espacio subir · C bajar · Shift acelerar</div><div class="bgControls"><button id="bgSavePoint">GUARDAR ESTE LUGAR · F4</button></div><div class="bgDevList" id="bgDevList"></div>';document.body.appendChild(bgDev);
if(typeof window!=='undefined'){window.BOIS_GUIDE=BOIS_GUIDE;window.bgUpdate=bgUpdate}
function bgTeleportToSpot(x,z){
 if(typeof S==='undefined')return;
 if(typeof PR!=='undefined'&&PR.on)PR.exit();
 if(typeof CAR!=='undefined'&&CAR.on&&typeof toggleCar==='function')toggleCar(true);
 window.__boisSitting=false;
 S.ladder=null;S.crouch=false;
 const gy=typeof ground==='function'?ground(x,z,300):(typeof hAt==='function'?hAt(x,z):2);
 S.x=x;S.z=z;S.y=Math.max((typeof WL==='number'?WL:1.4)+.12,gy+.1);S.vy=0;S.sw=false;
 if(typeof cam!=='undefined'&&cam){cam.position.set(S.x,S.y+1.7,S.z);cam.rotation.set(S.pitch||0,S.yaw||0,0,'YXZ');cam.updateMatrixWorld?.()}
 bgClose('journal');
 window.__boisRequestFrame?.();
}
window.__boisTeleportToSpot=bgTeleportToSpot;
function bgRenderJournal(){
 const el=document.getElementById('bgJournalBody');if(!el)return;
 const pk=(typeof arSpots!=='undefined'&&arSpots[0])?arSpots[0]:{x:-15,z:-55};
 const bx=typeof BEACH!=='undefined'?BEACH[0]:-390,bz=typeof BEACH!=='undefined'?BEACH[1]:14;
 let html='<div class="bgBlock"><strong>Lugares de la isla</strong><p class="bgMuted">Viaja al instante a cualquiera de las zonas principales.</p><div class="bgControls">'
  +'<button type="button" data-tp="'+bx+','+bz+'">Playa</button>'
  +'<button type="button" data-tp="'+pk.x.toFixed(1)+','+pk.z.toFixed(1)+'">Parque de los Cisnes</button>'
  +'<button type="button" data-tp="99,-174.4">El Puente</button>'
  +'<button type="button" data-tp="-18,-34">Torres Gemelas</button>'
  +'<button type="button" data-tp="-176,-295">La Cumbre</button>'
  +'<button type="button" data-tp="-17.5,400">Graderías</button>'
  +'<button type="button" data-pr="1">Entrar a los Poolrooms</button>'
  +'<button type="button" id="bgCallCar2">Traer el auto cerca</button>'
  +'</div><p class="bgMuted" style="margin-top:8px">También puedes entrar y salir a pie por la Galería del Lago, en la orilla este del Lago Central.</p></div>';
 html+='<div class="bgBlock"><strong>Hora del día y clima</strong><p class="bgMuted">Cambia la luz del cielo, las estaciones o las condiciones climáticas en cualquier momento.</p><div class="bgControls">'
  +'<button type="button" data-tod="0">Auto</button>'
  +'<button type="button" data-tod="1">Mediodía</button>'
  +'<button type="button" data-tod="2">Atardecer</button>'
  +'<button type="button" data-tod="3">Noche</button>'
  +'<button type="button" data-tod="4">Amanecer</button>'
  +'<button type="button" data-wx="0">Clima Auto</button>'
  +'<button type="button" data-wx="1">Despejado</button>'
  +'<button type="button" data-wx="3">Lluvia</button>'
  +'<button type="button" data-wx="4">Tormenta</button>'
  +'<button type="button" data-wx="5">Niebla</button>'
  +'<button type="button" data-wx="2">Supercélula</button>'
  +'<button type="button" data-season="1">Estación (Verano/Otoño)</button>'
  +'</div></div>';
 html+='<div class="bgBlock"><strong>Controles</strong><p>WASD · moverse o conducir · Shift · correr · Espacio · saltar, subir al nadar o freno de mano<br>Ratón · mirar alrededor (también en el auto) · E · subir o bajar del auto, escaleras o examinar vestigios · C · agacharse a pie, vista del auto o sumergirte · R · radio del auto<br>F · sentarte en la banca frente al lago<br>P · visor de cámara / fotografiar (Mayús+P descarga PNG) · V · álbum de tus fotos<br>M · mapa de la isla · J · esta guía · N · sonido · U · sonidos de la naturaleza · O · estación · H · hora del día</p></div>';
 if(typeof window.__boisLoreJournalHTML==='function')try{html+=window.__boisLoreJournalHTML()}catch(e){}
 if(typeof window.__boisBackupReminderHTML==='function')try{html+=window.__boisBackupReminderHTML()}catch(e){}
 el.innerHTML=html;
}
document.getElementById('bgJournalBody')?.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.lore&&typeof window.__boisLoreOpenById==='function'){window.__boisLoreOpenById(b.dataset.lore,true);return}
 if(b.dataset.tp){const parts=b.dataset.tp.split(',').map(Number);if(Number.isFinite(parts[0])&&Number.isFinite(parts[1]))bgTeleportToSpot(parts[0],parts[1]);return}
 if(b.dataset.pr==='1'){bgClose('journal');if(typeof PR!=='undefined'&&PR.enter)PR.enter([S.x,S.z],S.yaw);return}
 if(b.id==='bgCallCar2'){if(typeof window.__boisSummonCarNearPlayer==='function'&&window.__boisSummonCarNearPlayer())bgClose('journal');return}
 if(b.dataset.tod!==undefined){
  const m=Number(b.dataset.tod)|0;
  if(typeof TM!=='undefined'){TM.mode=m;TM.timer=75}
  if(m===0){if(typeof showMsg==='function')showMsg('Ciclo automático del día')}
  else if(typeof setTod==='function'){setTod(m-1);if(typeof showMsg==='function'&&typeof TNAMES!=='undefined')showMsg(TNAMES[m]||'Hora ajustada')}
  return;
 }
 if(b.dataset.wx!==undefined){if(typeof WX!=='undefined'&&WX.setMode)WX.setMode(Number(b.dataset.wx)|0);return}
 if(b.dataset.season==='1'){if(typeof WX!=='undefined'&&WX.season)WX.season()}
});
// ═══ v133 · Mapa remasterizado: terreno real (relieve, lago, mar, playas, senderos, construcciones), niebla de exploración,
// nombres de lugares, flecha del jugador con su orientación, rosa de los vientos y escala. ═══
const BGM={base:null,W:400,exp:new Uint8Array(2500),dirty:false,last:0,seeded:false,fog:null,fogImg:null,fogDirty:true,baseTimer:0,baseIdleId:0,disposed:false};
(function scheduleMapBase(delay){
 const run=()=>{
  BGM.baseIdleId=0;
  if(BGM.base||BGM.disposed)return;
  if(document.hidden){scheduleMapBase(3500);return}
  try{BGM.base=bgBuildBase()}catch(e){}
 };
 BGM.baseTimer=setTimeout(()=>{
  BGM.baseTimer=0;
  if(BGM.base||BGM.disposed)return;
  if(typeof requestIdleCallback==='function')BGM.baseIdleId=requestIdleCallback(run,{timeout:3000});
  else run();
 },delay);
})(5500);
try{const q=localStorage.getItem('bois_explored');if(q&&q.length===2500)for(let i=0;i<2500;i++)BGM.exp[i]=q.charCodeAt(i)===49?1:0}catch(e){typeof __bw==='function'&&__bw('26-guide-map#2',e)}
function bgExploreMark(x,z,r){let ch=false;const c=Math.ceil(r/20),ci=Math.floor((x+500)/20),cj=Math.floor((z+500)/20);for(let a=-c;a<=c;a++)for(let b=-c;b<=c;b++){const i=ci+a,j=cj+b;if(i<0||j<0||i>49||j>49)continue;const dx=(i+.5)*20-500-x,dz=(j+.5)*20-500-z;if(dx*dx+dz*dz<=r*r&&!BGM.exp[j*50+i]){BGM.exp[j*50+i]=1;ch=true}}if(ch){BGM.dirty=true;BGM.fogDirty=true}}
function bgExplored(x,z){const i=Math.floor((x+500)/20),j=Math.floor((z+500)/20);return i>=0&&j>=0&&i<50&&j<50&&!!BGM.exp[j*50+i]}
function bgExploreTick(){if(!S.on)return;if(!BGM.seeded){BGM.seeded=true;if(!BGM.exp.some(v=>v))bgExploreMark(BEACH[0],BEACH[1],110)}bgExploreMark(S.x,S.z,75);const n=performance.now();if(BGM.dirty&&n-BGM.last>6000)bgFlushExplored()}
/* v181: volcado inmediato del mapa explorado (también al cerrar u ocultar la pestaña; antes se perdían hasta 6 s de exploración) */
function bgExplorePct(){let c=0;for(let i=0;i<BGM.exp.length;i++)if(BGM.exp[i])c++;return Math.min(100,Math.round(c/BGM.exp.length*100))}
if(typeof window!=='undefined')window.__boisExplorePct=bgExplorePct;
function bgFlushExplored(){if(!BGM.dirty||window.__boisResetting)return;BGM.dirty=false;BGM.last=performance.now();try{localStorage.setItem('bois_explored',Array.from(BGM.exp,v=>v?'1':'0').join(''))}catch(e){typeof __bw==='function'&&__bw('26-guide-map#3',e)}}
window.__bgFlushExplored=bgFlushExplored;
function bgBuildBase(){
 const W=BGM.W,k=1000/W,c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d'),im=x.createImageData(W,W),d=im.data,H=new Float32Array(W*W);
 for(let j=0;j<W;j++)for(let i=0;i<W;i++)H[j*W+i]=hAt((i+.5)*k-500,(j+.5)*k-500);
 const tb=atob(TRAIL_MASK_B64),trail=(X,Z)=>{const ix=Math.max(0,Math.min(511,Math.round((500-X)*.511))),iy=Math.max(0,Math.min(511,Math.round((500-Z)*.511))),q=iy*512+ix;return(tb.charCodeAt(q>>3)&(1<<(q&7)))!==0};
 for(let j=0;j<W;j++)for(let i=0;i<W;i++){
  const X=(i+.5)*k-500,Z=(j+.5)*k-500,h=H[j*W+i],o=(j*W+i)*4;
  const hx=H[j*W+Math.min(W-1,i+1)]-H[j*W+Math.max(0,i-1)],hz=H[Math.min(W-1,j+1)*W+i]-H[Math.max(0,j-1)*W+i];
  const sh=Math.max(-.35,Math.min(.35,(-hx-hz)*.07));
  let r,g,b;
  if(h<WL){
   const t=Math.min(1,(WL-h)/8),lake=window.__inLake&&window.__inLake(X,Z);
   if(lake){r=66+(26-66)*t;g=128+(66-128)*t;b=156+(102-156)*t}
   else{r=70+(36-70)*t;g=118+(80-118)*t;b=152+(120-152)*t}
  }else{
   if(h<3){const u=Math.max(0,(h-2.2)/.8);r=222+(160-222)*u;g=208+(170-208)*u;b=158+(110-158)*u}
   else{const u=Math.min(1,(h-3)/32);r=88+(126-88)*u;g=132+(142-132)*u;b=72+(98-72)*u;if(h>38){const s=Math.min(1,(h-38)/10);r+=(146-r)*s;g+=(138-g)*s;b+=(124-b)*s}}
   if(h>=3&&trail(X,Z)){r+=(184-r)*.8;g+=(152-g)*.8;b+=(104-b)*.8}
   const ms=1+sh;r*=ms;g*=ms;b*=ms;
   const e=H[j*W+Math.min(W-1,i+2)]<WL||H[j*W+Math.max(0,i-2)]<WL||H[Math.min(W-1,j+2)*W+i]<WL||H[Math.max(0,j-2)*W+i]<WL;
   if(e){r+=(246-r)*.55;g+=(242-g)*.55;b+=(228-b)*.55}
  }
  d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=255}
 x.putImageData(im,0,0);
 const P=v=>(v+500)/k;
 x.fillStyle='rgba(150,70,55,.95)';x.strokeStyle='rgba(60,25,20,.8)';x.lineWidth=.6;
 for(let v=0;v<NV;v++){if(wmRaw[v]<248)continue;const bx=P(pos[v*3]),bz=P(pos[v*3+2]);x.fillRect(bx-1.6,bz-1.6,3.4,3.4)}
 x.fillStyle='rgba(205,232,238,.95)';x.strokeStyle='#27414a';x.lineWidth=1.5;for(const t of[[-46.67,-24.97,-27.23,-6.53],[-10.09,11.61,-26.6,-5.9]]){x.fillRect(P(t[0]),P(t[2]),(t[1]-t[0])/k,(t[3]-t[2])/k);x.strokeRect(P(t[0]),P(t[2]),(t[1]-t[0])/k,(t[3]-t[2])/k)}
 // Puente vehicular y peatonal sobre el mar (visible en el mapa y el minimapa)
 x.save();x.translate(P(99),P(-174.4));x.rotate(-.98283);
 const brL=140.7/k,brW=Math.max(3,9.8/k);
 x.fillStyle='#343b42';x.strokeStyle='#e5dfd0';x.lineWidth=1.1;x.fillRect(-brL/2,-brW/2,brL,brW);x.strokeRect(-brL/2,-brW/2,brL,brW);
 x.fillStyle='#f0c93a';x.fillRect(-brL/2+2,-.45,brL-4,.9);
 x.restore();
 // Galería del Lago (acceso físico a los Poolrooms, orilla este del lago)
 x.fillStyle='#4cd3e0';x.strokeStyle='#143038';x.lineWidth=1.2;
 x.fillRect(P(3.4),P(100.2),(17.5-3.4)/k,(107.8-100.2)/k);x.strokeRect(P(3.4),P(100.2),(17.5-3.4)/k,(107.8-100.2)/k);
 x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=1;for(let g=100;g<1000;g+=100){x.beginPath();x.moveTo(g/k,0);x.lineTo(g/k,W);x.moveTo(0,g/k);x.lineTo(W,g/k);x.stroke()}
 return c}
function bgSyncFog(force){
 if(!BGM.fog){BGM.fog=document.createElement('canvas');BGM.fog.width=BGM.fog.height=50;BGM.fogDirty=true}
 if(!force&&!BGM.fogDirty)return;
 const f=BGM.fog.getContext('2d');
 if(!BGM.fogImg)BGM.fogImg=f.createImageData(50,50);
 const d=BGM.fogImg.data;
 for(let q=0;q<2500;q++){const o=q*4;d[o]=14;d[o+1]=22;d[o+2]=27;d[o+3]=BGM.exp[q]?0:236}
 f.putImageData(BGM.fogImg,0,0);BGM.fogDirty=false;
}
let _mapCanvas=null,_mapCtx=null,_miniCanvas=null,_miniCtx=null,_miniZoneEl=null,_miniNorthEl=null,_coordsEl=null,_devListEl=null;
function bgDrawMap(){const c=_mapCanvas||(_mapCanvas=document.getElementById('bgMapCanvas'));if(!c)return;const x=_mapCtx||(_mapCtx=c.getContext('2d')),w=c.width;
 if(!BGM.base){try{BGM.base=bgBuildBase()}catch(e){console.warn('mapa',e)}}
 x.clearRect(0,0,w,w);if(BGM.base)x.drawImage(BGM.base,0,0,w,w);else{x.fillStyle='#142126';x.fillRect(0,0,w,w)}
 const px=v=>((v+500)/1000)*w,py=px;
 // niebla de exploración (suavizada al escalar)
 bgSyncFog(false);{x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(BGM.fog,0,0,w,w)}
 // nombres de lugares: los fijos siempre; el resto cuando la zona ya fue explorada
 const sw=w/800,lab=(t,X,Z,always)=>{if(!always&&!bgExplored(X,Z))return;x.font=(15*sw*1.25)+'px Georgia';x.textAlign='center';x.lineWidth=4;x.strokeStyle='rgba(8,14,16,.85)';x.fillStyle='#f2e9cf';const hw=x.measureText(t).width/2+6,cx=Math.max(hw,Math.min(w-hw,px(X)));x.strokeText(t,cx,py(Z));x.fillText(t,cx,py(Z))};
 lab('Playa',BEACH[0],BEACH[1]+26,true);lab('Torres gemelas',-18,-34,true);lab('El lago',-125,110,false);lab('Galería del Lago',10,104-13,false);lab('La cumbre',-176,-295,false);
 if(typeof arSpots!=='undefined'&&arSpots[0])lab('Parque de los Cisnes',arSpots[0].x,arSpots[0].z-14,false);
 x.textAlign='left';
 if(BOIS_GUIDE.dev){for(const p of BOIS_GUIDE.points){x.fillStyle='#d2a36f';x.beginPath();x.rect(px(p.x)-5,py(p.z)-5,10,10);x.fill()}}
 if(typeof CAR!=='undefined'&&CAR.g&&Number.isFinite(CAR.x)&&Number.isFinite(CAR.z)){x.save();x.translate(px(CAR.x),py(CAR.z));x.rotate(-CAR.yaw);x.fillStyle='#4eb8a8';x.strokeStyle='#f7f2e4';x.lineWidth=2;x.fillRect(-5.5,-9,11,18);x.strokeRect(-5.5,-9,11,18);x.fillStyle='#fff6d2';x.fillRect(-4,-8.5,2.5,2.2);x.fillRect(1.5,-8.5,2.5,2.2);x.fillStyle='#102c28';x.fillRect(-3.8,-3.5,7.6,7);x.restore()}
 cam.getWorldDirection(_bgVd);const hd=Math.atan2(_bgVd.x,-_bgVd.z);
 x.save();x.translate(px(S.x),py(S.z));x.rotate(hd);x.fillStyle='#fff4d4';x.strokeStyle='#14211f';x.lineWidth=2.5;x.beginPath();x.moveTo(0,-15);x.lineTo(10,11);x.lineTo(0,5);x.lineTo(-10,11);x.closePath();x.fill();x.stroke();x.restore();
 x.save();x.translate(w-46,46);x.strokeStyle='rgba(240,232,205,.85)';x.fillStyle='rgba(10,16,19,.6)';x.lineWidth=1.5;x.beginPath();x.arc(0,0,26,0,Math.PI*2);x.fill();x.stroke();x.fillStyle='#e4b66f';x.beginPath();x.moveTo(0,-22);x.lineTo(6,0);x.lineTo(-6,0);x.closePath();x.fill();x.fillStyle='#d7d8cb';x.beginPath();x.moveTo(0,22);x.lineTo(6,0);x.lineTo(-6,0);x.closePath();x.fill();x.font='bold 13px Georgia';x.textAlign='center';x.fillStyle='#f2e9cf';x.fillText('N',0,-31);x.restore();
 x.fillStyle='rgba(10,16,19,.6)';x.fillRect(14,w-34,w*.1+16,22);x.strokeStyle='#f2e9cf';x.lineWidth=2;x.beginPath();x.moveTo(22,w-16);x.lineTo(22,w-22);x.lineTo(22+w*.1,w-22);x.lineTo(22+w*.1,w-16);x.stroke();x.fillStyle='#f2e9cf';x.font='11px system-ui';x.fillText('100 m',26,w-26);
 const pctEl=document.getElementById('bgMapPct');if(pctEl)pctEl.textContent=bgExplorePct()+'% explorado';
 const carBtn=document.getElementById('bgCallCar');if(carBtn&&typeof CAR!=='undefined'&&CAR.g&&Number.isFinite(CAR.x)&&Number.isFinite(CAR.z)&&typeof S!=='undefined'){const cd=Math.round(Math.hypot(CAR.x-S.x,CAR.z-S.z));carBtn.textContent=!CAR.on&&cd>18?'TRAER EL AUTO CERCA ('+cd+' m)':'TRAER EL AUTO CERCA'}
}
const _bgVd=new THREE.Vector3(),_bgMiniDir=new THREE.Vector3();
let _bgMiniLast=0,_bgMiniZoneText='',_bgMiniFw=174,_bgMiniFh=118,_bgMiniDimT=0,_bgMiniVis=null,_bgMiniNorth='';
function bgCurrentZone(x,z){
 if(Math.hypot(x+18,z+34)<68)return'Torres gemelas';
 if(Math.hypot(x-99,z+174.4)<82)return'El puente';
 if(Math.hypot(x+17.5,z-400)<55)return'Graderías';
 if(typeof arSpots!=='undefined'&&arSpots[0]&&Math.hypot(x-arSpots[0].x,z-arSpots[0].z)<82)return'Parque de los Cisnes';
 if(Math.hypot(x+176,z+295)<95)return'La Cumbre';
 if((window.__inLake&&window.__inLake(x,z))||Math.hypot(x+125,z-110)<112)return'El Lago';
 if(typeof BEACH!=='undefined'&&Math.hypot(x-BEACH[0],z-BEACH[1])<95)return'Playa';
 return'Isla Bois';
}
const _miniNorthOut={x:0,y:0,clamped:false},_miniClampOut={x:0,y:0,clamped:false},_miniPt={x:0,y:0};
function bgClampRect(px,py,cx,cy,w,h,pad,out){
 const res=out||{x:0,y:0,clamped:false};
 if(px>=pad&&px<=w-pad&&py>=pad&&py<=h-pad){res.x=px;res.y=py;res.clamped=false;return res}
 const dx=px-cx,dy=py-cy;
 let t=1;
 if(dx>1e-5)t=Math.min(t,(w-pad-cx)/dx);else if(dx<-1e-5)t=Math.min(t,(pad-cx)/dx);
 if(dy>1e-5)t=Math.min(t,(h-pad-cy)/dy);else if(dy<-1e-5)t=Math.min(t,(pad-cy)/dy);
 res.x=cx+dx*t;res.y=cy+dy*t;res.clamped=true;
 return res;
}
function bgUpdateMinimap(now){
 const tNow=now||performance.now();
 const vis=!!(typeof S!=='undefined'&&S.on&&!window.__boisGuideOverlayOpen&&!(typeof PR!=='undefined'&&PR.on)&&!(window.__boisCamFinder&&window.__boisCamFinder.on));
 if(vis!==_bgMiniVis){_bgMiniVis=vis;bgMinimap.classList.toggle('on',vis);bgMinimap.setAttribute?.('aria-hidden',vis?'false':'true')}
 if(!vis)return;
 const inCar=typeof CAR!=='undefined'&&!!CAR.on;
 if(tNow-_bgMiniLast<(inCar?33:65))return;
 _bgMiniLast=tNow;
 const c=_miniCanvas||(_miniCanvas=document.getElementById('gtaMinimapCanvas'));if(!c)return;
 if(!BGM.base){try{BGM.base=bgBuildBase()}catch(e){}}
 bgSyncFog(false);
 const zText=bgCurrentZone(S.x,S.z);
 if(zText!==_bgMiniZoneText){_bgMiniZoneText=zText;const zEl=_miniZoneEl||(_miniZoneEl=document.getElementById('gtaMiniZone'));if(zEl)zEl.textContent=zText}
 cam.getWorldDirection(_bgMiniDir);
 const heading=Math.atan2(_bgMiniDir.x,-_bgMiniDir.z);
 if(tNow-_bgMiniDimT>500){
  _bgMiniDimT=tNow;
  const fr=bgMinimap.firstElementChild;
  if(fr&&fr.clientWidth>0){_bgMiniFw=fr.clientWidth;_bgMiniFh=fr.clientHeight}
 }
 const nEl=_miniNorthEl||(_miniNorthEl=document.getElementById('gtaMiniNorth'));
 if(nEl){
  const nPos=bgClampRect(_bgMiniFw*.5-Math.sin(heading)*400,_bgMiniFh*.5-Math.cos(heading)*400,_bgMiniFw*.5,_bgMiniFh*.5,_bgMiniFw,_bgMiniFh,10,_miniNorthOut);
  const tr='translate3d('+nPos.x.toFixed(1)+'px,'+nPos.y.toFixed(1)+'px,0)';
  if(tr!==_bgMiniNorth){_bgMiniNorth=tr;nEl.style.transform=tr}
 }
 const ctx=_miniCtx||(_miniCtx=c.getContext('2d'));if(!ctx)return;const w=c.width,h=c.height,cx=w*.5,cy=h*.60;
 const spd=inCar?Math.abs(CAR.speed||0):0;
 const span=inCar?Math.min(340,248+spd*3.1):205,sc=w/span;
 ctx.fillStyle='#132630';ctx.fillRect(0,0,w,h);
 ctx.save();
 ctx.translate(cx,cy);ctx.rotate(-heading);ctx.scale(sc,sc);ctx.translate(-S.x,-S.z);
 if(BGM.base){ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';ctx.drawImage(BGM.base,-500,-500,1000,1000)}
 if(BGM.fog){ctx.save();ctx.globalAlpha=.72;ctx.drawImage(BGM.fog,-500,-500,1000,1000);ctx.restore()}
 ctx.restore();
 const cs=Math.cos(-heading),sn=Math.sin(-heading);
 const toMini=(wx,wz)=>{const dx=wx-S.x,dz=wz-S.z;_miniPt.x=cx+(dx*cs-dz*sn)*sc;_miniPt.y=cy+(dx*sn+dz*cs)*sc;return _miniPt};
 if(!inCar&&typeof CAR!=='undefined'&&CAR.g&&Number.isFinite(CAR.x)&&Number.isFinite(CAR.z)){
  const mp=toMini(CAR.x,CAR.z),cp=bgClampRect(mp.x,mp.y,cx,cy,w,h,12,_miniClampOut);
  ctx.save();ctx.translate(cp.x,cp.y);
  if(!cp.clamped){
   ctx.rotate(-CAR.yaw-heading);ctx.fillStyle='#4eb8a8';ctx.strokeStyle='#f5efe0';ctx.lineWidth=1.8;
   ctx.fillRect(-4.5,-7.5,9,15);ctx.strokeRect(-4.5,-7.5,9,15);
   ctx.fillStyle='#fff6d2';ctx.fillRect(-3.4,-7,2.2,2);ctx.fillRect(1.2,-7,2.2,2);
  }else{
   ctx.fillStyle='#4eb8a8';ctx.strokeStyle='#0f181c';ctx.lineWidth=2;
   ctx.fillRect(-5,-5,10,10);ctx.strokeRect(-5,-5,10,10);
   ctx.fillStyle='#f6f0e0';ctx.fillRect(-2.5,-2,5,4);
  }
  ctx.restore();
 }
 if(inCar){
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-CAR.yaw-heading);
  ctx.fillStyle='rgba(78,184,168,.88)';ctx.strokeStyle='#f7f2e4';ctx.lineWidth=1.6;
  ctx.fillRect(-5.5,-9,11,18);ctx.strokeRect(-5.5,-9,11,18);
  ctx.restore();
 }
 ctx.save();ctx.translate(cx,cy);
 ctx.fillStyle='#fff4d4';ctx.strokeStyle='#0e171a';ctx.lineWidth=2.2;
 ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7.5,8);ctx.lineTo(0,4);ctx.lineTo(-7.5,8);ctx.closePath();
 ctx.fill();ctx.stroke();ctx.restore();
}
window.__boisUpdateMinimap=bgUpdateMinimap;
function bgCloseSilently(){bgJournal.classList.remove('open');bgMap.classList.remove('open');BOIS_GUIDE.journal=false;BOIS_GUIDE.map=false;bgJournal.setAttribute?.('aria-hidden','true');bgMap.setAttribute?.('aria-hidden','true');window.__boisGuideOverlayOpen=false}
window.__boisCloseGuideSilently=bgCloseSilently;
function bgOpen(which){
 window.__boisGuideOverlayOpen=true;if(typeof keys!=='undefined'&&keys)for(const k in keys)keys[k]=0;if(typeof jumpQ!=='undefined')jumpQ=false;if(document.pointerLockElement)window.__boisGuideIgnoreNextUnlock=true;
 if(which==='journal'){
  bgMap.classList.remove('open');BOIS_GUIDE.map=false;bgMap.setAttribute?.('aria-hidden','true');bgRenderJournal();bgJournal.classList.add('open');BOIS_GUIDE.journal=true;bgJournal.setAttribute?.('aria-hidden','false');
 }else{
  bgJournal.classList.remove('open');BOIS_GUIDE.journal=false;bgJournal.setAttribute?.('aria-hidden','true');
  bgDrawMap();bgMap.classList.add('open');BOIS_GUIDE.map=true;bgMap.setAttribute?.('aria-hidden','false');
 }
 if(_bgMiniVis!==false){_bgMiniVis=false;bgMinimap.classList.remove('on');bgMinimap.setAttribute?.('aria-hidden','true')}if(document.pointerLockElement)document.exitPointerLock();
}
function bgClose(which){if(which==='journal'){bgJournal.classList.remove('open');BOIS_GUIDE.journal=false;bgJournal.setAttribute?.('aria-hidden','true')}else{bgMap.classList.remove('open');BOIS_GUIDE.map=false;bgMap.setAttribute?.('aria-hidden','true')}window.__boisGuideOverlayOpen=bgAnyOverlay();if(!window.__boisGuideOverlayOpen)window.__boisRequestFrame?.();if(S.on&&!touch&&!window.__boisGuideOverlayOpen)document.getElementById('c').requestPointerLock?.()}
function bgUpdate(){const now=performance.now();if(now-BOIS_GUIDE.lastUI<450)return;BOIS_GUIDE.lastUI=now;if(!S.on){if(_bgMiniVis!==false){_bgMiniVis=false;bgMinimap.classList.remove('on');bgMinimap.setAttribute?.('aria-hidden','true')}return}try{bgExploreTick()}catch(e){typeof __bw==='function'&&__bw('26-guide-map#4',e)}
 if(BOIS_GUIDE.map)bgDrawMap();
 if(BOIS_GUIDE.dev){const ce=_coordsEl||(_coordsEl=document.getElementById('bgCoords'));if(ce)ce.textContent='X: '+S.x.toFixed(1)+' · Y: '+S.y.toFixed(1)+' · Z: '+S.z.toFixed(1)+(S.fly?' · VUELO':'');const de=_devListEl||(_devListEl=document.getElementById('bgDevList'));if(de)de.textContent=BOIS_GUIDE.points.map((p,i)=>(i+1)+'. '+p.name+' ['+p.x+', '+p.z+']').join('\n')||'Sin puntos guardados.'}
}
let bgPromptEl=null;
function bgAnyOverlay(){const rm=typeof document!=='undefined'&&document.getElementById('boisResetModal');const lm=typeof window!=='undefined'&&typeof window.__boisLoreModalOpen==='function'&&window.__boisLoreModalOpen();return !!(BOIS_GUIDE.journal||BOIS_GUIDE.map||bgPromptEl||lm||(rm&&rm.style&&rm.style.display==='flex'))}
if(typeof window!=='undefined')window.__boisIsOverlayOpen=bgAnyOverlay;
function bgSavePoint(){
 if(bgPromptEl){bgPromptEl.querySelector('input').focus();return}
 window.__boisGuideOverlayOpen=true;if(document.pointerLockElement){window.__boisGuideIgnoreNextUnlock=true;document.exitPointerLock?.()}
 const box=document.createElement('div');box.style.cssText='margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,.15);display:flex;gap:6px;flex-wrap:wrap;align-items:center';
 box.innerHTML='<input type="text" value="Nuevo recuerdo" maxlength="48" style="flex:1;min-width:140px;padding:5px 7px;background:rgba(255,255,255,.08);border:1px solid #ffffff40;color:#eee;font:11px system-ui"><button type="button" data-ok="1" style="margin:0">Guardar</button><button type="button" data-ok="0" style="margin:0">Cancelar</button>';
 bgDev.appendChild(box);bgPromptEl=box;
 const inp=box.querySelector('input');inp.focus();inp.select();
 const finish=save=>{box.remove();bgPromptEl=null;window.__boisGuideOverlayOpen=bgAnyOverlay();
  if(save){const name=inp.value.trim();if(name){const p={name:name.slice(0,48),x:+S.x.toFixed(1),y:+S.y.toFixed(1),z:+S.z.toFixed(1),yaw:+S.yaw.toFixed(3),date:new Date().toISOString()};BOIS_GUIDE.points.push(p);try{localStorage.setItem('bois_dev_points',JSON.stringify(BOIS_GUIDE.points))}catch(e){typeof __bw==='function'&&__bw('26-guide-map#5',e)}bgUpdate();showMsg('Lugar guardado: '+p.name)}}
  if(!window.__boisGuideOverlayOpen)window.__boisRequestFrame?.();
  if(S.on&&!touch&&!window.__boisGuideOverlayOpen)document.getElementById('c').requestPointerLock?.()};
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(b)finish(b.dataset.ok==='1')});
 inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Enter'){e.preventDefault();finish(true)}else if(e.code==='Escape'){e.preventDefault();finish(false)}});
}
const __bgOnSavePoint=bgSavePoint;
const __bgOnCallCar=()=>{if(typeof window.__boisSummonCarNearPlayer==='function'&&window.__boisSummonCarNearPlayer()){bgDrawMap();bgClose('map')}};
const __bgOnDocClick=e=>{const b=e.target.closest('[data-close],[data-open]');if(!b)return;if(b.dataset.close)bgClose(b.dataset.close);if(b.dataset.open){bgJournal.classList.remove('open');BOIS_GUIDE.journal=false;bgJournal.setAttribute?.('aria-hidden','true');if(b.dataset.open==='journal')bgOpen('journal');else{bgMap.classList.remove('open');BOIS_GUIDE.map=false;bgMap.setAttribute?.('aria-hidden','true');bgOpen(b.dataset.open)}}};
const __bgOnDocKeydown=e=>{if(e.repeat)return;if(e.code==='F3'&&window.BOIS_DEV!==false){e.preventDefault();BOIS_GUIDE.dev=!BOIS_GUIDE.dev;bgDev.classList.toggle('on',BOIS_GUIDE.dev);bgDev.setAttribute?.('aria-hidden',BOIS_GUIDE.dev?'false':'true');if(BOIS_GUIDE.dev)showMsg('Herramientas privadas activadas · G activa el vuelo');else{if(S.fly){S.fly=false;S.vy=0}showMsg('Herramientas privadas ocultas')}}
 if(e.code==='F4'&&BOIS_GUIDE.dev){e.preventDefault();bgSavePoint()}
 if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
 if(!S.on)return;if(!window.__boisGuideOverlayOpen){if(e.code==='KeyG'&&BOIS_GUIDE.dev&&!PR.on){e.preventDefault();S.fly=!S.fly;S.sw=false;S.vy=0;showMsg(S.fly?'✈ Vuelo de desarrollador activado · Espacio sube · C baja':'Vuelo de desarrollador desactivado')}if(e.code==='KeyO'){e.preventDefault();WX.season()}if(e.code==='KeyH'){e.preventDefault();todCycle()}}if(e.code==='KeyJ'&&(!window.__boisGuideOverlayOpen||BOIS_GUIDE.journal||BOIS_GUIDE.map)){e.preventDefault();if(BOIS_GUIDE.journal)bgClose('journal');else bgOpen('journal')}
 if(e.code==='KeyM'&&(!window.__boisGuideOverlayOpen||BOIS_GUIDE.journal||BOIS_GUIDE.map)){e.preventDefault();if(BOIS_GUIDE.map)bgClose('map');else bgOpen('map')}
 if(e.code==='Escape'){if(BOIS_GUIDE.journal){e.preventDefault();bgClose('journal')}if(BOIS_GUIDE.map){e.preventDefault();bgClose('map')}}};
document.getElementById('bgSavePoint')?.addEventListener('click',__bgOnSavePoint);
document.getElementById('bgCallCar')?.addEventListener('click',__bgOnCallCar);
document.addEventListener('click',__bgOnDocClick);
document.addEventListener('keydown',__bgOnDocKeydown);
window.__boisGuideDispose=function(){
 BGM.disposed=true;
 if(BGM.baseTimer&&typeof clearTimeout==='function'){clearTimeout(BGM.baseTimer);BGM.baseTimer=0}
 if(BGM.baseIdleId&&typeof cancelIdleCallback==='function'){cancelIdleCallback(BGM.baseIdleId);BGM.baseIdleId=0}
 bgCloseSilently();
 try{bgFlushExplored()}catch(_){}
 try{
  document.removeEventListener?.('click',__bgOnDocClick);
  document.removeEventListener?.('keydown',__bgOnDocKeydown);
  document.getElementById('bgSavePoint')?.removeEventListener?.('click',__bgOnSavePoint);
  document.getElementById('bgCallCar')?.removeEventListener?.('click',__bgOnCallCar);
 }catch(_){}
 bgMinimap.remove?.();bgJournal.remove?.();bgMap.remove?.();bgDev.remove?.();
 guideStyle.remove?.();
 _mapCanvas=_mapCtx=_miniCanvas=_miniCtx=_miniZoneEl=_miniNorthEl=_coordsEl=_devListEl=null;
};
if(typeof window!=='undefined'&&typeof window.__boisRegisterDisposable==='function')window.__boisRegisterDisposable(window.__boisGuideDispose);

