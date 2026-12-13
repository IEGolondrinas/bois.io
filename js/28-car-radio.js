/* BOIS.IO · 28-car-radio.js — Auto remodelado (cabina abierta + 1.ª/3.ª persona), colisión deslizante, persistencia y radio */
const CAR_POS_KEY = 'bois_car_pos';
const CAR = {
  g: null,
  body: null,
  wheels: [],
  frontWheels: [],
  lights: [],
  wipers: [],
  windshield: null,
  windshieldTrim: null,
  eyeAnchor: null,
  steerPivot: null,
  speedNeedle: null,
  rpmNeedle: null,
  shifterPivot: null,
  hbPivot: null,
  keychainPivot: null,
  domeLight: null,
  glassMat: null,
  radioLedMat: null,
  on: false,
  speed: 0,
  yaw: 0,
  x: 0, y: 0, z: 0,
  radio: -1,
  nextRadio: 0,
  radioStep: 0,
  near: false,
  modelBuilt: false,
  headMat: null,
  tailMat: null,
  revMat: null,
  camMode: 'first',
  lookYaw: 0,
  lookPitch: 0,
  lookIdle: 0,
  saveT: 0,
  wiperPhase: 0,
  // estado dinámico
  v: 0, r: 0, delta: 0, gear: 1, rpm: 900, ax: 0, ay: 0, vy: 0, air: false, slip: 0,
  shake: 0, shiftT: 0, thr: 0, brk: 0, hb: 0, pitch: 0, roll: 0, kickP: 0, kickR: 0,
  ySm: 0, camYaw: 0, wheelPivots: [], snd: null, skid: null, smoke: null, blob: null, msgT: 0
};
const CAR_STATIONS = [
  { name: 'Radio apagada', short: 'OFF', style: 0 },
  { name: 'Brisa FM', short: 'BRISA FM', style: 1 },
  { name: 'Noche Sintética', short: 'NOCHE', style: 2 },
  { name: 'Carretera 89', short: '89', style: 3 },
  { name: 'Frecuencia 29', short: 'FREC. 29', style: 4 }
];
let __carIntroShown = false;

const _carEyePos = new THREE.Vector3();
const _carTargetPos = new THREE.Vector3();
const _carQuat = new THREE.Quaternion();
const _carLookQuat = new THREE.Quaternion();
const _carLookEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _carFlatEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _carUp = new THREE.Vector3(0, 1, 0);

function createCarTireGeometry(outerR, width) {
  const halfW = width * 0.5;
  const innerR = outerR - 0.125;
  const shoulderR = outerR - 0.018;
  const pts = [
    new THREE.Vector2(innerR, -halfW * 0.86),
    new THREE.Vector2(outerR - 0.055, -halfW),
    new THREE.Vector2(shoulderR, -halfW * 0.84),
    new THREE.Vector2(outerR, -halfW * 0.52),
    new THREE.Vector2(outerR, halfW * 0.52),
    new THREE.Vector2(shoulderR, halfW * 0.84),
    new THREE.Vector2(outerR - 0.055, halfW),
    new THREE.Vector2(innerR, halfW * 0.86)
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.rotateZ(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createCarGaugeTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#091317';
  ctx.fillRect(0, 0, 512, 256);

  // Marco sutil del cuadro de instrumentos
  ctx.strokeStyle = '#254a4d';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 240);

  const drawDial = (cx, cy, r, ticks, redFrom, labels) => {
    ctx.fillStyle = '#0e1d22';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4cb8aa';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, Math.PI * 0.78, Math.PI * 2.22);
    ctx.stroke();

    for (let i = 0; i <= ticks; i++) {
      const f = i / ticks;
      const a = Math.PI * 0.78 + f * (Math.PI * 1.44);
      const isRed = redFrom >= 0 && i >= redFrom;
      const major = i % 2 === 0;
      ctx.strokeStyle = isRed ? '#ff644c' : (major ? '#e8f5f1' : '#85aba3');
      ctx.lineWidth = major ? 3.2 : 1.6;
      const r0 = r - (major ? 18 : 11);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
      ctx.stroke();
    }

    if (labels && labels.length) {
      ctx.fillStyle = '#e7f2ee';
      ctx.font = '700 13px system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < labels.length; i++) {
        const f = i / (labels.length - 1);
        const a = Math.PI * 0.78 + f * (Math.PI * 1.44);
        const lr = r - 30;
        ctx.fillStyle = (redFrom >= 0 && i === labels.length - 1) ? '#ff7c66' : '#dceee9';
        ctx.fillText(labels[i], cx + Math.cos(a) * lr, cy + Math.sin(a) * lr);
      }
    }

    ctx.fillStyle = '#e0ca98';
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  };

  drawDial(142, 136, 92, 14, 11, ['0', '1', '2', '3', '4', '5', '6', '7']);
  drawDial(370, 136, 92, 14, -1, ['0', '20', '40', '60', '80', '100', '120', '140']);

  ctx.fillStyle = '#9fd6cc';
  ctx.font = '700 16px system-ui,sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RPM', 142, 198);
  ctx.fillText('KM/H', 370, 198);

  ctx.fillStyle = '#142a2f';
  ctx.fillRect(216, 174, 80, 26);
  ctx.strokeStyle = '#3d7d76';
  ctx.lineWidth = 2;
  ctx.strokeRect(216, 174, 80, 26);
  ctx.fillStyle = '#ebd49d';
  ctx.font = '700 13px Georgia,serif';
  ctx.fillText('BOIS · 89', 256, 191);

  const tex = new THREE.CanvasTexture(cv);
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  else if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 4;
  return tex;
}

function loadSavedCarState() {
  try {
    const raw = localStorage.getItem(CAR_POS_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw);
    if (!o || typeof o !== 'object') return null;
    const ok = Number.isFinite(o.x) && Number.isFinite(o.z) && Math.abs(o.x) <= 495 && Math.abs(o.z) <= 495;
    return {
      ok,
      x: ok ? o.x : null,
      y: Number.isFinite(o.y) ? o.y : null,
      z: ok ? o.z : null,
      yaw: Number.isFinite(o.yaw) ? o.yaw : Math.PI,
      radio: Number.isInteger(o.radio) && o.radio >= -1 && o.radio < CAR_STATIONS.length ? o.radio : -1,
      camMode: o.camMode === 'third' ? 'third' : 'first'
    };
  } catch (e) {
    return null;
  }
}

function saveCarState(force) {
  if (typeof window !== 'undefined' && window.__boisResetting) return;
  if (!CAR.g || !Number.isFinite(CAR.x) || !Number.isFinite(CAR.z)) return;
  if (!force && CAR.saveT < 2.2) return;
  CAR.saveT = 0;
  try {
    localStorage.setItem(CAR_POS_KEY, JSON.stringify({
      x: +CAR.x.toFixed(2),
      y: +CAR.y.toFixed(2),
      z: +CAR.z.toFixed(2),
      yaw: +CAR.yaw.toFixed(4),
      radio: CAR.radio,
      camMode: CAR.camMode === 'third' ? 'third' : 'first'
    }));
  } catch (e) {
    typeof __bw === 'function' && __bw('28-car-radio#save', e);
  }
}

function updateCarGlassMode() {
  if (!CAR.glassMat) return;
  const inCabin = CAR.on && CAR.camMode === 'first';
  CAR.glassMat.opacity = inCabin ? 0.11 : 0.30;
  if (CAR.domeLight) {
    const night =
      (typeof PC !== 'undefined' && PC && PC.night > 0.45) ||
      (typeof tod !== 'undefined' && tod === 2);
    CAR.domeLight.intensity = inCabin ? (night ? 0.65 : 0.16) : 0;
  }
}

