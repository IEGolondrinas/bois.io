/* BOIS.IO · 07-audio-discovery.js — Audio sintetizado, descubrimientos, brújula
   (líneas 678–699 de BOIS_IO_v119_Optimizado.html) */
// ---------- minimapa

// spLoaded() → ahora en 02-terrain-material.js
// ---------- fauna
// ---------- v5: extras
// v181+: opciones de comodidad, volumen y filtros cinematográficos (se guardan en bois_cfg). vol 0..1 (curva cuadrática en el nodo maestro).
const BOIS_OPT={vol:1,bob:true,invY:false,grain:.25,motionBlur:.35,bloom:.45,chromatic:.15,colorFilter:0};
function boisVolGain(){return BOIS_OPT.vol*BOIS_OPT.vol}
function boisSetVol(v){v=Math.max(0,Math.min(1,+v));if(!Number.isFinite(v))return;BOIS_OPT.vol=v;const g=boisVolGain();
 try{const C=AU.ctx;if(C&&AU.mg)AU.mg.gain.setTargetAtTime(g,C.currentTime,.03)}catch(e){typeof __bw==='function'&&__bw('07-audio-discovery#vol',e)}
 for(const f of(window.__boisVolHooks||[])){try{f(g)}catch(e){typeof __bw==='function'&&__bw('07-audio-discovery#volhook',e)}}}
const AU={ctx:null,on:true},NM=['Ciervo','Oveja','Conejo','Zorro','Cangrejo','Cisne'];var shotDl=false;let shot=false,bobT=0,bobA=0,stAcc=0;
function auInit(){if(AU.ctx)return;try{const C=new(window.AudioContext||window.webkitAudioContext)(),b=C.createBuffer(1,C.sampleRate*2,C.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.96+(Math.random()*2-1)*.04;d[i]=l*4}
 /* v181: nodo maestro; ctx.destination apunta a él, así todo el audio existente respeta el volumen general */
 const mg=C.createGain();mg.gain.value=boisVolGain();mg.connect(C.destination);AU.mg=mg;Object.defineProperty(C,'destination',{get:()=>mg,configurable:true});
 const s=C.createBufferSource();s.buffer=b;s.loop=true;AU.wf=C.createBiquadFilter();AU.wf.type='lowpass';AU.wf.frequency.value=500;AU.wg=C.createGain();AU.wg.gain.value=0;s.connect(AU.wf);AU.wf.connect(AU.wg);AU.wg.connect(C.destination);s.start();AU.nb=b;AU.ctx=C}catch(e){typeof __bw==='function'&&__bw('07-audio-discovery#1',e)}}
