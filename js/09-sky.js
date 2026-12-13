/* BOIS.IO · 09-sky.js — Cielo por shader mejorado, nubes multicapa, estrellas, agua */
// ---------- sky, water, light
const lt_=t=>{t.encoding=THREE.LinearEncoding;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t};

// Cielo nocturno limpio con estrellas y Luna (sin textura de Vía Láctea)

// Textura procedural de la Luna (512x512 determinista: mares basálticos, rayos de eyección, cráteres 3D, fase y luz cenicienta)
const moonTex=lt_(canvasTex(512,512,(x,w,h)=>{
 let ms=19690720;
 const mr=()=>(ms=(ms*1664525+1013904223)>>>0)/4294967296;
 const c=256,R=244,C=(px,py,r)=>{x.beginPath();x.arc(px,py,r,0,6.2832)};
 x.clearRect(0,0,w,h);
 // Base de fotosfera lunar perla-marfil iluminada desde el cuadrante superior izquierdo
 const g=x.createRadialGradient(c-56,c-62,18,c-10,c-10,R);
 g.addColorStop(0,'#fffef8');
 g.addColorStop(.42,'#f2ede0');
 g.addColorStop(.78,'#d7d2c7');
 g.addColorStop(1,'#aba8a2');
 x.fillStyle=g;C(c,c,R);x.fill();
 x.save();C(c,c,R);x.clip();

 // Mares lunares (Imbrium, Serenitatis, Tranquillitatis, Procellarum, Crisium, Humorum) en capas orgánicas
 const maria=[
  [-56,-62,74,.34],[-18,-96,52,.28],[-96,-14,62,.30],[-112,48,48,.25],
  [36,-54,54,.33],[74,-16,44,.32],[48,26,38,.27],[112,-34,24,.36],
  [-44,64,40,.22],[82,58,30,.20],[-74,-104,34,.24],[14,-18,32,.22]
 ];
 for(const[mx,my,rad,al]of maria){
  const mg=x.createRadialGradient(c+mx,c+my,rad*.14,c+mx,c+my,rad);
  mg.addColorStop(0,'rgba(78,86,108,'+al+')');
  mg.addColorStop(.62,'rgba(98,104,124,'+(al*.72)+')');
  mg.addColorStop(1,'rgba(116,120,136,0)');
  x.fillStyle=mg;C(c+mx,c+my,rad);x.fill();
 }
 // Tierras altas luminosas entre cuencas
 for(let i=0;i<18;i++){
  const a=mr()*6.2832,d=mr()*R*.84,px=c+Math.cos(a)*d,py=c+Math.sin(a)*d,rr=18+mr()*34;
  const hg=x.createRadialGradient(px,py,0,px,py,rr);
  hg.addColorStop(0,'rgba(255,252,244,.12)');
  hg.addColorStop(1,'rgba(255,252,244,0)');
  x.fillStyle=hg;C(px,py,rr);x.fill();
 }

 // Sistemas de rayos brillantes (Tycho al sur y Copernicus al oeste)
 for(const[rx,ry,cnt,lenMax]of[[c-28,c+118,16,145],[c-68,c-6,12,92]]){
  const cg=x.createRadialGradient(rx,ry,0,rx,ry,16);
  cg.addColorStop(0,'rgba(255,254,248,.48)');cg.addColorStop(1,'rgba(255,254,248,0)');
  x.fillStyle=cg;C(rx,ry,16);x.fill();
  for(let i=0;i<cnt;i++){
   const ang=(i/cnt)*6.2832+(mr()-.5)*.22,len=(.45+mr()*.55)*lenMax;
   const ex=rx+Math.cos(ang)*len,ey=ry+Math.sin(ang)*len;
   const rg=x.createLinearGradient(rx,ry,ex,ey);
   rg.addColorStop(0,'rgba(255,253,245,.20)');rg.addColorStop(1,'rgba(255,253,245,0)');
   x.strokeStyle=rg;x.lineWidth=1.2+mr()*2.6;
   x.beginPath();x.moveTo(rx,ry);x.lineTo(ex,ey);x.stroke();
  }
 }

 // Cráteres medianos y grandes con relieve 3D (pared sombreada + borde iluminado)
 for(let i=0;i<44;i++){
  const a=mr()*6.2832,d=Math.sqrt(mr())*(R-22),px=c+Math.cos(a)*d,py=c+Math.sin(a)*d,r=4.5+mr()*12.5;
  const bg=x.createRadialGradient(px+1.5,py+1.5,r*.1,px,py,r);
  bg.addColorStop(0,'rgba(84,90,108,.24)');bg.addColorStop(1,'rgba(84,90,108,0)');
  x.fillStyle=bg;C(px,py,r);x.fill();
  x.strokeStyle='rgba(58,64,82,.34)';x.lineWidth=1.5;C(px+1.1,py+1.1,r);x.stroke();
  x.strokeStyle='rgba(255,254,246,.42)';x.lineWidth=1.25;C(px-1.1,py-1.1,r);x.stroke();
 }
 // Microcráteres finos
 for(let i=0;i<115;i++){
  const a=mr()*6.2832,d=Math.sqrt(mr())*(R-10),px=c+Math.cos(a)*d,py=c+Math.sin(a)*d,r=1.2+mr()*3.4;
  x.strokeStyle='rgba(66,72,90,.28)';x.lineWidth=1;C(px+.7,py+.7,r);x.stroke();
  x.strokeStyle='rgba(255,254,246,.30)';x.lineWidth=.9;C(px-.7,py-.7,r);x.stroke();
 }

 // Terminador curvo (fase gibosa creciente) con luz cenicienta azulada en la zona en sombra
 const term=x.createRadialGradient(c-92,c-28,R*.60,c-56,c-16,R*1.12);
 term.addColorStop(0,'rgba(12,20,46,0)');
 term.addColorStop(.58,'rgba(12,20,46,.14)');
 term.addColorStop(.82,'rgba(12,20,46,.54)');
 term.addColorStop(1,'rgba(10,18,42,.74)');
 x.fillStyle=term;x.fillRect(0,0,w,h);

 // Oscurecimiento esférico de limbo suave
 const limb=x.createRadialGradient(c,c,R*.64,c,c,R);
 limb.addColorStop(0,'rgba(14,18,32,0)');
 limb.addColorStop(.82,'rgba(14,18,32,.14)');
 limb.addColorStop(1,'rgba(16,22,38,.42)');
 x.fillStyle=limb;x.fillRect(0,0,w,h);
 x.restore();

 // Máscara circular nítida con suavizado anti-aliasing
 x.globalCompositeOperation='destination-in';
 const e=x.createRadialGradient(c,c,R-10,c,c,R);
 e.addColorStop(0,'#fff');e.addColorStop(1,'rgba(255,255,255,0)');
 x.fillStyle=e;x.fillRect(0,0,w,h);
}));
moonTex.wrapS=moonTex.wrapT=THREE.ClampToEdgeWrapping;