function buildCar() {
  if (CAR.modelBuilt || !scene) return;

  CAR.wheels = [];
  CAR.frontWheels = [];
  CAR.wheelPivots = [];
  CAR.lights = [];
  CAR.wipers = [];

  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  CAR.body = body;

  const paintMatCtor = THREE.MeshPhysicalMaterial || THREE.MeshStandardMaterial;
  const paintOpts = { color: 0x1c6d64, roughness: 0.24, metalness: 0.58 };
  if (THREE.MeshPhysicalMaterial) {
    paintOpts.clearcoat = 0.85;
    paintOpts.clearcoatRoughness = 0.12;
  }
  const paint = new paintMatCtor(paintOpts);
  const paintDeep = new THREE.MeshStandardMaterial({ color: 0x102c28, roughness: 0.58, metalness: 0.32 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x171b20, roughness: 0.65, metalness: 0.16 });
  const cabinWallMat = new THREE.MeshStandardMaterial({ color: 0x202429, roughness: 0.88, metalness: 0.04 });
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.96, metalness: 0.02 });
  const headlinerMat = new THREE.MeshStandardMaterial({ color: 0x34373a, roughness: 0.94, metalness: 0.02 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x5d3924, roughness: 0.42, metalness: 0.06 });
  const underMat = new THREE.MeshStandardMaterial({ color: 0x0c0e11, roughness: 0.92, metalness: 0.05, side: THREE.DoubleSide });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe6e1d6, roughness: 0.14, metalness: 0.92 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a35a, roughness: 0.28, metalness: 0.78 });
  const leather = new THREE.MeshStandardMaterial({ color: 0x7a4e36, roughness: 0.78, metalness: 0.02 });
  const leatherDark = new THREE.MeshStandardMaterial({ color: 0x452b1e, roughness: 0.85, metalness: 0.02 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x18343c, roughness: 0.06, metalness: 0.12,
    transparent: true, opacity: 0.30, depthWrite: false, side: THREE.DoubleSide
  });
  CAR.glassMat = glassMat;
  const mirrorGlassMat = new THREE.MeshStandardMaterial({ color: 0xd9e8ec, roughness: 0.05, metalness: 0.96 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.94, metalness: 0.02 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd0cabd, roughness: 0.20, metalness: 0.90 });
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xdcc88a, roughness: 0.26, metalness: 0.78 });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e8, emissive: 0xfff0c2, emissiveIntensity: 0.75, roughness: 0.14, metalness: 0.04
  });
  const headLensMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.38, depthWrite: false
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0x991f1a, emissive: 0xff281e, emissiveIntensity: 0.5, roughness: 0.24, metalness: 0.08
  });
  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xd9701c, emissive: 0xff8d24, emissiveIntensity: 0.55, roughness: 0.26, metalness: 0.05
  });
  const revMat = new THREE.MeshStandardMaterial({
    color: 0xd6dde0, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.2, metalness: 0.05
  });
  const gaugeTex = createCarGaugeTexture();
  const gaugeMat = new THREE.MeshStandardMaterial({
    map: gaugeTex,
    emissive: 0x62d4c2,
    emissiveMap: gaugeTex,
    emissiveIntensity: 0.92,
    roughness: 0.22
  });
  const needleMat = new THREE.MeshStandardMaterial({
    color: 0xff7048, emissive: 0xff5a36, emissiveIntensity: 1.15, roughness: 0.25
  });
  const radioLedMat = new THREE.MeshStandardMaterial({
    color: 0x152326, emissive: 0xebb663, emissiveIntensity: 0, roughness: 0.35
  });

  CAR.headMat = headMat;
  CAR.tailMat = tailMat;
  CAR.revMat = revMat;
  CAR.radioLedMat = radioLedMat;

  function add(geo, mat, x, y, z, rx, ry, rz, cast) {
    if (rx === undefined) rx = 0;
    if (ry === undefined) ry = 0;
    if (rz === undefined) rz = 0;
    if (cast === undefined) cast = false;
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    o.castShadow = cast;
    o.receiveShadow = cast;
    body.add(o);
    return o;
  }

  function addPillar(x1, y1, z1, x2, y2, z2, w, d, mat) {
    const p1 = new THREE.Vector3(x1, y1, z1);
    const p2 = new THREE.Vector3(x2, y2, z2);
    const dir = p2.clone().sub(p1);
    const len = dir.length();
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, d), mat);
    m.position.copy(p1).add(p2).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    m.castShadow = true;
    m.receiveShadow = true;
    body.add(m);
    return m;
  }

  // --- Carrocería remodelada con cabina realmente hueca ---
  // 1. Sección frontal (capó + guardabarros delanteros, z = -2.05..-0.48)
  const frontProfile = new THREE.Shape();
  frontProfile.moveTo(-2.05, 0.36);
  frontProfile.lineTo(-2.05, 0.82);
  frontProfile.quadraticCurveTo(-1.32, 1.03, -0.48, 1.055);
  frontProfile.lineTo(-0.48, 0.38);
  frontProfile.lineTo(-0.67, 0.38);
  frontProfile.quadraticCurveTo(-1.16, 1.04, -1.65, 0.36);
  frontProfile.closePath();

  const frontGeo = new THREE.ExtrudeGeometry(frontProfile, {
    depth: 1.66, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.04, bevelSegments: 3, curveSegments: 16
  });
  frontGeo.translate(0, 0, -0.83);
  frontGeo.rotateY(-Math.PI / 2);
  frontGeo.computeVertexNormals();
  const frontMesh = new THREE.Mesh(frontGeo, paint);
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  body.add(frontMesh);

  // 2. Costados exteriores / puertas + guardabarros traseros (z = -0.50..+2.02, huecos en medio)
  const sideProfile = new THREE.Shape();
  sideProfile.moveTo(-0.50, 0.38);
  sideProfile.lineTo(-0.50, 1.055);
  sideProfile.lineTo(0.96, 1.055);
  sideProfile.quadraticCurveTo(1.52, 1.00, 2.02, 0.78);
  sideProfile.lineTo(2.02, 0.38);
  sideProfile.lineTo(1.66, 0.36);
  sideProfile.quadraticCurveTo(1.17, 1.04, 0.68, 0.38);
  sideProfile.closePath();

  const sideGeo = new THREE.ExtrudeGeometry(sideProfile, {
    depth: 0.14, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.025, bevelSegments: 2, curveSegments: 14
  });
  sideGeo.translate(0, 0, -0.07);
  sideGeo.rotateY(-Math.PI / 2);
  sideGeo.computeVertexNormals();
  for (const sx of [-1, 1]) {
    const sm = new THREE.Mesh(sideGeo, paint);
    sm.position.set(sx * 0.76, 0, 0);
    sm.castShadow = true;
    sm.receiveShadow = true;
    body.add(sm);
  }

  // 3. Baúl / bloque trasero entre los dos costados (z = +0.88..+2.02)
  const rearProfile = new THREE.Shape();
  rearProfile.moveTo(0.88, 0.38);
  rearProfile.lineTo(0.88, 1.055);
  rearProfile.lineTo(0.96, 1.055);
  rearProfile.quadraticCurveTo(1.52, 1.00, 2.02, 0.78);
  rearProfile.lineTo(2.02, 0.38);
  rearProfile.closePath();
  const rearGeo = new THREE.ExtrudeGeometry(rearProfile, {
    depth: 1.38, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.03, bevelSegments: 2, curveSegments: 12
  });
  rearGeo.translate(0, 0, -0.69);
  rearGeo.rotateY(-Math.PI / 2);
  rearGeo.computeVertexNormals();
  const rearMesh = new THREE.Mesh(rearGeo, paint);
  rearMesh.castShadow = true;
  rearMesh.receiveShadow = true;
  body.add(rearMesh);

  // Capó elevado, emblema, chasis inferior, piso de cabina y mamparos
  add(new THREE.BoxGeometry(0.66, 0.036, 0.96), paint, 0, 1.03, -1.16, -0.085, 0, 0, true);
  add(new THREE.BoxGeometry(0.035, 0.014, 0.72), paintDeep, -0.22, 1.01, -1.18, -0.085, 0, 0);
  add(new THREE.BoxGeometry(0.035, 0.014, 0.72), paintDeep, 0.22, 1.01, -1.18, -0.085, 0, 0);
  add(new THREE.BoxGeometry(0.06, 0.014, 0.045), chrome, 0, 0.848, -1.96, -0.1, 0, 0);
  add(new THREE.BoxGeometry(1.20, 0.07, 3.85), underMat, 0, 0.34, -0.02);
  add(new THREE.BoxGeometry(1.42, 0.06, 1.40), cabinWallMat, 0, 0.40, 0.20, 0, 0, 0, true);
  add(new THREE.BoxGeometry(1.32, 0.015, 1.32), carpetMat, 0, 0.435, 0.20);
  add(new THREE.BoxGeometry(1.42, 0.62, 0.06), cabinWallMat, 0, 0.73, -0.49);
  add(new THREE.BoxGeometry(1.42, 0.62, 0.06), cabinWallMat, 0, 0.73, 0.87);
  add(new THREE.BoxGeometry(1.36, 0.04, 0.22), cabinWallMat, 0, 1.03, 0.96);

  // Paneles interiores de las puertas (apoyabrazos, moldura y manijas internas)
  for (const sx of [-1, 1]) {
    add(new THREE.BoxGeometry(0.035, 0.56, 1.28), cabinWallMat, sx * 0.68, 0.73, 0.19);
    add(new THREE.BoxGeometry(0.055, 0.05, 0.44), leatherDark, sx * 0.648, 0.72, 0.14);
    add(new THREE.BoxGeometry(0.022, 0.025, 0.88), walnutMat, sx * 0.658, 0.93, 0.18);
    add(new THREE.BoxGeometry(0.024, 0.022, 0.09), chrome, sx * 0.652, 0.89, -0.06);
  }

  // --- Techo, pilares esbeltos y cristales reales ---
  add(new THREE.BoxGeometry(1.28, 0.048, 0.84), paint, 0, 1.495, 0.28, 0, 0, 0, true);
  add(new THREE.BoxGeometry(1.20, 0.018, 0.78), headlinerMat, 0, 1.466, 0.28);
  add(new THREE.BoxGeometry(1.24, 0.035, 0.05), trim, 0, 1.48, -0.14);
  add(new THREE.BoxGeometry(1.24, 0.035, 0.05), trim, 0, 1.48, 0.70);
  // Parasoles delanteros
  for (const sx of [-1, 1]) {
    add(new THREE.BoxGeometry(0.42, 0.018, 0.13), leatherDark, sx * 0.30, 1.435, -0.13, 0.22, 0, 0);
  }
  // Pilares A, B y C
  for (const sx of [-1, 1]) {
    addPillar(sx * 0.61, 1.04, -0.52, sx * 0.60, 1.48, -0.12, 0.042, 0.048, trim);
    addPillar(sx * 0.625, 1.04, 0.26, sx * 0.615, 1.48, 0.26, 0.038, 0.052, trim);
    addPillar(sx * 0.615, 1.04, 1.04, sx * 0.60, 1.48, 0.68, 0.044, 0.062, paint);
    add(new THREE.BoxGeometry(0.028, 0.032, 0.84), trim, sx * 0.61, 1.48, 0.28);
  }

  // Parabrisas y medallón (se amplían al llover para mejor visibilidad en cabina) + pase técnico en esquina
  CAR.windshield = add(new THREE.BoxGeometry(1.24, 0.66, 0.016), glassMat, 0, 1.27, -0.33, 0.76, 0, 0);
  CAR.windshield.userData.noMerge = true;
  {
    const pv = document.createElement('canvas');
    pv.width = 128; pv.height = 96;
    const px = pv.getContext('2d');
    if (px && typeof px.fillRect === 'function') {
      px.fillStyle = '#0f2536';
      px.fillRect(0, 0, 128, 96);
      px.strokeStyle = '#ffd166';
      px.lineWidth = 6;
      px.strokeRect(4, 4, 120, 88);
      px.fillStyle = '#ffffff';
      px.font = 'bold 18px sans-serif';
      px.textAlign = 'center';
      px.fillText('BOIS.IO', 64, 28);
      px.fillStyle = '#8be6f5';
      px.font = 'bold 15px monospace';
      px.fillText('PARQ. 1-3', 64, 54);
      px.fillStyle = '#ffd166';
      px.font = 'bold 14px monospace';
      px.fillText('FREC. 29', 64, 76);
    }
    const passTex = new THREE.CanvasTexture(pv);
    if ('colorSpace' in passTex && THREE.SRGBColorSpace) passTex.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) passTex.encoding = THREE.sRGBEncoding;
    const passMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.082),
      new THREE.MeshBasicMaterial({ map: passTex, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
    );
    passMesh.position.set(0.47, -0.22, 0.011);
    CAR.windshield.add(passMesh);
  }
  CAR.windshieldTrim = add(new THREE.BoxGeometry(1.26, 0.032, 0.032), trim, 0, 1.055, -0.53, 0.76, 0, 0);
  CAR.windshieldTrim.userData.noMerge = true;
  add(new THREE.BoxGeometry(1.14, 0.56, 0.016), glassMat, 0, 1.27, 0.87, -0.73, 0, 0);
  add(new THREE.BoxGeometry(1.16, 0.032, 0.032), trim, 0, 1.065, 1.05, -0.73, 0, 0);

  // Limpiaparabrisas articulados (se mueven y alargan barrido con la lluvia)
  for (const wx of [-0.28, 0.18]) {
    const wp = new THREE.Group();
    wp.userData.noMerge = true;
    wp.position.set(wx, 1.06, -0.55);
    wp.rotation.set(0.76, 0, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.015, 0.018), trim);
    arm.position.set(0.22, 0.02, 0.01);
    wp.add(arm);
    body.add(wp);
    CAR.wipers.push(wp);
  }

  // Ventanas laterales, molduras y barras de techo
  const winShape = new THREE.Shape();
  winShape.moveTo(-0.46, 1.08);
  winShape.lineTo(-0.12, 1.44);
  winShape.lineTo(0.64, 1.44);
  winShape.lineTo(0.98, 1.08);
  winShape.closePath();
  const winGeo = new THREE.ShapeGeometry(winShape);
  winGeo.rotateY(-Math.PI / 2);
  const seamGeo = new THREE.BoxGeometry(0.01, 0.52, 0.014);
  const handleGeo = new THREE.BoxGeometry(0.024, 0.028, 0.13);
  [winGeo, seamGeo, handleGeo].forEach(gg => { gg.userData.shared = true; });

  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(winGeo, glassMat);
    w.position.set(sx * 0.618, 0, 0);
    body.add(w);
    add(new THREE.BoxGeometry(0.026, 0.024, 1.50), chrome, sx * 0.658, 1.07, 0.26);
    add(new THREE.BoxGeometry(0.022, 0.026, 2.58), gold, sx * 0.874, 0.99, 0.0);
    for (const z of [-0.48, 0.34, 1.02]) add(seamGeo, trim, sx * 0.873, 0.69, z);
    add(handleGeo, chrome, sx * 0.886, 0.89, 0.08);
    add(handleGeo, chrome, sx * 0.886, 0.89, 0.62);
    add(new THREE.BoxGeometry(0.055, 0.075, 1.26), trim, sx * 0.865, 0.39, 0.01);
    add(new THREE.CylinderGeometry(0.014, 0.014, 0.98, 8), chrome, sx * 0.32, 1.565, 0.28, Math.PI / 2);
    for (const rz of [-0.14, 0.70]) {
      add(new THREE.BoxGeometry(0.028, 0.055, 0.045), trim, sx * 0.32, 1.535, rz);
    }
  }

  // --- Frente ---
  add(new THREE.BoxGeometry(0.64, 0.22, 0.05), chrome, 0, 0.70, -2.085);
  add(new THREE.BoxGeometry(0.58, 0.18, 0.055), trim, 0, 0.70, -2.09);
  for (let i = 0; i < 4; i++) {
    add(new THREE.BoxGeometry(0.54, 0.014, 0.018), chrome, 0, 0.635 + i * 0.042, -2.118);
  }
  add(new THREE.BoxGeometry(0.04, 0.16, 0.02), chrome, 0, 0.70, -2.12);

  const lampGeo = new THREE.SphereGeometry(0.084, 18, 14);
  const bezelGeo = new THREE.TorusGeometry(0.105, 0.018, 10, 22);
  const bucketGeo = new THREE.CylinderGeometry(0.105, 0.112, 0.065, 22);
  const lensGeo = new THREE.SphereGeometry(0.095, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
  [lampGeo, bezelGeo, bucketGeo, lensGeo].forEach(gg => { gg.userData.shared = true; });

  for (const sx of [-1, 1]) {
    add(bucketGeo, trim, sx * 0.54, 0.70, -2.085, Math.PI / 2, 0, 0);
    const lamp = add(lampGeo, headMat, sx * 0.54, 0.70, -2.105);
    lamp.scale.set(1, 0.88, 0.42);
    add(bezelGeo, chrome, sx * 0.54, 0.70, -2.118);
    const lens = add(lensGeo, headLensMat, sx * 0.54, 0.70, -2.112, -Math.PI / 2, 0, 0);
    lens.scale.set(1, 0.42, 0.9);
    add(new THREE.BoxGeometry(0.16, 0.058, 0.036), trim, sx * 0.72, 0.53, -2.10);
    add(new THREE.BoxGeometry(0.135, 0.042, 0.038), amberMat, sx * 0.72, 0.53, -2.108);

    const spot = new THREE.SpotLight(0xfff0cf, 0, 28, Math.PI / 7, 0.42, 1.25);
    spot.position.set(sx * 0.54, 0.72, -2.16);
    spot.target.position.set(sx * 0.54, 0.35, -16);
    spot.target.name = sx < 0 ? 'carHeadTargetL' : 'carHeadTargetR';
    spot.target.userData.noMerge = true;
    spot.target.userData.dyn = true;
    body.add(spot);
    body.add(spot.target);
    CAR.lights.push(spot);
  }

  add(new THREE.BoxGeometry(1.58, 0.13, 0.09), trim, 0, 0.44, -2.115, 0, 0, 0, true);
  add(new THREE.BoxGeometry(1.66, 0.065, 0.07), chrome, 0, 0.42, -2.155, 0, 0, 0, true);
  for (const sx of [-1, 1]) {
    add(new THREE.BoxGeometry(0.055, 0.13, 0.055), trim, sx * 0.44, 0.44, -2.165);
  }
  add(new THREE.BoxGeometry(1.52, 0.045, 0.14), paintDeep, 0, 0.345, -2.07);

  // --- Trasera ---
  for (const sx of [-1, 1]) {
    add(new THREE.BoxGeometry(0.56, 0.13, 0.045), trim, sx * 0.46, 0.71, 2.065);
    add(new THREE.BoxGeometry(0.32, 0.095, 0.05), tailMat, sx * 0.55, 0.71, 2.072);
    add(new THREE.BoxGeometry(0.11, 0.095, 0.05), amberMat, sx * 0.32, 0.71, 2.072);
    add(new THREE.BoxGeometry(0.11, 0.055, 0.048), revMat, sx * 0.58, 0.59, 2.072);
  }
  add(new THREE.BoxGeometry(0.38, 0.024, 0.03), chrome, 0, 0.805, 2.035);
  add(new THREE.BoxGeometry(1.36, 0.032, 0.11), paint, 0, 0.825, 1.98, 0.18, 0, 0, true);
  add(new THREE.BoxGeometry(1.64, 0.12, 0.09), trim, 0, 0.44, 2.085, 0, 0, 0, true);
  add(new THREE.BoxGeometry(1.70, 0.065, 0.07), chrome, 0, 0.42, 2.125, 0, 0, 0, true);
  add(new THREE.BoxGeometry(0.34, 0.10, 0.28), underMat, 0.50, 0.33, 1.85);
  for (const ex of [0.44, 0.56]) {
    add(new THREE.CylinderGeometry(0.034, 0.034, 0.24, 12), chrome, ex, 0.33, 2.09, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.024, 0.024, 0.25, 10), underMat, ex, 0.33, 2.095, Math.PI / 2);
  }

  // --- Matrícula ---
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const cx = cv.getContext('2d');
  cx.fillStyle = '#f4f0e4';
  cx.fillRect(0, 0, 256, 128);
  cx.strokeStyle = '#1b2e2b';
  cx.lineWidth = 10;
  cx.strokeRect(8, 8, 240, 112);
  cx.fillStyle = '#143f3b';
  cx.font = '700 64px Georgia,serif';
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  cx.fillText('BOIS', 128, 52);
  cx.fillStyle = '#8a5a28';
  cx.font = '600 22px Georgia,serif';
  cx.fillText('ISLA VIVA', 128, 100);
  const plateTex = new THREE.CanvasTexture(cv);
  if ('colorSpace' in plateTex && THREE.SRGBColorSpace) plateTex.colorSpace = THREE.SRGBColorSpace;
  else if (THREE.sRGBEncoding) plateTex.encoding = THREE.sRGBEncoding;
  add(new THREE.BoxGeometry(0.47, 0.23, 0.022), trim, 0, 0.59, 2.068);
  add(new THREE.PlaneGeometry(0.44, 0.20), new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.65 }), 0, 0.59, 2.082);
  add(new THREE.BoxGeometry(0.24, 0.022, 0.03), chrome, 0, 0.71, 2.078);

  // --- Espejos, antena e interior detallado e interactivo ---
  for (const sx of [-1, 1]) {
    add(new THREE.BoxGeometry(0.11, 0.034, 0.042), trim, sx * 0.73, 1.10, -0.24);
    add(new THREE.BoxGeometry(0.16, 0.08, 0.095), paint, sx * 0.87, 1.13, -0.25, 0, -sx * 0.14, 0);
    add(new THREE.PlaneGeometry(0.125, 0.058), mirrorGlassMat, sx * 0.87, 1.13, -0.200, 0, -sx * 0.14, 0);
  }
  add(new THREE.CylinderGeometry(0.018, 0.024, 0.03, 8), trim, 0.38, 1.525, 0.54);
  add(new THREE.CylinderGeometry(0.006, 0.01, 0.42, 6), chrome, 0.42, 1.71, 0.62, 0.25, 0, -0.18);

  // Asientos delanteros esculpidos + banca trasera
  for (const pair of [[-0.30, 0.18], [0.30, 0.20]]) {
    const sx = pair[0], oz = pair[1];
    add(new THREE.BoxGeometry(0.42, 0.14, 0.44), leather, sx, 0.65, oz);
    add(new THREE.BoxGeometry(0.39, 0.38, 0.09), leather, sx, 0.88, oz + 0.19, 0.14);
    for (const bx of [-0.18, 0.18]) {
      add(new THREE.BoxGeometry(0.06, 0.34, 0.08), leatherDark, sx + bx, 0.86, oz + 0.16, 0.14);
    }
    add(new THREE.BoxGeometry(0.19, 0.12, 0.065), leatherDark, sx, 1.13, oz + 0.23, 0.14);
  }
  add(new THREE.BoxGeometry(1.18, 0.15, 0.36), leather, 0, 0.64, 0.66);
  add(new THREE.BoxGeometry(1.18, 0.38, 0.10), leatherDark, 0, 0.86, 0.81, 0.14);

  // Libreta de campo cerrada y cámara analógica sobre el asiento del copiloto
  add(new THREE.BoxGeometry(0.16, 0.026, 0.22), leatherDark, 0.26, 0.733, 0.19, 0, -0.24, 0, true);
  add(new THREE.BoxGeometry(0.15, 0.018, 0.21), rimMat, 0.262, 0.733, 0.19, 0, -0.24, 0);
  add(new THREE.BoxGeometry(0.165, 0.028, 0.014), gold, 0.26, 0.734, 0.12, 0, -0.24, 0);
  add(new THREE.BoxGeometry(0.135, 0.072, 0.056), trim, 0.34, 0.756, 0.04, 0, 0.38, 0, true);
  add(new THREE.BoxGeometry(0.138, 0.020, 0.058), chrome, 0.34, 0.785, 0.04, 0, 0.38, 0);
  add(new THREE.BoxGeometry(0.052, 0.022, 0.046), trim, 0.34, 0.802, 0.04, 0, 0.38, 0);
  add(new THREE.CylinderGeometry(0.024, 0.026, 0.042, 12), chrome, 0.354, 0.754, 0.004, Math.PI / 2 - 0.02, 0, -0.38);
  add(new THREE.CylinderGeometry(0.018, 0.018, 0.045, 10), underMat, 0.356, 0.754, 0.001, Math.PI / 2 - 0.02, 0, -0.38);

  // Consola central, palanca de cambios animada, freno de mano animado y radio
  add(new THREE.BoxGeometry(0.17, 0.22, 0.94), leatherDark, 0, 0.58, 0.02);
  add(new THREE.BoxGeometry(0.15, 0.03, 0.32), leather, 0, 0.70, 0.26);
  const shifterPivot = new THREE.Group();
  shifterPivot.userData.noMerge = true;
  shifterPivot.position.set(0, 0.68, -0.10);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.17, 8), chrome);
  stick.position.set(0, 0.08, 0);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), walnutMat);
  knob.position.set(0, 0.165, 0);
  shifterPivot.add(stick, knob);
  body.add(shifterPivot);
  CAR.shifterPivot = shifterPivot;

  const hbPivot = new THREE.Group();
  hbPivot.userData.noMerge = true;
  hbPivot.position.set(-0.06, 0.68, 0.04);
  const hbBar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.024, 0.18), trim);
  hbBar.position.set(0, 0.01, -0.07);
  hbPivot.add(hbBar);
  body.add(hbPivot);
  CAR.hbPivot = hbPivot;

  // Tablero esculpido y despejado: la parte superior se detiene detrás del cuadro para no taparlo
  add(new THREE.BoxGeometry(1.24, 0.14, 0.24), trim, 0, 0.915, -0.45);
  add(new THREE.BoxGeometry(1.24, 0.028, 0.26), leatherDark, 0, 1.002, -0.47);
  add(new THREE.BoxGeometry(0.58, 0.12, 0.09), trim, 0.28, 0.925, -0.32);
  add(new THREE.BoxGeometry(0.54, 0.058, 0.024), walnutMat, 0.28, 0.935, -0.272);
  add(new THREE.BoxGeometry(0.045, 0.012, 0.012), chrome, 0.28, 0.935, -0.258);
  add(new THREE.BoxGeometry(0.16, 0.068, 0.05), trim, 0, 0.87, -0.27);
  add(new THREE.PlaneGeometry(0.115, 0.030), radioLedMat, 0, 0.87, -0.243);
  for (const vx of [-0.045, 0.045]) {
    add(new THREE.BoxGeometry(0.055, 0.036, 0.018), underMat, vx, 0.96, -0.325);
  }

  // Cuadro de instrumentos elevado e inclinado hacia los ojos del conductor (sin obstrucciones)
  const clusterGroup = new THREE.Group();
  clusterGroup.position.set(-0.30, 1.074, -0.338);
  clusterGroup.rotation.set(-0.20, 0, 0);
  body.add(clusterGroup);

  const addCluster = (geo, mat, x, y, z, rx = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.x = rx;
    clusterGroup.add(m);
    return m;
  };
  addCluster(new THREE.BoxGeometry(0.33, 0.128, 0.06), trim, 0, 0, -0.034);
  addCluster(new THREE.BoxGeometry(0.35, 0.022, 0.12), leatherDark, 0, 0.068, -0.015);
  addCluster(new THREE.BoxGeometry(0.022, 0.12, 0.095), trim, -0.164, 0.004, -0.012);
  addCluster(new THREE.BoxGeometry(0.022, 0.12, 0.095), trim, 0.164, 0.004, -0.012);
  addCluster(new THREE.BoxGeometry(0.34, 0.018, 0.075), trim, 0, -0.065, -0.018);

  addCluster(new THREE.PlaneGeometry(0.285, 0.115), gaugeMat, 0, 0, 0.001);
  const dialRingGeo = new THREE.TorusGeometry(0.044, 0.0035, 8, 28);
  dialRingGeo.userData.shared = true;
  addCluster(dialRingGeo, chrome, -0.063, -0.004, 0.003);
  addCluster(dialRingGeo, chrome, 0.063, -0.004, 0.003);

  const makeNeedle = (cx) => {
    const piv = new THREE.Group();
    piv.userData.noMerge = true;
    piv.position.set(cx, -0.004, 0.006);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.0045, 0.037, 0.003), needleMat);
    bar.position.y = 0.014;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.005, 10), chrome);
    cap.rotation.x = Math.PI / 2;
    piv.add(bar, cap);
    clusterGroup.add(piv);
    return piv;
  };
  CAR.rpmNeedle = makeNeedle(-0.063);
  CAR.speedNeedle = makeNeedle(0.063);

  // Columna y volante deportivo de 3 radios bajos (mitad superior abierta hacia el velocímetro)
  add(new THREE.CylinderGeometry(0.024, 0.028, 0.17, 10), trim, -0.30, 0.905, -0.315, Math.PI / 2 - 0.40);
  const steerPivot = new THREE.Group();
  steerPivot.userData.noMerge = true;
  steerPivot.position.set(-0.30, 0.935, -0.245);
  steerPivot.rotation.set(-0.40, 0, 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.013, 12, 26), leatherDark);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 14), trim);
  hub.rotation.x = Math.PI / 2;
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.025, 12), gold);
  badge.rotation.x = Math.PI / 2;
  const spL = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.018, 0.011), chrome);
  spL.position.set(-0.056, -0.016, 0);
  spL.rotation.z = 0.28;
  const spR = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.018, 0.011), chrome);
  spR.position.set(0.056, -0.016, 0);
  spR.rotation.z = -0.28;
  const spB = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.092, 0.011), chrome);
  spB.position.set(0, -0.058, 0);
  steerPivot.add(rim, hub, badge, spL, spR, spB);
  body.add(steerPivot);
  CAR.steerPivot = steerPivot;

  // Llave puesta en el encendido y llavero turquesa oscilante colgando de la columna
  add(new THREE.CylinderGeometry(0.014, 0.014, 0.026, 10), chrome, -0.272, 0.902, -0.305, 0, 0, Math.PI / 2);
  add(new THREE.BoxGeometry(0.022, 0.022, 0.006), gold, -0.252, 0.902, -0.305);
  const keychainPivot = new THREE.Group();
  keychainPivot.userData.noMerge = true;
  keychainPivot.position.set(-0.248, 0.895, -0.305);
  const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0022, 6, 14), gold);
  kRing.position.set(0, -0.012, 0);
  const kTag = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.044, 0.007), paint);
  kTag.position.set(0, -0.042, 0);
  const kStud = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.009, 8), gold);
  kStud.rotation.x = Math.PI / 2;
  kStud.position.set(0, -0.026, 0);
  keychainPivot.add(kRing, kTag, kStud);
  body.add(keychainPivot);
  CAR.keychainPivot = keychainPivot;

  // Retrovisor interior con superficie reflectante
  add(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 8), trim, 0, 1.44, -0.18);
  add(new THREE.BoxGeometry(0.19, 0.048, 0.024), trim, 0, 1.40, -0.18);
  add(new THREE.PlaneGeometry(0.172, 0.036), mirrorGlassMat, 0, 1.40, -0.167);

  // Punto exacto de los ojos del conductor (por encima del volante, vista directa al cuadro)
  const eyeAnchor = new THREE.Object3D();
  eyeAnchor.name = 'carEyeAnchor';
  eyeAnchor.userData.noMerge = true;
  eyeAnchor.userData.dyn = true;
  eyeAnchor.position.set(-0.30, 1.255, 0.105);
  body.add(eyeAnchor);
  CAR.eyeAnchor = eyeAnchor;

  const domeLight = new THREE.PointLight(0xffdfb0, 0, 2.8, 1.8);
  domeLight.position.set(0, 1.38, 0.12);
  body.add(domeLight);
  CAR.domeLight = domeLight;

  // --- Ruedas y pasos de rueda hundidos ---
  const R = 0.32;
  const wheelGeo = createCarTireGeometry(R, 0.22);
  const rimGeo = new THREE.CylinderGeometry(0.195, 0.195, 0.175, 24);
  const capGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.028, 14);
  const spokeGeo = new THREE.BoxGeometry(0.028, 0.18, 0.036);
  const discGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.02, 22);
  const discMat = new THREE.MeshStandardMaterial({ color: 0x7a7e82, roughness: 0.38, metalness: 0.88 });
  const caliperMat = new THREE.MeshStandardMaterial({ color: 0xb9261d, roughness: 0.36, metalness: 0.28 });
  const caliperGeo = new THREE.BoxGeometry(0.048, 0.095, 0.14);
  const linerArchGeo = new THREE.CylinderGeometry(R + 0.10, R + 0.10, 0.26, 24, 1, true, 0, Math.PI);
  const linerBackGeo = new THREE.CircleGeometry(R + 0.10, 24, 0, Math.PI);
  const flareGeo = new THREE.TorusGeometry(R + 0.098, 0.036, 10, 26, Math.PI);
  [wheelGeo, rimGeo, capGeo, spokeGeo, discGeo, caliperGeo, linerArchGeo, linerBackGeo, flareGeo].forEach(gg => {
    gg.userData = gg.userData || {};
    gg.userData.shared = true;
  });

  function makeWheel(sx) {
    const spin = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.castShadow = true;
    spin.add(tire);
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.rotation.z = Math.PI / 2;
    spin.add(rimMesh);
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.rotation.z = Math.PI / 2;
    disc.position.x = -sx * 0.055;
    spin.add(disc);
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(spokeGeo, rimMat);
      sp.rotation.x = (i / 5) * Math.PI * 2;
      sp.position.x = sx * 0.075;
      spin.add(sp);
    }
    const cap = new THREE.Mesh(capGeo, hubMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = sx * 0.102;
    spin.add(cap);
    window.__boisMergeStaticGroup?.(spin);
    return spin;
  }

  function addWheel(sx, sz, front) {
    const pivot = new THREE.Group();
    pivot.position.set(sx * 0.85, R, sz);
    const spin = makeWheel(sx);
    pivot.add(spin);
    const cal = new THREE.Mesh(caliperGeo, caliperMat);
    cal.position.set(-sx * 0.06, 0.095, front ? -0.05 : 0.05);
    pivot.add(cal);
    g.add(pivot);
    CAR.wheels.push(spin);
    if (front) CAR.frontWheels.push(pivot);
    CAR.wheelPivots.push({ p: pivot, sx: sx, sz: sz, y: R, front: front });
    add(linerArchGeo, underMat, sx * 0.74, R, sz, 0, 0, Math.PI / 2);
    add(linerBackGeo, underMat, sx * 0.61, R, sz, 0, sx * Math.PI / 2, 0);
    add(flareGeo, paint, sx * 0.872, R, sz, 0, Math.PI / 2, 0, true);
  }

  addWheel(-1, -1.16, true);
  addWheel(1, -1.16, true);
  addWheel(-1, 1.17, false);
  addWheel(1, 1.17, false);
  window.__boisMergeStaticGroup?.(body);

  // Sombra de contacto bajo el auto
  const bc = document.createElement('canvas');
  bc.width = bc.height = 128;
  const bx = bc.getContext('2d');
  const gr = bx.createRadialGradient(64, 64, 6, 64, 64, 62);
  gr.addColorStop(0, 'rgba(0,0,0,.62)');
  gr.addColorStop(0.55, 'rgba(0,0,0,.32)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  bx.fillStyle = gr;
  bx.fillRect(0, 0, 128, 128);
  const blob = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 4.7),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(bc),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    })
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.025;
  blob.renderOrder = 1;
  g.add(blob);
  CAR.blob = blob;

  // Posición inicial: restaurar donde quedó estacionado si existe guardado válido
  let sx = (typeof BEACH !== 'undefined') ? BEACH[0] - 8 : 0;
  let sz = (typeof BEACH !== 'undefined') ? BEACH[1] + 12 : 0;
  let syaw = Math.PI;
  let refY = 300;
  const saved = loadSavedCarState();
  if (saved) {
    if (saved.camMode) CAR.camMode = saved.camMode;
    if (saved.radio >= 0) CAR.radio = saved.radio;
    if (saved.ok) {
      sx = saved.x;
      sz = saved.z;
      syaw = saved.yaw;
      if (saved.y !== null) refY = saved.y + 2.5;
    }
  }

  let gy = (typeof ground === 'function') ? ground(sx, sz, refY) : 0;
  if (!Number.isFinite(gy) || gy < WL - 0.35) {
    sx = (typeof BEACH !== 'undefined') ? BEACH[0] - 8 : 0;
    sz = (typeof BEACH !== 'undefined') ? BEACH[1] + 12 : 0;
    syaw = Math.PI;
    gy = (typeof ground === 'function') ? ground(sx, sz, 300) : 0;
  }

  CAR.x = sx;
  CAR.z = sz;
  CAR.y = gy;
  CAR.yaw = syaw;

  // Asegurar que no aparezca atascado en un árbol/roca al recargar
  const safeSpot = carFindNearestValidSpot(CAR.x, CAR.z, CAR.yaw, CAR.y, 7);
  if (safeSpot) {
    CAR.x = safeSpot.x;
    CAR.z = safeSpot.z;
    CAR.y = safeSpot.y;
  }

  g.position.set(CAR.x, CAR.y, CAR.z);
  CAR.ySm = CAR.y;
  g.rotation.y = CAR.yaw;
  g.scale.set(1.35, 1.35, 1.35);
  scene.add(g);
  CAR.g = g;
  CAR.modelBuilt = true;

  // Si el jugador recargó estando dentro del auto, desplazarlo junto a la puerta para no aparecer dentro del cristal
  if (typeof S !== 'undefined' && S && Math.hypot(S.x - CAR.x, S.z - CAR.z) < 2.2 && Math.abs(S.y - CAR.y) < 3) {
    const f = carForward(), side = { x: -f.z, z: f.x };
    const exitOpts = [
      [CAR.x - side.x * 2.9, CAR.z - side.z * 2.9],
      [CAR.x + side.x * 2.9, CAR.z + side.z * 2.9],
      [CAR.x + f.x * 3.2, CAR.z + f.z * 3.2],
      [CAR.x - f.x * 3.2, CAR.z - f.z * 3.2]
    ];
    for (const c of exitOpts) {
      const cy = typeof ground === 'function' ? ground(c[0], c[1], CAR.y + 2.2) : CAR.y;
      if (Number.isFinite(cy) && cy >= WL - 0.35 && Math.abs(cy - CAR.y) <= 2.2 && (typeof blocked !== 'function' || !blocked(c[0], cy + 0.05, c[1]))) {
        S.x = c[0];
        S.z = c[1];
        S.y = cy + 0.05;
        break;
      }
    }
  }

  carInitFx();
  updateCarGlassMode();
  if (typeof updateCarLights === 'function') updateCarLights();
}

