/* BOIS.IO · 10-lighting-time.js — Luz, atmósfera del bosque, ciclo día/noche
   (líneas 1238–1350 de BOIS_IO_v119_Optimizado.html) */
const hemi=new THREE.HemisphereLight(0xffffff,0x555544,.6),sun=new THREE.DirectionalLight(0xffffff,2);
sun.castShadow=true;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);const sc=sun.shadow.camera;sc.left=sc.bottom=-72;sc.right=sc.top=72;sc.near=1;sc.far=400;sun.shadow.bias=-.0002;sun.shadow.normalBias=.08;sun.shadow.radius=2.2;

scene.add(hemi,sun,sun.target);scene.fog=new THREE.FogExp2(0xbcd3e6,.0012);
// v191: el mapa IBL (02-terrain-material.js) es un cielo DIURNO fijo; antes seguía iluminando todos los materiales PBR
// con luz de día de noche, al atardecer y bajo tormenta (césped, árboles, arena y cisnes casi igual de claros que a mediodía).
// three r128 no tiene scene.environmentIntensity, así que se escala envMapIntensity por material (se conserva el valor base de cada uno)
// según hora, crepúsculo, nubosidad y tormenta. Se rescanea la escena cada ~2,5 s para cubrir materiales creados después (capítulos).
const __boisEnv={mats:new Set(),k:-1,scan:0,first:true,lastCount:-1};
function boisEnvNeedsRescan(env,childCount){
 return !!(env&&(env.first||env.lastCount!==childCount||env.scan<=0));
}
if(typeof window!=='undefined')window.__boisEnvNeedsRescan=boisEnvNeedsRescan;
function boisEnvK(night,dusk,ov,sc,fl){
 const k=(1-.82*night)*(1-.22*dusk)*(1-.30*ov)*(1-.25*sc)+(fl||0)*.5;
 return Math.max(.1,Math.min(1,k));
}
function boisEnvFrame(dt,night,dusk,ov,sc,fl){
 if(typeof scene==='undefined'||!scene)return;
 let fresh=false;
 const childCount=scene.children?scene.children.length:0;
 __boisEnv.scan-=dt;
 if(boisEnvNeedsRescan(__boisEnv,childCount)){
  __boisEnv.first=false;__boisEnv.scan=12.0;__boisEnv.lastCount=childCount;
  const set=new Set(),reg=m=>{
   if(!m||!m.isMeshStandardMaterial||(m.userData&&m.userData.noEnvK))return;
   if(!m.userData)m.userData={};
   if(m.userData.__envBase===undefined)m.userData.__envBase=m.envMapIntensity===undefined?1:m.envMapIntensity;
   if(!__boisEnv.mats.has(m))fresh=true;
   set.add(m);
  };
  scene.traverse(o=>{const m=o.material;if(!m)return;if(Array.isArray(m)){for(let i=0;i<m.length;i++)reg(m[i])}else reg(m)});
  __boisEnv.mats=set;
 }
 const k=boisEnvK(night,dusk,ov,sc,fl);
 if(!fresh&&Math.abs(k-__boisEnv.k)<.003)return;
 __boisEnv.k=k;
 __boisEnv.mats.forEach(m=>{m.envMapIntensity=m.userData.__envBase*k});
}
// v91 — atmósfera viva: haces de sol suaves y polvo suspendido en el aire.
// Son efectos ligeros, independientes del mapa y con intensidad adaptativa.
const forestMood=new THREE.Group();scene.add(forestMood);
const dustN=touch?65:150,dustPos=new Float32Array(dustN*3),dustVel=[];
for(let i=0;i<dustN;i++){
 dustPos[i*3]=(Math.random()-.5)*34;dustPos[i*3+1]=(Math.random()-.5)*17;
 dustPos[i*3+2]=(Math.random()-.5)*34;
 dustVel.push([(Math.random()-.5)*.16,Math.random()*.10+.015,(Math.random()-.5)*.16]);
}
const dustGeo=new THREE.BufferGeometry(),dustAttr=new THREE.BufferAttribute(dustPos,3);
dustAttr.setUsage(THREE.DynamicDrawUsage);dustGeo.setAttribute('position',dustAttr);
const dustMat=new THREE.PointsMaterial({color:0xffe7bd,size:touch?.075:.095,transparent:true,opacity:0,
 depthWrite:false,sizeAttenuation:true,fog:false});
