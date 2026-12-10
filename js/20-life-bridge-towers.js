/* BOIS.IO · 20-life-bridge-towers.js — Vida ambiental, puente y torres gemelas
   (líneas 2078–2146 de BOIS_IO_v119_Optimizado.html) */
/* v53: vida ambiental — luciérnagas (noche), polen e insectos (día) y estrellas fugaces */
// v107: control de resolución adaptativa con histéresis para evitar oscilaciones visibles.
let __fpsLowTime=0,__fpsHighTime=0;
let LIFE=null,LIFE_OFF=false;
function mkLife(){const g=new THREE.Group();scene.add(g);const R_=Math.random;
 const VS='attribute float aP,aK,aOn;uniform float uT,uA,uS,uM;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float b=pow(max(sin(uT*(.8+aK*1.6)+aP*6.283),0.),2.);vA=mix(1.,b,uM)*uA*aOn;gl_PointSize=min(uS*(260./max(-mv.z,1.)),30.);}',
  FS='varying float vA;uniform vec3 uC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-r,0.),2.)*vA;gl_FragColor=vec4(uC*a,1.);}';
 const mk=(N,col,size,mode,R,hmin,hmax)=>{const pos=new Float32Array(N*3),P=new Float32Array(N),K=new Float32Array(N),On=new Float32Array(N),S=[];
  for(let i=0;i<N;i++){P[i]=R_();K[i]=R_();S.push({x:0,z:0,h:hmin+R_()*(hmax-hmin),vx:0,vz:0,ph:R_()*6.283,first:true})}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('aP',new THREE.BufferAttribute(P,1));geo.setAttribute('aK',new THREE.BufferAttribute(K,1));const aOn=new THREE.BufferAttribute(On,1);aOn.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('aOn',aOn);
  const mat=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:0},uS:{value:size},uM:{value:mode},uC:{value:new THREE.Color(col)}},vertexShader:VS,fragmentShader:FS,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),pts=new THREE.Points(geo,mat);pts.frustumCulled=false;g.add(pts);
  return{pts,geo,pos,On,aOn,S,mat,N,R,spd:mode>.5?1.1:2.2,place(s,i){for(let t=0;t<5;t++){const a=R_()*6.283,d=Math.sqrt(R_())*R;s.x=cam.position.x+Math.cos(a)*d;s.z=cam.position.z+Math.sin(a)*d;if(hAt(s.x,s.z)>WL+.5){On[i]=1;return}}On[i]=0}}};
 const ff=mk(touch?45:90,0xc8ff6a,2.2,1,38,.5,3),po=mk(touch?35:70,0xfff2b0,1.1,.35,34,.8,5);
 ff.pts.visible=false;po.pts.visible=false;
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));lg.setAttribute('color',new THREE.BufferAttribute(new Float32Array([0,0,0,1,1,1]),3));
 const ml=new THREE.Line(lg,new THREE.LineBasicMaterial({vertexColors:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));ml.frustumCulled=false;ml.visible=false;g.add(ml);
 let mt=4+R_()*8,m=null,warmed=0;
 const _msH=new THREE.Vector3(),_msT=new THREE.Vector3(),_msA=new THREE.Vector3(),_msD=new THREE.Vector3();
 const run=(c,dt,tt,A)=>{c.mat.uniforms.uT.value=tt;c.mat.uniforms.uA.value=A;if(A<=.01){c.pts.visible=false;return}c.pts.visible=true;const cx=cam.position.x,cz=cam.position.z;let onDirty=false;
  for(let i=0;i<c.N;i++){const s=c.S[i];let dx=s.x-cx,dz=s.z-cz;if(s.first||dx*dx+dz*dz>c.R*c.R){s.first=false;c.place(s,i);onDirty=true;dx=s.x-cx;dz=s.z-cz}
   s.vx+=Math.sin(tt*.7+s.ph*3)*dt*c.spd;s.vz+=Math.cos(tt*.6+s.ph*5)*dt*c.spd;s.vx*=1-dt*.8;s.vz*=1-dt*.8;s.x+=s.vx*dt;s.z+=s.vz*dt;
   const y=hAt(s.x,s.z)+s.h+Math.sin(tt*1.3+s.ph*7)*.35;c.pos[i*3]=s.x;c.pos[i*3+1]=y;c.pos[i*3+2]=s.z}
  c.geo.attributes.position.needsUpdate=true;if(onDirty)c.aOn.needsUpdate=true};
 return{g,upd(dt,tt){const ov=Math.max(0,1-SKY.ov*1.6),n=PC.night,d=PC.dusk,sp=!!window.__boisSpecialDate;
   const aF=Math.min(1,n*(sp?1.75:1.4)+d*.35)*ov,aP=(1-n)*(1-d*.5)*Math.max(0,1-SKY.ov*1.8)*.55;
   if(warmed<2){warmed++;if(warmed===1){run(ff,dt,tt,aF);po.pts.visible=false;return}run(ff,dt,tt,aF);run(po,dt,tt,aP);return}
   run(ff,dt,tt,aF);run(po,dt,tt,aP);
   mt-=dt;if(!m&&mt<=0){mt=sp?(2.5+R_()*5):(7+R_()*14);if(n>.7&&SKY.ov<.3){const a=R_()*6.283,e=.45+R_()*.5,ce=Math.cos(e);_msD.set(R_()-.5,-.35-R_()*.3,R_()-.5).normalize();_msA.set(Math.sin(a)*ce,Math.sin(e),Math.cos(a)*ce);m={t:0,A:_msA,D:_msD}}}
   if(m){m.t+=dt;_msH.copy(m.A).multiplyScalar(2000).addScaledVector(m.D,m.t*900).add(cam.position);_msT.copy(_msH).addScaledVector(m.D,-220);const p=lg.attributes.position.array;p[0]=_msT.x;p[1]=_msT.y;p[2]=_msT.z;p[3]=_msH.x;p[4]=_msH.y;p[5]=_msH.z;lg.attributes.position.needsUpdate=true;ml.material.opacity=Math.max(0,1-m.t/.9);ml.visible=true;if(m.t>.9){m=null;ml.visible=false}}}}}