function carInitFx() {
  if (CAR.skid || !scene) return;
  const geo = new THREE.PlaneGeometry(0.2, 0.55);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x0a0a0a, transparent: true, opacity: 0.4, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
  });
  const N = 480, im = new THREE.InstancedMesh(geo, mat, N);
  im.frustumCulled = false;
  im.renderOrder = 1;
  const z = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < N; i++) im.setMatrixAt(i, z);
  im.instanceMatrix.needsUpdate = true;
  scene.add(im);
  CAR.skid = { im: im, N: N, i: 0, d: new THREE.Object3D(), last: [{ x: 0, z: 0, on: false }, { x: 0, z: 0, on: false }] };
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(255,255,255,.9)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c), SM_N = 20, arr = [];
  const pos = new Float32Array(SM_N * 3), col = new Float32Array(SM_N * 3), sz = new Float32Array(SM_N), al = new Float32Array(SM_N);
  for (let i = 0; i < SM_N; i++) {
    col[i * 3] = 0.82; col[i * 3 + 1] = 0.83; col[i * 3 + 2] = 0.82;
    arr.push({ x: 0, y: 0, z: 0, life: 0, max: 1, vx: 0, vy: 0, vz: 0, _baseOp: 0.42, active: false });
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  sGeo.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3));
  sGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(sz, 1));
  sGeo.setAttribute('aAlpha', new THREE.Float32BufferAttribute(al, 1));
  const sMat = typeof THREE.ShaderMaterial === 'function' ? new THREE.ShaderMaterial({
    uniforms: { uMap: { value: tex } },
    vertexShader: 'attribute vec3 aColor;attribute float aSize,aAlpha;varying vec3 vC;varying float vA;void main(){vC=aColor;vA=aAlpha;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSize*(520.0/max(-mv.z,0.5)),2.0,220.0);}',
    fragmentShader: 'uniform sampler2D uMap;varying vec3 vC;varying float vA;void main(){if(vA<=0.004)discard;vec4 t=texture2D(uMap,gl_PointCoord);float a=t.a*vA;if(a<=0.004)discard;gl_FragColor=vec4(vC*t.rgb,a);}',
    transparent: true, depthWrite: false, fog: false
  }) : new THREE.PointsMaterial({ size: 0.9, map: tex, color: 0xd0d3d2, transparent: true, opacity: 0.4, depthWrite: false });
  const pts = new THREE.Points(sGeo, sMat);
  pts.frustumCulled = false;
  pts.renderOrder = 2;
  pts.visible = false;
  scene.add(pts);
  CAR.smoke = { pts: pts, geo: sGeo, mat: sMat, tex: tex, pos: pos, col: col, sz: sz, al: al, arr: arr, i: 0, t: 0 };
}