const forestDust=new THREE.Points(dustGeo,dustMat);forestDust.frustumCulled=false;forestMood.add(forestDust);
let birdWait=9+Math.random()*9;
function forestBirds(dt){
 if(!AU.ctx||!AU.on||!S.on||uw||!PC||PR.on||document.hidden)return;
 const rain=(WX.st&&WX.st.rain)||0,storm=(WX.st&&WX.st.sc)||0;
 const activity=Math.max(0,1-PC.night*1.35)*(1-rain*.92)*(1-storm*.85);
 birdWait-=dt*activity;
 if(birdWait>0)return;
 birdWait=11+Math.random()*17;
 const C=AU.ctx,now=C.currentTime,root=C.createGain(),nd=typeof __boisNatureDuck==='function'?__boisNatureDuck():1;
 root.gain.setValueAtTime(.0001,now);root.gain.linearRampToValueAtTime((.012+Math.random()*.009)*nd,now+.035);
 root.gain.exponentialRampToValueAtTime(.0001,now+.48);
 root.connect(C.destination);
 const notes=2+(Math.random()*2|0),start=now;
 for(let i=0;i<notes;i++){
  const osc=C.createOscillator(),g=C.createGain(),t=start+i*(.105+Math.random()*.045);
  osc.type='sine';osc.frequency.setValueAtTime(1900+Math.random()*1000,t);
  osc.frequency.exponentialRampToValueAtTime(1250+Math.random()*900,t+.085);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.105);
  osc.connect(g);g.connect(root);osc.start(t);osc.stop(t+.12);
  osc.onended=()=>{osc.disconnect();g.disconnect()};
 }
 setTimeout(()=>{try{root.disconnect()}catch(e){typeof __bw==='function'&&__bw('10-lighting-time#1',e)}},800);
}
let _fmTreeDense=0,_fmTreeTick=0;
function updateForestMood(dt,tt){
 if(!PC||uw||PR.on){forestMood.visible=false;return}
 if((typeof qi!=='undefined'&&qi===0)||window.__boisIsSoftwareGl){forestMood.visible=false;forestBirds(dt);return}
 _fmTreeTick-=dt;
 if(_fmTreeTick<=0){
  _fmTreeTick=.45;
  if(typeof tCells!=='undefined'&&typeof CS!=='undefined'){
   const ti=Math.floor(cam.position.x/CS),tj=Math.floor(cam.position.z/CS);let cnt=0;
   for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const L=tCells.get((ti+a)*4096+(tj+b));if(L)cnt+=L.length}
   _fmTreeDense=Math.min(1,cnt/14);
  }else _fmTreeDense=0;
 }
 const st=WX.st||{},night=Math.max(0,Math.min(1,PC.night||0));
 const visibility=Math.max(0,1-night*.72)*(1-(st.rain||0)*.75)*(1-(st.sc||0)*.8);
 const op=(.14+.08*Math.sin(tt*.35)+.14*_fmTreeDense)*visibility;
 if(Math.abs(dustMat.opacity-op)>.002)dustMat.opacity=op;
 if(op<=.005){forestMood.visible=false;forestBirds(dt);return}
 const dusk=Math.max(0,Math.min(1,PC.dusk||0));
 dustMat.color.setRGB(1*(1-night*.28)+dusk*.04,.91*(1-dusk*.20)*(1-night*.08),.74*(1-dusk*.34)+night*.26);
 forestMood.visible=true;forestMood.position.set(cam.position.x,0,cam.position.z);
 const arr=dustGeo.attributes.position.array,wind=(st.wind||0)*.18;
 for(let i=0;i<dustN;i++){
  const k=i*3,v=dustVel[i];
  arr[k]+=(v[0]+wind)*dt;arr[k+1]+=v[1]*dt;arr[k+2]+=v[2]*dt;
  if(arr[k]>17)arr[k]=-17;if(arr[k]<-17)arr[k]=17;
  if(arr[k+1]>9)arr[k+1]=-8;
  if(arr[k+2]>17)arr[k+2]=-17;if(arr[k+2]<-17)arr[k+2]=17;
 }
 dustGeo.attributes.position.needsUpdate=true;
 forestBirds(dt);
}

const P=[
 {n:'Mediodía',sd:[-.45,.8,.4],md:[-.4,-.45,-.5],dir:[-.45,.8,.4],sc:[1,.93,.76],si:2.75,hs:[.48,.74,1],hg:[.20,.27,.22],hi:.62,top:[.03,.21,.76],mid:[.15,.50,.96],hor:[.74,.91,1],fog:[.70,.85,.96],ex:1.03,dusk:0,night:0,mk:0,cc:[1,1,1]},
 {n:'Atardecer',sd:[-.8,.11,.35],md:[.8,.09,-.35],dir:[-.8,.18,.35],sc:[1,.50,.23],si:2.95,hs:[.68,.52,.86],hg:[.18,.15,.28],hi:.52,top:[.045,.06,.27],mid:[.44,.16,.54],hor:[1,.31,.18],fog:[.98,.53,.36],ex:1.08,dusk:1,night:.12,mk:.55,cc:[1,.74,.60]},
 {n:'Noche',sd:[-.5,-.35,.4],md:[.3,.5,-.6],dir:[.3,.5,-.6],sc:[.54,.70,1],si:.24,hs:[.14,.22,.50],hg:[.035,.05,.10],hi:.19,top:[.002,.007,.032],mid:[.011,.024,.095],hor:[.04,.085,.185],fog:[.05,.085,.175],ex:1.10,dusk:0,night:1,mk:1,cc:[.22,.28,.45]},
 {n:'Amanecer',sd:[.8,.13,.35],md:[-.8,.1,-.35],dir:[.8,.2,.35],sc:[1,.66,.48],si:2.55,hs:[.64,.68,.96],hg:[.21,.20,.31],hi:.54,top:[.09,.15,.46],mid:[.54,.31,.68],hor:[1,.50,.44],fog:[.98,.69,.62],ex:1.06,dusk:1,night:.26,mk:.6,cc:[1,.82,.78]}];
