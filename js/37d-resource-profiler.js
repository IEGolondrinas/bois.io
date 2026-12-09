/* BOIS.IO · 37d-resource-profiler.js
   Diagnóstico de recursos Three.js. Solo lectura del grafo de escena; no altera ni libera recursos.
   Los contadores de renderer.info son conteos, no memoria física de GPU.
*/
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.BOIS_RESOURCE_PROFILER=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const WRAPPED=typeof Symbol==='function'?Symbol.for('bois.telemetry.dispose.wrapped'):'__boisTelDisposeWrapped';
 const ADD_WRAPPED=typeof Symbol==='function'?Symbol.for('bois.telemetry.scene.add'):'__boisTelSceneAdd';
 const REMOVE_WRAPPED=typeof Symbol==='function'?Symbol.for('bois.telemetry.scene.remove'):'__boisTelSceneRemove';
 function safeName(o){
  if(!o)return 'sin nombre';
  if(o.isWebGLRenderTarget||(o.constructor&&o.constructor.name==='WebGLRenderTarget')){
   return String(o.name||'WebGLRenderTarget').slice(0,80);
  }
  return String(o.name||o.type||o.constructor&&o.constructor.name||'sin nombre').slice(0,80);
 }
 function ownerName(o){return o&&o.name?String(o.name).slice(0,70):safeName(o)+'#'+String(o&&o.uuid||'').slice(0,8)}
 function stackHint(){return (new Error().stack||'').split('\n').slice(3,8).map(line=>{const m=line.match(/([^/\\\s():]+\.(?:js|mjs|html):\d+:\d+)/i);return m?m[1]:line.slice(0,140)}).join('\n')}
 function create(env){
  env=env||{};
  const getThree=env.getThree||(()=>env.THREE);
  const getScene=env.getScene||(()=>env.scene);
  const getScenes=env.getScenes||(()=>{const s=getScene();return s?[{name:'principal',scene:s}]:[]});
  const getRenderer=env.getRenderer||(()=>env.renderer);
  const now=env.now||(()=>Date.now());
  const ids=new WeakMap();let disposed=new WeakSet();
  let nextId=1,last=null,lastAt=0;
  const dispose={geometry:0,material:0,texture:0,target:0,other:0,events:[]};
  const sceneEvents=[];
  let installed=false;
  function id(o){if(!o||typeof o!=='object')return String(o);let v=ids.get(o);if(!v){v=o.uuid||('r'+nextId++);ids.set(o,v)}return v}
  function wrap(proto,key,kind){
   if(!proto||typeof proto.dispose!=='function'||proto[WRAPPED])return;
   const original=proto.dispose;
   function wrapped(){
    if(!disposed.has(this)){
     disposed.add(this);dispose[kind]=(dispose[kind]||0)+1;
     if(dispose.events.length<80)dispose.events.push({at:now(),kind,id:id(this),name:safeName(this),stack:stackHint()});
    }
    return original.apply(this,arguments);
   }
   try{Object.defineProperty(proto,WRAPPED,{value:true,configurable:false});proto.dispose=wrapped}catch(_){}
  }
  function wrapSceneMethod(proto,method,marker,action){
   if(!proto||typeof proto[method]!=='function'||proto[marker])return;
   const original=proto[method];
   function wrapped(){
    if(this&&this.isScene&&sceneEvents.length<160){
     for(const o of arguments){if(!o||typeof o!=='object')continue;sceneEvents.push({at:now(),action,name:safeName(o),type:o.type||o.constructor&&o.constructor.name,stack:stackHint()})}
    }
    return original.apply(this,arguments);
   }
   try{Object.defineProperty(proto,marker,{value:true,configurable:false});proto[method]=wrapped}catch(_){}
  }
  function install(){
   if(installed)return;installed=true;
   const THREE=getThree();if(!THREE)return;
   wrap(THREE.BufferGeometry&&THREE.BufferGeometry.prototype,'dispose','geometry');
   wrap(THREE.Material&&THREE.Material.prototype,'dispose','material');
   wrap(THREE.Texture&&THREE.Texture.prototype,'dispose','texture');
   wrap(THREE.WebGLRenderTarget&&THREE.WebGLRenderTarget.prototype,'dispose','target');
   wrapSceneMethod(THREE.Object3D&&THREE.Object3D.prototype,'add',ADD_WRAPPED,'add');
   wrapSceneMethod(THREE.Object3D&&THREE.Object3D.prototype,'remove',REMOVE_WRAPPED,'remove');
  }
  function textureWalk(value,out,seen,depth){
   if(!value||depth>3)return;
   if(typeof value!=='object')return;
   if(value.isTexture){out.add(value);return}
   if(seen.has(value))return;seen.add(value);
   if(Array.isArray(value)){for(const v of value)textureWalk(v,out,seen,depth+1);return}
   if(value.value!==undefined&&Object.keys(value).length<=4){textureWalk(value.value,out,seen,depth+1);return}
   if(depth>0&&value.isMaterial)return;
   for(const k of Object.keys(value)){
    if(k==='parent'||k==='children'||k==='image'||k==='source')continue;
    const v=value[k];
    if(v&&typeof v==='object')textureWalk(v,out,seen,depth+1);
   }
  }
  function snapshot(){
   install();
   const scene=getScene(),renderer=getRenderer();
   const objects=new Set(),geometries=new Set(),materials=new Set(),textures=new Set();
   const owners={};let visibleObjects=0,hiddenObjects=0,meshes=0,instanced=0,skinned=0,lights=0;
   const sceneList=[];try{for(const entry of getScenes()||[]){const s=entry&&entry.scene?entry.scene:entry;if(s&&Array.isArray(s.children)&&!sceneList.some(x=>x.scene===s))sceneList.push({name:entry&&entry.scene?String(entry.name||'escena'):safeName(s),scene:s})}}catch(_){}
   const roots=sceneList;
   function walk(o,owner,visible){
    if(!o||objects.has(o))return;
    objects.add(o);
    const own=owner||safeName(o);
    const isVisible=visible&&o.visible!==false;
    if(isVisible)visibleObjects++;else hiddenObjects++;
    if(o.isMesh||o.isLine||o.isPoints){meshes++;if(o.isInstancedMesh)instanced++;if(o.isSkinnedMesh)skinned++}
    if(o.isLight)lights++;
    let row=owners[own];if(!row)row=owners[own]={objects:0,visible:0,meshes:0,geometries:new Set(),materials:new Set(),textures:new Set()};
    row.objects++;if(isVisible)row.visible++;if(o.isMesh||o.isLine||o.isPoints)row.meshes++;
    if(o.geometry){geometries.add(o.geometry);row.geometries.add(o.geometry)}
    const mats=Array.isArray(o.material)?o.material:(o.material?[o.material]:[]);
    for(const m of mats){if(!m)continue;materials.add(m);row.materials.add(m);
     const tx=new Set();textureWalk(m,tx,new Set(),0);for(const t of tx){textures.add(t);row.textures.add(t)}}
    if(o.children)for(const c of o.children)walk(c,own,isVisible);
   }
   for(const entry of roots)for(const child of entry.scene.children)walk(child,entry.name+':'+ownerName(child),true);
   const ownerRows=Object.keys(owners).map(name=>{const r=owners[name];return{name,objects:r.objects,visible:r.visible,meshes:r.meshes,geometries:r.geometries.size,materials:r.materials.size,textures:r.textures.size}}).sort((a,b)=>b.objects-a.objects).slice(0,24);
   let info={};
   try{const i=renderer&&renderer.info||{};const extra=typeof env.getRenderStats==='function'?env.getRenderStats():null;const r=extra||i.render||{};info={geometries:i.memory&&i.memory.geometries,textures:i.memory&&i.memory.textures,programs:Array.isArray(i.programs)?i.programs.length:null,calls:r.calls,triangles:r.triangles,points:r.points,lines:r.lines}}catch(_){}
   return {at:now(),sceneCount:sceneList.length,sceneNames:sceneList.map(x=>x.name),objects:objects.size,visibleObjects,hiddenObjects,meshes,instanced,skinned,lights,uniqueGeometries:geometries.size,uniqueMaterials:materials.size,uniqueTextures:textures.size,renderer:info,owners:ownerRows,dispose:{geometry:dispose.geometry,material:dispose.material,texture:dispose.texture,target:dispose.target,other:dispose.other}};
  }
  function sample(){
   const started=now(),current=snapshot(),scanMs=now()-started,prev=last;
   const delta=prev?{
    objects:current.objects-prev.objects,geometries:current.uniqueGeometries-prev.uniqueGeometries,
    materials:current.uniqueMaterials-prev.uniqueMaterials,textures:current.uniqueTextures-prev.uniqueTextures,
    rendererGeometries:(current.renderer.geometries??0)-(prev.renderer.geometries??0),
    rendererTextures:(current.renderer.textures??0)-(prev.renderer.textures??0),
    disposedGeometry:current.dispose.geometry-prev.dispose.geometry,
    disposedMaterial:current.dispose.material-prev.dispose.material,
    disposedTexture:current.dispose.texture-prev.dispose.texture
   }:null;
   const result={...current,delta,intervalMs:prev?current.at-prev.at:null,scanMs};
   last=current;lastAt=current.at;return result;
  }
  function getDisposeEvents(){return dispose.events.slice()}
  function getSceneEvents(){return sceneEvents.slice()}
  function resetBaseline(){last=null;lastAt=0}
  function reset(){disposed=new WeakSet();for(const k of['geometry','material','texture','target','other'])dispose[k]=0;dispose.events.length=0;sceneEvents.length=0;resetBaseline()}
  return {snapshot,sample,getDisposeEvents,getSceneEvents,resetBaseline,reset,install,get installed(){return installed},getDisposeCounts(){return {...dispose,events:undefined}}};
 }
 return {create};
});
