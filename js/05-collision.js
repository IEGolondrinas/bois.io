/* BOIS.IO · 05-collision.js — Rejilla de colisión, ground(), blocked()
   (líneas 610–645 de BOIS_IO_v119_Optimizado.html) */
// ---------- collision grid
const CS=8,cells=new Map(),T=[],N3=[];let nt=0;
for(const sub of solid)for(let t=0;t<sub.length;t+=3){
 const a=sub[t]*3,b=sub[t+1]*3,c=sub[t+2]*3;
 const ax=pos[a],ay=pos[a+1],az=pos[a+2],bx=pos[b],by=pos[b+1],bz=pos[b+2],cx=pos[c],cy=pos[c+1],cz=pos[c+2];
 let nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay),ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az),nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
 const l=Math.hypot(nx,ny,nz);if(l<1e-9)continue;nx/=l;ny/=l;nz/=l;
 const x0=Math.min(ax,bx,cx)-.5,x1=Math.max(ax,bx,cx)+.5,z0=Math.min(az,bz,cz)-.5,z1=Math.max(az,bz,cz)+.5;
 const i0=Math.floor(x0/CS),i1=Math.floor(x1/CS),j0=Math.floor(z0/CS),j1=Math.floor(z1/CS);
 if((i1-i0+1)*(j1-j0+1)>300)continue;
 T.push(ax,ay,az,bx,by,bz,cx,cy,cz);N3.push(nx,ny,nz);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=i*4096+j;let L=cells.get(k);if(!L){L=[];cells.set(k,L)}L.push(nt)}
 nt++}
const TA=new Float32Array(T),NA=new Float32Array(N3);
function dsq(px,py,pz,o){const ax=TA[o],ay=TA[o+1],az=TA[o+2],bx=TA[o+3],by=TA[o+4],bz=TA[o+5],cx=TA[o+6],cy=TA[o+7],cz=TA[o+8];
 const abx=bx-ax,aby=by-ay,abz=bz-az,acx=cx-ax,acy=cy-ay,acz=cz-az,apx=px-ax,apy=py-ay,apz=pz-az;
 const d1=abx*apx+aby*apy+abz*apz,d2=acx*apx+acy*apy+acz*apz;let u,v;
 if(d1<=0&&d2<=0){u=0;v=0}else{const bpx=px-bx,bpy=py-by,bpz=pz-bz,d3=abx*bpx+aby*bpy+abz*bpz,d4=acx*bpx+acy*bpy+acz*bpz;
 if(d3>=0&&d4<=d3){u=1;v=0}else{const vc=d1*d4-d3*d2;
 if(vc<=0&&d1>=0&&d3<=0){v=0;u=d1/(d1-d3)}else{const cpx=px-cx,cpy=py-cy,cpz=pz-cz,d5=abx*cpx+aby*cpy+abz*cpz,d6=acx*cpx+acy*cpy+acz*cpz;
 if(d6>=0&&d5<=d6){u=0;v=1}else{const vb=d5*d2-d1*d6;
 if(vb<=0&&d2>=0&&d6<=0){u=0;v=d2/(d2-d6)}else{const va=d3*d6-d5*d4;
 if(va<=0&&(d4-d3)>=0&&(d5-d6)>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));u=1-w;v=w}else{const den=1/(va+vb+vc);u=vb*den;v=vc*den}}}}}}
 const qx=ax+abx*u+acx*v-px,qy=ay+aby*u+acy*v-py,qz=az+abz*u+acz*v-pz;return qx*qx+qy*qy+qz*qz}