function auHit(f,dur,vol,type){const C=AU.ctx;if(!C||!AU.on||!AU.nb)return;const s=C.createBufferSource(),fl=C.createBiquadFilter(),g=C.createGain(),t=C.currentTime;s.buffer=AU.nb;fl.type=type||'bandpass';fl.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl);fl.connect(g);g.connect(C.destination);s.onended=()=>{s.disconnect();fl.disconnect();g.disconnect()};s.start(t,Math.random()*1.5,dur+.05)}
function auChime(){const C=AU.ctx;if(!C||!AU.on)return;const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;lp.connect(C.destination);let left=3;[523.25,659.25,783.99].forEach((f,i)=>{const o=C.createOscillator(),o2=C.createOscillator(),g=C.createGain(),t=C.currentTime+i*.09;o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2;const g2=C.createGain();g2.gain.value=.18;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.085,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+.58);o.connect(g);o2.connect(g2);g2.connect(g);g.connect(lp);o.onended=()=>{try{o.disconnect();o2.disconnect();g2.disconnect();g.disconnect();if(--left<=0)lp.disconnect()}catch(_){}};o.start(t);o2.start(t);o.stop(t+.62);o2.stop(t+.62)})}
function __boisAirFactor(){
 const eye=S.y+(window.__boisSitting?.96:1.54);
 if(typeof PR!=='undefined'&&PR.on)return 0;
 // Al bajar al lago, el sonido de la superficie se amortigua progresivamente.
 // A ~8 m bajo el agua ya no queda prácticamente aire exterior.
 const depth=Math.max(0,WL-eye);
 const q=Math.max(0,Math.min(1,depth/8));
 return 1-q*q*(3-2*q);
}
// v151 · viento: el volumen dependía de la altitud absoluta sin tope (h*.003), así que en las torres del capítulo VI
// (y≈240) sonaba al máximo, y no se silenciaba en espacios cerrados. Ahora la contribución de la altura se satura,
// el filtro tiene un techo y las zonas aisladas (Poolrooms, torres) atenúan el viento.
// <wind-audio>
function boisWindParams(y,fly,mute){
  const h=Math.max(0,y),alt=.2*(1-Math.exp(-h/60));          // ≈ .0033/m cerca del suelo (como antes), nunca pasa de .2
  return{gain:Math.min(.4,.04+(fly?.12:0)+alt)*.4*(1-mute),freq:Math.min(1100,450+h*7)};
}
// 0 = al aire libre · 1 = totalmente aislado. Poolrooms está cerrado; las torres (z<-900) lo están casi del todo (el puente sigue siendo exterior).
function __boisAudioZoneMute(){
  try{if(typeof PR!=='undefined'&&PR.on)return 1;if(S.z<-900)return .88}catch(e){typeof __bw==='function'&&__bw('07-audio-discovery#2',e)}
  return 0;
}
// </wind-audio>
function boisNatureDuckFactor(st){
  if(!st||typeof st!=='object')return 1;
  if(st.musicBoxActive)return .15;
  if(st.musicScoreActive)return .35;
  return 1;
}
function __boisNatureDuck(){
  let musicScoreActive=false;
  try{
    const sc=typeof window!=='undefined'&&window.BOIS_SCORE&&typeof window.BOIS_SCORE.getState==='function'?window.BOIS_SCORE.getState():null;
    musicScoreActive=!!(sc&&sc.on&&!sc.silenced&&sc.playing);
  }catch(_){}
  return boisNatureDuckFactor({musicScoreActive,musicBoxActive:false});
}
if(typeof window!=='undefined'){window.__boisNatureDuck=__boisNatureDuck;window.boisNatureDuckFactor=boisNatureDuckFactor;}
function auUpd(){if(!AU.wg)return;const C=AU.ctx,t=C.currentTime,air=__boisAirFactor(),wp=boisWindParams(S.y,S.fly,__boisAudioZoneMute()),nd=__boisNatureDuck();
 const base=AU.on&&S.on?(uw?Math.min(.03,air*.03)*.4:wp.gain)*nd:0;
 AU.wg.gain.setTargetAtTime(base,t,.22);
 AU.wf.frequency.setTargetAtTime(uw?150+air*90:wp.freq,t,.35)}
