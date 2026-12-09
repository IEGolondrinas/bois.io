/* BOIS.IO v191 · 37-boot.js — Pantalla de arranque y primer frame() */
// El arranque solo se declara exitoso después de que el primer frame haya dibujado sin lanzar errores.
// Si falla, se detiene el RAF que frame() ya pudo haber programado y se muestra el panel de error.
if(window.__boisBootFailed){
 window.__boisStopFrameLoop=true;
 typeof __cancelFrameSchedule==='function'&&__cancelFrameSchedule();
}else{
 try{
  frame();
  if(!window.__boisBootFailed){
   window.__boisBootReady=true;
   const go=$('go');
   if(go){
    go.disabled=false;
    go.textContent='Explorar la isla';
   }
   if($('ld'))$('ld').style.display='none';
   setTimeout(async()=>{
    try{
     if(typeof PR!=='undefined'&&PR&&PR.preload)await PR.preload({priority:false});
    }catch(e){
     window.__boisPoolPreloadError=String(e&&e.message||e);
     console.warn('Poolrooms preload:',e);
    }
    window.__boisPoolPreloadReady=true;
   },600);
  }else{window.__boisStopFrameLoop=true;typeof __cancelFrameSchedule==='function'&&__cancelFrameSchedule();}
 }catch(e){
  window.__boisStopFrameLoop=true;
  typeof __cancelFrameSchedule==='function'&&__cancelFrameSchedule();
  reportBootFailure(e);
 }
}
(()=>{
 const screen=document.getElementById('bootScreen'),bar=document.getElementById('bootProgress'),
       pct=document.getElementById('bootPercent'),stage=document.getElementById('bootStage');
 if(!screen||!bar||!pct)return;
 if(window.__boisBootFailed)return;
 const stages=[['Preparando la isla',22],['Mirando el horizonte',48],['Despertando el bosque',74],['Afinando la atmósfera',92],['Todo está listo',100]];
 let n=0;
 const step=()=>{
  if(window.__boisBootFailed)return;
  const [label,target]=stages[n++];
  if(stage)stage.textContent=label;
  bar.style.width=target+'%';pct.textContent=target+'%';
  if(n<stages.length){setTimeout(step,45);return}
  setTimeout(()=>{if(window.__boisBootFailed)return;screen.classList.add('done');setTimeout(()=>screen.remove(),480)},160);
 };
 requestAnimationFrame(()=>requestAnimationFrame(step));
})();