function updateCarLights() {
  if (!CAR.g) return;
  const night =
    (typeof PC !== 'undefined' && PC && PC.night > 0.52) ||
    (typeof tod !== 'undefined' && tod === 2);
  const duskLow = typeof PC !== 'undefined' && PC && (PC.dusk || 0) > 0.45;
  const wx = typeof WX !== 'undefined' && WX && WX.st ? WX.st : null;
  const weatherLow = !!(wx && ((wx.fog || 0) > 0.45 || (wx.sc || 0) > 0.45 || (wx.rain || 0) > 0.55));
  const beam = night ? 2.5 : (duskLow || weatherLow ? 1.45 : 0);
  for (const l of CAR.lights) l.intensity = beam;
  if (CAR.headMat) CAR.headMat.emissiveIntensity = night ? 1.75 : (beam > 0 ? 1.35 : 0.75);
  if (CAR.tailMat && !CAR.on) CAR.tailMat.emissiveIntensity = night ? 0.95 : (beam > 0 ? 0.72 : 0.48);
  updateCarGlassMode();
}

const CAR_FOOTPRINT = [
  [0, 0],
  [0, -2.70],
  [0, 2.70],
  [-1.12, 0],
  [1.12, 0],
  [-1.02, -2.38],
  [1.02, -2.38],
  [-1.02, 2.38],
  [1.02, 2.38],
  [-0.54, -2.56],
  [0.54, -2.56],
  [-0.54, 2.56],
  [0.54, 2.56],
  [-1.08, -1.20],
  [1.08, -1.20],
  [-1.08, 1.20],
  [1.08, 1.20]
];