// v123: el sonido de los pasos depende de la superficie (grava del sendero, arena, pasto, agua somera, asfalto, madera, roca y charcos).
const __stTB=atob(TRAIL_MASK_B64),__stTrail=(x,z)=>{const ix=Math.max(0,Math.min(511,Math.round((500-x)*.511))),iy=Math.max(0,Math.min(511,Math.round((500-z)*.511))),k=iy*512+ix;return(__stTB.charCodeAt(k>>3)&(1<<(k&7)))!==0};
const __brCos=Math.cos(.98283),__brSin=Math.sin(.98283);
function __boisIsPaved(x,y,z){
 const dx=x-99,dz=z+174.4,lx=dx*__brCos-dz*__brSin,lz=dx*__brSin+dz*__brCos;
 if(Math.abs(lx)<=70.5&&Math.abs(lz)<=5.0&&y>1.7&&y<3.6)return true; // puente costero
 if(x>=34.5&&x<=69.7&&z>=-18.5&&z<=33.0&&y>=3.9&&y<=20.5)return true; // parqueadero
 return false;
}
function __boisIsSkywalkGlass(x,y,z){
 return x>=-32.4&&x<=-2.6&&z>=-20.2&&z<=-13.0&&y>=62.5&&y<=66.5;
}
function boisStepSurfaceKind(x,y,z){
 if(typeof hAt!=='function')return'grass';
 const h=hAt(x,z);
 if(y<WL+.14&&h<WL+.14)return'water';
 if(__boisIsSkywalkGlass(x,y,z))return'glass';
 if(__boisIsPaved(x,y,z))return'asphalt';
 if(y-h>.25)return'wood';
 const slope=Math.hypot(hAt(x+1.5,z)-hAt(x-1.5,z),hAt(x,z+1.5)-hAt(x,z-1.5))/3;
 if(slope>.52)return'rock';
 if(__stTrail(x,z))return'trail';
 if(h<3.1)return'sand';
 return'grass';
}
function stepSurface(){
 const kind=boisStepSurfaceKind(S.x,S.y,S.z),rv=.88+Math.random()*.24;
 const wet=(typeof WX!=='undefined'&&WX.st&&WX.st.wet)||0;
 if(kind==='water'){auHit(1450*rv,.18,.12,'bandpass');setTimeout(()=>auHit(2400*rv,.11,.06,'highpass'),32);return}
 if(kind==='glass'){auHit(2650*rv,.05,.065,'bandpass');setTimeout(()=>auHit(1320*rv,.07,.035,'bandpass'),16);return}
 if(kind==='asphalt'){auHit(1150*rv,.045,.08,'highpass');setTimeout(()=>auHit(520*rv,.04,.05,'lowpass'),18)}
 else if(kind==='wood'){auHit(340*rv,.08,.085,'bandpass');setTimeout(()=>auHit(540*rv,.05,.04,'lowpass'),22)}
 else if(kind==='rock'){auHit(2250*rv,.055,.085,'bandpass')}
 else if(kind==='trail'){auHit(3000*rv,.07,.1);setTimeout(()=>auHit(4200*rv,.04,.05),38)}
 else if(kind==='sand'){auHit(1900*rv,.13,.09)}
 else{auHit(650*rv,.09,.07)}
 if(wet>.35&&kind!=='wood')setTimeout(()=>auHit(2150*rv,.09,.045*Math.min(1,wet),'bandpass'),24);
}
function stepFx(px,pz,sw0){const d=Math.hypot(S.x-px,S.z-pz),run=keys.ShiftLeft,lim=S.sw?1.6:run?2.3:1.6,gr=!S.fly&&(S.sw||S.vy===0);
 if(S.sw&&!sw0)auHit(800,.5,.3);bobT+=d*6.283/lim;bobA+=((gr&&d>.002?(run?.07:.045):0)-bobA)*.15;
 if(!gr)return;stAcc+=d;if(stAcc>lim){stAcc=0;if(S.sw)auHit(1400,.28,.07);else stepSurface()}}
function camFx(dt){const mv=keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD,cf=window.__boisCamFinder,tf=(cf&&cf.on)?(uw?72:72/(cf.zoom||1)):(typeof CAR!=='undefined'&&CAR.on)?(CAR.camMode==='first'?72+Math.min(8,Math.abs(CAR.speed)*.24):72+Math.min(16,Math.abs(CAR.speed)*.42)):keys.KeyZ?(uw?72:28):S.fly&&keys.ShiftLeft?88:(keys.ShiftLeft&&mv&&!S.sw&&!S.crouch)?80:72,nf=cam.fov+(tf-cam.fov)*Math.min(1,dt*8);if(Math.abs(nf-cam.fov)>.01){cam.fov=nf;cam.updateProjectionMatrix()}}
const WL=1.4;