const WALK_BOXES=[],BLOCK_BOXES=[];
function addWalkBox(x0,x1,yMin,yTop,z0,z1,tag){
 if(!Number.isFinite(x0)||!Number.isFinite(x1)||!Number.isFinite(yMin)||!Number.isFinite(yTop)||!Number.isFinite(z0)||!Number.isFinite(z1))return;
 const entry={x0:Math.min(x0,x1),x1:Math.max(x0,x1),yMin:Math.min(yMin,yTop),yTop:Math.max(yMin,yTop),z0:Math.min(z0,z1),z1:Math.max(z0,z1),tag:tag||null};
 if(tag){
  const prev=WALK_BOXES.findIndex(e=>e.tag===tag);
  if(prev>=0){WALK_BOXES[prev]=entry;return}
 }
 WALK_BOXES.push(entry);
}
function addBlockBox(x0,x1,y0,y1,z0,z1,tag){
 if(!Number.isFinite(x0)||!Number.isFinite(x1)||!Number.isFinite(y0)||!Number.isFinite(y1)||!Number.isFinite(z0)||!Number.isFinite(z1))return;
 const entry={x0:Math.min(x0,x1),x1:Math.max(x0,x1),y0:Math.min(y0,y1),y1:Math.max(y0,y1),z0:Math.min(z0,z1),z1:Math.max(z0,z1),tag:tag||null};
 if(tag){
  const prev=BLOCK_BOXES.findIndex(e=>e.tag===tag);
  if(prev>=0){BLOCK_BOXES[prev]=entry;return}
 }
 BLOCK_BOXES.push(entry);
}
if(typeof window!=='undefined'){
 window.__boisAddWalkBox=addWalkBox;
 window.__boisAddBlockBox=addBlockBox;
}
function ground(x,z,fy){let best=hAt(x,z);
 for(let i=0;i<WALK_BOXES.length;i++){const w=WALK_BOXES[i];if(x>=w.x0&&x<=w.x1&&z>=w.z0&&z<=w.z1&&w.yTop<=fy+.7&&w.yTop>best&&fy>=w.yMin-.35)best=w.yTop}
 const L=cells.get(Math.floor(x/CS)*4096+Math.floor(z/CS));if(!L)return best;
 for(const t of L){const ny=NA[t*3+1];if(Math.abs(ny)<.4)continue;const o=t*9;
  const ax=TA[o],az=TA[o+2],bx=TA[o+3],bz=TA[o+5],cx=TA[o+6],cz=TA[o+8];
  const d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-9)continue;
  const l1=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,l2=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d,l3=1-l1-l2;
  if(l1<-.001||l2<-.001||l3<-.001)continue;
  const y=l1*TA[o+1]+l2*TA[o+4]+l3*TA[o+7];if(y<=fy+.7&&y>best)best=y}
 return best}
