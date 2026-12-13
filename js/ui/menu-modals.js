(()=>{
 const unsubs=[];
 const listen=(el,ev,fn)=>{if(!el||!el.addEventListener)return;el.addEventListener(ev,fn);unsubs.push(()=>el.removeEventListener?.(ev,fn))};
 const initModals=()=>{
  const layer=document.getElementById('menuModalLayer');
  if(!layer)return;
  const modals=['settingsModal','creditsModal','exitModal'].map(id=>document.getElementById(id));
  let prevFocus=null;
  const openModal=id=>{prevFocus=document.activeElement;if(id==='settingsModal'&&typeof sync==='function')sync();/* v181: refleja cambios hechos en partida (N, U, clima) */modals.forEach(m=>{if(!m)return;const on=m.id===id;m.classList.toggle('open',on);m.setAttribute?.('aria-hidden',String(!on))});layer.classList.add('open');layer.setAttribute?.('aria-hidden','false');const close=layer.querySelector('#'+id+' .modalClose');close&&close.focus()};
  const closeModal=()=>{layer.classList.remove('open');layer.setAttribute?.('aria-hidden','true');modals.forEach(m=>{if(!m)return;m.classList.remove('open');m.setAttribute?.('aria-hidden','true')});window.__boisCancelBackupImport?.();if(prevFocus&&typeof prevFocus.focus==='function'){try{prevFocus.focus()}catch(_){}}prevFocus=null};
  listen(document.getElementById('menuSettings'),'click',()=>openModal('settingsModal'));
  listen(document.getElementById('menuCredits'),'click',()=>openModal('creditsModal'));
  listen(document.getElementById('menuExit'),'click',()=>openModal('exitModal'));
  layer.querySelectorAll('[data-close]').forEach(b=>listen(b,'click',closeModal));
  listen(layer,'click',e=>{if(e.target===layer)closeModal()});
  listen(document,'keydown',e=>{if(e.key==='Escape'&&layer.classList.contains('open')){e.preventDefault();closeModal()}});
  const q=document.getElementById('menuQuality'),grain=document.getElementById('menuGrain'),grainVal=document.getElementById('menuGrainVal'),mb=document.getElementById('menuMotionBlur'),mbVal=document.getElementById('menuMotionBlurVal'),bloom=document.getElementById('menuBloom'),bloomVal=document.getElementById('menuBloomVal'),chrom=document.getElementById('menuChromatic'),chromVal=document.getElementById('menuChromaticVal'),cfilter=document.getElementById('menuColorFilter'),sound=document.getElementById('menuSound'),music=document.getElementById('menuMusic'),nature=document.getElementById('menuNature');
  const sens=document.getElementById('menuSens'),wxs=document.getElementById('menuWeather'),vol=document.getElementById('menuVol'),bob=document.getElementById('menuBob'),invy=document.getElementById('menuInvY');
  const fmtPct=v=>v<=0.005?'Apagado':Math.round(v*100)+'%';
  const sync=()=>{if(sens&&typeof SENS==='number')sens.value=String(SENS);if(vol&&typeof BOIS_OPT==='object')vol.value=String(BOIS_OPT.vol);if(grain&&typeof BOIS_OPT==='object'){const gv=Number.isFinite(BOIS_OPT.grain)?BOIS_OPT.grain:0.25;grain.value=String(gv);if(grainVal)grainVal.textContent=fmtPct(gv)}if(mb&&typeof BOIS_OPT==='object'){const mv=Number.isFinite(BOIS_OPT.motionBlur)?BOIS_OPT.motionBlur:0.35;mb.value=String(mv);if(mbVal)mbVal.textContent=fmtPct(mv)}if(bloom&&typeof BOIS_OPT==='object'){const bv=Number.isFinite(BOIS_OPT.bloom)?BOIS_OPT.bloom:0.45;bloom.value=String(bv);if(bloomVal)bloomVal.textContent=fmtPct(bv)}if(chrom&&typeof BOIS_OPT==='object'){const cv=Number.isFinite(BOIS_OPT.chromatic)?BOIS_OPT.chromatic:0.15;chrom.value=String(cv);if(chromVal)chromVal.textContent=fmtPct(cv)}if(cfilter&&typeof BOIS_OPT==='object'){const fv=Number.isInteger(BOIS_OPT.colorFilter)?BOIS_OPT.colorFilter:0;cfilter.value=String(fv)}if(bob&&typeof BOIS_OPT==='object')bob.textContent=BOIS_OPT.bob?'Activado':'Desactivado';if(invy&&typeof BOIS_OPT==='object')invy.textContent=BOIS_OPT.invY?'Sí':'No';if(q)q.value=String(typeof qi==='number'?qi:2);if(wxs&&typeof WX!=='undefined'&&WX.st)wxs.value=String(WX.st.mode);if(sound)sound.textContent=AU.on?'Activado':'Silenciado';if(music)music.textContent=(window.BOIS_SCORE?window.BOIS_SCORE.on:true)?'Activada':'Silenciada';if(nature)nature.textContent=MU.on?'Activados':'Silenciados'};
  listen(grain,'input',()=>{const v=Number(grain.value);if(Number.isFinite(v)&&typeof BOIS_OPT==='object'){BOIS_OPT.grain=Math.max(0,Math.min(1,v));if(grainVal)grainVal.textContent=fmtPct(BOIS_OPT.grain);window.BOIS_FX?.syncGrain?.();window.__saveBoisCfg?.()}});
  listen(mb,'input',()=>{const v=Number(mb.value);if(Number.isFinite(v)&&typeof BOIS_OPT==='object'){BOIS_OPT.motionBlur=Math.max(0,Math.min(1,v));if(mbVal)mbVal.textContent=fmtPct(BOIS_OPT.motionBlur);window.BOIS_FX?.setMotionBlur?.(BOIS_OPT.motionBlur);window.__saveBoisCfg?.()}});
  listen(bloom,'input',()=>{const v=Number(bloom.value);if(Number.isFinite(v)&&typeof BOIS_OPT==='object'){BOIS_OPT.bloom=Math.max(0,Math.min(1,v));if(bloomVal)bloomVal.textContent=fmtPct(BOIS_OPT.bloom);window.BOIS_FX?.setBloom?.(BOIS_OPT.bloom);window.__saveBoisCfg?.()}});
  listen(chrom,'input',()=>{const v=Number(chrom.value);if(Number.isFinite(v)&&typeof BOIS_OPT==='object'){BOIS_OPT.chromatic=Math.max(0,Math.min(1,v));if(chromVal)chromVal.textContent=fmtPct(BOIS_OPT.chromatic);window.BOIS_FX?.setChromatic?.(BOIS_OPT.chromatic);window.__saveBoisCfg?.()}});
  listen(cfilter,'change',()=>{const v=Number(cfilter.value)|0;if(typeof BOIS_OPT==='object'){BOIS_OPT.colorFilter=Math.max(0,Math.min(4,v));window.BOIS_FX?.setColorFilter?.(BOIS_OPT.colorFilter);window.__saveBoisCfg?.()}});
  listen(vol,'input',()=>{const v=Number(vol.value);if(Number.isFinite(v)&&typeof boisSetVol==='function'){boisSetVol(v);window.__saveBoisCfg?.()}});
  listen(bob,'click',()=>{BOIS_OPT.bob=!BOIS_OPT.bob;sync();window.__saveBoisCfg?.();if(typeof showMsg==='function')showMsg(BOIS_OPT.bob?'Balanceo al caminar activado':'Balanceo al caminar desactivado')});
  listen(invy,'click',()=>{BOIS_OPT.invY=!BOIS_OPT.invY;sync();window.__saveBoisCfg?.();if(typeof showMsg==='function')showMsg(BOIS_OPT.invY?'Eje vertical invertido':'Eje vertical normal')});
  listen(sens,'input',()=>{const v=Number(sens.value);if(Number.isFinite(v)&&v>0){SENS=v;window.__saveBoisCfg?.()}});
  listen(wxs,'change',()=>{if(typeof WX!=='undefined'&&WX.setMode){const m=WX.setMode(Number(wxs.value));if(typeof showMsg==='function')showMsg('Clima: '+WX.names[m]+(m===0?' (cambia solo)':''))}});
  listen(q,'change',()=>{if(typeof setQ==='function'){setQ(Number(q.value),true);window.__saveBoisCfg?.()}});
  listen(sound,'click',()=>{AU.on=!AU.on;sync();window.__saveBoisCfg?.();if(typeof showMsg==='function')showMsg(AU.on?'Sonido activado':'Sonido silenciado')});
  listen(music,'click',()=>{const cur=window.BOIS_SCORE?window.BOIS_SCORE.on:true;if(window.BOIS_SCORE)window.BOIS_SCORE.on=!cur;sync();window.__saveBoisCfg?.();if(typeof showMsg==='function')showMsg(!cur?'Música de fondo activada':'Música de fondo silenciada')});
  listen(nature,'click',()=>{MU.on=!MU.on;sync();window.__saveBoisCfg?.();if(typeof showMsg==='function')showMsg(MU.on?'Sonidos de naturaleza activados':'Sonidos de naturaleza apagados')});
  const resetBtn=document.getElementById('menuResetDefaults');
  let resetArm=false,resetTid=0;
  const disarmReset=()=>{resetArm=false;if(resetTid){clearTimeout(resetTid);resetTid=0}if(resetBtn)resetBtn.textContent='Restablecer'};
  listen(resetBtn,'click',()=>{
    if(!resetArm){
      resetArm=true;
      if(resetBtn)resetBtn.textContent='¿Confirmar?';
      resetTid=setTimeout(disarmReset,3200);
      return;
    }
    disarmReset();
    if(typeof MU==='object'&&MU)MU.on=true;
    if(typeof AU==='object'&&AU)AU.on=true;
    if(window.BOIS_SCORE)window.BOIS_SCORE.on=true;
    if(typeof SENS==='number')SENS=0.0022;
    if(typeof boisSetVol==='function')boisSetVol(1);
    if(typeof BOIS_OPT==='object'&&BOIS_OPT){BOIS_OPT.bob=true;BOIS_OPT.invY=false;BOIS_OPT.grain=0.25;BOIS_OPT.motionBlur=0.35;BOIS_OPT.bloom=0.45;BOIS_OPT.chromatic=0.15;BOIS_OPT.colorFilter=0}
    if(typeof WX!=='undefined'&&WX.setMode)WX.setMode(0);
    if(typeof setQ==='function'){
      const sw=!!window.__boisIsSoftwareGl;
      const defQ=sw?0:((typeof touch!=='undefined'&&touch)||(navigator.hardwareConcurrency||8)<=4?1:2);
      setQ(defQ,false);
    }
    window.BOIS_FX?.syncGrain?.();
    window.BOIS_FX?.setMotionBlur?.(0.35);
    window.BOIS_FX?.setBloom?.(0.45);
    window.BOIS_FX?.setChromatic?.(0.15);
    window.BOIS_FX?.setColorFilter?.(0);
    sync();
    window.__saveBoisCfg?.();
    if(typeof showMsg==='function')showMsg('Ajustes restablecidos a los valores iniciales');
  });
  listen(document.getElementById('confirmExit'),'click',()=>{
    const hint=document.getElementById('exitHint');
    try{window.close()}catch(e){}
    if(hint)hint.textContent='El navegador no permitió cerrar la pestaña automáticamente. Ya puedes cerrarla normalmente. ¡Gracias por jugar!';
  });
  sync();
  unsubs.push(disarmReset);
 };
 listen(window,'load',initModals);
 window.__boisMenuModalsDispose=()=>{while(unsubs.length){try{unsubs.pop()()}catch(_){}}};
 if(typeof window.__boisRegisterDisposable==='function')window.__boisRegisterDisposable(window.__boisMenuModalsDispose);
})();
