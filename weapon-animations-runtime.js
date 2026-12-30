(() => {
  // src/game/weaponAnimations.ts
  var SWAP_HOLSTER_SEC = 0.3;
  var SWAP_EQUIP_SEC = 0.3;
  var SWAP_TOTAL_SEC = SWAP_HOLSTER_SEC + SWAP_EQUIP_SEC;
  var SWAP_DROP_DEPTH_M = 0.44;
  var SWAP_OVERSHOOT = 1.70158;
  var DEG_TO_RAD = Math.PI / 180;
  var WEAPON_RELOAD_SPECS = {
    pistol: {
      profile: "pistol",
      tacticalReloadSec: 1.12,
      emptyReloadSec: 1.5,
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
      tacticalReloadSec: 1.68,
      emptyReloadSec: 2,
      tacticalMagCommitNorm: 0.76,
      emptyMagCommitNorm: 0.72,
      cantRollDeg: -26,
      cantPitchDeg: 8,
      cantYawRad: 0.16,
      magPullDropM: 0.1,
      magFlipDeg: 180,
      chargeTravelM: 0.028,
      hasChargingHandle: false,
      isSlideLockPistol: false
    },
    smg: {
      profile: "smg",
      tacticalReloadSec: 1.32,
      emptyReloadSec: 1.75,
      tacticalMagCommitNorm: 0.76,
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
      cantYawRad: 0.15,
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
      shotgunEnterSec: 0.22,
      shotgunShellSec: 0.36,
      shotgunTacticalExitSec: 0.16,
      shotgunEmptyExitSec: 0.34
    },
    sniper: {
      profile: "sniper",
      tacticalReloadSec: 1.68,
      emptyReloadSec: 2.28,
      tacticalMagCommitNorm: 0.76,
      emptyMagCommitNorm: 0.64,
      cantRollDeg: -20,
      cantPitchDeg: 7,
      cantYawRad: 0.14,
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
  function resolveReloadProfile(weaponSlot, reloadProfile, weaponClass) {
    const candidates = [reloadProfile, weaponClass, weaponSlot];
    for (const raw of candidates) {
      const key = String(raw || "").trim().toLowerCase();
      if (key in WEAPON_RELOAD_SPECS) {
        return key;
      }
    }
    return "ar";
  }
  function getReloadDurationSec(profile, isEmpty, shellsToLoad = 1) {
    const spec = WEAPON_RELOAD_SPECS[profile] || WEAPON_RELOAD_SPECS.ar;
    if (profile === "shotgun") {
      const shells = Math.max(1, Math.round(shellsToLoad || 1));
      const enter = spec.shotgunEnterSec ?? 0.22;
      const perShell = spec.shotgunShellSec ?? 0.36;
      const exit = isEmpty ? spec.shotgunEmptyExitSec ?? 0.34 : spec.shotgunTacticalExitSec ?? 0.16;
      return enter + shells * perShell + exit;
    }
    return isEmpty ? spec.emptyReloadSec : spec.tacticalReloadSec;
  }
  function getMagCommitNorm(profile, isEmpty) {
    const spec = WEAPON_RELOAD_SPECS[profile] || WEAPON_RELOAD_SPECS.ar;
    return isEmpty ? spec.emptyMagCommitNorm : spec.tacticalMagCommitNorm;
  }
  function sampleReload(weapon, progress, shellsToLoad = 1, profile, isEmpty = false) {
    const prof = resolveReloadProfile(weapon, profile, null);
    const spec = WEAPON_RELOAD_SPECS[prof];
    const t = clamp01(progress);
    const empty = !!isEmpty;
    const commitNorm = getMagCommitNorm(prof, empty);
    if (prof === "shotgun") {
      const shells = Math.max(1, Math.round(shellsToLoad || 1));
      const enter = spec.shotgunEnterSec ?? 0.22;
      const perShell = spec.shotgunShellSec ?? 0.36;
      const exit = empty ? spec.shotgunEmptyExitSec ?? 0.34 : spec.shotgunTacticalExitSec ?? 0.16;
      const total = Math.max(0.1, enter + shells * perShell + exit);
      const eSh = enter / total;
      const xSh = exit / total;
      const bSh = Math.max(0.05, 1 - eSh - xSh);
      const cIn2 = easeInOutCubic(seg(t, 0, eSh));
      const cOut2 = easeInOutCubic(seg(t, 1 - xSh, 1));
      const cf2 = cIn2 * (1 - cOut2);
      const roll2 = cf2 * spec.cantRollDeg * DEG_TO_RAD;
      const pitch2 = cf2 * spec.cantPitchDeg * DEG_TO_RAD;
      const yaw2 = cf2 * spec.cantYawRad;
      let magAttach2 = "hidden";
      let magPull2 = 0;
      let magOff2 = { x: 0, y: 0, z: 0 };
      let lhMode2 = "rest";
      let lhBlend2 = 0;
      let shIdx = 0;
      let shPhase = 0;
      let kick = 0;
      let chargePull2 = 0;
      let stage2 = "enter";
      if (t < eSh) {
        stage2 = "enter";
        lhMode2 = "shellPort";
        lhBlend2 = cIn2;
        if (empty) {
          chargePull2 = easeInOutCubic(seg(t, eSh * 0.2, eSh * 0.9)) * 0.72;
        }
      } else if (t < 1 - xSh) {
        stage2 = "insertShell";
        const bT = clamp01((t - eSh) / bSh);
        const exact = bT * shells;
        shIdx = Math.min(shells - 1, Math.floor(exact));
        shPhase = bT >= 1 ? 1 : exact - Math.floor(exact);
        lhMode2 = shPhase < 0.42 ? "pouch" : "shellPort";
        lhBlend2 = 1;
        magAttach2 = shPhase < 0.88 ? "leftHand" : "weapon";
        const ins = easeInOutCubic(seg(shPhase, 0.34, 0.88));
        magPull2 = 1 - ins;
        magOff2 = {
          x: -0.028 * (1 - ins),
          y: -0.115 * (1 - ins),
          z: 0.02 * (1 - ins)
        };
        kick = Math.sin(seg(shPhase, 0.76, 0.96) * Math.PI) * 0.015;
        if (empty && shIdx === 0 && shPhase < 0.4) {
          chargePull2 = 0.72 * (1 - seg(shPhase, 0, 0.35));
        }
      } else {
        stage2 = empty ? "charge" : "recover";
        const exU = seg(t, 1 - xSh, 1);
        if (empty) {
          lhMode2 = "chargeHandle";
          lhBlend2 = 1 - easeInOutCubic(seg(exU, 0.72, 1));
          chargePull2 = Math.sin(seg(exU, 0.06, 0.78) * Math.PI);
        } else {
          lhMode2 = "shellPort";
          lhBlend2 = 1 - easeInOutCubic(exU);
        }
      }
      return {
        active: t > 0 && t < 1,
        progress: t,
        profile: "shotgun",
        isEmpty: empty,
        stage: stage2,
        magCommitNorm: commitNorm,
        weaponPosOffset: {
          x: -0.018 * cf2,
          y: -0.052 * cf2 + kick,
          z: 0.025 * cf2 + chargePull2 * 0.012
        },
        weaponRotOffsetRad: {
          x: pitch2 + chargePull2 * 0.03,
          y: yaw2,
          z: roll2
        },
        magAttach: magAttach2,
        magPull: magPull2,
        magOffsetM: magOff2,
        magRotRad: { x: 0, y: 0, z: 0 },
        slideOffsetM: chargePull2 * spec.chargeTravelM,
        chargePull: chargePull2,
        leftHandMode: lhMode2,
        leftHandBlend: lhBlend2,
        rightHandMode: "rest",
        rightHandBlend: 0,
        shellIndex: shIdx,
        shellPhase: shPhase
      };
    }
    if (prof === "revolver") {
      const cIn2 = easeInOutCubic(seg(t, 0, 0.14));
      const cOut2 = easeInOutCubic(seg(t, 0.88, 1));
      const cf2 = cIn2 * (1 - cOut2);
      const roll2 = cf2 * spec.cantRollDeg * DEG_TO_RAD;
      const pitch2 = cf2 * spec.cantPitchDeg * DEG_TO_RAD;
      let magAttach2 = "weapon";
      let magPull2 = 0;
      let magOff2 = { x: 0, y: 0, z: 0 };
      let magRot2 = { x: 0, y: 0, z: 0 };
      let lhMode2 = "rest";
      let lhBlend2 = 0;
      let chargePull2 = 0;
      let stage2 = "openCylinder";
      if (t < 0.18) {
        stage2 = "openCylinder";
        lhMode2 = "chargeHandle";
        lhBlend2 = easeInOutCubic(seg(t, 0.02, 0.18));
        chargePull2 = easeInOutCubic(seg(t, 0.06, 0.18));
      } else if (t < 0.45) {
        stage2 = "pouch";
        const u = easeInOutCubic(seg(t, 0.18, 0.45));
        magAttach2 = "leftHand";
        lhMode2 = "pouch";
        lhBlend2 = 1;
        magPull2 = u;
        magOff2 = {
          x: -0.03 * u,
          y: -spec.magPullDropM * Math.sin(u * Math.PI * 0.85),
          z: 0.02 * u
        };
        magRot2 = { x: 0, y: 0, z: u * Math.PI };
        chargePull2 = 1;
      } else if (t < 0.76) {
        stage2 = "insert";
        const u = easeInOutCubic(seg(t, 0.45, 0.76));
        magAttach2 = t < commitNorm ? "leftHand" : "weapon";
        lhMode2 = "magwell";
        lhBlend2 = 1;
        magPull2 = 1 - u;
        magOff2 = {
          x: -0.03 * (1 - u),
          y: -0.09 * (1 - u),
          z: 0
        };
        chargePull2 = 1;
      } else if (t < 0.91) {
        stage2 = "charge";
        const u = seg(t, 0.76, 0.91);
        lhMode2 = "chargeHandle";
        lhBlend2 = u < 0.8 ? 1 : 1 - (u - 0.8) / 0.2;
        chargePull2 = 1 - easeInOutCubic(seg(u, 0.15, 0.65));
      } else {
        stage2 = "recover";
        lhMode2 = "chargeHandle";
        lhBlend2 = 1 - easeInOutCubic(seg(t, 0.91, 1));
      }
      return {
        active: t > 0 && t < 1,
        progress: t,
        profile: "revolver",
        isEmpty: empty,
        stage: stage2,
        magCommitNorm: commitNorm,
        weaponPosOffset: {
          x: -0.016 * cf2,
          y: -0.05 * cf2,
          z: 0.018 * cf2
        },
        weaponRotOffsetRad: {
          x: pitch2,
          y: spec.cantYawRad * cf2,
          z: roll2
        },
        magAttach: magAttach2,
        magPull: magPull2,
        magOffsetM: magOff2,
        magRotRad: magRot2,
        slideOffsetM: chargePull2 * spec.chargeTravelM,
        chargePull: chargePull2,
        leftHandMode: lhMode2,
        leftHandBlend: lhBlend2,
        rightHandMode: "rest",
        rightHandBlend: 0,
        shellIndex: 0,
        shellPhase: 0
      };
    }
    if (!empty) {
      const isArProf = prof === "ar";
      const cIn2 = easeInOutCubic(seg(t, 0, isArProf ? 0.13 : 0.15));
      const cOut2 = easeInOutCubic(seg(t, isArProf ? 0.84 : 0.86, isArProf ? 0.96 : 1));
      const cf2 = cIn2 * (1 - cOut2);
      const seatBump2 = isArProf ? Math.sin(seg(t, 0.72, 0.82) * Math.PI) * 0.021 : 0;
      const roll2 = cf2 * spec.cantRollDeg * DEG_TO_RAD;
      const pitch2 = cf2 * spec.cantPitchDeg * DEG_TO_RAD;
      const yaw2 = cf2 * spec.cantYawRad;
      const tap2 = isArProf ? seatBump2 : Math.sin(seg(t, 0.76, 0.85) * Math.PI) * 0.015;
      let magAttach2 = "weapon";
      let magPull2 = 0;
      let magOff2 = { x: 0, y: 0, z: 0 };
      let magRot2 = { x: 0, y: 0, z: 0 };
      let lhMode2 = "rest";
      let lhBlend2 = 0;
      let stage2 = "cant";
      if (t < 0.15) {
        stage2 = "cant";
        lhMode2 = "magwell";
        lhBlend2 = easeInOutCubic(seg(t, isArProf ? 0.04 : 0.02, 0.15));
      } else if (t < 0.34) {
        stage2 = "drop";
        const u = easeInOutCubic(seg(t, 0.15, isArProf ? 0.30 : 0.34)); // brief hold 0.30-0.34 for ar
        magAttach2 = "leftHand";
        lhMode2 = "magwell";
        lhBlend2 = 1;
        magPull2 = u;
        magOff2 = {
          x: -0.018 * u,
          y: -spec.magPullDropM * u,
          z: 0.018 * u
        };
      } else if (t < 0.6) {
        stage2 = "pouch";
        const u = easeInOutCubic(seg(t, isArProf ? 0.36 : 0.34, 0.6));
        const dip = Math.sin(u * Math.PI);
        magAttach2 = "leftHand";
        lhMode2 = "pouch";
        lhBlend2 = 1;
        magPull2 = 1;
        magOff2 = {
          x: -0.02 - 0.036 * dip,
          y: -spec.magPullDropM - 0.055 * dip,
          z: 0.02 + 0.025 * dip
        };
        magRot2 = {
          x: u * spec.magFlipDeg * DEG_TO_RAD,
          y: 0.22 * dip,
          z: 0.28 * dip
        };
      } else if (t < 0.85) {
        stage2 = "insert";
        const u = easeInOutCubic(seg(t, 0.6, isArProf ? 0.77 : 0.85)); // seat hold 0.77-0.85 for ar
        magAttach2 = t < commitNorm ? "leftHand" : "weapon";
        lhMode2 = "magwell";
        lhBlend2 = 1;
        magPull2 = 1 - u;
        magOff2 = {
          x: -0.018 * (1 - u),
          y: -spec.magPullDropM * (1 - u),
          z: 0.018 * (1 - u)
        };
      } else {
        stage2 = "recover";
        lhMode2 = "magwell";
        lhBlend2 = 1 - easeInOutCubic(seg(t, 0.85, 1));
      }
      return {
        active: t > 0 && t < 1,
        progress: t,
        profile: prof,
        isEmpty: false,
        stage: stage2,
        magCommitNorm: commitNorm,
        weaponPosOffset: {
          x: -0.018 * cf2,
          y: -0.048 * cf2 + tap2,
          z: 0.02 * cf2
        },
        weaponRotOffsetRad: {
          x: pitch2 + tap2 * 1.4,
          y: yaw2,
          z: roll2
        },
        magAttach: magAttach2,
        magPull: magPull2,
        magOffsetM: magOff2,
        magRotRad: magRot2,
        slideOffsetM: 0,
        chargePull: 0,
        leftHandMode: lhMode2,
        leftHandBlend: lhBlend2,
        rightHandMode: "rest",
        rightHandBlend: 0,
        shellIndex: 0,
        shellPhase: 0
      };
    }
    const cIn = easeInOutCubic(seg(t, 0, 0.12));
    const cOut = easeInOutCubic(seg(t, 0.9, 1));
    const cf = cIn * (1 - cOut);
    const roll = cf * spec.cantRollDeg * DEG_TO_RAD;
    const pitch = cf * spec.cantPitchDeg * DEG_TO_RAD;
    const yaw = cf * spec.cantYawRad;
    const tap = Math.sin(seg(t, 0.62, 0.68) * Math.PI) * 0.015;
    let magAttach = "weapon";
    let magPull = 0;
    let magOff = { x: 0, y: 0, z: 0 };
    let magRot = { x: 0, y: 0, z: 0 };
    let lhMode = "rest";
    let lhBlend = 0;
    let chargePull = spec.isSlideLockPistol ? 1 : 0;
    let stage = "cant";
    if (t < 0.12) {
      stage = "cant";
      lhMode = "magwell";
      lhBlend = easeInOutCubic(seg(t, 0.02, 0.12));
    } else if (t < 0.3) {
      stage = "drop";
      const u = easeInOutCubic(seg(t, 0.12, 0.3));
      magAttach = "leftHand";
      lhMode = "magwell";
      lhBlend = 1;
      magPull = u;
      magOff = {
        x: -0.02 * u,
        y: -spec.magPullDropM * u,
        z: 0.02 * u
      };
    } else if (t < 0.49) {
      stage = "pouch";
      const u = easeInOutCubic(seg(t, 0.3, 0.49));
      const dip = Math.sin(u * Math.PI);
      magAttach = "leftHand";
      lhMode = "pouch";
      lhBlend = 1;
      magPull = 1;
      magOff = {
        x: -0.02 - 0.04 * dip,
        y: -spec.magPullDropM - 0.06 * dip,
        z: 0.02 + 0.03 * dip
      };
      magRot = {
        x: u * spec.magFlipDeg * DEG_TO_RAD,
        y: 0.25 * dip,
        z: 0.35 * dip
      };
    } else if (t < 0.68) {
      stage = "insert";
      const u = easeInOutCubic(seg(t, 0.49, 0.68));
      magAttach = t < commitNorm ? "leftHand" : "weapon";
      lhMode = "magwell";
      lhBlend = 1;
      magPull = 1 - u;
      magOff = {
        x: -0.02 * (1 - u),
        y: -spec.magPullDropM * (1 - u),
        z: 0.02 * (1 - u)
      };
    } else if (t < 0.9) {
      stage = "charge";
      const u4 = seg(t, 0.68, 0.9);
      magAttach = "weapon";
      lhMode = spec.isSlideLockPistol ? "slideRack" : "chargeHandle";
      lhBlend = u4 < 0.85 ? 1 : 1 - (u4 - 0.85) / 0.15;
      if (spec.isSlideLockPistol) {
        if (u4 < 0.28) chargePull = 1;
        else if (u4 <= 0.54) chargePull = 1 + 0.18 * easeInOutCubic((u4 - 0.28) / 0.26);
        else if (u4 <= 0.78) chargePull = 1.18 * (1 - easeInQuad((u4 - 0.54) / 0.24));
        else chargePull = 0;
      } else {
        if (prof === "ar") {
          // AR charging handle: crisp pull, short hold at full open so bolt check reads, hard snap home
          if (u4 >= 0.14 && u4 <= 0.44) chargePull = easeInOutCubic((u4 - 0.14) / 0.30);
          else if (u4 > 0.44 && u4 <= 0.62) chargePull = 1.0;
          else if (u4 > 0.62 && u4 <= 0.80) chargePull = 1 - easeInQuad((u4 - 0.62) / 0.18);
          else chargePull = 0;
        } else {
          if (u4 >= 0.16 && u4 <= 0.6) chargePull = easeInOutCubic((u4 - 0.16) / 0.44);
          else if (u4 > 0.6 && u4 <= 0.84) chargePull = 1 - easeInQuad((u4 - 0.6) / 0.24);
          else chargePull = 0;
        }
      }
    } else {
      stage = "recover";
      chargePull = 0;
      lhMode = spec.isSlideLockPistol ? "slideRack" : "chargeHandle";
      lhBlend = 1 - easeInOutCubic(seg(t, 0.9, 1));
    }
    const slideOffsetM = chargePull * spec.chargeTravelM;
    return {
      active: t > 0 && t < 1,
      progress: t,
      profile: prof,
      isEmpty: true,
      stage,
      magCommitNorm: commitNorm,
      weaponPosOffset: {
        x: -0.02 * cf,
        y: -0.052 * cf + tap,
        z: 0.022 * cf + slideOffsetM * 0.18
      },
      weaponRotOffsetRad: {
        x: pitch + chargePull * 0.045,
        y: yaw,
        z: roll
      },
      magAttach,
      magPull,
      magOffsetM: magOff,
      magRotRad: magRot,
      slideOffsetM,
      chargePull,
      leftHandMode: lhMode,
      leftHandBlend: lhBlend,
      rightHandMode: "rest",
      rightHandBlend: 0,
      shellIndex: 0,
      shellPhase: 0
    };
  }
  function collectReloadSoundCues(prevProgress, nextProgress, profile, isEmpty, shellsToLoad = 1, prevShellsInserted = 0, nextShellsInserted = 0) {
    const cues = [];
    const p0 = clamp01(prevProgress);
    const p1 = clamp01(nextProgress);
    if (p1 <= p0) return cues;
    const prof = resolveReloadProfile(void 0, profile, profile);
    const crossed = (threshold) => p0 < threshold && p1 >= threshold;
    if (prof === "shotgun") {
      const shells = Math.max(1, Math.round(shellsToLoad || 1));
      const spec2 = WEAPON_RELOAD_SPECS.shotgun;
      const enter = spec2.shotgunEnterSec ?? 0.22;
      const perShell = spec2.shotgunShellSec ?? 0.36;
      const exit = isEmpty ? spec2.shotgunEmptyExitSec ?? 0.34 : spec2.shotgunTacticalExitSec ?? 0.16;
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
      if (crossed(0.2)) cues.push("mag_out");
      if (crossed(0.71)) cues.push("mag_in");
      if (crossed(0.84)) cues.push("charge_release");
      return cues;
    }
    const commitThreshold = getMagCommitNorm(prof, isEmpty);
    if (!isEmpty) {
      if (crossed(0.15)) cues.push("mag_out");
      if (crossed(commitThreshold)) cues.push("mag_in");
      return cues;
    }
    const spec = WEAPON_RELOAD_SPECS[prof];
    if (crossed(0.12)) cues.push("mag_out");
    if (crossed(commitThreshold)) cues.push("mag_in");
    if (spec.isSlideLockPistol) {
      if (crossed(0.74)) cues.push("slide_back");
      if (crossed(0.83)) cues.push("slide_forward");
    } else {
      if (crossed(0.72)) cues.push("charge_pull");
      if (crossed(0.84)) cues.push("charge_release");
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
    const isArDraw = st.toWeapon === "ar" || st.toSlot === "primary";
    const effOvershoot = isArDraw ? Math.max(overshoot, 1.92) : overshoot;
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
      st.pitchOffsetRad = (isArDraw ? -0.44 : -0.4) * (1 - eased);
      st.rollOffsetRad = (isArDraw ? 0.17 : 0.14) * (1 - eased);
    }
    return st;
  }
  // Procedural FPP inspect animation for Vanguard AR-2 (ar_2):
  // 8+ distinct moves with 5-10 frame hold beats, synchronized charging-handle pull,
  // clean start/end at straight hip pose, never closer than 4cm to the camera eye.
  function sampleInspectAr2(progress) {
    const t = clamp01(progress);
    if (t <= 0 || t >= 1) {
      return {
        active: false,
        progress: t,
        profile: "ar",
        isInspect: true,
        stage: "idle",
        weaponPosOffset: { x: 0, y: 0, z: 0 },
        weaponRotOffsetRad: { x: 0, y: 0, z: 0 },
        magAttach: "weapon",
        magPull: 0,
        magOffsetM: { x: 0, y: 0, z: 0 },
        magRotRad: { x: 0, y: 0, z: 0 },
        slideOffsetM: 0,
        chargePull: 0,
        leftHandMode: "rest",
        leftHandBlend: 0,
        rightHandMode: "rest",
        rightHandBlend: 0
      };
    }
    const spec = WEAPON_RELOAD_SPECS.ar;
    let px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0;
    let chargePull = 0, lhMode = "rest", lhBlend = 0, stage = "presentLeft";
    if (t < 0.12) {
      const u = easeInOutCubic(seg(t, 0, 0.12));
      stage = "presentLeft";
      px = -0.022 * u; py = -0.008 * u; pz = 0.018 * u;
      rx = 0.09 * u; ry = 0.22 * u; rz = 0.30 * u;
    } else if (t < 0.20) {
      stage = "holdLeft";
      px = -0.022; py = -0.008; pz = 0.018;
      rx = 0.09; ry = 0.22; rz = 0.30;
    } else if (t < 0.33) {
      const u = easeInOutCubic(seg(t, 0.20, 0.33));
      stage = "rollPort";
      px = -0.022 + 0.016 * u; py = -0.008 - 0.016 * u; pz = 0.018 + 0.014 * u;
      rx = 0.09 + 0.05 * u; ry = 0.22 - 0.36 * u; rz = 0.30 - 0.52 * u;
    } else if (t < 0.41) {
      stage = "holdPort";
      px = -0.006; py = -0.024; pz = 0.032;
      rx = 0.14; ry = -0.14; rz = -0.22;
    } else if (t < 0.56) {
      const uReach = easeInOutCubic(seg(t, 0.41, 0.46));
      const uPull = easeInOutCubic(seg(t, 0.46, 0.56));
      stage = "boltPull";
      px = -0.006 - 0.014 * uPull; py = -0.024 + 0.012 * uPull; pz = 0.032 + 0.010 * uPull;
      rx = 0.14 - 0.03 * uPull; ry = -0.14 + 0.34 * uPull; rz = -0.22 + 0.46 * uPull;
      lhMode = "chargeHandle"; lhBlend = uReach; chargePull = 0.88 * uPull;
    } else if (t < 0.65) {
      stage = "holdBoltOpen";
      px = -0.020; py = -0.012; pz = 0.042;
      rx = 0.11; ry = 0.20; rz = 0.24;
      lhMode = "chargeHandle"; lhBlend = 1; chargePull = 0.88;
    } else if (t < 0.75) {
      const uSnap = easeInQuad(seg(t, 0.65, 0.70));
      const bump = Math.sin(seg(t, 0.69, 0.74) * Math.PI) * 0.013;
      const uRel = easeInOutCubic(seg(t, 0.70, 0.75));
      stage = "boltRelease";
      px = -0.020; py = -0.012 + bump; pz = 0.042 - 0.018 * uSnap;
      rx = 0.11 + bump * 1.4; ry = 0.20; rz = 0.24;
      lhMode = "chargeHandle"; lhBlend = 1 - uRel; chargePull = 0.88 * (1 - uSnap);
    } else if (t < 0.84) {
      const u = easeInOutCubic(seg(t, 0.75, 0.84));
      stage = "checkMagwell";
      px = -0.020 + 0.008 * u; py = -0.012 + 0.006 * u; pz = 0.024 - 0.012 * u;
      rx = 0.11 - 0.04 * u; ry = 0.20 + 0.06 * u; rz = 0.24 + 0.08 * u;
    } else {
      const u = easeOutBack(seg(t, 0.84, 1.0), 1.35);
      const k = 1 - u;
      stage = "returnHip";
      px = -0.012 * k; py = -0.006 * k; pz = 0.012 * k;
      rx = 0.07 * k; ry = 0.26 * k; rz = 0.32 * k;
    }
    return {
      active: true,
      progress: t,
      profile: "ar",
      isInspect: true,
      stage,
      weaponPosOffset: { x: px, y: py, z: pz },
      weaponRotOffsetRad: { x: rx, y: ry, z: rz },
      magAttach: "weapon",
      magPull: 0,
      magOffsetM: { x: 0, y: 0, z: 0 },
      magRotRad: { x: 0, y: 0, z: 0 },
      slideOffsetM: chargePull * spec.chargeTravelM,
      chargePull,
      leftHandMode: lhMode,
      leftHandBlend: lhBlend,
      rightHandMode: "rest",
      rightHandBlend: 0
    };
  }
  function sampleKnifeSwing(variant, progress) {
    const t = clamp01(progress);
    const v = variant === "slash_rl" ? "slash_rl" : variant === "stab" ? "stab" : "slash_lr";
    if (t <= 0 || t >= 1) {
      return {
        active: false,
        variant: v,
        progress: t,
        posX: 0,
        posY: 0,
        posZ: 0,
        rotX: 0,
        rotY: 0,
        rotZ: 0
      };
    }
    if (v === "stab") {
      const wind2 = easeInOutCubic(seg(t, 0, 0.24));
      const thrust = easeOutBack(seg(t, 0.24, 0.48), 1.25);
      const recover2 = easeInOutCubic(seg(t, 0.48, 1));
      const lunge = thrust * (1 - recover2);
      const pull = wind2 * (1 - thrust);
      return {
        active: true,
        variant: "stab",
        progress: t,
        posX: -0.05 * lunge,
        posY: -0.02 * pull + 0.045 * lunge,
        posZ: 0.06 * pull - 0.26 * lunge,
        rotX: -0.25 * pull + 0.32 * lunge,
        rotY: 0.16 * lunge,
        rotZ: 0.22 * pull - 0.48 * lunge
      };
    }
    const dir = v === "slash_rl" ? -1 : 1;
    const wind = easeInOutCubic(seg(t, 0, 0.22));
    const slash = easeInOutCubic(seg(t, 0.22, 0.56));
    const recover = easeInOutCubic(seg(t, 0.56, 1));
    const env = (wind * 0.35 + slash * 0.65) * (1 - recover);
    const sweep = (-0.35 + 1.35 * slash) * (1 - recover);
    return {
      active: true,
      variant: v,
      progress: t,
      posX: dir * (0.09 * wind * (1 - slash) - 0.28 * sweep),
      posY: 0.08 * wind * (1 - slash) - 0.04 * sweep,
      posZ: -0.18 * env,
      rotX: -0.35 * wind * (1 - slash) - 0.55 * sweep,
      rotY: dir * (-0.42 * wind * (1 - slash) + 1.15 * sweep),
      rotZ: dir * (0.65 * wind * (1 - slash) - 1.35 * sweep)
    };
  }

  // src/game/weaponAnimationsRuntime.ts
  var _noiseBuf = null;
  function ensureNoiseBuffer(ctx) {
    if (_noiseBuf && _noiseBuf.sampleRate === ctx.sampleRate) return _noiseBuf;
    const len = Math.floor(ctx.sampleRate * 0.35);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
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
    o.connect(g);
    g.connect(out);
    o.start(t0);
    o.stop(t0 + dur + 0.01);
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
    src.connect(flt);
    flt.connect(g);
    g.connect(out);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }
  function recordCueLog(kind, cue, weaponClass, catalogId) {
    const g = globalThis;
    const rec = {
      kind,
      cue,
      weaponClass: weaponClass || "ar",
      catalogId: catalogId || "",
      atMs: Math.round(typeof performance !== "undefined" ? performance.now() : Date.now())
    };
    if (!Array.isArray(g.__WEAPON_ANIM_SOUND_LOG__)) {
      g.__WEAPON_ANIM_SOUND_LOG__ = [];
    }
    g.__WEAPON_ANIM_SOUND_LOG__.push(rec);
    if (g.__WEAPON_ANIM_SOUND_LOG__.length > 80) {
      g.__WEAPON_ANIM_SOUND_LOG__.shift();
    }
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
  var _v0 = null;
  var _v1 = null;
  var _v2 = null;
  var _v3 = null;
  var _v4 = null;
  var _v5 = null;
  var _q0 = null;
  var _q1 = null;
  var _q2 = null;
  var _q3 = null;
  function initMath(T) {
    if (_v0) return true;
    if (!T || !T.Vector3 || !T.Quaternion) return false;
    _v0 = new T.Vector3();
    _v1 = new T.Vector3();
    _v2 = new T.Vector3();
    _v3 = new T.Vector3();
    _v4 = new T.Vector3();
    _v5 = new T.Vector3();
    _q0 = new T.Quaternion();
    _q1 = new T.Quaternion();
    _q2 = new T.Quaternion();
    _q3 = new T.Quaternion();
    return true;
  }
  function toRawSocket(pos, cs) {
    const s = Math.max(0.01, Number(cs) || 0.16);
    if (!pos || pos.length < 3) return [0, 0, 0];
    return [-Number(pos[2] || 0) / s, Number(pos[1] || 0) / s, Number(pos[0] || 0) / s];
  }
  function buildPartsForEntry(vm, entry, T) {
    if (!vm || !vm.fppWeaponWrapper || !entry || !T || !T.Group || !T.Mesh || !T.BoxGeometry) {
      return null;
    }
    const cache = vm._weaponAnimPartsCache || (vm._weaponAnimPartsCache = /* @__PURE__ */ new Map());
    const key = String(entry.id || entry.file || "gun");
    if (cache.has(key)) return cache.get(key);
    const cs = Number(entry.scale) || 0.16;
    const root = new T.Group();
    root.name = `vmAnimParts_${key}`;
    const magBodyMat = new T.MeshStandardMaterial({
      color: entry.magColor || "#1e242d",
      roughness: 0.54,
      metalness: 0.28,
      flatShading: true
    });
    const brassMat = new T.MeshStandardMaterial({
      color: 14198862,
      roughness: 0.28,
      metalness: 0.86,
      flatShading: true
    });
    const steelMat = new T.MeshStandardMaterial({
      color: 10400457,
      roughness: 0.26,
      metalness: 0.88,
      flatShading: true
    });
    const shellRedMat = new T.MeshStandardMaterial({
      color: 13183530,
      roughness: 0.42,
      metalness: 0.15,
      flatShading: true
    });
    const magAnchor = new T.Group();
    const mRaw = entry.sockets && entry.sockets.mag && entry.sockets.mag.pos ? toRawSocket(entry.sockets.mag.pos, cs) : [0.85, -0.25, 0];
    magAnchor.position.set(mRaw[0], mRaw[1], mRaw[2]);
    const dims = entry.magDims || [0.025, 0.115, 0.052];
    const rw = Math.max(0.1, (dims[2] || 0.052) / cs);
    const rh = Math.max(0.22, (dims[1] || 0.115) / cs);
    const rd = Math.max(0.08, (dims[0] || 0.025) / cs);
    const magGroup = new T.Group();
    const magMesh = new T.Mesh(new T.BoxGeometry(rw, rh, rd), magBodyMat);
    magMesh.castShadow = false;
    magMesh.receiveShadow = false;
    magMesh.frustumCulled = false;
    magGroup.add(magMesh);
    const magTip = new T.Mesh(new T.BoxGeometry(rw * 0.86, rh * 0.14, rd * 0.82), brassMat);
    magTip.position.y = rh * 0.48;
    magTip.frustumCulled = false;
    magGroup.add(magTip);
    const magHandGrip = new T.Object3D();
    magHandGrip.position.set(0, -rh * 0.18, -rd * 0.42);
    magGroup.add(magHandGrip);
    magGroup.visible = false;
    magAnchor.add(magGroup);
    root.add(magAnchor);
    const chgAnchor = new T.Group();
    const chg = entry.sockets && entry.sockets.charge || {
      pos: [0, 0.09, -0.12],
      travel: [0, 0, 0.05]
    };
    const cRaw = toRawSocket(chg.pos, cs);
    const tRaw = toRawSocket(chg.travel, cs);
    chgAnchor.position.set(cRaw[0], cRaw[1], cRaw[2]);
    const isPistolSlide = entry.reloadProfile === "pistol" || entry.class === "pistol";
    const isShotgun = entry.reloadProfile === "shotgun" || entry.class === "shotgun";
    const chgMesh = isPistolSlide ? new T.Mesh(new T.BoxGeometry(0.95, 0.14, 0.18), steelMat) : new T.Mesh(new T.BoxGeometry(0.18, 0.11, 0.22), steelMat);
    chgMesh.castShadow = false;
    chgMesh.receiveShadow = false;
    chgMesh.frustumCulled = false;
    if (isShotgun) chgMesh.visible = false;
    const chgHandGrip = new T.Object3D();
    chgHandGrip.position.set(isPistolSlide ? -0.1 : -0.05, isPistolSlide ? -0.18 : -0.22, isPistolSlide ? -0.16 : -0.18);
    chgMesh.add(chgHandGrip);
    chgAnchor.add(chgMesh);
    root.add(chgAnchor);
    const shellGroup = new T.Group();
    const hull = new T.Mesh(new T.CylinderGeometry(0.068, 0.068, 0.42, 8), shellRedMat);
    hull.rotation.z = Math.PI * 0.5;
    hull.frustumCulled = false;
    const rim = new T.Mesh(new T.CylinderGeometry(0.073, 0.073, 0.12, 8), brassMat);
    rim.rotation.z = Math.PI * 0.5;
    rim.position.x = -0.16;
    rim.frustumCulled = false;
    shellGroup.add(hull);
    shellGroup.add(rim);
    shellGroup.visible = false;
    magAnchor.add(shellGroup);
    const bundle = {
      key,
      cs,
      root,
      magAnchor,
      magGroup,
      magHandGrip,
      chgAnchor,
      chgMesh,
      chgHandGrip,
      chgTravelRaw: tRaw,
      shellGroup,
      isPistolSlide,
      isShotgun: entry.reloadProfile === "shotgun" || entry.class === "shotgun"
    };
    cache.set(key, bundle);
    return bundle;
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
  }
  function restoreRestLeftArm(vm) {
    const rest = vm && vm._restLeftArmQuats;
    if (!rest) return;
    for (const k of Object.keys(rest)) {
      const item = rest[k];
      if (item && item[0]) {
        item[0].quaternion.set(item[1], item[2], item[3], item[4]);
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
    const uL = uPair[0];
    const fL = fPair[0];
    const hL = hPair[0];
    const bl = clamp01(blend);
    if (bl <= 2e-3) return false;
    restoreRestLeftArm(vm);
    vm.fppRigGroup.updateMatrixWorld(true);
    uL.getWorldPosition(_v0);
    fL.getWorldPosition(_v1);
    hL.getWorldPosition(_v2);
    const L1 = Math.max(0.05, _v0.distanceTo(_v1));
    const L2 = Math.max(0.05, _v1.distanceTo(_v2));
    _v3.copy(_v2).lerp(targetWorld, bl);
    _v4.subVectors(_v3, _v0);
    const rawDist = _v4.length();
    if (rawDist < 1e-5) return false;
    const maxReach = (L1 + L2) * 0.992;
    const minReach = Math.abs(L1 - L2) + 0.02;
    const d = Math.max(minReach, Math.min(maxReach, rawDist));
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
    fL.getWorldPosition(_v0);
    hL.getWorldPosition(_v1);
    _v1.sub(_v0).normalize();
    _v5.subVectors(_v3, _v0).normalize();
    _q0.setFromUnitVectors(_v1, _v5);
    fL.getWorldQuaternion(_q1);
    setBoneWorldQuat(fL, _q2.multiplyQuaternions(_q0, _q1));
    fL.updateMatrixWorld(true);
    return true;
  }
  function syncViewmodelReload(vm, entry, reloadSample, boltSample, slideKick, isWeaponEmpty, T) {
    if (!vm || !vm.fppWeaponWrapper) return false;
    const activeGun = vm.activeWeapon && vm.activeWeapon !== "knife" && vm.activeWeapon !== "grenade";
    if (!activeGun || !entry) {
      restoreRestLeftArm(vm);
      return false;
    }
    const bundle = buildPartsForEntry(vm, entry, T);
    if (!bundle) return false;
    if (bundle.root.parent !== vm.fppWeaponWrapper) {
      vm.fppWeaponWrapper.add(bundle.root);
    }
    const wrapScale = Math.max(0.02, Number(vm.activeGripCfg && vm.activeGripCfg.scale) || bundle.cs || 0.16);
    const rs = reloadSample && reloadSample.active ? reloadSample : null;
    const bs = boltSample && boltSample.active ? boltSample : null;
    let pullNorm = 0;
    if (rs) {
      pullNorm = rs.chargePull || 0;
    } else if (bs) {
      pullNorm = bs.boltPull || 0;
    } else if (bundle.isPistolSlide && isWeaponEmpty) {
      pullNorm = 1;
    } else if (bundle.isPistolSlide && slideKick > 0) {
      pullNorm = Math.min(1, slideKick);
    }
    bundle.chgMesh.position.set(
      bundle.chgTravelRaw[0] * pullNorm,
      bundle.chgTravelRaw[1] * pullNorm,
      bundle.chgTravelRaw[2] * pullNorm
    );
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
    vm.fppMotionGroup.updateMatrixWorld(true);
    if (rs && rs.leftHandBlend > 0.01 && initMath(T) && _v5) {
      const mode = rs.leftHandMode || "rest";
      let handled = false;
      if (mode === "magwell" || mode === "pouch") {
        if (bundle.magGroup.visible) {
          bundle.magHandGrip.getWorldPosition(_v5);
        } else {
          bundle.magAnchor.getWorldPosition(_v5);
        }
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      } else if (mode === "shellPort") {
        bundle.magAnchor.getWorldPosition(_v5);
        if (bundle.shellGroup.visible) {
          bundle.shellGroup.getWorldPosition(_v5);
        }
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      } else if (mode === "chargeHandle" || mode === "slideRack") {
        bundle.chgHandGrip.getWorldPosition(_v5);
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      }
      if (!handled) restoreRestLeftArm(vm);
    } else {
      restoreRestLeftArm(vm);
    }
    const animSummary = {
      reloadActive: !!rs,
      reloadStage: rs ? rs.stage : "idle",
      leftHandMode: rs ? rs.leftHandMode : "rest",
      magDetached: !!(rs && rs.magAttach === "leftHand"),
      slidePull: Number(pullNorm.toFixed(3))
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
    resolveReloadProfile,
    getReloadDurationSec,
    getMagCommitNorm,
    sampleReload,
    collectReloadSoundCues,
    sampleKnifeSwing,
    beginSwapState,
    stepSwapState,
    playReloadMoment,
    playSwapMoment,
    playKnifeSwingSound,
    cacheRestLeftArm,
    restoreRestLeftArm,
    syncViewmodelReload,
    sampleInspectAr2
  };
  if (typeof window !== "undefined") {
    window.__WEAPON_ANIM__ = runtimeApi;
  } else if (typeof globalThis !== "undefined") {
    globalThis.__WEAPON_ANIM__ = runtimeApi;
  }
})();