const BH=[.65,1.05,1.42],BH_CROUCH=[.5,.8];
const TRUNK_COLS=[],EXTRA_TRUNK_COLS=[],tCells=new Map();
const TREE_TRUNK_SPECS=[
 {r:.27,h:3.6}, // 0: pino
 {r:.33,h:2.7}, // 1: roble
 {r:.21,h:3.6}, // 2: abedul
 {r:.22,h:3.5}, // 3: ciprés
 {r:.29,h:2.6}  // 4: cerezo
];
function __indexTrunk(idx,c){
 const pad=c.r+.5;
 const i0=Math.floor((c.x-pad)/CS),i1=Math.floor((c.x+pad)/CS);
 const j0=Math.floor((c.z-pad)/CS),j1=Math.floor((c.z+pad)/CS);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
  const k=i*4096+j;let L=tCells.get(k);if(!L){L=[];tCells.set(k,L)}L.push(idx);
 }
}
function addTreeCol(x,z,r,y0,y1,tag){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!(r>0))return;
 const entry={x,z,r,y0,y1,tag:tag||null};
 if(tag){
  const prev=EXTRA_TRUNK_COLS.findIndex(e=>e.tag===tag);
  if(prev>=0)EXTRA_TRUNK_COLS[prev]=entry;else EXTRA_TRUNK_COLS.push(entry);
  if(typeof syncTreeCols==='function')syncTreeCols();
  return;
 }
 const idx=TRUNK_COLS.length;TRUNK_COLS.push(entry);__indexTrunk(idx,entry);
}
function syncTreeCols(){
 TRUNK_COLS.length=0;tCells.clear();
 if(typeof treeChunks!=='undefined'&&Array.isArray(treeChunks)){
  for(let ci=0;ci<treeChunks.length;ci++){
   const tc=treeChunks[ci],im=tc&&tc.m;
   if(!im||!im.instanceMatrix||!im.instanceMatrix.array)continue;
   const arr=im.instanceMatrix.array;
   const cnt=Math.min(im.count|0,Math.floor(arr.length/16));
   const sp=(typeof tc.sp==='number'?tc.sp:(im.geometry&&im.geometry.userData&&typeof im.geometry.userData.__treeSp==='number'?im.geometry.userData.__treeSp:1));
   const spec=TREE_TRUNK_SPECS[sp]||TREE_TRUNK_SPECS[1];
   for(let i=0;i<cnt;i++){
    const o=i*16;
    const sx=Math.hypot(arr[o],arr[o+1],arr[o+2]);
    const sy=Math.hypot(arr[o+4],arr[o+5],arr[o+6]);
    if(sx<0.05||sy<0.05)continue;
    const tx=arr[o+12],ty=arr[o+13],tz=arr[o+14];
    const c={x:tx,z:tz,r:spec.r*sx,y0:ty-.30,y1:ty+spec.h*sy,tag:null};
    const idx=TRUNK_COLS.length;TRUNK_COLS.push(c);__indexTrunk(idx,c);
   }
  }
 }
 for(let i=0;i<EXTRA_TRUNK_COLS.length;i++){
  const c=EXTRA_TRUNK_COLS[i],idx=TRUNK_COLS.length;
  TRUNK_COLS.push(c);__indexTrunk(idx,c);
 }
}
function colTrunkSlide(x,y,z,dx,dz,crouch){
 const TL=tCells.get(Math.floor(x/CS)*4096+Math.floor(z/CS));if(!TL)return null;
 const r=.30,bh=crouch?BH_CROUCH:BH,pLo=y+bh[0],pHi=y+bh[bh.length-1];
 const stepLen=Math.hypot(dx,dz);if(stepLen<1e-6)return null;
 const nxT=x+dx,nzT=z+dz;
 for(let i=0;i<TL.length;i++){
  const c=TRUNK_COLS[TL[i]];
  if(pHi<c.y0||pLo>c.y1)continue;
  const rr=c.r+r,tx=nxT-c.x,tz=nzT-c.z;
  if(tx*tx+tz*tz>=rr*rr)continue;
  const rx=x-c.x,rz=z-c.z,dh=Math.hypot(rx,rz);
  if(dh<1e-4)continue;
  const nx=rx/dh,nz=rz/dh,dot=dx*nx+dz*nz;
  if(dot>=0)continue;
  const sx=dx-dot*nx,sz=dz-dot*nz;
  if(Math.hypot(sx,sz)>0.12*stepLen)return[sx,sz];
 }
 return null;
}
function minColD2(x,y,z,crouch){for(const b of AB)if(x>b[0]-.4&&x<b[1]+.4&&z>b[2]-.4&&z<b[3]+.4&&y<b[4]-.3)return 0;if(Math.abs(x)>496||Math.abs(z)>496)return 0;
 const bh=crouch?BH_CROUCH:BH,pLo=y+bh[0],pHi=y+bh[bh.length-1];let m=1;
 for(let i=0;i<BLOCK_BOXES.length;i++){const b=BLOCK_BOXES[i];if(pHi<b.y0||pLo>b.y1)continue;const dx=x<b.x0?b.x0-x:(x>b.x1?x-b.x1:0),dz=z<b.z0?b.z0-z:(z>b.z1?z-b.z1:0),d2=dx*dx+dz*dz;if(d2<m)m=d2}
 const TL=tCells.get(Math.floor(x/CS)*4096+Math.floor(z/CS));
 if(TL)for(let i=0;i<TL.length;i++){const c=TRUNK_COLS[TL[i]];if(pHi<c.y0||pLo>c.y1)continue;const dh=Math.hypot(x-c.x,z-c.z);const td2=dh<c.r?1e-6*(dh/(c.r||1)):1e-6+(dh-c.r)*(dh-c.r);if(td2<m)m=td2}
 const L=cells.get(Math.floor(x/CS)*4096+Math.floor(z/CS));if(!L)return m;
 for(const t of L){if(Math.abs(NA[t*3+1])>.8)continue;for(const h of bh){const d=dsq(x,y+h,z,t*9);if(d<m)m=d}}return m}
