/* BOIS.IO · 16-water-life-aurora.js — Ondas, bruma sobre el lago y auroras boreales
   (líneas 1709–1758 de BOIS_IO_v119_Optimizado.html) */
// ---------- v191: las ondas 3D blancas se eliminaron; el shader del agua ya genera oleaje y gotas nativas.
function rpFrame(){}
const msT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
const msA=[];for(let i=0;i<14;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:msT,color:0xcfe3ea,transparent:true,opacity:0,depthWrite:false,fog:false})),a=Math.random()*6.283,r=Math.random()*150,s=70+Math.random()*70;
 sp.userData={x:-15+Math.cos(a)*r,z:-55+Math.sin(a)*r,p:Math.random()*6.28,y:WL+1.2+Math.random()*3};sp.scale.set(s,s*.35,1);sp.renderOrder=1;sp.visible=false;scene.add(sp);msA.push(sp)}
let msV=0,msVis=false;
function msFrame(dt,tt){const st=WX.st||{},rn=st.rain||0,k=Math.max(tod===1?.8:0,tod===3?1:0,(st.aut||0)*.8,st.fog||0)*(1-Math.min(1,rn*1.4)),subOff=uw||(typeof PR!=='undefined'&&PR.on),tg=subOff?0:k;msV+=(tg-msV)*Math.min(1,dt*.3);
 const wantVis=!subOff&&msV>.02;
 if(!wantVis&&!msVis)return;
 msVis=wantVis;
 for(const sp of msA){sp.visible=wantVis;if(!wantVis)continue;const u=sp.userData;sp.position.set(u.x+Math.sin(tt*.03+u.p)*14,u.y+Math.sin(tt*.2+u.p)*.4,u.z+Math.cos(tt*.025+u.p)*10);sp.material.opacity=msV*.22*(.7+.3*Math.sin(tt*.15+u.p))*(tod===2?.35:1)}}
// ---------- v163: aurora boreal ELIMINADA (volvía el cielo nocturno demasiado brillante y teñía el lago de verde).
// Se retiran la cúpula con su shader y el brillo emisivo que le sumaba al agua. aurFrame se conserva porque art() lo llama
// y porque además avanza las ondas de lluvia (rpFrame) y la bruma del lago (msFrame).
function aurFrame(dt,tt){rpFrame(dt,tt);msFrame(dt,tt);
 if(uw||(typeof PR!=='undefined'&&PR.on))return;
 const night=PC?Math.max(0,(PC.night-.12)/.88):0;
 {const wm=water.material;if(wm&&wm.emissive){wm.emissive.setRGB(.03,.16,.2);wm.emissiveIntensity=.1*(1-.65*night)}}}
let __wlaDisposed=false;
if(typeof window!=='undefined'&&typeof window.__boisRegisterDisposable==='function'){
 window.__boisRegisterDisposable(()=>{
  if(__wlaDisposed)return;__wlaDisposed=true;
  for(const sp of msA){try{typeof scene!=='undefined'&&scene&&scene.remove?.(sp);sp.material?.dispose?.()}catch(_){}}
  msA.length=0;
  try{msT.dispose?.()}catch(_){}
 });
}