function lifeFrame(dt,tt){if(LIFE_OFF)return;try{if(!LIFE){LIFE=mkLife();LIFE.g.visible=false;return}const on=!PR.on&&!uw;LIFE.g.visible=on;if(on)LIFE.upd(dt,tt)}catch(e){LIFE_OFF=true;console.error('Vida',e);if(LIFE)LIFE.g.visible=false}}
window.__boisWarmupLife=function(){if(LIFE_OFF||LIFE||typeof THREE==='undefined'||typeof scene==='undefined'||!scene)return false;try{LIFE=mkLife();LIFE.g.visible=false;return true}catch(e){return false}};
// ---------- v58: puente. Mejora de la losa negra original ("floor (1)": 141 x 10 m a ras del agua): cubierta de asfalto con marcas,
// bordillos, barandas, farolas, pilares hasta el fondo y dos torres con cables. La losa original se conserva debajo (como viga y como colisión).
{const BR={cx:99,cz:-174.4,ang:.98283,L:140.7,W:9.8,yt:1.97,yb:1.43},hw=BR.W/2,hl=BR.L/2,yt=BR.yt,cs=Math.cos(BR.ang),sn=Math.sin(BR.ang);
 const g=new THREE.Group();g.position.set(BR.cx,0,BR.cz);g.rotation.y=BR.ang;scene.add(g);
 const W2=(x,z)=>[BR.cx+x*cs+z*sn,BR.cz-x*sn+z*cs];   // coordenadas locales (x a lo largo, z a lo ancho) -> mundo
 const stdM=(c,r,m)=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:r,metalness:m||0});
 const add=(geo,mat,x,y,z,sh)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=!!sh;m.receiveShadow=true;g.add(m);return m};
 // cubierta: asfalto con ruido, líneas de borde y línea central discontinua
 const dk=canvasTex(2048,256,(x,w,h)=>{x.fillStyle='#2c2e33';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=40+Math.random()*40|0;x.fillStyle=`rgba(${v},${v},${v+3},.35)`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}
  x.fillStyle='#e9e6dc';x.fillRect(0,h*.045,w,5);x.fillRect(0,h*.955-5,w,5);const dl=3/BR.L*w;x.fillStyle='#f0c93a';for(let p=dl*.5;p<w;p+=dl*2)x.fillRect(p,h/2-3,dl,6)});
 add(new THREE.PlaneGeometry(BR.L,BR.W).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:dk,roughness:.92}),0,yt+.03,0);
 // bordillos
 const cm=stdM(0xb9b6ae,.9);for(const s of[-1,1])add(new THREE.BoxGeometry(BR.L,.28,.55),cm,0,yt+.14,s*(hw-.27));
 // barandas: postes instanciados + dos pasamanos
 const sm=stdM(0x8d949a,.45,.6),np=Math.floor(BR.L/3)+1,posts=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,1.1,.12),sm,np*2),M4=new THREE.Matrix4();
 for(let i=0,k=0;i<np;i++)for(const s of[-1,1])posts.setMatrixAt(k++,M4.makeTranslation(-hl+i*(BR.L/(np-1)),yt+.83,s*(hw-.1)));
 posts.userData.noMerge=true;if(window.__boisComputeInstBounds)window.__boisComputeInstBounds(posts);else posts.frustumCulled=false;g.add(posts);
 for(const s of[-1,1])for(const y of[.55,1.0])add(new THREE.BoxGeometry(BR.L,.07,.07),sm,0,yt+.28+y,s*(hw-.1));
 // farolas (cabeza emisiva) alternadas a cada lado
 const hm=new THREE.MeshBasicMaterial({color:0xfff0c4}),pm=stdM(0x4b4f55,.5,.5);
 for(let x=-hl+12,i=0;x<hl-8;x+=23,i++){const s=i%2?1:-1,zz=s*(hw-.25);add(new THREE.CylinderGeometry(.07,.09,5.2,8),pm,x,yt+2.88,zz);add(new THREE.BoxGeometry(.1,.08,1.1),pm,x,yt+5.4,zz-s*.5);add(new THREE.BoxGeometry(.24,.12,.5),hm,x,yt+5.33,zz-s*1.0)}
 // pilares de concreto hasta el fondo
 const pc=stdM(0xb2aea5,.95),pier=(x,z,r0,r1)=>{const w=W2(x,z),bed=hAt(w[0],w[1]),h=BR.yb-bed+.4;if(h>.4)add(new THREE.CylinderGeometry(r0,r1,h,10),pc,x,bed-.2+h/2,z,true)};
 for(let x=-hl+10;x<hl-5;x+=18)for(const s of[-1,1])pier(x,s*(hw-1.3),.55,.7);
 // dos torres con cables (atirantado)
 const tw=stdM(0xcfcac0,.9),px2=[-hl*.36,hl*.36],cp=[];
 for(const px of px2){for(const s of[-1,1]){add(new THREE.BoxGeometry(.9,24+yt-BR.yb+1.5,1),tw,px,(BR.yb-1.5+yt+24)/2,s*(hw+.6),true);pier(px,s*(hw+.6),1.1,1.4)}
  add(new THREE.BoxGeometry(.9,.7,2*(hw+.6)+1),tw,px,yt+23.6,0,true);add(new THREE.BoxGeometry(.9,.5,2*(hw+.6)+1),tw,px,yt+14,0,true);
  for(const s of[-1,1])for(let d=6;d<=50;d+=6)for(const q of[-1,1]){const x=px+q*d;if(Math.abs(x)>hl-1)continue;cp.push(px,yt+22.8,s*(hw+.6),x,yt+.4,s*(hw-.1))}}
 const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(cp,3));const cb=new THREE.LineSegments(cg,new THREE.LineBasicMaterial({color:0xe7ebee}));cb.userData.noMerge=true;cb.frustumCulled=false;g.add(cb);
 window.__boisMergeStaticGroup?.(g);g.updateMatrix();g.matrixAutoUpdate=false}
