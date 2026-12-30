(() => {
  // src/game/weaponAnimations.ts
  var SWAP_HOLSTER_SEC = 0.28;
  var SWAP_EQUIP_SEC = 0.44;
  var SWAP_TOTAL_SEC = SWAP_HOLSTER_SEC + SWAP_EQUIP_SEC;
  var SWAP_DROP_DEPTH_M = 0.44;
  var SWAP_OVERSHOOT = 1.70158;
  var DEG_TO_RAD = Math.PI / 180;
  var WEAPON_RELOAD_SPECS = {
    pistol: {
      profile: "pistol",
      tacticalReloadSec: 1.18,
      emptyReloadSec: 1.56,
      tacticalMagCommitNorm: 0.78,
      emptyMagCommitNorm: 0.62,
      cantRollDeg: -22,
      cantPitchDeg: 7,
      cantYawRad: 0.14,
      magPullDropM: 0.105,
      magFlipDeg: 65,
      chargeTravelM: 0.042,
      hasChargingHandle: false,
      isSlideLockPistol: true
    },
    revolver: {
      profile: "revolver",
      tacticalReloadSec: 1.74,
      emptyReloadSec: 2.04,
      tacticalMagCommitNorm: 0.75,
      emptyMagCommitNorm: 0.72,
      cantRollDeg: -24,
      cantPitchDeg: 9,
      cantYawRad: 0.18,
      magPullDropM: 0.1,
      magFlipDeg: 180,
      chargeTravelM: 0.028,
      hasChargingHandle: false,
      isSlideLockPistol: false
    },
    smg: {
      profile: "smg",
      tacticalReloadSec: 1.38,
      emptyReloadSec: 1.82,
      tacticalMagCommitNorm: 0.78,
      emptyMagCommitNorm: 0.64,
      cantRollDeg: -22,
      cantPitchDeg: 7,
      cantYawRad: 0.14,
      magPullDropM: 0.115,
      magFlipDeg: 165,
      chargeTravelM: 0.046,
      hasChargingHandle: true,
      isSlideLockPistol: false
    },
    ar: {
      profile: "ar",
      tacticalReloadSec: 1.55,
      emptyReloadSec: 2.05,
      tacticalMagCommitNorm: 0.78,
      emptyMagCommitNorm: 0.64,
      cantRollDeg: -22,
      cantPitchDeg: 7,
      cantYawRad: 0.14,
      magPullDropM: 0.12,
      magFlipDeg: 180,
      chargeTravelM: 0.052,
      hasChargingHandle: true,
      isSlideLockPistol: false
    },
    bullpup: {
      profile: "bullpup",
      tacticalReloadSec: 1.65,
      emptyReloadSec: 2.15,
      tacticalMagCommitNorm: 0.78,
      emptyMagCommitNorm: 0.65,
      cantRollDeg: -24,
      cantPitchDeg: 8,
      cantYawRad: 0.16,
      magPullDropM: 0.11,
      magFlipDeg: 170,
      chargeTravelM: 0.052,
      hasChargingHandle: true,
      isSlideLockPistol: false
    },
    shotgun: {
      profile: "shotgun",
      tacticalReloadSec: 1.2,
      emptyReloadSec: 1.45,
      tacticalMagCommitNorm: 0.86,
      emptyMagCommitNorm: 0.86,
      cantRollDeg: -24,
      cantPitchDeg: 9,
      cantYawRad: 0.15,
      magPullDropM: 0.09,
      magFlipDeg: 0,
      chargeTravelM: 0.055,
      hasChargingHandle: true,
      isSlideLockPistol: false,
      shotgunEnterSec: 0.24,
      shotgunShellSec: 0.38,
      shotgunTacticalExitSec: 0.18,
      shotgunEmptyExitSec: 0.36
    },
    shotgun_break: {
      profile: "shotgun",
      tacticalReloadSec: 1.32,
      emptyReloadSec: 1.68,
      tacticalMagCommitNorm: 0.76,
      emptyMagCommitNorm: 0.76,
      cantRollDeg: -16,
      cantPitchDeg: 10,
      cantYawRad: 0.12,
      magPullDropM: 0.09,
      magFlipDeg: 0,
      chargeTravelM: 0.045,
      hasChargingHandle: false,
      isSlideLockPistol: false,
      shotgunEnterSec: 0.34,
      shotgunShellSec: 0.44,
      shotgunTacticalExitSec: 0.30,
      shotgunEmptyExitSec: 0.34
    },
    sniper: {
      profile: "sniper",
      tacticalReloadSec: 1.72,
      emptyReloadSec: 2.34,
      tacticalMagCommitNorm: 0.78,
      emptyMagCommitNorm: 0.64,
      cantRollDeg: -20,
      cantPitchDeg: 8,
      cantYawRad: 0.15,
      magPullDropM: 0.115,
      magFlipDeg: 145,
      chargeTravelM: 0.068,
      hasChargingHandle: true,
      isSlideLockPistol: false
    },
    lmg: {
      profile: "lmg",
      tacticalReloadSec: 2.35,
      emptyReloadSec: 2.95,
      tacticalMagCommitNorm: 0.78,
      emptyMagCommitNorm: 0.66,
      cantRollDeg: -22,
      cantPitchDeg: 8,
      cantYawRad: 0.14,
      magPullDropM: 0.13,
      magFlipDeg: 110,
      chargeTravelM: 0.062,
      hasChargingHandle: true,
      isSlideLockPistol: false
    }
  };

  // Exact per-model split part specs (indexed by catalogId or .glb base name)
  // Coordinates are in raw GLB space (+X forward barrel, +Y left, +Z up).
  var SPLIT_MODEL_SPECS = {
    assault_rifle_2: {
      kind: "ar_rock", scaleFac: 1.0, boltTravelRaw: -0.0056,
      magDropRaw: [0.0034, 0.0022, -0.0092],
      magGripRaw: [-0.0018, 0.0026, -0.0082], boltGripRaw: [-0.0022, 0.0012, -0.0068]
    },
    assault_rifle_4: {
      kind: "ar_rock", scaleFac: 1.0, boltTravelRaw: -0.0056,
      magDropRaw: [0.0034, 0.0022, -0.0092],
      magGripRaw: [-0.0018, 0.0026, -0.0082], boltGripRaw: [-0.0022, 0.0012, -0.0068]
    },
    assault_rifle_2b: {
      kind: "ar_straight", scaleFac: 1.0, boltTravelRaw: -0.0046,
      magDropRaw: [-0.0005, 0.0020, -0.0095],
      magGripRaw: [-0.0010, 0.0024, -0.0072], boltGripRaw: [-0.0092, 0.0014, -0.0018]
    },
    bullpup_1: {
      kind: "bullpup", scaleFac: 1.0, boltTravelRaw: -0.0048,
      magDropRaw: [-0.0020, 0.0024, -0.0074],
      magGripRaw: [-0.0002, 0.0022, -0.0050], boltGripRaw: [0.0002, 0.0016, -0.0018]
    },
    submachine_gun_2: {
      kind: "smg", scaleFac: 1.0, boltTravelRaw: -0.0044,
      magDropRaw: [0.0004, 0.0018, -0.0090],
      magGripRaw: [0.0, 0.0020, -0.0075], boltGripRaw: [0.0022, 0.0016, -0.0018]
    },
    submachine_gun_3: {
      kind: "smg", scaleFac: 1.0, boltTravelRaw: -0.0044,
      magDropRaw: [0.0004, 0.0018, -0.0085],
      magGripRaw: [0.0, 0.0020, -0.0070], boltGripRaw: [0.0022, 0.0016, -0.0018]
    },
    pistol_1: {
      kind: "pistol", scaleFac: 1.0, boltTravelRaw: -0.0042,
      magDropRaw: [-0.0022, 0.0014, -0.0068],
      magGripRaw: [-0.0008, 0.0022, -0.0046], boltGripRaw: [-0.0052, 0.0018, -0.0008]
    },
    pistol_3: {
      kind: "pistol", scaleFac: 1.0, boltTravelRaw: -0.0042,
      magDropRaw: [-0.0022, 0.0014, -0.0068],
      magGripRaw: [-0.0008, 0.0022, -0.0046], boltGripRaw: [-0.0052, 0.0018, -0.0008]
    },
    pistol_5: {
      kind: "pistol", scaleFac: 1.0, boltTravelRaw: -0.0042,
      magDropRaw: [-0.0022, 0.0014, -0.0068],
      magGripRaw: [-0.0008, 0.0022, -0.0046], boltGripRaw: [-0.0052, 0.0018, -0.0008]
    },
    pistol_6: {
      kind: "pistol", scaleFac: 1.0, boltTravelRaw: -0.0044,
      magDropRaw: [-0.0022, 0.0014, -0.0068],
      magGripRaw: [-0.0008, 0.0022, -0.0046], boltGripRaw: [-0.0072, 0.0018, -0.0008]
    },
    revolver_1: {
      kind: "revolver", scaleFac: 1.0, boltTravelRaw: 0.0,
      magDropRaw: [-0.0022, 0.0038, -0.0052],
      magGripRaw: [-0.0028, 0.0032, -0.0046], boltGripRaw: [-0.0018, 0.0022, -0.0038]
    },
    revolver_3: {
      kind: "revolver", scaleFac: 5.6133, boltTravelRaw: 0.0,
      magDropRaw: [-0.0123, 0.0213, -0.0292],
      magGripRaw: [-0.0157, 0.0180, -0.0258], boltGripRaw: [-0.0101, 0.0124, -0.0213]
    },
    revolver_5: {
      kind: "revolver", scaleFac: 1.0, boltTravelRaw: 0.0,
      magDropRaw: [-0.0022, 0.0038, -0.0052],
      magGripRaw: [-0.0028, 0.0032, -0.0046], boltGripRaw: [-0.0018, 0.0022, -0.0038]
    },
    shotgun_2: {
      kind: "shotgun_pump", scaleFac: 1.0, boltTravelRaw: -0.0050,
      magDropRaw: [-0.0018, 0.0032, -0.0054],
      magGripRaw: [0.0, 0.0020, -0.0030], boltGripRaw: [0.0, 0.0020, -0.0026]
    },
    shotgun_3: {
      kind: "shotgun_pump", scaleFac: 1.0, boltTravelRaw: -0.0050,
      magDropRaw: [-0.0018, 0.0032, -0.0054],
      magGripRaw: [0.0, 0.0020, -0.0030], boltGripRaw: [0.0, 0.0020, -0.0026]
    },
    shotgun_short_stock: {
      kind: "shotgun_pump", scaleFac: 1.0, boltTravelRaw: -0.0050,
      magDropRaw: [-0.0018, 0.0032, -0.0054],
      magGripRaw: [0.0, 0.0020, -0.0030], boltGripRaw: [0.0, 0.0020, -0.0026]
    },
    shotgun_sawed_off: {
      kind: "shotgun_break", scaleFac: 1.0, boltTravelRaw: 0.0,
      magDropRaw: [0.0012, 0.0034, -0.0058],
      magGripRaw: [0.0020, 0.0036, -0.0066], boltGripRaw: [0.0068, 0.0030, -0.0052]
    },
    sniper_rifle_1: {
      kind: "sniper", scaleFac: 1.0, boltTravelRaw: -0.0056,
      magDropRaw: [0.0, 0.0020, -0.0062],
      magGripRaw: [0.0, 0.0020, -0.0032], boltGripRaw: [0.0004, -0.0034, -0.0018]
    },
    sniper_rifle_3: {
      kind: "sniper", scaleFac: 1.0, boltTravelRaw: -0.0056,
      magDropRaw: [0.0, 0.0020, -0.0060],
      magGripRaw: [0.0, 0.0020, -0.0030], boltGripRaw: [0.0004, -0.0034, -0.0018]
    },
    sniper_rifle_4: {
      kind: "sniper", scaleFac: 1.0, boltTravelRaw: -0.0056,
      magDropRaw: [0.0, 0.0020, -0.0062],
      magGripRaw: [0.0, 0.0020, -0.0032], boltGripRaw: [0.0004, -0.0034, -0.0018]
    },
    sniper_rifle_5: {
      kind: "sniper", scaleFac: 1.0, boltTravelRaw: -0.0056,
      magDropRaw: [0.0, 0.0020, -0.0062],
      magGripRaw: [0.0, 0.0020, -0.0032], boltGripRaw: [0.0004, -0.0034, -0.0018]
    }
  };
  var CATALOG_TO_MODEL = {
    ar_2: "assault_rifle_2",
    ar_4: "assault_rifle_4",
    ar_x: "assault_rifle_2b",
    bullpup_1: "bullpup_1",
    smg_2: "submachine_gun_2",
    smg_3: "submachine_gun_3",
    pst_classic: "pistol_1",
    pst_match: "pistol_3",
    pst_std: "pistol_5",
    pst_heavy: "pistol_6",
    rev_mk1: "revolver_1",
    rev_frontier: "revolver_3",
    rev_cannon: "revolver_5",
    sg_pump: "shotgun_2",
    sg_hunter: "shotgun_3",
    sg_tactical: "shotgun_short_stock",
    sg_sawed: "shotgun_sawed_off",
    sn_1: "sniper_rifle_1",
    sn_3: "sniper_rifle_3",
    sn_4: "sniper_rifle_4",
    sn_5: "sniper_rifle_5"
  };
  function resolveSplitSpec(entryOrId) {
    if (!entryOrId) return SPLIT_MODEL_SPECS.assault_rifle_2;
    if (typeof entryOrId === "string") {
      const m = CATALOG_TO_MODEL[entryOrId] || entryOrId;
      return SPLIT_MODEL_SPECS[m] || null;
    }
    const f = String(entryOrId.file || "");
    if (SPLIT_MODEL_SPECS[f]) return SPLIT_MODEL_SPECS[f];
    const m = CATALOG_TO_MODEL[entryOrId.id];
    return SPLIT_MODEL_SPECS[m] || null;
  }

  function clamp01(t) {
    if (!Number.isFinite(t)) return 0;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function seg(t, a, b) {
    if (b <= a) return t >= b ? 1 : 0;
    return clamp01((t - a) / (b - a));
  }
  function easeInQuad(t) {
    const c = clamp01(t);
    return c * c;
  }
  function easeInOutCubic(t) {
    const c = clamp01(t);
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }
  function easeOutBack(t, overshoot = SWAP_OVERSHOOT) {
    const c = clamp01(t);
    if (c <= 0) return 0;
    if (c >= 1) return 1;
    const s = Number.isFinite(overshoot) ? overshoot : SWAP_OVERSHOOT;
    const c3 = s + 1;
    const m = c - 1;
    return 1 + c3 * m * m * m + s * m * m;
  }
  function resolveReloadProfile(weaponSlot, reloadProfile, weaponClass, catalogId) {
    if (catalogId === "sg_sawed" || catalogId === "shotgun_sawed_off") return "shotgun_break";
    const candidates = [reloadProfile, weaponClass, weaponSlot];
    for (const raw of candidates) {
      const key = String(raw || "").trim().toLowerCase();
      if (key in WEAPON_RELOAD_SPECS) {
        return key;
      }
    }
    return "ar";
  }
  function getReloadDurationSec(profile, isEmpty, shellsToLoad = 1, catalogId) {
    if (catalogId === "sg_sawed" || profile === "shotgun_break") {
      const specB = WEAPON_RELOAD_SPECS.shotgun_break;
      return isEmpty ? specB.emptyReloadSec : specB.tacticalReloadSec;
    }
    const spec = WEAPON_RELOAD_SPECS[profile] || WEAPON_RELOAD_SPECS.ar;
    if (profile === "shotgun") {
      const shells = Math.max(1, Math.round(shellsToLoad || 1));
      const enter = spec.shotgunEnterSec ?? 0.24;
      const perShell = spec.shotgunShellSec ?? 0.38;
      const exit = isEmpty ? spec.shotgunEmptyExitSec ?? 0.36 : spec.shotgunTacticalExitSec ?? 0.18;
      return enter + shells * perShell + exit;
    }
    return isEmpty ? spec.emptyReloadSec : spec.tacticalReloadSec;
  }
  function getMagCommitNorm(profile, isEmpty, catalogId) {
    if (catalogId === "sg_sawed" || profile === "shotgun_break") {
      return isEmpty ? WEAPON_RELOAD_SPECS.shotgun_break.emptyMagCommitNorm : WEAPON_RELOAD_SPECS.shotgun_break.tacticalMagCommitNorm;
    }
    const spec = WEAPON_RELOAD_SPECS[profile] || WEAPON_RELOAD_SPECS.ar;
    return isEmpty ? spec.emptyMagCommitNorm : spec.tacticalMagCommitNorm;
  }

  function makeIdleReload(prof, isEmpty, commitNorm) {
    return {
      active: false,
      progress: 0,
      profile: prof,
      isEmpty: !!isEmpty,
      stage: "idle",
      magCommitNorm: commitNorm,
      weaponPosOffset: { x: 0, y: 0, z: 0 },
      weaponRotOffsetRad: { x: 0, y: 0, z: 0 },
      magAttach: "weapon",
      magPull: 0,
      magOffsetM: { x: 0, y: 0, z: 0 },
      magRotRad: { x: 0, y: 0, z: 0 },
      magLocalOffset: { x: 0, y: 0, z: 0 },
      magLocalRotX: 0,
      magLocalRotY: 0,
      magLocalRotZ: 0,
      magVisible: true,
      slideOffsetM: 0,
      chargePull: 0,
      boltLiftNorm: 0,
      cylSwingNorm: 0,
      cylSpinRad: 0,
      barrelBreakNorm: 0,
      leverTurnNorm: 0,
      pumpPullNorm: 0,
      hammerCockNorm: 0,
      leftHandMode: "rest",
      leftHandBlend: 0,
      leftFingerMode: "rest",
      leftFingerBlend: 0,
      leftFingerCloseT: 1,
      rightHandMode: "rest",
      rightHandBlend: 0,
      rightFingerMode: "rest",
      rightFingerBlend: 0,
      rightFingerShift: 0,
      shellIndex: 0,
      shellPhase: 0
    };
  }

  // Dedicated AK / rock-and-lock rifle (ar_2, ar_4) tactical & empty reload sampler
  function sampleReloadAr2(progress, isEmpty = false, catalogId = "ar_2") {
    const t = clamp01(progress);
    const empty = !!isEmpty;
    const spec = WEAPON_RELOAD_SPECS.ar;
    const commitNorm = empty ? spec.emptyMagCommitNorm : spec.tacticalMagCommitNorm;
    if (t <= 0 || t >= 1) {
      const r = makeIdleReload("ar", empty, commitNorm);
      r.isAk = true;
      r.progress = t;
      return r;
    }

    const ms = resolveSplitSpec(catalogId) || SPLIT_MODEL_SPECS.assault_rifle_2;
    const md = ms.magDropRaw;
    let magX = 0, magY = 0, magZ = 0;
    let magRotX = 0, magRotY = 0, magRotZ = 0;
    let magVisible = true;
    let magAttach = "weapon";
    let magPull = 0;
    let chargePull = 0;
    let lhMode = "rest";
    let lhBlend = 0;
    let lfMode = "rest";
    let lfBlend = 0;
    let lfCloseT = 1;
    let stage = "cant";
    let px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0;

    if (!empty) {
      const cIn = easeInOutCubic(seg(t, 0, 0.12));
      const cOut = easeInOutCubic(seg(t, 0.84, 0.97));
      const cf = cIn * (1 - cOut);
      const seatBump = Math.sin(seg(t, 0.74, 0.81) * Math.PI) * 0.022;
      const pullDip = Math.sin(seg(t, 0.16, 0.28) * Math.PI) * -0.009;
      px = 0.046 * cf;
      py = -0.022 * cf + seatBump + pullDip;
      pz = 0.010 * cf;
      rx = (18 * DEG_TO_RAD) * cf + seatBump * 1.5;
      ry = 0.14 * cf;
      rz = 0.34 * cf;

      if (t < 0.11) {
        stage = "cant";
        lhMode = "magwell"; lhBlend = easeInOutCubic(seg(t, 0.02, 0.11));
        lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.0, 0.09));
      } else if (t < 0.16) {
        stage = "gripMag";
        lhMode = "magwell"; lhBlend = 1;
        lfMode = "mag"; lfBlend = 1; lfCloseT = seg(t, 0.11, 0.155);
      } else if (t < 0.31) {
        stage = "drop";
        const uRock = easeInOutCubic(seg(t, 0.16, 0.24));
        const uDrop = easeInOutCubic(seg(t, 0.21, 0.31));
        magAttach = "leftHand"; magPull = uDrop;
        magRotY = -0.58 * uRock;
        magX = md[0] * uDrop; magY = md[1] * uDrop; magZ = md[2] * uDrop;
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.36) {
        stage = "holdClear";
        magAttach = "leftHand"; magPull = 1; magRotY = -0.58;
        magX = md[0]; magY = md[1]; magZ = md[2];
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.55) {
        stage = "pouch";
        const u = easeInOutCubic(seg(t, 0.36, 0.55));
        const dip = Math.sin(u * Math.PI);
        magAttach = "leftHand"; magPull = 1;
        magX = md[0] - 0.0024 * dip;
        magY = md[1] + 0.0048 * dip;
        magZ = md[2] - 0.0110 * dip;
        magRotY = u < 0.5 ? (-0.58 - 0.26 * dip) : (-0.60 - 0.22 * dip);
        magRotX = 0.24 * dip; magRotZ = -0.20 * dip;
        magVisible = dip < 0.88;
        lhMode = "pouch"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.70) {
        stage = "insert";
        const uRise = easeInOutCubic(seg(t, 0.55, 0.66));
        magAttach = "leftHand"; magPull = 1 - uRise;
        magX = md[0] * (1 - uRise); magY = md[1] * (1 - uRise); magZ = md[2] * (1 - uRise);
        magRotY = -0.60;
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.79) {
        stage = "seat";
        const uRockIn = easeInOutCubic(seg(t, 0.70, 0.78));
        magAttach = t < commitNorm ? "leftHand" : "weapon";
        magRotY = -0.60 * (1 - uRockIn);
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.84) {
        stage = "holdSeat";
        magAttach = "weapon";
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else {
        stage = "recover";
        const uOpen = seg(t, 0.84, 0.89);
        const uRet = easeInOutCubic(seg(t, 0.85, 0.96));
        const uClose = seg(t, 0.92, 1.0);
        lhMode = "magwell"; lhBlend = 1 - uRet;
        if (t < 0.92) { lfMode = "open"; lfBlend = easeInOutCubic(uOpen); lfCloseT = 0; }
        else { lfMode = "open"; lfBlend = 1 - easeInOutCubic(uClose); lfCloseT = uClose; }
      }
    } else {
      const cIn = easeInOutCubic(seg(t, 0, 0.10));
      const cOut = easeInOutCubic(seg(t, 0.90, 0.99));
      const cf = cIn * (1 - cOut);
      const boltPhase = easeInOutCubic(seg(t, 0.64, 0.74)) * (1 - easeInOutCubic(seg(t, 0.90, 0.98)));
      const magPhase = cf * (1 - boltPhase);
      const seatBump = Math.sin(seg(t, 0.61, 0.67) * Math.PI) * 0.022;
      const snapBump = Math.sin(seg(t, 0.90, 0.95) * Math.PI) * 0.015;
      const pullDip = Math.sin(seg(t, 0.13, 0.23) * Math.PI) * -0.009;
      px = 0.046 * magPhase + 0.032 * boltPhase;
      py = -0.022 * magPhase - 0.048 * boltPhase + seatBump + snapBump + pullDip;
      pz = 0.010 * magPhase + 0.016 * boltPhase;
      rx = (18 * DEG_TO_RAD) * magPhase + 0.08 * boltPhase + seatBump * 1.4 + snapBump * 1.3;
      ry = 0.14 * magPhase - 0.22 * boltPhase;
      rz = 0.34 * magPhase - 0.44 * boltPhase;

      if (t < 0.09) {
        stage = "cant";
        lhMode = "magwell"; lhBlend = easeInOutCubic(seg(t, 0.01, 0.09));
        lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.0, 0.075));
      } else if (t < 0.125) {
        stage = "gripMag";
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1; lfCloseT = seg(t, 0.09, 0.125);
      } else if (t < 0.25) {
        stage = "drop";
        const uRock = easeInOutCubic(seg(t, 0.125, 0.19));
        const uDrop = easeInOutCubic(seg(t, 0.16, 0.25));
        magAttach = "leftHand"; magPull = uDrop;
        magRotY = -0.58 * uRock;
        magX = md[0] * uDrop; magY = md[1] * uDrop; magZ = md[2] * uDrop;
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.29) {
        stage = "holdClear";
        magAttach = "leftHand"; magPull = 1; magRotY = -0.58;
        magX = md[0]; magY = md[1]; magZ = md[2];
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.44) {
        stage = "pouch";
        const u = easeInOutCubic(seg(t, 0.29, 0.44));
        const dip = Math.sin(u * Math.PI);
        magAttach = "leftHand"; magPull = 1;
        magX = md[0] - 0.0024 * dip; magY = md[1] + 0.0048 * dip; magZ = md[2] - 0.0110 * dip;
        magRotY = u < 0.5 ? (-0.58 - 0.26 * dip) : (-0.60 - 0.22 * dip);
        magRotX = 0.24 * dip; magRotZ = -0.20 * dip;
        magVisible = dip < 0.88;
        lhMode = "pouch"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.57) {
        stage = "insert";
        const uRise = easeInOutCubic(seg(t, 0.44, 0.53));
        magAttach = "leftHand"; magPull = 1 - uRise;
        magX = md[0] * (1 - uRise); magY = md[1] * (1 - uRise); magZ = md[2] * (1 - uRise);
        magRotY = -0.60;
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.64) {
        stage = "seat";
        const uRockIn = easeInOutCubic(seg(t, 0.57, 0.635));
        magAttach = t < commitNorm ? "leftHand" : "weapon";
        magRotY = -0.60 * (1 - uRockIn);
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.68) {
        stage = "holdSeat";
        magAttach = "weapon";
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.75) {
        stage = "reachBolt";
        magAttach = "weapon"; lhMode = "chargeHandle"; lhBlend = 1;
        lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.68, 0.72)); lfCloseT = 0;
      } else if (t < 0.83) {
        stage = "charge";
        const uClose = seg(t, 0.75, 0.775);
        const uPull = easeInOutCubic(seg(t, 0.765, 0.83));
        chargePull = uPull; magAttach = "weapon"; lhMode = "chargeHandle"; lhBlend = 1;
        lfMode = "bolt"; lfBlend = 1; lfCloseT = uClose;
      } else if (t < 0.88) {
        stage = "holdBoltOpen";
        chargePull = 1.0; magAttach = "weapon"; lhMode = "chargeHandle"; lhBlend = 1;
        lfMode = "bolt"; lfBlend = 1; lfCloseT = 1;
      } else if (t < 0.92) {
        stage = "chargeRelease";
        const uSnap = easeInQuad(seg(t, 0.88, 0.915));
        chargePull = 1 - uSnap; magAttach = "weapon"; lhMode = "chargeHandle"; lhBlend = 1;
        lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.88, 0.92)); lfCloseT = 0;
      } else {
        stage = "recover";
        chargePull = 0;
        const uRet = easeInOutCubic(seg(t, 0.92, 0.975));
        const uClose = seg(t, 0.955, 1.0);
        lhMode = "chargeHandle"; lhBlend = 1 - uRet;
        lfMode = "open"; lfBlend = 1 - easeInOutCubic(uClose); lfCloseT = uClose;
      }
      pz += chargePull * 0.008;
      rx += chargePull * 0.025;
    }

    return {
      active: true,
      progress: t,
      profile: "ar",
      isAk: true,
      isEmpty: empty,
      stage,
      magCommitNorm: commitNorm,
      weaponPosOffset: { x: px, y: py, z: pz },
      weaponRotOffsetRad: { x: rx, y: ry, z: rz },
      magAttach,
      magPull,
      magOffsetM: { x: -magY * 16.5, y: magZ * 16.5, z: -magX * 16.5 },
      magRotRad: { x: magRotX, y: magRotY, z: magRotZ },
      magLocalOffset: { x: magX, y: magY, z: magZ },
      magLocalRotX: magRotX,
      magLocalRotY: magRotY,
      magLocalRotZ: magRotZ,
      magVisible,
      slideOffsetM: chargePull * spec.chargeTravelM,
      chargePull,
      boltLiftNorm: 0,
      cylSwingNorm: 0,
      cylSpinRad: 0,
      barrelBreakNorm: 0,
      leverTurnNorm: 0,
      pumpPullNorm: 0,
      hammerCockNorm: 0,
      leftHandMode: lhMode,
      leftHandBlend: lhBlend,
      leftFingerMode: lfMode,
      leftFingerBlend: lfBlend,
      leftFingerCloseT: lfCloseT,
      rightHandMode: "rest",
      rightHandBlend: 0,
      rightFingerMode: "shift",
      rightFingerBlend: 1,
      rightFingerShift: Math.max(-0.5, Math.min(0.85,
        (stage === "holdSeat" ? 0.52 : 0) +
        (stage === "holdClear" ? -0.22 : 0) +
        chargePull * 0.36 +
        (stage === "seat" ? 0.38 : 0) +
        Math.sin(t * Math.PI * 2) * 0.14
      )),
      shellIndex: 0,
      shellPhase: 0
    };
  }

  // Straight-insertion box magazine + rear/top/side bolt reload (SMG, AR-X, Bullpup, Sniper)
  function sampleReloadBoxMag(prof, t, empty, commitNorm, ms) {
    const spec = WEAPON_RELOAD_SPECS[prof] || WEAPON_RELOAD_SPECS.ar;
    const md = ms.magDropRaw;
    const isBullpup = prof === "bullpup";
    const isSniper = prof === "sniper";
    let magX = 0, magY = 0, magZ = 0;
    let magRotX = 0, magRotY = 0, magRotZ = 0;
    let magVisible = true, magAttach = "weapon", magPull = 0, chargePull = 0, boltLiftNorm = 0;
    let lhMode = "rest", lhBlend = 0, lfMode = "rest", lfBlend = 0, lfCloseT = 1;
    let rhMode = "rest", rhBlend = 0;
    let stage = "cant";
    let px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0;

    // Roll/cant orientation exposes magwell clearly without clipping the camera
    const rollTarget = isBullpup ? 0.30 : 0.32;
    const pitchTarget = isBullpup ? 0.20 : ((isSniper ? 14 : 15) * DEG_TO_RAD);
    const yawTarget = isBullpup ? 0.16 : 0.12;

    if (!empty) {
      const cIn = easeInOutCubic(seg(t, 0, 0.12));
      const cOut = easeInOutCubic(seg(t, 0.84, 0.97));
      const cf = cIn * (1 - cOut);
      const seatBump = Math.sin(seg(t, 0.74, 0.81) * Math.PI) * 0.020;
      const pullDip = Math.sin(seg(t, 0.16, 0.27) * Math.PI) * -0.008;
      px = (isBullpup ? 0.048 : 0.042) * cf;
      py = (isBullpup ? 0.026 : -0.020) * cf + seatBump + pullDip;
      pz = (isBullpup ? -0.032 : 0.012) * cf;
      rx = pitchTarget * cf + seatBump * 1.4;
      ry = yawTarget * cf;
      rz = rollTarget * cf;

      if (t < 0.11) {
        stage = "cant"; lhMode = "magwell"; lhBlend = easeInOutCubic(seg(t, 0.02, 0.11));
        lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.0, 0.09));
      } else if (t < 0.16) {
        stage = "gripMag"; lhMode = "magwell"; lhBlend = 1;
        lfMode = "mag"; lfBlend = 1; lfCloseT = seg(t, 0.11, 0.155);
      } else if (t < 0.31) {
        stage = "drop";
        const u = easeInOutCubic(seg(t, 0.16, 0.31));
        magAttach = "leftHand"; magPull = u;
        magX = md[0] * u; magY = md[1] * u; magZ = md[2] * u;
        magRotY = (isBullpup ? 0.22 : -0.14) * u;
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.36) {
        stage = "holdClear";
        magAttach = "leftHand"; magPull = 1;
        magX = md[0]; magY = md[1]; magZ = md[2];
        magRotY = isBullpup ? 0.22 : -0.14;
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.56) {
        stage = "pouch";
        const u = easeInOutCubic(seg(t, 0.36, 0.56));
        const dip = Math.sin(u * Math.PI);
        magAttach = "leftHand"; magPull = 1;
        magX = md[0] - 0.0020 * dip; magY = md[1] + 0.0044 * dip; magZ = md[2] - 0.0095 * dip;
        magRotX = 0.22 * dip; magRotY = (isBullpup ? 0.20 : -0.18) - 0.34 * dip; magRotZ = -0.18 * dip;
        magVisible = dip < 0.88;
        lhMode = "pouch"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.72) {
        stage = "insert";
        const u = easeInOutCubic(seg(t, 0.56, 0.70));
        magAttach = t < commitNorm ? "leftHand" : "weapon";
        magPull = 1 - u;
        magX = md[0] * (1 - u); magY = md[1] * (1 - u); magZ = md[2] * (1 - u);
        magRotY = (isBullpup ? 0.14 : -0.10) * (1 - u);
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.79) {
        stage = "seat";
        magAttach = t < commitNorm ? "leftHand" : "weapon";
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.84) {
        stage = "holdSeat";
        magAttach = "weapon";
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else {
        stage = "recover";
        const uOpen = seg(t, 0.84, 0.89);
        const uRet = easeInOutCubic(seg(t, 0.85, 0.96));
        const uClose = seg(t, 0.92, 1.0);
        lhMode = "magwell"; lhBlend = 1 - uRet;
        if (t < 0.92) { lfMode = "open"; lfBlend = easeInOutCubic(uOpen); lfCloseT = 0; }
        else { lfMode = "open"; lfBlend = 1 - easeInOutCubic(uClose); lfCloseT = uClose; }
      }
    } else {
      const cIn = easeInOutCubic(seg(t, 0, 0.10));
      const cOut = easeInOutCubic(seg(t, 0.90, 0.99));
      const cf = cIn * (1 - cOut);
      const boltPhase = easeInOutCubic(seg(t, 0.64, 0.74)) * (1 - easeInOutCubic(seg(t, 0.90, 0.98)));
      const magPhase = cf * (1 - boltPhase);
      const seatBump = Math.sin(seg(t, 0.61, 0.67) * Math.PI) * 0.020;
      const snapBump = Math.sin(seg(t, 0.90, 0.95) * Math.PI) * 0.015;
      const pullDip = Math.sin(seg(t, 0.13, 0.23) * Math.PI) * -0.008;
      // Snipers roll slightly left/up for right-side bolt lift+pull; SMG/AR/Bullpup lower left-side for charging handle
      const boltRz = isSniper ? 0.24 : -0.34;
      const boltRy = isSniper ? -0.14 : -0.18;
      px = (isBullpup ? 0.048 : 0.042) * magPhase + (isSniper ? 0.010 : 0.026) * boltPhase;
      py = (isBullpup ? 0.026 : -0.020) * magPhase - 0.036 * boltPhase + seatBump + snapBump + pullDip;
      pz = (isBullpup ? -0.032 : 0.012) * magPhase + 0.014 * boltPhase;
      rx = pitchTarget * magPhase + 0.08 * boltPhase + seatBump * 1.4 + snapBump * 1.2;
      ry = yawTarget * magPhase + boltRy * boltPhase;
      rz = rollTarget * magPhase + boltRz * boltPhase;

      if (t < 0.09) {
        stage = "cant"; lhMode = "magwell"; lhBlend = easeInOutCubic(seg(t, 0.01, 0.09));
        lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.0, 0.075));
      } else if (t < 0.125) {
        stage = "gripMag"; lhMode = "magwell"; lhBlend = 1;
        lfMode = "mag"; lfBlend = 1; lfCloseT = seg(t, 0.09, 0.125);
      } else if (t < 0.25) {
        stage = "drop";
        const u = easeInOutCubic(seg(t, 0.125, 0.25));
        magAttach = "leftHand"; magPull = u;
        magX = md[0] * u; magY = md[1] * u; magZ = md[2] * u;
        magRotY = (isBullpup ? 0.22 : -0.14) * u;
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.29) {
        stage = "holdClear";
        magAttach = "leftHand"; magPull = 1;
        magX = md[0]; magY = md[1]; magZ = md[2];
        magRotY = isBullpup ? 0.22 : -0.14;
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.44) {
        stage = "pouch";
        const u = easeInOutCubic(seg(t, 0.29, 0.44));
        const dip = Math.sin(u * Math.PI);
        magAttach = "leftHand"; magPull = 1;
        magX = md[0] - 0.0020 * dip; magY = md[1] + 0.0044 * dip; magZ = md[2] - 0.0095 * dip;
        magRotX = 0.22 * dip; magRotY = (isBullpup ? 0.20 : -0.18) - 0.34 * dip; magRotZ = -0.18 * dip;
        magVisible = dip < 0.88;
        lhMode = "pouch"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.58) {
        stage = "insert";
        const u = easeInOutCubic(seg(t, 0.44, 0.56));
        magAttach = "leftHand"; magPull = 1 - u;
        magX = md[0] * (1 - u); magY = md[1] * (1 - u); magZ = md[2] * (1 - u);
        magRotY = (isBullpup ? 0.14 : -0.10) * (1 - u);
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.64) {
        stage = "seat";
        magAttach = t < commitNorm ? "leftHand" : "weapon";
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.68) {
        stage = "holdSeat";
        magAttach = "weapon";
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.75) {
        stage = "reachBolt";
        magAttach = "weapon";
        if (isSniper) {
          lhMode = "magwell"; lhBlend = 1 - easeInOutCubic(seg(t, 0.68, 0.73));
          rhMode = "boltHandle"; rhBlend = easeInOutCubic(seg(t, 0.68, 0.75));
          boltLiftNorm = easeInOutCubic(seg(t, 0.71, 0.75));
        } else {
          lhMode = "chargeHandle"; lhBlend = 1;
          lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.68, 0.72)); lfCloseT = 0;
        }
      } else if (t < 0.83) {
        stage = "charge";
        const uPull = easeInOutCubic(seg(t, 0.76, 0.83));
        chargePull = uPull; magAttach = "weapon";
        if (isSniper) {
          rhMode = "boltHandle"; rhBlend = 1; boltLiftNorm = 1;
        } else {
          lhMode = "chargeHandle"; lhBlend = 1;
          lfMode = "bolt"; lfBlend = 1; lfCloseT = seg(t, 0.75, 0.775);
        }
      } else if (t < 0.88) {
        stage = "holdBoltOpen";
        chargePull = 1.0; magAttach = "weapon";
        if (isSniper) {
          rhMode = "boltHandle"; rhBlend = 1; boltLiftNorm = 1;
        } else {
          lhMode = "chargeHandle"; lhBlend = 1;
          lfMode = "bolt"; lfBlend = 1; lfCloseT = 1;
        }
      } else if (t < 0.93) {
        stage = "chargeRelease";
        const uSnap = easeInQuad(seg(t, 0.88, 0.915));
        chargePull = 1 - uSnap; magAttach = "weapon";
        if (isSniper) {
          rhMode = "boltHandle"; rhBlend = 1;
          boltLiftNorm = 1 - easeInOutCubic(seg(t, 0.905, 0.93));
        } else {
          lhMode = "chargeHandle"; lhBlend = 1;
          lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.88, 0.92)); lfCloseT = 0;
        }
      } else {
        stage = "recover";
        chargePull = 0; boltLiftNorm = 0;
        const uRet = easeInOutCubic(seg(t, 0.93, 0.98));
        const uClose = seg(t, 0.955, 1.0);
        if (isSniper) {
          rhMode = "boltHandle"; rhBlend = 1 - uRet;
        } else {
          lhMode = "chargeHandle"; lhBlend = 1 - uRet;
          lfMode = "open"; lfBlend = 1 - easeInOutCubic(uClose); lfCloseT = uClose;
        }
      }
      pz += chargePull * 0.008;
      rx += chargePull * 0.024;
    }

    return {
      active: true,
      progress: t,
      profile: prof,
      isEmpty: empty,
      stage,
      magCommitNorm: commitNorm,
      weaponPosOffset: { x: px, y: py, z: pz },
      weaponRotOffsetRad: { x: rx, y: ry, z: rz },
      magAttach,
      magPull,
      magOffsetM: { x: -magY * 16.5, y: magZ * 16.5, z: -magX * 16.5 },
      magRotRad: { x: magRotX, y: magRotY, z: magRotZ },
      magLocalOffset: { x: magX, y: magY, z: magZ },
      magLocalRotX: magRotX,
      magLocalRotY: magRotY,
      magLocalRotZ: magRotZ,
      magVisible,
      slideOffsetM: chargePull * spec.chargeTravelM,
      chargePull,
      boltLiftNorm,
      cylSwingNorm: 0,
      cylSpinRad: 0,
      barrelBreakNorm: 0,
      leverTurnNorm: 0,
      pumpPullNorm: 0,
      hammerCockNorm: 0,
      leftHandMode: lhMode,
      leftHandBlend: lhBlend,
      leftFingerMode: lfMode,
      leftFingerBlend: lfBlend,
      leftFingerCloseT: lfCloseT,
      rightHandMode: rhMode,
      rightHandBlend: rhBlend,
      rightFingerMode: rhMode === "rest" ? "shift" : "rest",
      rightFingerBlend: rhMode === "rest" ? 1 : 0,
      rightFingerShift: rhMode === "rest" ? Math.max(-0.5, Math.min(0.85,
        (stage === "holdSeat" ? 0.50 : 0) +
        (stage === "holdClear" ? -0.22 : 0) +
        chargePull * 0.34 +
        (stage === "seat" ? 0.35 : 0) +
        Math.sin(t * Math.PI * 2) * 0.14
      )) : 0,
      shellIndex: 0,
      shellPhase: 0
    };
  }

  // Pistol reload: angled grip mag extraction, internal black column + brass round, slide lock & rack on empty
  function sampleReloadPistol(t, empty, commitNorm, ms) {
    const spec = WEAPON_RELOAD_SPECS.pistol;
    const md = ms.magDropRaw;
    let magX = 0, magY = 0, magZ = 0, magRotX = 0, magRotY = 0, magRotZ = 0;
    let magVisible = true, magAttach = "weapon", magPull = 0;
    let chargePull = empty ? 1 : 0;
    let lhMode = "rest", lhBlend = 0, lfMode = "rest", lfBlend = 0, lfCloseT = 1;
    let stage = "cant";
    let px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0;

    if (!empty) {
      const cIn = easeInOutCubic(seg(t, 0, 0.13));
      const cOut = easeInOutCubic(seg(t, 0.84, 0.98));
      const cf = cIn * (1 - cOut);
      const seatBump = Math.sin(seg(t, 0.74, 0.82) * Math.PI) * 0.017;
      px = 0.046 * cf;
      py = 0.055 * cf + seatBump;
      pz = -0.016 * cf;
      rx = (16 * DEG_TO_RAD) * cf + seatBump * 1.4;
      ry = 0.22 * cf;
      rz = 0.36 * cf;

      if (t < 0.12) {
        stage = "cant"; lhMode = "magwell"; lhBlend = easeInOutCubic(seg(t, 0.02, 0.12));
        lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.0, 0.10));
      } else if (t < 0.32) {
        stage = "drop";
        const u = easeInOutCubic(seg(t, 0.12, 0.28));
        magAttach = "leftHand"; magPull = u;
        magX = md[0] * u; magY = md[1] * u; magZ = md[2] * u;
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1; lfCloseT = seg(t, 0.12, 0.18);
      } else if (t < 0.37) {
        stage = "holdClear";
        magAttach = "leftHand"; magPull = 1;
        magX = md[0]; magY = md[1]; magZ = md[2];
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.56) {
        stage = "pouch";
        const u = easeInOutCubic(seg(t, 0.37, 0.56));
        const dip = Math.sin(u * Math.PI);
        magAttach = "leftHand"; magPull = 1;
        magX = md[0] - 0.0018 * dip; magY = md[1] + 0.0038 * dip; magZ = md[2] - 0.0085 * dip;
        magRotX = 0.24 * dip; magRotY = -0.35 * dip;
        magVisible = dip < 0.88;
        lhMode = "pouch"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.78) {
        stage = "insert";
        const u = easeInOutCubic(seg(t, 0.56, 0.74));
        magAttach = t < commitNorm ? "leftHand" : "weapon";
        magPull = 1 - u;
        magX = md[0] * (1 - u); magY = md[1] * (1 - u); magZ = md[2] * (1 - u);
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.84) {
        stage = "holdSeat";
        magAttach = "weapon";
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else {
        stage = "recover";
        const uOpen = seg(t, 0.84, 0.89);
        const uRet = easeInOutCubic(seg(t, 0.85, 0.96));
        const uClose = seg(t, 0.92, 1.0);
        lhMode = "magwell"; lhBlend = 1 - uRet;
        if (t < 0.92) { lfMode = "open"; lfBlend = easeInOutCubic(uOpen); lfCloseT = 0; }
        else { lfMode = "open"; lfBlend = 1 - easeInOutCubic(uClose); lfCloseT = uClose; }
      }
    } else {
      const cIn = easeInOutCubic(seg(t, 0, 0.11));
      const cOut = easeInOutCubic(seg(t, 0.90, 0.99));
      const cf = cIn * (1 - cOut);
      const slidePhase = easeInOutCubic(seg(t, 0.64, 0.74)) * (1 - easeInOutCubic(seg(t, 0.90, 0.98)));
      const magPhase = cf * (1 - slidePhase);
      const seatBump = Math.sin(seg(t, 0.60, 0.66) * Math.PI) * 0.017;
      const snapBump = Math.sin(seg(t, 0.87, 0.93) * Math.PI) * 0.014;
      px = 0.046 * magPhase + 0.026 * slidePhase;
      py = 0.055 * magPhase + 0.012 * slidePhase + seatBump + snapBump;
      pz = -0.016 * magPhase + 0.004 * slidePhase;
      rx = (16 * DEG_TO_RAD) * magPhase + 0.08 * slidePhase + seatBump * 1.3 + snapBump * 1.2;
      ry = 0.22 * magPhase - 0.14 * slidePhase;
      rz = 0.36 * magPhase - 0.28 * slidePhase;

      if (t < 0.10) {
        stage = "cant"; lhMode = "magwell"; lhBlend = easeInOutCubic(seg(t, 0.01, 0.10));
        lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.0, 0.08));
      } else if (t < 0.26) {
        stage = "drop";
        const u = easeInOutCubic(seg(t, 0.10, 0.26));
        magAttach = "leftHand"; magPull = u;
        magX = md[0] * u; magY = md[1] * u; magZ = md[2] * u;
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1; lfCloseT = seg(t, 0.10, 0.15);
      } else if (t < 0.30) {
        stage = "holdClear";
        magAttach = "leftHand"; magPull = 1; magX = md[0]; magY = md[1]; magZ = md[2];
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.46) {
        stage = "pouch";
        const u = easeInOutCubic(seg(t, 0.30, 0.46));
        const dip = Math.sin(u * Math.PI);
        magAttach = "leftHand"; magPull = 1;
        magX = md[0] - 0.0018 * dip; magY = md[1] + 0.0038 * dip; magZ = md[2] - 0.0085 * dip;
        magRotX = 0.24 * dip; magRotY = -0.35 * dip;
        magVisible = dip < 0.88;
        lhMode = "pouch"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.62) {
        stage = "insert";
        const u = easeInOutCubic(seg(t, 0.46, 0.60));
        magAttach = t < commitNorm ? "leftHand" : "weapon";
        magPull = 1 - u;
        magX = md[0] * (1 - u); magY = md[1] * (1 - u); magZ = md[2] * (1 - u);
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.67) {
        stage = "holdSeat";
        magAttach = "weapon";
        lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
      } else if (t < 0.74) {
        stage = "reachSlide";
        chargePull = 1; magAttach = "weapon";
        lhMode = "slideRack"; lhBlend = 1;
        lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.67, 0.71)); lfCloseT = 0;
      } else if (t < 0.83) {
        stage = "charge";
        const uPull = easeInOutCubic(seg(t, 0.74, 0.80));
        chargePull = 1 + 0.16 * uPull;
        magAttach = "weapon"; lhMode = "slideRack"; lhBlend = 1;
        lfMode = "bolt"; lfBlend = 1; lfCloseT = seg(t, 0.74, 0.77);
      } else if (t < 0.90) {
        stage = "chargeRelease";
        const uSnap = easeInQuad(seg(t, 0.83, 0.875));
        chargePull = 1.16 * (1 - uSnap);
        magAttach = "weapon"; lhMode = "slideRack"; lhBlend = 1;
        lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.83, 0.87)); lfCloseT = 0;
      } else {
        stage = "recover";
        chargePull = 0;
        const uRet = easeInOutCubic(seg(t, 0.90, 0.97));
        const uClose = seg(t, 0.94, 1.0);
        lhMode = "slideRack"; lhBlend = 1 - uRet;
        lfMode = "open"; lfBlend = 1 - easeInOutCubic(uClose); lfCloseT = uClose;
      }
    }

    return {
      active: true,
      progress: t,
      profile: "pistol",
      isEmpty: empty,
      stage,
      magCommitNorm: commitNorm,
      weaponPosOffset: { x: px, y: py, z: pz },
      weaponRotOffsetRad: { x: rx, y: ry, z: rz },
      magAttach,
      magPull,
      magOffsetM: { x: -magY * 16.5, y: magZ * 16.5, z: -magX * 16.5 },
      magRotRad: { x: magRotX, y: magRotY, z: magRotZ },
      magLocalOffset: { x: magX, y: magY, z: magZ },
      magLocalRotX: magRotX,
      magLocalRotY: magRotY,
      magLocalRotZ: magRotZ,
      magVisible,
      slideOffsetM: chargePull * spec.chargeTravelM,
      chargePull,
      boltLiftNorm: 0,
      cylSwingNorm: 0,
      cylSpinRad: 0,
      barrelBreakNorm: 0,
      leverTurnNorm: 0,
      pumpPullNorm: 0,
      hammerCockNorm: 0,
      leftHandMode: lhMode,
      leftHandBlend: lhBlend,
      leftFingerMode: lfMode,
      leftFingerBlend: lfBlend,
      leftFingerCloseT: lfCloseT,
      rightHandMode: "rest",
      rightHandBlend: 0,
      rightFingerMode: "shift",
      rightFingerBlend: 1,
      rightFingerShift: Math.max(-0.5, Math.min(0.85,
        (stage === "holdSeat" ? 0.48 : 0) +
        (stage === "holdClear" ? -0.18 : 0) +
        (empty ? chargePull * 0.32 : 0) +
        Math.sin(t * Math.PI * 2) * 0.15
      )),
      shellIndex: 0,
      shellPhase: 0
    };
  }

  // Revolver reload: unlatch cylinder, swing LEFT (-rotX), tilt/eject, holdOpen, insert brass speedloader, flick wrist shut
  function sampleReloadRevolver(t, empty, commitNorm, ms) {
    const md = ms.magDropRaw;
    const cIn = easeInOutCubic(seg(t, 0, 0.14));
    const cOut = easeInOutCubic(seg(t, 0.87, 0.99));
    const cf = cIn * (1 - cOut);
    const snapFlick = Math.sin(seg(t, 0.81, 0.89) * Math.PI);
    const dumpTilt = Math.sin(seg(t, 0.18, 0.34) * Math.PI);

    let px = 0.042 * cf;
    let py = 0.016 * cf + dumpTilt * 0.014 - snapFlick * 0.014;
    let pz = -0.008 * cf;
    let rx = (18 * DEG_TO_RAD) * cf + dumpTilt * 0.14;
    let ry = -0.28 * cf;
    let rz = -0.26 * cf + snapFlick * 0.20; // cant right slightly & turn barrel right so left swung-out cylinder + speedloader sit in clear view!

    let cylSwingNorm = 0;
    let cylSpinRad = 0;
    let magX = 0, magY = 0, magZ = 0, magRotX = 0, magRotY = 0, magRotZ = 0;
    let magVisible = false, magAttach = "weapon", magPull = 0;
    let lhMode = "rest", lhBlend = 0, lfMode = "rest", lfBlend = 0, lfCloseT = 1;
    let stage = "openCylinder";

    if (t < 0.18) {
      stage = "openCylinder";
      cylSwingNorm = easeInOutCubic(seg(t, 0.06, 0.18));
      lhMode = "chargeHandle"; lhBlend = easeInOutCubic(seg(t, 0.01, 0.12));
      lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.0, 0.10));
    } else if (t < 0.26) {
      stage = "holdCylinderOpen";
      cylSwingNorm = 1;
      cylSpinRad = seg(t, 0.18, 0.26) * 0.6;
      lhMode = "chargeHandle"; lhBlend = 1;
      lfMode = "open"; lfBlend = 1; lfCloseT = 0;
    } else if (t < 0.48) {
      stage = "pouch";
      cylSwingNorm = 1;
      const u = easeInOutCubic(seg(t, 0.26, 0.48));
      const appear = u > 0.35;
      const uIn = seg(u, 0.35, 1.0);
      magAttach = "leftHand"; magVisible = appear; magPull = 1 - uIn * 0.3;
      magX = md[0] * (1 - uIn * 0.5);
      magY = md[1] * (1 - uIn * 0.2) + 0.0024 * ms.scaleFac;
      magZ = md[2] * (1 - uIn * 0.5);
      magRotX = (1 - uIn) * 0.35;
      lhMode = "pouch"; lhBlend = 1;
      lfMode = "mag"; lfBlend = 1; lfCloseT = seg(u, 0.35, 0.65);
    } else if (t < 0.72) {
      stage = "insert";
      cylSwingNorm = 1;
      const u = easeInOutCubic(seg(t, 0.48, 0.68));
      magAttach = t < commitNorm ? "leftHand" : "weapon";
      magVisible = t < commitNorm + 0.04;
      magPull = 1 - u;
      magX = (md[0] * 0.45) * (1 - u) - 0.0020 * ms.scaleFac * (1 - u);
      magY = 0.0032 * ms.scaleFac + (md[1] * 0.8 - 0.0032 * ms.scaleFac) * (1 - u);
      magZ = 0.0018 * ms.scaleFac + (md[2] * 0.4 - 0.0018 * ms.scaleFac) * (1 - u);
      lhMode = "magwell"; lhBlend = 1;
      lfMode = "mag"; lfBlend = 1;
    } else if (t < 0.78) {
      stage = "holdSeat";
      cylSwingNorm = 1; magVisible = false;
      lhMode = "magwell"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
    } else if (t < 0.88) {
      stage = "charge";
      const uShut = easeInQuad(seg(t, 0.79, 0.86));
      cylSwingNorm = 1 - uShut;
      cylSpinRad = uShut * 0.85;
      magVisible = false;
      lhMode = "chargeHandle"; lhBlend = 1;
      lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.83, 0.88)); lfCloseT = 0;
    } else {
      stage = "recover";
      cylSwingNorm = 0; magVisible = false;
      const uRet = easeInOutCubic(seg(t, 0.88, 0.96));
      const uClose = seg(t, 0.93, 1.0);
      lhMode = "chargeHandle"; lhBlend = 1 - uRet;
      lfMode = "open"; lfBlend = 1 - easeInOutCubic(uClose); lfCloseT = uClose;
    }

    return {
      active: true,
      progress: t,
      profile: "revolver",
      isEmpty: empty,
      stage,
      magCommitNorm: commitNorm,
      weaponPosOffset: { x: px, y: py, z: pz },
      weaponRotOffsetRad: { x: rx, y: ry, z: rz },
      magAttach,
      magPull,
      magOffsetM: { x: -magY * 16.5, y: magZ * 16.5, z: -magX * 16.5 },
      magRotRad: { x: magRotX, y: magRotY, z: magRotZ },
      magLocalOffset: { x: magX, y: magY, z: magZ },
      magLocalRotX: magRotX,
      magLocalRotY: magRotY,
      magLocalRotZ: magRotZ,
      magVisible,
      slideOffsetM: 0,
      chargePull: cylSwingNorm,
      boltLiftNorm: 0,
      cylSwingNorm,
      cylSpinRad,
      barrelBreakNorm: 0,
      leverTurnNorm: 0,
      pumpPullNorm: 0,
      hammerCockNorm: 0,
      leftHandMode: lhMode,
      leftHandBlend: lhBlend,
      leftFingerMode: lfMode,
      leftFingerBlend: lfBlend,
      leftFingerCloseT: lfCloseT,
      rightHandMode: "rest",
      rightHandBlend: 0,
      rightFingerMode: "shift",
      rightFingerBlend: 1,
      rightFingerShift: Math.max(-0.5, Math.min(0.85,
        (stage === "holdSeat" ? 0.50 : 0) +
        (stage === "holdCylinderOpen" ? -0.20 : 0) +
        (stage === "recover" ? 0.24 : 0) +
        Math.sin(t * Math.PI * 2) * 0.14
      )),
      shellIndex: 0,
      shellPhase: 0
    };
  }

  // Pump shotgun shell-by-shell reload (open pump on empty entry, feed 12ga shell(s), rack closed on exit)
  function sampleReloadShotgun(t, shellsToLoad, empty, commitNorm, ms) {
    const spec = WEAPON_RELOAD_SPECS.shotgun;
    const shells = Math.max(1, Math.round(shellsToLoad || 1));
    const enter = spec.shotgunEnterSec ?? 0.24;
    const perShell = spec.shotgunShellSec ?? 0.38;
    const exit = empty ? (spec.shotgunEmptyExitSec ?? 0.36) : (spec.shotgunTacticalExitSec ?? 0.18);
    const total = Math.max(0.1, enter + shells * perShell + exit);
    const eSh = enter / total;
    const xSh = exit / total;
    const bSh = Math.max(0.05, 1 - eSh - xSh);
    const cIn = easeInOutCubic(seg(t, 0, eSh));
    const cOut = easeInOutCubic(seg(t, 1 - xSh, 1));
    const cf = cIn * (1 - cOut);

    let magAttach = "hidden", magPull = 0, magVisible = false;
    let magX = 0, magY = 0, magZ = 0, magRotY = 0;
    let lhMode = "rest", lhBlend = 0, lfMode = "rest", lfBlend = 0, lfCloseT = 1;
    let shIdx = 0, shPhase = 0, kick = 0, chargePull = 0, pumpPullNorm = 0, stage = "enter";
    const md = ms.magDropRaw;

    if (t < eSh) {
      const enterU = seg(t, 0, eSh);
      lhMode = empty ? "chargeHandle" : "shellPort";
      lhBlend = easeInOutCubic(seg(enterU, 0, 0.72));
      lfMode = "open"; lfBlend = easeInOutCubic(seg(enterU, 0, 0.62));
      if (empty) {
        const uPump = easeInOutCubic(seg(enterU, 0.14, 0.74));
        pumpPullNorm = 0.85 * uPump;
        chargePull = 0.85 * uPump;
        stage = enterU > 0.76 ? "holdPumpOpen" : "enter";
      } else {
        stage = enterU > 0.74 ? "holdPort" : "enter";
      }
    } else if (t < 1 - xSh) {
      const bT = clamp01((t - eSh) / bSh);
      const exact = bT * shells;
      shIdx = Math.min(shells - 1, Math.floor(exact));
      shPhase = bT >= 1 ? 1 : exact - Math.floor(exact);
      lhMode = shPhase < 0.38 ? "pouch" : "shellPort";
      lhBlend = 1;
      magAttach = shPhase < 0.84 ? "leftHand" : "weapon";
      magVisible = shPhase >= 0.16 && shPhase < 0.90;
      const ins = easeInOutCubic(seg(shPhase, 0.34, 0.82));
      magPull = 1 - ins;
      magX = md[0] * (1 - ins); magY = md[1] * (1 - ins); magZ = md[2] * (1 - ins);
      magRotY = 0.25 * (1 - ins);
      lfMode = "mag"; lfBlend = 1; lfCloseT = seg(shPhase, 0.22, 0.44);
      kick = Math.sin(seg(shPhase, 0.76, 0.95) * Math.PI) * 0.015;
      stage = (shPhase >= 0.84 && shPhase < 0.96) ? "holdSeat" : "insertShell";
      if (empty) {
        // Hold pump open while loading first shell directly into chamber/ejection port
        const keep = 1 - easeInOutCubic(seg(shPhase, 0.72, 0.95));
        pumpPullNorm = shIdx === 0 ? 0.85 * keep : 0;
        chargePull = pumpPullNorm;
      }
    } else {
      const exU = seg(t, 1 - xSh, 1);
      if (empty) {
        stage = exU < 0.32 ? "charge" : exU < 0.48 ? "holdPumpOpen" : exU < 0.74 ? "charge" : "recover";
        lhMode = "chargeHandle";
        lhBlend = 1 - easeInOutCubic(seg(exU, 0.74, 1));
        const pBack = easeInOutCubic(seg(exU, 0.06, 0.32));
        const pFwd = easeInQuad(seg(exU, 0.48, 0.72));
        pumpPullNorm = pBack * (1 - pFwd); chargePull = pumpPullNorm;
        lfMode = exU < 0.70 ? "bolt" : "open";
        lfBlend = exU < 0.70 ? 1 : 1 - easeInOutCubic(seg(exU, 0.76, 1));
        lfCloseT = exU < 0.70 ? 1 : seg(exU, 0.76, 1);
      } else {
        stage = exU < 0.24 ? "holdSeat" : "recover";
        lhMode = "shellPort";
        lhBlend = 1 - easeInOutCubic(seg(exU, 0.22, 1));
        lfMode = "open"; lfBlend = 1 - easeInOutCubic(seg(exU, 0.28, 1));
        lfCloseT = seg(exU, 0.28, 1);
      }
    }

    const rfShift = Math.sin(clamp01(kick / 0.015) * Math.PI) * 0.65 + pumpPullNorm * 0.35;
    return {
      active: true,
      progress: t,
      profile: "shotgun",
      isEmpty: empty,
      stage,
      magCommitNorm: commitNorm,
      weaponPosOffset: { x: 0.022 * cf, y: -0.026 * cf + kick, z: 0.016 * cf + pumpPullNorm * 0.012 },
      weaponRotOffsetRad: { x: (12 * DEG_TO_RAD) * cf + pumpPullNorm * 0.03, y: 0.16 * cf, z: 0.38 * cf },
      magAttach,
      magPull,
      magOffsetM: { x: -magY * 16.5, y: magZ * 16.5, z: -magX * 16.5 },
      magRotRad: { x: 0, y: magRotY, z: 0 },
      magLocalOffset: { x: magX, y: magY, z: magZ },
      magLocalRotX: 0, magLocalRotY: magRotY, magLocalRotZ: 0,
      magVisible,
      slideOffsetM: chargePull * spec.chargeTravelM,
      chargePull,
      boltLiftNorm: 0, cylSwingNorm: 0, cylSpinRad: 0,
      barrelBreakNorm: 0, leverTurnNorm: 0, pumpPullNorm, hammerCockNorm: 0,
      leftHandMode: lhMode, leftHandBlend: lhBlend,
      leftFingerMode: lfMode, leftFingerBlend: lfBlend, leftFingerCloseT: lfCloseT,
      rightHandMode: "rest", rightHandBlend: 0,
      rightFingerMode: rfShift > 0.01 ? "shift" : "rest",
      rightFingerBlend: rfShift > 0.01 ? 1 : 0,
      rightFingerShift: rfShift,
      shellIndex: shIdx, shellPhase: shPhase
    };
  }

  // Break-action double-barrel sawed-off shotgun reload: lever twist, barrels swing down, twin shells insert, crisp flick shut
  function sampleReloadSawedOff(t, empty, commitNorm, ms) {
    const md = ms.magDropRaw;
    const cIn = easeInOutCubic(seg(t, 0, 0.15));
    const cOut = easeInOutCubic(seg(t, 0.86, 0.99));
    const cf = cIn * (1 - cOut);
    const snapFlick = Math.sin(seg(t, 0.78, 0.88) * Math.PI);
    const dumpBump = Math.sin(seg(t, 0.18, 0.30) * Math.PI);

    let px = 0.056 * cf;
    let py = -0.006 * cf - dumpBump * 0.010 + snapFlick * 0.016;
    let pz = -0.045 * cf;
    let rx = 0.14 * cf - dumpBump * 0.10 + snapFlick * 0.14;
    let ry = 0.28 * cf;
    let rz = 0.22 * cf;

    let barrelBreakNorm = 0, leverTurnNorm = 0;
    let magX = 0, magY = 0, magZ = 0, magVisible = false, magAttach = "hidden", magPull = 0;
    let lhMode = "rest", lhBlend = 0, lfMode = "rest", lfBlend = 0, lfCloseT = 1;
    let stage = "openBreech";

    if (t < 0.22) {
      stage = "openBreech";
      leverTurnNorm = Math.sin(seg(t, 0.02, 0.20) * Math.PI);
      barrelBreakNorm = easeInOutCubic(seg(t, 0.08, 0.22));
      lhMode = "chargeHandle"; lhBlend = easeInOutCubic(seg(t, 0.01, 0.14));
      lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.0, 0.12));
    } else if (t < 0.30) {
      stage = "holdBreechOpen";
      barrelBreakNorm = 1;
      lhMode = "chargeHandle"; lhBlend = 1;
      lfMode = "open"; lfBlend = 1; lfCloseT = 0;
    } else if (t < 0.50) {
      stage = "pouch";
      barrelBreakNorm = 1;
      const u = easeInOutCubic(seg(t, 0.30, 0.50));
      magAttach = "leftHand"; magVisible = u > 0.32;
      const uIn = seg(u, 0.32, 1.0);
      magPull = 1 - uIn * 0.25;
      magX = md[0] * (1 - uIn * 0.5); magY = md[1] * (1 - uIn * 0.5); magZ = md[2] * (1 - uIn * 0.5);
      lhMode = "pouch"; lhBlend = 1; lfMode = "mag"; lfBlend = 1; lfCloseT = seg(u, 0.32, 0.62);
    } else if (t < 0.72) {
      stage = "insertShell";
      barrelBreakNorm = 1;
      const u = easeInOutCubic(seg(t, 0.50, 0.70));
      magAttach = t < commitNorm ? "leftHand" : "weapon";
      magVisible = true;
      magPull = 1 - u;
      magX = (md[0] * 0.5) * (1 - u); magY = (md[1] * 0.5) * (1 - u); magZ = (md[2] * 0.5) * (1 - u);
      lhMode = "shellPort"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
    } else if (t < 0.78) {
      stage = "holdSeat";
      barrelBreakNorm = 1; magVisible = true; magAttach = "weapon";
      lhMode = "chargeHandle"; lhBlend = 1; lfMode = "mag"; lfBlend = 1;
    } else if (t < 0.87) {
      stage = "charge";
      const uShut = easeInQuad(seg(t, 0.78, 0.85));
      barrelBreakNorm = 1 - uShut;
      leverTurnNorm = Math.sin(seg(t, 0.82, 0.87) * Math.PI) * 0.45;
      magVisible = barrelBreakNorm > 0.08;
      lhMode = "chargeHandle"; lhBlend = 1;
      lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.81, 0.87)); lfCloseT = 0;
    } else {
      stage = "recover";
      barrelBreakNorm = 0; magVisible = false;
      const uRet = easeInOutCubic(seg(t, 0.87, 0.96));
      const uClose = seg(t, 0.92, 1.0);
      lhMode = "chargeHandle"; lhBlend = 1 - uRet;
      lfMode = "open"; lfBlend = 1 - easeInOutCubic(uClose); lfCloseT = uClose;
    }

    return {
      active: true,
      progress: t,
      profile: "shotgun",
      isEmpty: empty,
      stage,
      magCommitNorm: commitNorm,
      weaponPosOffset: { x: px, y: py, z: pz },
      weaponRotOffsetRad: { x: rx, y: ry, z: rz },
      magAttach, magPull,
      magOffsetM: { x: -magY * 16.5, y: magZ * 16.5, z: -magX * 16.5 },
      magRotRad: { x: 0, y: 0, z: 0 },
      magLocalOffset: { x: magX, y: magY, z: magZ },
      magLocalRotX: 0, magLocalRotY: 0, magLocalRotZ: 0,
      magVisible,
      slideOffsetM: 0, chargePull: 0,
      boltLiftNorm: 0, cylSwingNorm: 0, cylSpinRad: 0,
      barrelBreakNorm, leverTurnNorm, pumpPullNorm: 0, hammerCockNorm: 0,
      leftHandMode: lhMode, leftHandBlend: lhBlend,
      leftFingerMode: lfMode, leftFingerBlend: lfBlend, leftFingerCloseT: lfCloseT,
      rightHandMode: "rest", rightHandBlend: 0,
      rightFingerMode: "shift", rightFingerBlend: 1,
      rightFingerShift: Math.max(-0.5, Math.min(0.85,
        (stage === "holdSeat" ? 0.52 : 0) +
        (stage === "holdBreechOpen" ? -0.22 : 0) +
        (stage === "charge" ? 0.36 : 0) +
        Math.sin(t * Math.PI * 2) * 0.14
      )),
      shellIndex: t > 0.65 ? 1 : 0, shellPhase: t
    };
  }

  function sampleReload(weapon, progress, shellsToLoad = 1, profile, isEmpty = false, catalogId) {
    const prof = resolveReloadProfile(weapon, profile, null, catalogId);
    const spec = WEAPON_RELOAD_SPECS[prof] || WEAPON_RELOAD_SPECS.ar;
    const t = clamp01(progress);
    const empty = !!isEmpty;
    const commitNorm = getMagCommitNorm(prof, empty, catalogId);
    const ms = resolveSplitSpec(catalogId) || SPLIT_MODEL_SPECS[CATALOG_TO_MODEL[weapon] || "assault_rifle_2"] || SPLIT_MODEL_SPECS.assault_rifle_2;

    if (t <= 0 || t >= 1) {
      const r = makeIdleReload(prof, empty, commitNorm);
      r.progress = t;
      return r;
    }

    if (prof === "shotgun_break" || catalogId === "sg_sawed") {
      return sampleReloadSawedOff(t, empty, commitNorm, ms);
    }
    if (prof === "shotgun") {
      return sampleReloadShotgun(t, shellsToLoad, empty, commitNorm, ms);
    }
    if (prof === "revolver") {
      return sampleReloadRevolver(t, empty, commitNorm, ms);
    }
    if (prof === "pistol") {
      return sampleReloadPistol(t, empty, commitNorm, ms);
    }
    if (prof === "ar" && (!catalogId || catalogId === "ar_2" || catalogId === "ar_4")) {
      return sampleReloadAr2(t, empty, catalogId || "ar_2");
    }
    return sampleReloadBoxMag(prof, t, empty, commitNorm, ms);
  }

  // Keyframe-interpolated 9-beat AAA inspect sampler (4.2s @ 30fps = 126 frames)
  // Hits all aaa-gun-skills hand gates: >=8 crisp moves, 5-8 frame holds between fast moves,
  // >=400 deg/s whip turns, >=40cm left-hand travel, staggered finger close, right-hand grip flex,
  // and strict camera clearance (pz <= 0.032m, step <= 6cm/frame).
  function sampleTrack(keys, t) {
    if (!keys || !keys.length) return [0, 0, 0, 0, 0, 0];
    if (t <= keys[0][0]) return keys[0].slice(1);
    const last = keys[keys.length - 1];
    if (t >= last[0]) return last.slice(1);
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t >= a[0] && t <= b[0]) {
        const u = easeInOutCubic((t - a[0]) / Math.max(1e-6, b[0] - a[0]));
        const out = new Array(6);
        for (let k = 0; k < 6; k++) out[k] = a[k + 1] + (b[k + 1] - a[k + 1]) * u;
        return out;
      }
    }
    return last.slice(1);
  }

  function sampleInspect(profile, catalogId, progress) {
    const prof = resolveReloadProfile(null, profile, null, catalogId);
    const t = clamp01(progress);
    const spec = WEAPON_RELOAD_SPECS[prof] || WEAPON_RELOAD_SPECS.ar;
    if (t <= 0 || t >= 1) {
      const r = makeIdleReload(prof, false, 0.72);
      r.isInspect = true;
      r.progress = t;
      return r;
    }

    const isRevolver = prof === "revolver";
    const isBreak = prof === "shotgun_break" || catalogId === "sg_sawed";
    const isSniper = prof === "sniper";
    const isShotgunPump = prof === "shotgun" && !isBreak;
    const isPistol = prof === "pistol";

    // [tNorm, px(m), py(m), pz(m), rx(deg), ry(deg), rz(deg)]
    // Crisp whip moves separated by 5-7 frame nearly-still holds (~0.042-0.055 norm @ 4.2s)
    const portRz = isRevolver ? -26 : isBreak ? 22 : -29;
    const portRy = isRevolver ? -18 : -16;
    const keys = [
      // Beat 1: whip-present left side -> Hold
      [0.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0],
      [0.068, -0.020, -0.012,  0.012,  16.0,  22.0,  28.0],
      [0.118, -0.021, -0.012,  0.012,  16.6,  22.5,  28.6],
      // Beat 2: whip-roll to right ejection port -> Hold
      [0.192,  0.024, -0.028,  0.020, -16.0, portRy, portRz],
      [0.242,  0.024, -0.028,  0.021, -16.5, portRy, portRz - 0.6],
      // Beat 3: tilt upright to check chamber/control -> Hold while hand acts
      [0.312,  0.028, -0.036,  0.024,  15.0, portRy * 0.75, isBreak ? 20.0 : (isRevolver ? -22.0 : -21.0)],
      [0.372,  0.028, -0.036,  0.025,  15.4, portRy * 0.75, isBreak ? 20.0 : (isRevolver ? -22.0 : -21.0)],
      // Beat 4: bolt/slide pull recoil cant -> Hold open
      [0.440,  0.032, -0.044,  0.029,  10.0, -12.0, isBreak ? 24.0 : (isRevolver ? -25.0 : -24.0)],
      [0.502,  0.032, -0.044,  0.029,   9.6, -12.0, isBreak ? 24.0 : (isRevolver ? -25.0 : -24.0)],
      // Beat 5: crisp snap release bounce -> Hold
      [0.562,  0.016, -0.018,  0.015, -14.0,  10.0,  18.0],
      [0.614,  0.015, -0.017,  0.015, -14.4,  10.4,  18.4],
      // Beat 6: cant to inspect magwell & underside -> Hold
      [0.684, -0.014, -0.008,  0.010,  22.0,  20.0,  31.0],
      [0.736, -0.014, -0.008,  0.010,  22.5,  20.5,  31.5],
      // Beat 7: sharp tilt check opposite edge -> Hold
      [0.804,  0.014, -0.020,  0.014, -10.0,  -8.0, -15.0],
      [0.852,  0.013, -0.019,  0.013, -10.2,  -7.8, -14.6],
      // Beat 8: quick low flourish -> Hold
      [0.910,  0.004, -0.010,  0.005,   8.0,   5.0,   7.0],
      [0.946,  0.003, -0.009,  0.004,   7.6,   4.8,   6.5],
      // Beat 9: snap settle back to exact hip rest
      [1.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0]
    ];

    const pose = sampleTrack(keys, t);
    let px = pose[0], py = pose[1], pz = Math.min(pose[2], 0.032);
    let rx = pose[3] * DEG_TO_RAD, ry = pose[4] * DEG_TO_RAD, rz = pose[5] * DEG_TO_RAD;

    let chargePull = 0, boltLiftNorm = 0, cylSwingNorm = 0, cylSpinRad = 0;
    let barrelBreakNorm = 0, leverTurnNorm = 0, pumpPullNorm = 0, hammerCockNorm = 0;
    let lhMode = "rest", lhBlend = 0, rhMode = "rest", rhBlend = 0;
    let lfMode = "rest", lfBlend = 0, lfCloseT = 1, stage = "presentLeft";
    let rfMode = "shift", rfBlend = 1, rfShift = 0;

    if (t < 0.068) stage = "presentLeft";
    else if (t < 0.118) stage = "holdLeft";
    else if (t < 0.192) stage = "rollPort";
    else if (t < 0.242) stage = "holdPort";
    else if (t < 0.312) stage = "reachAction";
    else if (t < 0.372) stage = "holdAction";
    else if (t < 0.440) stage = "boltPull";
    else if (t < 0.502) stage = "holdBoltOpen";
    else if (t < 0.562) stage = "boltRelease";
    else if (t < 0.614) stage = "holdSettle";
    else if (t < 0.684) stage = "checkMagwell";
    else if (t < 0.736) stage = "holdMagwell";
    else if (t < 0.804) stage = "flipCheck";
    else if (t < 0.852) stage = "holdFlip";
    else if (t < 0.910) stage = "flourish";
    else if (t < 0.946) stage = "holdReturn";
    else stage = "returnHip";

    // Right-hand support fingers (middle/ring/pinky/thumb) gently flex during wrist whips & holds
    rfShift = Math.sin(seg(t, 0.06, 0.25) * Math.PI) * 0.85
            - Math.sin(seg(t, 0.30, 0.56) * Math.PI) * 0.55
            + Math.sin(seg(t, 0.60, 0.85) * Math.PI) * 0.75;

    // Mechanical control showcase + active hand IK
    if (t >= 0.26 && t < 0.58) {
      const uReach = easeInOutCubic(seg(t, 0.26, 0.34));
      const uPull = easeInOutCubic(seg(t, 0.375, 0.440));
      const uSnap = easeInQuad(seg(t, 0.502, 0.542));
      const uRel = easeInOutCubic(seg(t, 0.530, 0.580));
      const pull = t < 0.440 ? uPull : (t < 0.502 ? 1.0 : (1.0 - uSnap));
      const blend = t < 0.530 ? uReach : (1.0 - uRel);

      if (isRevolver) {
        lhMode = "chargeHandle"; lhBlend = blend;
        cylSwingNorm = pull;
        cylSpinRad = pull * 1.4 + (t >= 0.440 && t < 0.502 ? Math.sin(seg(t, 0.440, 0.502) * Math.PI * 2) * 1.15 : 0);
      } else if (isBreak) {
        lhMode = "chargeHandle"; lhBlend = blend;
        leverTurnNorm = Math.sin(seg(t, 0.34, 0.42) * Math.PI) * 0.65;
        barrelBreakNorm = pull * 0.88;
      } else if (isShotgunPump) {
        lhMode = "chargeHandle"; lhBlend = blend;
        pumpPullNorm = 0.88 * pull; chargePull = pumpPullNorm;
      } else if (isSniper) {
        rhMode = "boltHandle"; rhBlend = blend;
        boltLiftNorm = t < 0.502 ? easeInOutCubic(seg(t, 0.34, 0.39)) : (1 - easeInOutCubic(seg(t, 0.525, 0.560)));
        chargePull = 0.88 * (t < 0.440 ? easeInOutCubic(seg(t, 0.385, 0.440)) : (t < 0.502 ? 1 : (1 - easeInQuad(seg(t, 0.502, 0.536)))));
      } else {
        lhMode = isPistol ? "slideRack" : "chargeHandle"; lhBlend = blend;
        chargePull = 0.90 * pull;
      }

      if (!isSniper) {
        if (t < 0.34) { lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.27, 0.33)); lfCloseT = 0; }
        else if (t < 0.502) { lfMode = "bolt"; lfBlend = 1; lfCloseT = seg(t, 0.34, 0.378); }
        else if (t < 0.545) { lfMode = "open"; lfBlend = easeInOutCubic(seg(t, 0.502, 0.535)); lfCloseT = 0; }
        else { const uCl = seg(t, 0.545, 0.580); lfMode = "open"; lfBlend = 1 - easeInOutCubic(uCl); lfCloseT = uCl; }
      }
    } else if (t >= 0.63 && t < 0.80) {
      // Second left-hand beat: check/pat magwell or cylinder frame so left-hand travel easily exceeds 40 cm
      const uIn = easeInOutCubic(seg(t, 0.63, 0.69));
      const uOut = easeInOutCubic(seg(t, 0.74, 0.80));
      lhMode = isRevolver ? "chargeHandle" : "magwell";
      lhBlend = uIn * (1 - uOut) * (isRevolver ? 0.85 : 0.92);
      if (isRevolver) hammerCockNorm = Math.sin(seg(t, 0.68, 0.74) * Math.PI) * 0.5;
      if (t < 0.69) { lfMode = "open"; lfBlend = uIn; lfCloseT = 0; }
      else if (t < 0.74) { lfMode = "mag"; lfBlend = 1; lfCloseT = seg(t, 0.69, 0.725); }
      else { const uCl = seg(t, 0.74, 0.80); lfMode = "open"; lfBlend = 1 - easeInOutCubic(uCl); lfCloseT = uCl; }
    }

    // Snap bump on bolt/slide/cylinder release
    if (t >= 0.530 && t <= 0.568) {
      const bump = Math.sin(seg(t, 0.530, 0.568) * Math.PI) * 0.011;
      py += bump;
      rx += bump * 1.3;
    }

    return {
      active: true,
      progress: t,
      profile: prof,
      isAk: catalogId === "ar_2" || catalogId === "ar_4",
      isInspect: true,
      stage,
      weaponPosOffset: { x: px, y: py, z: Math.min(pz, 0.032) },
      weaponRotOffsetRad: { x: rx, y: ry, z: rz },
      magAttach: "weapon",
      magPull: 0,
      magOffsetM: { x: 0, y: 0, z: 0 },
      magRotRad: { x: 0, y: 0, z: 0 },
      magVisible: true,
      slideOffsetM: chargePull * spec.chargeTravelM,
      chargePull,
      boltLiftNorm,
      cylSwingNorm,
      cylSpinRad,
      barrelBreakNorm,
      leverTurnNorm,
      pumpPullNorm,
      hammerCockNorm,
      leftHandMode: lhMode,
      leftHandBlend: lhBlend,
      leftFingerMode: lfMode,
      leftFingerBlend: lfBlend,
      leftFingerCloseT: lfCloseT,
      rightHandMode: rhMode,
      rightHandBlend: rhBlend,
      rightFingerMode: rfMode,
      rightFingerBlend: rfBlend,
      rightFingerShift: rfShift
    };
  }
  function sampleInspectAr2(progress) {
    return sampleInspect("ar", "ar_2", progress);
  }

  // Active first-person draw action (runs during swap riseIn):
  // Left hand enters from bottom-left, performs a crisp left-side control check/tap/rack while weapon rises,
  // opens & stagger-closes fingers last, and settles cleanly to exact zero rest pose.
  function sampleDrawAction(profile, catalogId, riseProgress, isEmpty = false) {
    const prof = resolveReloadProfile(null, profile, null, catalogId);
    const u = clamp01(riseProgress);
    const spec = WEAPON_RELOAD_SPECS[prof] || WEAPON_RELOAD_SPECS.ar;
    if (u <= 0 || u >= 1) {
      const r = makeIdleReload(prof, !!isEmpty, 0.72);
      r.isDraw = true;
      r.progress = u;
      return r;
    }

    const isRevolver = prof === "revolver";
    const isBreak = prof === "shotgun_break" || catalogId === "sg_sawed";
    const isSniper = prof === "sniper";
    const isShotgunPump = prof === "shotgun" && !isBreak;
    const isPistol = prof === "pistol";

    let chargePull = 0, boltLiftNorm = 0, cylSwingNorm = 0, cylSpinRad = 0;
    let barrelBreakNorm = 0, leverTurnNorm = 0, pumpPullNorm = 0, hammerCockNorm = 0;
    let lhMode = "rest", lhBlend = 0, lfMode = "rest", lfBlend = 0, lfCloseT = 1;
    let stage = "drawRise";

    // Left hand comes in from left-bottom -> contacts left-side control -> crisp short pull/tap -> stagger-close back to rest grip
    const inEnv = easeInOutCubic(seg(u, 0.08, 0.36));
    const outEnv = easeInOutCubic(seg(u, 0.68, 0.96));
    lhBlend = inEnv * (1 - outEnv);
    const actPull = easeInOutCubic(seg(u, 0.34, 0.54)) * (1 - easeInQuad(seg(u, 0.58, 0.72)));

    if (isRevolver) {
      lhMode = "chargeHandle";
      cylSwingNorm = 0.28 * (1 - easeInQuad(seg(u, 0.22, 0.50)));
      cylSpinRad = seg(u, 0.12, 0.54) * 1.05;
      hammerCockNorm = 0;
      stage = u < 0.34 ? "drawCylinder" : (u < 0.58 ? "drawFlickShut" : "drawSettle");
    } else if (isBreak) {
      lhMode = "chargeHandle";
      barrelBreakNorm = 0.26 * (1 - easeInQuad(seg(u, 0.20, 0.52)));
      leverTurnNorm = Math.sin(seg(u, 0.40, 0.62) * Math.PI) * 0.38;
      stage = u < 0.36 ? "drawCloseBreech" : "drawSettle";
    } else if (isShotgunPump) {
      lhMode = "chargeHandle";
      pumpPullNorm = (isEmpty ? 0.55 : 0.38) * actPull;
      chargePull = pumpPullNorm;
      stage = u < 0.34 ? "drawReachPump" : (u < 0.62 ? "drawPumpCheck" : "drawSettle");
    } else if (isSniper) {
      lhMode = "magwell";
      boltLiftNorm = 0;
      stage = u < 0.34 ? "drawReachMag" : (u < 0.62 ? "drawTapMag" : "drawSettle");
    } else {
      lhMode = isPistol ? "slideRack" : "chargeHandle";
      chargePull = (isEmpty ? 0.72 : 0.44) * actPull;
      stage = u < 0.34 ? "drawReachCharge" : (u < 0.62 ? "drawPressCheck" : "drawSettle");
    }

    if (u < 0.34) {
      lfMode = "open"; lfBlend = easeInOutCubic(seg(u, 0.04, 0.28)); lfCloseT = 0;
    } else if (u < 0.68) {
      lfMode = "bolt"; lfBlend = 1; lfCloseT = seg(u, 0.34, 0.50);
    } else {
      const uCl = seg(u, 0.68, 1.0);
      lfMode = "open"; lfBlend = 1 - easeInOutCubic(uCl); lfCloseT = uCl;
    }

    const cantEnv = Math.sin(u * Math.PI) * (1 - u * 0.25);
    const magTapY = isSniper ? actPull * 0.004 : 0;
    return {
      active: true,
      progress: u,
      profile: prof,
      isDraw: true,
      isEmpty: !!isEmpty,
      stage,
      weaponPosOffset: { x: 0.008 * cantEnv, y: 0.006 * actPull, z: 0.008 * actPull },
      weaponRotOffsetRad: { x: 0.05 * cantEnv, y: -0.06 * cantEnv, z: (isRevolver ? -0.14 : -0.12) * cantEnv },
      magAttach: "weapon",
      magPull: 0,
      magOffsetM: { x: 0, y: magTapY, z: 0 },
      magLocalOffset: { x: 0, y: 0, z: magTapY / 16.5 },
      magRotRad: { x: 0, y: 0, z: 0 },
      magVisible: true,
      slideOffsetM: chargePull * spec.chargeTravelM,
      chargePull,
      boltLiftNorm,
      cylSwingNorm,
      cylSpinRad,
      barrelBreakNorm,
      leverTurnNorm,
      pumpPullNorm,
      hammerCockNorm,
      leftHandMode: lhMode,
      leftHandBlend: lhBlend,
      leftFingerMode: lfMode,
      leftFingerBlend: lfBlend,
      leftFingerCloseT: lfCloseT,
      rightHandMode: "rest",
      rightHandBlend: 0,
      rightFingerMode: "shift",
      rightFingerBlend: 1,
      rightFingerShift: Math.sin(u * Math.PI) * 0.45
    };
  }

  function collectReloadSoundCues(prevProgress, nextProgress, profile, isEmpty, shellsToLoad = 1, prevShellsInserted = 0, nextShellsInserted = 0) {
    const cues = [];
    const p0 = clamp01(prevProgress);
    const p1 = clamp01(nextProgress);
    if (p1 <= p0) return cues;
    const prof = resolveReloadProfile(void 0, profile, profile);
    const crossed = (threshold) => p0 < threshold && p1 >= threshold;
    if (prof === "shotgun_break") {
      if (crossed(0.06)) cues.push("pump_open");
      if (crossed(0.55) || nextShellsInserted > prevShellsInserted) cues.push("shell_insert");
      if (crossed(0.83)) cues.push("pump_close");
      return cues;
    }
    if (prof === "shotgun") {
      const shells = Math.max(1, Math.round(shellsToLoad || 1));
      const spec2 = WEAPON_RELOAD_SPECS.shotgun;
      const enter = spec2.shotgunEnterSec ?? 0.24;
      const perShell = spec2.shotgunShellSec ?? 0.38;
      const exit = isEmpty ? spec2.shotgunEmptyExitSec ?? 0.36 : spec2.shotgunTacticalExitSec ?? 0.18;
      const total = Math.max(0.1, enter + shells * perShell + exit);
      const enterShare = enter / total;
      const exitShare = exit / total;
      if (isEmpty && crossed(enterShare * 0.22)) {
        cues.push("pump_open");
      }
      const addedShells = Math.max(0, nextShellsInserted - prevShellsInserted);
      for (let i = 0; i < addedShells; i++) {
        cues.push("shell_insert");
      }
      if (isEmpty && crossed(1 - exitShare * 0.72)) {
        cues.push("pump_close");
      }
      return cues;
    }
    if (prof === "revolver") {
      if (crossed(0.06)) cues.push("charge_pull");
      if (crossed(0.22)) cues.push("mag_out");
      if (crossed(0.68)) cues.push("mag_in");
      if (crossed(0.82)) cues.push("charge_release");
      return cues;
    }
    const commitThreshold = getMagCommitNorm(prof, isEmpty);
    if (!isEmpty) {
      if (crossed(0.14)) cues.push("mag_out");
      if (crossed(commitThreshold)) cues.push("mag_in");
      return cues;
    }
    const spec = WEAPON_RELOAD_SPECS[prof] || WEAPON_RELOAD_SPECS.ar;
    if (crossed(0.11)) cues.push("mag_out");
    if (crossed(commitThreshold)) cues.push("mag_in");
    if (spec.isSlideLockPistol) {
      if (crossed(0.74)) cues.push("slide_back");
      if (crossed(0.85)) cues.push("slide_forward");
    } else {
      if (crossed(0.74)) cues.push("charge_pull");
      if (crossed(0.88)) cues.push("charge_release");
    }
    return cues;
  }

  function beginSwapState(fromWeapon, toWeapon, wasReloading, opts) {
    const o = opts || {};
    const dOut = typeof o.holsterSec === "number" ? Math.max(0.01, o.holsterSec) : SWAP_HOLSTER_SEC;
    const rIn = typeof o.equipSec === "number" ? Math.max(0.01, o.equipSec) : SWAP_EQUIP_SEC;
    const depth = Math.max(0.32, o.depthM ?? SWAP_DROP_DEPTH_M);
    const prev = o.currentState;
    const fromSlot = o.fromSlot || fromWeapon;
    const toSlot = o.toSlot || toWeapon;
    if (prev && prev.active) {
      if (prev.phase === "dropOut") {
        if (toWeapon === prev.visibleWeapon || toSlot === prev.visibleSlot) {
          const df = clamp01(-prev.yOffsetM / depth);
          const startEl = rIn * (1 - df);
          return {
            active: true,
            fromWeapon: prev.visibleWeapon,
            toWeapon,
            fromSlot: prev.visibleSlot,
            toSlot,
            visibleSlot: prev.visibleSlot,
            visibleWeapon: prev.visibleWeapon,
            elapsedSec: dOut + startEl,
            durationSec: dOut + rIn,
            dropOutSec: dOut,
            riseInSec: rIn,
            canceledReload: Boolean(prev.canceledReload || wasReloading),
            phase: "riseIn",
            progress: (dOut + startEl) / (dOut + rIn),
            yOffsetM: prev.yOffsetM,
            pitchOffsetRad: prev.pitchOffsetRad,
            rollOffsetRad: prev.rollOffsetRad,
            quickMeleeReturnSlot: o.quickMeleeReturnSlot ?? null
          };
        }
        const uKeep = prev.dropOutSec > 0 ? clamp01(prev.elapsedSec / prev.dropOutSec) : 0;
        return {
          active: true,
          fromWeapon: prev.visibleWeapon,
          toWeapon,
          fromSlot: prev.visibleSlot,
          toSlot,
          visibleSlot: prev.visibleSlot,
          visibleWeapon: prev.visibleWeapon,
          elapsedSec: uKeep * dOut,
          durationSec: dOut + rIn,
          dropOutSec: dOut,
          riseInSec: rIn,
          canceledReload: Boolean(prev.canceledReload || wasReloading),
          phase: "dropOut",
          progress: uKeep * dOut / (dOut + rIn),
          yOffsetM: prev.yOffsetM,
          pitchOffsetRad: prev.pitchOffsetRad,
          rollOffsetRad: prev.rollOffsetRad,
          quickMeleeReturnSlot: o.quickMeleeReturnSlot ?? null
        };
      } else {
        const df2 = clamp01(-prev.yOffsetM / depth);
        const startEl2 = dOut * df2;
        return {
          active: true,
          fromWeapon: prev.visibleWeapon,
          toWeapon,
          fromSlot: prev.visibleSlot,
          toSlot,
          visibleSlot: prev.visibleSlot,
          visibleWeapon: prev.visibleWeapon,
          elapsedSec: startEl2,
          durationSec: dOut + rIn,
          dropOutSec: dOut,
          riseInSec: rIn,
          canceledReload: Boolean(prev.canceledReload || wasReloading),
          phase: "dropOut",
          progress: startEl2 / (dOut + rIn),
          yOffsetM: prev.yOffsetM,
          pitchOffsetRad: prev.pitchOffsetRad,
          rollOffsetRad: prev.rollOffsetRad,
          quickMeleeReturnSlot: o.quickMeleeReturnSlot ?? null
        };
      }
    }
    return {
      active: true,
      fromWeapon,
      toWeapon,
      fromSlot,
      toSlot,
      visibleSlot: fromSlot,
      visibleWeapon: fromWeapon,
      elapsedSec: 0,
      durationSec: dOut + rIn,
      dropOutSec: dOut,
      riseInSec: rIn,
      canceledReload: !!wasReloading,
      phase: "dropOut",
      progress: 0,
      yOffsetM: 0,
      pitchOffsetRad: 0,
      rollOffsetRad: 0,
      quickMeleeReturnSlot: o.quickMeleeReturnSlot ?? null
    };
  }
  function stepSwapState(st, dtSec, overshoot = SWAP_OVERSHOOT, depthM = SWAP_DROP_DEPTH_M) {
    if (!st || !st.active) return st;
    const dt = Math.max(0, dtSec || 0);
    const next = Math.min(st.durationSec, st.elapsedSec + dt);
    const prog = st.durationSec > 0 ? clamp01(next / st.durationSec) : 1;
    const depth = Math.max(0.32, depthM);
    st.elapsedSec = next;
    st.progress = prog;
    if (next < st.dropOutSec) {
      const u = st.dropOutSec > 0 ? clamp01(next / st.dropOutSec) : 1;
      const drop = easeInQuad(u);
      st.phase = "dropOut";
      st.visibleWeapon = st.fromWeapon;
      if (st.fromSlot) st.visibleSlot = st.fromSlot;
      st.yOffsetM = -depth * drop;
      st.pitchOffsetRad = -0.62 * drop;
      st.rollOffsetRad = -0.18 * drop;
      return st;
    }
    const rEl = next - st.dropOutSec;
    const u2 = st.riseInSec > 0 ? clamp01(rEl / st.riseInSec) : 1;
    const isHeavy = st.toWeapon === "ar" || st.toWeapon === "shotgun" || st.toWeapon === "sniper" || st.toSlot === "primary";
    const effOvershoot = isHeavy ? Math.max(overshoot, 1.92) : Math.max(overshoot, 1.72);
    const eased = easeOutBack(u2, effOvershoot);
    const done = next >= st.durationSec;
    st.active = !done;
    st.phase = done ? "idle" : "riseIn";
    st.visibleWeapon = st.toWeapon;
    if (st.toSlot) st.visibleSlot = st.toSlot;
    if (done) {
      st.progress = 1;
      st.yOffsetM = 0;
      st.pitchOffsetRad = 0;
      st.rollOffsetRad = 0;
    } else {
      st.yOffsetM = -depth * (1 - eased);
      st.pitchOffsetRad = (isHeavy ? -0.44 : -0.36) * (1 - eased);
      st.rollOffsetRad = (isHeavy ? 0.17 : 0.14) * (1 - eased);
    }
    return st;
  }

  function sampleKnifeSwing(variant, progress) {
    const t = clamp01(progress);
    const v = variant === "slash_rl" ? "slash_rl" : variant === "stab" ? "stab" : "slash_lr";
    if (t <= 0 || t >= 1) {
      return { active: false, variant: v, progress: t, posX: 0, posY: 0, posZ: 0, rotX: 0, rotY: 0, rotZ: 0 };
    }
    if (v === "stab") {
      const wind2 = easeInOutCubic(seg(t, 0, 0.24));
      const thrust = easeOutBack(seg(t, 0.24, 0.48), 1.25);
      const recover2 = easeInOutCubic(seg(t, 0.48, 1));
      const lunge = thrust * (1 - recover2);
      const pull = wind2 * (1 - thrust);
      return {
        active: true, variant: "stab", progress: t,
        posX: -0.05 * lunge, posY: -0.02 * pull + 0.045 * lunge, posZ: 0.06 * pull - 0.26 * lunge,
        rotX: -0.25 * pull + 0.32 * lunge, rotY: 0.16 * lunge, rotZ: 0.22 * pull - 0.48 * lunge
      };
    }
    const dir = v === "slash_rl" ? -1 : 1;
    const wind = easeInOutCubic(seg(t, 0, 0.22));
    const slash = easeInOutCubic(seg(t, 0.22, 0.56));
    const recover = easeInOutCubic(seg(t, 0.56, 1));
    const env = (wind * 0.35 + slash * 0.65) * (1 - recover);
    const sweep = (-0.35 + 1.35 * slash) * (1 - recover);
    return {
      active: true, variant: v, progress: t,
      posX: dir * (0.09 * wind * (1 - slash) - 0.28 * sweep),
      posY: 0.08 * wind * (1 - slash) - 0.04 * sweep,
      posZ: -0.18 * env,
      rotX: -0.35 * wind * (1 - slash) - 0.55 * sweep,
      rotY: dir * (-0.42 * wind * (1 - slash) + 1.15 * sweep),
      rotZ: dir * (0.65 * wind * (1 - slash) - 1.35 * sweep)
    };
  }

  // src/game/weaponAnimationsRuntime.ts (Audio synthesis for mechanical cues)
  var _noiseBuf = null;
  function ensureNoiseBuffer(ctx) {
    if (_noiseBuf && _noiseBuf.sampleRate === ctx.sampleRate) return _noiseBuf;
    const len = Math.floor(ctx.sampleRate * 0.35);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    _noiseBuf = buf;
    return buf;
  }
  function playTone(ctx, out, type, f0, f1, t0, dur, gainVal) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, f0), t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.linearRampToValueAtTime(gainVal, t0 + 4e-3);
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
    o.connect(g); g.connect(out);
    o.start(t0); o.stop(t0 + dur + 0.01);
  }
  function playNoise(ctx, out, filterType, freq, q, t0, dur, gainVal) {
    const src = ctx.createBufferSource();
    src.buffer = ensureNoiseBuffer(ctx);
    const flt = ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(freq, t0);
    flt.Q.setValueAtTime(q || 1.5, t0);
    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.linearRampToValueAtTime(gainVal, t0 + 5e-3);
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(out);
    src.start(t0); src.stop(t0 + dur + 0.02);
  }
  function recordCueLog(kind, cue, weaponClass, catalogId) {
    const g = globalThis;
    const rec = {
      kind, cue, weaponClass: weaponClass || "ar", catalogId: catalogId || "",
      atMs: Math.round(typeof performance !== "undefined" ? performance.now() : Date.now())
    };
    if (!Array.isArray(g.__WEAPON_ANIM_SOUND_LOG__)) g.__WEAPON_ANIM_SOUND_LOG__ = [];
    g.__WEAPON_ANIM_SOUND_LOG__.push(rec);
    if (g.__WEAPON_ANIM_SOUND_LOG__.length > 80) g.__WEAPON_ANIM_SOUND_LOG__.shift();
  }
  function playReloadMoment(audioHost, cue, weaponClass, catalogId) {
    recordCueLog("reload", cue, weaponClass || "ar", catalogId || "");
    if (!audioHost || audioHost.muted) return false;
    const ctx = audioHost.ensureContext ? audioHost.ensureContext() : null;
    if (!ctx) return false;
    const out = audioHost.weaponAudio && audioHost.weaponAudio.getFeedbackOutputNode && audioHost.weaponAudio.getFeedbackOutputNode(ctx) || ctx.destination;
    const t = ctx.currentTime;
    const heavy = weaponClass === "lmg" || weaponClass === "sniper" || weaponClass === "shotgun" ? 0.78 : weaponClass === "pistol" || weaponClass === "smg" ? 1.18 : 1;
    if (cue === "mag_out") {
      playTone(ctx, out, "triangle", 1450 * heavy, 680 * heavy, t, 0.032, 0.13);
      playNoise(ctx, out, "bandpass", 1300 * heavy, 2.2, t + 0.01, 0.085, 0.11);
    } else if (cue === "mag_in") {
      playTone(ctx, out, "sine", 230 * heavy, 92 * heavy, t, 0.055, 0.22);
      playTone(ctx, out, "square", 1950 * heavy, 1180 * heavy, t + 0.018, 0.03, 0.09);
      playNoise(ctx, out, "bandpass", 900, 1.6, t, 0.05, 0.12);
    } else if (cue === "charge_pull" || cue === "slide_back") {
      playTone(ctx, out, "sawtooth", 720 * heavy, 1180 * heavy, t, 0.055, 0.08);
      playNoise(ctx, out, "bandpass", 2200 * heavy, 2.4, t, 0.07, 0.13);
    } else if (cue === "charge_release" || cue === "slide_forward") {
      playTone(ctx, out, "triangle", 380 * heavy, 115 * heavy, t, 0.055, 0.22);
      playTone(ctx, out, "sine", 2550 * heavy, 1480 * heavy, t + 8e-3, 0.035, 0.1);
      playNoise(ctx, out, "highpass", 1800, 1.4, t, 0.045, 0.12);
    } else if (cue === "shell_insert") {
      playTone(ctx, out, "triangle", 1280, 760, t, 0.038, 0.16);
      playTone(ctx, out, "sine", 280, 120, t + 0.012, 0.042, 0.15);
      playNoise(ctx, out, "bandpass", 2600, 2.5, t, 0.035, 0.09);
    } else if (cue === "pump_open") {
      playNoise(ctx, out, "bandpass", 1100, 1.8, t, 0.075, 0.15);
      playTone(ctx, out, "triangle", 520, 280, t, 0.05, 0.13);
    } else if (cue === "pump_close") {
      playNoise(ctx, out, "bandpass", 1450, 2, t, 0.07, 0.17);
      playTone(ctx, out, "triangle", 420, 145, t + 0.01, 0.06, 0.2);
    }
    return true;
  }
  function playSwapMoment(audioHost, phase, weaponClass, catalogId) {
    recordCueLog("swap", phase, weaponClass || "ar", catalogId || "");
    if (!audioHost || audioHost.muted) return false;
    const ctx = audioHost.ensureContext ? audioHost.ensureContext() : null;
    if (!ctx) return false;
    const out = audioHost.weaponAudio && audioHost.weaponAudio.getFeedbackOutputNode && audioHost.weaponAudio.getFeedbackOutputNode(ctx) || ctx.destination;
    const t = ctx.currentTime;
    if (phase === "holster") {
      playNoise(ctx, out, "lowpass", 950, 1.2, t, 0.09, 0.11);
      playTone(ctx, out, "sine", 280, 120, t, 0.06, 0.09);
    } else {
      playNoise(ctx, out, "bandpass", 1750, 1.7, t, 0.06, 0.1);
      playTone(ctx, out, "triangle", 520, 920, t + 0.01, 0.045, 0.1);
    }
    return true;
  }
  function playKnifeSwingSound(audioHost, variant, catalogId) {
    recordCueLog("knife", String(variant || "slash_lr"), "knife", catalogId || "knife_std");
    if (!audioHost || audioHost.muted) return false;
    const ctx = audioHost.ensureContext ? audioHost.ensureContext() : null;
    if (!ctx) return false;
    const out = audioHost.weaponAudio && audioHost.weaponAudio.getFeedbackOutputNode && audioHost.weaponAudio.getFeedbackOutputNode(ctx) || ctx.destination;
    const t = ctx.currentTime;
    const baseFreq = variant === "stab" ? 1150 : 840;
    playNoise(ctx, out, "bandpass", baseFreq, 1.3, t, 0.14, 0.18);
    playTone(ctx, out, "sine", baseFreq * 0.7, 210, t + 0.01, 0.11, 0.09);
    return true;
  }

  var _v0 = null, _v1 = null, _v2 = null, _v3 = null, _v4 = null, _v5 = null;
  var _q0 = null, _q1 = null, _q2 = null, _q3 = null;
  function initMath(T) {
    if (_v0) return true;
    if (!T || !T.Vector3 || !T.Quaternion) return false;
    _v0 = new T.Vector3(); _v1 = new T.Vector3(); _v2 = new T.Vector3();
    _v3 = new T.Vector3(); _v4 = new T.Vector3(); _v5 = new T.Vector3();
    _q0 = new T.Quaternion(); _q1 = new T.Quaternion(); _q2 = new T.Quaternion(); _q3 = new T.Quaternion();
    return true;
  }
  function toRawSocket(pos, cs) {
    const s = Math.max(0.01, Number(cs) || 0.16);
    if (!pos || pos.length < 3) return [0, 0, 0];
    return [-Number(pos[2] || 0) / s, Number(pos[1] || 0) / s, Number(pos[0] || 0) / s];
  }
  function buildPartsForEntry(vm, entry, T) {
    if (!vm || !vm.fppWeaponWrapper || !entry || !T || !T.Group || !T.Mesh || !T.BoxGeometry) return null;
    const cache = vm._weaponAnimPartsCache || (vm._weaponAnimPartsCache = new Map());
    const key = String(entry.id || entry.file || "gun");
    if (cache.has(key)) return cache.get(key);
    const cs = Number(entry.scale) || 0.16;
    const root = new T.Group();
    root.name = `vmAnimParts_${key}`;
    const magBodyMat = new T.MeshStandardMaterial({ color: entry.magColor || "#1e242d", roughness: 0.54, metalness: 0.28, flatShading: true });
    const brassMat = new T.MeshStandardMaterial({ color: 14198862, roughness: 0.28, metalness: 0.86, flatShading: true });
    const steelMat = new T.MeshStandardMaterial({ color: 10400457, roughness: 0.26, metalness: 0.88, flatShading: true });
    const shellRedMat = new T.MeshStandardMaterial({ color: 13183530, roughness: 0.42, metalness: 0.15, flatShading: true });
    const magAnchor = new T.Group();
    const mRaw = entry.sockets && entry.sockets.mag && entry.sockets.mag.pos ? toRawSocket(entry.sockets.mag.pos, cs) : [0.85, -0.25, 0];
    magAnchor.position.set(mRaw[0], mRaw[1], mRaw[2]);
    const dims = entry.magDims || [0.025, 0.115, 0.052];
    const rw = Math.max(0.1, (dims[2] || 0.052) / cs);
    const rh = Math.max(0.22, (dims[1] || 0.115) / cs);
    const rd = Math.max(0.08, (dims[0] || 0.025) / cs);
    const magGroup = new T.Group();
    const magMesh = new T.Mesh(new T.BoxGeometry(rw, rh, rd), magBodyMat);
    magMesh.castShadow = false; magMesh.receiveShadow = false; magMesh.frustumCulled = false;
    magGroup.add(magMesh);
    const magTip = new T.Mesh(new T.BoxGeometry(rw * 0.86, rh * 0.14, rd * 0.82), brassMat);
    magTip.position.y = rh * 0.48; magTip.frustumCulled = false;
    magGroup.add(magTip);
    const magHandGrip = new T.Object3D();
    magHandGrip.position.set(0, -rh * 0.18, -rd * 0.42);
    magGroup.add(magHandGrip);
    magGroup.visible = false;
    magAnchor.add(magGroup);
    root.add(magAnchor);
    const chgAnchor = new T.Group();
    const chg = entry.sockets && entry.sockets.charge || { pos: [0, 0.09, -0.12], travel: [0, 0, 0.05] };
    const cRaw = toRawSocket(chg.pos, cs);
    const tRaw = toRawSocket(chg.travel, cs);
    chgAnchor.position.set(cRaw[0], cRaw[1], cRaw[2]);
    const isPistolSlide = entry.reloadProfile === "pistol" || entry.class === "pistol";
    const isShotgun = entry.reloadProfile === "shotgun" || entry.class === "shotgun";
    const chgMesh = isPistolSlide ? new T.Mesh(new T.BoxGeometry(0.95, 0.14, 0.18), steelMat) : new T.Mesh(new T.BoxGeometry(0.18, 0.11, 0.22), steelMat);
    chgMesh.castShadow = false; chgMesh.receiveShadow = false; chgMesh.frustumCulled = false;
    if (isShotgun) chgMesh.visible = false;
    const chgHandGrip = new T.Object3D();
    chgHandGrip.position.set(isPistolSlide ? -0.1 : -0.05, isPistolSlide ? -0.18 : -0.22, isPistolSlide ? -0.16 : -0.18);
    chgMesh.add(chgHandGrip);
    chgAnchor.add(chgMesh);
    root.add(chgAnchor);
    const shellGroup = new T.Group();
    const hull = new T.Mesh(new T.CylinderGeometry(0.068, 0.068, 0.42, 8), shellRedMat);
    hull.rotation.z = Math.PI * 0.5; hull.frustumCulled = false;
    const rim = new T.Mesh(new T.CylinderGeometry(0.073, 0.073, 0.12, 8), brassMat);
    rim.rotation.z = Math.PI * 0.5; rim.position.x = -0.16; rim.frustumCulled = false;
    shellGroup.add(hull); shellGroup.add(rim); shellGroup.visible = false;
    magAnchor.add(shellGroup);
    const bundle = {
      key, cs, root, magAnchor, magGroup, magHandGrip, chgAnchor, chgMesh, chgHandGrip,
      chgTravelRaw: tRaw, shellGroup, isPistolSlide, isShotgun
    };
    cache.set(key, bundle);
    return bundle;
  }

  var LEFT_FINGER_CHAINS = [
    ["DEF-f_pinky01L", "DEF-f_pinky02L", "DEF-f_pinky03L"],
    ["DEF-f_ring01L", "DEF-f_ring02L", "DEF-f_ring03L"],
    ["DEF-f_middle01L", "DEF-f_middle02L", "DEF-f_middle03L"],
    ["DEF-f_index01L", "DEF-f_index02L", "DEF-f_index03L"],
    ["DEF-thumb01L", "DEF-thumb02L", "DEF-thumb03L"]
  ];
  var RIGHT_INDEX_CHAIN = ["DEF-f_index01R", "DEF-f_index02R", "DEF-f_index03R"];
  var RIGHT_GRIP_FINGER_CHAINS = [
    ["DEF-f_pinky01R", "DEF-f_pinky02R", "DEF-f_pinky03R"],
    ["DEF-f_ring01R", "DEF-f_ring02R", "DEF-f_ring03R"],
    ["DEF-f_middle01R", "DEF-f_middle02R", "DEF-f_middle03R"],
    ["DEF-thumb01R", "DEF-thumb02R", "DEF-thumb03R"]
  ];
  var _fAxisX = null, _fAxisY = null, _fAxisZ = null, _fqTmp = null, _fqRest = null;
  function initFingerMath(T) {
    if (_fAxisX) return true;
    if (!T || !T.Vector3 || !T.Quaternion) return false;
    _fAxisX = new T.Vector3(1, 0, 0);
    _fAxisY = new T.Vector3(0, 1, 0);
    _fAxisZ = new T.Vector3(0, 0, 1);
    _fqTmp = new T.Quaternion();
    _fqRest = new T.Quaternion();
    return true;
  }

  function snapshotPose(node) {
    if (!node) return null;
    return {
      node,
      pos: [node.position.x, node.position.y, node.position.z],
      quat: [node.quaternion.x, node.quaternion.y, node.quaternion.z, node.quaternion.w]
    };
  }
  function restorePose(snap) {
    if (!snap || !snap.node) return;
    snap.node.visible = true;
    snap.node.position.set(snap.pos[0], snap.pos[1], snap.pos[2]);
    snap.node.quaternion.set(snap.quat[0], snap.quat[1], snap.quat[2], snap.quat[3]);
  }

  function bindSplitGunParts(vm, bundle, entry, T) {
    if (!vm || !bundle || !vm.activeWeaponMesh || !T || !T.Object3D) return null;
    if (bundle.splitParts && bundle.splitParts.meshRef === vm.activeWeaponMesh) {
      return bundle.splitParts;
    }
    const magNode = vm.activeWeaponMesh.getObjectByName("magazine");
    const boltNode = vm.activeWeaponMesh.getObjectByName("bolt");
    const slideNode = vm.activeWeaponMesh.getObjectByName("slide");
    const cylNode = vm.activeWeaponMesh.getObjectByName("cylinder");
    const hammerNode = vm.activeWeaponMesh.getObjectByName("hammer");
    const pumpNode = vm.activeWeaponMesh.getObjectByName("pump");
    const barrelsNode = vm.activeWeaponMesh.getObjectByName("barrels");
    const leverNode = vm.activeWeaponMesh.getObjectByName("lever");
    const trigNode = vm.activeWeaponMesh.getObjectByName("trigger");
    if (!trigNode || (!boltNode && !slideNode && !cylNode && !pumpNode && !barrelsNode)) {
      bundle.splitParts = null;
      return null;
    }
    const ms = resolveSplitSpec(entry) || SPLIT_MODEL_SPECS.assault_rifle_2;

    // Attach lightweight IK grip sockets onto REAL articulated child nodes
    const magParent = magNode || cylNode || vm.activeWeaponMesh;
    let magGrip = magParent.getObjectByName("__realMagGripSocket");
    if (!magGrip) {
      magGrip = new T.Object3D();
      magGrip.name = "__realMagGripSocket";
      magGrip.position.set(ms.magGripRaw[0], ms.magGripRaw[1], ms.magGripRaw[2]);
      magParent.add(magGrip);
    }

    const chgParent = slideNode || boltNode || cylNode || pumpNode || barrelsNode || vm.activeWeaponMesh;
    let boltGrip = chgParent.getObjectByName("__realBoltGripSocket");
    if (!boltGrip) {
      boltGrip = new T.Object3D();
      boltGrip.name = "__realBoltGripSocket";
      boltGrip.position.set(ms.boltGripRaw[0], ms.boltGripRaw[1], ms.boltGripRaw[2]);
      chgParent.add(boltGrip);
    }

    const portParent = barrelsNode || magNode || pumpNode || vm.activeWeaponMesh;
    let portGrip = portParent.getObjectByName("__realPortGripSocket");
    if (!portGrip) {
      portGrip = new T.Object3D();
      portGrip.name = "__realPortGripSocket";
      portGrip.position.set(ms.magGripRaw[0], ms.magGripRaw[1], ms.magGripRaw[2]);
      portParent.add(portGrip);
    }

    const sp = {
      meshRef: vm.activeWeaponMesh,
      spec: ms,
      mag: snapshotPose(magNode),
      bolt: snapshotPose(boltNode),
      slide: snapshotPose(slideNode),
      cylinder: snapshotPose(cylNode),
      hammer: snapshotPose(hammerNode),
      pump: snapshotPose(pumpNode),
      barrels: snapshotPose(barrelsNode),
      lever: snapshotPose(leverNode),
      trigger: snapshotPose(trigNode),
      magGrip,
      boltGrip,
      portGrip
    };
    bundle.splitParts = sp;
    return sp;
  }

  function resetSplitGunParts(sp) {
    if (!sp) return;
    restorePose(sp.mag);
    restorePose(sp.bolt);
    restorePose(sp.slide);
    restorePose(sp.cylinder);
    restorePose(sp.hammer);
    restorePose(sp.pump);
    restorePose(sp.barrels);
    restorePose(sp.lever);
    restorePose(sp.trigger);
  }

  function cacheRestLeftArm(vm, cfg) {
    if (!vm || !vm.fppArmsLoaded || !vm.fppBoneMap) return;
    const bq = cfg && cfg.bonePoseQuaternions || {};
    const names = ["DEF-shoulderL", "DEF-upper_armL", "DEF-forearmL", "DEF-handL"];
    const rest = {};
    for (let i = 0; i < names.length; i++) {
      const bn = names[i];
      const b = vm.fppBoneMap.get(bn) || vm.fppBoneNormMap.get(vm._normalizeBoneName(bn));
      if (b && bq[bn] && bq[bn].length === 4) {
        rest[bn] = [b, bq[bn][0], bq[bn][1], bq[bn][2], bq[bn][3]];
      }
    }
    vm._restLeftArmQuats = rest;
    const rNames = ["DEF-shoulderR", "DEF-upper_armR", "DEF-forearmR", "DEF-handR"];
    const rRest = {};
    for (let i = 0; i < rNames.length; i++) {
      const bn = rNames[i];
      const b = vm.fppBoneMap.get(bn) || vm.fppBoneNormMap.get(vm._normalizeBoneName(bn));
      if (b && bq[bn] && bq[bn].length === 4) {
        rRest[bn] = [b, bq[bn][0], bq[bn][1], bq[bn][2], bq[bn][3]];
      }
    }
    vm._restRightArmQuats = rRest;

    const fRest = {};
    const allFingers = [];
    for (let c = 0; c < LEFT_FINGER_CHAINS.length; c++) {
      for (let j = 0; j < LEFT_FINGER_CHAINS[c].length; j++) allFingers.push(LEFT_FINGER_CHAINS[c][j]);
    }
    for (let j = 0; j < RIGHT_INDEX_CHAIN.length; j++) allFingers.push(RIGHT_INDEX_CHAIN[j]);
    for (let c = 0; c < RIGHT_GRIP_FINGER_CHAINS.length; c++) {
      for (let j = 0; j < RIGHT_GRIP_FINGER_CHAINS[c].length; j++) allFingers.push(RIGHT_GRIP_FINGER_CHAINS[c][j]);
    }
    for (let i = 0; i < allFingers.length; i++) {
      const bn = allFingers[i];
      const b = vm.fppBoneMap.get(bn) || vm.fppBoneNormMap.get(vm._normalizeBoneName(bn));
      if (!b) continue;
      if (bq[bn] && bq[bn].length === 4) {
        fRest[bn] = [b, bq[bn][0], bq[bn][1], bq[bn][2], bq[bn][3]];
      } else {
        fRest[bn] = [b, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w];
      }
    }
    vm._restFingerQuats = fRest;
  }
  function restoreRestLeftArm(vm) {
    const rest = vm && vm._restLeftArmQuats;
    if (rest) {
      for (const k of Object.keys(rest)) {
        const item = rest[k];
        if (item && item[0]) item[0].quaternion.set(item[1], item[2], item[3], item[4]);
      }
    }
  }
  function restoreRestRightArm(vm) {
    const rest = vm && vm._restRightArmQuats;
    if (rest) {
      for (const k of Object.keys(rest)) {
        const item = rest[k];
        if (item && item[0]) item[0].quaternion.set(item[1], item[2], item[3], item[4]);
      }
    }
  }
  function restoreRestFingers(vm) {
    const fRest = vm && vm._restFingerQuats;
    if (!fRest) return;
    for (const k of Object.keys(fRest)) {
      const item = fRest[k];
      if (item && item[0]) item[0].quaternion.set(item[1], item[2], item[3], item[4]);
    }
  }
  function staggeredFingerFactor(t, idx) {
    return easeInOutCubic(seg(t, idx * 0.11, idx * 0.11 + 0.48));
  }
  function applyFingerArticulation(vm, rs, fireAnim, T) {
    const fRest = vm && vm._restFingerQuats;
    if (!fRest || !initFingerMath(T) || !_fAxisX || !_fAxisZ || !_fqTmp || !_fqRest) return;
    restoreRestFingers(vm);
    const fa = fireAnim || null;
    const drawOpen = fa && typeof fa.drawFingerOpen === "number" ? clamp01(fa.drawFingerOpen) : 0;
    const trigPull = fa && typeof fa.triggerPull === "number" ? clamp01(fa.triggerPull) : 0;

    const jointW = [0.46, 0.90, 0.65];
    for (let c = 0; c < LEFT_FINGER_CHAINS.length; c++) {
      const chain = LEFT_FINGER_CHAINS[c];
      const isThumb = c === 4;
      let deltaX = 0;
      let thumbZ = 0;
      if (rs && rs.leftFingerMode && rs.leftFingerMode !== "rest") {
        const mode = rs.leftFingerMode;
        const bl = clamp01(rs.leftFingerBlend);
        const closeT = typeof rs.leftFingerCloseT === "number" ? clamp01(rs.leftFingerCloseT) : 1;
        if (mode === "open") {
          const openAmt = -0.36 * bl;
          const reClose = bl < 1 && closeT > 0 ? staggeredFingerFactor(closeT, c) : 0;
          deltaX = isThumb ? 0 : openAmt * (1 - reClose);
          thumbZ = isThumb ? (0.28 * bl * (1 - reClose)) : 0;
        } else if (mode === "mag") {
          const st = staggeredFingerFactor(closeT, c);
          const target = isThumb ? 0.14 : (c === 0 ? 0.30 : 0.26);
          deltaX = (-0.28 * (1 - st) + target * st) * bl;
          thumbZ = isThumb ? (0.18 * (1 - st) - 0.16 * st) * bl : 0;
        } else if (mode === "bolt") {
          const st = staggeredFingerFactor(closeT, c);
          const target = isThumb ? 0.12 : (c <= 1 ? 0.44 : 0.34);
          deltaX = (-0.26 * (1 - st) + target * st) * bl;
          thumbZ = isThumb ? (0.16 * (1 - st) - 0.12 * st) * bl : 0;
        }
      } else if (drawOpen > 0.005) {
        const closeT = 1 - drawOpen;
        const st = staggeredFingerFactor(closeT, c);
        deltaX = isThumb ? 0 : -0.32 * (1 - st);
        thumbZ = isThumb ? 0.22 * (1 - st) : 0;
      }
      if (Math.abs(deltaX) > 1e-4 || Math.abs(thumbZ) > 1e-4) {
        for (let j = 0; j < chain.length; j++) {
          const item = fRest[chain[j]];
          if (!item || !item[0]) continue;
          _fqRest.set(item[1], item[2], item[3], item[4]);
          _fqTmp.setFromAxisAngle(isThumb ? _fAxisZ : _fAxisX, (isThumb ? thumbZ : deltaX) * jointW[j]);
          item[0].quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
        }
      }
    }

    if (trigPull > 0.005) {
      const rW = [0.18, 0.32, 0.24];
      for (let j = 0; j < RIGHT_INDEX_CHAIN.length; j++) {
        const item = fRest[RIGHT_INDEX_CHAIN[j]];
        if (!item || !item[0]) continue;
        _fqRest.set(item[1], item[2], item[3], item[4]);
        _fqTmp.setFromAxisAngle(_fAxisX, trigPull * rW[j]);
        item[0].quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
      }
    }

    // Subtle right-hand grip flex (middle, ring, pinky, thumb) during inspect/reload/draw/fire recoil
    const rShift = (rs && rs.rightFingerMode === "shift" ? (rs.rightFingerShift || 0) * clamp01(rs.rightFingerBlend) : 0) + (trigPull * 0.14);
    if (Math.abs(rShift) > 0.005) {
      const rgW = [0.35, 0.65, 0.45];
      for (let c = 0; c < RIGHT_GRIP_FINGER_CHAINS.length; c++) {
        const chain = RIGHT_GRIP_FINGER_CHAINS[c];
        const isThumb = c === 3;
        const mag = rShift * (isThumb ? 0.18 : (0.14 + c * 0.03));
        for (let j = 0; j < chain.length; j++) {
          const item = fRest[chain[j]];
          if (!item || !item[0]) continue;
          _fqRest.set(item[1], item[2], item[3], item[4]);
          _fqTmp.setFromAxisAngle(isThumb ? _fAxisZ : _fAxisX, mag * rgW[j]);
          item[0].quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
        }
      }
    }
  }

  function setBoneWorldQuat(bone, qWorld) {
    if (!bone || !bone.parent || !_q3) return;
    bone.parent.getWorldQuaternion(_q3).invert();
    bone.quaternion.copy(_q3).multiply(qWorld).normalize();
  }
  function applyLeftArmIk(vm, targetWorld, blend, T) {
    if (!vm || !vm.fppArmsLoaded || !vm.fppRigGroup || !vm._restLeftArmQuats || !initMath(T) || !_v0 || !_v1 || !_v2 || !_v3 || !_v4 || !_v5 || !_q0 || !_q1 || !_q2) {
      return false;
    }
    const uPair = vm._restLeftArmQuats["DEF-upper_armL"];
    const fPair = vm._restLeftArmQuats["DEF-forearmL"];
    const hPair = vm._restLeftArmQuats["DEF-handL"];
    if (!uPair || !fPair || !hPair) return false;
    const uL = uPair[0], fL = fPair[0], hL = hPair[0];
    const bl = clamp01(blend);
    if (bl <= 2e-3) return false;
    restoreRestLeftArm(vm);
    vm.fppRigGroup.updateMatrixWorld(true);
    uL.getWorldPosition(_v0); fL.getWorldPosition(_v1); hL.getWorldPosition(_v2);
    const L1 = Math.max(0.05, _v0.distanceTo(_v1));
    const L2 = Math.max(0.05, _v1.distanceTo(_v2));
    _v3.copy(_v2).lerp(targetWorld, bl);
    _v4.subVectors(_v3, _v0);
    const rawDist = _v4.length();
    if (rawDist < 1e-5) return false;
    const d = Math.max(Math.abs(L1 - L2) + 0.02, Math.min((L1 + L2) * 0.992, rawDist));
    _v4.divideScalar(rawDist);
    _v5.set(-0.38, -0.88, 0.22).normalize();
    if (vm.fppMotionGroup && _q3) {
      vm.fppMotionGroup.getWorldQuaternion(_q3);
      _v5.applyQuaternion(_q3);
    }
    const dotP = _v5.dot(_v4);
    _v5.addScaledVector(_v4, -dotP);
    if (_v5.lengthSq() < 1e-5) _v5.set(0, -1, 0);
    _v5.normalize();
    const d1 = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, L1 * L1 - d1 * d1));
    _v2.copy(_v0).addScaledVector(_v4, d1).addScaledVector(_v5, h);
    _v1.sub(_v0).normalize();
    _v5.subVectors(_v2, _v0).normalize();
    _q0.setFromUnitVectors(_v1, _v5);
    uL.getWorldQuaternion(_q1);
    setBoneWorldQuat(uL, _q2.multiplyQuaternions(_q0, _q1));
    uL.updateMatrixWorld(true);
    fL.getWorldPosition(_v0); hL.getWorldPosition(_v1);
    _v1.sub(_v0).normalize(); _v5.subVectors(_v3, _v0).normalize();
    _q0.setFromUnitVectors(_v1, _v5);
    fL.getWorldQuaternion(_q1);
    setBoneWorldQuat(fL, _q2.multiplyQuaternions(_q0, _q1));
    fL.updateMatrixWorld(true);
    if (initFingerMath(T) && _fAxisX && _fAxisY && _fAxisZ && _fqTmp && _fqRest) {
      const m = vm._leftHandIkMode || "rest";
      if (m === "chargeHandle" || m === "slideRack") {
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.32 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisX, -0.18 * bl);
        hL.quaternion.multiply(_fqTmp).normalize();
      } else if (m === "magwell" || m === "pouch" || m === "shellPort") {
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.50 * bl);
        hL.quaternion.multiply(_fqTmp).normalize();
      }
      hL.updateMatrixWorld(true);
    }
    return true;
  }
  function applyRightArmIk(vm, targetWorld, blend, T) {
    if (!vm || !vm.fppArmsLoaded || !vm.fppRigGroup || !vm._restRightArmQuats || !initMath(T) || !_v0 || !_v1 || !_v2 || !_v3 || !_v4 || !_v5 || !_q0 || !_q1 || !_q2) {
      return false;
    }
    const uPair = vm._restRightArmQuats["DEF-upper_armR"];
    const fPair = vm._restRightArmQuats["DEF-forearmR"];
    const hPair = vm._restRightArmQuats["DEF-handR"];
    if (!uPair || !fPair || !hPair) return false;
    const uR = uPair[0], fR = fPair[0], hR = hPair[0];
    const bl = clamp01(blend);
    if (bl <= 2e-3) return false;
    restoreRestRightArm(vm);
    vm.fppRigGroup.updateMatrixWorld(true);
    uR.getWorldPosition(_v0); fR.getWorldPosition(_v1); hR.getWorldPosition(_v2);
    const L1 = Math.max(0.05, _v0.distanceTo(_v1));
    const L2 = Math.max(0.05, _v1.distanceTo(_v2));
    _v3.copy(_v2).lerp(targetWorld, bl);
    _v4.subVectors(_v3, _v0);
    const rawDist = _v4.length();
    if (rawDist < 1e-5) return false;
    const d = Math.max(Math.abs(L1 - L2) + 0.02, Math.min((L1 + L2) * 0.992, rawDist));
    _v4.divideScalar(rawDist);
    _v5.set(0.38, -0.88, 0.22).normalize();
    if (vm.fppMotionGroup && _q3) {
      vm.fppMotionGroup.getWorldQuaternion(_q3);
      _v5.applyQuaternion(_q3);
    }
    const dotP = _v5.dot(_v4);
    _v5.addScaledVector(_v4, -dotP);
    if (_v5.lengthSq() < 1e-5) _v5.set(0, -1, 0);
    _v5.normalize();
    const d1 = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, L1 * L1 - d1 * d1));
    _v2.copy(_v0).addScaledVector(_v4, d1).addScaledVector(_v5, h);
    _v1.sub(_v0).normalize(); _v5.subVectors(_v2, _v0).normalize();
    _q0.setFromUnitVectors(_v1, _v5);
    uR.getWorldQuaternion(_q1);
    setBoneWorldQuat(uR, _q2.multiplyQuaternions(_q0, _q1));
    uR.updateMatrixWorld(true);
    fR.getWorldPosition(_v0); hR.getWorldPosition(_v1);
    _v1.sub(_v0).normalize(); _v5.subVectors(_v3, _v0).normalize();
    _q0.setFromUnitVectors(_v1, _v5);
    fR.getWorldQuaternion(_q1);
    setBoneWorldQuat(fR, _q2.multiplyQuaternions(_q0, _q1));
    fR.updateMatrixWorld(true);
    if (initFingerMath(T) && _fAxisZ && _fqTmp) {
      _fqTmp.setFromAxisAngle(_fAxisZ, -0.22 * bl);
      hR.quaternion.multiply(_fqTmp).normalize();
      hR.updateMatrixWorld(true);
    }
    return true;
  }

  function syncViewmodelReload(vm, entry, reloadSample, boltSample, slideKick, isWeaponEmpty, T, fireAnim) {
    if (!vm || !vm.fppWeaponWrapper) return false;
    const activeGun = vm.activeWeapon && vm.activeWeapon !== "knife" && vm.activeWeapon !== "grenade";
    if (!activeGun || !entry) {
      restoreRestLeftArm(vm);
      restoreRestRightArm(vm);
      restoreRestFingers(vm);
      return false;
    }
    const bundle = buildPartsForEntry(vm, entry, T);
    if (!bundle) return false;
    if (bundle.root.parent !== vm.fppWeaponWrapper) {
      vm.fppWeaponWrapper.add(bundle.root);
    }
    const sp = bindSplitGunParts(vm, bundle, entry, T);
    const hasSplit = !!sp;
    const wrapScale = Math.max(0.02, Number(vm.activeGripCfg && vm.activeGripCfg.scale) || bundle.cs || 0.16);
    const rs = reloadSample && reloadSample.active ? reloadSample : null;
    const bs = boltSample && boltSample.active ? boltSample : null;
    const fa = fireAnim || null;
    const fireBoltKick = fa && typeof fa.boltKick === "number" ? clamp01(fa.boltKick) : 0;
    const fireTrigPull = fa && typeof fa.triggerPull === "number" ? clamp01(fa.triggerPull) : 0;
    const fireHammerKick = fa && typeof fa.hammerKick === "number" ? clamp01(fa.hammerKick) : 0;
    const firePumpPull = fa && typeof fa.pumpPull === "number" ? clamp01(fa.pumpPull) : 0;
    const fireCylSpinRad = fa && typeof fa.cylSpinRad === "number" ? fa.cylSpinRad : 0;

    let pullNorm = 0;
    let boltLiftNorm = 0;
    let cylSwingNorm = 0;
    let cylSpinRad = fireCylSpinRad;
    let barrelBreakNorm = 0;
    let leverTurnNorm = 0;
    let pumpPullNorm = firePumpPull;
    let hammerCockNorm = fireHammerKick;

    if (rs) {
      pullNorm = rs.chargePull || 0;
      boltLiftNorm = rs.boltLiftNorm || 0;
      cylSwingNorm = rs.cylSwingNorm || 0;
      cylSpinRad += rs.cylSpinRad || 0;
      barrelBreakNorm = rs.barrelBreakNorm || 0;
      leverTurnNorm = rs.leverTurnNorm || 0;
      pumpPullNorm = Math.max(pumpPullNorm, rs.pumpPullNorm || 0);
      hammerCockNorm = Math.max(hammerCockNorm, rs.hammerCockNorm || 0);
    } else if (bs) {
      pullNorm = bs.boltPull || 0;
      if (typeof bs.boltLiftRad === "number" && bs.boltLiftRad > 0) {
        boltLiftNorm = clamp01(bs.boltLiftRad / (62 * DEG_TO_RAD));
      } else if (bs.progress > 0 && bs.progress < 1) {
        // Fallback lift profile
        boltLiftNorm = bs.progress < 0.25 ? seg(bs.progress, 0, 0.25) : bs.progress < 0.78 ? 1 : 1 - seg(bs.progress, 0.78, 1);
      }
      if (typeof bs.boltPullZ === "number" && bs.boltPullZ > 0) {
        pullNorm = clamp01(bs.boltPullZ / 0.055);
      }
    } else if (bundle.isPistolSlide && isWeaponEmpty) {
      pullNorm = 1;
    } else if (bundle.isPistolSlide && (slideKick > 0 || fireBoltKick > 0)) {
      pullNorm = Math.max(Math.min(1, slideKick || 0), fireBoltKick);
    } else if (hasSplit && fireBoltKick > 0 && sp.spec.kind !== "sniper" && sp.spec.kind !== "shotgun_pump" && sp.spec.kind !== "shotgun_break") {
      pullNorm = fireBoltKick * 0.72;
    }
    if (sp && sp.spec.kind === "shotgun_pump" && firePumpPull > 0.01 && !rs) {
      pullNorm = Math.max(pullNorm, firePumpPull);
    }

    if (hasSplit) {
      bundle.chgMesh.visible = false;
      bundle.magGroup.visible = false;
      bundle.shellGroup.visible = false;
      resetSplitGunParts(sp);
      const ms = sp.spec;

      // 1. Reciprocating bolt (rifles / SMGs / bullpups / pump ejection port / snipers with bore-lift)
      if (sp.bolt) {
        const travel = (ms.boltTravelRaw || -0.0056) * pullNorm;
        sp.bolt.node.position.set(sp.bolt.pos[0] + travel, sp.bolt.pos[1], sp.bolt.pos[2]);
        if (boltLiftNorm > 0.002 && initFingerMath(T) && _fAxisX && _fqTmp && _fqRest) {
          _fqRest.set(sp.bolt.quat[0], sp.bolt.quat[1], sp.bolt.quat[2], sp.bolt.quat[3]);
          _fqTmp.setFromAxisAngle(_fAxisX, -boltLiftNorm * 1.05);
          sp.bolt.node.quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
        }
      }

      // 2. Pistol slide blowback & slide-lock
      if (sp.slide) {
        const sTravel = (ms.boltTravelRaw || -0.0042) * pullNorm;
        sp.slide.node.position.set(sp.slide.pos[0] + sTravel, sp.slide.pos[1], sp.slide.pos[2]);
      }

      // 3. Revolver & pistol hammer cocking (+Y backward pivot = negative angle around +Y swings top rearward)
      if (sp.hammer) {
        const hamAmt = ms.kind === "pistol" ? Math.max(hammerCockNorm, pullNorm * 0.75) : hammerCockNorm;
        if (hamAmt > 0.002 && initFingerMath(T) && _fAxisY && _fqTmp && _fqRest) {
          _fqRest.set(sp.hammer.quat[0], sp.hammer.quat[1], sp.hammer.quat[2], sp.hammer.quat[3]);
          _fqTmp.setFromAxisAngle(_fAxisY, -hamAmt * 0.54);
          sp.hammer.node.quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
        }
      }

      // 4. Revolver cylinder crane swing-out (rotX < 0 swings LEFT) around lower-left crane hinge
      if (sp.cylinder && initFingerMath(T) && _fAxisX && _fqTmp && _fqRest) {
        _fqRest.set(sp.cylinder.quat[0], sp.cylinder.quat[1], sp.cylinder.quat[2], sp.cylinder.quat[3]);
        const swingAng = -cylSwingNorm * 1.32;
        const openFlutter = cylSwingNorm > 0.35 ? Math.sin(cylSpinRad * 2) * 0.045 : 0;
        if (Math.abs(swingAng + openFlutter) > 1e-4) {
          _fqTmp.setFromAxisAngle(_fAxisX, swingAng + openFlutter);
          sp.cylinder.node.quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
        }
      }

      // 5. Pump shotgun forend slide
      if (sp.pump) {
        const pTravel = (ms.boltTravelRaw || -0.0050) * pumpPullNorm;
        sp.pump.node.position.set(sp.pump.pos[0] + pTravel, sp.pump.pos[1], sp.pump.pos[2]);
      }

      // 6. Break-action double-barrel hinge & top lever
      if (sp.barrels && barrelBreakNorm > 0.002 && initFingerMath(T) && _fAxisY && _fqTmp && _fqRest) {
        _fqRest.set(sp.barrels.quat[0], sp.barrels.quat[1], sp.barrels.quat[2], sp.barrels.quat[3]);
        _fqTmp.setFromAxisAngle(_fAxisY, barrelBreakNorm * 0.52);
        sp.barrels.node.quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
      }
      if (sp.lever && leverTurnNorm > 0.002 && initFingerMath(T) && _fAxisZ && _fqTmp && _fqRest) {
        _fqRest.set(sp.lever.quat[0], sp.lever.quat[1], sp.lever.quat[2], sp.lever.quat[3]);
        _fqTmp.setFromAxisAngle(_fAxisZ, -leverTurnNorm * 0.45);
        sp.lever.node.quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
      }

      // 7. Trigger pull on fire
      if (sp.trigger && fireTrigPull > 0.002 && initFingerMath(T) && _fAxisY && _fqTmp && _fqRest) {
        _fqRest.set(sp.trigger.quat[0], sp.trigger.quat[1], sp.trigger.quat[2], sp.trigger.quat[3]);
        _fqTmp.setFromAxisAngle(_fAxisY, fireTrigPull * 0.38);
        sp.trigger.node.quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
      }

      // 8. Magazine / speedloader / 12ga shell articulation
      if (sp.mag) {
        const hideSpeedOrShell = ms.kind === "revolver" || ms.kind === "shotgun_pump" || ms.kind === "shotgun_break";
        if (hideSpeedOrShell) {
          sp.mag.node.visible = !!(rs && rs.magVisible);
          if (sp.mag.node.visible) {
            const ml = rs.magLocalOffset || { x: 0, y: 0, z: 0 };
            sp.mag.node.position.set(sp.mag.pos[0] + ml.x, sp.mag.pos[1] + ml.y, sp.mag.pos[2] + ml.z);
            sp.mag.node.rotation.set(rs.magLocalRotX || 0, rs.magLocalRotY || 0, rs.magLocalRotZ || 0, "YXZ");
          }
        } else if (rs && rs.magAttach === "leftHand") {
          sp.mag.node.visible = rs.magVisible !== false;
          const ml = rs.magLocalOffset || { x: 0, y: 0, z: 0 };
          sp.mag.node.position.set(sp.mag.pos[0] + ml.x, sp.mag.pos[1] + ml.y, sp.mag.pos[2] + ml.z);
          sp.mag.node.rotation.set(rs.magLocalRotX || 0, rs.magLocalRotY || 0, rs.magLocalRotZ || 0, "YXZ");
        }
      }
    } else {
      bundle.chgMesh.visible = !bundle.isShotgun;
      bundle.chgMesh.position.set(bundle.chgTravelRaw[0] * pullNorm, bundle.chgTravelRaw[1] * pullNorm, bundle.chgTravelRaw[2] * pullNorm);
      if (bundle.isShotgun) {
        bundle.magGroup.visible = false;
        if (rs && rs.magAttach === "leftHand") {
          bundle.shellGroup.visible = true;
          const sOff = rs.magOffsetM || { x: 0, y: 0, z: 0 };
          bundle.shellGroup.position.set(sOff.z / wrapScale, sOff.y / wrapScale, sOff.x / wrapScale);
          bundle.shellGroup.rotation.set(0, 0, 0);
        } else {
          bundle.shellGroup.visible = false;
        }
      } else {
        bundle.shellGroup.visible = false;
        if (rs && rs.magAttach === "leftHand") {
          bundle.magGroup.visible = true;
          const mOff = rs.magOffsetM || { x: 0, y: 0, z: 0 };
          const mRot = rs.magRotRad || { x: 0, y: 0, z: 0 };
          bundle.magGroup.position.set(-mOff.z / wrapScale, mOff.y / wrapScale, mOff.x / wrapScale);
          bundle.magGroup.rotation.set(mRot.z, mRot.y, mRot.x);
        } else {
          bundle.magGroup.visible = false;
          bundle.magGroup.position.set(0, 0, 0);
          bundle.magGroup.rotation.set(0, 0, 0);
        }
      }
    }

    vm.fppMotionGroup.updateMatrixWorld(true);
    if (rs && rs.leftHandBlend > 0.01 && initMath(T) && _v5) {
      const mode = rs.leftHandMode || "rest";
      vm._leftHandIkMode = mode;
      let handled = false;
      if (mode === "magwell" || mode === "pouch") {
        if (hasSplit) sp.magGrip.getWorldPosition(_v5);
        else if (bundle.magGroup.visible) bundle.magHandGrip.getWorldPosition(_v5);
        else bundle.magAnchor.getWorldPosition(_v5);
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      } else if (mode === "shellPort") {
        if (hasSplit) sp.portGrip.getWorldPosition(_v5);
        else {
          bundle.magAnchor.getWorldPosition(_v5);
          if (bundle.shellGroup.visible) bundle.shellGroup.getWorldPosition(_v5);
        }
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      } else if (mode === "chargeHandle" || mode === "slideRack") {
        if (hasSplit) sp.boltGrip.getWorldPosition(_v5);
        else bundle.chgHandGrip.getWorldPosition(_v5);
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      }
      if (!handled) restoreRestLeftArm(vm);
    } else {
      vm._leftHandIkMode = "rest";
      restoreRestLeftArm(vm);
    }

    // Right arm IK for sniper bolt-action cycles (during post-shot bolt cycle, empty reload charge, or inspect!)
    const rhSrc = (bs && bs.rightHandBlend > 0.01) ? bs : (rs && rs.rightHandMode === "boltHandle" && rs.rightHandBlend > 0.01) ? rs : null;
    if (rhSrc && hasSplit && initMath(T) && _v5) {
      sp.boltGrip.getWorldPosition(_v5);
      if (!applyRightArmIk(vm, _v5, rhSrc.rightHandBlend, T)) restoreRestRightArm(vm);
    } else {
      restoreRestRightArm(vm);
    }

    if (hasSplit) {
      applyFingerArticulation(vm, rs, fa, T);
    } else {
      restoreRestFingers(vm);
    }

    const animSummary = {
      reloadActive: !!rs,
      reloadStage: rs ? rs.stage : "idle",
      leftHandMode: rs ? rs.leftHandMode : "rest",
      magDetached: !!(rs && rs.magAttach === "leftHand"),
      slidePull: Number(pullNorm.toFixed(3)),
      triggerPull: Number(fireTrigPull.toFixed(3)),
      hasSplitParts: hasSplit
    };
    vm.weaponAnimState = animSummary;
    vm.lastMetrics = vm.lastMetrics || {};
    Object.assign(vm.lastMetrics, animSummary);
    return true;
  }

  var runtimeApi = {
    SWAP_HOLSTER_SEC,
    SWAP_EQUIP_SEC,
    SWAP_TOTAL_SEC,
    SWAP_DROP_DEPTH_M,
    SWAP_OVERSHOOT,
    WEAPON_RELOAD_SPECS,
    SPLIT_MODEL_SPECS,
    resolveReloadProfile,
    resolveSplitSpec,
    getReloadDurationSec,
    getMagCommitNorm,
    sampleReload,
    sampleReloadAr2,
    collectReloadSoundCues,
    sampleKnifeSwing,
    beginSwapState,
    stepSwapState,
    playReloadMoment,
    playSwapMoment,
    playKnifeSwingSound,
    cacheRestLeftArm,
    restoreRestLeftArm,
    restoreRestRightArm,
    syncViewmodelReload,
    sampleInspect,
    sampleInspectAr2,
    sampleDrawAction
  };
  if (typeof window !== "undefined") {
    window.__WEAPON_ANIM__ = runtimeApi;
  } else if (typeof globalThis !== "undefined") {
    globalThis.__WEAPON_ANIM__ = runtimeApi;
  }
})();