// v25: ciclo de día automático. TM.mode 0 = Automático (el día avanza solo), 1-4 = fase fija elegida a mano.
// HOLD = segundos que se mantiene cada fase (mediodía, atardecer, noche, amanecer); entre fases el cielo se funde durante 45 s.
let tod=0,PC=null,trF=null,trT=1,trD=3.2;const TM={mode:0,timer:0},HOLD=[150,50,100,50],TNAMES=['Automático','Mediodía','Atardecer','Noche','Amanecer'];const SD=new THREE.Vector3(),MD=new THREE.Vector3(),SKY={ov:0};
const cp_=p=>{const o={};for(const k in p){const v=p[k];o[k]=Array.isArray(v)?v.slice():v}return o};
const _scTmp=[0,0,0];
function lerpP(o,a,b,e){for(const k in b){const x=a[k],y=b[k];if(typeof y==='number')o[k]=x+(y-x)*e;else if(Array.isArray(y)){const t=o[k];if(Array.isArray(t)&&t.length===y.length){for(let i=0;i<y.length;i++)t[i]=x[i]+(y[i]-x[i])*e}else o[k]=y.map((v,i)=>x[i]+(v-x[i])*e)}else o[k]=y}}
function skyStep(dt){if(!scene.background)scene.background=new THREE.Color();if(TM.mode===0){TM.timer-=dt;if(TM.timer<=0)setTod((tod+1)%P.length,true)} if(trT<1){trT=Math.min(1,trT+dt/trD);lerpP(PC,trF,P[tod],trT*trT*(3-2*trT))}
 if(!sun.userData.d)sun.userData.d=new THREE.Vector3();sun.userData.d.set(PC.dir[0],PC.dir[1],PC.dir[2]).normalize();
 const subOn=typeof PR!=='undefined'&&PR.on;
 if(!uw&&!subOn)scene.background.setRGB(PC.fog[0],PC.fog[1],PC.fog[2]).convertSRGBToLinear();return PC}
const SCP={top:[.15,.10,.26],mid:[.31,.40,.33],hor:[.62,.68,.42]};// paleta supercélula: violeta profundo / gris verdoso / resplandor amarillo-verde
function scMix(a,k,nl,c,out){const o=out||[0,0,0];o[0]=a[0]+(c[0]*nl-a[0])*k;o[1]=a[1]+(c[1]*nl-a[1])*k;o[2]=a[2]+(c[2]*nl-a[2])*k;return o}
function skyFrame(dt,tt){const u=sky.material.uniforms,p=PC;SD.set(p.sd[0],p.sd[1],p.sd[2]).normalize();MD.set(p.md[0],p.md[1],p.md[2]).normalize();
 u.uSun.value.copy(SD);u.uMoon.value.copy(MD);{const k=Math.min(1,(SKY.sc||0)*1.05),nl=1-p.night*.82,t=k>.001?scMix(p.top,k,nl,SCP.top,_scTmp):p.top;u.uTop.value.set(t[0],t[1],t[2]);const m=k>.001?scMix(p.mid,k,nl,SCP.mid,_scTmp):p.mid;u.uMid.value.set(m[0],m[1],m[2]);const h=k>.001?scMix(p.hor,k,nl,SCP.hor,_scTmp):p.hor;u.uHor.value.set(h[0],h[1],h[2])}u.uSc.value.set(p.sc[0],p.sc[1],p.sc[2]);u.uDusk.value=p.dusk;u.uNight.value=p.night;u.uMoonK.value=p.mk;u.uOv.value=SKY.ov;u.uCs.value=SKY.sc||0;if(u.uFlash){const wxSt=(typeof WX!=='undefined'&&WX&&WX.st)||null;u.uFlash.value=wxSt?(wxSt.cloudFlash||wxSt.flash||0):0;if(u.uFlashDir&&wxSt&&wxSt.flashDir)u.uFlashDir.value.set(wxSt.flashDir[0],wxSt.flashDir[1],wxSt.flashDir[2]).normalize()}if(WIN.upd&&PERF.win>=3){WIN.upd(p,tt);PERF.win=0}u.uTime.value=tt;
 if(typeof spU!=='undefined'&&spU){if(spU.uSunDir)spU.uSunDir.value.copy(SD);if(spU.uSunCol)spU.uSunCol.value.setRGB(p.sc[0],p.sc[1],p.sc[2]).convertSRGBToLinear();if(spU.uNight)spU.uNight.value=p.night}
 const su=stars.material.uniforms;stars.position.copy(cam.position);su.uT.value=tt;su.uD.value=R.getPixelRatio();su.uA.value=Math.min(1,p.night*1.25)*Math.max(0,1-SKY.ov*1.8-(SKY.sc||0)*.9);
 for(const c of clouds){const k=c.userData;k.az+=dt*k.sp;const ce=Math.cos(k.el),sx=Math.sin(k.az)*ce,sy=Math.sin(k.el),sz=Math.cos(k.az)*ce;c.position.set(cam.position.x+sx*1800,cam.position.y+sy*1800,cam.position.z+sz*1800);
  const sunDot=sx*SD.x+sy*SD.y+sz*SD.z,lf=Math.pow(Math.max(0,sunDot),1.35),dk=p.dusk;const shadow=Math.max(.42,Math.min(1.18,.62+lf*.7-dk*.12+Math.max(-sunDot,0)*.08)),warm=dk*(.12+lf*.22);c.material.color.setRGB(shadow+warm,shadow*.985+warm*.3,shadow*.98+lf*.05).multiply(cloudMat.color);c.material.opacity=Math.min(1,cloudMat.opacity*k.k)}}