// ---------- v59 + v191: Torres Gemelas fieles al lore ("Diapasones huecos, Reloj Astronómico y Repetidor Frecuencia 29")
// Arquitectura de vidrio resonante con coronas en diapasón, aros astronómicos móviles, haces nocturnos y pasarela caminable.
{const TWR=[[-46.67, -24.97, -27.23, -6.53, 4.0, 110.17], [-10.09, 11.61, -26.6, -5.9, 4.0, 110.17]],glowM=[],bcM=new THREE.SpriteMaterial({map:sunTex,color:0xff3b2a,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}),
 bmM=new THREE.MeshBasicMaterial({color:0xb8e8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}),beams=[],animGimbals=[],animHands=[],animCoreMats=[];
 const twrLin=c=>new THREE.Color(c).convertSRGBToLinear();
 const slateMat=new THREE.MeshStandardMaterial({color:twrLin(0x415362),roughness:.36,metalness:.68});
 const copperMat=new THREE.MeshStandardMaterial({color:twrLin(0xc48b4d),roughness:.28,metalness:.82});
 const darkFrameMat=new THREE.MeshStandardMaterial({color:twrLin(0x212d37),roughness:.48,metalness:.66});
 const dialFaceMat=new THREE.MeshStandardMaterial({color:twrLin(0x16222c),roughness:.55,metalness:.35});
 const cyanGlowMat=new THREE.MeshBasicMaterial({color:0x8be6f5,transparent:true,opacity:.28,depthWrite:false});
 const amberGlowMat=new THREE.MeshBasicMaterial({color:0xffd38a,transparent:true,opacity:.22,depthWrite:false});
 animCoreMats.push({m:cyanGlowMat,base:.24,night:.72},{m:amberGlowMat,base:.18,night:.78});

 TWR.forEach((q,k)=>{const [x0,x1,z0,z1,y0,y1_]=q,w=x1-x0,d=z1-z0,h=y1_-y0,cx=(x0+x1)/2,cz=(z0+z1)/2,cy=(y0+y1_)/2;
  // Fachada de vidrio reflectante con retícula armónica y atrio central limpio
  const gT=canvasTex(256,1024,(x,W,H)=>{
   const g=x.createLinearGradient(0,0,0,H);
   g.addColorStop(0,'#cde7f4');g.addColorStop(.45,'#7daec8');g.addColorStop(1,'#537e9b');
   x.fillStyle=g;x.fillRect(0,0,W,H);
   // Franja central translúcida que deja leer el núcleo hueco del diapasón
   const cg=x.createLinearGradient(W*.34,0,W*.66,0);
   cg.addColorStop(0,'rgba(170,224,244,0)');cg.addColorStop(.5,'rgba(220,246,255,.32)');cg.addColorStop(1,'rgba(170,224,244,0)');
   x.fillStyle=cg;x.fillRect(W*.34,0,W*.32,H);
   // Anillos de forjado cada 6 m (17 niveles) con líneas sutiles de calibración
   for(let r=0;r<17;r++){
    const yy=r*H/17;
    x.fillStyle=r===7?'rgba(20,38,52,.62)':'rgba(28,48,66,.44)';
    x.fillRect(0,yy,W,H/17*(r===7?.24:.15));
   }
   // Montantes verticales finos
   x.strokeStyle='rgba(232,244,252,.78)';x.lineWidth=2.5;
   for(let i=0;i<=7;i++){x.beginPath();x.moveTo(i*W/7,0);x.lineTo(i*W/7,H);x.stroke()}
  }),
  // Emisivo nocturno calibrado (filamentos verticales de diapasón + bandas horarias, sin cubículos de oficina)
  eT=canvasTex(256,1024,(x,W,H)=>{
   x.fillStyle='#000';x.fillRect(0,0,W,H);
   // Filamentos verticales laterales cálidos
   for(const colIdx of [1,5]){
    const gx=colIdx*W/7+W/14;
    const lg=x.createLinearGradient(0,0,0,H);
    lg.addColorStop(0,'#ffde9e');lg.addColorStop(.5,'#f7b863');lg.addColorStop(1,'#9de6f5');
    x.fillStyle=lg;x.fillRect(gx-2.5,0,5,H);
   }
   // Pulso central tenue color cian en el eje del atrio
   x.fillStyle='rgba(128,232,248,.68)';
   x.fillRect(W*.5-3,0,6,H);
   // Bandas de sincronización nocturna por nivel
   for(let r=1;r<17;r++){
    const yy=r*H/17+H/34;
    x.fillStyle=(r===7||r===16)?'rgba(155,238,252,.92)':'rgba(255,214,148,.48)';
    x.fillRect(W/7+4,yy-2,W*5/7-8,r===7?5:2.5);
   }
  });
  const sk=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({map:gT,transparent:true,opacity:.86,roughness:.10,metalness:.36,side:THREE.DoubleSide,depthWrite:false}));
  sk.position.set(cx,cy,cz);sk.renderOrder=1;scene.add(sk);
  const gm=new THREE.MeshBasicMaterial({map:eT,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0});glowM.push(gm);
  const gl=new THREE.Mesh(new THREE.BoxGeometry(w+.18,h,d+.18),gm);gl.position.set(cx,cy,cz);gl.renderOrder=2;scene.add(gl);
  for(const sx of[-1,1])for(const sz of[-1,1]){const s=new THREE.Sprite(bcM);s.scale.setScalar(15);s.position.set(cx+sx*(w/2-.55),y1_+1.1,cz+sz*(d/2-.55));scene.add(s)}
  const bm=new THREE.Mesh(new THREE.CylinderGeometry(1.75,2.6,540,16,1,true),bmM);bm.position.set(cx,y1_+278,cz);bm.frustumCulled=false;scene.add(bm);beams.push(bm);

  // v153 + v191: estructura y coronación en DIAPASÓN HUECO con costillas acústicas y reloj astronómico
  {const twrGrp=new THREE.Group();scene.add(twrGrp);
   const tg=new THREE.MeshStandardMaterial({color:twrLin(0x9bc9df),roughness:.14,metalness:.32,transparent:true,opacity:.52,depthWrite:false}),
   ad=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(ry)m.rotation.y=ry;if(rz)m.rotation.z=rz;twrGrp.add(m);return m};
   // Pilares esquineros y contrafuertes exteriores de cobre/acero
   for(const sx of[-1,1])for(const sz of[-1,1]){
    ad(new THREE.BoxGeometry(.78,h,.78),slateMat,cx+sx*(w/2+.06),cy,cz+sz*(d/2+.06));
    ad(new THREE.BoxGeometry(.22,h-.8,.22),copperMat,cx+sx*(w/2+.42),cy,cz+sz*(d/2+.42));
   }
   // Flautas acústicas verticales en las fachadas norte y sur (frente al lago y la plaza)
   for(const sz of[-1,1])for(const ox of[-6.2,-3.1,3.1,6.2]){
    ad(new THREE.BoxGeometry(.22,h-.5,.26),copperMat,cx+ox,cy,cz+sz*(d/2+.16));
   }
   // Bandas de calibración cada 18m + cinta luminosa de nivel pasarela (64.2m)
   for(let b=1;b<6;b++)ad(new THREE.BoxGeometry(w+.55,.52,d+.55),slateMat,cx,y0+h*b/6,cz);
   ad(new THREE.BoxGeometry(w+.8,.22,d+.8),cyanGlowMat,cx,64.22,cz);
   // Tensores internos del núcleo hueco (en esquinas del patio interior, despejando escaleras y pasillos)
   for(const sx of[-1,1])for(const sz of[-1,1]){
    ad(new THREE.CylinderGeometry(.09,.09,h-2,6),copperMat,cx+sx*4.6,cy,cz+sz*4.3);
   }
   for(const ry of[16.2,34.2,52.2,82.2,100.2]){
    ad(new THREE.BoxGeometry(8.6,.14,.14),cyanGlowMat,cx,ry,cz-4.2);
    ad(new THREE.BoxGeometry(8.6,.14,.14),cyanGlowMat,cx,ry,cz+4.2);
   }
   // Parapeto superior y base del diapasón (110.17m)
   ad(new THREE.BoxGeometry(w+1.1,1.2,d+1.1),slateMat,cx,y1_+.6,cz);
   ad(new THREE.BoxGeometry(w+1.2,.24,d+1.2),amberGlowMat,cx,y1_+1.26,cz);
   ad(new THREE.BoxGeometry(w*.74,4.2,d*.74),tg,cx,y1_+3.3,cz);
   // Cuna en U y dos brazos monumentales del diapasón mirando al mar
   ad(new THREE.BoxGeometry(w*.84,1.3,3.6),darkFrameMat,cx,y1_+6.1,cz);
   for(const side of[-1,1]){
    const px=cx+side*(w*.31);
    ad(new THREE.BoxGeometry(2.15,18.5,3.2),slateMat,px,y1_+15.8,cz);
    ad(new THREE.BoxGeometry(1.45,7.2,2.4),slateMat,px,y1_+28.5,cz);
    // Filo acústico interior de cobre + tira luminosa
    ad(new THREE.BoxGeometry(.36,24.2,1.6),copperMat,px-side*.98,y1_+18.6,cz);
    ad(new THREE.BoxGeometry(.18,23.5,.36),cyanGlowMat,px-side*1.12,y1_+18.8,cz);
    ad(new THREE.BoxGeometry(.85,1.2,.85),amberGlowMat,px,y1_+32.6,cz);
   }
   // Antena / Repetidor Frecuencia 29 centrado entre los brazos del diapasón
   ad(new THREE.CylinderGeometry(.22,.46,11.5,10),darkFrameMat,cx,y1_+12.2,cz);
   ad(new THREE.CylinderGeometry(.09,.18,17.0,8),copperMat,cx,y1_+25.5,cz);
   ad(new THREE.TorusGeometry(2.2,.16,10,28),copperMat,cx,y1_+11.8,cz,Math.PI/2);
   // Reloj Astronómico en las fachadas Sur (hacia la plaza) y Norte (hacia el lago) a Y ≈ 19m
   for(const fz of[-1,1]){
    const dz=cz+fz*(d/2+.28);
    ad(new THREE.CylinderGeometry(3.2,3.2,.28,28),dialFaceMat,cx,19.2,dz,Math.PI/2);
    ad(new THREE.TorusGeometry(3.22,.20,10,32),copperMat,cx,19.2,dz+fz*.08);
    for(let ti=0;ti<12;ti++){
     const ang=ti*Math.PI/6;
     ad(new THREE.BoxGeometry(.14,.42,.12),amberGlowMat,cx+Math.sin(ang)*2.65,19.2+Math.cos(ang)*2.65,dz+fz*.14,0,0,-ang);
    }
    // Aguja solar animada (fuera de twrGrp para rotar sin romper el merge estático)
    const handPivot=new THREE.Group();
    handPivot.position.set(cx,19.2,dz+fz*.20);
    const hand=new THREE.Mesh(new THREE.BoxGeometry(.16,2.25,.12),amberGlowMat);
    hand.position.y=.92;
    handPivot.add(hand);
    const handCore=new THREE.Mesh(new THREE.SphereGeometry(.26,10,10),copperMat);
    handPivot.add(handCore);
    scene.add(handPivot);
    animHands.push({grp:handPivot,dir:k===0?1:-1,phase:fz>0?0:Math.PI});
   }
   // Aros de calibración astronómica girando entre los brazos del diapasón
   const gimbalA=new THREE.Group();gimbalA.position.set(cx,y1_+19.5,cz);
   const ringA=new THREE.Mesh(new THREE.TorusGeometry(4.1,.15,10,36),copperMat);
   const ringAGlow=new THREE.Mesh(new THREE.TorusGeometry(3.75,.07,8,32),cyanGlowMat);
   gimbalA.add(ringA,ringAGlow);scene.add(gimbalA);
   const gimbalB=new THREE.Group();gimbalB.position.set(cx,y1_+19.5,cz);
   const ringB=new THREE.Mesh(new THREE.TorusGeometry(3.05,.12,10,32),slateMat);
   const lensCore=new THREE.Mesh(new THREE.OctahedronGeometry(.88,1),cyanGlowMat);
   gimbalB.add(ringB,lensCore);scene.add(gimbalB);
   animGimbals.push({a:gimbalA,b:gimbalB,dir:k===0?1:-1});
   window.__boisMergeStaticGroup?.(twrGrp);twrGrp.updateMatrix();twrGrp.matrixAutoUpdate=false}
 });