function carEvaluateSpot(x, z, yaw, yRef) {
  let hits = 0, pushX = 0, pushZ = 0, frontHit = 0, rearHit = 0, leftHit = 0, rightHit = 0;
  if (Math.abs(x) > 488 || Math.abs(z) > 488) {
    return {
      hits: 4,
      pushX: x > 488 ? -1 : x < -488 ? 1 : 0,
      pushZ: z > 488 ? -1 : z < -488 ? 1 : 0,
      frontHit: 1, rearHit: 1, leftHit: 1, rightHit: 1
    };
  }
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const gyFn = typeof ground === 'function' ? ground : null;
  const blFn = typeof blocked === 'function' ? blocked : null;
  for (let i = 0; i < CAR_FOOTPRINT.length; i++) {
    const lx = CAR_FOOTPRINT[i][0], lz = CAR_FOOTPRINT[i][1];
    const wx = lx * c + lz * s;
    const wz = -lx * s + lz * c;
    const qx = x + wx, qz = z + wz;
    let bad = Math.abs(qx) > 490 || Math.abs(qz) > 490;
    if (!bad && gyFn) {
      const surface = gyFn(qx, qz, yRef + 2.2);
      if (!Number.isFinite(surface) || surface < WL - 0.35 || surface - yRef > 2.05) bad = true;
    }
    if (!bad && blFn && blFn(qx, yRef + 0.55, qz)) bad = true;
    if (bad) {
      hits++;
      if (lz < -0.5) frontHit++;
      if (lz > 0.5) rearHit++;
      if (lx < -0.3) leftHit++;
      if (lx > 0.3) rightHit++;
      const d = Math.hypot(wx, wz);
      if (d > 0.05) {
        pushX -= wx / d;
        pushZ -= wz / d;
      }
    }
  }
  const pl = Math.hypot(pushX, pushZ);
  if (pl > 1e-4) { pushX /= pl; pushZ /= pl; }
  return { hits, pushX, pushZ, frontHit, rearHit, leftHit, rightHit };
}

