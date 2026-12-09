import test from 'node:test';
import assert from 'node:assert/strict';
import profilerApi from '../js/37d-resource-profiler.js';

class Disposable { constructor(name=''){this.name=name;this.uuid=name||Math.random().toString(36)} dispose(){this.disposed=(this.disposed||0)+1} }
function fixture(){
 class Geometry extends Disposable {}
 class Material extends Disposable { constructor(name){super(name);this.isMaterial=true} }
 class Texture extends Disposable { constructor(name){super(name);this.isTexture=true} }
 class RenderTarget extends Disposable {}
 class Object3D {constructor(){this.children=[]} add(...items){this.children.push(...items);return this} remove(...items){this.children=this.children.filter(x=>!items.includes(x));return this}}
 class Mesh extends Object3D {constructor(name,geometry,material,visible=true){super();this.name=name;this.type='Mesh';this.isMesh=true;this.geometry=geometry;this.material=material;this.visible=visible}}
 class Scene extends Object3D {constructor(children=[]){super();this.isScene=true;this.type='Scene';this.children=children}}
 const texture=new Texture('lake-map'),geo=new Geometry('shared-geo'),mat=new Material('water-mat');mat.map=texture;
 const root=new Mesh('Lake',geo,mat);root.add(new Mesh('Hidden boat',geo,mat,false));
 const pool=new Mesh('Poolrooms',new Geometry('pool-geo'),new Material('pool-mat'));const poolScene=new Scene([pool]);
 const renderer={info:{memory:{geometries:2,textures:1},programs:[{},{}],render:{calls:12,triangles:500,points:2,lines:4}}};
 const THREE={Object3D,BufferGeometry:Geometry,Material,Texture,WebGLRenderTarget:RenderTarget};
 let t=1000;
 const p=profilerApi.create({THREE,getScene:()=>new Scene([root]),getScenes:()=>[{name:'world',scene:new Scene([root])},{name:'poolrooms',scene:poolScene}],getRenderer:()=>renderer,now:()=>t});
 return {p,geo,mat,texture,renderer,poolScene,Mesh,Geometry,Material,advance(ms){t+=ms}};
}
test('snapshot cuenta objetos y recursos únicos, no referencias repetidas',()=>{
 const {p}=fixture(),s=p.snapshot();
 assert.equal(s.sceneCount,2);assert.deepEqual(s.sceneNames,['world','poolrooms']);assert.equal(s.objects,3);assert.equal(s.meshes,3);assert.equal(s.visibleObjects,2);assert.equal(s.hiddenObjects,1);
 assert.equal(s.uniqueGeometries,2);assert.equal(s.uniqueMaterials,2);assert.equal(s.uniqueTextures,1);
 assert.equal(s.owners[0].name,'world:Lake');assert.equal(s.owners[0].objects,2);
 assert.equal(s.renderer.programs,2);assert.equal(s.renderer.triangles,500);
});
test('sample calcula deltas entre dos instantáneas',()=>{
 const {p,advance}=fixture();const a=p.sample();advance(500);
 const b=p.sample();assert.equal(b.intervalMs,500);assert.equal(b.delta.objects,0);
 assert.equal(b.delta.geometries,0);assert.equal(b.delta.disposedGeometry,0);
});
test('instrumenta dispose y no duplica el conteo por llamadas repetidas',()=>{
 const {p,geo,mat,texture}=fixture();p.install();
 geo.dispose();geo.dispose();mat.dispose();texture.dispose();
 const c=p.getDisposeCounts();assert.equal(c.geometry,1);assert.equal(c.material,1);assert.equal(c.texture,1);
 const ev=p.getDisposeEvents();assert.equal(ev.length,3);
});
test('registra cambios en recursos liberados entre muestras',()=>{
 const {p,geo,advance}=fixture();p.install();p.sample();geo.dispose();advance(2000);
 const s=p.sample();assert.equal(s.delta.disposedGeometry,1);
});
test('tolera escenas y renderizadores ausentes',()=>{
 const p=profilerApi.create({getScene:()=>null,getRenderer:()=>null});
 const s=p.snapshot();assert.equal(s.objects,0);assert.equal(s.uniqueGeometries,0);assert.equal(s.renderer.geometries,undefined);
});

test('registra altas y bajas de raíces de escena con pila de origen',()=>{
 const {p,poolScene,Mesh,Geometry,Material}=fixture();p.install();const added=new Mesh('temporary',new Geometry('temp-geo'),new Material('temp-mat'));poolScene.add(added);poolScene.remove(added);
 const events=p.getSceneEvents();assert.deepEqual(events.map(e=>e.action),['add','remove']);assert.equal(events[0].name,'temporary');assert.match(events[0].stack,/bois_resource_profiler/);
});

test('reset limpia contadores y eventos entre sesiones',()=>{
 const {p,geo,poolScene,Mesh,Geometry,Material}=fixture();p.install();geo.dispose();poolScene.add(new Mesh('added',new Geometry('g'),new Material('m')));assert.equal(p.getDisposeCounts().geometry,1);assert.equal(p.getSceneEvents().length,1);p.reset();assert.equal(p.getDisposeCounts().geometry,0);assert.equal(p.getDisposeEvents().length,0);assert.equal(p.getSceneEvents().length,0);geo.dispose();assert.equal(p.getDisposeCounts().geometry,1);
});

test('getRenderStats sobrescribe llamadas/triángulos cuando DoF usa pase intermedio',()=>{
 const {p}=fixture();
 const custom=profilerApi.create({
  getScene:()=>p.snapshot&&null,
  getRenderer:()=>({info:{memory:{geometries:10,textures:4},programs:[{}],render:{calls:1,triangles:2,points:0,lines:0}}}),
  getRenderStats:()=>({calls:85,triangles:42000,points:0,lines:0})
 });
 const s=custom.snapshot();
 assert.equal(s.renderer.calls,85);
 assert.equal(s.renderer.triangles,42000);
});

test('WebGLRenderTarget.dispose no lee la propiedad obsoleta .type',()=>{
 let typeRead=false;
 class BaseTarget{
  constructor(name=''){this.name=name;this.uuid='rt-1';this.isWebGLRenderTarget=true}
  get type(){typeRead=true;return 1009}
  dispose(){}
 }
 const p=profilerApi.create({THREE:{WebGLRenderTarget:BaseTarget}});
 p.install();
 const rt=new BaseTarget();
 rt.dispose();
 assert.equal(typeRead,false);
 assert.equal(p.getDisposeCounts().target,1);
 assert.equal(p.getDisposeEvents()[0].name,'WebGLRenderTarget');
});