// ---------- v141: pasarela aérea exterior entre las torres gemelas (caminable y fiel al lore).
{
 const A=TWR[0],B=TWR[1];
 const ax=A[1],bx=B[0],zA=(A[2]+A[3])/2,zB=(B[2]+B[3])/2;
 // Extiende ligeramente dentro de ambas losas de piso 10 (y=64.17) para un paso 100% continuo
 const x0=-26.55,x1=-8.50,cx=(x0+x1)/2,L=x1-x0,cz=(zA+zB)/2;
 const deckY=64.10,walkTopY=deckY+.165; // 64.265 m -> escalón natural de 9.5 cm desde 64.17 m
 const skyLin=c=>new THREE.Color(c).convertSRGBToLinear();
 const steel=new THREE.MeshStandardMaterial({color:skyLin(0x5e7382),roughness:.36,metalness:.74});
 const darkSteel=new THREE.MeshStandardMaterial({color:skyLin(0x23323e),roughness:.48,metalness:.66});
 const brass=new THREE.MeshStandardMaterial({color:skyLin(0xc48b4d),roughness:.30,metalness:.80});
 const glass=new THREE.MeshPhysicalMaterial({color:skyLin(0x9ed1e8),roughness:.12,metalness:.16,transparent:true,opacity:.30,side:THREE.DoubleSide,depthWrite:false});
 const floorGlass=new THREE.MeshPhysicalMaterial({color:skyLin(0xaee0f2),roughness:.09,metalness:.14,transparent:true,opacity:.44,side:THREE.DoubleSide,depthWrite:false});
 const floor=new THREE.MeshStandardMaterial({color:skyLin(0x253b47),roughness:.34,metalness:.50});
 const glow=new THREE.MeshBasicMaterial({color:0x95ecfa,transparent:true,opacity:.72});
 const warmGlow=new THREE.MeshBasicMaterial({color:0xffd896,transparent:true,opacity:.68});
 const skywalkGrp=new THREE.Group();scene.add(skywalkGrp);
 const addBridge=(geo,mat,x,y0,z,order=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y0,z);m.castShadow=true;m.receiveShadow=true;m.renderOrder=order;skywalkGrp.add(m);return m};

 // Viga-cajón estructural, costillas inferiores y piso de vidrio laminado con guías de carril
 addBridge(new THREE.BoxGeometry(L,.5,7.4),darkSteel,cx,deckY-.18,cz);
 // Pasarelas laterales sólidas + franja central de vidrio templado con canales luminosos
 addBridge(new THREE.BoxGeometry(L-.12,.11,6.8),floor,cx,deckY+.105,cz);
 addBridge(new THREE.BoxGeometry(L-.16,.045,5.3),floorGlass,cx,deckY+.175,cz,3);
 for(const dz of[-1.98,-.35,.35,1.98]){
  addBridge(new THREE.BoxGeometry(L-.4,.032,.075),Math.abs(dz)<.5?warmGlow:glow,cx,deckY+.162,cz+dz,4);
 }
 // Costillas inferiores visibles desde la plaza y desde abajo
 for(let x=x0+1.2;x<x1-.5;x+=2.15){
  addBridge(new THREE.BoxGeometry(.16,1.25,.16),steel,x,deckY-.72,cz-3.15);
  addBridge(new THREE.BoxGeometry(.16,1.25,.16),steel,x,deckY-.72,cz+3.15);
  addBridge(new THREE.BoxGeometry(2.15,.13,.13),brass,x+.95,deckY-1.25,cz);
 }
 // Laterales acristalados de seguridad (Norte y Sur) con pasamanos iluminados
 for(const side of[-1,1]){
  const zz=cz+side*3.44;
  addBridge(new THREE.BoxGeometry(L-.6,2.55,.12),glass,cx,deckY+1.42,zz,2);
  addBridge(new THREE.BoxGeometry(L-.3,.14,.20),steel,cx,deckY+.34,zz);
  addBridge(new THREE.BoxGeometry(L-.3,.16,.22),steel,cx,deckY+2.72,zz);
  for(let x=x0+.9;x<x1-.5;x+=2.25)addBridge(new THREE.BoxGeometry(.08,2.52,.11),steel,x,deckY+1.42,zz);
  addBridge(new THREE.BoxGeometry(L-.8,.04,.05),glow,cx,deckY+.48,zz-side*.12,4);
  addBridge(new THREE.BoxGeometry(L-.3,.16,.22),darkSteel,cx,deckY+2.92,cz+side*3.44);
 }
 for(let x=x0+1.1;x<x1-.5;x+=2.25)addBridge(new THREE.BoxGeometry(.09,.09,6.8),steel,x,deckY+3.02,cz);
 // Marcos portales en ambos extremos + prisma acústico colgante en el centro del puente
 for(const x of[ax-.1,bx+.1]){
  addBridge(new THREE.BoxGeometry(.36,3.25,8.0),steel,x,deckY+1.35,cz);
  addBridge(new THREE.BoxGeometry(.48,.12,8.15),glow,x,deckY+2.95,cz,4);
  // Pórtico central entre los dos carriles alineado con la columna central de la fachada
  addBridge(new THREE.BoxGeometry(.75,2.95,.65),brass,x,deckY+1.48,cz);
  addBridge(new THREE.BoxGeometry(.82,.16,.72),warmGlow,x,deckY+2.45,cz,4);
 }
 // Arco resonador central sobre el puente
 addBridge(new THREE.BoxGeometry(.22,3.1,.22),brass,cx,deckY+1.55,cz-3.32);
 addBridge(new THREE.BoxGeometry(.22,3.1,.22),brass,cx,deckY+1.55,cz+3.32);
 addBridge(new THREE.BoxGeometry(.24,.22,6.85),brass,cx,deckY+3.05,cz);
 addBridge(new THREE.OctahedronGeometry(.42,0),glow,cx,deckY+2.68,cz,4);

 // Guías luminosas en la plaza inferior (y=4.5) hacia los accesos de ambas torres
 addBridge(new THREE.BoxGeometry(11.5,.04,1.2),darkSteel,-17.53,4.51,cz);
 addBridge(new THREE.BoxGeometry(11.0,.025,.08),glow,-17.53,4.535,cz-.45,4);
 addBridge(new THREE.BoxGeometry(11.0,.025,.08),glow,-17.53,4.535,cz+.45,4);

 window.__boisMergeStaticGroup?.(skywalkGrp);skywalkGrp.updateMatrix();skywalkGrp.matrixAutoUpdate=false;

 // Registro de colisiones caminables y barandas de vidrio para la pasarela y piso 10 de ambas torres
 if(typeof window!=='undefined'&&typeof window.__boisAddWalkBox==='function'){
  // Suelo continuo desde dentro de Torre Oeste (-26.55) hasta dentro de Torre Este (-8.50)
  window.__boisAddWalkBox(x0,x1,deckY-1.1,walkTopY,cz-3.32,cz+3.32,'skywalk_deck');
 }
 if(typeof window!=='undefined'&&typeof window.__boisAddBlockBox==='function'){
  // Barandas de vidrio de la pasarela (impiden caer por los costados Norte y Sur)
  window.__boisAddBlockBox(ax-.2,bx+.2,deckY-.4,deckY+3.2,cz-3.65,cz-3.28,'skywalk_rail_n');
  window.__boisAddBlockBox(ax-.2,bx+.2,deckY-.4,deckY+3.2,cz+3.28,cz+3.65,'skywalk_rail_s');
  // Contención perimetral en el piso 10 (y=64.17) de ambas torres frente a los ventanales Default-Diffuse
  const fy0=63.6,fy1=69.5;
  // Torre Oeste (X[-46.32..-25.32], Z[-26.88..-6.88]): deja abierto el umbral de la pasarela en X=-25.8
  window.__boisAddBlockBox(-46.5,-45.8,fy0,fy1,-27.0,-6.7,'twrW_f10_west');
  window.__boisAddBlockBox(-46.5,-25.2,fy0,fy1,-27.1,-26.35,'twrW_f10_north');
  window.__boisAddBlockBox(-46.5,-25.2,fy0,fy1,-7.35,-6.6,'twrW_f10_south');
  window.__boisAddBlockBox(-26.2,-25.2,fy0,fy1,-26.8,cz-3.32,'twrW_f10_eastN');
  window.__boisAddBlockBox(-26.2,-25.2,fy0,fy1,cz+3.32,-6.8,'twrW_f10_eastS');
  // Torre Este (X[-9.74..11.26], Z[-26.25..-6.25]): deja abierto el umbral de la pasarela en X=-9.2
  window.__boisAddBlockBox(10.7,11.5,fy0,fy1,-26.4,-6.1,'twrE_f10_east');
  window.__boisAddBlockBox(-9.9,11.5,fy0,fy1,-26.5,-25.75,'twrE_f10_north');
  window.__boisAddBlockBox(-9.9,11.5,fy0,fy1,-6.75,-6.0,'twrE_f10_south');
  window.__boisAddBlockBox(-9.9,-8.9,fy0,fy1,-26.2,cz-3.32,'twrE_f10_westN');
  window.__boisAddBlockBox(-9.9,-8.9,fy0,fy1,cz+3.32,-6.2,'twrE_f10_westS');
 }

 // ---------- Ascensor Armónico (Planta Baja 4.50 m <-> Pasarela Aérea 64.17 m) en cada torre ----------
 const LIFTS=[
  {id:'west',name:'Torre Oeste',x:-30.2,z:-16.88,yBot:4.50,yTop:64.17},
  {id:'east',name:'Torre Este',x:-4.8,z:-16.25,yBot:4.50,yTop:64.17}
 ];
 const liftGrp=new THREE.Group();scene.add(liftGrp);
 const padRingGeo=new THREE.TorusGeometry(1.15,.075,10,32);padRingGeo.rotateX(Math.PI/2);
 const padDiscGeo=new THREE.CylinderGeometry(1.08,1.12,.09,24);
 const liftPlatforms=LIFTS.map(st=>{
  for(const py of[st.yBot,st.yTop]){
   const base=new THREE.Mesh(padRingGeo,brass);base.position.set(st.x,py+.05,st.z);liftGrp.add(base);
   const halo=new THREE.Mesh(padDiscGeo,cyanGlowMat);halo.position.set(st.x,py+.02,st.z);liftGrp.add(halo);
  }
  // Filamentos verticales guía del ascensor dentro del núcleo
  for(const a of[0,Math.PI*.5,Math.PI,Math.PI*1.5]){
   const rod=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,st.yTop-st.yBot+1.2,6),cyanGlowMat);
   rod.position.set(st.x+Math.cos(a)*1.16,(st.yBot+st.yTop)*.5+.5,st.z+Math.sin(a)*1.16);
   liftGrp.add(rod);
  }
  const plat=new THREE.Group();
  const deck=new THREE.Mesh(padDiscGeo,floorGlass);plat.add(deck);
  const rim=new THREE.Mesh(padRingGeo,warmGlow);rim.position.y=.03;plat.add(rim);
  plat.position.set(st.x,st.yBot+.04,st.z);
  scene.add(plat);
  return {st,plat};
 });

 const liftPrompt=document.createElement('div');
 liftPrompt.id='towerLiftPrompt';
 liftPrompt.style.cssText='position:fixed;left:50%;bottom:max(114px,calc(env(safe-area-inset-bottom) + 92px));transform:translate(-50%,6px);z-index:8;padding:7px 14px;background:rgba(12,17,21,.90);border:1px solid rgba(149,236,250,.44);color:#ecf8fc;font:12px/1.3 Georgia,serif;letter-spacing:.4px;pointer-events:none;opacity:0;transition:opacity .22s ease,transform .22s ease';
 liftPrompt.setAttribute?.('aria-hidden','true');
 document.body.appendChild(liftPrompt);

 let activeRide=null,lastPromptText='',echoCooldown=0,echoToastShown=false;
 const setLiftPrompt=txt=>{
  if(txt===lastPromptText)return;
  lastPromptText=txt;
  if(txt){
   liftPrompt.textContent=txt;
   liftPrompt.style.opacity='1';
   liftPrompt.style.transform='translate(-50%,0)';
  }else{
   liftPrompt.style.opacity='0';
   liftPrompt.style.transform='translate(-50%,6px)';
  }
 };
 const findNearbyStation=()=>{
  if(typeof S==='undefined'||!S.on||S.fly||S.sw||S.ladder||window.__boisSitting||window.__boisGuideOverlayOpen)return null;
  if((typeof CAR!=='undefined'&&CAR.on)||(typeof PR!=='undefined'&&PR.on))return null;
  for(let i=0;i<LIFTS.length;i++){
   const st=LIFTS[i],d=Math.hypot(S.x-st.x,S.z-st.z);
   if(d>2.35)continue;
   if(Math.abs(S.y-st.yBot)<=2.2)return {idx:i,st,atTop:false,targetY:st.yTop};
   if(Math.abs(S.y-st.yTop)<=2.2)return {idx:i,st,atTop:true,targetY:st.yBot};
  }
  return null;
 };
 const playLiftTone=up=>{
  try{
   const C=typeof AU!=='undefined'&&AU.on&&AU.ctx;if(!C)return;
   const t=C.currentTime,freqs=up?[220,330,440]:[440,330,220];
   freqs.forEach((f,i)=>{
    const o=C.createOscillator(),g=C.createGain(),t0=t+i*.16;
    o.type='sine';o.frequency.setValueAtTime(f,t0);
    g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.045,t0+.04);g.gain.exponentialRampToValueAtTime(.0001,t0+.55);
    o.connect(g);g.connect(C.destination);
    o.onended=()=>{try{o.disconnect();g.disconnect()}catch(_){}};
    o.start(t0);o.stop(t0+.6);
   });
  }catch(_){}
 };
 const playLakeEcho=()=>{
  try{
   const C=typeof AU!=='undefined'&&AU.on&&AU.ctx;if(!C)return;
   const t=C.currentTime;
   [293.66,440,587.33].forEach((f,i)=>{
    const o=C.createOscillator(),g=C.createGain(),t0=t+i*.12;
    o.type='triangle';o.frequency.setValueAtTime(f,t0);
    g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.026,t0+.06);g.gain.exponentialRampToValueAtTime(.0001,t0+1.15);
    o.connect(g);g.connect(C.destination);
    o.onended=()=>{try{o.disconnect();g.disconnect()}catch(_){}};
    o.start(t0);o.stop(t0+1.2);
   });
  }catch(_){}
 };
 if(typeof window!=='undefined'){
  window.__boisTowerLiftStations=LIFTS.map(s=>({...s}));
  window.__boisTowerLiftActive=()=>!!activeRide;
  window.__boisTowerLiftInteract=()=>{
   if(activeRide)return true;
   const near=findNearbyStation();if(!near)return false;
   const up=!near.atTop;
   activeRide={
    idx:near.idx,st:near.st,
    sx:S.x,sz:S.z,sy:S.y,
    tx:near.st.x,tz:near.st.z,ty:near.targetY,
    up,t:0,dur:2.25
   };
   S.vy=0;S.sw=false;S.crouch=false;S.ladder=null;
   setLiftPrompt('');
   playLiftTone(up);
   typeof showMsg==='function'&&showMsg(up?'Ascensor armónico · Subiendo a la pasarela (64 m)':'Ascensor armónico · Descendiendo a la plaza');
   return true;
  };
  window.__boisStepTowerLift=dt=>{
   echoCooldown=Math.max(0,echoCooldown-dt);
   if(activeRide){
    if(typeof S==='undefined'||!S.on||S.fly||(typeof PR!=='undefined'&&PR.on)||(typeof CAR!=='undefined'&&CAR.on)){activeRide=null;return false}
    activeRide.t=Math.min(1,activeRide.t+dt/activeRide.dur);
    const u=activeRide.t,e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
    S.x=activeRide.sx+(activeRide.tx-activeRide.sx)*Math.min(1,u*3.2);
    S.z=activeRide.sz+(activeRide.tz-activeRide.sz)*Math.min(1,u*3.2);
    S.y=activeRide.sy+(activeRide.ty-activeRide.sy)*e;
    S.vy=0;
    const lp=liftPlatforms[activeRide.idx];
    if(lp)lp.plat.position.set(lp.st.x,S.y+.04,lp.st.z);
    if(u>=1){
     S.x=activeRide.tx;S.y=activeRide.ty;S.z=activeRide.tz;S.vy=0;
     const wasUp=activeRide.up;
     activeRide=null;
     if(typeof auHit==='function')auHit(1760,.14,.05,'bandpass');
     typeof showMsg==='function'&&showMsg(wasUp?'Pasarela aérea · 64 m — Cruza hacia la torre opuesta':'Planta baja · Plaza de las torres');
    }
    return true;
   }
   const highZone=typeof S!=='undefined'&&S.y>34;
   for(let i=0;i<liftPlatforms.length;i++){
    const lp=liftPlatforms[i];
    lp.plat.position.y=(highZone?lp.st.yTop:lp.st.yBot)+.04;
   }
   // Actualizar aviso de ascensor cercano y eco del lago sobre el centro de la pasarela
   const near=findNearbyStation();
   if(near&&!(window.__boisCamFinder&&window.__boisCamFinder.on)){
    setLiftPrompt(near.atTop?'E · bajar a la plaza ('+near.st.name+')':'E · subir a la pasarela 64 m ('+near.st.name+')');
   }else{
    setLiftPrompt('');
   }
   if(typeof S!=='undefined'&&S.on&&!S.fly&&!S.sw&&!(typeof PR!=='undefined'&&PR.on)&&!(typeof CAR!=='undefined'&&CAR.on)){
    if(Math.abs(S.x-cx)<3.1&&Math.abs(S.z-cz)<3.1&&S.y>62.5&&S.y<66.5&&echoCooldown<=0){
     echoCooldown=24;
     playLakeEcho();
     if(!echoToastShown){
      echoToastShown=true;
      typeof showMsg==='function'&&showMsg('Sobre la pasarela de vidrio resuena un eco lejano del lago…');
     }
    }
   }
   return false;
  };
  window.__boisTowerLiftDispose=()=>{
   activeRide=null;setLiftPrompt('');liftPrompt.remove?.();
  };
  typeof window.__boisRegisterDisposable==='function'&&window.__boisRegisterDisposable(window.__boisTowerLiftDispose);
 }
}

 WIN.upd=(p,tt)=>{const n=Math.max(p.night,p.dusk*.55);WIN.u.value=n;WIN.t.value=tt;const gn=Math.max(p.night,p.dusk*.28);/* v191: el brillo aditivo de ventanas al atardecer se sumaba a un cristal ya claro y quemaba la Escena IX */for(const m of glowM)m.opacity=Math.min(1,gn*1.15);bmM.opacity=n*.24;for(const b of beams)b.visible=n>.03;bcM.opacity=.35+.65*(Math.sin(tt*2.4)>.55?1:.18);
  for(let i=0;i<animGimbals.length;i++){const g=animGimbals[i];g.a.rotation.y=tt*.22*g.dir;g.a.rotation.x=Math.sin(tt*.17+i)*.28;g.b.rotation.z=-tt*.31*g.dir;g.b.rotation.x=Math.cos(tt*.21+i)*.35}
  for(let i=0;i<animHands.length;i++){const h=animHands[i];h.grp.rotation.z=h.phase+tt*.045*h.dir+n*.9}
  for(let i=0;i<animCoreMats.length;i++){const c=animCoreMats[i];c.m.opacity=c.base+c.night*gn}}}