function carFindNearestValidSpot(x, z, yaw, yRef, maxRadius) {
  const gyFn = typeof ground === 'function' ? ground : null;
  const eval0 = carEvaluateSpot(x, z, yaw, yRef);
  if (eval0.hits === 0) {
    const gy = gyFn ? gyFn(x, z, yRef + 1.5) : yRef;
    return { x, z, y: Number.isFinite(gy) ? gy : yRef };
  }
  const rMax = maxRadius || 6;
  for (let r = 0.4; r <= rMax; r += 0.55) {
    for (let a = 0; a < 12; a++) {
      const th = (a / 12) * Math.PI * 2;
      const cx = x + Math.cos(th) * r, cz = z + Math.sin(th) * r;
      const gy = gyFn ? gyFn(cx, cz, yRef + 2.2) : yRef;
      if (!Number.isFinite(gy) || gy < WL - 0.35) continue;
      if (Math.abs(gy - yRef) > 3.2) continue;
      if (carEvaluateSpot(cx, cz, yaw, gy).hits === 0) {
        return { x: cx, z: cz, y: gy };
      }
    }
  }
  return null;
}

function validCarSpot(x, z) {
  if (Math.abs(x) > 490 || Math.abs(z) > 490) return false;
  const f = carForward(), px = -f.z, pz = f.x, y = CAR.y;
  const pts = [
    [0, 0], [f.x * 2.8, f.z * 2.8], [-f.x * 2.8, -f.z * 2.8],
    [px * 1.2, pz * 1.2], [-px * 1.2, -pz * 1.2],
    [f.x * 2.4 + px * 1.0, f.z * 2.4 + pz * 1.0],
    [f.x * 2.4 - px * 1.0, f.z * 2.4 - pz * 1.0],
    [-f.x * 2.4 + px * 1.0, -f.z * 2.4 + pz * 1.0],
    [-f.x * 2.4 - px * 1.0, -f.z * 2.4 - pz * 1.0]
  ];
  for (const p of pts) {
    const qx = x + p[0], qz = z + p[1], surface = ground(qx, qz, y + 0.65);
    if (!Number.isFinite(surface) || surface < WL - 0.35) return false;
    if (blocked(qx, y, qz)) return false;
  }
  return true;
}

