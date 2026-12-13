/* BOIS.IO · 36d-world-polish.js — Iluminación de rebote y detalles del suelo
   v138: una capa ambiental ligera para que el bosque se sienta más habitado sin recargar el mapa. */
let __boisWorldPolishFrame = ()=>{};
try {
  // Luz de relleno celeste: no proyecta sombras; suaviza el lado oscuro de árboles, rocas y edificios.
  const skyFill = new THREE.DirectionalLight(0xb8d2e9, .2);
  skyFill.castShadow = false;
  skyFill.position.set(0,80,0);
  skyFill.target.position.set(0,0,0);
  scene.add(skyFill, skyFill.target);
  const fillWarm = new THREE.Color(0xe8bda0), fillCool = new THREE.Color(0xa9c8e5);
  const fillPoint = new THREE.Vector3();

  const _wpMeshes = [], _wpGeos = [], _wpMats = [], _wpTexs = [];
  let aoMesh = null;
  let nightGlowMat = null;
  let updatePetals = null;
  __boisWorldPolishFrame = (dt, tt)=>{
    const subOff = !PC || !cam || !WX || !WX.st || uw || PR.on;
    if (aoMesh) aoMesh.visible = !subOff;
    if (subOff) {
      skyFill.intensity = 0;
      if (nightGlowMat) nightGlowMat.emissiveIntensity = 0;
      if (updatePetals) updatePetals(0, 0, true);
      return;
    }
    const p = PC, d = p.dir || [0,1,0], st = WX.st;
    const x = cam.position.x, y = cam.position.y, z = cam.position.z;
    // El relleno llega desde el lado opuesto al sol, pero siempre desde arriba del horizonte.
    skyFill.position.set(x - d[0]*115, y + Math.max(34, Math.abs(d[1])*72), z - d[2]*115);
    fillPoint.set(x, y - 2.2, z);
    skyFill.target.position.copy(fillPoint);
    skyFill.target.updateMatrixWorld();
    skyFill.color.copy(fillCool).lerp(fillWarm, Math.max(0, Math.min(1, (p.dusk||0)*.24)));
    const weather = Math.min(1, (st.rain||0)*.65 + (st.fog||0)*.35 + (st.sc||0)*.25);
    // v191: el relleno celeste ahora BAJA de noche (antes subía y aplanaba la luz de luna: la noche se veía casi como de día).
    const nt = Math.max(0, Math.min(1, p.night||0));
    skyFill.intensity = (.19 + weather*.075) * (1 - .72*nt) + nt*.025;
    if (nightGlowMat) nightGlowMat.emissiveIntensity = Math.max(0, (nt - .25) / .75) * .42;
    if (updatePetals) updatePetals(dt, tt, false);
  };

  // Máscara de senderos: evita colocar decoración nueva encima de los caminos existentes.
  const trailBits = atob(TRAIL_MASK_B64);
  const nearTrail = (x,z)=>{
    const ix = Math.max(0,Math.min(511,Math.round((500-x)*.511)));
    const iy = Math.max(0,Math.min(511,Math.round((500-z)*.511)));
    const k = iy*512+ix;
    return (trailBits.charCodeAt(k>>3) & (1<<(k&7))) !== 0;
  };

  const reserved = new Set();
  const canPlaceFootprint = (x,z)=>{
    if (Math.abs(x)>474 || Math.abs(z)>474) return false;
    if (x>2 && x<23 && z>97 && z<111) return false;
    if (window.__inLake && window.__inLake(x,z)) return false;
    if (nearTrail(x,z)) return false;
    const ci = Math.floor(x/CS), cj = Math.floor(z/CS);
    // Mantiene una separación prudente respecto de edificios y estructuras del mapa.
    for (let a=-1;a<=1;a++) for (let b=-1;b<=1;b++) {
      if (cells.has((ci+a)*4096+cj+b)) return false;
    }
    if (typeof arSpots!=='undefined' && Array.isArray(arSpots)) {
      for (let s=0; s<arSpots.length; s++) {
        const rLim = s===0 ? 5.0 : 3.0, dx = x - arSpots[s].x, dz = z - arSpots[s].z;
        if (dx*dx + dz*dz < rLim*rLim) return false;
      }
    }
    return true;
  };
  const sample = (count, seed, spacing)=>{
    const out=[];
    for(let n=0;n<90000 && out.length<count;n++){
      const x=(hash(n+seed,17.31)*2-1)*474;
      const z=(hash(n+seed,83.17)*2-1)*474;
      const gx=Math.floor(x/spacing), gz=Math.floor(z/spacing), key=gx+':'+gz;
      if(reserved.has(key)) continue;
      if(!canPlaceFootprint(x,z)) continue;
      const h=hAt(x,z);
      if(h < 2.45 || h > 43) continue;
      const slope = Math.hypot(hAt(x+2,z)-hAt(x-2,z),hAt(x,z+2)-hAt(x,z-2))*.25;
      if(slope > .52) continue;
      reserved.add(key);
      out.push({x,z,y:h,n});
    }
    return out;
  };
  // Recolecta árboles activos tras la limpieza del parque para anclar sombras de contacto y sotobosque.
  const activeTrees = [], sakuraTrees = [];
  if (typeof treeChunks !== 'undefined' && Array.isArray(treeChunks) && typeof THREE.Matrix4 === 'function') {
    const _tm = new THREE.Matrix4();
    for (let ci = 0; ci < treeChunks.length; ci++) {
      const tc = treeChunks[ci], im = tc && tc.m;
      if (!im || !im.instanceMatrix || !im.instanceMatrix.array) continue;
      const arr = im.instanceMatrix.array;
      const cnt = Math.min(im.count | 0, Math.floor(arr.length / 16));
      const sp = typeof tc.sp === 'number' ? tc.sp : 1;
      for (let i = 0; i < cnt; i++) {
        const o = i * 16;
        const sx = Math.hypot(arr[o], arr[o + 1], arr[o + 2]);
        if (sx < 0.05) continue;
        const item = { x: arr[o + 12], y: arr[o + 13], z: arr[o + 14], sx, sp };
        activeTrees.push(item);
        if (sp === 4) sakuraTrees.push(item);
      }
    }
  }
  const sampleForest = (count, seed, spacing, minR, maxR)=>{
    const out = [];
    if (!activeTrees.length) return out;
    const total = activeTrees.length;
    for (let n = 0; n < count * 18 && out.length < count; n++) {
      const idx = Math.floor(hash(n + seed, 11.7) * total) % total;
      const t = activeTrees[idx];
      const ang = hash(n + seed, 29.3) * Math.PI * 2;
      const rad = minR + hash(n + seed, 43.1) * (maxR - minR);
      const x = t.x + Math.cos(ang) * rad;
      const z = t.z + Math.sin(ang) * rad;
      const gx = Math.floor(x / spacing), gz = Math.floor(z / spacing), key = gx + ':' + gz;
      if (reserved.has(key)) continue;
      if (!canPlaceFootprint(x, z)) continue;
      const h = hAt(x, z);
      if (h < 2.65 || h > 42) continue;
      const slope = Math.hypot(hAt(x + 2, z) - hAt(x - 2, z), hAt(x, z + 2) - hAt(x, z - 2)) * .25;
      if (slope > .48) continue;
      reserved.add(key);
      out.push({ x, z, y: h, n });
    }
    return out;
  };
  const dummy = new THREE.Object3D(), color = new THREE.Color();
  const addInstances = (geo,mat,items,transform,seed)=>{
    if(!items.length) return null;
    const mesh = new THREE.InstancedMesh(geo,mat,items.length);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    items.forEach((it,i)=>{
      transform(dummy,it,i);
      dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);
      const tint=.86+hash(i+seed,3.91)*.24;
      color.setRGB(tint,tint,tint);
      mesh.setColorAt(i,color);
    });
    mesh.instanceMatrix.needsUpdate=true;
    if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true;
    if(typeof window.__boisComputeInstBounds==='function') window.__boisComputeInstBounds(mesh);
    else {
      if(typeof mesh.computeBoundingSphere==='function') mesh.computeBoundingSphere();
      mesh.frustumCulled = true;
    }
    scene.add(mesh);
    _wpMeshes.push(mesh);
    return mesh;
  };

  const applyLowPolyRim = (mat, strength)=>{
    mat.customProgramCacheKey = () => 'lp_rim_' + strength;
    mat.onBeforeCompile = sh => {
      const hasSp = typeof spU !== 'undefined' && spU;
      sh.uniforms.uSunDir = hasSp && spU.uSunDir ? spU.uSunDir : {value: new THREE.Vector3(-.45,.8,.4)};
      sh.uniforms.uSunCol = hasSp && spU.uSunCol ? spU.uSunCol : {value: new THREE.Color(1,.95,.82)};
      sh.uniforms.uNight = hasSp && spU.uNight ? spU.uNight : {value: 0};
      sh.fragmentShader = 'uniform vec3 uSunDir,uSunCol;\nuniform float uNight;\n' + sh.fragmentShader
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{\n float lpSun=smoothstep(-.05,.18,uSunDir.y)*(1.-uNight);\n float lpRim=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.1);\n totalEmissiveRadiance+=diffuseColor.rgb*uSunCol*lpRim*lpSun*' + strength.toFixed(2) + ';\n}');
    };
  };

  // Arbustos bajos de varias copas; se mantienen por debajo de la línea de visión y se concentran en claros del bosque.
  const shrubGeo = merge([
    {g:new THREE.IcosahedronGeometry(.46,1).scale(1.0,.78,.95).translate(-.28,.42,0),c:lin(.17,.34,.14)},
    {g:new THREE.IcosahedronGeometry(.52,1).scale(.9,.8,.9).translate(.24,.48,-.04),c:lin(.22,.40,.16)},
    {g:new THREE.IcosahedronGeometry(.38,1).scale(1,.86,1).translate(0,.68,.24),c:lin(.28,.45,.18)}
  ]);
  const shrubMat = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,flatShading:true});
  applyLowPolyRim(shrubMat, .22);
  _wpGeos.push(shrubGeo); _wpMats.push(shrubMat);
  window.__boisPolishMats = { shrub: shrubMat };
  const shrubs = sample(touch?135:260, 101, 8.5);
  const forestShrubs = sampleForest(touch?120:260, 211, 5.2, 1.8, 6.5);
  for (let i = 0; i < forestShrubs.length; i++) shrubs.push(forestShrubs[i]);
  addInstances(shrubGeo,shrubMat,shrubs,(o,p,i)=>{
    const s=.72+hash(i,19.1)*.62;
    o.position.set(p.x,p.y,p.z);o.rotation.set(0,hash(i,27.4)*Math.PI*2,0);o.scale.set(s,s,s);
  },101);

  // Helechos arqueados del sotobosque: 7 frondas dobladas agrupadas cerca de los árboles (1 draw call).
  const makeFernGeo = ()=>{
    const P=[], N=[], C=[];
    const baseCol = lin(.10,.25,.08), midCol = lin(.15,.36,.12), tipCol = lin(.23,.46,.16);
    const nf = 7;
    for (let f = 0; f < nf; f++) {
      const a = f * (Math.PI * 2 / nf) + ((f % 2) ? 0.22 : -0.14);
      const ca = Math.cos(a), sa = Math.sin(a), px = -sa, pz = ca;
      const len = 0.56 + (f % 3) * 0.11, hMid = 0.34 + (f % 2) * 0.08, hTip = 0.16 + (f % 3) * 0.05;
      const w0 = 0.055, w1 = 0.115;
      const p0L = [px * w0, 0.01, pz * w0], p0R = [-px * w0, 0.01, -pz * w0];
      const mx = ca * len * 0.52, mz = sa * len * 0.52;
      const p1L = [mx + px * w1, hMid, mz + pz * w1], p1R = [mx - px * w1, hMid, mz - pz * w1];
      const p2T = [ca * len, hTip, sa * len];
      const tris = [
        [p0L, p0R, p1L, baseCol, baseCol, midCol],
        [p0R, p1R, p1L, baseCol, midCol, midCol],
        [p1L, p1R, p2T, midCol, midCol, tipCol]
      ];
      for (const tr of tris) {
        const ax = tr[1][0] - tr[0][0], ay = tr[1][1] - tr[0][1], az = tr[1][2] - tr[0][2];
        const bx = tr[2][0] - tr[0][0], by = tr[2][1] - tr[0][1], bz = tr[2][2] - tr[0][2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
        for (let k = 0; k < 3; k++) {
          P.push(tr[k][0], tr[k][1], tr[k][2]);
          N.push(nx, ny, nz);
          C.push(tr[k + 3].r, tr[k + 3].g, tr[k + 3].b);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    return g;
  };
  const fernGeo = makeFernGeo();
  const fernMat = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,side:THREE.DoubleSide,flatShading:true});
  applyLowPolyRim(fernMat, .18);
  _wpGeos.push(fernGeo); _wpMats.push(fernMat);
  window.__boisPolishMats.fern = fernMat;
  const ferns = sampleForest(touch?220:520, 419, 3.8, 1.3, 5.8);
  addInstances(fernGeo,fernMat,ferns,(o,p,i)=>{
    const s = .78 + hash(i, 41.3) * .58;
    o.position.set(p.x, p.y - .01, p.z);
    o.rotation.set((hash(i, 42.1) - .5) * .12, hash(i, 43.7) * Math.PI * 2, (hash(i, 44.9) - .5) * .12);
    o.scale.set(s, s * (.85 + hash(i, 45.3) * .35), s);
  },419);

  // Pequeños grupos de hongos de tonos terrosos junto a raíces y claros, con tenue bioluminiscencia nocturna.
  const mushroomGeo = merge([
    {g:new THREE.CylinderGeometry(.025,.037,.15,6).translate(-.12,.075,0),c:lin(.72,.62,.45)},
    {g:new THREE.SphereGeometry(.092,8,6).scale(1,.52,1).translate(-.12,.16,0),c:lin(.62,.25,.18)},
    {g:new THREE.CylinderGeometry(.022,.032,.12,6).translate(.12,.06,.08),c:lin(.72,.62,.45)},
    {g:new THREE.SphereGeometry(.075,8,6).scale(1,.5,1).translate(.12,.125,.08),c:lin(.72,.48,.28)},
    {g:new THREE.CylinderGeometry(.018,.027,.095,6).translate(.015,.047,-.14),c:lin(.72,.62,.45)},
    {g:new THREE.SphereGeometry(.06,8,6).scale(1,.5,1).translate(.015,.1,-.14),c:lin(.62,.25,.18)}
  ]);
  const mushroomMat = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,flatShading:true,emissive:new THREE.Color(0x46caa8),emissiveIntensity:0});
  nightGlowMat = mushroomMat;
  _wpGeos.push(mushroomGeo); _wpMats.push(mushroomMat);
  const mushrooms = sample(touch?34:72, 307, 12);
  const forestMushrooms = sampleForest(touch?42:96, 353, 4.5, .9, 2.8);
  for (let i = 0; i < forestMushrooms.length; i++) mushrooms.push(forestMushrooms[i]);
  addInstances(mushroomGeo,mushroomMat,mushrooms,(o,p,i)=>{
    const s=.7+hash(i,31.2)*.55;
    o.position.set(p.x,p.y+.015,p.z);o.rotation.set(0,hash(i,34.7)*Math.PI*2,0);o.scale.set(s,s,s);
  },307);

  // Troncos caídos con placas de musgo en la cara superior y tocones esculpidos con anillos de corte.
  const logGeo = merge([
    {g:new THREE.CylinderGeometry(.115,.16,1.60,7).rotateZ(Math.PI*.5),c:lin(.35,.22,.13)},
    {g:new THREE.CylinderGeometry(.035,.065,.34,5).rotateZ(.55).translate(-.28,.16,.05),c:lin(.30,.19,.11)},
    {g:new THREE.IcosahedronGeometry(.14,0).scale(1.8,.42,.95).translate(-.16,.135,.01),c:lin(.15,.32,.11)},
    {g:new THREE.IcosahedronGeometry(.12,0).scale(1.5,.38,.90).translate(.32,.12,-.02),c:lin(.18,.37,.13)}
  ]);
  const logMat = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,flatShading:true});
  const logs = sample(touch?22:46, 509, 15);
  const forestLogs = sampleForest(touch?26:64, 577, 8.5, 2.0, 6.2);
  for (let i = 0; i < forestLogs.length; i++) logs.push(forestLogs[i]);
  const up = new THREE.Vector3(0,1,0), _logDir = new THREE.Vector3();
  addInstances(logGeo,logMat,logs,(o,p,i)=>{
    const a=hash(i,47.2)*Math.PI*2;
    o.position.set(p.x,p.y+.11,p.z);
    o.rotation.set((hash(i,48.1)-.5)*.08,a,(hash(i,48.7)-.5)*.08);
    const s=.76+hash(i,49.8)*.72;o.scale.set(s,s,s);
  },509);

  const stumpGeo = merge([
    {g:new THREE.CylinderGeometry(.25,.37,.46,7).translate(0,.22,0),c:lin(.30,.19,.11)},
    {g:new THREE.CylinderGeometry(.22,.24,.03,7).translate(0,.455,0),c:lin(.68,.52,.33)},
    {g:new THREE.CylinderGeometry(.09,.04,.28,5).rotateZ(1.02).translate(.31,.07,.06),c:lin(.25,.16,.09)},
    {g:new THREE.CylinderGeometry(.08,.04,.26,5).rotateZ(-1.05).rotateY(.9).translate(-.26,.07,.16),c:lin(.25,.16,.09)},
    {g:new THREE.CylinderGeometry(.08,.04,.25,5).rotateX(1.0).rotateY(-.5).translate(-.04,.06,-.28),c:lin(.25,.16,.09)}
  ]);
  _wpGeos.push(logGeo, stumpGeo); _wpMats.push(logMat);
  const stumps = sampleForest(touch?22:48, 619, 8.0, 2.2, 6.8);
  addInstances(stumpGeo,logMat,stumps,(o,p,i)=>{
    const s = .78 + hash(i, 62.1) * .56;
    o.position.set(p.x, p.y - .03, p.z);
    o.rotation.set((hash(i,63.3)-.5)*.08, hash(i,64.7)*Math.PI*2, (hash(i,65.9)-.5)*.08);
    o.scale.set(s, s * (.85 + hash(i,66.4)*.45), s);
  },619);

  // Rocas y peñascos low-poly esculpidos con sombreado por vértice (base oscura y musgo en caras superiores).
  const makeLowPolyRock = (detail, seed, mossAmt)=>{
    const base = new THREE.IcosahedronGeometry(1, detail);
    const g = base.index ? base.toNonIndexed() : base;
    if (g !== base) base.dispose?.();
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const vx = Math.round(p[i]*1e4)/1e4, vy = Math.round(p[i+1]*1e4)/1e4, vz = Math.round(p[i+2]*1e4)/1e4;
      const d1 = Math.sin(vx*3.1 + vy*2.7 + seed) * Math.cos(vz*2.9 - vy*3.3 + seed*.6);
      const d2 = Math.sin(vz*4.3 - vx*2.3 + seed*1.4) * Math.cos(vy*3.7 + vx*1.9);
      const k = 1 + (d1*.22 + d2*.13);
      p[i] *= k; p[i+2] *= k;
      p[i+1] = vy < -.24 ? (-.24 + (vy + .24) * .35) : vy * (.82 + d2 * .16);
    }
    g.computeVertexNormals();
    const n = g.attributes.normal.array, cnt = p.length / 3, C = new Float32Array(p.length);
    const cBot = lin(.26,.25,.24), cMid = lin(.47,.46,.42), cTop = lin(.60,.58,.52), cMoss = lin(.20,.35,.14);
    for (let i = 0; i < cnt; i++) {
      const y = p[i*3+1], ny = n[i*3+1];
      const hT = Math.max(0, Math.min(1, (y + .35) / 1.15));
      let r = cBot.r + (cMid.r - cBot.r) * hT, gr = cBot.g + (cMid.g - cBot.g) * hT, b = cBot.b + (cMid.b - cBot.b) * hT;
      if (hT > .55) {
        const hi = (hT - .55) / .45;
        r += (cTop.r - r) * hi * .45; gr += (cTop.g - gr) * hi * .45; b += (cTop.b - b) * hi * .45;
      }
      const moss = Math.max(0, Math.min(1, (ny - .42) / .42)) * mossAmt;
      r += (cMoss.r - r) * moss; gr += (cMoss.g - gr) * moss; b += (cMoss.b - b) * moss;
      C[i*3] = r; C[i*3+1] = gr; C[i*3+2] = b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    return g;
  };
  const rockGeo = makeLowPolyRock(0, 1.3, .36);
  const boulderGeoA = makeLowPolyRock(1, 2.9, .62);
  const boulderGeoB = makeLowPolyRock(0, 5.4, .52);
  const rockMat = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,flatShading:true});
  applyLowPolyRim(rockMat, .16);
  _wpGeos.push(rockGeo, boulderGeoA, boulderGeoB); _wpMats.push(rockMat);
  window.__boisPolishMats.rock = rockMat;

  const rocks = sample(touch?56:110, 701, 6.8);
  const forestRocks = sampleForest(touch?44:95, 751, 5.0, 1.4, 5.0);
  for (let i = 0; i < forestRocks.length; i++) rocks.push(forestRocks[i]);
  addInstances(rockGeo,rockMat,rocks,(o,p,i)=>{
    o.position.set(p.x,p.y+.06,p.z);
    o.rotation.set(hash(i,61)*.35,hash(i,63)*Math.PI*2,hash(i,67)*.28);
    const sx=.16+hash(i,71)*.26, sy=.10+hash(i,73)*.17, sz=.16+hash(i,79)*.27;
    o.scale.set(sx,sy,sz);
  },701);

  // Peñascos y grupos de rocas grandes en colinas, laderas y bordes del bosque.
  const boulderSeeds = sample(touch?36:74, 823, 18).concat(sampleForest(touch?22:44, 887, 14, 2.5, 7.5));
  const bouldersA = [], bouldersB = [];
  for (let i = 0; i < boulderSeeds.length; i++) {
    const p = boulderSeeds[i];
    const mainR = 0.85 + hash(i, 91.3) * 1.15;
    const mainH = 0.58 + hash(i, 92.7) * 0.88;
    const item = { x:p.x, y:p.y, z:p.z, sx:mainR, sy:mainH, sz:mainR*(.78+hash(i,93.1)*.44), ry:hash(i,94.3)*Math.PI*2 };
    if (i % 2 === 0) bouldersA.push(item); else bouldersB.push(item);
    if (typeof addTreeCol === 'function') addTreeCol(p.x, p.z, mainR * .72, p.y - .4, p.y + mainH * .85, 'boulder');
    // Piedra satélite pegada al peñasco principal para formar un macizo rocoso.
    if (hash(i, 95.7) > .38) {
      const ang = hash(i, 96.1) * Math.PI * 2, dist = mainR * .82;
      const bx = p.x + Math.cos(ang) * dist, bz = p.z + Math.sin(ang) * dist;
      const by = hAt(bx, bz);
      if (by > 2.2) {
        bouldersB.push({ x:bx, y:by, z:bz, sx:mainR*.52, sy:mainH*.56, sz:mainR*.48, ry:hash(i,97.3)*Math.PI*2 });
      }
    }
  }
  const bInstA = addInstances(boulderGeoA, rockMat, bouldersA, (o,p)=>{
    o.position.set(p.x, p.y + p.sy * .16, p.z);
    o.rotation.set(0, p.ry, 0);
    o.scale.set(p.sx, p.sy, p.sz);
  }, 823);
  const bInstB = addInstances(boulderGeoB, rockMat, bouldersB, (o,p)=>{
    o.position.set(p.x, p.y + p.sy * .15, p.z);
    o.rotation.set(0, p.ry, 0);
    o.scale.set(p.sx, p.sy, p.sz);
  }, 887);
  if (bInstA) bInstA.castShadow = !touch;
  if (bInstB) bInstB.castShadow = !touch;

  // Sombras de contacto estáticas (1 draw call) para asentar árboles, arbustos, helechos, troncos, rocas, peñascos, bancas y farolas sobre el suelo.
  const shItems = [];
  for (let i = 0; i < activeTrees.length; i++) {
    const t = activeTrees[i];
    const shW = (t.sp === 3 ? 2.5 : t.sp === 2 ? 2.9 : t.sp === 0 ? 3.9 : 4.2) * t.sx;
    shItems.push([t.x, hAt(t.x, t.z) + .035, t.z, 0, shW, shW]);
  }
  for (let i=0;i<shrubs.length;i++) {
    const p=shrubs[i], s=(.72+hash(i,19.1)*.62)*1.38;
    shItems.push([p.x,p.y+.035,p.z,0,s,s]);
  }
  for (let i=0;i<ferns.length;i++) {
    const p=ferns[i], s=(.78+hash(i,41.3)*.58)*1.15;
    shItems.push([p.x,p.y+.032,p.z,0,s,s]);
  }
  for (let i=0;i<logs.length;i++) {
    const p=logs[i], a=hash(i,47.2)*Math.PI*2, s=.76+hash(i,49.8)*.72;
    shItems.push([p.x,p.y+.03,p.z,a,1.76*s,.58*s]);
  }
  for (let i=0;i<stumps.length;i++) {
    const p=stumps[i], s=.78+hash(i,62.1)*.56;
    shItems.push([p.x,p.y+.03,p.z,0,1.05*s,1.05*s]);
  }
  for (let i=0;i<rocks.length;i++) {
    const p=rocks[i], sx=.16+hash(i,71)*.26, sz=.16+hash(i,79)*.27;
    shItems.push([p.x,p.y+.028,p.z,hash(i,63)*Math.PI*2,sx*2.6,sz*2.6]);
  }
  for (let i=0;i<bouldersA.length;i++) {
    const p=bouldersA[i];
    shItems.push([p.x,p.y+.035,p.z,p.ry,p.sx*2.35,p.sz*2.35]);
  }
  for (let i=0;i<bouldersB.length;i++) {
    const p=bouldersB[i];
    shItems.push([p.x,p.y+.035,p.z,p.ry,p.sx*2.35,p.sz*2.35]);
  }
  if (typeof arSpots!=='undefined' && Array.isArray(arSpots)) {
    for (let i=1;i<arSpots.length;i++) {
      const b=arSpots[i];
      shItems.push([b.x,b.h+.035,b.z,b.a,2.45,1.45]);
    }
  }
  if (typeof arLamps!=='undefined' && Array.isArray(arLamps)) {
    for (let i=0;i<arLamps.length;i++) {
      const l=arLamps[i];
      shItems.push([l.x,l.y+.03,l.z,0,.85,.85]);
    }
  }
  if (shItems.length && typeof THREE.PlaneGeometry==='function' && typeof THREE.MeshBasicMaterial==='function' && typeof canvasTex==='function') {
    const shTex = canvasTex(64,64,(ctx,w,h)=>{
      const g=ctx.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);
      g.addColorStop(0,'rgba(0,0,0,.46)');
      g.addColorStop(.52,'rgba(0,0,0,.20)');
      g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    });
    shTex.wrapS=shTex.wrapT=THREE.ClampToEdgeWrapping;
    const shGeo = new THREE.PlaneGeometry(1,1);
    shGeo.rotateX(-Math.PI/2);
    const shMat = new THREE.MeshBasicMaterial({map:shTex,transparent:true,opacity:.78,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    aoMesh = new THREE.InstancedMesh(shGeo,shMat,shItems.length);
    aoMesh.castShadow=false;aoMesh.receiveShadow=false;
    for (let i=0;i<shItems.length;i++) {
      const it=shItems[i];
      dummy.position.set(it[0],it[1],it[2]);
      dummy.rotation.set(0,it[3],0);
      dummy.scale.set(it[4],1,it[5]);
      dummy.updateMatrix();
      aoMesh.setMatrixAt(i,dummy.matrix);
    }
    aoMesh.instanceMatrix.needsUpdate=true;
    if (typeof window.__boisComputeInstBounds==='function') window.__boisComputeInstBounds(aoMesh);
    else { if (typeof aoMesh.computeBoundingSphere==='function') aoMesh.computeBoundingSphere(); aoMesh.frustumCulled=true; }
    scene.add(aoMesh);
    _wpMeshes.push(aoMesh); _wpGeos.push(shGeo); _wpMats.push(shMat); _wpTexs.push(shTex);
  }

  // Pétalos y hojas ambientales low-poly que flotan suavemente en bosques de cerezos u otoño.
  if (typeof THREE.BufferGeometry === 'function' && typeof THREE.InstancedMesh === 'function') {
    const ptN = touch ? 32 : 68;
    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.Float32BufferAttribute([
      0,0,.075, -.055,.012,0, .055,.012,0,
      -.055,.012,0, 0,.008,-.085, .055,.012,0
    ], 3));
    ptGeo.computeVertexNormals();
    const ptMat = new THREE.MeshStandardMaterial({color:lin(.98,.72,.80),roughness:.75,side:THREE.DoubleSide,flatShading:true});
    const ptMesh = new THREE.InstancedMesh(ptGeo, ptMat, ptN);
    ptMesh.frustumCulled = false; ptMesh.castShadow = false; ptMesh.receiveShadow = false; ptMesh.visible = false;
    const ptItems = [];
    for (let i = 0; i < ptN; i++) {
      ptItems.push({
        ox: (hash(i, 101.3) - .5) * 32,
        y: 1.5 + hash(i, 102.7) * 9.5,
        oz: (hash(i, 103.9) - .5) * 32,
        ph: hash(i, 104.5) * 6.283,
        sp: .55 + hash(i, 105.9) * .65
      });
    }
    scene.add(ptMesh);
    _wpMeshes.push(ptMesh); _wpGeos.push(ptGeo); _wpMats.push(ptMat);
    const ptSakCol = lin(.98,.72,.80), ptAutCol = lin(.92,.54,.18);
    let sakTick = 0, nearSak = 0;
    updatePetals = (dt, tt, hide) => {
      const lowQ = (typeof qi !== 'undefined' && qi === 0) || window.__boisIsSoftwareGl;
      if (hide || lowQ) { ptMesh.visible = false; return; }
      const stepDt = Math.min(.08, Math.max(0, dt || 0));
      sakTick -= stepDt;
      if (sakTick <= 0) {
        sakTick = .35;
        let minD2 = 1225;
        const cx0 = cam.position.x, cz0 = cam.position.z;
        for (let i = 0; i < sakuraTrees.length; i++) {
          const t = sakuraTrees[i], dx = cx0 - t.x, dz = cz0 - t.z, d2 = dx * dx + dz * dz;
          if (d2 < minD2) minD2 = d2;
        }
        nearSak = minD2 < 1225 ? Math.max(0, 1 - Math.sqrt(minD2) / 35) : 0;
      }
      const st = WX.st || {}, aut = st.aut || 0;
      const active = Math.max(aut, nearSak) * (1 - (st.rain || 0) * .8) * (1 - Math.max(0, (PC.night || 0) - .5) * 1.4);
      if (active <= .04) { ptMesh.visible = false; return; }
      ptMesh.visible = true;
      ptMat.color.copy(ptSakCol).lerp(ptAutCol, Math.min(1, aut * 1.15));
      const wind = (st.wind || .2) * .75, cx = cam.position.x, cz = cam.position.z;
      for (let i = 0; i < ptN; i++) {
        const it = ptItems[i];
        it.y -= it.sp * stepDt;
        it.ox += (Math.sin(tt * .7 + it.ph) * .45 + wind) * stepDt;
        it.oz += Math.cos(tt * .6 + it.ph * 1.3) * .35 * stepDt;
        if (it.ox > 16) it.ox -= 32; else if (it.ox < -16) it.ox += 32;
        if (it.oz > 16) it.oz -= 32; else if (it.oz < -16) it.oz += 32;
        const wx = cx + it.ox, wz = cz + it.oz, floorY = hAt(wx, wz) + .18;
        if (it.y < floorY) it.y = floorY + 7 + hash(i + tt, 3.1) * 4.5;
        dummy.position.set(wx, it.y, wz);
        dummy.rotation.set(tt * 1.4 + it.ph, tt * 1.1 + it.ph * 2, Math.sin(tt * 1.8 + it.ph) * .9);
        const sc = .85 + Math.min(.55, active * .55);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        ptMesh.setMatrixAt(i, dummy.matrix);
      }
      ptMesh.instanceMatrix.needsUpdate = true;
    };
  }

  window.__boisWorldPolish = {
    shrubs:shrubs.length, ferns:ferns.length, mushrooms:mushrooms.length, logs:logs.length,
    stumps:stumps.length, rocks:rocks.length, boulders:bouldersA.length + bouldersB.length,
    treeShadows:activeTrees.length, contactShadows:shItems.length, fillLight:true
  };
  let __wpDisposed = false;
  const __wpDispose = ()=>{
    if (__wpDisposed) return; __wpDisposed = true;
    __boisWorldPolishFrame = ()=>{};
    try { scene?.remove?.(skyFill); scene?.remove?.(skyFill.target); } catch(_){}
    for (let i=0;i<_wpMeshes.length;i++) { try { scene?.remove?.(_wpMeshes[i]); } catch(_){} }
    for (let i=0;i<_wpGeos.length;i++) { try { _wpGeos[i]?.dispose?.(); } catch(_){} }
    for (let i=0;i<_wpMats.length;i++) { try { _wpMats[i]?.dispose?.(); } catch(_){} }
    for (let i=0;i<_wpTexs.length;i++) { try { _wpTexs[i]?.dispose?.(); } catch(_){} }
    _wpMeshes.length = 0; _wpGeos.length = 0; _wpMats.length = 0; _wpTexs.length = 0;
    aoMesh = null; nightGlowMat = null; updatePetals = null;
    if (typeof window!=='undefined' && window.__boisPolishMats) delete window.__boisPolishMats;
  };
  if (typeof window!=='undefined' && typeof window.__boisRegisterDisposable==='function') window.__boisRegisterDisposable(__wpDispose);
  if (typeof window!=='undefined' && window.BOIS_DEV) console.info('BOIS.IO · entorno añadido',window.__boisWorldPolish);
} catch (e) {
  console.warn('BOIS.IO · la capa de detalle ambiental no se pudo crear:',e);
}
function worldPolishFrame(dt,tt){
  try { __boisWorldPolishFrame(dt,tt); }
  catch(e){ if(!window.__boisWorldPolishWarned){window.__boisWorldPolishWarned=true;console.warn('worldPolishFrame:',e);} }
}
