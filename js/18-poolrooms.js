/* BOIS.IO · 18-poolrooms.js — Poolrooms Remastered (Nivel 37 · Laberinto de Checkpoints)
   Versión v190 · Laberinto prediseñado de 7×7 salas (126×126 m) hacia el santuario de las 5 Palabras:
   luces fluorescentes progresivas que funcionan como checkpoints luminosos etapa por etapa,
   atrio de llegada, pasillos estrechos con arcos, piscinas romanas escalonadas, columnata inundada,
   cúpula de reflejo celeste y santuario cálido final. Sin animales ni colisiones rotas.
   Optimizado: pilares instanciados (3 llamadas), agua/cáusticas/haces por chunk, culling espacial,
   selección de luces sin asignaciones y precarga completa sin tirones. */
const PR=(()=>{
 const PY=-300,CW=18,N=7,O=-N*CW/2,WH=5.8,WH_ATRIUM=9.2,WH_GALLERY=7.0,WH_CORR=4.2,TW=.45,K=touch?3:6,KS=touch?2:3;
 const hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7+7.7)*43758.5453;return s-Math.floor(s)};

 // Mapa prediseñado 7×7 (i=col X, j=row Z):
 // Tipos: 0=sala seca/paseo, 1=piscina escalonada baja, 2=piscina profunda/tobogán, 3=columnata inundada, 4=pasillo estrecho, 5=plataforma escalonada
 const ROOM_TYPE={
  '3,3':0,'3,2':0,'2,2':4,'1,2':0,
  '4,2':0,'4,1':5,'2,1':1,
  '1,3':3,'0,3':2,'1,4':1,
  '1,5':4,'1,6':1,'2,6':0,'2,5':3,'3,5':3,
  '4,5':5,'5,5':2,'5,4':3,'5,3':4,'5,2':0,
  '6,3':1,'6,2':0
 };
 // Etapa de checkpoint (0=inicio siempre iluminado, 1=tramo sala vacía, 2=tramo piscina pequeña, 3=tramo cielo reflejado, 4=tramo santuario 5 palabras)
 const ROOM_CP={
  '3,3':0,'3,2':0,'4,2':0,'4,1':0,
  '2,2':1,'2,1':1,'1,2':1,'1,3':1,'0,3':1,
  '1,4':2,'1,5':2,'1,6':2,'2,6':2,'2,5':2,
  '3,5':3,'4,5':3,'5,5':3,'5,4':3,
  '5,3':4,'5,2':4,'6,3':4,'6,2':4
 };
 // Aristas abiertas entre celdas adyacentes del laberinto (sin atajos accidentales)
 const EDGE_SET=new Set([
  '3,3|3,2','3,2|2,2','2,2|1,2',
  '3,2|4,2','4,2|4,1','2,2|2,1',
  '1,2|1,3','1,3|0,3','1,3|1,4',
  '1,4|1,5','1,5|1,6','1,6|2,6','1,5|2,5','2,5|3,5',
  '3,5|4,5','4,5|5,5','5,5|5,4','5,4|5,3','5,3|5,2',
  '5,3|6,3','6,3|6,2'
 ]);
 const hasEdge=(i0,j0,i1,j1)=>EDGE_SET.has(i0+','+j0+'|'+i1+','+j1)||EDGE_SET.has(i1+','+j1+'|'+i0+','+j0);
 const keyIJ=(i,j)=>i+','+j;
 const cpAt=(i,j)=>{const k=keyIJ(i,j);return ROOM_CP[k]!==undefined?ROOM_CP[k]:1};
 const atriumId=(i,j)=>(i===3&&j===3)?'START':(i===5&&j===2)?'SANCTUARY':null;
 const galleryId=(i,j)=>(i===3&&j===5)?'SKY':null;
 const ty=(i,j)=>{const k=keyIJ(i,j);if(ROOM_TYPE[k]!==undefined)return ROOM_TYPE[k];const r=hs(i+2,j+5);return r<.3?0:r<.65?1:4};
 const roomH=(i,j)=>atriumId(i,j)?WH_ATRIUM:galleryId(i,j)?WH_GALLERY:(ty(i,j)===4?WH_CORR:WH);
 const INS=[0,2.5,1.9],DEP=[0,1.45,2.25];
 const skyRoom=(i,j,t)=>!!(atriumId(i,j)||galleryId(i,j)||(i===5&&j===5));

 const ROOMS={
  start:{i:3,j:3},
  empty:{i:1,j:2},
  small:{i:1,j:4},
  sky:{i:3,j:5},
  table:{i:5,j:2},
  emoji:{i:4,j:2},
  note_steven:{i:4,j:1},
  note_sara:{i:2,j:1},
  note_valeria:{i:2,j:6},
  note_prof:{i:6,j:2}
 };

 const P={on:false,D:6.5,ret:[0,0],retYaw:0,scene:null,built:false,loadState:'idle',loadPromise:null,chunks:[],pillars:null};
 const loadLog=window.__boisPoolroomsLoad=window.__boisPoolroomsLoad||{version:(typeof window!=='undefined'&&window.BOIS_VERSION)||'v190',state:'idle',stages:[],started:0,ended:0,totalMs:0,error:null};
 const loadMark=(name,ms,extra)=>{const e={name,ms:+ms.toFixed(2)};if(extra&&typeof extra==='object')Object.assign(e,extra);loadLog.stages.push(e);return e};

 // ---------- Texturas procedurales cargadas desde 18a-poolrooms-tex.js (window.__boisPoolTex)
 const getTex=()=>window.__boisPoolTex||{};

 // ---------- Construcción arquitectónica
 const G={},CB=[],WT=[],FXS=[],SKY=[],CYL=[],STP=[],keyOf=(ci,cj)=>ci+'_'+cj;
 const grpOf=(ci,cj,k)=>{const kk=keyOf(ci,cj);let c=G[kk];if(!c)c=G[kk]={ci,cj,g:{}};let g=c.g[k];if(!g)g=c.g[k]={p:[],n:[],u:[],c:[]};return g};
 const chunkOf=(x,z)=>[Math.max(0,Math.min(2,Math.floor((x-O)/(3*CW)))),Math.max(0,Math.min(2,Math.floor((z-O)/(3*CW))))];
 let curY=PY,cpStage=4;
 const stp=(x0,x1,z0,z1,top)=>STP.push([x0,x1,z0,z1,top]);
 const ts=2,vw=y=>(y-PY)/4;
 const quad=(g,A,B,C,D,nx,ny,nz,uv,col)=>{
  for(const i of[A,B,C,A,C,D]){g.p.push(i[0],i[1],i[2]);g.n.push(nx,ny,nz)}
  for(const i of[0,1,2,0,2,3])g.u.push(uv[i][0],uv[i][1]);
  if(col)for(let i=0;i<6;i++)g.c.push(col[0],col[1],col[2]);
 };
 function box(f,x0,y0,z0,x1,y1,z1,wall,col,mid){
  const c=mid||[(x0+x1)/2,(z0+z1)/2],[ci,cj]=chunkOf(c[0],c[1]);
  if(typeof f==='string')f={t:f,s:f,b:f};
  const V=y=>wall?vw(y):y/ts,gs=grpOf(ci,cj,f.s),gt=grpOf(ci,cj,f.t),gb=grpOf(ci,cj,f.b);
  quad(gs,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],1,0,0,[[z1/ts,V(y0)],[z0/ts,V(y0)],[z0/ts,V(y1)],[z1/ts,V(y1)]],col);
  quad(gs,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],-1,0,0,[[z0/ts,V(y0)],[z1/ts,V(y0)],[z1/ts,V(y1)],[z0/ts,V(y1)]],col);
  quad(gs,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],0,0,1,[[x0/ts,V(y0)],[x1/ts,V(y0)],[x1/ts,V(y1)],[x0/ts,V(y1)]],col);
  quad(gs,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],0,0,-1,[[x1/ts,V(y0)],[x0/ts,V(y0)],[x0/ts,V(y1)],[x1/ts,V(y1)]],col);
  quad(gt,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0,1,0,[[x0/ts,z1/ts],[x1/ts,z1/ts],[x1/ts,z0/ts],[x0/ts,z0/ts]],col);
  quad(gb,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],0,-1,0,[[x0/ts,z0/ts],[x1/ts,z0/ts],[x1/ts,z1/ts],[x0/ts,z1/ts]],col);
 }
 const col_=(a,b,c,d)=>CB.push([a,b,c,d]);
 const rimk={t:'rim',s:'rim',b:'rim'};
 const pil=(cx,cz,top,base,r)=>{const rr=r||.52;CYL.push({x:cx,z:cz,top,r:rr,base:base===undefined?PY:base});col_(cx-rr-.14,cx+rr+.14,cz-rr-.14,cz+rr+.14)};
 const mbox=(x0,y0,z0,x1,y1,z1,c)=>box('m',x0,y0,z0,x1,y1,z1,false,c);
 const stele=(x,y,z,face)=>{
  const[ci,cj]=chunkOf(x,z),g=grpOf(ci,cj,'st'),w=.78,h=.56,uv=[[0,0],[1,0],[1,1],[0,1]];
  if(face==='z+')quad(g,[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],0,0,1,uv);
  else if(face==='z-')quad(g,[x+w,y-h,z],[x-w,y-h,z],[x-w,y+h,z],[x+w,y+h,z],0,0,-1,uv);
 };
 const sign=(x,y,z,face,idx)=>{
  const[ci,cj]=chunkOf(x,z),g=grpOf(ci,cj,'sg'),w=.86,h=.22,u0=(idx%2)*.5,v0=1-(1+(idx>>1))*.5,uv=[[u0,v0],[u0+.5,v0],[u0+.5,v0+.5],[u0,v0+.5]];
  if(face==='z+')quad(g,[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],0,0,1,uv);
  else if(face==='z-')quad(g,[x+w,y-h,z],[x-w,y-h,z],[x-w,y+h,z],[x+w,y+h,z],0,0,-1,uv);
  else if(face==='x+')quad(g,[x,y-h,z+w],[x,y-h,z-w],[x,y+h,z-w],[x,y+h,z+w],1,0,0,uv);
  else quad(g,[x,y-h,z-w],[x,y-h,z+w],[x,y+h,z+w],[x,y+h,z-w],-1,0,0,uv);
 };

 function archSeg(ax,u0,y0,u1,y1,top,w0,w1,mid){
  const[ci,cj]=chunkOf(mid[0],mid[1]),g=grpOf(ci,cj,'w'),du=u1-u0,dy=y1-y0,P3=(u,y,w)=>ax?[u,y,w]:[w,y,u],V=y=>(y-PY)/4;
  const q=(A,B,C,D,n,uv)=>ax?quad(g,A,B,C,D,n[0],n[1],n[2],uv):quad(g,A,D,C,B,n[0],n[1],n[2],[uv[0],uv[3],uv[2],uv[1]]);
  q(P3(u0,y0,w1),P3(u1,y1,w1),P3(u1,top,w1),P3(u0,top,w1),ax?[0,0,1]:[1,0,0],[[u0/ts,V(y0)],[u1/ts,V(y1)],[u1/ts,V(top)],[u0/ts,V(top)]]);
  q(P3(u1,y1,w0),P3(u0,y0,w0),P3(u0,top,w0),P3(u1,top,w0),ax?[0,0,-1]:[-1,0,0],[[u1/ts,V(y1)],[u0/ts,V(y0)],[u0/ts,V(top)],[u1/ts,V(top)]]);
  const l=Math.hypot(du,dy)||1,nu=dy/l,ny=-du/l;
  q(P3(u0,y0,w0),P3(u1,y1,w0),P3(u1,y1,w1),P3(u0,y0,w1),ax?[nu,ny,0]:[0,ny,nu],[[u0/ts,0],[u1/ts,0],[u1/ts,(w1-w0)/ts],[u0/ts,(w1-w0)/ts]]);
 }

 function archX(a,b,zc,mid,topH,rad,rise,springY){
  const z0=zc-TW/2,z1=zc+TW/2,m=(a+b)/2,r=rad||3.8,spring=PY+(springY||2.55),top=PY+(topH||WH),rs=rise||1.45,n=20;
  const F=u=>spring+rs*Math.sqrt(Math.max(0,1-Math.pow((u-m)/r,2)));
  if(m-r>a+.05){box('w',a,PY-3.2,z0,m-r,top,z1,true,null,mid);col_(a,m-r,z0-.1,z1+.1)}
  if(b>m+r+.05){box('w',m+r,PY-3.2,z0,b,top,z1,true,null,mid);col_(m+r,b,z0-.1,z1+.1)}
  for(let q=0;q<n;q++){const u0=m-r+2*r*q/n,u1=m-r+2*r*(q+1)/n;archSeg(true,u0,F(u0),u1,F(u1),top,z0,z1,mid)}
 }
 function archZ(a,b,xc,mid,topH,rad,rise,springY){
  const x0=xc-TW/2,x1=xc+TW/2,m=(a+b)/2,r=rad||3.8,spring=PY+(springY||2.55),top=PY+(topH||WH),rs=rise||1.45,n=20;
  const F=u=>spring+rs*Math.sqrt(Math.max(0,1-Math.pow((u-m)/r,2)));
  if(m-r>a+.05){box('w',x0,PY-3.2,a,x1,top,m-r,true,null,mid);col_(x0-.1,x1+.1,a,m-r)}
  if(b>m+r+.05){box('w',x0,PY-3.2,m+r,x1,top,b,true,null,mid);col_(x0-.1,x1+.1,m+r,b)}
  for(let q=0;q<n;q++){const u0=m-r+2*r*q/n,u1=m-r+2*r*(q+1)/n;archSeg(false,u0,F(u0),u1,F(u1),top,x0,x1,mid)}
 }

 // Piscina escalonada reutilizable (peldaños concéntricos de baño romano hacia el fondo)
 function buildTerracedPool(x0,x1,z0,z1,a,b,c,e,P_,mid,isWide){
  const dk={t:'fd',s:'pw',b:'pw'};
  box(dk,x0,PY-P_-.3,z0,x1,PY,c,false,null,mid);
  box(dk,x0,PY-P_-.3,e,x1,PY,z1,false,null,mid);
  box(dk,x0,PY-P_-.3,c,a,PY,e,false,null,mid);
  box(dk,b,PY-P_-.3,c,x1,PY,e,false,null,mid);
  const sw=1.05,st=Math.min(3,Math.floor(Math.min(b-a,e-c)/(sw*3)));
  let ia=a,ib=b,ic=c,ie=e;
  for(let s=0;s<st;s++){
   const yTop=PY-.36*(s+1),yBot=PY-P_-.3;
   if(yTop<=PY-P_+.18)break;
   const na=ia+sw,nb=ib-sw,nc=ic+sw,ne=ie-sw;
   if(nb-na<2.2||ne-nc<2.2)break;
   const m={t:'pb',s:'pb',b:'pb'};
   box(m,ia,yBot,ic,ib,yTop,nc,false,null,mid);
   box(m,ia,yBot,ne,ib,yTop,ie,false,null,mid);
   box(m,ia,yBot,nc,na,yTop,ne,false,null,mid);
   box(m,nb,yBot,nc,ib,yTop,ne,false,null,mid);
   ia=na;ib=nb;ic=nc;ie=ne;
  }
  box({t:'pb',s:'pb',b:'pb'},ia,PY-P_-.35,ic,ib,PY-P_,ie,false,null,mid);
  WT.push([(a+b)/2,(c+e)/2,b-a,e-c,PY-P_,isWide?1:2]);
  box(rimk,a-.32,PY,c-.32,b+.32,PY+.06,c,false,null,mid);
  box(rimk,a-.32,PY,e,b+.32,PY+.06,e+.32,false,null,mid);
  box(rimk,a-.32,PY,c,a,PY+.06,e,false,null,mid);
  box(rimk,b,PY,c,b+.32,PY+.06,e,false,null,mid);
 }

 // Tragaluz en el techo con pozo vertical y luz checkpoint
 function buildSkylight(x0,x1,z0,z1,cx,cz,ch,hw,warm,mid,cp){
  const a=cx-hw,b=cx+hw,c=cz-hw,e=cz+hw;
  box('c',x0,PY+ch,z0,x1,PY+ch+.35,c,false,null,mid);
  box('c',x0,PY+ch,e,x1,PY+ch+.35,z1,false,null,mid);
  box('c',x0,PY+ch,c,a,PY+ch+.35,e,false,null,mid);
  box('c',b,PY+ch,c,x1,PY+ch+.35,e,false,null,mid);
  for(const[ax,ay,bx,by]of[[a,c,b,c+.24],[a,e-.24,b,e],[a,c,a+.24,e],[b-.24,c,b,e]])box('w',ax,PY+ch+.35,ay,bx,PY+ch+2.1,by,false,null,mid);
  const ck=chunkOf(cx,cz),g=grpOf(ck[0],ck[1],'l'),y=PY+ch+1.95,base=warm?[1.0,.94,.78]:[.86,.97,1.05],st=g.p.length/3;
  quad(g,[a,y,c],[b,y,c],[b,y,e],[a,y,e],0,-1,0,[[0,0],[1,0],[1,1],[0,1]],base);
  SKY.push({x:cx,z:cz,y:PY+ch,h:ch,w:hw*1.85});
  FXS.push({x:cx,y:PY+ch-.25,z:cz,col:warm?0xffe8b5:0xbfefff,int:warm?2.1:1.8,sky:true,cp:cp||0,f:1,dead:false,flick:false,ck,st,base});
 }

 function geometry(){
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const x0=O+i*CW,x1=x0+CW,z0=O+j*CW,z1=z0+CW,cx=(x0+x1)/2,cz=(z0+z1)/2,t=ty(i,j),sk=skyRoom(i,j,t),ch=roomH(i,j),mid=[cx,cz],cp=cpAt(i,j);
   if(i===3&&j===3){
    // Atrio de llegada (3,3): piso seco cerámico, 4 pilares altos y equipo de instalación Lote #37 en esquina SO
    box('fd',x0,PY-.3,z0,x1,PY,z1,false,null,mid);
    for(const[px,pz]of[[-5.2,-5.2],[5.2,-5.2],[-5.2,5.2],[5.2,5.2]])pil(cx+px,cz+pz,PY+ch,PY,.58);
    // Caja metálica de herramientas + carrete impermeable + palé de azulejos de repuesto (lejos del centro 0,0)
    mbox(cx-7.5,PY,cz+6.1,cx-6.3,PY+.48,cz+6.8,[.16,.38,.44]);
    mbox(cx-7.1,PY+.46,cz+6.06,cx-6.7,PY+.52,cz+6.14,[.78,.60,.26]);
    col_(cx-7.55,cx-6.25,cz+6.05,cz+6.85);
    mbox(cx-5.9,PY,cz+6.5,cx-5.2,PY+.54,cz+7.2,[.88,.68,.16]);
    mbox(cx-5.72,PY+.12,cz+6.45,cx-5.38,PY+.42,cz+7.25,[.16,.18,.20]);
    col_(cx-5.95,cx-5.15,cz+6.45,cz+7.25);
    mbox(cx-8.3,PY,cz+7.1,cx-7.3,PY+.38,cz+8.1,[.92,.95,.96]);
    col_(cx-8.35,cx-7.25,cz+7.05,cz+8.15);
    // Foco portátil de obra sobre trípode junto al pilar SO
    mbox(cx-6.58,PY,cz+5.42,cx-6.44,PY+1.22,cz+5.56,[.18,.21,.24]);
    mbox(cx-6.68,PY+1.22,cz+5.36,cx-6.34,PY+1.52,cz+5.62,[.88,.68,.16]);
    const ckA=chunkOf(cx,cz),gLA=grpOf(ckA[0],ckA[1],'l');
    quad(gLA,[cx-6.64,PY+1.26,cz+5.35],[cx-6.38,PY+1.26,cz+5.35],[cx-6.38,PY+1.48,cz+5.35],[cx-6.64,PY+1.48,cz+5.35],0,0,-1,[[0,0],[1,0],[1,1],[0,1]],[1.0,.95,.82]);
    // Escalera física de salida hacia el Lago Central en el muro sur de (3,3)
    const exitSteps=[0.28,0.56,0.84,1.12,1.40];
    for(let si=0;si<exitSteps.length;si++){
     const sz0=5.2+si*0.65,sz1=si===exitSteps.length-1?8.75:(sz0+0.65),sy=PY+exitSteps[si];
     box(rimk,cx-1.85,PY,cz+sz0,cx+1.85,sy,cz+sz1,false,null,mid);
     stp(cx-1.85,cx+1.85,cz+sz0,cz+sz1,sy);
    }
    for(const sx of [-2.05,2.05]){
     box(rimk,cx+sx-.20,PY,cz+5.2,cx+sx+.20,PY+2.05,cz+8.75,false,null,mid);
     mbox(cx+sx-.10,PY+2.05,cz+5.2,cx+sx+.10,PY+2.14,cz+8.75,[.78,.60,.26]);
     col_(cx+sx-.22,cx+sx+.22,cz+5.2,cz+8.75);
    }
    // Dintel luminoso y umbral de regreso al lago (z = +8.68)
    box('w',cx-2.25,PY+4.40,cz+8.32,cx+2.25,PY+5.25,cz+8.78,true,null,mid);
    quad(gLA,[cx+1.82,PY+1.40,cz+8.68],[cx-1.82,PY+1.40,cz+8.68],[cx-1.82,PY+4.40,cz+8.68],[cx+1.82,PY+4.40,cz+8.68],0,0,-1,[[0,0],[1,0],[1,1],[0,1]],[.88,.99,1.0]);
    sign(cx,PY+4.82,cz+8.30,'z-',3);
    FXS.push({x:cx,y:PY+5.2,z:cz+6.8,col:0xdffbff,int:1.85,sky:false,cp:0,f:1,dead:false,flick:false,ck:ckA,st:0,base:[.88,.99,1.0],pt:0,on:1});
   }else if(i===5&&j===2){
    // Santuario final (5,2): cúpula dorada y estela grabada de las 5 Palabras + maletín clínico de la Dra. Valeria
    box('fd',x0,PY-.3,z0,x1,PY,z1,false,null,mid);
    for(const[px,pz]of[[-5.4,-5.4],[5.4,-5.4],[-5.4,5.4],[5.4,5.4]])pil(cx+px,cz+pz,PY+ch,PY,.62);
    box(rimk,cx-3.2,PY,cz-2.6,cx+3.2,PY+.06,cz+2.6,false,null,mid);
    stp(cx-3.2,cx+3.2,cz-2.6,cz+2.6,PY+.06);
    // Altar/estela central en mármol y bronce (4.4 m al norte del atril de lore en z=-13.6)
    box(rimk,cx-1.30,PY+.06,cz-.60,cx+1.30,PY+.28,cz+.60,false,null,mid);
    mbox(cx-1.10,PY+.28,cz-.45,cx+1.10,PY+.36,cz+.45,[.78,.60,.26]);
    box(rimk,cx-.96,PY+.36,cz-.36,cx+.96,PY+1.64,cz+.36,false,null,mid);
    mbox(cx-1.04,PY+1.64,cz-.42,cx+1.04,PY+1.74,cz+.42,[.78,.60,.26]);
    col_(cx-1.34,cx+1.34,cz-.64,cz+.64);
    stele(cx,PY+1.00,cz+.37,'z+');
    stele(cx,PY+1.00,cz-.37,'z-');
    // Farolillos cálidos laterales en el altar
    const ckS=chunkOf(cx,cz),gLS=grpOf(ckS[0],ckS[1],'l');
    for(const sx of [-1.18,1.18]){
     mbox(cx+sx-.10,PY+.28,cz-.10,cx+sx+.10,PY+.52,cz+.10,[.78,.60,.26]);
     quad(gLS,[cx+sx-.08,PY+.34,cz+.11],[cx+sx+.08,PY+.34,cz+.11],[cx+sx+.08,PY+.48,cz+.11],[cx+sx-.08,PY+.48,cz+.11],0,0,1,[[0,0],[1,0],[1,1],[0,1]],[1.0,.86,.56]);
    }
    // Maletín clínico impermeable de la Dra. Valeria a un costado de su atril (despeja 36, -13.6)
    mbox(cx+1.65,PY,cz+3.65,cx+2.25,PY+.26,cz+4.05,[.90,.94,.94]);
    mbox(cx+1.82,PY+.26,cz+3.78,cx+2.08,PY+.28,cz+3.92,[.78,.16,.15]);
    col_(cx+1.60,cx+2.30,cz+3.60,cz+4.10);
   }else if(t===1||t===2){
    const I=INS[t],P_=DEP[t],a=x0+I,b=x1-I,c=z0+I,e=z1-I;
    buildTerracedPool(x0,x1,z0,z1,a,b,c,e,P_,mid,t===1);
    const lx=cx+2.6;
    for(const dx of[-.3,.3])mbox(lx+dx-.03,PY-P_*.55,c+.02,lx+dx+.03,PY+.95,c+.08,[.84,.88,.9]);
    for(let s=0;s<3;s++)mbox(lx-.3,PY-.25-s*.48,c+.02,lx+.3,PY-.2-s*.48,c+.14,[.84,.88,.9]);
    mbox(cx-.28,PY-P_-.28,cz-.28,cx+.28,PY-P_-.24,cz+.28,[.08,.18,.22]);
    sign(cx-5.5,PY+2.1,z0+TW/2+.02,'z+',t===1?0:1);
    if(t===2){
     mbox(cx-3.6,PY,c-1.5,cx-2.4,PY+.82,c-.4,[.85,.88,.92]);
     mbox(cx-3.2,PY+.82,c-1.35,cx-2.8,PY+.92,c+1.9,[.26,.72,.86]);
     // Tobogán escalonado cerámico a un lado
     const sx=b-1.5;
     for(let st=0;st<6;st++){const zz=z0+.30+st*.24,yy=PY+.16+st*.21;mbox(sx-.48,PY,zz,sx+.48,yy+.21,zz+.26,[.9,.93,.92]);stp(sx-.48,sx+.48,zz,zz+.26,yy+.21)}
     for(let chs=0;chs<6;chs++){const zz=c+chs*.38,yy=PY+1.35-chs*.24;mbox(sx-.48,yy-.16,zz,sx+.48,yy,zz+.42,[.28,.76,.86]);stp(sx-.48,sx+.48,zz,zz+.42,yy)}
     for(const rx of[-1.9,1.9])for(let z=c+1.3;z<e-1.2;z+=.66)mbox(cx+rx-.11,PY-.55,z-.11,cx+rx+.11,PY-.31,z+.11,((z/.66|0)%2)?[.95,.97,.98]:[.18,.72,.82]);
    }
   }else if(t===3){
    box({t:'fw',s:'fw',b:'fw'},x0,PY-1.2,z0,x1,PY-.9,z1,false,null,mid);
    WT.push([cx,cz,CW,CW,PY-.9,3]);
    for(const[dx,dz]of[[-5.0,-5.0],[5.0,-5.0],[-5.0,5.0],[5.0,5.0]])pil(cx+dx,cz+dz,PY+ch,PY-.9,.52);
    if(i===3&&j===5){
     // Galería del cielo reflejado: pasarela central baja + tubos resonadores sellados hacia el lago superior
     for(const[dx,dz]of[[-2.8,-2.8],[2.8,-2.8],[-2.8,2.8],[2.8,2.8]])pil(cx+dx,cz+dz,PY+ch,PY-.9,.48);
     for(const rx of [-7.0,7.0]){
      const rz=cz+7.0;
      mbox(cx+rx-.32,PY-.9,rz-.32,cx+rx+.32,PY+ch,rz+.32,[.66,.72,.76]);
      for(const ry of [PY+.4,PY+2.8,PY+5.2])mbox(cx+rx-.40,ry,rz-.40,cx+rx+.40,ry+.14,rz+.40,[.78,.60,.26]);
      col_(cx+rx-.42,cx+rx+.42,rz-.42,rz+.42);
     }
    }
   }else if(t===4){
    // Pasillo estrecho laberíntico: bloques en las 4 esquinas formando pasadizos ortogonales de 4.6 m
    box('fd',x0,PY-.3,z0,x1,PY,z1,false,null,mid);
    const cw=2.45;
    for(const[bx0,bx1,bz0,bz1]of[
     [x0+.2,cx-cw,z0+.2,cz-cw],[cx+cw,x1-.2,z0+.2,cz-cw],
     [x0+.2,cx-cw,cz+cw,z1-.2],[cx+cw,x1-.2,cz+cw,z1-.2]
    ]){
     box('w',bx0,PY,bz0,bx1,PY+ch,bz1,true,null,mid);
     col_(bx0-.08,bx1+.08,bz0-.08,bz1+.08);
    }
   }else{
    box('fd',x0,PY-.3,z0,x1,PY,z1,false,null,mid);
    if(t===5){
     box({t:'fd',s:'rim',b:'rim'},cx-2.6,PY-.3,cz-2.6,cx+2.6,PY+1.0,cz+2.6,false,null,mid);
     stp(cx-2.6,cx+2.6,cz-2.6,cz+2.6,PY+1.0);
     for(let s=0;s<4;s++){const sx0=cx-2.6-.42*(s+1),sy=PY+.25*(s+1)-.04;box('rim',sx0,PY-.3,cz-2.6,cx-2.6,sy,cz+2.6,false,null,mid);stp(sx0,cx-2.6,cz-2.6,cz+2.6,sy)}
    }else if(i===2&&j===6){
     // Escaleras surrealistas hacia la nada en la galería norte
     for(let st=0;st<9;st++){const xx=x0+2.0+st*.56,yy=PY+.15+st*.25;mbox(xx,PY,cz-1.4,xx+.64,yy+.25,cz+1.4,[.88,.91,.90]);stp(xx,xx+.64,cz-1.4,cz+1.4,yy+.25)}
    }else if(i===6&&j===2){
     for(const[px,pz]of[[-4.8,-4.8],[4.8,-4.8],[-4.8,4.8],[4.8,4.8]])pil(cx+px,cz+pz,PY+ch,PY,.48);
    }else if(i===1&&j===2){
     // Sala vacía (checkpoint 1): arquitectura minimalista intencionalmente desnuda
     sign(cx,PY+2.3,z0+TW/2+.02,'z+',0);
    }else if(i!==4||j!==2){
     if(hs(i+9,j+3)>.6)pil(cx,cz,PY+ch,PY,.5);
    }
   }

   // Techo: tragaluz o paneles fluorescentes etiquetados con el checkpoint (cp) de la sala
   if(sk){
    buildSkylight(x0,x1,z0,z1,cx,cz,ch,(i===5&&j===2)?3.5:2.9,(i===5&&j===2)||(i===3&&j===5),mid,cp);
   }else{
    box('c',x0,PY+ch,z0,x1,PY+ch+.3,z1,false,null,mid);
    for(let q=0;q<2;q++){
     const lx=x0+CW*(q?.68:.32),ly=PY+ch-.08,ck=chunkOf(cx,cz),g=grpOf(ck[0],ck[1],'l'),hx=1.55,hz=.5,dead=false,flick=(cp>0&&q===1&&hs(i*13+q,j*7+3)>.82),base=[1.0,.99,.92],st=g.p.length/3;
     quad(g,[lx-hx,ly-.012,cz-hz],[lx+hx,ly-.012,cz-hz],[lx+hx,ly-.012,cz+hz],[lx-hx,ly-.012,cz+hz],0,-1,0,[[0,0],[1,0],[1,1],[0,1]],base);
     mbox(lx-hx-.1,ly,cz-hz-.1,lx+hx+.1,ly+.1,cz+hz+.1,[.82,.86,.86]);
     FXS.push({x:lx,y:PY+ch-.35,z:cz,col:(i===5&&j===2)?0xffe6b3:(q?0xfff6e0:0xe2f9ff),int:1.35,sky:false,cp,f:1,dead,flick,ck,st,base,pt:0,on:1});
    }
   }
  }

  // Paredes y arcos entre celdas del laberinto prediseñado
  for(let i=0;i<=N;i++)for(let j=0;j<N;j++){
   const out=i===0||i===N,xc=O+i*CW,a=O+j*CW,b=a+CW,mid=[xc,(a+b)/2];
   const hL=i>0?roomH(i-1,j):WH,hR=i<N?roomH(i,j):WH,topH=Math.max(hL,hR),minH=Math.min(hL,hR);
   const open=!out&&hasEdge(i-1,j,i,j);
   if(!open){box('w',xc-TW/2,PY-3.2,a,xc+TW/2,PY+topH,b,true,null,mid);col_(xc-TW/2-.1,xc+TW/2+.1,a,b)}
   else if(minH<=WH_CORR)archZ(a,b,xc,mid,topH,2.45,1.0,2.35);
   else archZ(a,b,xc,mid,topH,topH>7?4.3:3.8,topH>7?1.85:1.45);
  }
  for(let j=0;j<=N;j++)for(let i=0;i<N;i++){
   const out=j===0||j===N,zc=O+j*CW,a=O+i*CW,b=a+CW,mid=[(a+b)/2,zc];
   const hD=j>0?roomH(i,j-1):WH,hU=j<N?roomH(i,j):WH,topH=Math.max(hD,hU),minH=Math.min(hD,hU);
   const open=!out&&hasEdge(i,j-1,i,j);
   if(!open){box('w',a,PY-3.2,zc-TW/2,b,PY+topH,zc+TW/2,true,null,mid);col_(a,b,zc-TW/2-.1,zc+TW/2+.1)}
   else if(minH<=WH_CORR)archX(a,b,zc,mid,topH,2.45,1.0,2.35);
   else archX(a,b,zc,mid,topH,topH>7?4.3:3.8,topH>7?1.85:1.45);
  }
  sign(0,PY+2.45,O+3*CW+TW/2+.02,'z+',0);
 }

 function applyCheckpointPanels(){
  for(let i=0;i<FXS.length;i++){
   const f=FXS[i];
   if(!f.attr)continue;
   const k=f.cp<=cpStage?1.0:(f.cp===cpStage+1?.46:.14);
   const a=f.attr.array,s=f.st*3,b=f.base;
   for(let j=0;j<6;j++){a[s+j*3]=b[0]*k;a[s+j*3+1]=b[1]*k;a[s+j*3+2]=b[2]*k}
   f.attr.needsUpdate=true;
  }
 }
 window.__boisPrSetCheckpoint=(st)=>{
  const next=Math.max(0,Math.min(4,st|0));
  if(next===cpStage&&P.built)return cpStage;
  cpStage=next;
  if(P.built){applyCheckpointPanels();lights(true)}
  return cpStage;
 };

 function build(){
  if(P.built)return;
  loadLog.state='building';loadLog.started=performance.now();loadLog.ended=0;loadLog.totalMs=0;loadLog.error=null;loadLog.stages=[];
  try{
  const sc=new THREE.Scene();P.scene=sc;
  if(typeof scene!=='undefined'&&scene&&scene.environment)sc.environment=scene.environment;
  // Atmósfera Nivel 37: neblina turquesa luminosa y limpia
  sc.background=new THREE.Color(0x5b909d);
  sc.fog=new THREE.FogExp2(0x5b909d,.0165);
  let t0=performance.now();geometry();loadMark('geometry_generation',performance.now()-t0,{rooms:N*N});
  t0=performance.now();
  const T={
   f:tileSet({c:[240,244,242],g:[186,200,202],n:8,v:.05,wet:.8,rt:76,rg:180}),
   fw:tileSet({c:[206,236,238],g:[142,188,194],n:8,v:.06,wet:1.2,rt:45,rg:155}),
   pb:tileSet({c:[108,214,226],g:[215,244,248],n:8,v:.08,wet:.4,rt:42,rg:130}),
   rim:tileSet({c:[246,244,236],g:[198,196,184],n:4,v:.04,wet:.4,rt:92,rg:175}),
   w:wallSet(),c:ceilSet()
  };
  const mk=(t,o)=>new THREE.MeshStandardMaterial(Object.assign({map:t.map,bumpMap:t.bump,bumpScale:.75,roughnessMap:t.rough||null,roughness:1,metalness:0},o||{}));
  const texP=getTex(),steleTex=typeof texP.sanctuarySteleTex==='function'?texP.sanctuarySteleTex():(typeof sanctuarySteleTex==='function'?sanctuarySteleTex():signAtlas());
  const M={
   w:mk(T.w,{bumpScale:.85}),fd:mk(T.f),fw:mk(T.fw),pb:mk(T.pb,{bumpScale:.95}),pw:mk(T.pb,{bumpScale:.95}),rim:mk(T.rim),
   c:new THREE.MeshStandardMaterial({map:T.c.map,bumpMap:T.c.bump,bumpScale:.55,roughness:.85,metalness:0}),
   m:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.20,metalness:.65}),
   l:new THREE.MeshBasicMaterial({vertexColors:true}),
   sg:new THREE.MeshStandardMaterial({map:signAtlas(),roughness:.42,metalness:.05,emissive:0x1c3a44,emissiveIntensity:.52}),
   st:new THREE.MeshStandardMaterial({map:steleTex,roughness:.36,metalness:.14,emissive:0x362a14,emissiveIntensity:.38})
  };
  loadMark('texture_material_setup',performance.now()-t0);
  P.M=M;const meshes=[],chunkMap={};P.chunks=[];t0=performance.now();
  const getChunk=(ci,cj)=>{const kk=keyOf(ci,cj);let ck=chunkMap[kk];if(!ck){ck=chunkMap[kk]={ci,cj,cx:O+(ci*3+1.5)*CW,cz:O+(cj*3+1.5)*CW,meshes:[]};P.chunks.push(ck)}return ck};
  for(const kk in G){const c=G[kk],ck=getChunk(c.ci,c.cj);for(const k in c.g){const g=c.g[k],geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(g.p),3));
   geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(g.n),3));
   geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.u),2));
   if(g.c.length)geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.c),3));
   geo.computeBoundingSphere();const m=new THREE.Mesh(geo,M[k]);
   m.castShadow=(k==='w'||k==='m'||k==='rim');m.receiveShadow=(k!=='l'&&k!=='c');m.updateMatrix();m.matrixAutoUpdate=false;
   sc.add(m);meshes.push(m);ck.meshes.push(m);g.geo=geo;
  }}
  loadMark('mesh_build',performance.now()-t0,{meshes:meshes.length});t0=performance.now();
  if(CYL.length){
   const cylGeo=new THREE.CylinderGeometry(1,1,1,18,1,false),imPlinth=new THREE.InstancedMesh(cylGeo,M.w,CYL.length),imShaft=new THREE.InstancedMesh(cylGeo,M.w,CYL.length),imCap=new THREE.InstancedMesh(cylGeo,M.w,CYL.length),m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),p3=new THREE.Vector3(),s3=new THREE.Vector3();
   for(let idx=0;idx<CYL.length;idx++){const c=CYL[idx],r=c.r,rc=r*1.26,sh=Math.max(.1,c.top-c.base-.48);
    m4.compose(p3.set(c.x,c.base+.24,c.z),q4,s3.set(rc,.48,rc));imPlinth.setMatrixAt(idx,m4);
    m4.compose(p3.set(c.x,(c.base+.48+c.top)*.5,c.z),q4,s3.set(r,sh,r));imShaft.setMatrixAt(idx,m4);
    m4.compose(p3.set(c.x,c.top-.21,c.z),q4,s3.set(rc,.42,rc));imCap.setMatrixAt(idx,m4);
   }
   for(const im of[imPlinth,imShaft,imCap]){im.instanceMatrix.needsUpdate=true;im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.updateMatrix();im.matrixAutoUpdate=false;sc.add(im)}
   P.pillars=[imPlinth,imShaft,imCap];
  }
  loadMark('decor_geometry',performance.now()-t0);t0=performance.now();
  for(const f of FXS)if(f.ck&&G[keyOf(f.ck[0],f.ck[1])]&&G[keyOf(f.ck[0],f.ck[1])].g.l){f.attr=G[keyOf(f.ck[0],f.ck[1])].g.l.geo.attributes.color}
  for(const k in G)delete G[k];CYL.length=0;

  // Agua cristalina aguamarina + cáusticas luminosas + haces solares agrupados por chunk
  const rip=rippleTex();rip.repeat.set(4,4);P.rip=rip;
  const wm=new THREE.MeshStandardMaterial({color:0x42cedc,transparent:true,opacity:.44,roughness:.04,metalness:.16,normalMap:rip,normalScale:new THREE.Vector2(.48,.48),depthWrite:false});
  const ca=causticTex(),cb=ca.clone();ca.repeat.set(2.5,2.5);cb.repeat.set(3.5,3.5);cb.needsUpdate=true;P.ca=ca;P.cb=cb;
  const cm=[new THREE.MeshBasicMaterial({map:ca,color:0xaef6ff,transparent:true,opacity:.36,blending:THREE.AdditiveBlending,depthWrite:false}),new THREE.MeshBasicMaterial({map:cb,color:0x76e2ef,transparent:true,opacity:.26,blending:THREE.AdditiveBlending,depthWrite:false})];
  const st=shaftTex(),sm=new THREE.MeshBasicMaterial({map:st,color:0xe8fbff,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});P.sm=sm;
  const WG={},wGrpOf=(ci,cj,k)=>{const kk=keyOf(ci,cj);let c=WG[kk];if(!c)c=WG[kk]={ci,cj,g:{}};let g=c.g[k];if(!g)g=c.g[k]={p:[],n:[],u:[],c:[]};return g};
  for(const w of WT){
   const[ci,cj]=chunkOf(w[0],w[1]),x0=w[0]-w[2]*.5,x1=w[0]+w[2]*.5,z0=w[1]-w[3]*.5,z1=w[1]+w[3]*.5,wy=PY-.45;
   quad(wGrpOf(ci,cj,'wt'),[x0,wy,z1],[x1,wy,z1],[x1,wy,z0],[x0,wy,z0],0,1,0,[[0,0],[1,0],[1,1],[0,1]]);
   if(w[5]!==3){
    const y0=w[4]+.015,y1=w[4]+.019;
    quad(wGrpOf(ci,cj,'c0'),[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0],0,1,0,[[0,0],[1,0],[1,1],[0,1]]);
    quad(wGrpOf(ci,cj,'c1'),[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0,1,0,[[0,0],[1,0],[1,1],[0,1]]);
   }
  }
  for(const s of SKY){
   const[ci,cj]=chunkOf(s.x,s.z),g=wGrpOf(ci,cj,'sk'),y0=PY,y1=PY+s.h+1.4,hw=(s.w||5.2)*.5;
   quad(g,[s.x-hw,y0,s.z],[s.x+hw,y0,s.z],[s.x+hw,y1,s.z],[s.x-hw,y1,s.z],0,0,1,[[0,0],[1,0],[1,1],[0,1]]);
   quad(g,[s.x,y0,s.z-hw],[s.x,y0,s.z+hw],[s.x,y1,s.z+hw],[s.x,y1,s.z-hw],1,0,0,[[0,0],[1,0],[1,1],[0,1]]);
  }
  const wMats={wt:wm,c0:cm[0],c1:cm[1],sk:sm},wOrders={wt:2,c0:1,c1:1,sk:3};
  for(const kk in WG){const c=WG[kk],ck=getChunk(c.ci,c.cj);for(const k in c.g){const g=c.g[k],geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(g.p),3));
   geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(g.n),3));
   geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.u),2));
   geo.computeBoundingSphere();const m=new THREE.Mesh(geo,wMats[k]);m.renderOrder=wOrders[k];if(k==='wt')m.receiveShadow=true;m.updateMatrix();m.matrixAutoUpdate=false;sc.add(m);ck.meshes.push(m);
  }}
  for(const k in WG)delete WG[k];
  loadMark('water_fx',performance.now()-t0);WT.length=0;SKY.length=0;t0=performance.now();

  // Iluminación Nivel 37: ambiente celeste + focos de checkpoint dinámicos
  const hm=new THREE.HemisphereLight(0xe4f8ff,0x276270,.68);sc.add(hm);P.hm=hm;P.L=[];
  for(let i=0;i<K;i++){const l=new THREE.SpotLight(0xfff6e2,0,36,1.02,.82,1.15);l.castShadow=i<KS;l.shadow.mapSize.set(touch?256:512,touch?256:512);l.shadow.camera.near=.4;l.shadow.camera.far=36;l.shadow.bias=-.0006;l.shadow.normalBias=.04;sc.add(l,l.target);P.L.push({l,fx:-1})}

  const NDU=touch?55:120,dp=new Float32Array(NDU*3);for(let i=0;i<NDU*3;i++)dp[i]=(Math.random()*2-1)*(i%3===1?2.6:16);P.du=dp;const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
  const du=new THREE.Points(dg,new THREE.PointsMaterial({size:.055,color:0xf2fdff,transparent:true,opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));du.frustumCulled=false;sc.add(du);P.dust=du;P.dg=dg;
  applyCheckpointPanels();
  loadMark('lighting_fx',performance.now()-t0);
  P.built=true;P.shOn=typeof R!=='undefined'?R.shadowMap.enabled:true;loadLog.state='built';loadLog.ended=performance.now();loadLog.totalMs=+(loadLog.ended-loadLog.started).toFixed(2);loadLog.resources={
   geometries:R&&R.info&&R.info.memory?R.info.memory.geometries:null,
   textures:R&&R.info&&R.info.memory?R.info.memory.textures:null,
   programs:R&&R.info&&R.info.programs?R.info.programs.length:null
  };loadMark('build_complete',loadLog.totalMs,loadLog.resources);
  }catch(err){loadLog.state='error';loadLog.ended=performance.now();loadLog.totalMs=+(loadLog.ended-loadLog.started).toFixed(2);loadLog.error=String(err&&err.message||err);throw err}
 }

 function withWarmupScene(fn){
  if(!P.scene||typeof R==='undefined'||!cam)return;
  const save={x:cam.position.x,y:cam.position.y,z:cam.position.z,rx:cam.rotation.x,ry:cam.rotation.y,rz:cam.rotation.z,order:cam.rotation.order,quat:cam.quaternion?cam.quaternion.clone():null,far:cam.far,near:cam.near};
  const prevVis=[],seenMat=new Set();
  const markMat=mat=>{const ms=Array.isArray(mat)?mat:[mat];let need=false;for(const m of ms){if(!m)continue;const k=m.uuid||m.id||m;if(!seenMat.has(k)){seenMat.add(k);need=true}}return need};
  for(let i=0;i<P.chunks.length;i++){const ms=P.chunks[i].meshes;for(let j=0;j<ms.length;j++){const m=ms[j];prevVis.push(m.visible);m.visible=markMat(m.material)}}
  cam.position.set(0,PY+2.6,0);cam.near=.05;cam.far=45;cam.lookAt(0,PY+2.5,1);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  try{fn()}finally{
   let idx=0;
   for(let i=0;i<P.chunks.length;i++){const ms=P.chunks[i].meshes;for(let j=0;j<ms.length;j++){ms[j].visible=prevVis[idx++]}}
   cam.position.set(save.x,save.y,save.z);
   if(cam.rotation&&save.order)cam.rotation.order=save.order;
   if(save.quat&&cam.quaternion)cam.quaternion.copy(save.quat);else cam.rotation.set(save.rx,save.ry,save.rz);
   cam.near=save.near;cam.far=save.far;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  }
 }
 function warmupCompile(){
  if(!P.scene||typeof R==='undefined'||!cam)return 0;
  const t0=performance.now();
  try{withWarmupScene(()=>{try{if(R.compile)R.compile(P.scene,cam)}catch(e){}})}catch(_){}
  const dt=performance.now()-t0;
  loadMark('gpu_compile',dt);
  return dt;
 }
 function warmupRender(){
  if(!P.scene||typeof R==='undefined'||!cam)return 0;
  const t0=performance.now();
  const prevShadowNeed=R.shadowMap?R.shadowMap.needsUpdate:false;
  const prevShadowAuto=R.shadowMap?R.shadowMap.autoUpdate:null;
  const savedLights=[];
  if(Array.isArray(P.L)){
   for(let j=0;j<P.L.length;j++){
    const L=P.L[j];
    if(!L||!L.l)continue;
    savedLights.push({
     L,
     fx:L.fx,
     int:L.l.intensity,
     ang:L.l.angle,
     px:L.l.position.x,py:L.l.position.y,pz:L.l.position.z,
     tx:L.l.target?L.l.target.position.x:0,
     ty:L.l.target?L.l.target.position.y:PY-1,
     tz:L.l.target?L.l.target.position.z:0
    });
    L.l.position.set(0,PY+4.5,0);
    if(L.l.target&&L.l.target.position)L.l.target.position.set(0,PY-1,0);
    L.l.angle=1.02;
    L.l.intensity=1.6;
   }
  }
  try{
   if(R.shadowMap){R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true}
   withWarmupScene(()=>{
    let rt=null;
    try{
     rt=new THREE.WebGLRenderTarget(24,24,{depthBuffer:true,stencilBuffer:false});
     R.setRenderTarget(rt);
     cam.lookAt(0,PY+2.5,1);cam.updateMatrixWorld();
     R.render(P.scene,cam);
    }finally{
     for(let j=0;j<savedLights.length;j++){
      const s=savedLights[j],l=s.L.l;
      s.L.fx=s.fx;l.intensity=s.int;l.angle=s.ang;
      l.position.set(s.px,s.py,s.pz);
      if(l.target&&l.target.position)l.target.position.set(s.tx,s.ty,s.tz);
     }
     if(R.shadowMap){R.shadowMap.needsUpdate=prevShadowNeed;if(prevShadowAuto!==null)R.shadowMap.autoUpdate=prevShadowAuto}
     if(R.setRenderTarget)R.setRenderTarget(null);
     if(rt&&rt.dispose)rt.dispose();
    }
   });
   const dt=performance.now()-t0;
   loadMark('gpu_warmup',dt,{target:'24x24',shadows:savedLights.length});
   return dt;
  }catch(e){
   for(let j=0;j<savedLights.length;j++){
    const s=savedLights[j],l=s.L.l;
    s.L.fx=s.fx;l.intensity=s.int;l.angle=s.ang;
    l.position.set(s.px,s.py,s.pz);
    if(l.target&&l.target.position)l.target.position.set(s.tx,s.ty,s.tz);
   }
   if(R.shadowMap){R.shadowMap.needsUpdate=prevShadowNeed;if(prevShadowAuto!==null)R.shadowMap.autoUpdate=prevShadowAuto}
   try{R.setRenderTarget(null)}catch(_){}
   const dt=performance.now()-t0;
   loadMark('gpu_warmup',dt,{error:String(e&&e.message||e)});
   return dt;
  }
 }
 function warmup(){
  return warmupCompile()+warmupRender();
 }

 // ---------- Altura del suelo y colisiones del laberinto
 const fy0=(x,z)=>{
  const i=Math.floor((x-O)/CW),j=Math.floor((z-O)/CW);
  if(i<0||j<0||i>=N||j>=N)return PY;
  if((i===3&&j===3)||(i===5&&j===2))return PY;
  const k=ty(i,j),lx=x-(O+i*CW),lz=z-(O+j*CW);
  if(k===1||k===2){
   const ins=INS[k],d=Math.min(lx-ins,CW-ins-lx,lz-ins,CW-ins-lz);
   if(d<=0)return PY;
   if(d<1.05)return PY-.36;
   if(d<2.10)return PY-.72;
   if(d<3.15&&DEP[k]>1.4)return PY-1.08;
   return PY-DEP[k];
  }
  if(k===3)return PY-.9;
  if(k===5&&Math.abs(lz-CW*.5)<2.6){
   const dx=lx-CW*.5;if(Math.abs(dx)<2.6)return PY+1.0;
   const d=-2.6-dx;if(d>0&&d<1.68)return PY+.96-.25*Math.floor(d/.42);
  }
  return PY;
 };
 const fyAt=(x,z)=>{let f=fy0(x,z);for(const s of STP)if(x>=s[0]&&x<=s[1]&&z>=s[2]&&z<=s[3]&&s[4]>f&&s[4]<=curY+.6)f=s[4];return f};
 const hit=(x,z)=>{for(const b of CB)if(x>b[0]-.36&&x<b[1]+.36&&z>b[2]-.36&&z<b[3]+.36)return true;for(const s of STP)if(s[4]>curY+.6&&x>s[0]-.36&&x<s[1]+.36&&z>s[2]-.36&&z<s[3]+.36)return true;return false};

 // ---------- Transición y botón de salida
 const fd=document.createElement('div');fd.style.cssText='position:fixed;inset:0;background:#0a2228;opacity:0;pointer-events:none;z-index:9';document.body.appendChild(fd);
 const flash=(dark)=>{fd.style.background=dark?'#0a2228':'#e9fffb';fd.style.transition='none';fd.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{fd.style.transition='opacity '+(dark?1.8:1.2)+'s';fd.style.opacity=0}))};
 const eb=document.createElement('button');eb.textContent='Salir de los Poolrooms';eb.setAttribute?.('aria-hidden','true');eb.style.cssText='position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:8;display:none;width:auto;padding:10px 16px;font-size:13px;background:rgba(16,32,38,.78);border:1px solid rgba(185,238,245,.28);color:#f0fafb';document.body.appendChild(eb);

 // ---------- Sonido ambiente (eco cavernoso de atrio, rumor de agua, goteo estéreo)
 const A={nodes:null,drip:0,step:0,lx:0,lz:0,gt:0,offTimer:0},PRV=.15;
 function ambOn(){
  const C=AU.ctx;if(!C||A.nodes||!AU.nb)return;
  if(A.offTimer){clearTimeout(A.offTimer);A.offTimer=0}
  const g=C.createGain(),sm=C.createBiquadFilter(),echo=C.createDelay(1),fb=C.createGain(),wet=C.createGain();g.gain.value=0;
  sm.type='lowpass';sm.frequency.value=1650;sm.Q.value=.3;g.connect(sm);sm.connect(C.destination);
  echo.delayTime.value=.34;fb.gain.value=.25;wet.gain.value=.19;sm.connect(echo);echo.connect(fb);fb.connect(echo);echo.connect(wet);wet.connect(C.destination);
  const o1=C.createOscillator(),o2=C.createOscillator(),og=C.createGain();o1.type='sine';o1.frequency.value=50;o2.type='sine';o2.frequency.value=100.4;og.gain.value=.0045;o1.connect(og);o2.connect(og);og.connect(g);o1.start();o2.start();
  const ns=C.createBufferSource(),nf=C.createBiquadFilter(),ng=C.createGain(),lf=C.createOscillator(),lg=C.createGain(),lq=C.createGain();ns.buffer=AU.nb;ns.loop=true;nf.type='lowpass';nf.frequency.value=320;ng.gain.value=.16;ns.connect(nf);nf.connect(ng);ng.connect(g);
  lf.type='sine';lf.frequency.value=.06;lg.gain.value=.04;lq.gain.value=48;lf.connect(lg);lg.connect(ng.gain);lf.connect(lq);lq.connect(nf.frequency);lf.start();ns.start();
  A.nodes={g,sm,echo,fb,wet,o1,o2,ns,lf};A.gt=0;g.gain.setTargetAtTime(AU.on&&S.on?PRV:0,C.currentTime,1.5);
 }
 function ambOff(){
  const C=AU.ctx;if(!A.nodes||!C)return;const n=A.nodes;A.nodes=null;n.g.gain.setTargetAtTime(0,C.currentTime,.3);
  if(A.offTimer)clearTimeout(A.offTimer);
  A.offTimer=setTimeout(()=>{A.offTimer=0;try{n.o1.stop();n.o2.stop();n.ns.stop();n.lf.stop();n.g.disconnect();n.sm.disconnect();n.echo.disconnect();n.fb.disconnect();n.wet.disconnect()}catch(e){typeof __bw==='function'&&__bw('18-poolrooms#1',e)}},1200);
 }
 function dripSnd(){
  const C=AU.ctx;if(!C||!AU.on||!P.on||!S.on||document.hidden||window.__boisGuideOverlayOpen)return;
  const f=1150+Math.random()*950,t=C.currentTime,pan=C.createStereoPanner?C.createStereoPanner():null,out=C.createGain(),lp=C.createBiquadFilter();
  lp.type='lowpass';lp.frequency.value=2600;out.gain.value=1;
  if(pan){pan.pan.value=Math.random()*1.4-.7;lp.connect(out);out.connect(pan);pan.connect(C.destination)}else{lp.connect(out);out.connect(C.destination)}
  for(let k=0;k<2;k++){
   const o=C.createOscillator(),g=C.createGain();o.type='sine';o.frequency.setValueAtTime(f*(1-k*.04),t+k*.28);o.frequency.exponentialRampToValueAtTime(f*.55,t+k*.28+.09);
   g.gain.setValueAtTime(.0001,t+k*.28);g.gain.exponentialRampToValueAtTime(.026/(1+k*1.9),t+k*.28+.006);g.gain.exponentialRampToValueAtTime(.0001,t+k*.28+.15);
   o.connect(g);g.connect(lp);o.start(t+k*.28);o.stop(t+k*.28+.18);
   if(k===1)o.onended=()=>{try{lp.disconnect();out.disconnect();if(pan)pan.disconnect()}catch(e){typeof __bw==='function'&&__bw('18-poolrooms#2',e)}};
  }
 }

 // ---------- Iluminación dinámica sin asignaciones por cuadro (top-K con histéresis)
 const _topD=new Float64Array(K),_topI=new Int32Array(K),_keep=new Uint8Array(K),_taken=new Uint8Array(K);
 function lights(force){
  const px=S.x,pz=S.z;
  for(let i=0;i<K;i++){_topD[i]=1e18;_topI[i]=-1;_keep[i]=0;_taken[i]=0}
  for(let i=0;i<FXS.length;i++){
   const f=FXS[i],dx=f.x-px,dz=f.z-pz,cpPen=f.cp>cpStage+1?600:0,d=dx*dx+dz*dz+cpPen+(f.dead?1e5:0);
   if(d>=_topD[K-1])continue;
   let p=K-1;while(p>0&&d<_topD[p-1]){_topD[p]=_topD[p-1];_topI[p]=_topI[p-1];p--}_topD[p]=d;_topI[p]=i;
  }
  let changed=!!force;
  if(!force){for(let j=0;j<P.L.length;j++){const L=P.L[j];if(L.fx<0)continue;for(let i=0;i<K;i++)if(_topI[i]===L.fx){_keep[j]=1;_taken[i]=1;break}}}
  let ti=0;
  for(let j=0;j<P.L.length;j++){
   if(_keep[j])continue;
   while(ti<K&&(_taken[ti]||_topI[ti]<0))ti++;
   const L=P.L[j];
   if(ti>=K){if(L.fx!==-1){L.fx=-1;L.l.intensity=0;changed=true}continue}
   const fi=_topI[ti++];_taken[ti-1]=1;L.fx=fi;const f=FXS[fi];
   L.l.position.set(f.x,f.y,f.z);L.l.target.position.set(f.x,PY-1,f.z);L.l.color.setHex(f.col);L.l.angle=f.sky?1.12:1.0;changed=true;
  }
  if(changed)R.shadowMap.needsUpdate=true;
 }
 function cullChunks(){const px=S.x,pz=S.z,R2=168*168;for(let i=0;i<P.chunks.length;i++){const c=P.chunks[i],dx=c.cx-px,dz=c.cz-pz,vis=(dx*dx+dz*dz)<R2;for(let j=0;j<c.meshes.length;j++)if(c.meshes[j].visible!==vis)c.meshes[j].visible=vis}}
 const setPanel=(f,k)=>{if(!f.attr)return;const a=f.attr.array,s=f.st*3,b=f.base;for(let i=0;i<6;i++){a[s+i*3]=b[0]*k;a[s+i*3+1]=b[1]*k;a[s+i*3+2]=b[2]*k}f.attr.needsUpdate=true};

 let lt_=0,tt_=0;
 P.upd=dt=>{
  tt_+=dt;lt_-=dt;
  if(P.shOn!==R.shadowMap.enabled){P.shOn=R.shadowMap.enabled;P.scene.traverse(o=>{const m=o.material;if(!m)return;const ms=Array.isArray(m)?m:[m];for(const mat of ms)if(mat&&!mat.isMeshBasicMaterial)mat.needsUpdate=true});for(let idx=0;idx<P.L.length;idx++)P.L[idx].l.castShadow=P.shOn&&idx<KS;lights(true)}
  if(lt_<=0){lt_=.35;lights(false);cullChunks()}
  for(const f of FXS){if(f.dead||f.sky||!f.flick||f.cp>cpStage+1)continue;f.pt-=dt;if(f.pt<=0){const burst=Math.random()<.35;f.on=burst?(Math.random()<.5?0:1):(Math.random()<.9?1:0);f.pt=burst?.03+Math.random()*.09:.4+Math.random()*3.5;setPanel(f,(f.on?1:.22)*(f.cp<=cpStage?1:.5))}f.f=f.on?1:.15}
  for(const L of P.L){
   if(L.fx<0)continue;
   const f=FXS[L.fx];
   const cpMul=f.cp<=cpStage?1:(f.cp===cpStage+1?(.52+.22*Math.sin(tt_*2.2+f.x*.15)):.16);
   L.l.intensity=f.dead?0:f.int*cpMul*(f.sky?(1+.04*Math.sin(tt_*.6)):f.f);
  }
  P.rip.offset.x+=dt*.012;P.rip.offset.y+=dt*.006;P.ca.offset.x+=dt*.02;P.ca.offset.y+=dt*.013;P.cb.offset.x-=dt*.015;P.cb.offset.y+=dt*.019;P.sm.opacity=.19+.04*Math.sin(tt_*.5);
  const dp=P.du,cx=S.x,cz=S.z;for(let i=0;i<dp.length/3;i++){let x=dp[i*3]+Math.sin(tt_*.3+i)*.05*dt*10,y=dp[i*3+1]-.03*dt*10,z=dp[i*3+2]+Math.cos(tt_*.27+i*1.3)*.05*dt*10;if(y<-.4)y=WH-.6;if(x>16)x-=32;else if(x<-16)x+=32;if(z>16)z-=32;else if(z<-16)z+=32;dp[i*3]=x;dp[i*3+1]=y;dp[i*3+2]=z}
  P.dust.position.set(cx,PY+.3,cz);P.dg.attributes.position.needsUpdate=true;
  const muted=document.hidden||!!window.__boisGuideOverlayOpen;
  if(AU.ctx&&AU.on&&!muted&&S.on){if(!A.nodes)ambOn();A.drip-=dt;if(A.drip<=0){A.drip=2.4+Math.random()*5.6;dripSnd()}}
  if(A.nodes&&AU.ctx){A.gt-=dt;if(A.gt<=0){A.gt=.25;A.nodes.g.gain.setTargetAtTime(AU.on&&S.on&&!muted?PRV:0,AU.ctx.currentTime,.35)}}
  const mv=Math.hypot(S.x-A.lx,S.z-A.lz);A.lx=S.x;A.lz=S.z;A.step+=mv;
  if(A.step>1.9){A.step=0;const wet=fyAt(S.x,S.z)<PY-.44;if(wet){auHit(900,.26,.06,'bandpass');auHit(2800,.1,.015,'highpass')}else auHit(520,.14,.07,'lowpass')}
 };

 let preloadQueued=false,preloadStarted=false;
 P.preload=(opts)=>{
  opts=opts||{};
  if(P.built){loadLog.state='ready';return Promise.resolve(loadLog)}
  if(P.loadPromise)return P.loadPromise;
  P.loadState='queued';preloadQueued=true;
  P.loadPromise=new Promise((resolve,reject)=>{
   const finish=(workMs)=>{
    loadLog.ended=performance.now();loadLog.totalMs=+workMs.toFixed(2);loadLog.state='ready';
    loadLog.resources={
     geometries:R&&R.info&&R.info.memory?R.info.memory.geometries:null,
     textures:R&&R.info&&R.info.memory?R.info.memory.textures:null,
     programs:R&&R.info&&R.info.programs?R.info.programs.length:null
    };
    loadMark('complete',loadLog.totalMs,loadLog.resources);
    P.loadState='ready';resolve(loadLog);
   };
   const fail=(e)=>{preloadStarted=false;P.loadState='error';loadLog.state='error';loadLog.error=String(e&&e.message||e);reject(e)};
   const run=()=>{preloadQueued=false;if(P.built){P.loadState='ready';resolve(loadLog);return}if(preloadStarted)return;preloadStarted=true;P.loadState='building';try{
    build();
    let workMs=loadLog.totalMs||0;
    if(opts.priority){
     if(!P.on)workMs+=warmup();
     finish(workMs);
     return;
    }
    setTimeout(()=>{
     try{
      if(!P.on)workMs+=warmupCompile();
      if(P.on){finish(workMs);return}
      setTimeout(()=>{
       try{
        if(!P.on)workMs+=warmupRender();
        finish(workMs);
       }catch(e){fail(e)}
      },16);
     }catch(e){fail(e)}
    },16);
   }catch(e){fail(e)}};
   try{
    if(opts.priority)setTimeout(run,0);
    else if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:1200});
    else setTimeout(run,180);
   }catch(e){setTimeout(run,0)}
  });
  return P.loadPromise;
 };

 let prEnterAge=0;
 P.enter=(retPos,retYaw)=>{
  if(P.on)return;if(!P.built){build()}
  window.__boisSitting=false;for(const k in keys)keys[k]=0;jumpQ=false;
  P.on=true;prEnterAge=0;
  if(Array.isArray(retPos)&&retPos.length>=2){P.ret=[retPos[0],retPos[1]];P.retYaw=typeof retYaw==='number'?retYaw:S.yaw}
  else{P.ret=[S.x,S.z];P.retYaw=S.yaw}
  S.x=0;S.z=0;S.y=PY+.02;S.vy=0;S.yaw=0;S.pitch=0;S.sw=false;S.fly=false;S.crouch=false;S.ladder=null;A.lx=S.x;A.lz=S.z;A.step=0;
  cam.far=115;cam.updateProjectionMatrix();eb.style.display='block';eb.setAttribute?.('aria-hidden','false');flash(true);
  try{if(AU.wg&&AU.ctx)AU.wg.gain.setTargetAtTime(0,AU.ctx.currentTime,.12);if(AU.wf&&AU.ctx)AU.wf.frequency.setTargetAtTime(180,AU.ctx.currentTime,.2)}catch(e){typeof __bw==='function'&&__bw('18-poolrooms#3',e)}
  showMsg('🏊 Galería del Lago (Nivel 37) · Sube la escalera sur o pulsa Retroceso para volver');
  cullChunks();lights(true);
 };

 P.exit=()=>{
  if(!P.on)return;P.on=false;
  if(typeof window!=='undefined'&&typeof window.__boisSetPoolPortalCooldown==='function')window.__boisSetPoolPortalCooldown(3.2);
  S.x=P.ret[0];S.z=P.ret[1];
  const gh=typeof ground==='function'?ground(S.x,S.z,300):(typeof hAt==='function'?hAt(S.x,S.z):WL+.5);
  S.y=Math.max((typeof WL==='number'?WL:1.4)+.15,gh+.08);
  S.vy=0;S.sw=false;S.crouch=false;if(typeof P.retYaw==='number')S.yaw=P.retYaw;
  cam.far=2600;cam.updateProjectionMatrix();eb.style.display='none';eb.setAttribute?.('aria-hidden','true');flash(false);showMsg('De vuelta en la isla');ambOff();
  try{if(AU.wg&&AU.ctx)AU.wg.gain.setTargetAtTime(0,AU.ctx.currentTime,.35)}catch(e){typeof __bw==='function'&&__bw('18-poolrooms#4',e)}
 };

 P.step=dt=>{
  prEnterAge+=dt;
  curY=S.y;const sp=(keys.ShiftLeft?7.2:4.3)*(fyAt(S.x,S.z)<PY-.44?.72:1);
  let fx=window.__boisSitting?0:(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-jv.y,sx=window.__boisSitting?0:(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+jv.x;
  const L=Math.hypot(fx,sx);if(L>1){fx/=L;sx/=L}
  const sn=Math.sin(S.yaw),cs=Math.cos(S.yaw),vx=(-sn*fx+cs*sx)*sp*dt,vz=(-cs*fx-sn*sx)*sp*dt;
  if(!hit(S.x+vx,S.z))S.x+=vx;if(!hit(S.x,S.z+vz))S.z+=vz;
  const f=fyAt(S.x,S.z);if(jumpQ&&S.y<=f+.05)S.vy=6.5;jumpQ=false;
  if(S.y<f-.01&&S.vy<=0)S.y+=(f-S.y)*Math.min(1,dt*10);else{S.vy-=22*dt;S.y+=S.vy*dt;if(S.y<=f){S.y=f;S.vy=0}}
  if(prEnterAge>.8&&Math.abs(S.x)<1.95&&S.z>=7.85&&S.y>=PY+.95){P.exit();return}
  if(P.built)P.upd(dt);
 };

 eb.onclick=()=>P.exit();
 const onPrKeyDown=e=>{if(e.code!=='Backspace'||!P.on)return;if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;if(window.__boisGuideOverlayOpen)return;const ca=typeof camAlbum!=='undefined'?camAlbum:document.getElementById('camAlbum');if(ca&&ca.style&&ca.style.display!=='none')return;e.preventDefault();P.exit()};
 addEventListener('keydown',onPrKeyDown);
 let prDisposed=false;
 P.dispose=()=>{
  if(prDisposed)return;prDisposed=true;
  P.on=false;
  if(A.offTimer){clearTimeout(A.offTimer);A.offTimer=0}
  if(A.nodes){const n=A.nodes;A.nodes=null;try{n.o1.stop();n.o2.stop();n.ns.stop();n.lf.stop();n.g.disconnect();n.sm.disconnect();n.echo.disconnect();n.fb.disconnect();n.wet.disconnect()}catch(_){}}
  try{typeof removeEventListener==='function'&&removeEventListener('keydown',onPrKeyDown)}catch(_){}
  try{fd.remove?.()}catch(_){}
  try{eb.remove?.()}catch(_){}
  if(P.scene){
   const dMat=m=>{if(!m)return;for(const tk of['map','bumpMap','roughnessMap','normalMap'])try{m[tk]?.dispose?.()}catch(_){}try{m.dispose?.()}catch(_){}};
   try{P.scene.traverse?.(o=>{try{o.geometry?.dispose?.()}catch(_){}const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)dMat(m)})}catch(_){}
   P.scene=null;
  }
  for(const k of['rip','ca','cb','sm','dg']){try{P[k]?.dispose?.()}catch(_){}P[k]=null}
  P.chunks=[];P.pillars=null;P.L=[];P.built=false;
 };
 if(typeof window!=='undefined'&&typeof window.__boisRegisterDisposable==='function')window.__boisRegisterDisposable(P.dispose);
 P.geo={O,CW,N,PY,WH,ty,fyAt,hit,CB,cpAt,rooms:ROOMS};return P;
})();
