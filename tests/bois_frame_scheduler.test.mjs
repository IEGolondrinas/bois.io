import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const ROOT=process.cwd();
const SCHEDULER=require(path.join(ROOT,'js','21a-frame-scheduler.js'));
function fixture(overrides={}){
  let id=1;const timers=new Map(),rafs=new Map(),calls=[];
  const env={isStopped:()=>false,isSoftwareGl:()=>false,getContext:()=>null,now:()=>100,
    setTimeout:(cb,ms)=>{const n=id++;timers.set(n,{cb,ms});calls.push(['timer',n,ms]);return n},
    clearTimeout:n=>{timers.delete(n);calls.push(['clearTimer',n])},
    requestAnimationFrame:cb=>{const n=id++;rafs.set(n,cb);calls.push(['raf',n]);return n},
    cancelAnimationFrame:n=>{rafs.delete(n);calls.push(['cancelRaf',n])}};
  Object.assign(env,overrides);
  return {scheduler:SCHEDULER.create(env),timers,rafs,calls,runNext(){const [n,t]=timers.entries().next().value||[];if(n===undefined)return false;timers.delete(n);t.cb();return true}};
}
function fakeGl(waitStatus=2){
  const sync={},deleted=[];
  return {sync,deleted,gl:{SYNC_GPU_COMMANDS_COMPLETE:1,ALREADY_SIGNALED:2,CONDITION_SATISFIED:3,WAIT_FAILED:4,
    fenceSync:()=>sync,flush:()=>{},clientWaitSync:()=>waitStatus,deleteSync:x=>deleted.push(x)}};
}
test('frame activo usa RAF',()=>{const f=fixture(),cb=()=>{};f.scheduler.schedule(cb,false,false);assert.equal(f.rafs.size,1)});
test('frame inactivo espera 150 ms y request cancela la espera',()=>{const f=fixture(),cb=()=>{};f.scheduler.schedule(cb,false,true);assert.equal([...f.timers.values()][0].ms,150);f.scheduler.request(cb);assert.equal(f.timers.size,0);assert.equal(f.rafs.size,1)});
test('software GL sin fenceSync usa fallback de 80 ms',()=>{const f=fixture({isSoftwareGl:()=>true});f.scheduler.schedule(()=>{},true,false);assert.equal([...f.timers.values()][0].ms,80)});
test('software GL con fence espera la señal y luego programa 80 ms',()=>{const g=fakeGl(),f=fixture({isSoftwareGl:()=>true,getContext:()=>g.gl});const cb=()=>{};f.scheduler.schedule(cb,true,false);f.runNext();assert.deepEqual(g.deleted,[g.sync]);assert.equal([...f.timers.values()][0].ms,80)});
test('detener durante sondeo libera el fence y no programa otro frame',()=>{const g=fakeGl(0);let stop=false;const f=fixture({isSoftwareGl:()=>true,getContext:()=>g.gl,isStopped:()=>stop});f.scheduler.schedule(()=>{},true,false);stop=true;f.runNext();assert.deepEqual(g.deleted,[g.sync]);assert.equal(f.timers.size,0)});
test('cancelar durante sondeo libera inmediatamente el fence',()=>{const g=fakeGl(0),f=fixture({isSoftwareGl:()=>true,getContext:()=>g.gl});f.scheduler.schedule(()=>{},true,false);assert.equal(f.timers.size,1);f.scheduler.cancel();assert.deepEqual(g.deleted,[g.sync]);assert.equal(f.timers.size,0)});
test('solicitar un frame anticipado libera el fence pendiente',()=>{const g=fakeGl(0),f=fixture({isSoftwareGl:()=>true,getContext:()=>g.gl}),cb=()=>{};f.scheduler.schedule(cb,true,false);f.scheduler.request(cb);assert.deepEqual(g.deleted,[g.sync]);assert.equal(f.timers.size,0);assert.equal(f.rafs.size,1)});
test('cancel limpia las solicitudes RAF y temporizadores pendientes',()=>{const f=fixture();f.scheduler.schedule(()=>{},false,false);f.scheduler.schedule(()=>{},false,true);f.scheduler.cancel();assert.equal(f.rafs.size,0);assert.equal(f.timers.size,0)});
test('la integración carga el adaptador antes del bucle y conserva los puentes',()=>{const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8'),main=fs.readFileSync(path.join(ROOT,'js','21-main-loop-config.js'),'utf8');assert.match(html,/21a-frame-scheduler\.js[\s\S]*21-main-loop-config\.js/);assert.match(main,/BOIS_FRAME_SCHEDULER\.create/);assert.match(main,/__boisFrameScheduler\.started\(\)/);assert.match(main,/window\.__boisRequestFrame=\(\)=>__boisFrameScheduler\.request\(frame\)/)});
