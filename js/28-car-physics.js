/* BOIS.IO · 28-car-physics.js — Dinámica de conducción, cámara, sonido del motor y HUD del auto */

const CAR_CFG = {
  m: 1100, Iz: 1650, a: 1.15, b: 1.19, L: 2.34, h: 0.52, R: 0.32, Cf: 64000, Cr: 72000,
  idle: 900, redline: 6600, eff: 0.88, gears: [0, 15.6, 10.2, 7.2, 5.7, 4.7], rev: 13.0, vmax: 35, revMax: 9.5,
  kd: 0.52, rr: 0.018, brakeG: 8.6
};
function carTorque(rpm) {
  const x = (rpm - 4200) / 4200;
  return 175 * Math.max(0.36, 1 - 0.52 * x * x);
}
function carSurface(x, z) {
  let mu = 0.87, rr = 0.025;
  const h = typeof hAt === 'function' ? hAt(x, z) : WL + 2;
  const paved = typeof __boisIsPaved === 'function' && __boisIsPaved(x, CAR.y + 0.5, z);
  const trail = !paved && typeof __stTrail === 'function' && __stTrail(x, z);
  const water = !paved && h < WL + 0.10;
  const sand = !paved && !water && h < WL + 0.55;
  if (paved) { mu = 0.96; rr = CAR_CFG.rr; }
  else if (water) { mu = 0.68; rr = 0.055; }
  else if (sand) { mu = 0.76; rr = 0.042; }
  else if (trail) { mu = 0.89; rr = 0.023; }
  const wet = (typeof WX !== 'undefined' && WX.st && (WX.st.wet || WX.st.rain)) || 0;
  if (wet > 0) mu = Math.max(0.70, mu * (1 - 0.18 * Math.min(1, wet)));
  return { mu: mu, rr: rr, sand: sand, water: water, trail: trail, paved: paved, wet: wet };
}
function carResetDyn() {
  CAR.v = 0; CAR.r = 0; CAR.delta = 0; CAR.vy = 0; CAR.air = false; CAR.gear = 1; CAR.rpm = CAR_CFG.idle;
  CAR.ax = 0; CAR.ay = 0; CAR.slip = 0; CAR.thr = 0; CAR.brk = 0; CAR.shake = 0; CAR.kickP = 0; CAR.kickR = 0; CAR.shiftT = 0;
}
const __cw = [[-1.148, -1.566], [1.148, -1.566], [-1.148, 1.580], [1.148, 1.580]], __cwh = [0, 0, 0, 0], __cwwTmp = [0, 0];
function carWheelWorld(i, out) {
  const c = Math.cos(CAR.yaw), s = Math.sin(CAR.yaw), lx = __cw[i][0], lz = __cw[i][1], o = out || [0, 0];
  o[0] = CAR.x + lx * c + lz * s; o[1] = CAR.z - lx * s + lz * c;
  return o;
}
function carWheelGround() {
  let sum = 0;
  for (let i = 0; i < 4; i++) {
    const p = carWheelWorld(i, __cwwTmp);
    let h = ground(p[0], p[1], CAR.y + 1.85);
    if (!isFinite(h) || h - CAR.y > 1.95) h = CAR.y;
    __cwh[i] = h;
    sum += h;
  }
  return sum / 4;
}