const skyTint=new THREE.Color(1,1,1);
const sky=new THREE.Mesh(new THREE.SphereGeometry(2300,64,48),new THREE.ShaderMaterial({uniforms:{
 uSun:{value:new THREE.Vector3(0,1,0)},uMoon:{value:new THREE.Vector3(0,-1,0)},
 uTop:{value:new THREE.Vector3()},uMid:{value:new THREE.Vector3()},uHor:{value:new THREE.Vector3()},
 uSc:{value:new THREE.Vector3()},uTint:{value:skyTint},uDusk:{value:0},uNight:{value:0},uMoonK:{value:0},
 uOv:{value:0},uCs:{value:0},uTime:{value:0},uCloudQ:{value:1},uMoonTex:{value:moonTex},
 uFlash:{value:0},uFlashDir:{value:new THREE.Vector3(0,1,0)}
},
vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 vD;
uniform vec3 uSun,uMoon,uTop,uMid,uHor,uSc,uTint,uFlashDir;
uniform float uDusk,uNight,uMoonK,uOv,uTime,uCs,uCloudQ,uFlash;
uniform sampler2D uMoonTex;

float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);
}
// Rotación entre octavas para eliminar patrones cuadrados en las nubes
const mat2 fbmRot=mat2(0.80,-0.60,0.60,0.80);
float fbm(vec2 p){
 float a=0.5,s=0.0;
 for(int i=0;i<5;i++){
  s+=a*vn(p);
  p=fbmRot*p*2.04+vec2(17.1,9.3);
  a*=0.5;
 }
 return s;
}
// Ruido billowy (bordes esponjosos tipo algodón para cúmulos)
float billow(vec2 p){
 float a=0.5,s=0.0;
 for(int i=0;i<4;i++){
  float n=abs(vn(p)*2.0-1.0);
  s+=a*(1.0-n);
  p=fbmRot*p*2.07+vec2(13.7,29.1);
  a*=0.5;
 }
 return s;
}

void main(){
 vec3 d=normalize(vD);
 float y=d.y,t=clamp(y,0.,1.);
 float ovs=clamp(uOv+uCs*.85,0.,1.);
 float h=smoothstep(0.,.55,t),z=smoothstep(.28,1.,t);
 vec3 col=mix(uHor,uMid,pow(h,.82));
 col=mix(col,uTop,pow(z,.82));
 col+=uHor*pow(max(1.-abs(y),0.),2.7)*.055;
 if(y<0.)col=mix(col,uHor*.46,clamp(-y*4.5,0.,1.));

 // Atmósfera, corona anisótropa y dispersión solar
 float s=dot(d,uSun),sunMask=smoothstep(-.15,.28,s);
 float sa=sqrt(max(2.*(1.-s),0.)),dusk=clamp(uDusk,0.,1.);
 vec3 sUpRef=abs(uSun.y)>.98?vec3(0.,0.,1.):vec3(0.,1.,0.);
 vec3 sr=normalize(cross(uSun,sUpRef)),su=cross(sr,uSun);
 float sx=dot(d,sr),sy=dot(d,su);
 float sPhi=(abs(sx)+abs(sy)>1e-4)?atan(sy,sx):0.;
 float sRays=.84+.16*(.62*cos(sPhi*6.+uTime*.04)+.38*sin(sPhi*10.-uTime*.025));
 float sunHalo=exp(-sa*2.65),sunCore=exp(-sa*18.)*mix(1.,sRays,.45);
 float sunVis=smoothstep(-.20,.04,uSun.y)*(1.-uNight);
 col+=uSc*(sunHalo*(.15+.32*dusk)+sunCore*(.62+.46*dusk)+exp(-sa*1.02)*(.075+.11*dusk)+exp(-sa*48.)*1.35*mix(1.,sRays,.28))*sunMask*sunVis*(1.-ovs*.72);
 // Halo solar de 22 grados y aureola cálida
 float sun22=smoothstep(.19,.0,abs(sa-.34))*.038*sunVis*sunMask*(1.-ovs);
 col+=mix(vec3(1.,.86,.62),vec3(1.,.62,.44),dusk)*sun22;

 vec2 hdir=normalize(d.xz+1e-4),sdir=normalize(uSun.xz+1e-4);
 float az=dot(hdir,sdir),opp=max(-az,0.),horizonGate=smoothstep(0.,.48,1.-abs(y));
 col=mix(col,vec3(1.0,.37,.58),opp*horizonGate*dusk*(1.-uNight)*.16);
 col=mix(col,vec3(.18,.22,.48),opp*pow(max(1.-t,0.),1.7)*dusk*.18);

 // Cinturón rosado encima del horizonte en el crepúsculo
 float band=smoothstep(0.,.11,t)*(1.-smoothstep(.12,.28,t));
 col+=vec3(1.0,.26,.42)*band*dusk*(1.-uNight)*.11;

 // Degradado atmosférico enriquecido de día y atardecer
 float dayk=(1.-uNight)*(1.-uDusk)*(1.-ovs);
 col=mix(col,vec3(.55,.86,1.),pow(1.-t,3.4)*.30*dayk);
 col=mix(col,vec3(.04,.20,.80),smoothstep(.45,1.,t)*.32*dayk);
 float du=uDusk*(1.-ovs*.8);
 vec3 tw=mix(vec3(1.,.66,.28),vec3(.98,.40,.58),smoothstep(0.,.16,t));
 tw=mix(tw,vec3(.46,.30,.72),smoothstep(.12,.42,t));
 tw=mix(tw,vec3(.12,.16,.46),smoothstep(.38,.95,t));
 float az2=max(az,0.);
 col=mix(col,tw,du*(.30+.45*az2)*smoothstep(-.04,.05,y));

 // Sol con oscurecimiento de limbo y cromosfera dorada (detrás de las nubes)
 float sunHor=smoothstep(-.014,.016,y),rDisk=sa/.0275;
 float disk=smoothstep(1.04,.84,rDisk)*sunHor;
 float muSun=sqrt(max(1.-min(rDisk*rDisk,1.),0.));
 vec3 sunRimCol=mix(uSc*vec3(1.08,.70,.36),vec3(1.,.42,.18),dusk*.65);
 vec3 sunCoreCol=mix(vec3(1.,.99,.94),mix(uSc,vec3(1.,.92,.76),.52),dusk*.36)*1.48;
 vec3 diskCol=mix(sunRimCol*1.20,sunCoreCol,pow(muSun,.46));
 col+=mix(uSc,vec3(1.,.88,.66),.45)*exp(-max(rDisk-.90,0.)*5.4)*.40*sunHor*sunMask*(1.-ovs*.85);
 col=mix(col,diskCol,disk*(1.-ovs*1.32)*sunMask);

 // Luna con corona perlada, anillo de 22 grados y tinte cálido al salir en el horizonte
 float m=max(dot(d,uMoon),0.),ma=sqrt(max(2.*(1.-m),0.)),mg=smoothstep(-.045,.025,y)*uMoonK*(1.-ovs*.86);
 float mLow=1.-smoothstep(0.,.22,max(y,0.));
 vec3 moonHaloTint=mix(vec3(.62,.76,1.),vec3(1.,.84,.68),mLow*.46);
 col+=moonHaloTint*(exp(-ma*4.4)*.058+exp(-ma*16.)*.18+exp(-ma*56.)*.42)*mg;
 col+=vec3(.74,.86,1.)*smoothstep(.16,.0,abs(ma-.26))*.036*mg;
 vec3 mUpRef=abs(uMoon.y)>.98?vec3(0.,0.,1.):vec3(0.,1.,0.);
 vec3 mr=normalize(cross(uMoon,mUpRef)),mu=cross(mr,uMoon);
 vec2 q=vec2(dot(d,mr),dot(d,mu))/.046;
 float ql=length(q);
 if(dot(d,uMoon)>0.&&ql<1.){
  vec4 mt=texture2D(uMoonTex,q*.5+.5);
  vec3 mDisk=mt.rgb*mix(vec3(1.,.99,.97),vec3(1.06,.88,.72),mLow*.42)*1.16;
  mDisk+=vec3(.78,.86,1.)*smoothstep(.65,.98,ql)*(1.-smoothstep(.98,1.,ql))*.14;
  col=mix(col,mDisk,mt.a*mg);
 }

 // Brillo tenue del horizonte nocturno (las estrellas se dibujan limpias aparte)
 col+=vec3(.025,.055,.09)*uNight*pow(1.-t,2.7)*(1.-ovs);

 // CAPA 1: Cirros altos fibrosos unificados (en calidad alta/media)
 if(uCloudQ>.5&&y>-0.01){
  float yy=max(y,0.0);
  vec2 cp=d.xz/(yy+0.14);
  vec2 wv=vec2(uTime*0.009,uTime*0.0035);
  float warp=vn(cp*0.65+3.1)*1.4;
  vec2 q1=vec2(cp.x*0.55+warp*0.35,cp.y*2.5)+wv;
  float f1=fbm(q1);
  float f2=fbm(vec2(q1.x*2.1-warp,q1.y*2.3)+7.3);
  float fib=smoothstep(0.48,0.82,f1*0.68+f2*0.32);
  float msk=smoothstep(0.36,0.72,fbm(cp*0.38+11.0+wv*0.4));
  float cir=fib*msk*smoothstep(0.0,0.18,y);
  float sdd=max(dot(d,uSun),0.0),mdd=max(dot(d,uMoon),0.0);
  vec3 cirCol=mix(vec3(0.95,0.97,1.0),uSc*1.18,uDusk*0.82)*(0.58+0.85*pow(sdd,4.5))*(1.0-uNight*0.78)+vec3(0.11,0.14,0.25)*uNight+vec3(0.46,0.60,0.88)*pow(mdd,5.5)*uNight*uMoonK*0.42;
  cirCol*=0.88+0.24*f2;
  col=mix(col,cirCol,cir*0.58*(1.0-ovs*0.90));
 }

 // CAPA 2: Cúmulos volumétricos con sombreado direccional corregido y fundido suave al horizonte
 if(y>-0.02){
  float yy=max(y,0.0);
  // Proyección esférica suavizada para evitar estiramiento en el horizonte
  float proj=yy+0.18+0.06*(1.0-yy);
  vec2 cp=d.xz/proj;
  vec2 wind=vec2(uTime*0.0042,uTime*0.0016);

  float base=fbm(cp*0.44+wind);
  float puff=billow(cp*1.18+wind*1.5+2.3);
  float detail=uCloudQ>.5?fbm(cp*2.9+wind*2.2+5.1):puff;
  float dens=base*0.58+puff*0.30+detail*0.12;

  // Cobertura dinámica según clima (despejado -> nublado)
  float cov=mix(0.50,0.24,ovs);
  float den=smoothstep(cov,cov+0.19,dens);

  // Las partes altas de la nube reciben más luz que la base; auto-sombra direccional en calidad media+
  float heightLit=smoothstep(cov,cov+0.24,dens);
  float lit=clamp(0.45+heightLit*0.55,0.0,1.0);
  if(uCloudQ>.5){
   vec2 sunStep=normalize(uSun.xz+1e-4)*0.28;
   float densSun=fbm((cp+sunStep)*0.44+wind)*0.65+billow((cp+sunStep)*1.18+wind*1.5+2.3)*0.35;
   float shadow=clamp((dens-densSun)*5.5+0.55,0.0,1.0);
   lit=clamp(shadow*0.65+heightLit*0.45,0.0,1.0);
  }

  float sdd=max(dot(d,uSun),0.0),mdd=max(dot(d,uMoon),0.0);
  vec3 sunCol=mix(vec3(1.0,0.97,0.93),uSc*1.28,uDusk*0.85);
  vec3 ambientCol=mix(vec3(0.42,0.58,0.88),vec3(0.54,0.34,0.62),uDusk);
  vec3 deepShade=mix(vec3(0.26,0.39,0.68),vec3(0.36,0.22,0.46),uDusk);

  vec3 cloudCol=mix(deepShade,ambientCol,heightLit);
  cloudCol=mix(cloudCol,sunCol,lit);
  cloudCol=cloudCol*(1.0-uNight*0.76)+vec3(0.07,0.10,0.20)*uNight;

  // Silver lining (borde brillante solar de día y halo lunar nocturno)
  float rim=smoothstep(cov,cov+0.07,dens)*(1.0-smoothstep(cov+0.07,cov+0.20,dens));
  cloudCol+=sunCol*rim*(0.42+1.65*pow(sdd,2.5))*(1.0-uNight*0.85);
  cloudCol+=vec3(0.56,0.70,0.96)*rim*(0.16+1.15*pow(mdd,3.2))*uNight*uMoonK;
  // Dispersión frontal cálida solar y plateada lunar
  cloudCol+=sunCol*pow(sdd,6.5)*den*0.36*(1.0-uNight);
  cloudCol+=vec3(0.42,0.58,0.88)*pow(mdd,7.0)*den*0.26*uNight*uMoonK;

  // Fundido suave hacia el horizonte para que las nubes se integren con la bruma
  float horizonFade=smoothstep(-0.01,0.14,y);
  float alpha=den*horizonFade*mix(0.94,0.75,ovs);
  vec3 horizonFog=mix(uHor,vec3(0.72,0.76,0.82),ovs*0.6);
  cloudCol=mix(horizonFog,cloudCol,smoothstep(0.0,0.22,y));

  // Destello eléctrico interno en nubes cerca del rayo
  if(uFlash>0.002){
   float fAng=max(dot(d,normalize(uFlashDir)),0.0);
   float fCell=pow(fAng,3.0)*0.85+pow(fAng,9.0)*0.65+0.12;
   float fThin=0.45+0.55*(1.0-heightLit*0.65);
   cloudCol+=vec3(0.68,0.84,1.0)*uFlash*fCell*fThin*1.45;
  }

  col=mix(col,cloudCol*(1.0-ovs*0.28),alpha);
 }

 // Supercélula de tormenta
 if(uCs>.002){
  vec2 q0=d.xz/(max(y,0.)+.30);float rr=length(q0),a0=uTime*.010+rr*.50;
  mat2 rot=mat2(cos(a0),-sin(a0),sin(a0),cos(a0));vec2 pp=rot*q0;
  float n1=fbm(pp*.85+vec2(uTime*.006,0.)),n2=fbm(pp*2.4-vec2(0.,uTime*.013)+4.7),n3=vn(pp*6.+uTime*.02);
  float cov=smoothstep(.28,.62,n1*.78+n2*.30+.10);
  vec3 dk=mix(vec3(.060,.045,.115),vec3(.175,.205,.150),smoothstep(.2,.8,n2));
  float under=pow(clamp(1.-t,0.,1.),1.9);
  vec3 lt=vec3(.56,.64,.34)*under*(.35+.65*(1.-n1));
  vec3 cl=dk+lt*(.55+.45*n2)+vec3(.05,.03,.09)*n3*(1.-under)*.6;
  if(uFlash>.002){
   float fAng=max(dot(d,normalize(uFlashDir)),0.0);
   float fCore=pow(fAng,2.6)*0.95+pow(fAng,8.0)*0.75+0.10;
   cl+=vec3(0.62,0.80,1.0)*uFlash*fCore*(0.38+0.72*n2)*1.75;
  }
  cl*=.82+.36*n3*n2;
  float vis=smoothstep(-.03,.10,y);
  col=mix(col,cl,clamp(cov*1.15,0.,1.)*uCs*vis);
 }

 // Profundidad azul del cenit y gradación de color
 float zen=smoothstep(.25,1.,t);
 col+=vec3(.02,.035,.075)*zen*(1.-uNight)*.7;

 col=clamp(col,0.,1.);
 col=pow(col,vec3(.92,.95,1.04));
 col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,1.25);
 col=mix(col,col*col*(3.-2.*col),.16);
 float zenK=smoothstep(.3,1.,t)*(1.-uNight);
 col=mix(col,col*vec3(0.86,1.04,1.32),zenK*0.20);

 // Lavado por lluvia/niebla + dithering triangular para cero banding
 col=mix(col,vec3(dot(col,vec3(.28,.52,.20)))*.9,uOv*.72);
 float dither=(h21(gl_FragCoord.xy)+h21(gl_FragCoord.xy+vec2(17.0,31.0))-1.0)*(2.2/255.0);
 col+=dither;
 gl_FragColor=vec4(clamp(col*uTint,0.,1.),1.);
}`,side:THREE.BackSide,depthWrite:false,fog:false}));
sky.material.color=skyTint;sky.renderOrder=1000;sky.frustumCulled=false;scene.add(sky);

const sunTex=canvasTex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.9)');g.addColorStop(.4,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const sunSpr=new THREE.Sprite(new THREE.SpriteMaterial({visible:false,transparent:true}));
const cloudTex=canvasTex(64,64,(x,w,h)=>{x.clearRect(0,0,w,h)});
const cloudMat=new THREE.SpriteMaterial({map:cloudTex,transparent:true,depthWrite:false,fog:false,toneMapped:false,opacity:0,visible:false});

// Sprites heredados ocultos para mantener compatibilidad con otros scripts sin duplicar nubes
const clouds=[];

// v16: estrellas de distinto brillo y color, con titileo
const NST=touch?1800:3200,stP=new Float32Array(NST*3),stS=new Float32Array(NST),stC=new Float32Array(NST*3),stH=new Float32Array(NST);
for(let i=0;i<NST;i++){
 const u=hash(i,1.3)*6.283,y=.03+hash(i,2.9)*.97,r=Math.sqrt(1-y*y),s=Math.pow(hash(i,5.1),5),k=hash(i,7.7);
 stP[i*3]=Math.cos(u)*r*2200;stP[i*3+1]=y*2200;stP[i*3+2]=Math.sin(u)*r*2200;
 stS[i]=s;stC[i*3]=.75+.25*k;stC[i*3+1]=.85-.05*k;stC[i*3+2]=1-.35*k;stH[i]=hash(i,3.3)*6.283;
}
const starG=new THREE.BufferGeometry();
starG.setAttribute('position',new THREE.BufferAttribute(stP,3));
starG.setAttribute('aS',new THREE.BufferAttribute(stS,1));
starG.setAttribute('aC',new THREE.BufferAttribute(stC,3));
starG.setAttribute('aH',new THREE.BufferAttribute(stH,1));
const stars=new THREE.Points(starG,new THREE.ShaderMaterial({
 uniforms:{uA:{value:1},uT:{value:0},uD:{value:1}},
 vertexShader:'attribute float aS,aH;attribute vec3 aC;varying vec3 vC;varying float vA;uniform float uT,uD;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);float tw=.82+.18*sin(uT*(1.4+aH*.5)+aH*37.);gl_PointSize=(1.3+aS*3.2)*uD*tw;vC=aC*(.55+.65*aS);vA=tw*(.55+.45*aS)*smoothstep(.03,.2,normalize(position).y);}',
 fragmentShader:'varying vec3 vC;varying float vA;uniform float uA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-r,0.),2.)*vA*uA;gl_FragColor=vec4(vC*a,1.);}',
 transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false
}));
stars.visible=false;stars.frustumCulled=false;stars.renderOrder=-3;scene.add(stars);

const wtex={offset:new THREE.Vector2(),repeat:new THREE.Vector2(),wrapS:0,wrapT:0,minFilter:0};
const waterN=canvasTex(256,256,(x,w,h)=>{
 let sd=20260;const rnd=()=>(sd=(sd*1664525+1013904223)>>>0)/4294967296;
 const WV=[];for(let n=0;n<34;n++){const m=2*Math.pow(7,rnd()),t=rnd()*6.2832,kx=Math.round(Math.cos(t)*m),ky=Math.round(Math.sin(t)*m);if(!kx&&!ky)continue;
  const k=Math.hypot(kx,ky);WV.push([kx,ky,Math.pow(k,-1.45)*(.7+.6*rnd()),rnd()*6.2832])}
 let s2=0;for(const q of WV){const g=q[2]*6.2832*Math.hypot(q[0],q[1]);s2+=g*g*.5}
 const SC=.5/Math.sqrt(s2);
 const W=w,H=h,img=x.createImageData(W,H),d=img.data;
 for(let py=0;py<H;py++)for(let px=0;px<W;px++){
   const u=px/W,v=py/H;let gx=0,gz=0;
   for(const q of WV){const c=Math.cos(6.2832*(q[0]*u+q[1]*v)+q[3])*q[2]*6.2832*SC;gx+=c*q[0];gz+=c*q[1]}
   const inv=1/Math.hypot(gx,1,gz),i=(py*W+px)*4;
   d[i]=Math.round((-gx*inv*.5+.5)*255);d[i+1]=Math.round((inv*.5+.5)*255);d[i+2]=Math.round((-gz*inv*.5+.5)*255);d[i+3]=255;
 }
 x.putImageData(img,0,0);
});
wtex.wrapS=wtex.wrapT=THREE.RepeatWrapping;wtex.repeat.set(420,420);
wtex.minFilter=THREE.LinearMipmapLinearFilter;
waterN.wrapS=waterN.wrapT=THREE.RepeatWrapping;waterN.repeat.set(900,900);waterN.minFilter=THREE.LinearMipmapLinearFilter;

const wdTex=(()=>{const d=new Uint8Array(HR*HR*4);
 for(let j=0;j<HR;j++)for(let i=0;i<HR;i++){const v=Math.max(0,Math.min(1,(WL-hRaw(i,j)+1.5)/9.5)),k=(j*HR+i)*4;d[k]=d[k+1]=d[k+2]=Math.round(v*255);d[k+3]=255}
 const t=new THREE.DataTexture(d,HR,HR,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.generateMipmaps=false;t.needsUpdate=true;return t})();

const waterGeo=(()=>{const N=200,A=192,pos=new Float32Array((N+1)*(A+1)*3),nor=new Float32Array((N+1)*(A+1)*3),idx=new Uint16Array(N*A*6);let p=0;
 for(let i=0;i<=N;i++){const r=i===0?0:19.23*(Math.exp(.026*i)-1);for(let a=0;a<=A;a++){const t=a/A*Math.PI*2,k=(i*(A+1)+a)*3;pos[k]=Math.cos(t)*r;pos[k+2]=Math.sin(t)*r;nor[k+1]=1}}
 for(let i=0;i<N;i++)for(let a=0;a<A;a++){const q=i*(A+1)+a,w=q+A+1;idx[p++]=q;idx[p++]=q+1;idx[p++]=w;idx[p++]=q+1;idx[p++]=w+1;idx[p++]=w}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setIndex(new THREE.BufferAttribute(idx,1));return g})();

const waterMat=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.06,metalness:0,transparent:true,opacity:1,side:THREE.DoubleSide,depthWrite:false,emissive:lin(.012,.055,.075),emissiveIntensity:.1});
waterMat.userData.waterShader=null;
waterMat.onBeforeCompile=(shader)=>{
 const su=sky.material.uniforms;
 Object.assign(shader.uniforms,{uWaterTime:{value:0},uWaterOff:{value:new THREE.Vector2(0,0)},uWaterNight:{value:0},uWaterStorm:{value:0},uWaterRain:{value:0},uWaterLowQ:{value:window.__boisIsSoftwareGl?1:0},
  uWDepth:{value:wdTex},uWDepthV:{value:wdTex},uWN:{value:waterN},uWTS:{value:new THREE.Vector2(TS,HR)},uWTSV:{value:new THREE.Vector2(TS,HR)},
  uSkyTop:su.uTop,uSkyMid:su.uMid,uSkyHor:su.uHor,uSunD:su.uSun,uMoonD:su.uMoon,uSkyNight:su.uNight,uSkyOv:su.uOv,uSkyDusk:su.uDusk,uSkySc:su.uSc,uSkyCs:su.uCs,
  uSkyFlash:su.uFlash,uSkyFlashDir:su.uFlashDir,
  uFogH:(typeof spU!=='undefined'&&spU.uFogH)?spU.uFogH:{value:0}});
 shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
uniform float uWaterTime;uniform float uWaterStorm;uniform float uWaterRain;uniform highp sampler2D uWDepthV;uniform vec2 uWTSV;
varying vec3 vWP;varying vec2 vWG;varying float vWH;
void wvA(vec2 p,float ang,float L,float A,float sp,float amp,inout float h,inout vec2 g,inout vec2 ds){
 float fd=smoothstep(sp*2.2,sp*5.5,L);
 if(fd<.002)return;
 float k=6.2831853/L;vec2 d=vec2(cos(ang),sin(ang));
 float ph=dot(d,p)*k-sqrt(9.81*k)*.7*uWaterTime;
 float s=sin(ph),c=cos(ph),a=A*amp*fd;
 h+=a*s;g+=d*(a*k*c);ds+=d*(a*4.*c);
}`).replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 wpW=(modelMatrix*vec4(position,1.)).xyz;
float wsp=.5+.026*length(position.xz);
float wam=.58+uWaterStorm*1.35+uWaterRain*.60;
vec2 wuvV=vec2(((500.-wpW.x)/uWTSV.x+.5)/uWTSV.y,((wpW.z+500.)/uWTSV.x+.5)/uWTSV.y);
float wdV=texture2D(uWDepthV,wuvV).r*9.5-1.5;
wam*=mix(.1,1.,smoothstep(0.,2.6,wdV));
float wh=0.;vec2 wg=vec2(0.);vec2 wds=vec2(0.);
wvA(wpW.xz,.35,40.,.28,wsp,wam,wh,wg,wds);
wvA(wpW.xz,1.25,22.,.15,wsp,wam,wh,wg,wds);
wvA(wpW.xz,-.55,12.5,.085,wsp,wam,wh,wg,wds);
wvA(wpW.xz,2.3,7.,.045,wsp,wam,wh,wg,wds);
wvA(wpW.xz,-1.5,3.8,.024,wsp,wam,wh,wg,wds);
wvA(wpW.xz,.9,2.2,.012,wsp,wam,wh,wg,wds);
transformed.y+=wh;transformed.xz+=wds;
vWP=wpW+vec3(wds.x,wh,wds.y);vWG=wg;vWH=wh;`);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform float uWaterTime;uniform float uWaterNight;uniform float uWaterStorm;uniform float uWaterRain;uniform float uWaterLowQ;uniform float uFogH;
uniform sampler2D uWDepth;uniform sampler2D uWN;uniform vec2 uWTS;
uniform vec3 uSkyTop;uniform vec3 uSkyMid;uniform vec3 uSkyHor;uniform vec3 uSunD;uniform vec3 uMoonD;uniform float uSkyNight;uniform float uSkyOv;uniform float uSkyDusk;uniform vec3 uSkySc;uniform float uSkyCs;uniform float uSkyFlash;uniform vec3 uSkyFlashDir;
varying vec3 vWP;varying vec2 vWG;varying float vWH;
float wHs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wNs(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wHs(i),wHs(i+vec2(1.,0.)),f.x),mix(wHs(i+vec2(0.,1.)),wHs(i+vec2(1.,1.)),f.x),f.y);}
vec2 wDet(vec2 p,float t,float sc,vec2 vel,float rot){
 float c=cos(rot);float s=sin(rot);
 vec2 q=vec2(c*p.x-s*p.y,s*p.x+c*p.y)*sc+vel*t;
 vec3 n=texture2D(uWN,q).rgb*2.-1.;
 return n.xz/max(n.y,.25);
}
 vec3 wSkyAmb(){
 vec3 c=mix(uSkyHor,uSkyMid,smoothstep(0.,.38,.55));
 c=mix(c,uSkyTop,smoothstep(.26,.95,.55));
 float mistK=clamp(uSkyOv*.75+uSkyCs*.45,0.,1.);
 vec3 mistC=vec3(dot(c,vec3(.28,.52,.20)))*mix(.95,.65,uSkyCs);
 c=mix(c,mistC,mistK*.62);
 return pow(max(c,vec3(0.)),vec3(1.55));
}
vec3 wSky(vec3 r){
 float y=max(r.y,0.);
 vec3 c=mix(uSkyHor,uSkyMid,smoothstep(0.,.38,y));
 c=mix(c,uSkyTop,smoothstep(.26,.95,y));
 float sunAz=max(dot(normalize(vec3(r.x,0.,r.z)+1e-4),normalize(vec3(uSunD.x,0.,uSunD.z)+1e-4)),0.);
 float duskGlow=uSkyDusk*(1.-uSkyNight)*(1.-uSkyOv*.75);
 c=mix(c,mix(uSkySc,vec3(1.,.55,.45),.35),duskGlow*pow(sunAz,2.2)*exp(-y*5.5)*.48);
 if(y>.002){
  vec2 wcp=r.xz/(y+.28)+vec2(uWaterTime*.0042,uWaterTime*.0016);
  float wcl=wNs(wcp*.75)*.62+wNs(wcp*1.85+vec2(3.1,7.4))*.38;
  float wclM=smoothstep(.50,.76,wcl)*(1.-uSkyOv*.68)*(1.-uSkyCs*.55)*smoothstep(.002,.14,y);
  vec3 wclCol=mix(vec3(.96,.98,1.),mix(uSkySc,vec3(1.,.72,.52),.4),uSkyDusk*.8)*(1.-uSkyNight*.76)+vec3(.10,.14,.24)*uSkyNight;
  c=mix(c,wclCol,wclM*.52);
 }
 float mistK=clamp(uSkyOv*.75+uSkyCs*.45,0.,1.);
 vec3 mistC=vec3(dot(c,vec3(.28,.52,.20)))*mix(.95,.65,uSkyCs);
 c=mix(c,mistC,mistK*.62);
 float wMoonH=pow(max(dot(normalize(r),uMoonD),0.),14.)*uSkyNight*step(0.,uMoonD.y)*(1.-uSkyOv*.75);
 c+=vec3(.48,.62,.96)*wMoonH*.24;
 if(uSkyFlash>.002){
  float wf=max(dot(normalize(r),normalize(uSkyFlashDir)),0.);
  c+=vec3(.65,.84,1.)*uSkyFlash*(pow(wf,3.5)*.95+.22);
 }
 return pow(max(c,vec3(0.)),vec3(1.55));
}
vec2 wRipCell(vec2 p,float t,float sc,float sp,float seed){
 vec2 q=p/sc;vec2 id=floor(q);vec2 f=fract(q)-.5;
 float h1=wHs(id+seed);float h2=wHs(id+7.3+seed);
 vec2 c=(vec2(h1,h2)-.5)*.34;
 vec2 dv=(f-c)*sc;float d=length(dv);
 float cyc=t*sp*(.72+h1*.58)+h2;
 float ph=fract(cyc);float r=ph*.68;
 float e=(d-r)*15.;float w=exp(-e*e);
 float on=step(.28,wHs(id+3.1+seed+floor(cyc)));
 return normalize(dv+vec2(1e-4))*w*(1.-ph)*(1.-ph)*on*sin((d-r)*46.);
}
vec2 wRip(vec2 p,float t){
 vec2 r1=wRipCell(p,t,2.1,.58,0.);
 if(uWaterRain>.38){
  r1+=wRipCell(p+vec2(4.7,9.2),t,1.15,.92,13.1)*smoothstep(.35,.95,uWaterRain)*.85;
 }
 return r1;
}`).replace('#include <map_fragment>',`#include <map_fragment>
vec3 wV=normalize(cameraPosition-vWP);
float wdist=length(cameraPosition-vWP);
float wFront=gl_FrontFacing?1.:0.;
vec2 wuv=vec2(((500.-vWP.x)/uWTS.x+.5)/uWTS.y,((vWP.z+500.)/uWTS.x+.5)/uWTS.y);
float wDep=texture2D(uWDepth,wuv).r*9.5-1.5;
float wDe=max(wDep,0.);
float wpw=wdist*.0011/max(wV.y,.08);
float wA1=1.-smoothstep(.15,.5,wpw*.16),wA2=1.-smoothstep(.15,.5,wpw*.42),wA3=1.-smoothstep(.15,.5,wpw*1.05);
float wfar=1.-smoothstep(45.,400.,wdist);
float wfar2=1.-smoothstep(25.,150.,wdist);
float wRough=.78+uWaterStorm*1.45+uWaterRain*.65;
vec2 wg=vWG*(1.-.55*smoothstep(60.,320.,wdist));
wg+=wDet(vWP.xz,uWaterTime,.031,vec2(.012,.007),.3)*.22*wRough*(.35+.65*wfar)*wA1;
wg+=wDet(vWP.xz,uWaterTime,.083,vec2(-.021,.015),1.1)*.14*wRough*wfar*wA2;
if(uWaterLowQ<.5&&wdist<110.)wg+=wDet(vWP.xz,uWaterTime,.21,vec2(.03,-.026),-.8)*.08*wRough*wfar2*wA3;
if(uWaterRain>.02){wg+=wRip(vWP.xz,uWaterTime)*(.36+.26*uWaterRain)*uWaterRain*(1.-smoothstep(10.,52.,wdist));}
wg*=mix(.45,1.,smoothstep(.05,.5,wV.y));
vec3 wN=normalize(vec3(-wg.x,1.,-wg.y));
if(!gl_FrontFacing)wN=-wN;
float wNV=clamp(dot(wN,wV),0.,1.);
wNV=mix(wNV,abs(wV.y),.42);
float wFr=(.025+.975*pow(1.-wNV,4.6))*wFront*mix(.42,1.,smoothstep(0.,.45,wDe));
vec3 wSh=vec3(.16,.46,.40);vec3 wMi=vec3(.032,.21,.26);vec3 wDp=vec3(.010,.055,.105);
vec3 wc=mix(wSh,wMi,smoothstep(0.,2.1,wDe));
wc=mix(wc,wDp,smoothstep(1.4,6.4,wDe));
vec3 wSA=wSkyAmb();float wSL=dot(wSA,vec3(.299,.587,.114));
wc*=mix(vec3(1.),clamp(wSA/max(wSL,.01),.48,1.45),.74);
wc=mix(wc,wc*.55+vec3(.04,.065,.075),clamp(uWaterStorm*.7+uWaterRain*.3,0.,1.));
// v191: de noche el color base del agua se oscurece (antes solo cambiaba de tono y seguía brillando como de día)
wc*=mix(1.,.30,uSkyNight);
float wt=uWaterTime;
float wn1=wNs(vWP.xz*1.7+vec2(wt*.12,-wt*.09));
float wn2=wNs(vWP.xz*4.3-vec2(wt*.07,wt*.1));
float wnz=wn1*.6+wn2*.4;
float wc1=wNs(vWP.xz*2.1+vec2(wt*.22,-wt*.18));
float wc2=wNs(vWP.xz*2.7-vec2(wt*.17,wt*.21));
float wCaust=pow(clamp(wc1*wc2*2.35,0.,1.),2.2)*(1.-smoothstep(.10,2.35,wDe))*(1.-uSkyNight)*(1.-uSkyOv*.75)*wFront;
wc+=vec3(.15,.26,.24)*wCaust*.78;
wc+=vec3(.03,.16,.13)*smoothstep(.08,.36,vWH)*(1.-uSkyNight)*clamp(wc*3.2,vec3(.35),vec3(1.));
float wBack=pow(max(dot(-wV,uSunD),0.),3.)*(1.-uSkyNight)*(1.-uSkyOv*.7);
wc+=vec3(.02,.20,.18)*smoothstep(.02,.32,vWH)*(wBack*.65+.18)*wFront;
float wsw=.5+.5*sin(wt*1.05+vWP.x*.31+vWP.z*.23);
float wFoamS=1.-smoothstep(0.,.30+.14*wsw,wDe+(wnz-.5)*.32);
float wFoamC=smoothstep(.30-.12*uWaterStorm,.58,vWH)*smoothstep(.48,.74,wnz)*(.22+uWaterStorm);
float wFoam=clamp(max(wFoamS*(.45+.55*wnz),wFoamC),0.,1.)*wFront;
diffuseColor.rgb=mix(wc,vec3(.92,.96,.97)*mix(1.,.34,uSkyNight),wFoam);
float wAl=mix(.22,.94,smoothstep(0.,1.45,wDe));
diffuseColor.a=max(wAl,wFoam);`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=clamp(.045+wFoam*.55+uWaterStorm*.06,.035,.7);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
normal=normalize((viewMatrix*vec4(wN,0.)).xyz);`).replace('#include <tonemapping_fragment>',`{
 vec3 wR=reflect(-wV,wN);
 if(wR.y<0.)wR.y=-wR.y*.5;
 vec3 wS=wSky(wR);
 float wSunUp=smoothstep(-.05,.12,uSunD.y);
 float wOvC=1.-uSkyOv*.72-uSkyCs*.45;wOvC=max(wOvC,0.);
 vec3 wSunC=mix(uSkySc,vec3(1.,.96,.84),.36);
 float wsd=max(dot(wR,uSunD),0.);
 vec3 wGl=wSunC*(pow(wsd,920.)*12.5+pow(wsd,105.)*1.02+pow(wsd,26.)*.25*(1.-wA2)+pow(wsd,12.)*.14)*wSunUp*wOvC*(1.-uSkyNight);
 float wmd=max(dot(wR,uMoonD),0.);
 wGl+=vec3(.80,.89,1.)*(pow(wmd,620.)*5.8+pow(wmd,82.)*.48+pow(wmd,16.)*.10)*uSkyNight*step(0.,uMoonD.y)*wOvC;
 float wRF=wFr*(1.-wFoam);
 gl_FragColor.rgb=gl_FragColor.rgb*(1.-wRF)+wS*wRF+wGl*(wFr*1.55+.035)*(1.-wFoam);
 float wHorFade=smoothstep(420.,1150.,wdist)*wFront;
 if(wHorFade>.001){vec3 wHorMist=wSky(normalize(vec3(wV.x,-.02,wV.z)));gl_FragColor.rgb=mix(gl_FragColor.rgb,wHorMist,wHorFade*.85);}
 gl_FragColor.a=clamp(gl_FragColor.a+wRF*.72+dot(wGl,vec3(.33))*wFr*.5+wHorFade*.85,0.,1.);
}
#include <tonemapping_fragment>`).replace('#include <fog_fragment>',`#include <fog_fragment>
#ifdef USE_FOG
if(uFogH>.001){
 float _wHf=(1.-smoothstep(1.2,11.5,vWP.y))*uFogH*(1.-exp(-wdist*.011))*smoothstep(16.,72.,wdist)*wFront;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,clamp(_wHf*.72,0.,.65));
}
#endif`);
 waterMat.userData.waterShader=shader;
};
const water=new THREE.Mesh(waterGeo,waterMat);
water.frustumCulled=false;water.position.y=1.4;scene.add(water);