function blocked(x,y,z,crouch){for(const b of AB)if(x>b[0]-.4&&x<b[1]+.4&&z>b[2]-.4&&z<b[3]+.4&&y<b[4]-.3)return true;const r=.30,r2=r*r;if(Math.abs(x)>496||Math.abs(z)>496)return true;
 const bh=crouch?BH_CROUCH:BH,pLo=y+bh[0],pHi=y+bh[bh.length-1];
 for(let i=0;i<BLOCK_BOXES.length;i++){const b=BLOCK_BOXES[i];if(pHi<b.y0||pLo>b.y1)continue;if(x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r)return true}
 const TL=tCells.get(Math.floor(x/CS)*4096+Math.floor(z/CS));
 if(TL)for(let i=0;i<TL.length;i++){const c=TRUNK_COLS[TL[i]];if(pHi<c.y0||pLo>c.y1)continue;const dx=x-c.x,dz=z-c.z,rr=c.r+r;if(dx*dx+dz*dz<rr*rr)return true}
 const L=cells.get(Math.floor(x/CS)*4096+Math.floor(z/CS));if(!L)return false;
 for(const t of L){if(Math.abs(NA[t*3+1])>.8)continue;for(const h of bh)if(dsq(x,y+h,z,t*9)<r2)return true}return false}
// Escaleras escalables (miradores y azoteas): normal exterior, base en suelo y plataforma superior seguros.
const LADDERS=[];
{
 const raw=typeof __boisRawLadders!=='undefined'?__boisRawLadders:(typeof window!=='undefined'&&window.__boisRawLadders)||[];
 for(const r of raw){
  let nx=r.nx,nz=r.nz;const yMid=(r.yMin+r.yMax)*.5;
  if(blocked(r.x+nx*.55,yMid,r.z+nz*.55)&&!blocked(r.x-nx*.55,yMid,r.z-nz*.55)){nx=-nx;nz=-nz}
  const yBot=ground(r.x+nx*.85,r.z+nz*.85,r.yMin+.8);
  if(r.yMin-yBot>2.0)continue;
  const deckY=r.wood&&Number.isFinite(r.deckYHint)?ground(r.x-nx*1.2,r.z-nz*1.2,r.deckYHint+.5):ground(r.x-nx*1.2,r.z-nz*1.2,r.yMax+.6);
  if(deckY-yBot<1.5)continue;
  const topY=r.wood?deckY+.88:deckY+.12;
  const climbX=r.x+nx*.55,climbZ=r.z+nz*.55,landX=r.x-nx*1.15,landZ=r.z-nz*1.15;
  LADDERS.push({x:r.x,z:r.z,nx,nz,yMin:r.yMin,yMax:r.yMax,yBot,deckY,topY,halfW:r.halfW,wood:r.wood,climbX,climbZ,landX,landZ});
 }
 if(typeof window!=='undefined')window.__boisLadders=LADDERS;
}
// v55: sistemas de vuelo eliminados.
AP.step=()=>{};AP.cam=()=>{};AP.fly=false;AP.dead=0;AP.lock=false;AP.dmg=null;