function carForward() {
  return { x: -Math.sin(CAR.yaw), z: -Math.cos(CAR.yaw) };
}

function setCarBrakeButton(visible) {
  const b = document.getElementById('bh');
  if (b) {
    b.style.display = touch && visible ? 'inline-flex' : 'none';
    b.setAttribute('aria-hidden', visible && touch ? 'false' : 'true');
    if (!visible) {
      b.classList.remove('held');
      keys.Space = 0;
    }
  }
  const bc = document.getElementById('bc');
  if (bc) {
    bc.style.display = touch && visible ? 'inline-flex' : 'none';
    bc.setAttribute('aria-hidden', visible && touch ? 'false' : 'true');
  }
  const bcr = document.getElementById('bcr');
  if (bcr) {
    bcr.style.display = touch && !visible ? 'inline-flex' : 'none';
    bcr.setAttribute('aria-hidden', !visible && touch ? 'false' : 'true');
    if (visible) bcr.classList.remove('held');
  }
}

function carLookDelta(dx, dy) {
  if (!CAR.on) return;
  CAR.lookIdle = 0;
  const limY = CAR.camMode === 'first' ? 1.95 : Math.PI;
  let ny = CAR.lookYaw + dx;
  if (CAR.camMode === 'first') ny = Math.max(-limY, Math.min(limY, ny));
  else ny = Math.atan2(Math.sin(ny), Math.cos(ny));
  CAR.lookYaw = ny;
  const minP = CAR.camMode === 'first' ? -0.55 : -0.30;
  const maxP = CAR.camMode === 'first' ? 0.72 : 0.65;
  CAR.lookPitch = Math.max(minP, Math.min(maxP, CAR.lookPitch + dy));
}

function toggleCarCamMode() {
  if (!CAR.on) return;
  CAR.camMode = CAR.camMode === 'first' ? 'third' : 'first';
  CAR.lookYaw = 0;
  CAR.lookPitch = CAR.camMode === 'first' ? -0.02 : 0;
  CAR.lookIdle = 0;
  updateCarGlassMode();
  saveCarState(true);
  __carHudKey = '';
  if (typeof showMsg === 'function') {
    showMsg(CAR.camMode === 'first' ? '🚗 Vista interior (primera persona) · mueve el ratón para mirar · C cambia' : '🚗 Vista exterior (tercera persona) · C cambia');
  }
}