const WVJ=[[.35,40,.28],[1.25,22,.15],[-.55,12.5,.085]];
function waterH(x,z,ttIn){
 const tt=ttIn!==undefined?ttIn:performance.now()*.001,dp=WL-hAt(x,z),k0=Math.max(0,Math.min(1,dp/2.6)),dm=.1+.9*k0*k0*(3-2*k0),st=(typeof WX!=='undefined'&&WX.st)||{},am=(.58+(st.sc||0)*1.35+(st.rain||0)*.60)*dm;let h=0;
 for(const w of WVJ){const k=6.2831853/w[1];h+=w[2]*am*Math.sin((Math.cos(w[0])*x+Math.sin(w[0])*z)*k-Math.sqrt(9.81*k)*.7*tt)}
 return h;
}
let __skyDisposed=false;
if(typeof window!=='undefined'&&typeof window.__boisRegisterDisposable==='function'){
 window.__boisRegisterDisposable(()=>{
  if(__skyDisposed)return;__skyDisposed=true;
  for(const o of [sky,stars,water]){try{typeof scene!=='undefined'&&scene&&scene.remove?.(o)}catch(_){}}
  for(const c of clouds){try{typeof scene!=='undefined'&&scene&&scene.remove?.(c);c.material?.dispose?.()}catch(_){}}
  clouds.length=0;
  for(const g of [sky.geometry,starG,waterGeo]){try{g?.dispose?.()}catch(_){}}
  for(const m of [sky.material,sunSpr.material,cloudMat,stars.material,waterMat]){try{m?.dispose?.()}catch(_){}}
  for(const t of [moonTex,sunTex,cloudTex,waterN,wdTex]){try{t?.dispose?.()}catch(_){}}
 });
}