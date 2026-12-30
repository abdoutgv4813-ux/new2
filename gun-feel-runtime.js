(() => {
  // src/game/gunFeel.ts
  var MAX_BULLET_HOLES = 40;
  var MUZZLE_FLASH_DURATION_MS = 50;
  var MUZZLE_FLASH_DURATION_SEC = MUZZLE_FLASH_DURATION_MS / 1e3;
  var SURFACE_PARTICLE_CONFIG = {
    sand: {
      id: "sand",
      sparkCount: 6,
      dustCount: 7,
      primaryColor: 14270092,
      secondaryColor: 12097120,
      particleSpeed: 3.1,
      upwardBias: 2.7,
      gravity: 8.2,
      baseScale: 0.085,
      elongated: false,
      maxAgeSec: 0.7,
      decalSize: 0.135,
      decalColor: "#3a2c1c",
      decalRimColor: "#b89a6a"
    },
    wood: {
      id: "wood",
      sparkCount: 8,
      dustCount: 4,
      primaryColor: 10183986,
      secondaryColor: 13211224,
      particleSpeed: 4.1,
      upwardBias: 2.3,
      gravity: 11.5,
      baseScale: 0.068,
      elongated: true,
      maxAgeSec: 0.68,
      decalSize: 0.115,
      decalColor: "#26170b",
      decalRimColor: "#8d5d30"
    },
    metal: {
      id: "metal",
      sparkCount: 11,
      dustCount: 2,
      primaryColor: 16774056,
      secondaryColor: 16747295,
      particleSpeed: 6.4,
      upwardBias: 2.6,
      gravity: 14.5,
      baseScale: 0.052,
      elongated: true,
      maxAgeSec: 0.34,
      decalSize: 0.095,
      decalColor: "#16181c",
      decalRimColor: "#cfd8e3"
    }
  };
  var GUN_FEEL_CONFIG = {
    pistol: {
      id: "pistol",
      label: "Pistol",
      massKg: 1.1,
      flashDurationMs: MUZZLE_FLASH_DURATION_MS,
      flashScale: 0.62,
      flashCoreScale: 0.85,
      flashLightIntensity: 3.2,
      flashLightWorldIntensity: 4.4,
      flashLightRange: 3.4,
      flashLightColor: 16757575,
      flashOuterColor: 16747546,
      flashCoreColor: 16775388,
      starSpriteCount: 4,
      kickbackM: 0.036,
      muzzleRiseRad: 0.055,
      yawJitterRad: 0.012,
      rollKickRad: 0.022,
      springStiffness: 340,
      springDamping: 26,
      cameraKickPitchDeg: 0.85,
      cameraKickYawDeg: 0.26,
      cameraSpringStiffness: 290,
      cameraSpringDamping: 24,
      fovPunchDeg: 0.75,
      fovSpringStiffness: 260,
      fovSpringDamping: 23,
      cameraShakeTrauma: 0.16,
      adsRecoilMult: 0.62,
      casingRightSpeed: 2.15,
      casingUpSpeed: 1.55,
      casingBackSpeed: 0.42,
      casingSpinSpeed: 28,
      casingScale: [0.95, 0.95, 0.82],
      casingColor: 16765516,
      casingEmissive: 7356928,
      casingLifetimeSec: 1.6,
      tracerRadius: 0.018,
      tracerMaxAgeSec: 0.085,
      tracerColor: 16770206,
      tracerTailRatio: 0.34,
      crosshairBaseGapPx: 4,
      crosshairMoveBloomPx: 5,
      crosshairSprintBloomPx: 11,
      crosshairAirBloomPx: 9,
      crosshairFireBloomPx: 4.5,
      crosshairMaxBloomPx: 18,
      crosshairBloomDecayPerSec: 22,
      impactParticleCount: 6
    },
    smg: {
      id: "smg",
      label: "SMG",
      massKg: 2.6,
      flashDurationMs: MUZZLE_FLASH_DURATION_MS,
      flashScale: 0.74,
      flashCoreScale: 0.94,
      flashLightIntensity: 3.9,
      flashLightWorldIntensity: 5.2,
      flashLightRange: 4,
      flashLightColor: 16755774,
      flashOuterColor: 16744980,
      flashCoreColor: 16774609,
      starSpriteCount: 4,
      kickbackM: 0.044,
      muzzleRiseRad: 0.068,
      yawJitterRad: 0.02,
      rollKickRad: 0.028,
      springStiffness: 320,
      springDamping: 24,
      cameraKickPitchDeg: 1.05,
      cameraKickYawDeg: 0.42,
      cameraSpringStiffness: 270,
      cameraSpringDamping: 22,
      fovPunchDeg: 0.95,
      fovSpringStiffness: 245,
      fovSpringDamping: 21,
      cameraShakeTrauma: 0.21,
      adsRecoilMult: 0.58,
      casingRightSpeed: 2.55,
      casingUpSpeed: 1.72,
      casingBackSpeed: 0.48,
      casingSpinSpeed: 32,
      casingScale: [0.92, 0.92, 0.8],
      casingColor: 16766287,
      casingEmissive: 7882240,
      casingLifetimeSec: 1.65,
      tracerRadius: 0.02,
      tracerMaxAgeSec: 0.09,
      tracerColor: 16769162,
      tracerTailRatio: 0.36,
      crosshairBaseGapPx: 5,
      crosshairMoveBloomPx: 6,
      crosshairSprintBloomPx: 13,
      crosshairAirBloomPx: 10,
      crosshairFireBloomPx: 4.2,
      crosshairMaxBloomPx: 22,
      crosshairBloomDecayPerSec: 20,
      impactParticleCount: 7
    },
    rifle: {
      id: "rifle",
      label: "Rifle",
      massKg: 3.8,
      flashDurationMs: MUZZLE_FLASH_DURATION_MS,
      flashScale: 0.92,
      flashCoreScale: 1.08,
      flashLightIntensity: 5.1,
      flashLightWorldIntensity: 6.8,
      flashLightRange: 5.2,
      flashLightColor: 16754227,
      flashOuterColor: 16742418,
      flashCoreColor: 16775390,
      starSpriteCount: 4,
      kickbackM: 0.084,
      muzzleRiseRad: 0.062,
      yawJitterRad: 0.011,
      rollKickRad: 0.028,
      springStiffness: 330,
      springDamping: 26,
      cameraKickPitchDeg: 1.02,
      cameraKickYawDeg: 0.24,
      cameraSpringStiffness: 265,
      cameraSpringDamping: 24,
      fovPunchDeg: 1.25,
      fovSpringStiffness: 235,
      fovSpringDamping: 21,
      cameraShakeTrauma: 0.2,
      adsRecoilMult: 0.46,
      flashOffsetSideAdsM: 0.045,
      casingRightSpeed: 2.75,
      casingUpSpeed: 1.85,
      casingBackSpeed: 0.55,
      casingSpinSpeed: 30,
      casingScale: [1.18, 1.18, 1.32],
      casingColor: 16763970,
      casingEmissive: 8144896,
      casingLifetimeSec: 1.85,
      tracerRadius: 0.024,
      tracerMaxAgeSec: 0.08,
      tracerInterval: 3,
      tracerColor: 16771238,
      tracerTailRatio: 0.42,
      crosshairBaseGapPx: 5.5,
      crosshairMoveBloomPx: 7.5,
      crosshairSprintBloomPx: 14,
      crosshairAirBloomPx: 12,
      crosshairFireBloomPx: 6.2,
      crosshairMaxBloomPx: 25,
      crosshairBloomDecayPerSec: 18,
      impactParticleCount: 8
    },
    shotgun: {
      id: "shotgun",
      label: "Shotgun",
      massKg: 4.4,
      flashDurationMs: MUZZLE_FLASH_DURATION_MS,
      flashScale: 1.28,
      flashCoreScale: 1.38,
      flashLightIntensity: 7.4,
      flashLightWorldIntensity: 9.8,
      flashLightRange: 6.8,
      flashLightColor: 16751400,
      flashOuterColor: 16736776,
      flashCoreColor: 16776166,
      starSpriteCount: 4,
      kickbackM: 0.118,
      muzzleRiseRad: 0.185,
      yawJitterRad: 0.042,
      rollKickRad: 0.068,
      springStiffness: 195,
      springDamping: 18,
      cameraKickPitchDeg: 3.1,
      cameraKickYawDeg: 0.92,
      cameraSpringStiffness: 170,
      cameraSpringDamping: 16,
      fovPunchDeg: 2.85,
      fovSpringStiffness: 165,
      fovSpringDamping: 15,
      cameraShakeTrauma: 0.56,
      adsRecoilMult: 0.68,
      casingRightSpeed: 2.45,
      casingUpSpeed: 1.95,
      casingBackSpeed: 0.62,
      casingSpinSpeed: 24,
      casingScale: [1.75, 1.75, 1.65],
      casingColor: 15612718,
      casingEmissive: 6033675,
      casingLifetimeSec: 2.2,
      tracerRadius: 0.022,
      tracerMaxAgeSec: 0.095,
      tracerColor: 16765317,
      tracerTailRatio: 0.38,
      crosshairBaseGapPx: 11,
      crosshairMoveBloomPx: 6,
      crosshairSprintBloomPx: 12,
      crosshairAirBloomPx: 10,
      crosshairFireBloomPx: 11.5,
      crosshairMaxBloomPx: 30,
      crosshairBloomDecayPerSec: 16,
      impactParticleCount: 6
    },
    lmg: {
      id: "lmg",
      label: "LMG",
      massKg: 7.4,
      flashDurationMs: MUZZLE_FLASH_DURATION_MS,
      flashScale: 1.14,
      flashCoreScale: 1.24,
      flashLightIntensity: 6.4,
      flashLightWorldIntensity: 8.6,
      flashLightRange: 6.2,
      flashLightColor: 16752686,
      flashOuterColor: 16739852,
      flashCoreColor: 16775650,
      starSpriteCount: 4,
      kickbackM: 0.088,
      muzzleRiseRad: 0.132,
      yawJitterRad: 0.036,
      rollKickRad: 0.052,
      springStiffness: 220,
      springDamping: 20,
      cameraKickPitchDeg: 2.15,
      cameraKickYawDeg: 0.76,
      cameraSpringStiffness: 190,
      cameraSpringDamping: 18,
      fovPunchDeg: 1.95,
      fovSpringStiffness: 180,
      fovSpringDamping: 17,
      cameraShakeTrauma: 0.42,
      adsRecoilMult: 0.62,
      casingRightSpeed: 3.05,
      casingUpSpeed: 2.05,
      casingBackSpeed: 0.65,
      casingSpinSpeed: 34,
      casingScale: [1.38, 1.38, 1.56],
      casingColor: 16762939,
      casingEmissive: 8406528,
      casingLifetimeSec: 2.1,
      tracerRadius: 0.028,
      tracerMaxAgeSec: 0.12,
      tracerColor: 16768888,
      tracerTailRatio: 0.45,
      crosshairBaseGapPx: 7,
      crosshairMoveBloomPx: 9,
      crosshairSprintBloomPx: 16,
      crosshairAirBloomPx: 14,
      crosshairFireBloomPx: 7.4,
      crosshairMaxBloomPx: 29,
      crosshairBloomDecayPerSec: 14,
      impactParticleCount: 9
    },
    sniper: {
      id: "sniper",
      label: "Sniper",
      massKg: 6.2,
      flashDurationMs: MUZZLE_FLASH_DURATION_MS,
      flashScale: 1.42,
      flashCoreScale: 1.48,
      flashLightIntensity: 8.6,
      flashLightWorldIntensity: 11.2,
      flashLightRange: 7.8,
      flashLightColor: 16754744,
      flashOuterColor: 16738828,
      flashCoreColor: 16777215,
      starSpriteCount: 4,
      kickbackM: 0.152,
      muzzleRiseRad: 0.235,
      yawJitterRad: 0.032,
      rollKickRad: 0.082,
      springStiffness: 165,
      springDamping: 16,
      cameraKickPitchDeg: 4.15,
      cameraKickYawDeg: 0.85,
      cameraSpringStiffness: 145,
      cameraSpringDamping: 14,
      fovPunchDeg: 3.9,
      fovSpringStiffness: 140,
      fovSpringDamping: 13,
      cameraShakeTrauma: 0.72,
      adsRecoilMult: 0.72,
      casingRightSpeed: 2.65,
      casingUpSpeed: 2.15,
      casingBackSpeed: 0.7,
      casingSpinSpeed: 26,
      casingScale: [1.55, 1.55, 1.88],
      casingColor: 16766814,
      casingEmissive: 9064960,
      casingLifetimeSec: 2.4,
      tracerRadius: 0.034,
      tracerMaxAgeSec: 0.15,
      tracerColor: 16774084,
      tracerTailRatio: 0.56,
      crosshairBaseGapPx: 8,
      crosshairMoveBloomPx: 11,
      crosshairSprintBloomPx: 18,
      crosshairAirBloomPx: 16,
      crosshairFireBloomPx: 14.5,
      crosshairMaxBloomPx: 34,
      crosshairBloomDecayPerSec: 12,
      impactParticleCount: 12
    }
  };
  var GUN_CLASSES = ["pistol", "smg", "rifle", "shotgun", "sniper", "lmg"];
  function resolveGunClass(activeWeapon, catalogId, override) {
    const candidates = [override, catalogId, activeWeapon];
    for (const raw of candidates) {
      if (!raw) continue;
      const val = typeof raw === "object" ? (raw.category || raw.class || raw.id || raw.name || "") : raw;
      if (!val) continue;
      const s = String(val).toLowerCase();
      if (s === "lmg" || /^lmg[_-]/.test(s) || s.includes("lmg") || s.includes("m249") || s.includes("negev") || s.includes("saw_") || s.includes("minigun") || s.includes("machinegun")) {
        return "lmg";
      }
      if (s === "sniper" || /^sn[_-]/.test(s) || s.includes("sniper")) {
        return "sniper";
      }
      if (s === "shotgun" || /^sg[_-]/.test(s) || s.includes("shotgun")) {
        return "shotgun";
      }
      if (s === "smg" || /^smg[_-]/.test(s) || s.includes("submachine")) {
        return "smg";
      }
      if (s === "pistol" || s === "revolver" || /^(pst|rev)[_-]/.test(s) || s.includes("pistol") || s.includes("revolver")) {
        return "pistol";
      }
      if (s === "ar" || s === "rifle" || /^(ar|bullpup)[_-]/.test(s) || s.includes("rifle") || s.includes("carbine") || s.includes("bullpup")) {
        return "rifle";
      }
    }
    return "rifle";
  }
  function classifyImpactSurface(materialName, meshName, normalY = 0) {
    const text = `${materialName || ""} ${meshName || ""}`.toLowerCase();
    if (/wood|timber|crate|palm|plank|plywood|board|log|pallet|burlap/.test(text) && !/brick/.test(text)) {
      return "wood";
    }
    if (/steel|metal|drum|container|iron|aluminum|fence|lamp|car|door|ammo_case|intel_case|gate_barrier|window_glass|glass|vehicle|roof|siding|pipe|rail|beam/.test(text)) {
      return "metal";
    }
    if (/sand|dirt|dust|trench|desert|gravel|rock|sandstone|concrete|brick|helipad|jersey|ops_wall|ops_trim|ground|floor|terrain/.test(text)) {
      return "sand";
    }
    if (Math.abs(normalY) > 0.6) return "sand";
    return "sand";
  }
  function createRecoilSpringState() {
    return {
      kickZ: 0,
      kickZVel: 0,
      pitchRad: 0,
      pitchVel: 0,
      yawRad: 0,
      yawVel: 0,
      rollRad: 0,
      rollVel: 0,
      camPitchDeg: 0,
      camPitchVel: 0,
      camYawDeg: 0,
      camYawVel: 0,
      fovPunchDeg: 0,
      fovPunchVel: 0
    };
  }
  function advanceSpringScalar(value, velocity, stiffness, damping, dt) {
    const steps = Math.max(1, Math.min(6, Math.ceil(dt / 0.012)));
    const h = dt / steps;
    let x = value;
    let v = velocity;
    for (let i = 0; i < steps; i++) {
      const accel = -stiffness * x - damping * v;
      v += accel * h;
      x += v * h;
    }
    if (Math.abs(x) < 1e-5 && Math.abs(v) < 1e-4) {
      return [0, 0];
    }
    return [x, v];
  }
  function applyShotImpulse(state, profile, adsProgress, dirSign) {
    const adsT = Math.max(0, Math.min(1, adsProgress || 0));
    const scale = 1 + (profile.adsRecoilMult - 1) * adsT;
    state.kickZ = Math.min(0.24, state.kickZ + profile.kickbackM * scale * 0.58);
    state.kickZVel += profile.kickbackM * scale * 8.5;
    state.pitchRad = Math.min(0.36, state.pitchRad + profile.muzzleRiseRad * scale * 0.55);
    state.pitchVel += profile.muzzleRiseRad * scale * 9;
    state.yawRad = Math.max(-0.14, Math.min(0.14, state.yawRad + profile.yawJitterRad * dirSign * scale * 0.45));
    state.yawVel += profile.yawJitterRad * dirSign * scale * 6;
    state.rollRad = Math.max(-0.16, Math.min(0.16, state.rollRad + profile.rollKickRad * dirSign * scale * 0.48));
    state.rollVel += profile.rollKickRad * dirSign * scale * 7.2;
    state.camPitchDeg = Math.min(8.5, state.camPitchDeg + profile.cameraKickPitchDeg * scale * 0.65);
    state.camPitchVel += profile.cameraKickPitchDeg * scale * 7.5;
    state.camYawDeg = Math.max(-3.5, Math.min(3.5, state.camYawDeg + profile.cameraKickYawDeg * dirSign * scale * 0.5));
    state.camYawVel += profile.cameraKickYawDeg * dirSign * scale * 5;
    state.fovPunchDeg = Math.min(7.5, state.fovPunchDeg + profile.fovPunchDeg * (1 - adsT * 0.35) * 0.68);
    state.fovPunchVel += profile.fovPunchDeg * (1 - adsT * 0.35) * 7.2;
  }
  function stepRecoilSpring(state, dt, profile) {
    const safeDt = Math.max(0, Math.min(0.05, dt || 0));
    if (safeDt === 0) return state;
    [state.kickZ, state.kickZVel] = advanceSpringScalar(state.kickZ, state.kickZVel, profile.springStiffness, profile.springDamping, safeDt);
    [state.pitchRad, state.pitchVel] = advanceSpringScalar(state.pitchRad, state.pitchVel, profile.springStiffness, profile.springDamping, safeDt);
    [state.yawRad, state.yawVel] = advanceSpringScalar(state.yawRad, state.yawVel, profile.springStiffness * 0.9, profile.springDamping, safeDt);
    [state.rollRad, state.rollVel] = advanceSpringScalar(state.rollRad, state.rollVel, profile.springStiffness * 0.85, profile.springDamping * 0.95, safeDt);
    [state.camPitchDeg, state.camPitchVel] = advanceSpringScalar(state.camPitchDeg, state.camPitchVel, profile.cameraSpringStiffness, profile.cameraSpringDamping, safeDt);
    [state.camYawDeg, state.camYawVel] = advanceSpringScalar(state.camYawDeg, state.camYawVel, profile.cameraSpringStiffness, profile.cameraSpringDamping, safeDt);
    [state.fovPunchDeg, state.fovPunchVel] = advanceSpringScalar(state.fovPunchDeg, state.fovPunchVel, profile.fovSpringStiffness, profile.fovSpringDamping, safeDt);
    return state;
  }
  function createCrosshairBloomState() {
    return { fireBloomPx: 0, currentGapPx: 5 };
  }
  function addCrosshairFireBloom(state, profile, adsProgress = 0) {
    const adsDamp = 1 - Math.max(0, Math.min(1, adsProgress)) * 0.65;
    state.fireBloomPx = Math.min(profile.crosshairMaxBloomPx, state.fireBloomPx + profile.crosshairFireBloomPx * adsDamp);
    state.currentGapPx = Math.max(state.currentGapPx, profile.crosshairBaseGapPx + state.fireBloomPx * 0.85);
  }
  function stepCrosshairBloom(state, dt, speedNorm, sprinting, airborne, adsProgress, profile) {
    const safeDt = Math.max(0, Math.min(0.05, dt || 0));
    state.fireBloomPx = Math.max(0, state.fireBloomPx - profile.crosshairBloomDecayPerSec * safeDt);
    const clampedSpeed = Math.max(0, Math.min(1, speedNorm || 0));
    const moveBonus = sprinting ? profile.crosshairSprintBloomPx : profile.crosshairMoveBloomPx * clampedSpeed;
    const airBonus = airborne ? profile.crosshairAirBloomPx : 0;
    const adsDamp = 1 - Math.max(0, Math.min(1, adsProgress || 0)) * 0.72;
    const targetGap = Math.min(
      profile.crosshairMaxBloomPx + profile.crosshairBaseGapPx,
      profile.crosshairBaseGapPx + (moveBonus + airBonus) * adsDamp + state.fireBloomPx
    );
    const rate = targetGap > state.currentGapPx ? 28 : 13;
    const alpha = 1 - Math.exp(-rate * safeDt);
    state.currentGapPx += (targetGap - state.currentGapPx) * alpha;
    if (Math.abs(state.currentGapPx - targetGap) < 0.02) {
      state.currentGapPx = targetGap;
    }
    return state.currentGapPx;
  }
  function createDecalPoolState(maxDecals = MAX_BULLET_HOLES) {
    return { cursor: 0, count: 0, maxDecals };
  }
  function allocateDecalSlot(pool) {
    const slot = pool.cursor;
    pool.cursor = (pool.cursor + 1) % pool.maxDecals;
    if (pool.count < pool.maxDecals) pool.count += 1;
    return slot;
  }

  // src/game/gunFeelRuntime.ts
  function createStarSpriteCanvas(variant, size = 128) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);
    const glow = ctx.createRadialGradient(cx, cy, size * 0.02, cx, cy, size * 0.48);
    glow.addColorStop(0, "rgba(255, 255, 240, 1.0)");
    glow.addColorStop(0.22, "rgba(255, 214, 110, 0.92)");
    glow.addColorStop(0.48, "rgba(255, 128, 22, 0.48)");
    glow.addColorStop(1, "rgba(255, 80, 0, 0.0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
    ctx.fill();
    const spikeCounts = [4, 6, 8, 5];
    const spikes = spikeCounts[variant % spikeCounts.length];
    const baseAngle = variant * 0.43;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(baseAngle);
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath();
      const outerLen = pass === 0 ? size * 0.48 : size * 0.3;
      const innerLen = pass === 0 ? size * 0.08 : size * 0.06;
      for (let i = 0; i < spikes * 2; i++) {
        const a = i * Math.PI / spikes;
        const isOuter = i % 2 === 0;
        const jitter = isOuter ? 0.78 + 0.28 * Math.sin(i * 3.17 + variant * 1.91) : 0.8 + 0.3 * Math.cos(i * 2.13 + variant * 1.37);
        const r = (isOuter ? outerLen : innerLen) * jitter;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, outerLen);
      if (pass === 0) {
        grad.addColorStop(0, "rgba(255, 250, 210, 0.98)");
        grad.addColorStop(0.35, "rgba(255, 178, 52, 0.92)");
        grad.addColorStop(0.75, "rgba(255, 92, 12, 0.60)");
        grad.addColorStop(1, "rgba(255, 50, 0, 0.0)");
      } else {
        grad.addColorStop(0, "rgba(255, 255, 255, 1.0)");
        grad.addColorStop(0.55, "rgba(255, 240, 175, 0.95)");
        grad.addColorStop(1, "rgba(255, 165, 45, 0.0)");
      }
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.restore();
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.14);
    core.addColorStop(0, "rgba(255, 255, 255, 1)");
    core.addColorStop(0.65, "rgba(255, 246, 200, 0.92)");
    core.addColorStop(1, "rgba(255, 210, 100, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.14, 0, Math.PI * 2);
    ctx.fill();
    return c;
  }
  function createBulletHoleCanvas(surface, size = 128) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);
    if (surface === "sand") {
      const outer = ctx.createRadialGradient(cx, cy, size * 0.08, cx, cy, size * 0.44);
      outer.addColorStop(0, "rgba(42, 31, 18, 0.95)");
      outer.addColorStop(0.32, "rgba(72, 54, 34, 0.78)");
      outer.addColorStop(0.58, "rgba(184, 152, 104, 0.48)");
      outer.addColorStop(1, "rgba(184, 152, 104, 0.0)");
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(26, 18, 10, 0.95)";
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        const r = size * (0.14 + 0.05 * Math.sin(i * 4.7));
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(40, 28, 16, 0.65)";
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 5; i++) {
        const a = i * 1.27 + 0.3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * size * 0.14, cy + Math.sin(a) * size * 0.14);
        ctx.lineTo(cx + Math.cos(a) * size * 0.34, cy + Math.sin(a) * size * 0.34);
        ctx.stroke();
      }
    } else if (surface === "wood") {
      const scorch = ctx.createRadialGradient(cx, cy, size * 0.06, cx, cy, size * 0.42);
      scorch.addColorStop(0, "rgba(28, 16, 8, 0.96)");
      scorch.addColorStop(0.45, "rgba(92, 58, 28, 0.72)");
      scorch.addColorStop(0.8, "rgba(155, 106, 56, 0.25)");
      scorch.addColorStop(1, "rgba(155, 106, 56, 0.0)");
      ctx.fillStyle = scorch;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2 + 0.18 * Math.sin(i * 3.2);
        const len = size * (0.28 + 0.14 * (i % 2));
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.fillStyle = i % 2 === 0 ? "rgba(196, 146, 86, 0.85)" : "rgba(66, 40, 18, 0.85)";
        ctx.beginPath();
        ctx.moveTo(size * 0.08, -3);
        ctx.lineTo(len, 0);
        ctx.lineTo(size * 0.08, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = "rgba(18, 10, 4, 0.98)";
      ctx.beginPath();
      ctx.ellipse(cx, cy, size * 0.15, size * 0.11, 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const scorch = ctx.createRadialGradient(cx, cy, size * 0.05, cx, cy, size * 0.42);
      scorch.addColorStop(0, "rgba(10, 12, 16, 0.98)");
      scorch.addColorStop(0.32, "rgba(32, 36, 44, 0.85)");
      scorch.addColorStop(0.55, "rgba(198, 212, 228, 0.55)");
      scorch.addColorStop(0.75, "rgba(40, 42, 48, 0.22)");
      scorch.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = scorch;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(235, 244, 255, 0.92)";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(10, 12, 15, 0.99)";
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.115, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }
  var BulletHoleDecalPool = class {
    constructor() {
      this.poolState = createDecalPoolState(MAX_BULLET_HOLES);
      this.meshes = [];
      this.geo = null;
      this.mats = null;
      this.textures = null;
      this.scene = null;
      this.T = null;
      this.scratchZ = null;
      this.scratchQ = null;
      this.scratchRoll = null;
    }
    init(scene, T) {
      if (this.scene === scene && this.meshes.length > 0) return;
      this.dispose();
      this.scene = scene;
      this.T = T;
      this.scratchZ = new T.Vector3(0, 0, 1);
      this.scratchQ = new T.Quaternion();
      this.scratchRoll = new T.Quaternion();
      this.geo = new T.PlaneGeometry(1, 1);
      this.textures = {};
      this.mats = {};
      ["sand", "wood", "metal"].forEach((surf) => {
        const tex = new T.CanvasTexture(createBulletHoleCanvas(surf));
        if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
        this.textures[surf] = tex;
        this.mats[surf] = new T.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
          side: T.DoubleSide ?? 2,
          toneMapped: false
        });
      });
      this.meshes = [];
      for (let i = 0; i < MAX_BULLET_HOLES; i++) {
        const m = new T.Mesh(this.geo, this.mats.sand);
        m.visible = false;
        m.renderOrder = 3;
        m.frustumCulled = false;
        m.name = `bulletHoleDecal_${i}`;
        scene.add(m);
        this.meshes.push(m);
      }
      this.poolState = createDecalPoolState(MAX_BULLET_HOLES);
    }
    spawn(point, normal, surface, scaleMult = 1) {
      if (!this.scene || !this.T || this.meshes.length === 0) return;
      const slot = allocateDecalSlot(this.poolState);
      const mesh = this.meshes[slot];
      const cfg = SURFACE_PARTICLE_CONFIG[surface] || SURFACE_PARTICLE_CONFIG.sand;
      mesh.material = this.mats[surface];
      const nx = normal ? normal.x : 0;
      const ny = normal ? normal.y : 1;
      const nz = normal ? normal.z : 0;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      const unx = nx / nLen;
      const uny = ny / nLen;
      const unz = nz / nLen;
      const offset = 0.012 + slot % 4 * 12e-4;
      mesh.position.set(point.x + unx * offset, point.y + uny * offset, point.z + unz * offset);
      const nVec = this.scratchQ;
      const dir = new this.T.Vector3(unx, uny, unz);
      nVec.setFromUnitVectors(this.scratchZ, dir);
      this.scratchRoll.setFromAxisAngle(this.scratchZ, Math.random() * Math.PI * 2);
      mesh.quaternion.copy(nVec).multiply(this.scratchRoll);
      const sz = cfg.decalSize * scaleMult * (0.86 + Math.random() * 0.3);
      mesh.scale.set(sz, sz, 1);
      mesh.visible = true;
    }
    getStats() {
      let visibleCount = 0;
      for (let i = 0; i < this.meshes.length; i++) {
        if (this.meshes[i].visible) visibleCount++;
      }
      return {
        maxDecals: MAX_BULLET_HOLES,
        activeCount: visibleCount,
        poolCount: this.poolState.count,
        cursor: this.poolState.cursor
      };
    }
    clear() {
      for (let i = 0; i < this.meshes.length; i++) {
        this.meshes[i].visible = false;
      }
      this.poolState = createDecalPoolState(MAX_BULLET_HOLES);
    }
    dispose() {
      if (this.scene) {
        for (const m of this.meshes) this.scene.remove(m);
      }
      this.meshes = [];
      if (this.geo) this.geo.dispose();
      if (this.mats) {
        Object.values(this.mats).forEach((m) => m && m.dispose && m.dispose());
      }
      if (this.textures) {
        Object.values(this.textures).forEach((t) => t && t.dispose && t.dispose());
      }
      this.geo = null;
      this.mats = null;
      this.textures = null;
      this.scene = null;
    }
  };
  var decalPool = new BulletHoleDecalPool();
  var springState = createRecoilSpringState();
  var bloomState = createCrosshairBloomState();
  var starTextureCache = null;
  var overrideClass = null;
  var lastShotTelemetry = null;
  var shotCount = 0;
  var lastFlashVariant = 0;
  var lastImpactSurface = "sand";
  function getStarTextures(T) {
    if (starTextureCache) return starTextureCache;
    starTextureCache = [];
    for (let i = 0; i < 4; i++) {
      const tex = new T.CanvasTexture(createStarSpriteCanvas(i, 128));
      if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
      starTextureCache.push(tex);
    }
    return starTextureCache;
  }
  function getProfile(activeWeapon, catalogId) {
    const cls = resolveGunClass(activeWeapon, catalogId, overrideClass);
    return GUN_FEEL_CONFIG[cls];
  }
  function pickRandomStarTexture(T) {
    const textures = getStarTextures(T);
    const idx = Math.floor(Math.random() * textures.length);
    lastFlashVariant = idx;
    return { texture: textures[idx], variant: idx };
  }
  function applyCrosshairDomGap(gapPx) {
    const root = document.querySelector('[data-testid="hud-crosshair"]');
    if (!root) return;
    const clamped = Math.max(0, Math.min(36, gapPx));
    const segs = root.querySelectorAll("[data-ch-ang]");
    if (segs.length === 4) {
      for (let i = 0; i < segs.length; i++) {
        const el = segs[i];
        const ang = el.getAttribute("data-ch-ang") || "0";
        el.style.transform = `rotate(${ang}deg) translateY(-${clamped.toFixed(1)}px)`;
      }
    }
  }
  // Pooled 1-2 frame billboarded world-space muzzle flash sprites (3P player & all bots)
  var MAX_WORLD_FLASHES = 12;
  var MuzzleFlashSpritePool = class {
    constructor() {
      this.slots = [];
      this.geo = null;
      this.mats = null;
      this.scene = null;
      this.T = null;
      this.cursor = 0;
      this.spawnCount = 0;
      this.lastSpawnInfo = null;
      this._qRoll = null;
      this._vZ = null;
    }
    init(scene, T) {
      if (this.scene === scene && this.slots.length > 0) return;
      this.dispose();
      this.scene = scene;
      this.T = T;
      this._qRoll = new T.Quaternion();
      this._vZ = new T.Vector3(0, 0, 1);
      this.geo = new T.PlaneGeometry(1, 1);
      var textures = getStarTextures(T);
      this.mats = textures.map(function (tex) {
        return new T.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0.96,
          blending: T.AdditiveBlending != null ? T.AdditiveBlending : 2,
          depthWrite: false,
          side: T.DoubleSide != null ? T.DoubleSide : 2,
          toneMapped: false
        });
      });
      this.slots = [];
      for (let i = 0; i < MAX_WORLD_FLASHES; i++) {
        const m = new T.Mesh(this.geo, this.mats[i % this.mats.length]);
        m.visible = false;
        m.renderOrder = 8;
        m.frustumCulled = false;
        m.name = "pooledMuzzleFlash_" + i;
        scene.add(m);
        this.slots.push({
          mesh: m,
          active: false,
          framesLeft: 0,
          ageSec: 0,
          maxAgeSec: 0.036,
          rollZ: 0,
          baseScale: 0.45,
          variant: i % this.mats.length
        });
      }
    }
    spawn(worldPos, weaponOrCat, camera) {
      if (!this.scene || !this.T || !this.slots.length || !worldPos) return null;
      const cls = resolveGunClass(weaponOrCat, weaponOrCat, overrideClass);
      const prof = GUN_FEEL_CONFIG[cls] || GUN_FEEL_CONFIG.rifle;
      const slot = this.slots[this.cursor];
      this.cursor = (this.cursor + 1) % MAX_WORLD_FLASHES;
      const variant = Math.floor(Math.random() * this.mats.length);
      lastFlashVariant = variant;
      const rollZ = Math.random() * Math.PI * 2;
      const scale = prof.flashScale * 0.44 * (0.78 + Math.random() * 0.50);
      const frames = Math.random() < 0.55 ? 2 : 1;
      slot.active = true;
      slot.framesLeft = frames;
      slot.ageSec = 0;
      slot.maxAgeSec = Math.min(0.05, MUZZLE_FLASH_DURATION_SEC);
      slot.rollZ = rollZ;
      slot.baseScale = scale;
      slot.variant = variant;
      slot.mesh.material = this.mats[variant];
      slot.mesh.position.set(worldPos.x, worldPos.y, worldPos.z);
      slot.mesh.scale.set(scale, scale, 1);
      if (camera && camera.quaternion) {
        slot.mesh.quaternion.copy(camera.quaternion);
        if (this._qRoll && this._vZ) {
          this._qRoll.setFromAxisAngle(this._vZ, rollZ);
          slot.mesh.quaternion.multiply(this._qRoll);
        }
      }
      slot.mesh.visible = true;
      this.spawnCount += 1;
      this.lastSpawnInfo = {
        gunClass: cls,
        frames,
        variant,
        scale: Number(scale.toFixed(3)),
        rollZ: Number(rollZ.toFixed(3)),
        x: Number(worldPos.x.toFixed(2)),
        y: Number(worldPos.y.toFixed(2)),
        z: Number(worldPos.z.toFixed(2))
      };
      return slot;
    }
    update(dt, camera) {
      if (!this.slots.length) return;
      for (let i = 0; i < this.slots.length; i++) {
        const s = this.slots[i];
        if (!s.active) continue;
        s.ageSec += Math.max(0, dt || 0);
        s.framesLeft -= 1;
        if (s.framesLeft <= 0 || s.ageSec >= s.maxAgeSec) {
          s.active = false;
          s.mesh.visible = false;
          continue;
        }
        if (camera && camera.quaternion) {
          s.mesh.quaternion.copy(camera.quaternion);
          if (this._qRoll && this._vZ) {
            this._qRoll.setFromAxisAngle(this._vZ, s.rollZ);
            s.mesh.quaternion.multiply(this._qRoll);
          }
        }
        const shrink = s.framesLeft === 0 ? 0.84 : 1.0;
        s.mesh.scale.set(s.baseScale * shrink, s.baseScale * shrink, 1);
      }
    }
    getStats() {
      let activeCount = 0;
      for (let i = 0; i < this.slots.length; i++) {
        if (this.slots[i].active) activeCount++;
      }
      return {
        poolSize: MAX_WORLD_FLASHES,
        activeCount,
        spawnCount: this.spawnCount,
        lastSpawn: this.lastSpawnInfo
      };
    }
    dispose() {
      if (this.scene) {
        for (let i = 0; i < this.slots.length; i++) {
          this.scene.remove(this.slots[i].mesh);
        }
      }
      this.slots = [];
      if (this.geo) this.geo.dispose();
      if (this.mats) {
        for (let i = 0; i < this.mats.length; i++) {
          this.mats[i] && this.mats[i].dispose && this.mats[i].dispose();
        }
      }
      this.geo = null;
      this.mats = null;
      this.scene = null;
    }
  };
  var muzzleFlashPool = new MuzzleFlashSpritePool();

  // Layered gun-sound extras (Layer 2: mechanical click/bolt + Layer 3: short tail crack)
  var _layerNoiseMap = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  var _layeredShotCount = 0;
  var _lastLayeredInfo = null;
  var LAYER_PROFILES = {
    pistol:  { clickHz: 3350, clickDelay: 0.012, clickDur: 0.024, clickGain: 0.14, tailHz: 1180, tailDur: 0.095, tailGain: 0.12 },
    smg:     { clickHz: 3650, clickDelay: 0.009, clickDur: 0.020, clickGain: 0.15, tailHz: 1320, tailDur: 0.085, tailGain: 0.11 },
    rifle:   { clickHz: 2450, clickDelay: 0.016, clickDur: 0.030, clickGain: 0.17, tailHz: 940,  tailDur: 0.145, tailGain: 0.17 },
    shotgun: { clickHz: 1520, clickDelay: 0.024, clickDur: 0.038, clickGain: 0.21, tailHz: 680,  tailDur: 0.215, tailGain: 0.24 },
    lmg:     { clickHz: 2150, clickDelay: 0.014, clickDur: 0.032, clickGain: 0.18, tailHz: 860,  tailDur: 0.160, tailGain: 0.18 },
    sniper:  { clickHz: 1680, clickDelay: 0.026, clickDur: 0.042, clickGain: 0.22, tailHz: 620,  tailDur: 0.255, tailGain: 0.26 }
  };
  function getLayerNoiseBuffer(ctx) {
    if (_layerNoiseMap && _layerNoiseMap.has(ctx)) return _layerNoiseMap.get(ctx);
    const len = Math.max(1024, Math.floor(ctx.sampleRate * 0.35));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    if (_layerNoiseMap) _layerNoiseMap.set(ctx, buf);
    return buf;
  }
  function playLayeredShotExtras(ctx, targetBus, weaponOrCat, opts) {
    if (!ctx || !targetBus) return false;
    const o = opts || {};
    const isBot = !!o.isBot;
    const cls = resolveGunClass(weaponOrCat, o.fallbackClass, overrideClass);
    const lp = LAYER_PROFILES[cls] || LAYER_PROFILES.rifle;
    const scale = Math.max(0, Math.min(1.2, o.gain == null ? 1 : o.gain));
    if (scale <= 0.01) return false;
    const pitch = (typeof o.pitchMult === "number" && Number.isFinite(o.pitchMult))
      ? o.pitchMult
      : (0.94 + Math.random() * 0.12);
    const t0 = ctx.currentTime || 0;
    try {
      const noiseBuf = getLayerNoiseBuffer(ctx);
      let dest = targetBus;
      if (isBot && typeof o.lowpassHz === "number") {
        const distLp = ctx.createBiquadFilter();
        distLp.type = "lowpass";
        distLp.frequency.setValueAtTime(Math.max(450, Math.min(4500, o.lowpassHz)), t0);
        distLp.Q.setValueAtTime(0.6, t0);
        distLp.connect(dest);
        dest = distLp;
      }
      if (isBot && typeof o.pan === "number" && typeof ctx.createStereoPanner === "function") {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, o.pan)), t0);
        panner.connect(dest);
        dest = panner;
      }
      // Layer 2: Crisp mechanical bolt / slide click transient
      const cSrc = ctx.createBufferSource();
      cSrc.buffer = noiseBuf;
      const cBp = ctx.createBiquadFilter();
      cBp.type = "bandpass";
      cBp.frequency.setValueAtTime(lp.clickHz * pitch, t0 + lp.clickDelay);
      cBp.Q.setValueAtTime(3.2, t0 + lp.clickDelay);
      const cGain = ctx.createGain();
      const cVol = lp.clickGain * scale * (isBot ? 0.55 : 1.0);
      cGain.gain.setValueAtTime(0.0001, t0 + lp.clickDelay);
      cGain.gain.linearRampToValueAtTime(Math.max(0.0005, cVol), t0 + lp.clickDelay + 0.002);
      cGain.gain.exponentialRampToValueAtTime(0.0001, t0 + lp.clickDelay + lp.clickDur);
      cSrc.connect(cBp);
      cBp.connect(cGain);
      cGain.connect(dest);
      cSrc.start(t0 + lp.clickDelay, Math.random() * 0.08);
      cSrc.stop(t0 + lp.clickDelay + lp.clickDur + 0.01);

      // Layer 3: Short acoustic tail / muzzle slap
      const tSrc = ctx.createBufferSource();
      tSrc.buffer = noiseBuf;
      const tLp = ctx.createBiquadFilter();
      tLp.type = "lowpass";
      tLp.frequency.setValueAtTime(lp.tailHz * pitch, t0 + 0.008);
      tLp.frequency.exponentialRampToValueAtTime(Math.max(180, lp.tailHz * 0.34), t0 + 0.01 + lp.tailDur);
      const tGain = ctx.createGain();
      const tailDur = isBot ? lp.tailDur * 0.72 : lp.tailDur;
      const tVol = lp.tailGain * scale * (isBot ? 0.65 : 1.0);
      tGain.gain.setValueAtTime(0.0001, t0 + 0.004);
      tGain.gain.linearRampToValueAtTime(Math.max(0.0005, tVol), t0 + 0.014);
      tGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.014 + tailDur);
      tSrc.connect(tLp);
      tLp.connect(tGain);
      tGain.connect(dest);
      tSrc.start(t0 + 0.004, Math.random() * 0.12);
      tSrc.stop(t0 + 0.018 + tailDur + 0.015);

      _layeredShotCount += 1;
      _lastLayeredInfo = {
        gunClass: cls,
        isBot,
        pitch: Number(pitch.toFixed(3)),
        pan: isBot && typeof o.pan === "number" ? Number(o.pan.toFixed(2)) : 0,
        clickHz: Math.round(lp.clickHz * pitch),
        tailDurMs: Math.round(tailDur * 1000)
      };
      return true;
    } catch (_) {
      return false;
    }
  }

  var api = {
    GUN_CLASSES,
    GUN_FEEL_CONFIG,
    SURFACE_PARTICLE_CONFIG,
    LAYER_PROFILES,
    MAX_BULLET_HOLES,
    MAX_WORLD_FLASHES,
    MUZZLE_FLASH_DURATION_MS,
    MUZZLE_FLASH_DURATION_SEC,
    resolveGunClass: (w, cat) => resolveGunClass(w, cat, overrideClass),
    getProfile,
    setOverrideClass: (cls) => {
      overrideClass = cls && GUN_FEEL_CONFIG[cls] ? cls : null;
    },
    getOverrideClass: () => overrideClass,
    classifyImpactSurface,
    getStarTextures,
    pickRandomStarTexture,
    decalPool,
    muzzleFlashPool,
    playLayeredShotExtras,
    springState,
    bloomState,
    // Repeatable, learnable climb pattern for Vanguard AR-2 (ar_2):
    // clean vertical snap first, gentle right drift mid-burst, controlled sway late in mag
    AR2_RECOIL_PATTERN: [
      [0.42,  0.00], [0.56,  0.05], [0.60,  0.08], [0.54,  0.12], [0.48,  0.16],
      [0.42,  0.20], [0.34,  0.22], [0.26,  0.14], [0.22,  0.04], [0.20, -0.10],
      [0.22, -0.18], [0.20, -0.22], [0.18, -0.14], [0.18,  0.02], [0.18,  0.16],
      [0.16,  0.20], [0.16,  0.10], [0.16, -0.06], [0.15, -0.18], [0.15, -0.14]
    ],
    sampleAr2RecoilDeg: (shotIndex, adsProgress, isCrouching) => {
      const pat = api.AR2_RECOIL_PATTERN;
      const idx = Math.max(0, Math.min(pat.length - 1, Math.floor(shotIndex || 0)));
      const [baseP, baseY] = pat[idx];
      const adsT = Math.max(0, Math.min(1, adsProgress || 0));
      const adsFactor = 1 + (0.46 - 1) * adsT;
      const crouchFactor = isCrouching ? 0.80 : 1.0;
      const hipDirMult = 1 + (1 - adsT) * 0.35; // hip kick is stronger & more lateral
      return {
        pitchDeg: Number((baseP * adsFactor * crouchFactor).toFixed(4)),
        yawDeg: Number((baseY * adsFactor * crouchFactor * hipDirMult).toFixed(4)),
        settleSec: 0.09,
        dirSign: baseY < -0.01 ? -1 : 1
      };
    },
    onShotFired: (activeWeapon, catalogId, adsProgress, dirSign) => {
      const profile = getProfile(activeWeapon, catalogId);
      applyShotImpulse(springState, profile, adsProgress, dirSign);
      addCrosshairFireBloom(bloomState, profile, adsProgress);
      applyCrosshairDomGap(bloomState.currentGapPx);
      shotCount += 1;
      lastShotTelemetry = {
        shotCount,
        gunClass: profile.id,
        massKg: profile.massKg,
        flashDurationMs: profile.flashDurationMs,
        flashVariant: lastFlashVariant,
        kickZ: Number(springState.kickZ.toFixed(4)),
        pitchRad: Number(springState.pitchRad.toFixed(4)),
        camPitchDeg: Number(springState.camPitchDeg.toFixed(3)),
        fovPunchDeg: Number(springState.fovPunchDeg.toFixed(3)),
        crosshairGapPx: Number(bloomState.currentGapPx.toFixed(2))
      };
      return profile;
    },
    stepFrame: (dt, activeWeapon, catalogId, speedNorm, sprinting, airborne, adsProgress) => {
      const profile = getProfile(activeWeapon, catalogId);
      stepRecoilSpring(springState, dt, profile);
      const gap = stepCrosshairBloom(bloomState, dt, speedNorm, sprinting, airborne, adsProgress, profile);
      applyCrosshairDomGap(gap);
      return { profile, spring: springState, crosshairGapPx: gap };
    },
    recordImpactSurface: (surface) => {
      lastImpactSurface = surface;
    },
    getTelemetry: () => ({
      shotCount,
      layeredShotCount: _layeredShotCount,
      lastLayeredAudio: _lastLayeredInfo,
      overrideClass,
      lastFlashVariant,
      lastImpactSurface,
      spring: { ...springState },
      bloom: { ...bloomState },
      decals: decalPool.getStats(),
      muzzleFlashes: muzzleFlashPool.getStats(),
      lastShot: lastShotTelemetry
    })
  };
  window.__GUN_FEEL__ = api;
})();