window.__boisSummonCarNearPlayer = function () {
  if (!CAR.g || typeof S === 'undefined' || !S.on) return false;
  if (CAR.on || (typeof PR !== 'undefined' && PR.on)) return false;
  const gyFn = typeof ground === 'function' ? ground : null;
  const f = { x: -Math.sin(S.yaw), z: -Math.cos(S.yaw) };
  for (let r = 6; r <= 26; r += 3) {
    for (let a = 0; a < 12; a++) {
      const th = S.yaw + (a / 12) * Math.PI * 2;
      const cx = S.x + Math.sin(th) * r, cz = S.z + Math.cos(th) * r;
      const gy = gyFn ? gyFn(cx, cz, S.y + 4) : S.y;
      if (!Number.isFinite(gy) || gy < WL - 0.2) continue;
      if (Math.abs(gy - S.y) > 5.5) continue;
      const yaw = Math.atan2(-(S.x - cx), -(S.z - cz)) + Math.PI * 0.5;
      if (carEvaluateSpot(cx, cz, yaw, gy).hits === 0) {
        CAR.x = cx; CAR.z = cz; CAR.y = gy; CAR.ySm = gy; CAR.yaw = yaw;
        CAR.speed = 0; CAR.pitch = 0; CAR.roll = 0; carResetDyn();
        if (CAR.body) { CAR.body.rotation.x = 0; CAR.body.rotation.z = 0; CAR.body.position.y = 0; }
        CAR.g.position.set(CAR.x, CAR.y, CAR.z);
        CAR.g.rotation.y = CAR.yaw;
        CAR.g.updateMatrixWorld(true);
        saveCarState(true);
        if (typeof showMsg === 'function') showMsg('🚗 Tu auto apareció estacionado cerca de ti');
        return true;
      }
    }
  }
  const dirSpot = carFindNearestValidSpot(S.x + f.x * 7, S.z + f.z * 7, S.yaw, S.y, 12);
  if (dirSpot) {
    CAR.x = dirSpot.x; CAR.z = dirSpot.z; CAR.y = dirSpot.y; CAR.ySm = dirSpot.y; CAR.yaw = S.yaw;
    CAR.speed = 0; CAR.pitch = 0; CAR.roll = 0; carResetDyn();
    if (CAR.body) { CAR.body.rotation.x = 0; CAR.body.rotation.z = 0; CAR.body.position.y = 0; }
    CAR.g.position.set(CAR.x, CAR.y, CAR.z);
    CAR.g.rotation.y = CAR.yaw;
    CAR.g.updateMatrixWorld(true);
    saveCarState(true);
    if (typeof showMsg === 'function') showMsg('🚗 Tu auto apareció estacionado cerca de ti');
    return true;
  }
  if (typeof showMsg === 'function') showMsg('No hay espacio despejado cerca para estacionar el auto.');
  return false;
};

function enterCar() {
  if (!CAR.g || CAR.on || !S.on || S.sw || S.fly || (typeof PR !== 'undefined' && PR.on) || Math.abs(S.y - CAR.g.position.y) >= 4) return false;
  const d = Math.hypot(S.x - CAR.g.position.x, S.z - CAR.g.position.z);
  if (d > 4.4) return false;
  CAR.on = true;
  CAR.speed = 0;
  CAR.yaw = CAR.g.rotation.y;
  CAR.radio = CAR.radio < 0 ? 0 : CAR.radio;
  CAR.lookYaw = 0;
  CAR.lookPitch = CAR.camMode === 'first' ? -0.02 : 0;
  CAR.lookIdle = 0;
  setCarBrakeButton(true);
  carResetDyn();
  CAR.camYaw = CAR.yaw;
  CAR.y = CAR.g.position.y;
  CAR.ySm = CAR.y;
  updateCarGlassMode();
  carSoundOn();
  S.x = CAR.g.position.x;
  S.z = CAR.g.position.z;
  S.y = CAR.g.position.y + 1.05;
  S.vy = 0;
  S.sw = false;
  const hud = document.getElementById('carHud');
  if (hud) hud.classList.add('on');
  const prompt = document.getElementById('carPrompt');
  if (prompt) {
    prompt.classList.add('on');
    prompt.textContent = 'E · bajar · C · vista';
  }
  __carHudKey = '';
  saveCarState(true);
  if (!__carIntroShown) {
    __carIntroShown = true;
    showMsg('🚗 Tu auto · C cambia interior/exterior · R radio · WASD conduce · E baja');
  } else {
    showMsg('🚗 Subiste al auto · C interior/exterior · R radio · Espacio freno · E baja');
  }
  CAR.near = false;
  return true;
}

function exitCar() {
  if (!CAR || !CAR.on || !CAR.g || !CAR.g.position) return false;
  const f = carForward(), side = { x: -f.z, z: f.x };
  const gx = CAR.g.position.x, gz = CAR.g.position.z;
  const candidates = [
    [gx + side.x * 2.9, gz + side.z * 2.9],
    [gx - side.x * 2.9, gz - side.z * 2.9],
    [gx - f.x * 3.0, gz - f.z * 3.0],
    [gx + f.x * 3.0, gz + f.z * 3.0]
  ];
  let p = null, bestScore = Infinity;
  for (const c of candidates) {
    if (Math.abs(c[0]) > 490 || Math.abs(c[1]) > 490) continue;
    const gy = ground(c[0], c[1], CAR.g.position.y + 2.2);
    if (!Number.isFinite(gy) || gy < WL - 0.35) continue;
    if (Math.abs(gy - CAR.g.position.y) > 2.2) continue;
    if (blocked(c[0], gy + 0.05, c[1])) continue;
    const score = Math.hypot(c[0] - gx, c[1] - gz) + Math.abs(gy - CAR.g.position.y) * 0.35;
    if (score < bestScore) {
      bestScore = score;
      p = { x: c[0], z: c[1], y: gy + 0.05 };
    }
  }
  if (!p) {
    showMsg('No hay espacio seguro para bajar. Mueve el auto a una zona despejada.');
    return false;
  }
  CAR.on = false;
  CAR.speed = 0;
  carResetDyn();
  carSoundOff();
  setCarBrakeButton(false);
  if (typeof updateCarGlassMode === 'function') updateCarGlassMode();
  S.x = p.x;
  S.z = p.z;
  S.y = p.y;
  S.vy = 0;
  S.sw = false;
  S.yaw = CAR.yaw;
  S.pitch = 0;
  S.fly = false;
  S.on = true;
  for (const k in keys) keys[k] = 0;
  jumpQ = false;
  carHudOff();
  if (typeof stopCarRadioAudio === 'function') stopCarRadioAudio();
  if (typeof saveCarState === 'function') saveCarState(true);
  showMsg('Bajaste del auto · E para volver a subir');
  return true;
}

function interactCar() {
  if (CAR.on) {
    exitCar();
    return true;
  }
  return enterCar();
}

function checkCarNearby() {
  const cp = typeof carPrompt !== 'undefined' && carPrompt ? carPrompt : document.getElementById('carPrompt');
  if (CAR.on || !S.on || !CAR.g || (typeof PR !== 'undefined' && PR.on) || Math.abs(S.y - CAR.g.position.y) >= 4) {
    if (CAR.near) { if (cp) cp.classList.remove('on'); CAR.near = false; }
    return;
  }
  const d = Math.hypot(S.x - CAR.g.position.x, S.z - CAR.g.position.z);
  const near = d < 4.8;
  if (near && !CAR.near) {
    if (cp) {
      cp.classList.add('on');
      cp.textContent = 'E · subir al auto';
    }
    CAR.near = true;
  } else if (!near && CAR.near) {
    if (cp) cp.classList.remove('on');
    CAR.near = false;
  }
}

let __carDisposed = false;
window.__boisCarDispose = function () {
  if (__carDisposed) return;
  __carDisposed = true;
  try { typeof carSoundOff === 'function' && carSoundOff(); } catch (_) {}
  try { typeof stopCarRadioAudio === 'function' && stopCarRadioAudio(); } catch (_) {}
  try { typeof carHudOff === 'function' && carHudOff(); } catch (_) {}
  CAR.on = false; CAR.near = false;
  const disposeMesh = root => {
    if (!root) return;
    try { typeof scene !== 'undefined' && scene && scene.remove?.(root); } catch (_) {}
    try {
      root.traverse?.(o => {
        try { o.geometry?.dispose?.(); } catch (_) {}
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) {
          if (!m) continue;
          for (const tk of ['map', 'emissiveMap']) {
            try { m[tk]?.dispose?.(); } catch (_) {}
          }
          try { m.dispose?.(); } catch (_) {}
        }
      });
    } catch (_) {}
  };
  if (CAR.g) { disposeMesh(CAR.g); CAR.g = null; }
  if (CAR.skid && CAR.skid.im) { disposeMesh(CAR.skid.im); CAR.skid = null; }
  if (CAR.smoke) {
    if (CAR.smoke.pts) disposeMesh(CAR.smoke.pts);
    try { CAR.smoke.tex?.dispose?.(); } catch (_) {}
    CAR.smoke = null;
  }
  CAR.body = null; CAR.blob = null; CAR.windshield = null; CAR.windshieldTrim = null;
  CAR.wheels = []; CAR.frontWheels = []; CAR.wheelPivots = []; CAR.lights = []; CAR.wipers = [];
  CAR.modelBuilt = false;
};
if (typeof window !== 'undefined' && typeof window.__boisRegisterDisposable === 'function') {
  window.__boisRegisterDisposable(window.__boisCarDispose);
}