function carStep(dt) {
  if (!CAR.on || !CAR.g) return;
  dt = Math.min(dt, 0.05);
  if (!(dt > 0)) return;
  CAR.saveT += dt;
  CAR.lookIdle += dt;

  const C = CAR_CFG, m = C.m, g9 = 9.81;
  const fwdIn = Math.max(-1, Math.min(1, (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - jv.y));
  const strIn = Math.max(-1, Math.min(1, (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0) - jv.x));
  const hb = keys.Space ? 1 : 0;

  let thr = 0, brk = 0;
  const u0 = CAR.speed, au0 = Math.abs(u0);
  if (fwdIn > 0.05) {
    if (u0 < -0.8) brk = fwdIn;
    else { thr = fwdIn; if (CAR.gear < 1) CAR.gear = 1; }
  } else if (fwdIn < -0.05) {
    if (u0 > 0.8) brk = -fwdIn;
    else { thr = -fwdIn; CAR.gear = -1; }
  }
  CAR.thr = thr; CAR.brk = brk; CAR.hb = hb;

  const sf = carSurface(CAR.x, CAR.z);
  CAR._lastSf = sf;
  const gAvg = carWheelGround();
  const pitchT = Math.atan2((__cwh[0] + __cwh[1]) / 2 - (__cwh[2] + __cwh[3]) / 2, C.L * 1.35);
  const rollT = Math.atan2((__cwh[1] + __cwh[3]) / 2 - (__cwh[0] + __cwh[2]) / 2, 2.30);

  if (!CAR.air && CAR.y + CAR.vy * dt - gAvg > 0.35 && CAR.vy > -3) CAR.air = true;
  if (CAR.air) {
    CAR.vy -= 24 * dt; CAR.y += CAR.vy * dt;
    if (CAR.y <= gAvg) {
      const imp = -CAR.vy; CAR.y = gAvg; CAR.air = false; CAR.vy = 0;
      if (imp > 3) {
        CAR.kickP -= Math.min(0.09, imp * 0.008);
        CAR.shake = Math.max(CAR.shake, Math.min(0.8, imp / 14));
        if (imp > 6) {
          CAR.speed *= 0.94;
          if (typeof auHit === 'function') auHit(90, 0.4, Math.min(0.4, imp * 0.03), 'lowpass');
        }
      }
    }
  } else {
    const need = Math.max(-18, Math.min(18, (gAvg - CAR.y) / dt));
    CAR.vy += (need - CAR.vy) * Math.min(1, dt * 10);
    CAR.y = gAvg;
  }
  const grounded = !CAR.air;

  if (CAR.shiftT > 0) CAR.shiftT -= dt;
  else if (CAR.gear > 0) {
    const gs = C.gears;
    if (CAR.rpm > (thr > 0.8 ? 5300 : 4700) && CAR.gear < 5) { CAR.gear++; CAR.shiftT = 0.22; }
    else if (CAR.gear > 1 && au0 > 1 && (CAR.rpm < 2100 || (thr > 0.85 && CAR.rpm < 3000 && CAR.rpm * gs[CAR.gear - 1] / gs[CAR.gear] < 5800))) {
      CAR.gear--; CAR.shiftT = 0.12;
    }
  }

  const dMax = 0.6 / (1 + Math.pow(au0 / 7, 2)) * (1 + 0.15 * hb), dTar = strIn * dMax;
  const dRate = (Math.abs(dTar) > Math.abs(CAR.delta) && dTar * CAR.delta >= 0) ? 3.2 : 5;
  CAR.delta += Math.max(-dRate * dt, Math.min(dRate * dt, dTar - CAR.delta));

  const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
  let dxw = 0, dzw = 0, ayS = 0, spin = false, slipMax = 0;
  for (let k = 0; k < n; k++) {
    const u = CAR.speed, v = CAR.v, r = CAR.r, au = Math.abs(u);
    const dl = CAR.delta, cd = Math.cos(dl), sd = Math.sin(dl);
    const ratio = CAR.gear < 0 ? C.rev : C.gears[Math.max(1, CAR.gear)];
    const rpmW = au / C.R * ratio * 9.5493, launch = C.idle + thr * 2300 * Math.max(0, 1 - au / 5);
    CAR.rpm += (Math.max(rpmW, launch) - CAR.rpm) * Math.min(1, h * (thr > 0 ? 14 : 8));
    CAR.rpm = Math.max(C.idle * 0.95, Math.min(C.redline + 300, CAR.rpm));
    let Fd = 0;
    if (thr > 0 && CAR.shiftT <= 0 && CAR.rpm < C.redline) {
      const gov = CAR.gear < 0 ? Math.max(0, Math.min(1, (C.revMax - au) / 3)) : Math.max(0, Math.min(1, (C.vmax - u) / 6));
      Fd = carTorque(CAR.rpm) * thr * ratio * C.eff / C.R * gov * (CAR.gear < 0 ? -0.8 : 1);
    }
    const Fzf = Math.max(m * g9 * 0.18, m * g9 * C.b / C.L - m * CAR.ax * C.h / C.L);
    const Fzr = Math.max(m * g9 * 0.18, m * g9 * C.a / C.L + m * CAR.ax * C.h / C.L);
    const Fmf = sf.mu * Fzf, Fmr = sf.mu * Fzr;
    let Fxr = Fd;
    if (Math.abs(Fxr) > Fmr * 1.12) { Fxr = Math.sign(Fxr) * Fmr * 1.05; spin = true; }
    const FbT = brk * C.brakeG * m, shR = 0.85 * Fzr / (Fzf + Fzr);
    const Fbf = Math.min(FbT * (1 - shR), Fmf * 0.97);
    let Fbr = Math.min(FbT * shR, Fmr * 0.97);
    const lockR = hb && au > 1.5;
    if (hb) Fbr = Fmr;
    const Lr = Math.min(Fmr * 0.999, Math.max(Math.abs(Fxr), Fbr));
    const capF = Math.max(Fmf * 0.2, Math.sqrt(Math.max(0, Fmf * Fmf - Fbf * Fbf)));
    const capR = Math.max(Fmr * 0.2, Math.sqrt(Math.max(0, Fmr * Fmr - Lr * Lr)));
    let Fyf = 0, Fyr = 0;
    if (grounded) {
      const ue = Math.max(au, 1.2);
      const af = Math.atan2((v + C.a * r) * cd - u * sd, ue), ar = Math.atan2(v - C.b * r, ue);
      Fyf = -capF * Math.tanh(C.Cf * af / capF);
      const latR = v - C.b * r;
      Fyr = lockR ? -Fmr * latR / Math.hypot(latR, Math.max(au, 0.8)) : -capR * Math.tanh(C.Cr * ar / capR);
      slipMax = Math.max(slipMax, Math.abs(ar), Math.abs(af) * 0.8);
    }
    const drag = C.kd * u * au, slope = grounded ? m * g9 * Math.sin(pitchT) * 0.78 : 0;
    const aU = ((grounded ? Fxr : 0) - drag - slope - Fyf * sd) / m + v * r;
    const dec = (grounded ? ((Fbf + Fbr) + sf.rr * m * g9) : 0) / m * h;
    const uNB = u + aU * h;
    let un = Math.abs(uNB) <= dec ? 0 : uNB - Math.sign(uNB) * dec;
    const ay = (Fyf * cd + Fyr) / m;
    let vn = v + (ay - u * r) * h;
    let rn = r + ((C.a * Fyf * cd - C.b * Fyr) / C.Iz - r * 0.25) * h;
    if (grounded && thr === 0 && Math.abs(un) < 0.25 && Math.abs(Math.sin(pitchT)) < 0.22) { un = 0; vn = 0; rn = 0; }

    // Proteger contra giros que enclavan una esquina en la pared (omitir si el cambio angular es despreciable)
    const dYaw = rn * h, nextYaw = CAR.yaw + dYaw;
    if (Math.abs(dYaw) >= 1e-5) {
      const yawEval = carEvaluateSpot(CAR.x, CAR.z, nextYaw, CAR.y);
      if (yawEval.hits > 0) {
        const curEval = carEvaluateSpot(CAR.x, CAR.z, CAR.yaw, CAR.y);
        if (yawEval.hits > curEval.hits) {
          const nxP = CAR.x + yawEval.pushX * 0.14, nzP = CAR.z + yawEval.pushZ * 0.14;
          if (carEvaluateSpot(nxP, nzP, nextYaw, CAR.y).hits <= curEval.hits) {
            CAR.x = nxP; CAR.z = nzP;
            CAR.yaw = nextYaw;
          } else {
            rn *= 0.2;
          }
        } else {
          CAR.yaw = nextYaw;
        }
      } else {
        CAR.yaw = nextYaw;
      }
    } else {
      CAR.yaw = nextYaw;
    }

    CAR.speed = un; CAR.v = vn; CAR.r = rn; ayS += ay;
    const fx = -Math.sin(CAR.yaw), fz = -Math.cos(CAR.yaw);
    dxw += (un * fx + vn * fz) * h;
    dzw += (un * fz - vn * fx) * h;
    if (lockR) spin = false;
  }
  CAR.ax += (((CAR.speed - u0) / dt) - CAR.ax) * Math.min(1, dt * 6);
  CAR.ay += ((ayS / n) - CAR.ay) * Math.min(1, dt * 8);

  // Colisión deslizante con empuje suave hacia afuera (nunca se queda pegado)
  const ox = CAR.x, oz = CAR.z;
  let hitN = 0;
  let curEv = carEvaluateSpot(CAR.x, CAR.z, CAR.yaw, CAR.y);
  if (curEv.hits > 0) {
    const pX = CAR.x + curEv.pushX * 0.28, pZ = CAR.z + curEv.pushZ * 0.28;
    const evP = carEvaluateSpot(pX, pZ, CAR.yaw, CAR.y);
    if (evP.hits < curEv.hits) {
      CAR.x = pX; CAR.z = pZ;
      curEv = evP;
    } else if (thr > 0) {
      const resc = carFindNearestValidSpot(CAR.x, CAR.z, CAR.yaw, CAR.y, 4.5);
      if (resc) { CAR.x = resc.x; CAR.z = resc.z; CAR.y = resc.y; curEv = { hits: 0, pushX: 0, pushZ: 0 }; }
    }
  }

  const ns = Math.max(1, Math.ceil(Math.hypot(dxw, dzw) / 0.30));
  const stepX = dxw / ns, stepZ = dzw / ns;
  for (let i = 0; i < ns; i++) {
    const nx = CAR.x + stepX, nz = CAR.z + stepZ;
    const ev = carEvaluateSpot(nx, nz, CAR.yaw, CAR.y);
    if (ev.hits === 0) {
      CAR.x = nx; CAR.z = nz;
      curEv = ev;
      continue;
    }
    // Permite salir si nos alejamos de un contacto previo
    if (curEv.hits > 0 && ev.hits < curEv.hits) {
      CAR.x = nx; CAR.z = nz;
      curEv = ev;
      continue;
    }

    // Intentar deslizar tangencialmente a la normal de choque + pequeño empuje hacia afuera
    const pnx = ev.pushX, pnz = ev.pushZ;
    const stepDot = stepX * pnx + stepZ * pnz;
    const slideX = stepX - Math.min(0, stepDot) * pnx;
    const slideZ = stepZ - Math.min(0, stepDot) * pnz;
    let moved = false;

    const trySlide = (tx, tz) => {
      const e = carEvaluateSpot(tx, tz, CAR.yaw, CAR.y);
      if (e.hits === 0 || (curEv.hits > 0 && e.hits < curEv.hits)) {
        CAR.x = tx; CAR.z = tz; curEv = e; return true;
      }
      return false;
    };

    if (trySlide(CAR.x + slideX + pnx * 0.08, CAR.z + slideZ + pnz * 0.08)) moved = true;
    else if (trySlide(CAR.x + slideX, CAR.z + slideZ)) moved = true;
    else if (trySlide(nx, CAR.z)) moved = true;
    else if (trySlide(CAR.x, nz)) moved = true;

    const f = carForward(), lx = f.z, lz = -f.x;
    let vx = CAR.speed * f.x + CAR.v * lx, vz = CAR.speed * f.z + CAR.v * lz;
    let imp = 0;
    if (Math.hypot(pnx, pnz) > 0.1) {
      const vn = vx * pnx + vz * pnz;
      if (vn < 0) {
        imp = -vn;
        vx -= vn * 1.12 * pnx;
        vz -= vn * 1.12 * pnz;
      }
    } else {
      imp = Math.hypot(vx, vz);
      vx *= -0.15; vz *= -0.15;
    }
    CAR.speed = (vx * f.x + vz * f.z) * (moved ? 0.92 : 0.72);
    CAR.v = (vx * lx + vz * lz) * (moved ? 0.85 : 0.5);
    hitN = Math.max(hitN, imp);
    if (!moved) {
      if (pnx !== 0 || pnz !== 0) {
        const nudge = carEvaluateSpot(CAR.x + pnx * 0.12, CAR.z + pnz * 0.12, CAR.yaw, CAR.y);
        if (nudge.hits <= curEv.hits) { CAR.x += pnx * 0.12; CAR.z += pnz * 0.12; }
      }
      break;
    }
  }

  if (grounded && hitN < 1) {
    const g2 = carWheelGround();
    if (g2 - CAR.y > 1.75 + Math.abs(CAR.speed) * dt * 1.25) {
      CAR.x = ox; CAR.z = oz; hitN = Math.abs(CAR.speed); CAR.speed *= -0.18; CAR.v *= 0.3;
    }
  }
  if (hitN > 3.2) {
    CAR.shake = Math.max(CAR.shake, Math.min(1, hitN / 16));
    CAR.kickP -= Math.min(0.08, hitN * 0.006);
    CAR.kickR += (Math.random() - 0.5) * Math.min(0.10, hitN * 0.008);
    if (typeof auHit === 'function') auHit(130, 0.45, Math.min(0.45, hitN * 0.03), 'lowpass');
    const t = performance.now();
    if (hitN > 10 && t > (CAR.msgT || 0)) {
      CAR.msgT = t + 2500;
      if (typeof showMsg === 'function') showMsg('💥 ¡Choque!');
    }
  }

  const kS = Math.min(1, dt * 7);
  CAR.pitch += (((CAR.air ? Math.atan2(CAR.vy, Math.max(4, Math.abs(CAR.speed))) * 0.9 : pitchT) + Math.max(-0.11, Math.min(0.09, CAR.ax * 0.0095)) + CAR.kickP) - CAR.pitch) * kS;
  CAR.roll += (((CAR.air ? 0 : rollT) + Math.max(-0.12, Math.min(0.12, -CAR.ay * 0.0085)) + CAR.kickR) - CAR.roll) * kS;
  CAR.kickP *= Math.max(0, 1 - dt * 5);
  CAR.kickR *= Math.max(0, 1 - dt * 5);
  if (Math.abs(CAR.y - CAR.ySm) > 0.9) CAR.ySm = CAR.y;
  else CAR.ySm += (CAR.y - CAR.ySm) * Math.min(1, dt * 20);
  CAR.g.position.set(CAR.x, CAR.ySm, CAR.z);
  CAR.g.rotation.y = CAR.yaw;
  if (CAR.body) {
    CAR.body.rotation.x = CAR.pitch;
    CAR.body.rotation.z = CAR.roll;
    const vib = Math.sin(performance.now() * 0.001 * CAR.rpm / 60 * 6.283) * 0.0011 * (0.4 + thr);
    CAR.body.position.y = vib;
  }

  // Animación interior: volante, agujas alineadas a las escalas del cuadro, palanca, freno y limpiaparabrisas
  if (CAR.steerPivot) CAR.steerPivot.rotation.z = CAR.delta * 4.5;
  if (CAR.speedNeedle) {
    const kmh = Math.min(140, Math.abs(CAR.speed) * 3.6);
    CAR.speedNeedle.rotation.z = 2.26 - (kmh / 140) * 4.52;
  }
  if (CAR.rpmNeedle) {
    const rN = Math.max(0, Math.min(1, (CAR.rpm - 700) / (CAR_CFG.redline - 700)));
    CAR.rpmNeedle.rotation.z = 2.26 - rN * 4.52;
  }
  if (CAR.shifterPivot) {
    const tgtSh = CAR.gear < 0 ? 0.24 : -0.18;
    CAR.shifterPivot.rotation.x += (tgtSh - CAR.shifterPivot.rotation.x) * Math.min(1, dt * 12);
  }
  if (CAR.hbPivot) {
    const tgtHb = hb ? -0.45 : 0;
    CAR.hbPivot.rotation.x += (tgtHb - CAR.hbPivot.rotation.x) * Math.min(1, dt * 14);
  }
  if (CAR.keychainPivot) {
    const tgtKz = Math.max(-0.42, Math.min(0.42, -CAR.ay * 0.042));
    const idleVib = CAR.on ? Math.sin(performance.now() * 0.028) * 0.018 * (0.4 + thr) : 0;
    const tgtKx = Math.max(-0.35, Math.min(0.35, CAR.ax * 0.032)) + idleVib;
    CAR.keychainPivot.rotation.z += (tgtKz - CAR.keychainPivot.rotation.z) * Math.min(1, dt * 10);
    CAR.keychainPivot.rotation.x += (tgtKx - CAR.keychainPivot.rotation.x) * Math.min(1, dt * 10);
  }
  if (CAR.radioLedMat) {
    CAR.radioLedMat.emissiveIntensity = CAR.radio > 0 ? 0.95 : 0;
  }
  const rain = (typeof WX !== 'undefined' && WX.st && WX.st.rain) || 0;
  const rainGrow = rain > 0.15 ? Math.min(1, (rain - 0.15) / 0.45) : 0;
  if (CAR.windshield) {
    const tgtSx = 1 + 0.16 * rainGrow, tgtSy = 1 + 0.24 * rainGrow;
    CAR.windshield.scale.x += (tgtSx - CAR.windshield.scale.x) * Math.min(1, dt * 4);
    CAR.windshield.scale.y += (tgtSy - CAR.windshield.scale.y) * Math.min(1, dt * 4);
    CAR.windshield.position.y += ((1.27 + 0.045 * rainGrow) - CAR.windshield.position.y) * Math.min(1, dt * 4);
  }
  if (CAR.windshieldTrim) {
    CAR.windshieldTrim.scale.x += ((1 + 0.16 * rainGrow) - CAR.windshieldTrim.scale.x) * Math.min(1, dt * 4);
    CAR.windshieldTrim.position.y += ((1.055 - 0.035 * rainGrow) - CAR.windshieldTrim.position.y) * Math.min(1, dt * 4);
  }
  if (CAR.wipers.length) {
    for (const wp of CAR.wipers) {
      const ws = 1 + 0.22 * rainGrow;
      wp.scale.x += (ws - wp.scale.x) * Math.min(1, dt * 4);
    }
    if (rain > 0.15) {
      CAR.wiperPhase += dt * (2.8 + rain * 2.2);
      const ang = (Math.sin(CAR.wiperPhase) * 0.5 + 0.5) * (0.95 + 0.16 * rainGrow);
      for (const wp of CAR.wipers) wp.rotation.z = ang;
    } else if (Math.abs(CAR.wipers[0].rotation.z) > 0.01) {
      for (const wp of CAR.wipers) wp.rotation.z *= Math.max(0, 1 - dt * 6);
    }
  }

  const spinRate = CAR.speed / (C.R * 1.35), au = Math.abs(CAR.speed);
  for (let i = 0; i < CAR.wheelPivots.length; i++) {
    const w = CAR.wheelPivots[i];
    const tgt = CAR.air ? C.R - 0.12 : C.R + Math.max(-0.22, Math.min(0.2, __cwh[i] - CAR.ySm));
    w.y += (tgt - w.y) * Math.min(1, dt * (CAR.air ? 4 : 22));
    w.p.position.y = w.y;
    const sp = CAR.wheels[i];
    if (!w.front && hb && au > 1.5) {}
    else if (!w.front && spin) sp.rotation.x -= 30 * dt * (CAR.gear < 0 ? -1 : 1);
    else sp.rotation.x -= spinRate * dt;
    if (w.front) w.p.rotation.y = CAR.delta;
  }
  if (CAR.tailMat) CAR.tailMat.emissiveIntensity = (brk > 0 || hb) ? 2.6 : 0.5;
  if (CAR.revMat) CAR.revMat.emissiveIntensity = (CAR.gear < 0 && thr > 0) ? 1.8 : 0;

  let sl = 0;
  if (grounded) {
    sl = Math.max(0, Math.min(1, (slipMax - 0.12) * 5));
    if (spin) sl = Math.max(sl, 0.75);
    if (hb && au > 2.5) sl = 1;
    if (brk > 0.9 && au0 > 12) sl = Math.max(sl, 0.5);
  }
  CAR.slip += (sl - CAR.slip) * Math.min(1, dt * 10);
  carFxStep(dt, sf);

  S.x = CAR.x; S.z = CAR.z; S.y = CAR.ySm + 1.05; S.yaw = CAR.yaw;
  saveCarState(false);
  radioFrame();
  carSoundFrame(dt);
}

function carFxStep(dt, sf) {
  const K = CAR.skid, SM = CAR.smoke;
  if (!K || !SM) return;
  const on = CAR.slip > 0.22 && !CAR.air;
  const f = carForward(), vx = CAR.speed * f.x + CAR.v * f.z, vz = CAR.speed * f.z - CAR.v * f.x;
  const th = Math.hypot(vx, vz) > 1 ? Math.atan2(-vx, -vz) : CAR.yaw;
  for (let wi = 0; wi < 2; wi++) {
    const p = carWheelWorld(2 + wi, __cwwTmp);
    const L = K.last[wi];
    if (on) {
      if (!L.on || Math.hypot(p[0] - L.x, p[1] - L.z) > 0.3) {
        const d = K.d;
        d.position.set(p[0], __cwh[2 + wi] + 0.04, p[1]);
        d.rotation.set(0, th, 0);
        d.scale.set(1, 1, 1);
        d.updateMatrix();
        K.im.setMatrixAt(K.i, d.matrix);
        K.i = (K.i + 1) % K.N;
        K.im.instanceMatrix.needsUpdate = true;
        L.x = p[0]; L.z = p[1]; L.on = true;
      }
    } else L.on = false;
  }
  SM.t -= dt;
  const auSpd = Math.hypot(vx, vz);
  const spray = !CAR.air && (sf.water || (sf.wet > 0.35 && auSpd > 8));
  const dust = !CAR.air && !spray && (sf.sand || sf.trail) && sf.wet < 0.35 && auSpd > 9;
  if (((on && CAR.slip > 0.3) || spray || dust) && SM.t <= 0) {
    const isSkid = on && CAR.slip > 0.3;
    SM.t = isSkid ? 0.05 : 0.095;
    const p = carWheelWorld(2 + (Math.random() < 0.5 ? 0 : 1), __cwwTmp), idx = SM.i, q = SM.arr[idx];
    SM.i = (SM.i + 1) % SM.arr.length;
    q.x = p[0]; q.y = __cwh[2] + (isSkid ? 0.25 : 0.18); q.z = p[1];
    const hex = spray ? 0xddecf4 : (sf.sand || dust ? 0xd8c79a : 0xcfd3d2);
    SM.col[idx * 3] = ((hex >> 16) & 255) / 255;
    SM.col[idx * 3 + 1] = ((hex >> 8) & 255) / 255;
    SM.col[idx * 3 + 2] = (hex & 255) / 255;
    q.life = 0; q.max = isSkid ? 0.9 + Math.random() * 0.5 : 0.45 + Math.random() * 0.3;
    q.vx = (Math.random() - 0.5) * 0.8 + vx * (isSkid ? 0.1 : -0.05);
    q.vy = (isSkid ? 0.5 : 0.35) + Math.random() * 0.45;
    q.vz = (Math.random() - 0.5) * 0.8 + vz * (isSkid ? 0.1 : -0.05);
    q._baseOp = isSkid ? 0.42 : (spray ? 0.24 : 0.20);
    q.active = true;
    if (SM.geo && SM.geo.attributes && SM.geo.attributes.aColor) SM.geo.attributes.aColor.needsUpdate = true;
  }
  let anyActive = false;
  for (let i = 0; i < SM.arr.length; i++) {
    const q = SM.arr[i];
    if (!q.active) { SM.al[i] = 0; continue; }
    q.life += dt;
    const t = q.life / q.max;
    if (t >= 1) { q.active = false; SM.al[i] = 0; continue; }
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.z += q.vz * dt;
    SM.pos[i * 3] = q.x; SM.pos[i * 3 + 1] = q.y; SM.pos[i * 3 + 2] = q.z;
    SM.sz[i] = 0.5 + t * (q._baseOp < 0.3 ? 1.5 : 2.2);
    SM.al[i] = (1 - t) * (q._baseOp || 0.42);
    anyActive = true;
  }
  if (SM.pts) SM.pts.visible = anyActive;
  if (anyActive && SM.geo && SM.geo.attributes) {
    SM.geo.attributes.position.needsUpdate = true;
    SM.geo.attributes.aSize.needsUpdate = true;
    SM.geo.attributes.aAlpha.needsUpdate = true;
  }
}

function carCamera(dt) {
  const u = CAR.speed, au = Math.abs(u), f = carForward();
  CAR.shake = Math.max(0, CAR.shake - dt * 1.6);

  // Recentrar suavemente solo si llevas rato conduciendo rápido sin mover el ratón
  if (CAR.lookIdle > 2.2 && au > 4) {
    const rec = Math.min(1, dt * 1.6);
    CAR.lookYaw += (0 - CAR.lookYaw) * rec;
    CAR.lookPitch += ((CAR.camMode === 'first' ? -0.02 : 0) - CAR.lookPitch) * rec;
  }

  if (CAR.camMode === 'first' && CAR.eyeAnchor && CAR.g) {
    CAR.g.updateMatrixWorld(true);
    CAR.eyeAnchor.getWorldPosition(_carEyePos);
    cam.position.copy(_carEyePos);
    const qShake = CAR.shake * 0.08 + Math.min(1, au / 35) * 0.004 * (CAR.air ? 0 : 1);
    if (qShake > 0) {
      cam.position.x += (Math.random() - 0.5) * qShake;
      cam.position.y += (Math.random() - 0.5) * qShake;
      cam.position.z += (Math.random() - 0.5) * qShake;
    }
    _carFlatEuler.set(CAR.pitch * 0.48, CAR.yaw, -CAR.roll * 0.45, 'YXZ');
    _carQuat.setFromEuler(_carFlatEuler);
    _carLookEuler.set(CAR.lookPitch, CAR.lookYaw, 0, 'YXZ');
    _carLookQuat.setFromEuler(_carLookEuler);
    cam.quaternion.copy(_carQuat).multiply(_carLookQuat);
    return;
  }

  // Tercera persona con órbita libre del ratón y anti-clipping contra colinas
  const vx = u * f.x + CAR.v * f.z, vz = u * f.z - CAR.v * f.x;
  let target = CAR.yaw;
  if (au > 4 && u > 0) {
    let d = Math.atan2(-vx, -vz) - CAR.yaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    target = CAR.yaw + Math.max(-0.7, Math.min(0.7, d)) * 0.5;
  }
  let dy = target - CAR.camYaw;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  CAR.camYaw += dy * Math.min(1, dt * (3 + Math.min(3, au * 0.08)));

  const orbitYaw = CAR.camYaw + CAR.lookYaw;
  const dist = 7.6 + Math.min(2, au * 0.055);
  const hgt = 3.0 + Math.min(0.6, au * 0.017) - Math.sin(CAR.lookPitch) * 2.4;
  const sn = Math.sin(orbitYaw), cs = Math.cos(orbitYaw);
  const cx = S.x + sn * dist, cz = S.z + cs * dist;
  let cy = S.y + hgt - CAR.pitch * 1.4;
  if (typeof ground === 'function') {
    const cg = ground(cx, cz, S.y + 4);
    if (Number.isFinite(cg)) cy = Math.max(cy, cg + 0.65);
  }
  cam.position.set(cx, cy, cz);

  const q = CAR.shake * 0.35 + Math.min(1, au / 35) * 0.012 * (CAR.air ? 0 : 1);
  if (q > 0) {
    cam.position.x += (Math.random() - 0.5) * q;
    cam.position.y += (Math.random() - 0.5) * q;
    cam.position.z += (Math.random() - 0.5) * q;
  }
  _carTargetPos.set(S.x - sn * 1.2, S.y + 0.9 + Math.sin(CAR.lookPitch) * 1.8, S.z - cs * 1.6);
  cam.lookAt(_carTargetPos);
}

function carSoundOn() {
  if (CAR.snd || !AU.ctx || !AU.on) return;
  const C = AU.ctx, t = C.currentTime;
  const mk = ty => { const o = C.createOscillator(); o.type = ty; return o; };
  const gn = v => { const g = C.createGain(); g.gain.value = v; return g; };
  const o1 = mk('sawtooth'), o2 = mk('square'), o3 = mk('triangle'), lp = C.createBiquadFilter(), mg = gn(0);
  lp.type = 'lowpass'; lp.Q.value = 2.2;
  const a = gn(0.5), b = gn(0.2), c = gn(0.6);
  o1.connect(a); o2.connect(b); o3.connect(c); a.connect(lp); b.connect(lp); c.connect(lp); lp.connect(mg); mg.connect(C.destination);
  o1.start(t); o2.start(t); o3.start(t);
  const S_ = { o1: o1, o2: o2, o3: o3, a: a, b: b, c: c, lp: lp, mg: mg, src: [] };
  if (AU.nb) {
    const nz = (fr, q) => {
      const s = C.createBufferSource(); s.buffer = AU.nb; s.loop = true;
      const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fr; f.Q.value = q;
      const g = gn(0); s.connect(f); f.connect(g); g.connect(C.destination); s.start(t); S_.src.push(s);
      return { f: f, g: g };
    };
    S_.wind = nz(500, 0.6); S_.sq = nz(1800, 8);
  }
  CAR.snd = S_;
}

function carSoundMute() {
  const s = CAR.snd;
  if (!s || !AU.ctx) return;
  const t = AU.ctx.currentTime;
  try {
    s.mg.gain.setTargetAtTime(0, t, 0.03);
    if (s.wind) { s.wind.g.gain.setTargetAtTime(0, t, 0.03); s.sq.g.gain.setTargetAtTime(0, t, 0.03); }
  } catch (e) {}
}

function carSoundFrame() {
  if (!CAR.on) return;
  if (!CAR.snd) { carSoundOn(); if (!CAR.snd) return; }
  const s = CAR.snd, C = AU.ctx;
  if (!C) return;
  const t = C.currentTime, on = (AU.on && S.on && !document.hidden && !window.__boisGuideOverlayOpen) ? 1 : 0, rpm = CAR.rpm, f0 = rpm / 30, thr = CAR.thr, au = Math.abs(CAR.speed);
  const cabinDamp = CAR.camMode === 'first' ? 0.72 : 1.0;
  s.o1.frequency.setTargetAtTime(f0, t, 0.03);
  s.o2.frequency.setTargetAtTime(f0 * 0.5, t, 0.03);
  s.o3.frequency.setTargetAtTime(f0 * 2, t, 0.03);
  s.lp.frequency.setTargetAtTime((350 + rpm * 0.35 + thr * 500) * (CAR.camMode === 'first' ? 0.82 : 1), t, 0.05);
  s.mg.gain.setTargetAtTime(on * (0.03 + 0.045 * thr + 0.02 * rpm / 6600) * (CAR.shiftT > 0 ? 0.6 : 1) * cabinDamp, t, 0.05);
  if (s.wind) {
    const sf = CAR._lastSf || {}, wetK = !CAR.air ? Math.max(sf.water ? 1 : 0, sf.wet || 0) : 0;
    const roadWetGain = wetK > 0.2 ? Math.min(0.032, (au / 24) * 0.028 * wetK) : 0;
    const gritGain = (!CAR.air && (sf.sand || sf.trail) && au > 3) ? Math.min(0.025, (au / 26) * 0.024) : 0;
    s.wind.g.gain.setTargetAtTime(on * (Math.min(0.09, Math.pow(au / 35, 2) * 0.12) + roadWetGain) * cabinDamp, t, 0.1);
    s.wind.f.frequency.setTargetAtTime(300 + au * 40 + wetK * 360, t, 0.1);
    s.sq.g.gain.setTargetAtTime(on * Math.max(CAR.slip * 0.06, gritGain * cabinDamp), t, 0.05);
    s.sq.f.frequency.setTargetAtTime(CAR.slip > 0.15 ? (1400 + CAR.slip * 600) : (850 + au * 20), t, 0.05);
  }
}

function carSoundOff() {
  const s = CAR.snd;
  CAR.snd = null;
  if (!s || !AU.ctx) return;
  const C = AU.ctx, t = C.currentTime;
  try {
    s.mg.gain.setTargetAtTime(0, t, 0.05);
    if (s.wind) { s.wind.g.gain.setTargetAtTime(0, t, 0.05); s.sq.g.gain.setTargetAtTime(0, t, 0.05); }
    const stop = () => {
      try {
        s.o1.stop(); s.o2.stop(); s.o3.stop();
        s.o1.disconnect(); s.o2.disconnect(); s.o3.disconnect();
        if (s.a) s.a.disconnect();
        if (s.b) s.b.disconnect();
        if (s.c) s.c.disconnect();
        s.lp.disconnect(); s.mg.disconnect();
        s.src.forEach(x => { x.stop(); x.disconnect(); });
        if (s.wind) { s.wind.f.disconnect(); s.wind.g.disconnect(); }
        if (s.sq) { s.sq.f.disconnect(); s.sq.g.disconnect(); }
      }
      catch (e) { typeof __bw === 'function' && __bw('28-car-physics#1', e); }
    };
    setTimeout(stop, 400);
  } catch (e) {
    typeof __bw === 'function' && __bw('28-car-physics#2', e);
  }
}

let __carHudKey = '', __carLightT = 0, __carRadioT = 0, __carLastRadio = -1, __carLastTrackLabel = '', __carHudEls = null, __carHudBox = null, __carPromptBox = null;
function carUiFrame(dt) {
  __carLightT -= dt;
  if (__carLightT <= 0) { __carLightT = 1; updateCarLights(); }
  if (!CAR.on) return;
  const kmh = Math.round(Math.abs(CAR.speed) * 3.6);
  __carRadioT -= dt;
  if (CAR.radio !== __carLastRadio || __carRadioT <= 0) {
    __carLastRadio = CAR.radio;
    __carRadioT = 0.25;
    const track = CAR.radio > 0 ? resolveCarRadioTrack(CAR.radio, CAR.radio === 4 ? carRadioAmbientMood() : null) : null;
    __carLastTrackLabel = track && track.title ? track.title : '';
  }
  const trackLabel = __carLastTrackLabel;
  const rn = CAR.radio > 0 ? CAR_STATIONS[CAR.radio].name : 'Radio apagada';
  const gear = (Math.abs(CAR.speed) < 0.4 && CAR.thr === 0) ? 'N' : (CAR.gear < 0 ? 'R' : String(CAR.gear));
  const rp = Math.round(Math.max(0, Math.min(1, (CAR.rpm - 800) / (CAR_CFG.redline - 800))) * 50) * 2;
  const vm = CAR.camMode === 'first' ? 'CABINA (C)' : 'EXTERIOR (C)';
  const k = kmh + '|' + rn + '|' + trackLabel + '|' + gear + '|' + rp + '|' + (CAR.hb ? 1 : 0) + '|' + vm;
  if (k === __carHudKey) return;
  __carHudKey = k;
  if (!__carHudEls) {
    __carHudEls = {
      a: document.getElementById('carSpeed'),
      b: document.getElementById('carRadioName'),
      bh: document.getElementById('carRadioHint'),
      c: document.getElementById('carGear'),
      d: document.getElementById('carRpm'),
      e: document.getElementById('carViewMode')
    };
  }
  const { a, b, bh, c, d, e } = __carHudEls;
  if (a) a.textContent = kmh;
  if (b) b.textContent = rn;
  if (bh) bh.textContent = trackLabel ? (' · ' + trackLabel + ' · R cambia · C vista') : ' · R cambia · C vista';
  if (c) c.textContent = gear + (CAR.hb ? ' · P' : '');
  if (d) { d.style.width = rp + '%'; d.className = rp >= 88 ? 'hot' : ''; }
  if (e) e.textContent = vm;
}

function carHudOff() {
  const hud = __carHudBox || (__carHudBox = document.getElementById('carHud'));
  if (hud) hud.classList.remove('on');
  const p = __carPromptBox || (__carPromptBox = document.getElementById('carPrompt'));
  if (p) p.classList.remove('on');
}

window.addEventListener('pagehide', () => saveCarState(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) saveCarState(true); });

buildCar();
const carHud = document.getElementById('carHud'), carPrompt = document.getElementById('carPrompt');
if (carHud) carHud.classList.remove('on');
if (carPrompt) carPrompt.classList.remove('on');