function setTod(i,slow){if(!scene.background)scene.background=new THREE.Color();if(uw&&!slow)setUW(false);tod=i%P.length;trD=slow?45:3.2;TM.timer=trD+HOLD[tod];if(!PC){PC=cp_(P[tod]);trT=1}else{trF=cp_(PC);trT=0}if(!sun.userData.d)sun.userData.d=new THREE.Vector3();sun.userData.d.set(PC.dir[0],PC.dir[1],PC.dir[2]).normalize();if(typeof S!=='undefined'&&S&&S.on)showMsg(P[tod].n)}
// H / botón Hora: recorre Automático → Mediodía → Atardecer → Noche → Amanecer. Elegir una fase la deja fija; Automático reanuda el ciclo.
function todCycle(){TM.mode=(TM.mode+1)%TNAMES.length;if(TM.mode===0){TM.timer=Math.max(15,HOLD[tod]*.6);showMsg('Hora: Automático (el día avanza solo)')}else{setTod(TM.mode-1);showMsg('Hora: '+TNAMES[TM.mode]+' (fija)')}}
let uw=false;const UWC=lin(.07,.42,.5),uwF=new THREE.Color(),uwB=new THREE.Color();
function setUW(v){if(v===uw)return;uw=v;$('uwv').style.display=v?'block':'none';
 const subOn=typeof PR!=='undefined'&&PR.on;
 if(v){uwF.copy(scene.fog.color);uwB.copy(scene.background);scene.fog.color.copy(UWC);scene.background.copy(UWC);scene.fog.density=.035}
 else if(!subOn){
  scene.fog.color.copy(uwF);
  if(PC)scene.background.setRGB(PC.fog[0],PC.fog[1],PC.fog[2]).convertSRGBToLinear();else scene.background.copy(uwB);
  const wx=(typeof WX!=='undefined'&&WX.st)||null;
  scene.fog.density=(wx&&typeof QS!=='undefined'&&QS[qi])?QS[qi].fog*(1+(wx.rain||0)*1.6+(wx.fog||0)*10+(wx.sc||0)*1.1):.0012;
 }
 cam.far=v?160:2600;cam.updateProjectionMatrix();
 if(!subOn){sky.visible=sunSpr.visible=!v;for(const c of clouds)c.visible=!v;stars.visible=!v&&!!PC&&PC.night>.02}}
let __litDisposed=false;if(typeof window!=='undefined'&&typeof window.__boisRegisterDisposable==='function')window.__boisRegisterDisposable(()=>{if(__litDisposed)return;__litDisposed=true;for(const o of [hemi,sun,sun.target,forestMood]){try{typeof scene!=='undefined'&&scene&&scene.remove?.(o)}catch(_){}}try{sun.shadow?.map?.dispose?.()}catch(_){}try{dustGeo.dispose?.()}catch(_){}try{dustMat.dispose?.()}catch(_){}try{__boisEnv.mats.clear()}catch(_){}});
