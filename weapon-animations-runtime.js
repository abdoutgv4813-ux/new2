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
      tacticalReloadSec: 2.95,
      emptyReloadSec: 2.95,
      tacticalMagCommitNorm: 0.68,
      emptyMagCommitNorm: 0.68,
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
      kind: "smg", scaleFac: 1.0, boltTravelRaw: -0.0052,
      magDropRaw: [0.0004, 0.0018, -0.0095],
      magGripRaw: [0.0, 0.0020, -0.0075], boltGripRaw: [0.0022, 0.0016, -0.0018]
    },
    submachine_gun_3: {
      kind: "smg", scaleFac: 1.0, boltTravelRaw: -0.0052,
      magDropRaw: [0.0004, 0.0018, -0.0090],
      magGripRaw: [0.0, 0.0020, -0.0070], boltGripRaw: [0.0022, 0.0016, -0.0018]
    },
    pistol_1: {
      kind: "pistol", scaleFac: 1.0, boltTravelRaw: -0.0052,
      magDropRaw: [-0.0022, 0.0014, -0.0068],
      magGripRaw: [-0.0008, 0.0022, -0.0046], boltGripRaw: [-0.0048, 0.0022, -0.0020],
      triggerPivotWrap: [0.374, 0.249, 0.0],
      barrelSpec: { x0: 0.0056, x1: 0.0144, y: 0.0, z: 0.00545, r: 0.00072 }
    },
    pistol_3: {
      kind: "pistol", scaleFac: 1.0, boltTravelRaw: -0.0052,
      magDropRaw: [-0.0022, 0.0014, -0.0068],
      magGripRaw: [-0.0008, 0.0022, -0.0046], boltGripRaw: [-0.0048, 0.0022, -0.0020],
      triggerPivotWrap: [0.374, 0.231, 0.0],
      barrelSpec: { x0: 0.0056, x1: 0.0146, y: 0.0, z: 0.00610, r: 0.00074 }
    },
    pistol_5: {
      kind: "pistol", scaleFac: 1.0, boltTravelRaw: -0.0052,
      magDropRaw: [-0.0022, 0.0014, -0.0068],
      magGripRaw: [-0.0008, 0.0022, -0.0046], boltGripRaw: [-0.0046, 0.0024, -0.0018],
      triggerPivotWrap: [0.374, 0.229, 0.0],
      barrelSpec: { x0: 0.0052, x1: 0.0140, y: 0.0, z: 0.00540, r: 0.00074 }
    },
    pistol_6: {
      kind: "pistol", scaleFac: 1.0, boltTravelRaw: -0.0056,
      magDropRaw: [-0.0022, 0.0014, -0.0068],
      magGripRaw: [-0.0008, 0.0022, -0.0046], boltGripRaw: [-0.0068, 0.0022, -0.0020],
      triggerPivotWrap: [0.376, 0.250, 0.0],
      barrelSpec: { x0: 0.0086, x1: 0.0198, y: 0.0, z: 0.00555, r: 0.00078 }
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
      kind: "sniper", scaleFac: 1.0, boltTravelRaw: -0.0058,
      magDropRaw: [0.0, 0.0032, -0.0068],
      magGripRaw: [0.0, 0.0018, -0.0028], boltGripRaw: [0.0002, -0.0028, -0.0004],
      muzzleFromMagRaw: [0.04831, 0.00001, 0.00696],
      magMinZ: -0.00232, magTopZ: 0.00075
    },
    sniper_rifle_3: {
      kind: "sniper", scaleFac: 1.0, boltTravelRaw: -0.0058,
      magDropRaw: [0.0, 0.0030, -0.0062],
      magGripRaw: [0.0, 0.0018, -0.0026], boltGripRaw: [0.0002, -0.0028, -0.0004],
      muzzleFromMagRaw: [0.04661, -0.00001, 0.00428],
      magMinZ: -0.00100, magTopZ: 0.00125
    },
    sniper_rifle_4: {
      kind: "sniper", scaleFac: 1.0, boltTravelRaw: -0.0058,
      magDropRaw: [0.0, 0.0032, -0.0068],
      magGripRaw: [0.0, 0.0018, -0.0028], boltGripRaw: [0.0002, -0.0028, -0.0004],
      muzzleFromMagRaw: [0.04378, 0.0, 0.00596],
      magMinZ: -0.00243, magTopZ: 0.00075
    },
    sniper_rifle_5: {
      kind: "sniper", scaleFac: 1.0, boltTravelRaw: -0.0058,
      magDropRaw: [0.0, 0.0032, -0.0068],
      magGripRaw: [0.0, 0.0018, -0.0028], boltGripRaw: [0.0002, -0.0028, -0.0004],
      muzzleFromMagRaw: [0.04378, -0.00002, 0.00596],
      magMinZ: -0.00231, magTopZ: 0.00075,
      magPalmRaw: [0.0080, 0.0056, -0.0084],
      magBulletShowRaw: [0.0078, 0.0074, -0.0032]
    }
  };
  var DRAW_TIMINGS = {
    ar: { dropOutSec: 0.24, riseInSec: 0.56, totalSec: 0.80 },
    bullpup: { dropOutSec: 0.24, riseInSec: 0.56, totalSec: 0.80 },
    smg: { dropOutSec: 0.22, riseInSec: 0.53, totalSec: 0.75 },
    pistol: { dropOutSec: 0.24, riseInSec: 0.66, totalSec: 0.90 },
    revolver: { dropOutSec: 0.24, riseInSec: 0.66, totalSec: 0.90 },
    sniper: { dropOutSec: 0.28, riseInSec: 0.72, totalSec: 1.00 },
    shotgun: { dropOutSec: 0.28, riseInSec: 0.72, totalSec: 1.00 },
    shotgun_break: { dropOutSec: 0.26, riseInSec: 0.69, totalSec: 0.95 },
    lmg: { dropOutSec: 0.30, riseInSec: 0.75, totalSec: 1.05 }
  };
  var INSPECT_DURATIONS = {
    ar: 4.0,
    bullpup: 4.0,
    smg: 5.2,
    pistol: 3.5,
    revolver: 4.0,
    sniper: 7.0,
    shotgun: 5.5,
    shotgun_break: 4.6,
    lmg: 4.2
  };
  var INSPECT_SPRINT_DURATIONS = {
    pistol: 2.1
  };
  // Verified from ffmpeg PCM RMS envelopes of each existing reload MP3 (no synthesized audio used for draw/inspect)
  var RELOAD_AUDIO_SEGMENTS = {
    "ar_reload.mp3": {
      mag_out: { start: 0.21, dur: 0.28, gain: 0.92 },
      mag_in: { start: 0.59, dur: 0.24, gain: 0.95 },
      charge_pull: { start: 0.81, dur: 0.20, gain: 0.92 },
      charge_release: { start: 0.94, dur: 0.18, gain: 0.95 },
      draw: { start: 0.81, dur: 0.30, gain: 0.92 }
    },
    "AR_reload_2.mp3": {
      mag_out: { start: 0.14, dur: 0.22, gain: 0.92 },
      mag_in: { start: 0.94, dur: 0.22, gain: 0.95 },
      charge_pull: { start: 0.94, dur: 0.22, gain: 0.85 },
      charge_release: { start: 0.94, dur: 0.22, gain: 0.95 },
      draw: { start: 0.94, dur: 0.22, gain: 0.92 }
    },
    "smg_reload.mp3": {
      mag_out: { start: 0.04, dur: 0.20, gain: 0.92 },
      mag_in: { start: 0.34, dur: 0.18, gain: 0.95 },
      charge_pull: { start: 0.34, dur: 0.18, gain: 0.85 },
      charge_release: { start: 0.34, dur: 0.18, gain: 0.95 },
      draw: { start: 0.34, dur: 0.18, gain: 0.90 }
    },
    "pistol_reload.mp3": {
      mag_out: null,
      mag_in: null,
      slide_rack: { start: 0.05, dur: 0.23, gain: 0.95 },
      slide_back: { start: 0.05, dur: 0.23, gain: 0.88 },
      slide_forward: { start: 0.05, dur: 0.23, gain: 0.95 },
      draw: { start: 0.05, dur: 0.23, gain: 0.92 }
    },
    "shotgun_reload.mp3": {
      pump_open: { start: 0.05, dur: 0.23, gain: 0.92 },
      pump_close: { start: 0.05, dur: 0.23, gain: 0.95 },
      shell_insert: { start: 0.05, dur: 0.23, gain: 0.92 },
      draw: { start: 0.05, dur: 0.23, gain: 0.92 }
    },
    "shotgun_reload_3.mp3": {
      shell_insert: { start: 0.32, dur: 0.22, gain: 0.92 },
      pump_open: { start: 0.32, dur: 0.22, gain: 0.88 },
      pump_close: { start: 0.62, dur: 0.22, gain: 0.95 },
      draw: { start: 0.62, dur: 0.22, gain: 0.92 }
    },
    "revolver_reload.mp3": {
      charge_pull: { start: 0.31, dur: 0.24, gain: 0.92 },
      mag_out: null,
      mag_in: { start: 1.50, dur: 0.14, gain: 0.90 },
      charge_release: { start: 2.88, dur: 0.40, gain: 0.95 },
      draw: { start: 2.88, dur: 0.40, gain: 0.92 }
    },
    "sniper_reload.mp3": {
      charge_pull: { start: 0.29, dur: 0.26, gain: 0.92 },
      mag_out: { start: 1.21, dur: 0.20, gain: 0.92 },
      mag_in: { start: 1.43, dur: 0.19, gain: 0.95 },
      charge_release: { start: 2.59, dur: 0.34, gain: 0.95 },
      draw: { start: 2.59, dur: 0.34, gain: 0.92 }
    },
    "sniper_reload_2.mp3": {
      charge_pull: { start: 0.03, dur: 0.18, gain: 0.92 },
      mag_out: { start: 0.62, dur: 0.18, gain: 0.92 },
      mag_in: { start: 1.48, dur: 0.19, gain: 0.95 },
      charge_release: { start: 2.11, dur: 0.24, gain: 0.95 },
      draw: { start: 2.11, dur: 0.24, gain: 0.92 }
    }
  };
  var CATALOG_RELOAD_FILE = {
    ar_2: "ar_reload.mp3", ar_4: "ar_reload.mp3", ar_x: "AR_reload_2.mp3", bullpup_1: "AR_reload_2.mp3",
    smg_2: "smg_reload.mp3", smg_3: "smg_reload.mp3",
    pst_classic: "pistol_reload.mp3", pst_match: "pistol_reload.mp3", pst_std: "pistol_reload.mp3", pst_heavy: "pistol_reload.mp3",
    rev_mk1: "revolver_reload.mp3", rev_frontier: "revolver_reload.mp3", rev_cannon: "revolver_reload.mp3",
    sg_pump: "shotgun_reload.mp3", sg_sawed: "shotgun_reload.mp3", sg_hunter: "shotgun_reload_3.mp3", sg_tactical: "shotgun_reload_3.mp3",
    sn_1: "sniper_reload.mp3", sn_4: "sniper_reload.mp3", sn_3: "sniper_reload_2.mp3", sn_5: "sniper_reload_2.mp3"
  };
  var CLASS_RELOAD_FILE = {
    ar: "ar_reload.mp3", bullpup: "AR_reload_2.mp3", smg: "smg_reload.mp3",
    pistol: "pistol_reload.mp3", revolver: "revolver_reload.mp3",
    shotgun: "shotgun_reload.mp3", shotgun_break: "shotgun_reload.mp3",
    sniper: "sniper_reload.mp3", lmg: "ar_reload.mp3"
  };
  function getDrawTimings(profile, catalogId) {
    const prof = resolveReloadProfile(null, profile, null, catalogId);
    const t = DRAW_TIMINGS[prof] || DRAW_TIMINGS.ar;
    return { dropOutSec: t.dropOutSec, riseInSec: t.riseInSec, totalSec: t.totalSec, profile: prof };
  }
  function getInspectDurationSec(profile, catalogId, variant) {
    const prof = resolveReloadProfile(null, profile, null, catalogId);
    if (variant === "sprint" && INSPECT_SPRINT_DURATIONS[prof]) {
      return INSPECT_SPRINT_DURATIONS[prof];
    }
    return INSPECT_DURATIONS[prof] || INSPECT_DURATIONS.ar;
  }
  function resolveReloadAudioSegment(cue, weaponClass, catalogId, reloadFileHint) {
    const file = reloadFileHint || CATALOG_RELOAD_FILE[catalogId] || CLASS_RELOAD_FILE[weaponClass] || "ar_reload.mp3";
    const map = RELOAD_AUDIO_SEGMENTS[file];
    if (!map) return null;
    if (!(cue in map)) return null;
    const segDef = map[cue];
    if (!segDef) return { file, start: 0, dur: 0, gain: 0, silent: true };
    return { file, start: segDef.start, dur: segDef.dur, gain: segDef.gain ?? 0.92, silent: false };
  }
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

  // Shared revolver reload for Mk1 Revolver (rev_mk1), Frontier R3 (rev_frontier), and Cannon R5 (rev_cannon).
  // Uses 3 separate smoothly eased keyframe tracks mapped onto normalized t in [0..1] (reference span = 3.90 s):
  //   0.00 s (t=0.000): Idle pose
  //   0.50 s (t=0.128): Right hand only, gun raised, muzzle ~57%,39%. Left hand off-screen. Crosshair hidden.
  //   1.09 s (t=0.279): Cylinder swung wide LEFT on crane (~56%,62%), brass rims visible. Left hand peeking bottom.
  //   1.35 s (t=0.346): Left hand enters diagonally from bottom-left pinching brass cartridge (~45%,61%).
  //   1.90 s (t=0.487): Fingers reach cylinder (~51%,72%) pushing round 1 in; cartridge hides after insertion.
  //   2.33 s (t=0.597): Second push; hand partly covers cylinder; muzzle ~51%,44%.
  //   3.17 s (t=0.813): Left hand leaves downwards; gun closer & tilted up (muzzle ~48%,28%, cylinder ~56%,58%).
  //   3.57 s (t=0.915): Muzzle back on crosshair, crosshair visible, left hand gone, cylinder STILL open.
  //   End    (t=1.000): Cylinder snaps shut, ease back to idle.
  function sampleReloadRevolver(t, empty, commitNorm, ms, catalogId) {
    // Track 1: Right hand + Gun [t, px, py, pz, rxDeg, ryDeg, rzDeg]
    // Jacobian measured on rev_mk1 (484x368, fov 62):
    //   rest: muz=(55.3,69.8) cyl=(57.0,86.2); cyl open: cyl.x -= 5.8%
    //   +px 0.05 -> muz.x +5.6, cyl.x +8.0 | +py 0.05 -> muz.y -7.3, cyl.y -10.5
    //   +rx 15   -> muz.y -12.0, cyl.y -23.7 | +ry 15 -> muz.x -16.7, cyl.x -16.7
    //   +rz 15   -> muz.x +3.7, leans barrel UP-LEFT while exposing left cylinder when paired with -ry
    const gunTrack = [
      [0.000,  0.000,  0.000,  0.000,   0.0,    0.0,    0.0],
      [0.128, -0.042,  0.195,  0.032,  -4.0,   -4.0,   16.0],
      [0.279, -0.082,  0.190,  0.042, -10.0,  -12.0,   18.0],
      [0.346, -0.084,  0.182,  0.042, -10.0,  -12.0,   18.0],
      [0.487, -0.104,  0.148,  0.042,  -8.0,  -13.0,   17.0],
      [0.597, -0.112,  0.144,  0.042,  -8.0,  -12.0,   16.0],
      [0.720, -0.106,  0.160,  0.042, -10.0,  -13.0,   18.0],
      [0.813, -0.106,  0.192,  0.042, -11.0,  -11.0,   19.0],
      [0.915, -0.072,  0.156,  0.032,  -5.0,   -6.0,   12.0],
      [1.000,  0.000,  0.000,  0.000,   0.0,    0.0,    0.0]
    ];
    const gp = sampleTrack(gunTrack, t);
    const px = gp[0];
    const py = gp[1];
    const pz = Math.min(gp[2], 0.042);
    const rx = gp[3] * DEG_TO_RAD;
    const ry = gp[4] * DEG_TO_RAD;
    const rz = gp[5] * DEG_TO_RAD;

    // Track 2: Cylinder / Crane [t, swingNorm, spinRad]
    const cylTrack = [
      [0.000, 0.00, 0.00],
      [0.145, 0.00, 0.00],
      [0.245, 1.00, 0.00],
      [0.440, 1.00, 0.15],
      [0.510, 1.00, 0.85],
      [0.620, 1.00, 1.65],
      [0.813, 1.00, 2.05],
      [0.925, 1.00, 2.15],
      [0.975, 0.00, 3.10],
      [1.000, 0.00, 3.10]
    ];
    const cp = sampleTrack(cylTrack, t);
    const cylSwingNorm = clamp01(cp[0]);
    const cylSpinRad = cp[1];

    // Track 3: Left Hand in CAMERA space [t, x, y, z, blend, openAmt]
    // Independent of gun tilt/lift so hand stays strictly at target screen coords & exits deep below bottom edge.
    const lhTrack = [
      [0.000, -0.220, -0.600, -0.220, 0.00, 0.00],
      [0.035, -0.220, -0.600, -0.220, 1.00, 0.00],
      [0.220, -0.220, -0.600, -0.220, 1.00, 0.00],
      [0.279, -0.145, -0.255, -0.295, 1.00, 0.45],
      [0.346, -0.126, -0.056, -0.310, 1.00, 0.10],
      [0.420, -0.112, -0.082, -0.310, 1.00, 0.08],
      [0.487, -0.104, -0.096, -0.310, 1.00, 0.06],
      [0.542, -0.122, -0.118, -0.310, 1.00, 0.20],
      [0.597, -0.100, -0.088, -0.310, 1.00, 0.06],
      [0.675, -0.126, -0.168, -0.305, 1.00, 0.50],
      [0.760, -0.160, -0.285, -0.285, 1.00, 0.78],
      [0.813, -0.185, -0.365, -0.265, 1.00, 0.78],
      [0.880, -0.220, -0.600, -0.220, 1.00, 0.20],
      [0.955, -0.220, -0.600, -0.220, 1.00, 0.00],
      [1.000, -0.220, -0.600, -0.220, 0.45, 0.00]
    ];
    const lp = sampleTrack(lhTrack, t);
    const revLeftTarget = { x: lp[0], y: lp[1], z: lp[2] };
    const lhBlend = clamp01(lp[3]);
    const openAmt = clamp01(lp[4]);

    // Cartridge follows left hand pinch during entry + push 1 and push 2, hides cleanly after each insertion
    const revCartVisible = (t >= 0.295 && t <= 0.505) || (t >= 0.535 && t <= 0.625);
    const hideCrosshair = t > 0.030 && t < 0.885;

    let lhMode = "revolverDropAway";
    let lfMode = "revolverPinch";
    let lfBlend = 0;
    let lfCloseT = 1;
    let stage = "openCylinder";
    if (t < 0.205) {
      stage = "openCylinder";
      lhMode = "revolverDropAway";
      lfMode = "open"; lfBlend = 0;
    } else if (t < 0.300) {
      stage = "holdCylinderOpen";
      lhMode = "revolverLoad";
      lfMode = "open"; lfBlend = 0.65; lfCloseT = 0;
    } else if (t < 0.425) {
      stage = "pouch";
      lhMode = "revolverLoad";
      lfMode = "revolverPinch"; lfBlend = 1; lfCloseT = seg(t, 0.30, 0.34);
    } else if (t < 0.525) {
      stage = "insert";
      lhMode = "revolverInsert";
      lfMode = "revolverPinch"; lfBlend = 1; lfCloseT = 0.85;
    } else if (t < 0.650) {
      stage = "insert2";
      lhMode = "revolverInsert";
      lfMode = "revolverPinch"; lfBlend = 1; lfCloseT = 0.90;
    } else if (t < 0.875) {
      stage = "holdSeat";
      lhMode = "revolverLoad";
      lfMode = "open"; lfBlend = Math.max(0.2, openAmt); lfCloseT = 0;
    } else if (t < 0.925) {
      stage = "aimOpen";
      lhMode = "revolverDropAway";
      lfMode = "open"; lfBlend = 0;
    } else {
      stage = "recover";
      lhMode = "revolverDropAway";
      lfMode = "open"; lfBlend = 0;
    }

    return {
      active: true,
      progress: t,
      profile: "revolver",
      catalogId: catalogId || undefined,
      isRevolverNewReload: true,
      isEmpty: empty,
      stage,
      magCommitNorm: commitNorm,
      hideCrosshair,
      weaponPosOffset: { x: px, y: py, z: pz },
      weaponRotOffsetRad: { x: rx, y: ry, z: rz },
      magAttach: "hidden",
      magPull: 0,
      magOffsetM: { x: 0, y: 0, z: 0 },
      magRotRad: { x: 0, y: 0, z: 0 },
      magLocalOffset: { x: 0, y: 0, z: 0 },
      magLocalRotX: 0,
      magLocalRotY: 0,
      magLocalRotZ: 0,
      magVisible: false,
      revCartVisible,
      revLeftTarget,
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
        (stage === "holdSeat" ? 0.45 : 0) +
        (stage === "holdCylinderOpen" ? -0.18 : 0) +
        (stage === "aimOpen" ? 0.28 : 0) +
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

  // Shared frame-accurate choreography for Break-Action Sawed-Off Shotgun (sg_sawed), matched to TARGET 70924:
  //   0.00-0.18 openBreech:     lever twist, barrels hinge wide open (~64°), fast spent shell flicks up-right (~0.47s) + soft smoke
  //   0.18-0.36 holdBreechOpen: brief settle (no dead hold); breech angled cleanly to camera showing brass rim in right chamber + rising smoke
  //   0.36-0.50 showFreshShell: left hand rises from bottom-left holding fresh horizontal red/brass shell between thumb & fingertips
  //   0.50-0.62 alignShell:     left hand sweeps horizontally from left aligning shell straight with open left chamber axis
  //   0.62-0.72 insertShell:    shell (parented to barrels node) slides along +X chamber axis until only brass rim shows (commit @ 0.68)
  //   0.72-0.80 holdSeat:       left hand pulls back left with open spread fingers; seated brass rim clearly visible
  //   0.80-0.90 charge:         crisp upward-left flick snaps barrels completely shut (hinge/close curve untouched)
  //   0.90-1.00 recover:        smooth return to idle aim pose & forend grip
  function sampleSawedOffChoreography(t, empty, commitNorm, isInspect, prof, catalogId) {
    // Keyframes: [t, px, py, pz, rxDeg, ryDeg, rzDeg]
    // Pass 4 locked framing: ry ~+27.5° opens the breech toward the viewer showing BOTH tubes & brass rim,
    // px ~+0.242 keeps the breech cleanly right of the crosshair (TARGET 1.0).
    const keys = [
      [0.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0],
      [0.070,  0.112, -0.020,  0.016,   9.0,  12.5,   4.5],
      [0.180,  0.242, -0.046,  0.031,  19.0,  27.0,  11.0],
      [0.270,  0.250, -0.040,  0.032,  20.0,  28.5,  12.0],
      [0.360,  0.238, -0.046,  0.031,  19.2,  27.0,  11.2],
      [0.480,  0.246, -0.042,  0.032,  19.8,  28.0,  11.6],
      [0.580,  0.234, -0.046,  0.031,  18.8,  26.5,  10.8],
      [0.680,  0.242, -0.042,  0.032,  19.5,  27.5,  11.5],
      [0.760,  0.218, -0.039,  0.029,  17.5,  24.5,  10.0],
      [0.800,  0.190, -0.033,  0.024,  15.5,  21.0,   8.5],
      [0.860,  0.108, -0.017,  0.014,  12.0,  12.0,   4.2],
      [0.920,  0.038, -0.006,  0.005,   4.5,   4.0,   1.5],
      [1.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0]
    ];
    const p = sampleTrack(keys, t);
    const liveEnv = Math.sin(clamp01(t / 0.12) * Math.PI * 0.5) * Math.sin(clamp01((1 - t) / 0.12) * Math.PI * 0.5);
    const settleX = Math.sin(t * Math.PI * 7.0) * 0.0038 * liveEnv;
    const settleY = Math.cos(t * Math.PI * 5.0) * 0.0032 * liveEnv;
    const settleRot = Math.sin(t * Math.PI * 6.0) * 0.65 * liveEnv;
    const px = p[0] + settleX;
    const py = p[1] + settleY;
    const pz = Math.min(p[2], 0.032);
    const rx = (p[3] + settleRot * 0.6) * DEG_TO_RAD;
    const ry = (p[4] + settleRot) * DEG_TO_RAD;
    const rz = (p[5] + settleRot * 0.4) * DEG_TO_RAD;

    let barrelBreakNorm = 0;
    let leverTurnNorm = 0;
    let breakEjectVisible = false;
    let breakEjectPos = { x: 0, y: 0, z: 0 };
    let breakEjectRot = { x: 0, y: 0, z: 0 };
    let breakLoadVisible = false;
    let breakLoadPos = { x: 0, y: 0, z: 0 };
    let breakLoadRot = { x: 0, y: 0, z: 0 };
    let breakLoadPinchBlend = 0; // 1 = glued to live left index/thumb pinch, 0 = gun/barrel chamber pose
    let breakLoadSeated = false; // true = parented directly to barrels node & sliding along local +X chamber axis
    let breakLoadScale = 1.0;    // 1.0 in hand (bold TARGET readability) -> 0.55 bore fit inside barrel
    let breakChamberRimVisible = false;
    let breakSmokeAlpha = 0;
    let breakSmokeProg = 0;
    let lhMode = "rest", lhBlend = 0, lfMode = "rest", lfBlend = 0, lfCloseT = 1;
    let stage = isInspect ? "breakOpen" : "openBreech";

    // Shotgun_SawedOff raw local axes (relative to barrels hinge node [0.00831, 0, 0.0018]):
    //   +X = forward (along barrel tube), +Y = shooter LEFT (camera-facing side), +Z = UP
    //   LEFT empty bore center = (x: 0, y: +0.00089, z: +0.00224), outer r = 0.00071, inner r = 0.00043
    //   RIGHT loaded bore center = (x: 0, y: -0.00089, z: +0.00224)
    const chamberY = 0.00089;
    const chamberZ = 0.00224;
    const ejectStart = { x: -0.0006, y: -0.0006, z: 0.0029 };
    const ejectEnd   = { x: -0.0034, y: -0.0155, z: 0.0155 };
    // Fresh shell held in left hand (brass rim at -X, red hull at +X):
    //   Horizontal / gentle diagonal pointing RIGHT toward the open chamber (TARGET 1.4-1.8)
    const showPos  = { x:  0.0018, y: 0.0138, z: 0.0016 };
    const showRot  = { x: 0.14, y: 0.28, z: -1.04 };
    // Chamber-axis slide positions in BARRELS local space (+X = forward down bore):
    //   With shell scale 0.55: lip sits at -0.000704 + slideX, red hull spans [-0.00022, +0.00231] + slideX.
    //   At slideX = -0.0039, whole shell sits cleanly behind breech face; at slideX = +0.00062,
    //   entire red hull is inside barrel tube and ONLY the brass rim shows flush at x = -0.00008!
    const barrelEntryX = -0.00390;
    const barrelSeatX  =  0.00062;
    const seatPos  = { x: barrelSeatX, y: chamberY, z: chamberZ };
    const seatRot  = { x: 0.0, y: 0.0, z: 0.0 };

    // Fast spent-shell ejection helper: ~0.47s flight in 2.95s reload (t: 0.06 -> 0.22)
    const calcEject = (tt) => {
      const u = clamp01(seg(tt, 0.06, 0.22));
      const gravArc = 0.0074 * u * (1 - u);
      return {
        pos: {
          x: ejectStart.x + (ejectEnd.x - ejectStart.x) * u,
          y: ejectStart.y + (ejectEnd.y - ejectStart.y) * u,
          z: ejectStart.z + (ejectEnd.z - ejectStart.z) * u + gravArc
        },
        rot: { x: 0.4 + u * Math.PI * 2.2, y: 0.3 + u * Math.PI * 3.1, z: -0.8 + u * Math.PI * 1.9 }
      };
    };

    if (t >= 0.09 && t < 0.62) {
      breakSmokeProg = seg(t, 0.09, 0.62);
      breakSmokeAlpha = Math.sin(breakSmokeProg * Math.PI) * 0.68;
    }

    if (t < 0.18) {
      stage = isInspect ? "breakOpen" : "openBreech";
      leverTurnNorm = Math.sin(seg(t, 0.01, 0.13) * Math.PI);
      barrelBreakNorm = easeInOutCubic(seg(t, 0.03, 0.16));
      breakChamberRimVisible = t > 0.07;
      if (t >= 0.06) {
        breakEjectVisible = true;
        const ej = calcEject(t);
        breakEjectPos = ej.pos;
        breakEjectRot = ej.rot;
      }
      lhMode = "dropAway";
      lhBlend = easeInOutCubic(seg(t, 0.04, 0.16)) * 0.90;
      lfMode = "breakOpen"; lfBlend = lhBlend; lfCloseT = 0;
    } else if (t < 0.36) {
      stage = "holdBreechOpen";
      barrelBreakNorm = 1;
      breakChamberRimVisible = true;
      if (t < 0.225) {
        breakEjectVisible = true;
        const ej = calcEject(t);
        breakEjectPos = ej.pos;
        breakEjectRot = ej.rot;
      }
      const uPrep = easeInOutCubic(seg(t, 0.28, 0.36));
      lhMode = uPrep > 0.01 ? "breakShellLoad" : "dropAway";
      lhBlend = uPrep > 0.01 ? (0.35 + uPrep * 0.28) : (0.90 - seg(t, 0.18, 0.28) * 0.18);
      lfMode = "breakOpen"; lfBlend = 1; lfCloseT = uPrep * 0.35;
    } else if (t < 0.50) {
      stage = isInspect ? "shellTossCheck" : "showFreshShell";
      barrelBreakNorm = 1;
      breakChamberRimVisible = true;
      const u = easeInOutCubic(seg(t, 0.36, 0.46));
      const sway = Math.sin(seg(t, 0.36, 0.50) * Math.PI) * 0.0007;
      breakLoadVisible = t >= 0.37;
      breakLoadPinchBlend = 1;
      breakLoadSeated = false;
      breakLoadScale = 0.86;
      breakLoadPos = {
        x: showPos.x + sway * 0.5,
        y: showPos.y + 0.0018 * (1 - u),
        z: showPos.z - 0.0046 * (1 - u) + sway
      };
      breakLoadRot = { x: showRot.x, y: showRot.y, z: showRot.z + (1 - u) * 0.18 };
      lhMode = "breakShellLoad";
      lhBlend = Math.min(1, 0.64 + u * 0.36);
      lfMode = "breakPinch"; lfBlend = Math.min(1, 0.68 + u * 0.32); lfCloseT = 0.42;
    } else if (t < 0.62) {
      stage = "insertShell";
      barrelBreakNorm = 1;
      breakChamberRimVisible = true;
      breakLoadVisible = true;
      const u = easeInOutCubic(seg(t, 0.50, 0.62));
      // Smoothly bring the shell from bottom-left hand presentation straight onto the barrel's rear chamber entry axis
      breakLoadSeated = u >= 0.72;
      breakLoadPinchBlend = Math.max(0, 1 - u * 1.25);
      breakLoadScale = 0.86 + (0.55 - 0.86) * easeInOutCubic(seg(t, 0.51, 0.61));
      if (breakLoadSeated) {
        const uSlide = seg(u, 0.72, 1.0);
        breakLoadPos = { x: barrelEntryX + 0.00075 * uSlide, y: chamberY, z: chamberZ };
        breakLoadRot = seatRot;
      } else {
        const entryWorldApprox = { x: 0.0002, y: 0.0068, z: 0.0024 };
        breakLoadPos = {
          x: showPos.x + (entryWorldApprox.x - showPos.x) * u,
          y: showPos.y + (entryWorldApprox.y - showPos.y) * u,
          z: showPos.z + (entryWorldApprox.z - showPos.z) * u
        };
        breakLoadRot = {
          x: showRot.x + (0.0 - showRot.x) * u,
          y: showRot.y + (1.12 - showRot.y) * u,
          z: showRot.z + (0.0 - showRot.z) * u
        };
      }
      lhMode = "breakShellInsert";
      lhBlend = 1;
      lfMode = "breakPinch"; lfBlend = 1; lfCloseT = 0.52 + u * 0.16;
    } else if (t < 0.72) {
      stage = "insertShell";
      barrelBreakNorm = 1;
      breakChamberRimVisible = true;
      breakLoadVisible = true;
      breakLoadSeated = true;
      breakLoadPinchBlend = 0;
      breakLoadScale = 0.55;
      // Slide cleanly along barrels' own +X chamber axis until ONLY the brass rim shows (TARGET 2.0-2.3)
      const uSlide = easeInOutCubic(seg(t, 0.62, 0.71));
      const slideX = (barrelEntryX + 0.00075) + (barrelSeatX - (barrelEntryX + 0.00075)) * uSlide;
      breakLoadPos = { x: slideX, y: chamberY, z: chamberZ };
      breakLoadRot = seatRot;
      lhMode = "breakShellInsert";
      lhBlend = 1;
      lfMode = "breakPinch"; lfBlend = 1; lfCloseT = 0.68 - seg(t, 0.67, 0.72) * 0.25;
    } else if (t < 0.80) {
      stage = "holdSeat";
      barrelBreakNorm = 1;
      breakChamberRimVisible = true;
      breakLoadVisible = true;
      breakLoadSeated = true;
      breakLoadPinchBlend = 0;
      breakLoadScale = 0.55;
      breakLoadPos = seatPos;
      breakLoadRot = seatRot;
      const uPull = easeInOutCubic(seg(t, 0.72, 0.78));
      lhMode = "breakPalmOpen";
      lhBlend = 0.88 + uPull * 0.12;
      lfMode = "breakOpen"; lfBlend = 1; lfCloseT = 0;
    } else if (t < 0.90) {
      stage = isInspect ? "snapClose" : "charge";
      // Barrel closing flick — kept exact & untouched!
      const uShut = easeInQuad(seg(t, 0.80, 0.87));
      barrelBreakNorm = 1 - uShut;
      leverTurnNorm = Math.sin(seg(t, 0.84, 0.90) * Math.PI) * 0.55;
      breakChamberRimVisible = barrelBreakNorm > 0.14;
      breakLoadVisible = barrelBreakNorm > 0.16;
      breakLoadSeated = true;
      breakLoadPinchBlend = 0;
      breakLoadScale = 0.55;
      // Parented to barrels node -> zero extra rotation math needed!
      breakLoadPos = seatPos;
      breakLoadRot = seatRot;
      lhMode = "breakPalmOpen";
      lhBlend = 1 - easeInOutCubic(seg(t, 0.85, 0.90)) * 0.42;
      lfMode = "breakOpen"; lfBlend = 1; lfCloseT = 0;
    } else {
      stage = isInspect ? "returnIdle" : "recover";
      barrelBreakNorm = 0;
      const uRet = easeInOutCubic(seg(t, 0.90, 0.98));
      lhMode = "breakPalmOpen";
      lhBlend = 1 - uRet;
      lfMode = "breakOpen"; lfBlend = 1 - uRet; lfCloseT = uRet;
    }

    return {
      active: true,
      isInspect: !!isInspect,
      inspectVariant: isInspect ? "standing" : undefined,
      progress: t,
      profile: "shotgun",
      catalogId: catalogId || "sg_sawed",
      isEmpty: !!empty,
      stage,
      magCommitNorm: commitNorm,
      weaponPosOffset: { x: px, y: py, z: pz },
      weaponRotOffsetRad: { x: rx, y: ry, z: rz },
      magAttach: "hidden", magPull: 0,
      magOffsetM: { x: 0, y: 0, z: 0 },
      magRotRad: { x: 0, y: 0, z: 0 },
      magLocalOffset: { x: 0, y: 0, z: 0 },
      magLocalRotX: 0, magLocalRotY: 0, magLocalRotZ: 0,
      magVisible: false,
      slideOffsetM: 0, chargePull: 0,
      boltLiftNorm: 0, cylSwingNorm: 0, cylSpinRad: 0,
      barrelBreakNorm, leverTurnNorm, pumpPullNorm: 0, hammerCockNorm: 0,
      breakUseSplitShells: true,
      breakEjectVisible,
      breakEjectPos,
      breakEjectRot,
      breakLoadVisible,
      breakLoadPos,
      breakLoadRot,
      breakLoadPinchBlend,
      breakLoadSeated,
      breakLoadScale,
      breakChamberRimVisible,
      breakSmokeAlpha,
      breakSmokeProg,
      showPortShells: isInspect ? (t > 0.08 && t < 0.86) : false,
      tossShellVisible: isInspect ? breakEjectVisible : false,
      tossShellOffset: { x: 0, y: 0, z: 0 },
      tossShellRot: { x: 0, y: 0, z: 0 },
      leftHandMode: lhMode, leftHandBlend: lhBlend,
      leftFingerMode: lfMode, leftFingerBlend: lfBlend, leftFingerCloseT: lfCloseT,
      rightHandMode: "rest", rightHandBlend: 0,
      rightFingerMode: "shift", rightFingerBlend: 1,
      rightFingerShift: Math.max(-0.5, Math.min(0.85,
        (stage === "holdSeat" ? 0.52 : 0) +
        (stage === "holdBreechOpen" ? -0.22 : 0) +
        (stage === "charge" || stage === "snapClose" ? 0.36 : 0) +
        Math.sin(t * Math.PI * 2) * 0.14
      )),
      shellIndex: t > 0.68 ? 1 : 0, shellPhase: t
    };
  }

  function sampleReloadSawedOff(t, empty, commitNorm, ms) {
    return sampleSawedOffChoreography(t, empty, commitNorm, false, "shotgun", "sg_sawed");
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
      return sampleReloadRevolver(t, empty, commitNorm, ms, catalogId);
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

  function makeInspectResult(prof, catalogId, t, stage) {
    return {
      active: true,
      progress: t,
      profile: prof,
      isAk: catalogId === "ar_2" || catalogId === "ar_4",
      isInspect: true,
      stage,
      weaponPosOffset: { x: 0, y: 0, z: 0 },
      weaponRotOffsetRad: { x: 0, y: 0, z: 0 },
      weaponSpinRad: 0,
      weaponSpinAxis: "z",
      magAttach: "weapon",
      magPull: 0,
      magOffsetM: { x: 0, y: 0, z: 0 },
      magRotRad: { x: 0, y: 0, z: 0 },
      magLocalOffset: { x: 0, y: 0, z: 0 },
      magLocalRotX: 0,
      magLocalRotY: 0,
      magLocalRotZ: 0,
      magVisible: true,
      showBullets: false,
      showPortShells: false,
      tossShellVisible: false,
      tossShellOffset: { x: 0, y: 0, z: 0 },
      tossShellRot: { x: 0, y: 0, z: 0 },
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
      leftFingerFlexPhase: 0,
      rightHandMode: "rest",
      rightHandBlend: 0,
      rightFingerMode: "shift",
      rightFingerBlend: 1,
      rightFingerShift: 0
    };
  }

  // Rifle (~4.0s): tilt upward, left hand pulls mag, flips & tosses away, flexes fingers + open palm, inserts new mag, returns
  function sampleInspectRifle(prof, catalogId, t) {
    const ms = resolveSplitSpec(catalogId) || SPLIT_MODEL_SPECS.assault_rifle_2;
    const md = ms.magDropRaw;
    const out = makeInspectResult(prof, catalogId, t, "tiltUp");
    const keys = [
      [0.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0],
      [0.120,  0.024,  0.012,  0.010,  18.0,  12.0,  24.0],
      [0.260,  0.026,  0.014,  0.012,  20.0,  14.0,  26.0],
      [0.420,  0.028,  0.006,  0.008,  16.0,  14.0,  22.0],
      [0.540,  0.020,  0.002,  0.006,  12.0,  12.0,  18.0],
      [0.680,  0.022,  0.004,  0.010,  14.0,  12.0,  20.0],
      [0.840,  0.026,  0.010,  0.012,  16.0,  10.0,  22.0],
      [0.920,  0.012,  0.004,  0.004,   6.0,   4.0,   8.0],
      [1.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0]
    ];
    const p = sampleTrack(keys, t);
    out.weaponPosOffset = { x: p[0], y: p[1], z: Math.min(p[2], 0.032) };
    out.weaponRotOffsetRad = { x: p[3] * DEG_TO_RAD, y: p[4] * DEG_TO_RAD, z: p[5] * DEG_TO_RAD };
    out.rightFingerShift = Math.sin(t * Math.PI * 2) * 0.48 + (t > 0.78 && t < 0.88 ? 0.35 : 0);

    if (t < 0.14) {
      out.stage = "tiltUp";
      out.leftHandMode = "magwell"; out.leftHandBlend = easeInOutCubic(seg(t, 0.04, 0.14));
      out.leftFingerMode = "open"; out.leftFingerBlend = easeInOutCubic(seg(t, 0.02, 0.12)); out.leftFingerCloseT = 0;
    } else if (t < 0.28) {
      out.stage = "magOut";
      const u = easeInOutCubic(seg(t, 0.14, 0.28));
      out.magAttach = "leftHand"; out.magPull = u;
      out.magLocalOffset = { x: md[0] * u, y: md[1] * u, z: md[2] * u };
      out.magLocalRotY = (prof === "bullpup" ? 0.28 : -0.58) * u;
      out.leftHandMode = "magwell"; out.leftHandBlend = 1;
      out.leftFingerMode = "mag"; out.leftFingerBlend = 1; out.leftFingerCloseT = seg(t, 0.14, 0.20);
    } else if (t < 0.46) {
      out.stage = "magFlipToss";
      const u = clamp01(seg(t, 0.28, 0.46));
      const arc = Math.sin(u * Math.PI);
      out.magAttach = "leftHand"; out.magPull = 1;
      // Flip upward into air, then toss outward and away to bottom-left
      const toss = easeInQuad(seg(u, 0.48, 1.0));
      out.magLocalOffset = {
        x: md[0] + 0.004 * arc + 0.012 * toss,
        y: md[1] + 0.007 * arc + 0.024 * toss,
        z: md[2] + 0.015 * arc - 0.032 * toss
      };
      out.magLocalRotX = u * Math.PI * 2.5;
      out.magLocalRotY = -0.58 + u * Math.PI * 3.0;
      out.magLocalRotZ = toss * 1.8;
      out.magVisible = u < 0.88;
      out.leftHandMode = "palmShow";
      out.leftHandBlend = easeInOutCubic(seg(t, 0.34, 0.46));
      out.leftFingerMode = "open"; out.leftFingerBlend = 1; out.leftFingerCloseT = 0;
    } else if (t < 0.66) {
      out.stage = "palmFlex";
      out.magVisible = false;
      out.leftHandMode = "palmShow";
      out.leftHandBlend = 1;
      out.leftFingerMode = "flex";
      out.leftFingerBlend = 1;
      out.leftFingerFlexPhase = seg(t, 0.46, 0.66) * Math.PI * 4.0;
    } else if (t < 0.84) {
      out.stage = "magInsert";
      const u = easeInOutCubic(seg(t, 0.66, 0.81));
      const seat = seg(t, 0.80, 0.84);
      out.magAttach = u < 0.96 ? "leftHand" : "weapon";
      out.magPull = 1 - u;
      out.magVisible = t >= 0.68;
      out.magLocalOffset = { x: md[0] * (1 - u), y: md[1] * (1 - u), z: md[2] * (1 - u) };
      out.magLocalRotY = (prof === "bullpup" ? 0.24 : -0.52) * (1 - u);
      if (t >= 0.78 && t <= 0.85) {
        const bump = Math.sin(seg(t, 0.78, 0.85) * Math.PI) * 0.014;
        out.weaponPosOffset.y += bump;
        out.weaponRotOffsetRad.x += bump * 1.3;
      }
      out.leftHandMode = "magwell"; out.leftHandBlend = 1 - seat * 0.1;
      out.leftFingerMode = "mag"; out.leftFingerBlend = 1; out.leftFingerCloseT = 1;
    } else {
      out.stage = "returnIdle";
      const uRet = easeInOutCubic(seg(t, 0.84, 0.98));
      out.leftHandMode = "magwell"; out.leftHandBlend = 1 - uRet;
      out.leftFingerMode = "open"; out.leftFingerBlend = 1 - uRet; out.leftFingerCloseT = uRet;
    }
    out.magOffsetM = { x: -out.magLocalOffset.y * 16.5, y: out.magLocalOffset.z * 16.5, z: -out.magLocalOffset.x * 16.5 };
    out.magRotRad = { x: out.magLocalRotX, y: out.magLocalRotY, z: out.magLocalRotZ };
    return out;
  }

  // SMG (~5.2s): tilt -> remove mag -> pull charging handle/bolt back -> brass round flies spinning out of bolt -> catch round in left hand -> reinsert mag -> release/return bolt -> idle
  function sampleInspectSmg(prof, catalogId, t) {
    const ms = resolveSplitSpec(catalogId) || SPLIT_MODEL_SPECS.submachine_gun_2;
    const md = ms.magDropRaw;
    const spec = WEAPON_RELOAD_SPECS[prof] || WEAPON_RELOAD_SPECS.smg;
    const out = makeInspectResult(prof, catalogId, t, "tiltSide");
    // In fppMotionGroup YXZ order: +ry swings muzzle LEFT (shows clean receiver/bolt/magwell), +rx lifts muzzle UP, +rz cants gun nicely (matching smg_animation_reference!)
    const keys = [
      [0.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0],
      [0.100,  0.042,  0.048,  0.016,  14.0,  22.0,  24.0],
      [0.240,  0.048,  0.056,  0.018,  16.0,  24.0,  26.0],
      [0.360,  0.046,  0.054,  0.018,  16.0,  22.0,  28.0],
      [0.450,  0.050,  0.056,  0.020,  16.0,  22.0,  28.0],
      [0.580,  0.058,  0.058,  0.020,  16.0,  24.0,  26.0],
      [0.680,  0.052,  0.054,  0.018,  15.0,  24.0,  24.0],
      [0.800,  0.046,  0.056,  0.018,  16.0,  24.0,  26.0],
      [0.900,  0.042,  0.050,  0.016,  14.0,  20.0,  26.0],
      [0.960,  0.014,  0.016,  0.006,   4.0,   6.0,   8.0],
      [1.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0]
    ];
    const p = sampleTrack(keys, t);
    out.weaponPosOffset = { x: p[0], y: p[1], z: Math.min(p[2], 0.032) };
    out.weaponRotOffsetRad = { x: p[3] * DEG_TO_RAD, y: p[4] * DEG_TO_RAD, z: p[5] * DEG_TO_RAD };
    out.rightFingerShift = Math.sin(t * Math.PI * 2.5) * 0.4;

    out.ejectBulletVisible = false;
    out.ejectBulletRaw = { x: 0, y: 0, z: 0 };
    out.ejectBulletRot = { x: 0, y: 0, z: 0 };

    const showMagRaw = { x: md[0] - 0.0012, y: md[1] + 0.0072, z: md[2] + 0.0015 };
    const stowRaw = { x: md[0] - 0.0020, y: md[1] + 0.0090, z: md[2] - 0.0150 };
    const startRound = { x: -0.0008, y: 0.0018, z: 0.0008 };
    const catchRound = { x: -0.0004, y: 0.0108, z: 0.0032 };
    const stowRound = { x: -0.0012, y: 0.0125, z: -0.0115 };

    if (t < 0.12) {
      // 0.00s - 0.62s: Tilt SMG cleanly to show magwell & left charging handle (no zoom)
      out.stage = "tiltSide";
      out.leftHandMode = "magwell"; out.leftHandBlend = easeInOutCubic(seg(t, 0.02, 0.12));
      out.leftFingerMode = "open"; out.leftFingerBlend = easeInOutCubic(seg(t, 0.02, 0.10)); out.leftFingerCloseT = 0;
    } else if (t < 0.28) {
      // 0.62s - 1.46s: Remove magazine cleanly out & show in left hand, then tuck below-left
      out.stage = "magOut";
      const pullU = easeInOutCubic(seg(t, 0.12, 0.21));
      const stowU = easeInOutCubic(seg(t, 0.22, 0.28));
      out.magAttach = "leftHand";
      out.magPull = 1;
      out.magVisible = t < 0.275;
      out.magLocalOffset = {
        x: showMagRaw.x * pullU + (stowRaw.x - showMagRaw.x) * stowU,
        y: showMagRaw.y * pullU + (stowRaw.y - showMagRaw.y) * stowU,
        z: showMagRaw.z * pullU + (stowRaw.z - showMagRaw.z) * stowU
      };
      out.magLocalRotY = -0.25 * pullU - 0.30 * stowU;
      out.leftHandMode = "magwell";
      out.leftHandBlend = 1 - stowU * 0.35;
      out.leftFingerMode = "mag";
      out.leftFingerBlend = 1 - stowU * 0.35;
      out.leftFingerCloseT = seg(t, 0.12, 0.17);
    } else if (t < 0.44) {
      // 1.46s - 2.29s: Reach up to charging handle & pull bolt fully back (locks open)
      out.stage = "chargePull";
      const reachU = easeInOutCubic(seg(t, 0.28, 0.34));
      const pullU = easeInOutCubic(seg(t, 0.34, 0.43));
      out.magAttach = "leftHand";
      out.magPull = 1;
      out.magVisible = false;
      out.magLocalOffset = stowRaw;
      out.chargePull = pullU;
      out.slideOffsetM = out.chargePull * spec.chargeTravelM;
      out.leftHandMode = "chargeHandle";
      out.leftHandBlend = reachU;
      out.leftFingerMode = "bolt";
      out.leftFingerBlend = reachU;
      out.leftFingerCloseT = seg(t, 0.30, 0.35);
    } else if (t < 0.58) {
      // 2.29s - 3.02s: Brass bullet pops spinning HIGH out of open bolt/chamber; left hand opens to catch it!
      out.stage = "ejectBullet";
      const u = clamp01(seg(t, 0.44, 0.58));
      const eu = easeInOutCubic(u);
      const arc = Math.sin(u * Math.PI);
      out.magAttach = "leftHand";
      out.magPull = 1;
      out.magVisible = false;
      out.magLocalOffset = stowRaw;
      out.chargePull = 1.0;
      out.slideOffsetM = spec.chargeTravelM;
      out.ejectBulletVisible = true;
      out.ejectBulletRaw = {
        x: startRound.x + (catchRound.x - startRound.x) * eu,
        y: startRound.y + (catchRound.y - startRound.y) * eu + 0.0022 * arc,
        z: startRound.z + (catchRound.z - startRound.z) * eu + 0.0068 * arc
      };
      out.ejectBulletRot = {
        x: u * Math.PI * 3.0,
        y: u * Math.PI * 2.0,
        z: -0.35 + u * Math.PI * 1.5
      };
      out.leftHandMode = "bulletCatch";
      out.leftHandBlend = easeInOutCubic(seg(t, 0.46, 0.56));
      out.leftFingerMode = "open";
      out.leftFingerBlend = 1;
      out.leftFingerCloseT = 0;
    } else if (t < 0.70) {
      // 3.02s - 3.64s: Catch & hold gleaming brass bullet clearly in left palm, then tuck away
      out.stage = "catchBullet";
      const showU = seg(t, 0.58, 0.65);
      const tuckU = easeInOutCubic(seg(t, 0.65, 0.70));
      const bob = Math.sin(showU * Math.PI) * 0.0008;
      out.magAttach = "leftHand";
      out.magPull = 1;
      out.magVisible = false;
      out.magLocalOffset = stowRaw;
      out.chargePull = 1.0;
      out.slideOffsetM = spec.chargeTravelM;
      out.ejectBulletVisible = t < 0.695;
      out.ejectBulletRaw = {
        x: catchRound.x + (stowRound.x - catchRound.x) * tuckU,
        y: catchRound.y + (stowRound.y - catchRound.y) * tuckU,
        z: catchRound.z + (stowRound.z - catchRound.z) * tuckU + bob
      };
      out.ejectBulletRot = { x: 0.35, y: 0.20 + 0.30 * Math.sin(showU * Math.PI), z: -0.25 };
      out.leftHandMode = "bulletCatch";
      out.leftHandBlend = 1 - tuckU * 0.4;
      out.leftFingerMode = "open";
      out.leftFingerBlend = 1 - tuckU * 0.4;
      out.leftFingerCloseT = seg(t, 0.65, 0.70) * 0.25;
    } else if (t < 0.84) {
      // 3.64s - 4.37s: Bring magazine back up from below and reinsert into magwell (bolt still locked back!)
      out.stage = "magInsert";
      const riseU = easeInOutCubic(seg(t, 0.70, 0.81));
      out.magAttach = riseU < 0.96 ? "leftHand" : "weapon";
      out.magPull = 1 - riseU;
      out.magVisible = true;
      out.magLocalOffset = {
        x: stowRaw.x * (1 - riseU),
        y: stowRaw.y * (1 - riseU),
        z: stowRaw.z * (1 - riseU)
      };
      out.magLocalRotY = -0.30 * (1 - riseU);
      out.chargePull = 1.0;
      out.slideOffsetM = spec.chargeTravelM;
      if (t >= 0.80 && t <= 0.84) {
        const bump = Math.sin(seg(t, 0.80, 0.84) * Math.PI) * 0.014;
        out.weaponPosOffset.y += bump;
        out.weaponRotOffsetRad.x += bump * 1.1;
      }
      out.leftHandMode = "magwell";
      out.leftHandBlend = 1;
      out.leftFingerMode = "mag";
      out.leftFingerBlend = 1;
      out.leftFingerCloseT = 1;
    } else if (t < 0.94) {
      // 4.37s - 4.89s: Reach up & return/slap charging handle forward to lock bolt closed!
      out.stage = "chargeRelease";
      const reachU = easeInOutCubic(seg(t, 0.84, 0.88));
      const snapU = easeInQuad(seg(t, 0.88, 0.92));
      out.chargePull = 1.0 - snapU;
      out.slideOffsetM = out.chargePull * spec.chargeTravelM;
      if (t >= 0.89 && t <= 0.93) {
        const slap = Math.sin(seg(t, 0.89, 0.93) * Math.PI) * 0.012;
        out.weaponPosOffset.y -= slap * 0.7;
        out.weaponRotOffsetRad.z += slap * 2.2;
      }
      out.leftHandMode = "chargeHandle";
      out.leftHandBlend = reachU;
      out.leftFingerMode = "bolt";
      out.leftFingerBlend = reachU;
      out.leftFingerCloseT = seg(t, 0.84, 0.88);
    } else {
      // 4.89s - 5.20s: Return smoothly to idle grip
      out.stage = "returnIdle";
      const retU = easeInOutCubic(seg(t, 0.94, 0.99));
      out.leftHandMode = "chargeHandle";
      out.leftHandBlend = 1 - retU;
      out.leftFingerMode = "open";
      out.leftFingerBlend = 1 - retU;
      out.leftFingerCloseT = retU;
    }
    out.magOffsetM = { x: -out.magLocalOffset.y * 16.5, y: out.magLocalOffset.z * 16.5, z: -out.magLocalOffset.x * 16.5 };
    out.magRotRad = { x: out.magLocalRotX, y: out.magLocalRotY, z: out.magLocalRotZ };
    return out;
  }

  // Pistol (3.50s exact timeline matching pistol_reference.jpg):
  //  0.00-0.45  Hold aim pose
  //  0.45-0.90  Wrist turns so player sees SIDE of pistol, muzzle LEFT; index in trigger guard, other fingers open & spread
  //  0.90-1.90  Spin 3 full turns (1080 deg) on trigger-guard pivot, CLOCKWISE on screen (left->up->right->down->left)
  //  1.90-2.50  Fingers close on grip; Show pose A (muzzle up & left)
  //  2.50-2.75  Short dip
  //  2.75-3.20  Show pose B (same side, muzzle steeper)
  //  3.20-3.50  Return smoothly to idle
  function sampleInspectPistol(prof, catalogId, t) {
    const DUR = 3.5;
    const sec = clamp01(t) * DUR;
    const out = makeInspectResult(prof, catalogId, t, "aimHold");
    out.isPistolInspect = true;
    out.pistolTimeSec = sec;
    out.pivotSpinRad = 0;
    out.weaponSpinRad = 0;
    out.weaponSpinAxis = "z";
    out.rightFingerOpen = 0;
    out.rightIndexCurl = 0;

    // Angles are applied in fppMotionGroup YXZ order: R = Ry(ry) * Rx(rx) * Rz(rz).
    // Turning wrist ry = +88 deg swings muzzle (-Z) to -X (LEFT) and maps pistol side normal (+X) to +Z (camera).
    // Because Rx is applied BEFORE Ry, positive rx tilts the muzzle UP on screen (Pose A / Pose B)!
    // Hand presentation shift (sx, sy, sz) is applied AROUND the trigger guard pivot p0 so the pistol NEVER orbits off-screen.
    const keys = [
      // [sec,    sx,     sy,     sz,   rxDeg, ryDeg, rzDeg]
      [0.00,   0.000,  0.000,  0.000,    0.0,   0.0,   0.0],
      [0.45,   0.000,  0.000,  0.000,    0.0,   0.0,   0.0],
      [0.90,   0.028,  0.095,  0.045,    2.0,  88.0,   0.0],
      [1.23,   0.028,  0.098,  0.045,    3.0,  89.0,   0.0],
      [1.56,   0.028,  0.096,  0.045,    2.0,  88.0,   0.0],
      [1.90,   0.028,  0.095,  0.045,    2.0,  88.0,   0.0],
      [2.16,   0.024,  0.092,  0.048,   34.0,  78.0,   0.0],
      [2.50,   0.024,  0.094,  0.048,   36.0,  78.0,   0.0],
      [2.64,   0.020,  0.030,  0.030,  -16.0,  76.0,   0.0],
      [2.75,   0.022,  0.048,  0.036,    0.0,  77.0,   0.0],
      [2.95,   0.026,  0.098,  0.052,   58.0,  76.0,   0.0],
      [3.20,   0.026,  0.098,  0.052,   58.0,  76.0,   0.0],
      [3.50,   0.000,  0.000,  0.000,    0.0,   0.0,   0.0]
    ];
    let p = [0, 0, 0, 0, 0, 0];
    if (sec <= keys[0][0]) {
      p = keys[0].slice(1);
    } else if (sec >= keys[keys.length - 1][0]) {
      p = keys[keys.length - 1].slice(1);
    } else {
      for (let i = 0; i < keys.length - 1; i++) {
        const a = keys[i], b = keys[i + 1];
        if (sec >= a[0] && sec <= b[0]) {
          const u = easeInOutCubic((sec - a[0]) / Math.max(1e-6, b[0] - a[0]));
          for (let k = 0; k < 6; k++) p[k] = a[k + 1] + (b[k + 1] - a[k + 1]) * u;
          break;
        }
      }
    }
    const rx = p[3] * DEG_TO_RAD;
    const ry = p[4] * DEG_TO_RAD;
    const rz = p[5] * DEG_TO_RAD;
    // Rotate nominal trigger guard point p0 = (0.043, -0.138, -0.440) by YXZ(rx, ry, rz):
    // P_comp = (p0 + shift) - R * p0 keeps the pistol rotating IN PLACE right in front of the player.
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    const p0x = 0.043, p0y = -0.138, p0z = -0.440;
    // Rz * p0
    const z1x = p0x * cz - p0y * sz, z1y = p0x * sz + p0y * cz, z1z = p0z;
    // Rx * (Rz * p0)
    const x1x = z1x, x1y = z1y * cx - z1z * sx, x1z = z1y * sx + z1z * cx;
    // Ry * (Rx * Rz * p0)
    const rxp = x1x * cy + x1z * sy, ryp = x1y, rzp = -x1x * sy + x1z * cy;
    out.handShift = { x: p[0], y: p[1], z: p[2] };
    out.weaponPosOffset = {
      x: (p0x + p[0]) - rxp,
      y: (p0y + p[1]) - ryp,
      z: Math.min((p0z + p[2]) - rzp, 0.032)
    };
    out.weaponRotOffsetRad = { x: rx, y: ry, z: rz };

    // Smoothly drop the left arm down & out of frame during pistol inspect so ONLY the right hand & spinning pistol are visible
    if (sec < 0.45) {
      out.stage = "aimHold";
      out.leftHandMode = "rest";
      out.leftHandBlend = 0;
    } else if (sec < 0.90) {
      out.stage = "turnSide";
      const u = easeInOutCubic(seg(sec, 0.48, 0.88));
      out.rightFingerOpen = u;
      out.rightIndexCurl = u;
      out.leftHandMode = "dropAway";
      out.leftHandBlend = easeInOutCubic(seg(sec, 0.45, 0.72));
    } else if (sec < 1.90) {
      out.stage = "pistolSpin";
      // 3 turns (0.90 -> 1.90, ~0.333s each) with slight ease-in and ease-out per turn.
      // Because fppWeaponWrapper +Z maps to -Z (into screen) when muzzle is turned LEFT (ry=+88 deg),
      // POSITIVE rotation around pivot +Z turns muzzle:
      // LEFT (0) -> UP (+90) -> RIGHT (+180) -> DOWN (+270) -> LEFT (+360) = TRUE CLOCKWISE on screen!
      const localU = clamp01((sec - 0.90) / 1.00);
      const turnIdx = Math.min(2, Math.floor(localU * 3));
      const withinTurn = clamp01(localU * 3 - turnIdx);
      const easedTurn = withinTurn * 0.72 + easeInOutCubic(withinTurn) * 0.28;
      const totalTurns = turnIdx + easedTurn;
      out.pivotSpinRad = totalTurns * Math.PI * 2;
      out.rightFingerOpen = 1.0;
      out.rightIndexCurl = 1.0;
      out.leftHandMode = "dropAway";
      out.leftHandBlend = 1.0;
    } else if (sec < 2.50) {
      out.stage = "showPoseA";
      const closeU = easeInOutCubic(seg(sec, 1.90, 2.08));
      out.rightFingerOpen = 1.0 - closeU;
      out.rightIndexCurl = 1.0 - closeU;
      out.pivotSpinRad = Math.PI * 6; // equivalent to 0 deg, resets cleanly past 2.08s
      out.leftHandMode = "dropAway";
      out.leftHandBlend = 1.0;
    } else if (sec < 2.75) {
      out.stage = "dip";
      out.pivotSpinRad = 0;
      out.leftHandMode = "dropAway";
      out.leftHandBlend = 1.0;
    } else if (sec < 3.20) {
      out.stage = "showPoseB";
      out.pivotSpinRad = 0;
      out.leftHandMode = "dropAway";
      out.leftHandBlend = 1.0;
    } else {
      out.stage = "returnIdle";
      out.pivotSpinRad = 0;
      out.leftHandMode = "dropAway";
      out.leftHandBlend = 1.0 - easeInOutCubic(seg(sec, 3.20, 3.50));
    }
    // Keep canonical [0..+6PI] during spin; reset to 0 cleanly past 2.08s
    if (sec >= 2.08) out.pivotSpinRad = 0;
    out.weaponSpinRad = out.pivotSpinRad;
    out.rightFingerMode = (out.rightFingerOpen > 0.005 || out.rightIndexCurl > 0.005) ? "pistolSpin" : "shift";
    out.rightFingerBlend = 1;
    out.rightFingerShift = 0;
    return out;
  }

  // Pistol Inspect B when sprinting (2.10s, matches pistol_run_slide_check.jpg):
  //  0.00-0.15  Two-hand run hold, low & right of center, muzzle forward
  //  0.15-0.45  Wrist rolls to show LEFT side, muzzle left then up-left; left hand drops out of view
  //  0.45-0.85  Hold side view
  //  0.85-1.05  Left hand rises from bottom-left and grabs slide
  //  1.05-1.25  Pull slide back (barrel shows)
  //  1.25-1.45  Hold back
  //  1.45-1.65  Release, slide snaps forward
  //  1.65-2.10  Return smoothly to two-hand aim
  function sampleInspectPistolSprint(prof, catalogId, t) {
    const DUR = 2.1;
    const sec = clamp01(t) * DUR;
    const out = makeInspectResult(prof, catalogId, t, "runHold");
    out.isPistolInspect = true;
    out.inspectVariant = "sprint";
    out.pistolTimeSec = sec;
    out.pivotSpinRad = 0;
    out.weaponSpinRad = 0;
    out.weaponSpinAxis = "z";
    out.rightFingerOpen = 0;
    out.rightIndexCurl = 0;

    // Orient left side toward camera (+Z) with muzzle left & up-left while rotating around grip pivot p0
    const keys = [
      // [sec,    sx,     sy,     sz,   rxDeg, ryDeg, rzDeg]
      [0.00,   0.000,  0.000,  0.000,    0.0,   0.0,   0.0],
      [0.15,   0.000,  0.000,  0.000,    0.0,   0.0,   0.0],
      [0.32,   0.016,  0.036,  0.016,   14.0,  32.0,   6.0],
      [0.45,   0.028,  0.070,  0.028,   26.0,  58.0,  12.0],
      [0.85,   0.026,  0.072,  0.028,   28.0,  56.0,  14.0],
      [1.05,   0.034,  0.068,  0.032,   28.0,  46.0,  14.0],
      [1.25,   0.038,  0.064,  0.036,   25.0,  48.0,  12.0],
      [1.45,   0.038,  0.064,  0.036,   25.0,  48.0,  12.0],
      [1.56,   0.032,  0.056,  0.028,   22.0,  46.0,  10.0],
      [1.65,   0.022,  0.048,  0.022,   18.0,  38.0,   8.0],
      [1.88,   0.008,  0.018,  0.008,    7.0,  14.0,   3.0],
      [2.10,   0.000,  0.000,  0.000,    0.0,   0.0,   0.0]
    ];
    let p = [0, 0, 0, 0, 0, 0];
    if (sec <= keys[0][0]) {
      p = keys[0].slice(1);
    } else if (sec >= keys[keys.length - 1][0]) {
      p = keys[keys.length - 1].slice(1);
    } else {
      for (let i = 0; i < keys.length - 1; i++) {
        const a = keys[i], b = keys[i + 1];
        if (sec >= a[0] && sec <= b[0]) {
          const u = easeInOutCubic((sec - a[0]) / Math.max(1e-6, b[0] - a[0]));
          for (let k = 0; k < 6; k++) p[k] = a[k + 1] + (b[k + 1] - a[k + 1]) * u;
          break;
        }
      }
    }
    const rx = p[3] * DEG_TO_RAD;
    const ry = p[4] * DEG_TO_RAD;
    const rz = p[5] * DEG_TO_RAD;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    const p0x = 0.043, p0y = -0.138, p0z = -0.440;
    const z1x = p0x * cz - p0y * sz, z1y = p0x * sz + p0y * cz, z1z = p0z;
    const x1x = z1x, x1y = z1y * cx - z1z * sx, x1z = z1y * sx + z1z * cx;
    const rxp = x1x * cy + x1z * sy, ryp = x1y, rzp = -x1x * sy + x1z * cy;
    out.handShift = { x: p[0], y: p[1], z: p[2] };
    out.weaponPosOffset = {
      x: (p0x + p[0]) - rxp,
      y: (p0y + p[1]) - ryp,
      z: Math.min((p0z + p[2]) - rzp, 0.032)
    };
    out.weaponRotOffsetRad = { x: rx, y: ry, z: rz };

    // Left hand & slide choreography
    const spec = WEAPON_RELOAD_SPECS.pistol || WEAPON_RELOAD_SPECS.ar;
    if (sec < 0.15) {
      out.stage = "runHold";
      out.leftHandMode = "rest";
      out.leftHandBlend = 0;
    } else if (sec < 0.45) {
      out.stage = "rollSide";
      out.leftHandMode = "dropAway";
      out.leftHandBlend = easeInOutCubic(seg(sec, 0.15, 0.36));
    } else if (sec < 0.85) {
      out.stage = "holdSide";
      out.leftHandMode = "dropAway";
      out.leftHandBlend = 1.0;
    } else if (sec < 1.05) {
      out.stage = "grabSlide";
      // Transition cleanly from dropAway into slideRack from bottom-left
      const reachU = seg(sec, 0.85, 1.05);
      if (reachU < 0.25) {
        out.leftHandMode = "dropAway";
        out.leftHandBlend = 1.0 - easeInOutCubic(reachU / 0.25);
      } else {
        out.leftHandMode = "slideRack";
        out.leftHandBlend = easeInOutCubic((reachU - 0.25) / 0.75);
      }
      out.leftFingerMode = "open";
      out.leftFingerBlend = easeInOutCubic(seg(sec, 0.88, 1.03));
      out.leftFingerCloseT = 0;
    } else if (sec < 1.25) {
      out.stage = "pullSlideBack";
      out.leftHandMode = "slideRack";
      out.leftHandBlend = 1.0;
      out.leftFingerMode = "bolt";
      out.leftFingerBlend = 1.0;
      out.leftFingerCloseT = easeInOutCubic(seg(sec, 1.05, 1.13));
      out.chargePull = easeInOutCubic(seg(sec, 1.05, 1.24)) * 1.18;
    } else if (sec < 1.45) {
      out.stage = "holdSlideBack";
      out.leftHandMode = "slideRack";
      out.leftHandBlend = 1.0;
      out.leftFingerMode = "bolt";
      out.leftFingerBlend = 1.0;
      out.leftFingerCloseT = 1.0;
      out.chargePull = 1.18;
    } else if (sec < 1.65) {
      out.stage = "releaseSlide";
      const snapU = easeInQuad(seg(sec, 1.45, 1.56));
      out.chargePull = 1.18 * (1 - snapU);
      const kick = Math.sin(seg(sec, 1.54, 1.64) * Math.PI);
      out.weaponPosOffset.z -= 0.006 * kick;
      out.weaponRotOffsetRad.x += 0.03 * kick;
      out.leftHandMode = "slideRack";
      out.leftHandBlend = 1.0 - easeInOutCubic(seg(sec, 1.53, 1.65));
      out.leftFingerMode = "open";
      out.leftFingerBlend = 1.0 - easeInOutCubic(seg(sec, 1.53, 1.65));
      out.leftFingerCloseT = seg(sec, 1.53, 1.65);
    } else {
      out.stage = "returnAim";
      out.chargePull = 0;
      out.leftHandMode = "rest";
      out.leftHandBlend = 0;
    }
    out.slideOffsetM = out.chargePull * (spec.chargeTravelM || 0.044);
    out.rightFingerMode = "shift";
    out.rightFingerBlend = 1;
    out.rightFingerShift = sec >= 0.45 && sec < 1.65 ? 0.16 : 0;
    return out;
  }

  // Revolver (~4.0s): unlatch cylinder, swing left, spin loudly (silent gap), admire, flick shut
  function sampleInspectRevolver(prof, catalogId, t) {
    const out = makeInspectResult(prof, catalogId, t, "openCylinder");
    const keys = [
      [0.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0],
      [0.180,  0.028,  0.014,  0.016,  14.0, -24.0, -30.0],
      [0.480,  0.030,  0.018,  0.018,  18.0, -26.0, -34.0],
      [0.680,  0.010,  0.010,  0.012,  10.0,  20.0,  34.0],
      [0.820,  0.026,  0.004,  0.014,   6.0, -18.0, -24.0],
      [0.900,  0.014,  0.014,  0.008,  12.0,  10.0,  22.0],
      [1.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0]
    ];
    const p = sampleTrack(keys, t);
    out.weaponPosOffset = { x: p[0], y: p[1], z: Math.min(p[2], 0.032) };
    out.weaponRotOffsetRad = { x: p[3] * DEG_TO_RAD, y: p[4] * DEG_TO_RAD, z: p[5] * DEG_TO_RAD };
    if (t < 0.22) {
      out.stage = "openCylinder";
      out.cylSwingNorm = easeInOutCubic(seg(t, 0.08, 0.22));
      out.leftHandMode = "chargeHandle"; out.leftHandBlend = easeInOutCubic(seg(t, 0.04, 0.18));
      out.leftFingerMode = "open"; out.leftFingerBlend = out.leftHandBlend; out.leftFingerCloseT = 0;
    } else if (t < 0.62) {
      out.stage = "spinCylinder";
      out.cylSwingNorm = 1;
      out.cylSpinRad = easeInOutCubic(seg(t, 0.22, 0.60)) * Math.PI * 8;
      out.leftHandMode = "chargeHandle"; out.leftHandBlend = 1 - easeInOutCubic(seg(t, 0.48, 0.62));
      out.leftFingerMode = "open"; out.leftFingerBlend = out.leftHandBlend; out.leftFingerCloseT = 0;
    } else if (t < 0.80) {
      out.stage = "admireFrame";
      out.cylSwingNorm = 1;
      out.hammerCockNorm = Math.sin(seg(t, 0.66, 0.78) * Math.PI) * 0.65;
    } else if (t < 0.90) {
      out.stage = "shutCylinder";
      out.cylSwingNorm = 1 - easeInQuad(seg(t, 0.80, 0.86));
      out.cylSpinRad = seg(t, 0.80, 0.86) * 1.4;
      out.weaponPosOffset.y += Math.sin(seg(t, 0.84, 0.89) * Math.PI) * 0.012;
    } else {
      out.stage = "returnIdle";
    }
    return out;
  }

  // Sniper (~7.0s): bold side tilt -> remove mag -> flip in open palm -> toss high -> balance upright on muzzle tip (~1.54s) -> flick & catch showing brass bullets -> reinsert -> return
  function sampleInspectSniper(prof, catalogId, t) {
    const ms = resolveSplitSpec(catalogId) || SPLIT_MODEL_SPECS.sniper_rifle_4;
    const md = ms.magDropRaw;
    const muz = ms.muzzleFromMagRaw || [0.04378, 0.0, 0.00596];
    const out = makeInspectResult(prof, catalogId, t, "tiltSide");
    // Weapon-space keyframe track [t, px, py, pz, rxDeg, ryDeg, rzDeg]
    // In fppMotionGroup YXZ order: +ry swings muzzle LEFT (shows right/bolt side), +rx lifts muzzle UP, +rz cants rifle nicely.
    const keys = [
      [0.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0],
      [0.040,  0.012, -0.018,  0.006,  -4.0,   6.0,   8.0],
      [0.105,  0.056,  0.088,  0.024,  22.0,  34.0,  30.0],
      [0.215,  0.062,  0.094,  0.026,  24.0,  36.0,  32.0],
      [0.315,  0.042,  0.072,  0.028,  18.0,  26.0,  22.0],
      [0.420,  0.032,  0.088,  0.032,  16.0,  16.0,  14.0],
      [0.460,  0.034,  0.094,  0.032,  18.0,  12.0,  14.0],
      [0.660,  0.036,  0.096,  0.032,  18.5,  12.5,  14.5],
      [0.720,  0.040,  0.082,  0.028,  17.0,  20.0,  20.0],
      [0.790,  0.048,  0.084,  0.028,  19.0,  28.0,  26.0],
      [0.860,  0.056,  0.090,  0.026,  21.0,  32.0,  28.0],
      [0.935,  0.026,  0.040,  0.012,   9.0,  12.0,  12.0],
      [1.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0]
    ];
    const p = sampleTrack(keys, t);
    out.weaponPosOffset = { x: p[0], y: p[1], z: Math.min(p[2], 0.032) };
    out.weaponRotOffsetRad = { x: p[3] * DEG_TO_RAD, y: p[4] * DEG_TO_RAD, z: p[5] * DEG_TO_RAD };
    out.rightFingerShift = Math.sin(t * Math.PI * 3) * 0.35;

    // Raw GLB space: +X = forward barrel, +Y = left, +Z = up
    // Mag palm showcase pose (right-side-up / angled cleanly toward camera in front-left of scope)
    const pr = ms.magPalmRaw;
    const br = ms.magBulletShowRaw;
    const palmPose = pr ? { x: pr[0], y: pr[1], z: pr[2] } : { x: -0.0018, y: 0.0052, z: -0.0058 };
    const bulletShowPose = br ? { x: br[0], y: br[1], z: br[2] } : { x: -0.0022, y: 0.0068, z: -0.0010 };
    out.magScaleMult = 1.0;

    if (t < 0.11) {
      // 0.00s - 0.77s: Boldly tilt rifle upward & across center to show side profile, scope & bolt
      out.stage = "tiltSide";
      out.leftHandMode = "magwell";
      out.leftHandBlend = easeInOutCubic(seg(t, 0.03, 0.11));
      out.leftFingerMode = "open";
      out.leftFingerBlend = easeInOutCubic(seg(t, 0.02, 0.10));
      out.leftFingerCloseT = 0;
    } else if (t < 0.22) {
      // 0.77s - 1.54s: Left hand grips and pulls magazine cleanly downward out of receiver
      out.stage = "magOut";
      const u = easeInOutCubic(seg(t, 0.11, 0.22));
      out.magAttach = "leftHand";
      out.magPull = u;
      out.magLocalOffset = { x: md[0] * u, y: md[1] * u, z: md[2] * u };
      out.magLocalRotX = 0.08 * u;
      out.magLocalRotY = -0.14 * u;
      out.showBullets = u > 0.25;
      out.leftHandMode = "magPalm";
      out.leftHandBlend = 1;
      out.leftFingerMode = "mag";
      out.leftFingerBlend = 1;
      out.leftFingerCloseT = seg(t, 0.11, 0.16);
    } else if (t < 0.31) {
      // 1.54s - 2.17s: Lift magazine into open palm & spin/flip it right above palm (showing brass rounds)
      out.stage = "flipInPalm";
      const u = seg(t, 0.22, 0.31);
      const easeU = easeInOutCubic(seg(u, 0.0, 0.35));
      const hoverLift = Math.sin(u * Math.PI) * 0.0052;
      out.magAttach = "leftHand";
      out.magPull = 1;
      out.showBullets = true;
      out.magScaleMult = 1.25;
      out.magLocalOffset = {
        x: md[0] + (palmPose.x - md[0]) * easeU,
        y: md[1] + (palmPose.y - md[1]) * easeU,
        z: md[2] + (palmPose.z - md[2]) * easeU + hoverLift
      };
      out.magLocalRotX = u * Math.PI * 2;
      out.magLocalRotY = -0.14 + u * Math.PI * 1.0 + Math.sin(u * Math.PI) * 0.35;
      out.magLocalRotZ = -0.22 * easeU;
      out.leftHandMode = "magPalm";
      out.leftHandBlend = 1;
      out.leftFingerMode = "open";
      out.leftFingerBlend = 1;
      out.leftFingerCloseT = 0;
    } else if (t < 0.44) {
      // 2.17s - 3.08s: Toss magazine high into air with splayed open palm, arc down onto barrel tip
      out.stage = "tossToMuzzle";
      const u = clamp01(seg(t, 0.31, 0.44));
      const easePos = easeInOutCubic(u);
      const arc = Math.sin(u * Math.PI);
      out.magAttach = "leftHand";
      out.magPull = 1;
      out.showBullets = true;
      out.magScaleMult = 1.25 + 0.40 * easePos;
      out.magLocalOffset = {
        x: palmPose.x + (muz[0] - palmPose.x) * easePos,
        y: palmPose.y + (muz[1] - palmPose.y) * easePos,
        z: palmPose.z + (muz[2] - palmPose.z) * easePos + 0.022 * arc
      };
      out.magLocalRotX = Math.PI * 2 * (1 - u);
      out.magLocalRotY = Math.PI * (1 - u) + Math.sin(u * Math.PI * 2) * 0.45;
      out.magLocalRotZ = -0.22 * (1 - u);
      out.leftHandMode = "palmShow";
      out.leftHandBlend = 1 - easeInOutCubic(seg(t, 0.37, 0.44));
      out.leftFingerMode = "open";
      out.leftFingerBlend = out.leftHandBlend;
      out.leftFingerCloseT = 0;
    } else if (t < 0.66) {
      // 3.08s - 4.62s (~1.54s): Hold magazine balanced upright right on exact GLB barrel muzzle tip!
      out.stage = "balanceMuzzle";
      const u = seg(t, 0.44, 0.66);
      const sway = Math.sin(u * Math.PI * 3.0) * 0.075;
      const microBob = Math.abs(Math.sin(u * Math.PI * 2.0)) * 0.0005;
      out.magAttach = "leftHand";
      out.magPull = 1;
      out.showBullets = true;
      out.magScaleMult = 1.65;
      out.magLocalOffset = {
        x: muz[0],
        y: muz[1],
        z: muz[2] + microBob
      };
      out.magLocalRotX = sway * 0.85;
      out.magLocalRotY = sway * 0.7;
      out.magLocalRotZ = sway * 0.55;
      out.leftHandMode = "rest";
      out.leftHandBlend = 0;
    } else if (t < 0.74) {
      // 4.62s - 5.18s: Flick magazine upward off muzzle, tumbling spinning back toward camera/hand
      out.stage = "flickCatch";
      const uBack = easeInOutCubic(seg(t, 0.66, 0.74));
      const arc = Math.sin(uBack * Math.PI);
      out.magAttach = "leftHand";
      out.magPull = 1;
      out.showBullets = true;
      out.magScaleMult = 1.65 - 0.33 * uBack;
      out.magLocalOffset = {
        x: muz[0] + (bulletShowPose.x - muz[0]) * uBack,
        y: muz[1] + (bulletShowPose.y - muz[1]) * uBack,
        z: muz[2] + (bulletShowPose.z - muz[2]) * uBack + 0.017 * arc
      };
      out.magLocalRotX = uBack * Math.PI * 2.0;
      out.magLocalRotY = uBack * Math.PI * 1.0;
      out.magLocalRotZ = -0.35 * uBack;
      out.leftHandMode = "magPalm";
      out.leftHandBlend = easeInOutCubic(seg(t, 0.68, 0.74));
      out.leftFingerMode = "open";
      out.leftFingerBlend = out.leftHandBlend;
      out.leftFingerCloseT = 0;
    } else if (t < 0.82) {
      // 5.18s - 5.74s: Catch & angle top feed lips directly toward camera to show gleaming brass bullets
      out.stage = "showBullets";
      const uShow = seg(t, 0.74, 0.82);
      const present = Math.sin(uShow * Math.PI);
      out.magAttach = "leftHand";
      out.magPull = 1;
      out.showBullets = true;
      out.magScaleMult = 1.32;
      out.magLocalOffset = {
        x: bulletShowPose.x,
        y: bulletShowPose.y + 0.0008 * present,
        z: bulletShowPose.z + 0.0010 * present
      };
      // Tilt top (+Z) of mag straight toward camera (+Y raw = -X screen/left, roll toward shooter)
      out.magLocalRotX = 0.62 + 0.14 * present;
      out.magLocalRotY = -0.45 + 0.16 * present;
      out.magLocalRotZ = -0.58;
      out.leftHandMode = "magPalm";
      out.leftHandBlend = 1;
      out.leftFingerMode = "mag";
      out.leftFingerBlend = 1;
      out.leftFingerCloseT = 0.82;
    } else if (t < 0.92) {
      // 5.74s - 6.44s: Smoothly bring magazine under rifle and reinsert with seat bump
      out.stage = "magInsert";
      const u = easeInOutCubic(seg(t, 0.82, 0.90));
      out.magAttach = u < 0.95 ? "leftHand" : "weapon";
      out.magPull = 1 - u;
      out.showBullets = u < 0.65;
      out.magScaleMult = 1.32 - 0.32 * u;
      out.magLocalOffset = {
        x: bulletShowPose.x * (1 - u),
        y: bulletShowPose.y * (1 - u),
        z: bulletShowPose.z * (1 - u) - 0.0045 * Math.sin(u * Math.PI)
      };
      out.magLocalRotX = 0.62 * (1 - u);
      out.magLocalRotY = -0.45 * (1 - u);
      out.magLocalRotZ = -0.58 * (1 - u);
      if (t >= 0.88 && t <= 0.93) {
        const bump = Math.sin(seg(t, 0.88, 0.93) * Math.PI) * 0.016;
        out.weaponPosOffset.y += bump;
        out.weaponRotOffsetRad.x += bump * 1.1;
      }
      out.leftHandMode = "magwell";
      out.leftHandBlend = 1;
      out.leftFingerMode = "mag";
      out.leftFingerBlend = 1;
      out.leftFingerCloseT = 1;
    } else {
      out.stage = "returnIdle";
      const uRet = easeInOutCubic(seg(t, 0.92, 0.99));
      out.leftHandMode = "magwell";
      out.leftHandBlend = 1 - uRet;
      out.leftFingerMode = "open";
      out.leftFingerBlend = 1 - uRet;
      out.leftFingerCloseT = uRet;
    }
    out.magOffsetM = { x: -out.magLocalOffset.y * 16.5, y: out.magLocalOffset.z * 16.5, z: -out.magLocalOffset.x * 16.5 };
    out.magRotRad = { x: out.magLocalRotX, y: out.magLocalRotY, z: out.magLocalRotZ };
    return out;
  }

  // Pump Shotgun (~5.5s): raise to show top rail & shells -> lower to left -> toss spinning red shell close to camera -> drop into port -> rack action
  function sampleInspectShotgunPump(prof, catalogId, t) {
    const spec = WEAPON_RELOAD_SPECS.shotgun;
    const out = makeInspectResult(prof, catalogId, t, "showTopRail");
    const keys = [
      [0.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0],
      [0.180,  0.018,  0.014,  0.012,  10.0, -14.0, -24.0],
      [0.320,  0.020,  0.014,  0.014,  12.0, -14.0, -26.0],
      [0.480, -0.018, -0.012,  0.012,  14.0,  14.0,  18.0],
      [0.640, -0.016, -0.008,  0.014,  14.0,  12.0,  20.0],
      [0.740,  0.018,  0.006,  0.014,  10.0, -10.0, -18.0],
      [0.860,  0.020, -0.008,  0.016,  -4.0,  -8.0, -14.0],
      [0.940,  0.010, -0.002,  0.006,   4.0,  -4.0,  -6.0],
      [1.000,  0.000,  0.000,  0.000,   0.0,   0.0,   0.0]
    ];
    const p = sampleTrack(keys, t);
    out.weaponPosOffset = { x: p[0], y: p[1], z: Math.min(p[2], 0.032) };
    out.weaponRotOffsetRad = { x: p[3] * DEG_TO_RAD, y: p[4] * DEG_TO_RAD, z: p[5] * DEG_TO_RAD };
    out.showPortShells = t > 0.06 && t < 0.88;
    out.rightFingerShift = Math.sin(t * Math.PI * 2) * 0.42;

    if (t < 0.34) {
      out.stage = "showTopRail";
      out.leftHandMode = "rest"; out.leftHandBlend = 0;
    } else if (t < 0.68) {
      out.stage = "tossRedShell";
      const u = clamp01(seg(t, 0.38, 0.66));
      out.tossShellVisible = t >= 0.36 && t <= 0.72;
      // High parabolic spin in wrapper-local coords right above receiver/close to camera
      const arc = Math.sin(u * Math.PI);
      out.tossShellOffset = {
        x: 0.16 + 0.22 * u,
        y: 0.38 + 0.82 * arc,
        z: 0.12 + 0.12 * Math.sin(u * Math.PI * 2)
      };
      out.tossShellRot = {
        x: u * Math.PI * 6,
        y: u * Math.PI * 4,
        z: u * Math.PI * 3
      };
      out.leftHandMode = "palmShow";
      out.leftHandBlend = easeInOutCubic(seg(t, 0.34, 0.44)) * (1 - easeInOutCubic(seg(t, 0.58, 0.68)));
      out.leftFingerMode = "open"; out.leftFingerBlend = out.leftHandBlend; out.leftFingerCloseT = 0;
    } else if (t < 0.78) {
      out.stage = "shellDropIn";
      const u = easeInOutCubic(seg(t, 0.68, 0.76));
      out.tossShellVisible = u < 0.85;
      out.tossShellOffset = { x: 0.38 * (1 - u), y: 0.38 * (1 - u) + 0.04 * u, z: 0.12 * (1 - u) };
      out.tossShellRot = { x: Math.PI * 6, y: 0, z: 0 };
      out.leftHandMode = "shellPort"; out.leftHandBlend = easeInOutCubic(seg(t, 0.68, 0.73));
      out.leftFingerMode = "mag"; out.leftFingerBlend = out.leftHandBlend; out.leftFingerCloseT = u;
    } else if (t < 0.94) {
      out.stage = t < 0.86 ? "pumpOpen" : "pumpClose";
      const pull = easeInOutCubic(seg(t, 0.79, 0.85)) * (1 - easeInQuad(seg(t, 0.87, 0.92)));
      out.pumpPullNorm = 0.94 * pull;
      out.chargePull = out.pumpPullNorm;
      out.slideOffsetM = out.chargePull * spec.chargeTravelM;
      out.leftHandMode = "chargeHandle"; out.leftHandBlend = easeInOutCubic(seg(t, 0.78, 0.82)) * (1 - easeInOutCubic(seg(t, 0.90, 0.95)));
      out.leftFingerMode = "bolt"; out.leftFingerBlend = out.leftHandBlend; out.leftFingerCloseT = seg(t, 0.79, 0.83);
    } else {
      out.stage = "returnIdle";
    }
    return out;
  }

  // Sawed-off Break-Action inspect uses the exact same video-matched sequence
  function sampleInspectSawedOff(prof, catalogId, t) {
    return sampleSawedOffChoreography(t, true, 0.68, true, prof, catalogId);
  }

  function sampleInspect(profile, catalogId, progress, variant) {
    const prof = resolveReloadProfile(null, profile, null, catalogId);
    const t = clamp01(progress);
    if (t <= 0 || t >= 1) {
      const r = makeIdleReload(prof, false, 0.72);
      r.isInspect = true;
      r.inspectVariant = variant === "sprint" ? "sprint" : "standing";
      r.progress = t;
      return r;
    }
    if (prof === "pistol") {
      return variant === "sprint"
        ? sampleInspectPistolSprint(prof, catalogId, t)
        : sampleInspectPistol(prof, catalogId, t);
    }
    if (prof === "revolver") return sampleInspectRevolver(prof, catalogId, t);
    if (prof === "sniper") return sampleInspectSniper(prof, catalogId, t);
    if (prof === "shotgun_break" || catalogId === "sg_sawed") return sampleInspectSawedOff(prof, catalogId, t);
    if (prof === "shotgun") return sampleInspectShotgunPump(prof, catalogId, t);
    if (prof === "smg") return sampleInspectSmg(prof, catalogId, t);
    return sampleInspectRifle(prof, catalogId, t);
  }
  function sampleInspectAr2(progress) {
    return sampleInspect("ar", "ar_2", progress);
  }

  function collectInspectSoundCues(prevProgress, nextProgress, profile, catalogId, variant) {
    const cues = [];
    const p0 = clamp01(prevProgress);
    const p1 = clamp01(nextProgress);
    if (p1 <= p0) return cues;
    const prof = resolveReloadProfile(null, profile, null, catalogId);
    const crossed = (th) => p0 < th && p1 >= th;
    if (prof === "pistol") {
      if (variant === "sprint") {
        // 2.10s sprint slide-check: grab -> pull back -> release
        if (crossed(0.95 / 2.1)) cues.push("catch");
        if (crossed(1.06 / 2.1)) cues.push("slide_back");
        if (crossed(1.47 / 2.1)) cues.push("slide_forward");
        return cues;
      }
      // Standing 3.50s spin: 3 clockwise turns + grip catch
      if (crossed(0.92 / 3.5)) cues.push("spin_1");
      if (crossed(1.25 / 3.5)) cues.push("spin_2");
      if (crossed(1.58 / 3.5)) cues.push("spin_3");
      if (crossed(1.92 / 3.5)) cues.push("catch");
      return cues;
    }
    if (prof === "revolver") {
      if (crossed(0.10)) cues.push("charge_pull");
      if (crossed(0.84)) cues.push("charge_release");
      return cues;
    }
    if (prof === "sniper") {
      if (crossed(0.13)) cues.push("mag_out");
      if (crossed(0.89)) cues.push("mag_in");
      return cues;
    }
    if (prof === "shotgun_break" || catalogId === "sg_sawed") {
      if (crossed(0.10)) cues.push("pump_open");
      if (crossed(0.71)) cues.push("shell_insert");
      if (crossed(0.82)) cues.push("pump_close");
      return cues;
    }
    if (prof === "shotgun") {
      if (crossed(0.73)) cues.push("shell_insert");
      if (crossed(0.80)) cues.push("pump_open");
      if (crossed(0.89)) cues.push("pump_close");
      return cues;
    }
    if (prof === "smg") {
      if (crossed(0.16)) cues.push("mag_out");
      if (crossed(0.36)) cues.push("charge_pull");
      if (crossed(0.58)) cues.push("catch");
      if (crossed(0.80)) cues.push("mag_in");
      if (crossed(0.89)) cues.push("charge_release");
      return cues;
    }
    // AR / bullpup / lmg: mag out -> toss (silent) -> palm flex (silent) -> mag in
    if (crossed(0.16)) cues.push("mag_out");
    if (crossed(0.79)) cues.push("mag_in");
    return cues;
  }

  function collectDrawSoundCues(prevU, nextU, profile, catalogId) {
    const cues = [];
    const p0 = clamp01(prevU);
    const p1 = clamp01(nextU);
    if (p1 <= p0) return cues;
    const prof = resolveReloadProfile(null, profile, null, catalogId);
    const crossed = (th) => p0 < th && p1 >= th;
    if (prof === "pistol") {
      if (crossed(0.10)) cues.push("spin");
      if (crossed(0.57)) cues.push("slide_back");
      if (crossed(0.75)) cues.push("slide_forward");
      return cues;
    }
    if (prof === "revolver") {
      if (crossed(0.36)) cues.push("draw");
      return cues;
    }
    if (prof === "shotgun_break" || catalogId === "sg_sawed") {
      if (crossed(0.38)) cues.push("pump_close");
      return cues;
    }
    if (prof === "shotgun") {
      if (crossed(0.38)) cues.push("pump_open");
      if (crossed(0.62)) cues.push("pump_close");
      return cues;
    }
    if (prof === "sniper") {
      if (crossed(0.34)) cues.push("bolt_back");
      if (crossed(0.66)) cues.push("bolt_forward");
      return cues;
    }
    if (crossed(0.40)) cues.push("bolt_back");
    if (crossed(0.68)) cues.push("bolt_forward");
    return cues;
  }

  // Active first-person draw action (runs during swap riseIn):
  // Per-weapon draw:
  // - Rifle / Bullpup / SMG (~0.80s / 0.75s): rises from bottom-right, left hand pulls charging handle
  // - Pistol (~0.90s): full 360° vertical flip into right hand around trigger guard, then left hand racks slide cleanly from bottom-left
  // - Sniper (~1.00s): rises smoothly, right hand works the bolt lift/pull/lock
  // - Shotgun pump (~1.00s): rises from bottom, left hand pulls pump back and releases
  // - Shotgun break (~0.95s): rises closing breech
  // - Revolver (~0.90s): rises flicking cylinder shut
  function sampleDrawAction(profile, catalogId, riseProgress, isEmpty = false) {
    const prof = resolveReloadProfile(null, profile, null, catalogId);
    const u = clamp01(riseProgress);
    const spec = WEAPON_RELOAD_SPECS[prof] || WEAPON_RELOAD_SPECS.ar;
    if (u <= 0 || u >= 1) {
      const r = makeIdleReload(prof, !!isEmpty, 0.72);
      r.isDraw = true;
      r.progress = u;
      r.pivotSpinRad = 0;
      r.weaponSpinRad = 0;
      r.weaponSpinAxis = "z";
      return r;
    }

    const isRevolver = prof === "revolver";
    const isBreak = prof === "shotgun_break" || catalogId === "sg_sawed";
    const isSniper = prof === "sniper";
    const isShotgunPump = prof === "shotgun" && !isBreak;
    const isPistol = prof === "pistol";

    let chargePull = 0, boltLiftNorm = 0, cylSwingNorm = 0, cylSpinRad = 0;
    let barrelBreakNorm = 0, leverTurnNorm = 0, pumpPullNorm = 0, hammerCockNorm = 0;
    let lhMode = "rest", lhBlend = 0, rhMode = "rest", rhBlend = 0;
    let lfMode = "rest", lfBlend = 0, lfCloseT = 1;
    let weaponSpinRad = 0;
    let pivotSpinRad = 0;
    let weaponSpinAxis = "z";
    let stage = "drawRise";
    let px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0;
    let handShiftOut = null;

    if (isPistol) {
      // Flip 360° vertically around Z pivot into right palm (0.00 -> 0.42),
      // then lift and tilt sideways around grip pivot p0 so left hand pinches rear serrations cleanly from bottom-left (0.44 -> 0.98).
      const flipU = easeInOutCubic(seg(u, 0.0, 0.42));
      pivotSpinRad = flipU * Math.PI * 2;
      weaponSpinRad = pivotSpinRad;
      weaponSpinAxis = "z";
      const enterBell = Math.sin(seg(u, 0.0, 0.44) * Math.PI);
      const rackU = seg(u, 0.44, 0.98);
      const rackEnv = 0.5 - 0.5 * Math.cos(rackU * Math.PI * 2);
      const inEnv = easeInOutCubic(seg(u, 0.45, 0.58));
      const outEnv = easeInOutCubic(seg(u, 0.80, 0.96));
      lhMode = "slideRack"; lhBlend = inEnv * (1 - outEnv);
      chargePull = (easeInOutCubic(seg(u, 0.56, 0.70)) * (1 - easeInQuad(seg(u, 0.72, 0.84)))) * 1.12;
      rx = -0.06 * enterBell + 0.30 * rackEnv;
      ry = -0.08 * enterBell + 0.58 * rackEnv;
      rz = -0.05 * enterBell + 0.16 * rackEnv;
      const sxD = 0.024 * enterBell + 0.034 * rackEnv;
      const syD = -0.018 * enterBell + 0.048 * rackEnv;
      const szD = 0.028 * rackEnv;
      handShiftOut = { x: sxD, y: syD, z: szD };
      const p0x = 0.043, p0y = -0.138, p0z = -0.440;
      const cx = Math.cos(rx), sxR = Math.sin(rx);
      const cy = Math.cos(ry), syR = Math.sin(ry);
      const cz = Math.cos(rz), szR = Math.sin(rz);
      const z1x = p0x * cz - p0y * szR, z1y = p0x * szR + p0y * cz, z1z = p0z;
      const x1x = z1x, x1y = z1y * cx - z1z * sxR, x1z = z1y * sxR + z1z * cx;
      const rxp = x1x * cy + x1z * syR, ryp = x1y, rzp = -x1x * syR + x1z * cy;
      px = (p0x + sxD) - rxp;
      py = (p0y + syD) - ryp;
      pz = Math.min((p0z + szD) - rzp, 0.032);
      stage = u < 0.44 ? "drawFlip" : (u < 0.82 ? "drawSlideRack" : "drawSettle");
      if (u < 0.54) { lfMode = "open"; lfBlend = easeInOutCubic(seg(u, 0.40, 0.52)); lfCloseT = 0; }
      else if (u < 0.82) { lfMode = "bolt"; lfBlend = 1; lfCloseT = seg(u, 0.54, 0.64); }
      else { const c = seg(u, 0.82, 1.0); lfMode = "open"; lfBlend = 1 - easeInOutCubic(c); lfCloseT = c; }
    } else if (isSniper) {
      // Boldly present rifle slightly left/high while rising so right hand lifts, pulls back, pushes forward & locks bolt cleanly in frame
      const inEnv = easeInOutCubic(seg(u, 0.12, 0.28));
      const outEnv = easeInOutCubic(seg(u, 0.78, 0.98));
      rhMode = "boltHandle"; rhBlend = inEnv * (1 - outEnv);
      boltLiftNorm = easeInOutCubic(seg(u, 0.20, 0.34)) * (1 - easeInOutCubic(seg(u, 0.68, 0.82)));
      chargePull = easeInOutCubic(seg(u, 0.34, 0.50)) * (1 - easeInQuad(seg(u, 0.56, 0.70)));
      const cant = Math.sin(u * Math.PI);
      const lift = Math.sin(Math.pow(u, 0.82) * Math.PI);
      const isBullpupSniper = catalogId === "sn_5";
      px = (isBullpupSniper ? 0.018 : 0.036) * cant;
      py = (isBullpupSniper ? 0.048 : 0.088) * lift + (isBullpupSniper ? 0.006 : 0.012) * chargePull;
      pz = (isBullpupSniper ? -0.014 : 0.018) * cant;
      rx = (isBullpupSniper ? 0.12 : 0.18) * cant + 0.04 * chargePull;
      ry = (isBullpupSniper ? 0.22 : 0.24) * cant;
      rz = (isBullpupSniper ? 0.20 : 0.28) * cant;
      stage = u < 0.28 ? "drawRise" : (u < 0.74 ? "drawWorkBolt" : "drawSettle");
    } else if (isShotgunPump) {
      // Rise from bottom, left hand racks forend back and snaps forward
      const inEnv = easeInOutCubic(seg(u, 0.10, 0.34));
      const outEnv = easeInOutCubic(seg(u, 0.76, 0.98));
      lhMode = "chargeHandle"; lhBlend = inEnv * (1 - outEnv);
      pumpPullNorm = easeInOutCubic(seg(u, 0.34, 0.54)) * (1 - easeInQuad(seg(u, 0.58, 0.74)));
      chargePull = pumpPullNorm;
      const cant = Math.sin(u * Math.PI);
      px = 0.012 * cant; py = -0.008 * pumpPullNorm; pz = 0.010 * pumpPullNorm;
      rx = 0.06 * cant; rz = -0.14 * cant;
      stage = u < 0.32 ? "drawReachPump" : (u < 0.74 ? "drawPumpRack" : "drawSettle");
      if (u < 0.34) { lfMode = "open"; lfBlend = easeInOutCubic(seg(u, 0.10, 0.30)); lfCloseT = 0; }
      else if (u < 0.74) { lfMode = "bolt"; lfBlend = 1; lfCloseT = seg(u, 0.34, 0.48); }
      else { const c = seg(u, 0.74, 1.0); lfMode = "open"; lfBlend = 1 - easeInOutCubic(c); lfCloseT = c; }
    } else if (isBreak) {
      const inEnv = easeInOutCubic(seg(u, 0.08, 0.30));
      const outEnv = easeInOutCubic(seg(u, 0.68, 0.96));
      lhMode = "chargeHandle"; lhBlend = inEnv * (1 - outEnv);
      barrelBreakNorm = 0.38 * (1 - easeInQuad(seg(u, 0.18, 0.50)));
      leverTurnNorm = Math.sin(seg(u, 0.38, 0.60) * Math.PI) * 0.48;
      const cant = Math.sin(u * Math.PI);
      rx = 0.07 * cant; rz = 0.10 * cant;
      stage = u < 0.42 ? "drawCloseBreech" : "drawSettle";
    } else if (isRevolver) {
      const inEnv = easeInOutCubic(seg(u, 0.08, 0.30));
      const outEnv = easeInOutCubic(seg(u, 0.68, 0.96));
      lhMode = "chargeHandle"; lhBlend = inEnv * (1 - outEnv);
      cylSwingNorm = 0.42 * (1 - easeInQuad(seg(u, 0.16, 0.48)));
      cylSpinRad = seg(u, 0.10, 0.54) * Math.PI * 2;
      const cant = Math.sin(u * Math.PI);
      px = 0.012 * cant; rz = -0.18 * cant;
      stage = u < 0.38 ? "drawCylinder" : (u < 0.62 ? "drawFlickShut" : "drawSettle");
    } else {
      // Rifle / Bullpup / SMG: rise from bottom-right, left hand pulls charging handle & releases
      const inEnv = easeInOutCubic(seg(u, 0.08, 0.34));
      const outEnv = easeInOutCubic(seg(u, 0.72, 0.98));
      lhMode = "chargeHandle"; lhBlend = inEnv * (1 - outEnv);
      const actPull = easeInOutCubic(seg(u, 0.34, 0.52)) * (1 - easeInQuad(seg(u, 0.58, 0.72)));
      chargePull = (isEmpty ? 0.92 : 0.78) * actPull;
      const enterRight = 1 - easeInOutCubic(seg(u, 0.0, 0.52));
      const cant = Math.sin(u * Math.PI);
      px = 0.085 * enterRight + 0.016 * cant;
      py = -0.025 * enterRight + 0.006 * actPull;
      pz = 0.010 * actPull;
      rx = 0.08 * cant; ry = -0.12 * cant; rz = -0.22 * cant;
      stage = u < 0.32 ? "drawReachCharge" : (u < 0.72 ? "drawChargeHandle" : "drawSettle");
      if (u < 0.34) { lfMode = "open"; lfBlend = easeInOutCubic(seg(u, 0.06, 0.28)); lfCloseT = 0; }
      else if (u < 0.72) { lfMode = "bolt"; lfBlend = 1; lfCloseT = seg(u, 0.34, 0.50); }
      else { const c = seg(u, 0.72, 1.0); lfMode = "open"; lfBlend = 1 - easeInOutCubic(c); lfCloseT = c; }
    }

    return {
      active: true,
      progress: u,
      profile: prof,
      isDraw: true,
      isEmpty: !!isEmpty,
      stage,
      weaponPosOffset: { x: px, y: py, z: pz },
      weaponRotOffsetRad: { x: rx, y: ry, z: rz },
      handShift: handShiftOut,
      pivotSpinRad,
      weaponSpinRad,
      weaponSpinAxis,
      magAttach: "weapon",
      magPull: 0,
      magOffsetM: { x: 0, y: 0, z: 0 },
      magLocalOffset: { x: 0, y: 0, z: 0 },
      magRotRad: { x: 0, y: 0, z: 0 },
      magVisible: true,
      showBullets: false,
      showPortShells: false,
      tossShellVisible: false,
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
      rightFingerMode: rhMode === "rest" ? "shift" : "rest",
      rightFingerBlend: rhMode === "rest" ? 1 : 0,
      rightFingerShift: rhMode === "rest" ? Math.sin(u * Math.PI) * 0.45 : 0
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
      if (crossed(0.05)) cues.push("pump_open");
      if (crossed(0.68) || nextShellsInserted > prevShellsInserted) cues.push("shell_insert");
      if (crossed(0.84)) cues.push("pump_close");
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
  function registerAnimVoice(audioHost, srcNode, gainNode, label, dur, extraNodes) {
    const wa = audioHost && audioHost.weaponAudio;
    if (!wa) return;
    if (!Array.isArray(wa._activeAnimVoices)) wa._activeAnimVoices = [];
    const rec = { kind: "webaudio", node: srcNode, gainNode, file: String(label || "synth"), start: 0, dur: dur || 0.2 };
    wa._activeAnimVoices.push(rec);
    srcNode.onended = () => {
      const idx = wa._activeAnimVoices.indexOf(rec);
      if (idx !== -1) wa._activeAnimVoices.splice(idx, 1);
      try { if (gainNode) gainNode.disconnect(); } catch (_) {}
      if (Array.isArray(extraNodes)) {
        for (let i = 0; i < extraNodes.length; i++) {
          try { extraNodes[i].disconnect(); } catch (_) {}
        }
      }
    };
  }
  function getSynthOut(audioHost, ctx) {
    const wa = audioHost && audioHost.weaponAudio;
    if (wa) {
      if (typeof wa._ensureGraph === "function") wa._ensureGraph(ctx);
      if (wa.playerWeaponBus) return wa.playerWeaponBus;
      if (typeof wa.getFeedbackOutputNode === "function") return wa.getFeedbackOutputNode(ctx);
      if (wa.masterGain) return wa.masterGain;
    }
    return ctx.destination;
  }
  function playTone(ctx, out, type, f0, f1, t0, dur, gainVal, audioHost, label) {
    const wa = audioHost && audioHost.weaponAudio;
    const volScale = (!wa && audioHost && typeof audioHost.masterVolume === "number") ? audioHost.masterVolume : 1;
    const gPeak = Math.max(0.0005, gainVal * volScale);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, f0), t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.linearRampToValueAtTime(gPeak, t0 + Math.min(0.006, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
    o.connect(g); g.connect(out);
    if (audioHost) registerAnimVoice(audioHost, o, g, label || "tone", dur);
    o.start(t0); o.stop(t0 + dur + 0.015);
  }
  function playNoise(ctx, out, filterType, freq, q, t0, dur, gainVal, audioHost, label, sweepFreqMid, sweepFreqEnd) {
    const wa = audioHost && audioHost.weaponAudio;
    const volScale = (!wa && audioHost && typeof audioHost.masterVolume === "number") ? audioHost.masterVolume : 1;
    const gPeak = Math.max(0.0005, gainVal * volScale);
    const src = ctx.createBufferSource();
    src.buffer = ensureNoiseBuffer(ctx);
    const flt = ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(Math.max(40, freq), t0);
    if (sweepFreqMid) flt.frequency.exponentialRampToValueAtTime(Math.max(40, sweepFreqMid), t0 + dur * 0.45);
    if (sweepFreqEnd) flt.frequency.exponentialRampToValueAtTime(Math.max(40, sweepFreqEnd), t0 + dur);
    flt.Q.setValueAtTime(q || 1.5, t0);
    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.linearRampToValueAtTime(gPeak, t0 + Math.min(0.01, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(out);
    if (audioHost) registerAnimVoice(audioHost, src, g, label || "noise", dur, [flt]);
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
  function normalizeMechCueName(rawCue, weaponClass) {
    const c = String(rawCue || "").toLowerCase();
    if (c.startsWith("spin") || c.startsWith("pistol_whoosh_")) return "spin";
    if (c === "charge_pull") return (weaponClass === "pistol" || weaponClass === "smg") ? "slide_back" : "bolt_back";
    if (c === "charge_release" || c === "slide_rack") return (weaponClass === "pistol" || weaponClass === "smg") ? "slide_forward" : "bolt_forward";
    return c;
  }
  function playSynthAnimCue(audioHost, kind, rawCue, weaponClass, catalogId) {
    recordCueLog(kind || "anim", String(rawCue || ""), weaponClass || "ar", catalogId || "");
    if (!audioHost || audioHost.muted) return false;
    const wa = audioHost.weaponAudio;
    if (wa && (wa.muted || wa.masterVolume <= 0.001)) return false;
    const ctx = audioHost.ensureContext ? audioHost.ensureContext() : (wa && wa.ctx ? wa.ctx : null);
    if (!ctx) return false;
    if (ctx.state === "suspended" && typeof ctx.resume === "function") {
      try { ctx.resume().catch(() => {}); } catch (_) {}
    }
    const out = getSynthOut(audioHost, ctx);
    const t = ctx.currentTime;
    const heavy = (weaponClass === "lmg" || weaponClass === "sniper" || weaponClass === "shotgun" || weaponClass === "shotgun_break")
      ? 0.78
      : (weaponClass === "pistol" || weaponClass === "smg") ? 1.18 : 1.0;
    const cue = normalizeMechCueName(rawCue, weaponClass);
    const turnMatch = String(rawCue || "").match(/(\d+)$/);
    const turnIdx = turnMatch ? Math.max(1, parseInt(turnMatch[1], 10)) : 1;

    if (cue === "mag_out") {
      playTone(ctx, out, "triangle", 1480 * heavy, 680 * heavy, t, 0.036, 0.16, audioHost, "mag_out");
      playNoise(ctx, out, "bandpass", 1320 * heavy, 2.2, t + 0.01, 0.09, 0.14, audioHost, "mag_out");
    } else if (cue === "mag_in") {
      playTone(ctx, out, "sine", 240 * heavy, 92 * heavy, t, 0.06, 0.24, audioHost, "mag_in");
      playTone(ctx, out, "square", 1980 * heavy, 1180 * heavy, t + 0.018, 0.034, 0.11, audioHost, "mag_in");
      playNoise(ctx, out, "bandpass", 920, 1.6, t, 0.055, 0.14, audioHost, "mag_in");
    } else if (cue === "slide_back") {
      playTone(ctx, out, "triangle", 1320 * heavy, 1840 * heavy, t, 0.045, 0.12, audioHost, "slide_back");
      playNoise(ctx, out, "bandpass", 2450 * heavy, 2.6, t, 0.075, 0.16, audioHost, "slide_back");
    } else if (cue === "slide_forward") {
      playTone(ctx, out, "triangle", 460 * heavy, 130 * heavy, t, 0.055, 0.24, audioHost, "slide_forward");
      playTone(ctx, out, "sine", 2750 * heavy, 1520 * heavy, t + 0.008, 0.038, 0.13, audioHost, "slide_forward");
      playNoise(ctx, out, "highpass", 1950, 1.5, t, 0.05, 0.15, audioHost, "slide_forward");
    } else if (cue === "bolt_back") {
      playTone(ctx, out, "sawtooth", 680 * heavy, 1120 * heavy, t, 0.06, 0.10, audioHost, "bolt_back");
      playNoise(ctx, out, "bandpass", 1950 * heavy, 2.4, t, 0.08, 0.15, audioHost, "bolt_back");
    } else if (cue === "bolt_forward") {
      playTone(ctx, out, "triangle", 350 * heavy, 105 * heavy, t, 0.06, 0.24, audioHost, "bolt_forward");
      playTone(ctx, out, "sine", 2350 * heavy, 1380 * heavy, t + 0.008, 0.038, 0.12, audioHost, "bolt_forward");
      playNoise(ctx, out, "highpass", 1650, 1.4, t, 0.05, 0.14, audioHost, "bolt_forward");
    } else if (cue === "shell_insert") {
      playTone(ctx, out, "triangle", 1320, 760, t, 0.04, 0.18, audioHost, "shell_insert");
      playTone(ctx, out, "sine", 290, 125, t + 0.012, 0.045, 0.16, audioHost, "shell_insert");
      playNoise(ctx, out, "bandpass", 2600, 2.4, t, 0.04, 0.11, audioHost, "shell_insert");
    } else if (cue === "pump_open") {
      playNoise(ctx, out, "bandpass", 1100, 1.8, t, 0.08, 0.17, audioHost, "pump_open");
      playTone(ctx, out, "triangle", 520, 280, t, 0.055, 0.15, audioHost, "pump_open");
    } else if (cue === "pump_close") {
      playNoise(ctx, out, "bandpass", 1450, 2.0, t, 0.075, 0.19, audioHost, "pump_close");
      playTone(ctx, out, "triangle", 420, 145, t + 0.01, 0.06, 0.22, audioHost, "pump_close");
    } else if (cue === "catch") {
      playTone(ctx, out, "sine", 260 * heavy, 92 * heavy, t, 0.048, 0.20, audioHost, "catch");
      playNoise(ctx, out, "bandpass", 820, 1.5, t, 0.045, 0.15, audioHost, "catch");
    } else if (cue === "spin" || cue === "draw") {
      const pitchShift = 1 + (turnIdx - 1) * 0.08;
      playNoise(ctx, out, "bandpass", 340 * pitchShift, 2.5, t, 0.22, 0.24, audioHost, rawCue || "spin", 1480 * pitchShift, 420 * pitchShift);
      playTone(ctx, out, "triangle", 1900 * pitchShift, 1150 * pitchShift, t + 0.01, 0.022, 0.055, audioHost, rawCue || "spin");
    } else {
      playNoise(ctx, out, "bandpass", 1200, 1.6, t, 0.05, 0.12, audioHost, cue || "mech");
    }
    return true;
  }
  function playReloadMoment(audioHost, cue, weaponClass, catalogId) {
    return playSynthAnimCue(audioHost, "reload", cue, weaponClass, catalogId);
  }
  function playSwapMoment(audioHost, phase, weaponClass, catalogId) {
    recordCueLog("swap", phase, weaponClass || "ar", catalogId || "");
    if (!audioHost || audioHost.muted) return false;
    const ctx = audioHost.ensureContext ? audioHost.ensureContext() : null;
    if (!ctx) return false;
    const out = getSynthOut(audioHost, ctx);
    const t = ctx.currentTime;
    if (phase === "holster") {
      playNoise(ctx, out, "lowpass", 950, 1.2, t, 0.09, 0.11, audioHost, "holster");
      playTone(ctx, out, "sine", 280, 120, t, 0.06, 0.09, audioHost, "holster");
    } else {
      playNoise(ctx, out, "bandpass", 1750, 1.7, t, 0.06, 0.1, audioHost, "equip");
      playTone(ctx, out, "triangle", 520, 920, t + 0.01, 0.045, 0.1, audioHost, "equip");
    }
    return true;
  }
  function playKnifeSwingSound(audioHost, variant, catalogId) {
    recordCueLog("knife", String(variant || "slash_lr"), "knife", catalogId || "knife_std");
    if (!audioHost || audioHost.muted) return false;
    const ctx = audioHost.ensureContext ? audioHost.ensureContext() : null;
    if (!ctx) return false;
    const out = getSynthOut(audioHost, ctx);
    const t = ctx.currentTime;
    const baseFreq = variant === "stab" ? 1150 : 840;
    playNoise(ctx, out, "bandpass", baseFreq, 1.3, t, 0.14, 0.18, audioHost, "knife");
    playTone(ctx, out, "sine", baseFreq * 0.7, 210, t + 0.01, 0.11, 0.09, audioHost, "knife");
    return true;
  }
  function playAnimSegmentCue(audioHost, kind, cue, weaponClass, catalogId) {
    return playSynthAnimCue(audioHost, kind || "inspect", cue, weaponClass || "ar", catalogId || "");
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
    chgMesh.visible = false;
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

    // Procedural red 12ga shell prop for shotgun inspect close-to-camera spinning toss
    const tossShellGroup = new T.Group();
    tossShellGroup.name = `vmTossShell_${key}`;
    const tHull = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.44, 12), shellRedMat);
    tHull.rotation.z = Math.PI * 0.5; tHull.frustumCulled = false;
    const tRim = new T.Mesh(new T.CylinderGeometry(0.081, 0.081, 0.13, 12), brassMat);
    tRim.rotation.z = Math.PI * 0.5; tRim.position.x = -0.17; tRim.frustumCulled = false;
    tossShellGroup.add(tHull); tossShellGroup.add(tRim); tossShellGroup.visible = false;
    root.add(tossShellGroup);

    // Procedural top-rail / side-saddle shells rack shown during shotgun inspect
    const portShellsGroup = new T.Group();
    portShellsGroup.name = `vmPortShells_${key}`;
    for (let si = 0; si < 3; si++) {
      const sh = new T.Group();
      const sHull = new T.Mesh(new T.CylinderGeometry(0.052, 0.052, 0.30, 8), shellRedMat);
      sHull.rotation.z = Math.PI * 0.5; sHull.frustumCulled = false;
      const sRim = new T.Mesh(new T.CylinderGeometry(0.056, 0.056, 0.09, 8), brassMat);
      sRim.rotation.z = Math.PI * 0.5; sRim.position.x = -0.11; sRim.frustumCulled = false;
      sh.add(sHull); sh.add(sRim);
      sh.position.set(-0.22 + si * 0.22, 0.16, 0.14);
      sh.rotation.z = 0.04;
      portShellsGroup.add(sh);
    }
    portShellsGroup.visible = false;
    root.add(portShellsGroup);

    const bundle = {
      key, cs, root, magAnchor, magGroup, magHandGrip, chgAnchor, chgMesh, chgHandGrip,
      chgTravelRaw: tRaw, shellGroup, tossShellGroup, portShellsGroup, brassMat, isPistolSlide, isShotgun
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
    if ((!trigNode && !barrelsNode) || (!boltNode && !slideNode && !cylNode && !pumpNode && !barrelsNode)) {
      bundle.splitParts = null;
      return null;
    }
    if (entry && entry.file && vm.activeWeaponMesh.name && vm.activeWeaponMesh.name.indexOf("fppRawWeapon_") === 0 && vm.activeWeaponMesh.name !== "fppRawWeapon_" + entry.file) {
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

    // Procedural sniper brass bullets strip attached to top feed lips of real magazine node
    let bulletsStrip = null;
    if (magNode && ms.kind === "sniper" && T.Group && T.Mesh && T.CylinderGeometry) {
      bulletsStrip = magNode.getObjectByName("__sniperBulletsStrip");
      if (!bulletsStrip) {
        bulletsStrip = new T.Group();
        bulletsStrip.name = "__sniperBulletsStrip";
        const bMat = new T.MeshStandardMaterial({ color: 16041008, roughness: 0.22, metalness: 0.86, emissive: 3351040, emissiveIntensity: 0.35, flatShading: false });
        const tipMat = new T.MeshStandardMaterial({ color: 13269558, roughness: 0.26, metalness: 0.82, emissive: 2627072, emissiveIntensity: 0.25, flatShading: false });
        const topZ = typeof ms.magTopZ === "number" ? ms.magTopZ : 0.00075;
        for (let bi = 0; bi < 3; bi++) {
          const rGrp = new T.Group();
          const casing = new T.Mesh(new T.CylinderGeometry(0.00032, 0.00036, 0.0031, 10), bMat);
          casing.rotation.z = Math.PI * 0.5;
          casing.position.x = -0.0005;
          casing.frustumCulled = false;
          rGrp.add(casing);
          if (T.ConeGeometry) {
            const tip = new T.Mesh(new T.ConeGeometry(0.00032, 0.0014, 10), tipMat);
            tip.rotation.z = -Math.PI * 0.5;
            tip.position.x = 0.0017;
            tip.frustumCulled = false;
            rGrp.add(tip);
          }
          rGrp.position.set(0.00005, (bi - 1) * 0.00024, topZ + (bi === 1 ? 0.00024 : 0.00006));
          bulletsStrip.add(rGrp);
        }
        bulletsStrip.visible = false;
        magNode.add(bulletsStrip);
      }
    }

    // Procedural brushed-steel inner barrel for pistols so racking the slide clearly reveals the barrel
    let pistolBarrel = null;
    if (ms.kind === "pistol" && ms.barrelSpec && T.Mesh && T.CylinderGeometry) {
      pistolBarrel = vm.activeWeaponMesh.getObjectByName("__pistolInnerBarrel");
      if (!pistolBarrel) {
        const bs = ms.barrelSpec;
        const bLen = Math.max(0.004, (bs.x1 || 0.014) - (bs.x0 || 0.005));
        const bMat = bundle.steelMat || new T.MeshStandardMaterial({ color: 12896972, roughness: 0.24, metalness: 0.88, flatShading: false });
        const bGeo = new T.CylinderGeometry(bs.r || 0.00074, bs.r || 0.00074, bLen, 12);
        pistolBarrel = new T.Mesh(bGeo, bMat);
        pistolBarrel.name = "__pistolInnerBarrel";
        pistolBarrel.rotation.z = Math.PI * 0.5;
        pistolBarrel.position.set(((bs.x0 || 0.005) + (bs.x1 || 0.014)) * 0.5, bs.y || 0, bs.z || 0.0054);
        pistolBarrel.frustumCulled = false;
        pistolBarrel.visible = false;
        vm.activeWeaponMesh.add(pistolBarrel);
      }
    }

    // Procedural gleaming brass 9mm cartridge ejected out of SMG open bolt during inspect
    // IMPORTANT: Attach to boltNode.parent (SubmachineGun_2/3 node) so it inherits the GLB 100x scale & -90°X rotation!
    let ejectBullet = null;
    let ejectBulletTarget = null;
    if (ms.kind === "smg" && boltNode && T.Group && T.Mesh && T.CylinderGeometry) {
      const ejectParent = boltNode.parent || vm.activeWeaponMesh;
      ejectBullet = ejectParent.getObjectByName("__smgEjectRound");
      ejectBulletTarget = ejectParent.getObjectByName("__smgEjectRoundTarget");
      if (!ejectBullet) {
        ejectBullet = new T.Group();
        ejectBullet.name = "__smgEjectRound";
        const bMat = new T.MeshStandardMaterial({ color: 16436272, roughness: 0.18, metalness: 0.88, emissive: 4729600, emissiveIntensity: 0.55, flatShading: false });
        const tipMat = new T.MeshStandardMaterial({ color: 14915644, roughness: 0.22, metalness: 0.85, emissive: 3611904, emissiveIntensity: 0.35, flatShading: false });
        const casing = new T.Mesh(new T.CylinderGeometry(0.00058, 0.00062, 0.0034, 12), bMat);
        casing.rotation.z = Math.PI * 0.5;
        casing.position.x = -0.0006;
        casing.frustumCulled = false;
        ejectBullet.add(casing);
        if (T.ConeGeometry) {
          const tip = new T.Mesh(new T.ConeGeometry(0.00058, 0.0018, 12), tipMat);
          tip.rotation.z = -Math.PI * 0.5;
          tip.position.x = 0.00195;
          tip.frustumCulled = false;
          ejectBullet.add(tip);
        }
        ejectBullet.visible = false;
        ejectParent.add(ejectBullet);
      }
      if (!ejectBulletTarget) {
        ejectBulletTarget = new T.Object3D();
        ejectBulletTarget.name = "__smgEjectRoundTarget";
        ejectParent.add(ejectBulletTarget);
      }
    }

    // Procedural break-action 12ga shotgun props attached to Shotgun_SawedOff (inherits 100x scale & -90°X rotation)
    let breakEjectShell = null;
    let breakLoadShell = null;
    let breakLoadShellTarget = null;
    let breakChamberRim = null;
    let breakSmokeGroup = null;
    if (ms.kind === "shotgun_break" && barrelsNode && T.Group && T.Mesh && T.CylinderGeometry) {
      const sgParent = barrelsNode.parent || vm.activeWeaponMesh;
      const make12gaShell = (name, isSpent) => {
        const g = new T.Group();
        g.name = name;
        const hullMat = new T.MeshStandardMaterial({ color: isSpent ? 13771550 : 15082270, roughness: 0.28, metalness: 0.08, emissive: isSpent ? 3145728 : 4194304, emissiveIntensity: 0.34, flatShading: false });
        const brassMat = new T.MeshStandardMaterial({ color: 16040504, roughness: 0.18, metalness: 0.90, emissive: 5255680, emissiveIntensity: 0.48, flatShading: false });
        const primerMat = new T.MeshStandardMaterial({ color: 6710886, roughness: 0.32, metalness: 0.72, flatShading: false });
        const hull = new T.Mesh(new T.CylinderGeometry(0.00105, 0.00105, 0.0044, 16), hullMat);
        hull.rotation.z = Math.PI * 0.5;
        hull.position.x = 0.0019;
        hull.frustumCulled = false;
        g.add(hull);
        const rim = new T.Mesh(new T.CylinderGeometry(0.00116, 0.00116, 0.00135, 16), brassMat);
        rim.rotation.z = Math.PI * 0.5;
        rim.position.x = -0.00056;
        rim.frustumCulled = false;
        g.add(rim);
        const lip = new T.Mesh(new T.CylinderGeometry(0.00126, 0.00126, 0.00024, 16), brassMat);
        lip.rotation.z = Math.PI * 0.5;
        lip.position.x = -0.00128;
        lip.frustumCulled = false;
        g.add(lip);
        const primer = new T.Mesh(new T.CylinderGeometry(0.00034, 0.00034, 0.00028, 12), primerMat);
        primer.rotation.z = Math.PI * 0.5;
        primer.position.x = -0.00131;
        primer.frustumCulled = false;
        g.add(primer);
        g.visible = false;
        return g;
      };
      breakEjectShell = sgParent.getObjectByName("__sgBreakEjectShell");
      if (!breakEjectShell) {
        breakEjectShell = make12gaShell("__sgBreakEjectShell", true);
        sgParent.add(breakEjectShell);
      }
      breakLoadShell = sgParent.getObjectByName("__sgBreakLoadShell") || barrelsNode.getObjectByName("__sgBreakLoadShell");
      if (!breakLoadShell) {
        breakLoadShell = make12gaShell("__sgBreakLoadShell", false);
        sgParent.add(breakLoadShell);
      }
      breakLoadShellTarget = sgParent.getObjectByName("__sgBreakLoadShellTarget");
      if (!breakLoadShellTarget) {
        breakLoadShellTarget = new T.Object3D();
        breakLoadShellTarget.name = "__sgBreakLoadShellTarget";
        sgParent.add(breakLoadShellTarget);
      }
      breakChamberRim = barrelsNode.getObjectByName("__sgBreakChamberRim");
      if (!breakChamberRim) {
        breakChamberRim = new T.Group();
        breakChamberRim.name = "__sgBreakChamberRim";
        const brassMat = new T.MeshStandardMaterial({ color: 15712842, roughness: 0.20, metalness: 0.86, emissive: 8018960, emissiveIntensity: 0.58, flatShading: false });
        const primerMat = new T.MeshStandardMaterial({ color: 6710886, roughness: 0.35, metalness: 0.65, flatShading: false });
        // Match exact right barrel bore center (-0.00089, 0.00224) & outer radius (0.00071)
        const disc = new T.Mesh(new T.CylinderGeometry(0.00068, 0.00068, 0.00024, 16), brassMat);
        disc.rotation.z = Math.PI * 0.5;
        disc.frustumCulled = false;
        breakChamberRim.add(disc);
        const pr = new T.Mesh(new T.CylinderGeometry(0.00020, 0.00020, 0.00030, 12), primerMat);
        pr.rotation.z = Math.PI * 0.5;
        pr.position.x = -0.00010;
        pr.frustumCulled = false;
        breakChamberRim.add(pr);
        // Flush on the rear breech face of the right barrel (left barrel receives fresh shell!)
        breakChamberRim.position.set(-0.00009, -0.00089, 0.00224);
        breakChamberRim.visible = false;
        barrelsNode.add(breakChamberRim);
      }
      breakSmokeGroup = sgParent.getObjectByName("__sgBreakSmoke");
      if (breakSmokeGroup && (!breakSmokeGroup.userData || !breakSmokeGroup.userData.isFeatheredPlane)) {
        if (breakSmokeGroup.parent) breakSmokeGroup.parent.remove(breakSmokeGroup);
        breakSmokeGroup = null;
      }
      if (!breakSmokeGroup && (T.PlaneGeometry || T.SphereGeometry)) {
        breakSmokeGroup = new T.Group();
        breakSmokeGroup.name = "__sgBreakSmoke";
        breakSmokeGroup.userData = { isFeatheredPlane: true };
        let smokeTex = null;
        if (typeof document !== "undefined" && T.CanvasTexture) {
          const cv = document.createElement("canvas");
          cv.width = 128; cv.height = 128;
          const cx = cv.getContext("2d");
          if (cx) {
            cx.clearRect(0, 0, 128, 128);
            // Soft multi-lobe feathered cloud that fades cleanly to 0 alpha well before edges (never a hard disc!)
            const wisps = [
              [64, 64, 48, 0.40],
              [46, 54, 34, 0.24],
              [80, 52, 32, 0.22],
              [56, 80, 36, 0.22],
              [76, 76, 30, 0.18]
            ];
            for (let li = 0; li < wisps.length; li++) {
              const w = wisps[li];
              const g = cx.createRadialGradient(w[0], w[1], 1, w[0], w[1], w[2]);
              g.addColorStop(0.0, `rgba(232,226,218,${w[3]})`);
              g.addColorStop(0.32, `rgba(220,214,206,${(w[3] * 0.58).toFixed(3)})`);
              g.addColorStop(0.66, `rgba(208,202,194,${(w[3] * 0.18).toFixed(3)})`);
              g.addColorStop(1.0, "rgba(200,194,186,0.0)");
              cx.fillStyle = g;
              cx.fillRect(0, 0, 128, 128);
            }
            smokeTex = new T.CanvasTexture(cv);
          }
        }
        const puffCount = 6;
        for (let si = 0; si < puffCount; si++) {
          let puff;
          if (T.PlaneGeometry && smokeTex) {
            const sMat = new T.MeshBasicMaterial({
              map: smokeTex,
              color: 0xe6e0d8,
              transparent: true,
              opacity: 0.0,
              depthWrite: false,
              side: T.DoubleSide || 2
            });
            puff = new T.Mesh(new T.PlaneGeometry(1, 1), sMat);
            puff.userData = { idx: si, isBillboard: true, spinOffset: si * 1.15 };
          } else {
            const sMat = new T.MeshBasicMaterial({ color: 14803425, transparent: true, opacity: 0.0, depthWrite: false });
            puff = new T.Mesh(new T.SphereGeometry(0.0010 + si * 0.00022, 10, 8), sMat);
            puff.userData = { idx: si, isBillboard: false };
          }
          puff.frustumCulled = false;
          breakSmokeGroup.add(puff);
        }
        breakSmokeGroup.visible = false;
        sgParent.add(breakSmokeGroup);
      }
    }

    // Revolver crane -> cylinder -> brass rounds hierarchy + single brass reload cartridge
    let craneGroup = null;
    let craneRestQuat = null;
    let revBrassRounds = null;
    let revCartridge = null;
    if (ms.kind === "revolver" && cylNode && cylNode.parent && T.Group && T.Mesh && T.CylinderGeometry) {
      const gunParent = cylNode.parent;
      const sc = ms.scaleFac || 1.0;
      craneGroup = gunParent.getObjectByName("__revolverCraneGroup");
      if (!craneGroup) {
        craneGroup = new T.Group();
        craneGroup.name = "__revolverCraneGroup";
        craneGroup.position.copy(cylNode.position);
        craneGroup.quaternion.copy(cylNode.quaternion);
        gunParent.add(craneGroup);
        // Slim dark steel crane arm connecting hinge (0,0,0) to cylinder axis center
        const armMat = new T.MeshStandardMaterial({ color: 0x3b4656, roughness: 0.35, metalness: 0.78, flatShading: false });
        const armLen = 0.00215 * sc;
        const arm = new T.Mesh(new T.CylinderGeometry(0.00024 * sc, 0.00026 * sc, armLen, 8), armMat);
        arm.name = "__revolverCraneArm";
        arm.position.set(0.0006 * sc, -0.00072 * sc, 0.00076 * sc);
        arm.rotation.x = Math.atan2(0.00153, 0.00147);
        arm.frustumCulled = false;
        craneGroup.add(arm);
        // Reparent cylinder as a direct child of crane (crane is child of gun)
        cylNode.position.set(0, 0, 0);
        cylNode.quaternion.set(0, 0, 0, 1);
        craneGroup.add(cylNode);
      } else if (cylNode.parent !== craneGroup) {
        cylNode.position.set(0, 0, 0);
        cylNode.quaternion.set(0, 0, 0, 1);
        craneGroup.add(cylNode);
      }
      craneRestQuat = [craneGroup.quaternion.x, craneGroup.quaternion.y, craneGroup.quaternion.z, craneGroup.quaternion.w];

      // Gleaming brass cartridge rims visible on the rear face of the swung-out cylinder
      revBrassRounds = cylNode.getObjectByName("__revolverBrassRounds");
      if (!revBrassRounds) {
        revBrassRounds = new T.Group();
        revBrassRounds.name = "__revolverBrassRounds";
        const brassMat = new T.MeshStandardMaterial({ color: 0xf4c842, roughness: 0.18, metalness: 0.88, emissive: 0x5c4200, emissiveIntensity: 0.48, flatShading: false });
        const primerMat = new T.MeshStandardMaterial({ color: 0x5a5f66, roughness: 0.35, metalness: 0.72, flatShading: false });
        const isCannon = entry && (entry.id === "rev_cannon" || entry.file === "revolver_5");
        const count = isCannon ? 5 : 6;
        const ringR = 0.00084 * sc;
        const cy = -0.00147 * sc;
        const cz = 0.00153 * sc;
        const rearX = (entry && entry.file === "revolver_5") ? (-0.00146 * sc) : (-0.00172 * sc);
        for (let ri = 0; ri < count; ri++) {
          const ang = (ri / count) * Math.PI * 2;
          const rim = new T.Mesh(new T.CylinderGeometry(0.00033 * sc, 0.00033 * sc, 0.00018 * sc, 12), brassMat);
          rim.rotation.z = Math.PI * 0.5;
          rim.position.set(rearX, cy + Math.cos(ang) * ringR, cz + Math.sin(ang) * ringR);
          rim.frustumCulled = false;
          revBrassRounds.add(rim);
          const pr = new T.Mesh(new T.CylinderGeometry(0.00011 * sc, 0.00011 * sc, 0.00022 * sc, 8), primerMat);
          pr.rotation.z = Math.PI * 0.5;
          pr.position.set(rearX - 0.00004 * sc, cy + Math.cos(ang) * ringR, cz + Math.sin(ang) * ringR);
          pr.frustumCulled = false;
          revBrassRounds.add(pr);
        }
        revBrassRounds.visible = false;
        cylNode.add(revBrassRounds);
      }

      // Single brass cartridge held & inserted by the left hand (follows live pinch midpoint)
      revCartridge = gunParent.getObjectByName("__revolverLoadCartridge");
      if (!revCartridge) {
        revCartridge = new T.Group();
        revCartridge.name = "__revolverLoadCartridge";
        const brassMat = new T.MeshStandardMaterial({ color: 0xf7cf4c, roughness: 0.16, metalness: 0.90, emissive: 0x6b4e00, emissiveIntensity: 0.45, flatShading: false });
        const tipMat = new T.MeshStandardMaterial({ color: 0xc97b42, roughness: 0.22, metalness: 0.85, emissive: 0x3b1f08, emissiveIntensity: 0.30, flatShading: false });
        const casing = new T.Mesh(new T.CylinderGeometry(0.00042 * sc, 0.00044 * sc, 0.0024 * sc, 12), brassMat);
        casing.rotation.z = Math.PI * 0.5;
        casing.position.x = -0.0005 * sc;
        casing.frustumCulled = false;
        revCartridge.add(casing);
        const rim = new T.Mesh(new T.CylinderGeometry(0.00050 * sc, 0.00050 * sc, 0.00020 * sc, 12), brassMat);
        rim.rotation.z = Math.PI * 0.5;
        rim.position.x = -0.00172 * sc;
        rim.frustumCulled = false;
        revCartridge.add(rim);
        if (T.ConeGeometry) {
          const tip = new T.Mesh(new T.ConeGeometry(0.00040 * sc, 0.0012 * sc, 12), tipMat);
          tip.rotation.z = -Math.PI * 0.5;
          tip.position.x = 0.00125 * sc;
          tip.frustumCulled = false;
          revCartridge.add(tip);
        }
        revCartridge.visible = false;
        gunParent.add(revCartridge);
      }
    }

    const sp = {
      meshRef: vm.activeWeaponMesh,
      spec: ms,
      meshRestPos: [vm.activeWeaponMesh.position.x, vm.activeWeaponMesh.position.y, vm.activeWeaponMesh.position.z],
      meshRestQuat: [vm.activeWeaponMesh.quaternion.x, vm.activeWeaponMesh.quaternion.y, vm.activeWeaponMesh.quaternion.z, vm.activeWeaponMesh.quaternion.w],
      mag: snapshotPose(magNode),
      bolt: snapshotPose(boltNode),
      slide: snapshotPose(slideNode),
      cylinder: snapshotPose(cylNode),
      craneGroup,
      craneRestQuat,
      revBrassRounds,
      revCartridge,
      hammer: snapshotPose(hammerNode),
      pump: snapshotPose(pumpNode),
      barrels: snapshotPose(barrelsNode),
      lever: snapshotPose(leverNode),
      trigger: snapshotPose(trigNode),
      bulletsStrip,
      pistolBarrel,
      ejectBullet,
      ejectBulletTarget,
      breakEjectShell,
      breakLoadShell,
      breakLoadShellTarget,
      breakChamberRim,
      breakSmokeGroup,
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
    if (sp.craneGroup && sp.craneRestQuat) {
      sp.craneGroup.quaternion.set(sp.craneRestQuat[0], sp.craneRestQuat[1], sp.craneRestQuat[2], sp.craneRestQuat[3]);
      if (sp.cylinder && sp.cylinder.node) {
        sp.cylinder.node.position.set(0, 0, 0);
        sp.cylinder.node.quaternion.set(0, 0, 0, 1);
      }
    } else {
      restorePose(sp.cylinder);
    }
    if (sp.revBrassRounds) sp.revBrassRounds.visible = false;
    if (sp.revCartridge) sp.revCartridge.visible = false;
    restorePose(sp.hammer);
    restorePose(sp.pump);
    restorePose(sp.barrels);
    restorePose(sp.lever);
    restorePose(sp.trigger);
    if (sp.mag && sp.mag.node && sp.mag.node.scale) {
      sp.mag.node.scale.set(1, 1, 1);
    }
    if (sp.ejectBullet) sp.ejectBullet.visible = false;
    if (sp.breakEjectShell) sp.breakEjectShell.visible = false;
    if (sp.breakLoadShell) sp.breakLoadShell.visible = false;
    if (sp.breakChamberRim) sp.breakChamberRim.visible = false;
    if (sp.breakSmokeGroup) sp.breakSmokeGroup.visible = false;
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
        } else if (mode === "breakOpen") {
          // Wide open spread palm for sg_sawed pullback & barrel close (matching TARGET f08)
          const openAmt = -0.62 * bl;
          const reClose = bl < 1 && closeT > 0 ? staggeredFingerFactor(closeT, c) : 0;
          deltaX = isThumb ? 0 : openAmt * (1 - reClose);
          thumbZ = isThumb ? (0.42 * bl * (1 - reClose)) : 0;
        } else if (mode === "breakPinch") {
          // Open side-pinch for sg_sawed fresh 12ga shell (keeps bright red hull & brass rim fully visible between thumb & fingertips)
          const st = staggeredFingerFactor(closeT, c);
          const target = isThumb ? -0.14 : (c === 3 ? -0.18 : (c === 2 ? -0.32 : -0.44));
          deltaX = (-0.52 * (1 - st) + target * st) * bl;
          thumbZ = isThumb ? (0.38 * (1 - st) + 0.16 * st) * bl : 0;
        } else if (mode === "revolverPinch") {
          // Thumb + index pinch brass cartridge visibly entering from bottom-left
          const st = staggeredFingerFactor(closeT, c);
          const target = isThumb ? 0.16 : (c === 0 ? 0.22 : (c === 1 ? 0.34 : 0.42));
          deltaX = (-0.42 * (1 - st) + target * st) * bl;
          thumbZ = isThumb ? (0.30 * (1 - st) - 0.12 * st) * bl : 0;
        } else if (mode === "flex") {
          const ph = typeof rs.leftFingerFlexPhase === "number" ? rs.leftFingerFlexPhase : 0;
          const wave = Math.sin(ph - c * 0.78);
          deltaX = isThumb ? 0 : (-0.34 + wave * 0.36) * bl;
          thumbZ = isThumb ? (0.24 + wave * 0.16) * bl : 0;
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

    // Pistol inspect spin: index finger hooks inside trigger guard, middle/ring/pinky/thumb open & spread
    if (rs && rs.rightFingerMode === "pistolSpin") {
      const openAmt = clamp01(rs.rightFingerOpen || 0);
      const idxCurl = clamp01(rs.rightIndexCurl || 0);
      if (idxCurl > 0.005) {
        const iW = [0.22, 0.36, 0.28];
        for (let j = 0; j < RIGHT_INDEX_CHAIN.length; j++) {
          const item = fRest[RIGHT_INDEX_CHAIN[j]];
          if (!item || !item[0]) continue;
          _fqRest.set(item[1], item[2], item[3], item[4]);
          _fqTmp.setFromAxisAngle(_fAxisX, idxCurl * iW[j]);
          item[0].quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
        }
      }
      if (openAmt > 0.005) {
        const oW = [0.78, 0.52, 0.30];
        const spreadZ = [0.40, 0.20, -0.08, 0.48]; // pinky, ring, middle, thumb splay
        for (let c = 0; c < RIGHT_GRIP_FINGER_CHAINS.length; c++) {
          const chain = RIGHT_GRIP_FINGER_CHAINS[c];
          const isThumb = c === 3;
          for (let j = 0; j < chain.length; j++) {
            const item = fRest[chain[j]];
            if (!item || !item[0]) continue;
            _fqRest.set(item[1], item[2], item[3], item[4]);
            if (isThumb) {
              _fqTmp.setFromAxisAngle(_fAxisZ, openAmt * spreadZ[c] * oW[j]);
              item[0].quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
            } else {
              // Uncurl outward (negative X) + fan fingers apart (Z on knuckle)
              _fqTmp.setFromAxisAngle(_fAxisX, -openAmt * (1.12 + c * 0.12) * oW[j]);
              item[0].quaternion.copy(_fqRest).multiply(_fqTmp);
              if (j === 0) {
                _fqTmp.setFromAxisAngle(_fAxisZ, openAmt * spreadZ[c]);
                item[0].quaternion.multiply(_fqTmp);
              }
              item[0].quaternion.normalize();
            }
          }
        }
      }
      return;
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
    const _ikMode = vm._leftHandIkMode || "rest";
    if (_ikMode === "revolverLoad" || _ikMode === "revolverInsert" || _ikMode === "revolverDropAway") {
      // Steep downward-left elbow pole so left forearm enters diagonally from bottom-left and never lies horizontally
      _v5.set(-0.22, -0.95, 0.22).normalize();
    } else {
      _v5.set(-0.38, -0.88, 0.22).normalize();
    }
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
      if (m === "slideRack") {
        // Angle wrist so fingertips touch rear slide serrations from lower-left without fist covering pistol
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.78 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisY, 0.38 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisX, 0.26 * bl);
        hL.quaternion.multiply(_fqTmp).normalize();
      } else if (m === "chargeHandle") {
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.32 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisX, -0.18 * bl);
        hL.quaternion.multiply(_fqTmp).normalize();
      } else if (m === "magwell" || m === "pouch" || m === "shellPort") {
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.50 * bl);
        hL.quaternion.multiply(_fqTmp).normalize();
      } else if (m === "magPalm") {
        // Cradle detached magazine upward facing player so flips stay cleanly in palm
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.45 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisY, 0.42 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisX, -0.28 * bl);
        hL.quaternion.multiply(_fqTmp).normalize();
      } else if (m === "bulletCatch") {
        // Roll wrist outward so the inner open palm faces upward/camera to cradle and present the brass round clearly
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.35 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisY, -1.65 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisX, 0.32 * bl);
        hL.quaternion.multiply(_fqTmp).normalize();
      } else if (m === "breakPalmOpen") {
        // Turn open palm cleanly toward the closing breech/right side (matching TARGET f08)
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.45 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisY, 0.85 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisX, -0.12 * bl);
        hL.quaternion.multiply(_fqTmp).normalize();
      } else if (m === "palmShow") {
        // Turn palm open toward player so flexing fingers are clearly readable
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.55 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisY, 0.55 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisX, -0.22 * bl);
        hL.quaternion.multiply(_fqTmp).normalize();
      } else if (m === "breakShellLoad") {
        // Open side-pinch presentation from bottom-left showing horizontal red/brass shell clearly in front of palm
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.28 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisY, 1.05 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisX, -0.16 * bl);
        hL.quaternion.multiply(_fqTmp).normalize();
      } else if (m === "breakShellInsert") {
        // Approach from LEFT pushing rear brass rim straight into open chamber so breech stays visible
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.36 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisY, 1.18 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisX, -0.24 * bl);
        hL.quaternion.multiply(_fqTmp).normalize();
      } else if (m === "revolverLoad" || m === "revolverInsert") {
        // Diagonal bottom-left hand wrist presentation pinching brass round toward swung-out cylinder
        _fqTmp.setFromAxisAngle(_fAxisZ, -0.38 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisY, 0.92 * bl);
        hL.quaternion.multiply(_fqTmp);
        _fqTmp.setFromAxisAngle(_fAxisX, -0.22 * bl);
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

  function restorePistolPivot(vm) {
    if (!vm) return false;
    const pivot = vm._pistolSpinPivot;
    const wrapper = vm.fppWeaponWrapper;
    if (pivot) {
      const sp = vm._lastSplitParts || (vm._splitPartsCache && vm.activeCatalogId ? vm._splitPartsCache.get(vm.activeCatalogId) : null);
      const kids = pivot.children ? pivot.children.slice() : [];
      for (let i = 0; i < kids.length; i++) {
        const ch = kids[i];
        if (wrapper && ch.parent !== wrapper) wrapper.add(ch);
        if (sp && sp.meshRef === ch && sp.meshRestPos && sp.meshRestQuat) {
          ch.position.set(sp.meshRestPos[0], sp.meshRestPos[1], sp.meshRestPos[2]);
          ch.quaternion.set(sp.meshRestQuat[0], sp.meshRestQuat[1], sp.meshRestQuat[2], sp.meshRestQuat[3]);
          if (sp.meshRestScale) ch.scale.set(sp.meshRestScale[0], sp.meshRestScale[1], sp.meshRestScale[2]);
        } else {
          ch.position.set(0, 0, 0);
          ch.quaternion.set(0, 0, 0, 1);
          ch.scale.set(1, 1, 1);
        }
      }
      pivot.rotation.set(0, 0, 0);
      pivot.position.set(0, 0, 0);
      if (pivot.parent) pivot.parent.remove(pivot);
    }
    vm._pistolSpinPivotDeg = 0;
    vm._pistolSpinPivotAxis = "Z";
    return true;
  }

  function syncViewmodelReload(vm, entry, reloadSample, boltSample, slideKick, isWeaponEmpty, T, fireAnim) {
    if (!vm || !vm.fppWeaponWrapper) return false;
    const activeGun = vm.activeWeapon && vm.activeWeapon !== "knife" && vm.activeWeapon !== "grenade";
    if (!activeGun || !entry) {
      restorePistolPivot(vm);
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

      // 2. Pistol slide blowback, slide-lock, and exposed steel barrel
      if (sp.slide) {
        const sTravel = (ms.boltTravelRaw || -0.0052) * pullNorm;
        sp.slide.node.position.set(sp.slide.pos[0] + sTravel, sp.slide.pos[1], sp.slide.pos[2]);
      }
      if (sp.pistolBarrel) {
        sp.pistolBarrel.visible = pullNorm > 0.08;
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

      // 4. Revolver crane swing-out (crane is child of gun; cylinder is child of crane)
      if (sp.craneGroup && sp.craneRestQuat && initFingerMath(T) && _fAxisX && _fqTmp && _fqRest) {
        _fqRest.set(sp.craneRestQuat[0], sp.craneRestQuat[1], sp.craneRestQuat[2], sp.craneRestQuat[3]);
        const swingAng = -cylSwingNorm * 1.32;
        if (Math.abs(swingAng) > 1e-4) {
          _fqTmp.setFromAxisAngle(_fAxisX, swingAng);
          sp.craneGroup.quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
        }
        if (sp.cylinder && sp.cylinder.node) {
          // Rotate cylinder strictly around its own center axle (0, cy, cz), NOT the crane hinge (0, 0, 0)
          const cSc = (ms && ms.scaleFac) || 1.0;
          const cy = -0.00147 * cSc;
          const cz = 0.00153 * cSc;
          const ca = Math.cos(cylSpinRad);
          const sa = Math.sin(cylSpinRad);
          const dy = cy - (cy * ca - cz * sa);
          const dz = cz - (cy * sa + cz * ca);
          sp.cylinder.node.position.set(0, dy, dz);
          _fqTmp.setFromAxisAngle(_fAxisX, cylSpinRad);
          sp.cylinder.node.quaternion.copy(_fqTmp).normalize();
        }
        if (sp.revBrassRounds) {
          sp.revBrassRounds.visible = cylSwingNorm > 0.08;
        }
      } else if (sp.cylinder && initFingerMath(T) && _fAxisX && _fqTmp && _fqRest) {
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

      // 6. Break-action double-barrel hinge & top lever (wide ~64° break matching video!)
      if (sp.barrels && barrelBreakNorm > 0.002 && initFingerMath(T) && _fAxisY && _fqTmp && _fqRest) {
        _fqRest.set(sp.barrels.quat[0], sp.barrels.quat[1], sp.barrels.quat[2], sp.barrels.quat[3]);
        _fqTmp.setFromAxisAngle(_fAxisY, barrelBreakNorm * 1.12);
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
          sp.mag.node.visible = !!(rs && rs.magVisible && !rs.breakUseSplitShells);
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
          if (sp.mag.node.scale && typeof rs.magScaleMult === "number" && rs.magScaleMult > 0) {
            sp.mag.node.scale.setScalar(rs.magScaleMult);
          }
        }
      }
      // 9. Procedural sniper brass bullets strip visibility
      if (sp.bulletsStrip) {
        sp.bulletsStrip.visible = !!(rs && rs.showBullets);
      }
      // 9b. Procedural SMG ejected brass round flying out of open bolt & caught in hand
      if (sp.ejectBullet && sp.bolt) {
        if (rs && rs.ejectBulletVisible && rs.ejectBulletRaw) {
          const er = rs.ejectBulletRaw;
          const rr = rs.ejectBulletRot || { x: 0, y: 0, z: 0 };
          sp.ejectBullet.visible = true;
          sp.ejectBullet.position.set(sp.bolt.pos[0] + er.x, sp.bolt.pos[1] + er.y, sp.bolt.pos[2] + er.z);
          sp.ejectBullet.rotation.set(rr.x, rr.y, rr.z, "YXZ");
          if (sp.ejectBulletTarget) {
            sp.ejectBulletTarget.position.set(sp.bolt.pos[0] + er.x, sp.bolt.pos[1] + er.y, sp.bolt.pos[2] + er.z);
          }
        } else {
          sp.ejectBullet.visible = false;
        }
      }
      // 9c. Procedural break-action 12ga shotgun ejected spent shell, fresh load shell, brass chamber rim & soft breech smoke
      if (sp.barrels && ms.kind === "shotgun_break") {
        const bp = sp.barrels.pos;
        if (sp.breakEjectShell) {
          if (rs && rs.breakEjectVisible && rs.breakEjectPos) {
            const ep = rs.breakEjectPos;
            const er = rs.breakEjectRot || { x: 0, y: 0, z: 0 };
            sp.breakEjectShell.visible = true;
            sp.breakEjectShell.position.set(bp[0] + ep.x, bp[1] + ep.y, bp[2] + ep.z);
            sp.breakEjectShell.rotation.set(er.x, er.y, er.z, "YXZ");
          } else {
            sp.breakEjectShell.visible = false;
          }
        }
        if (sp.breakLoadShell) {
          const sgParent = sp.barrels.node.parent || vm.activeWeaponMesh;
          if (rs && rs.breakLoadVisible && rs.breakLoadPos) {
            const lp = rs.breakLoadPos;
            const lr = rs.breakLoadRot || { x: 0, y: 0, z: 0 };
            const sc = typeof rs.breakLoadScale === "number" ? rs.breakLoadScale : 1.0;
            sp.breakLoadShell.visible = true;
            sp.breakLoadShell.scale.setScalar(sc);
            if (rs.breakLoadSeated) {
              // Parent directly to barrels node so shell slides along the chamber's own +X axis at ALL hinge angles
              if (sp.breakLoadShell.parent !== sp.barrels.node) {
                sp.barrels.node.add(sp.breakLoadShell);
              }
              sp.breakLoadShell.position.set(lp.x, lp.y, lp.z);
              sp.breakLoadShell.rotation.set(lr.x, lr.y, lr.z, "YXZ");
              if (sp.breakLoadShellTarget && initMath(T) && _v5) {
                // Convert rear rim world pos into sgParent local for left-side pushing IK target
                _v5.set(lp.x - 0.0014 * sc, lp.y, lp.z);
                sp.barrels.node.updateMatrixWorld(true);
                sp.barrels.node.localToWorld(_v5);
                sgParent.updateMatrixWorld(true);
                sgParent.worldToLocal(_v5);
                sp.breakLoadShellTarget.position.copy(_v5);
              }
            } else {
              if (sp.breakLoadShell.parent !== sgParent) {
                sgParent.add(sp.breakLoadShell);
              }
              sp.breakLoadShell.position.set(bp[0] + lp.x, bp[1] + lp.y, bp[2] + lp.z);
              sp.breakLoadShell.rotation.set(lr.x, lr.y, lr.z, "YXZ");
              if (sp.breakLoadShellTarget) {
                sp.breakLoadShellTarget.position.set(bp[0] + lp.x, bp[1] + lp.y, bp[2] + lp.z);
              }
            }
          } else {
            if (sp.breakLoadShell.parent !== sgParent) {
              sgParent.add(sp.breakLoadShell);
            }
            sp.breakLoadShell.visible = false;
            sp.breakLoadShell.scale.setScalar(1.0);
          }
        }
        if (sp.breakChamberRim) {
          sp.breakChamberRim.visible = !!(rs && rs.breakChamberRimVisible);
        }
        if (sp.breakSmokeGroup) {
          const sa = rs && typeof rs.breakSmokeAlpha === "number" ? rs.breakSmokeAlpha : 0;
          if (sa > 0.01) {
            const spg = rs.breakSmokeProg || 0;
            sp.breakSmokeGroup.visible = true;
            const hasBill = !!(vm.camera && vm.camera.getWorldQuaternion && initMath(T) && _q0 && _q1 && _q2);
            if (hasBill) {
              sp.breakSmokeGroup.updateMatrixWorld(true);
              sp.breakSmokeGroup.getWorldQuaternion(_q0);
              _q0.invert();
              vm.camera.getWorldQuaternion(_q1);
              _q2.multiplyQuaternions(_q0, _q1);
            }
            const pLen = sp.breakSmokeGroup.children.length;
            for (let si = 0; si < pLen; si++) {
              const puff = sp.breakSmokeGroup.children[si];
              const phase = (spg + si / pLen) % 1.0;
              const swayY = Math.sin(phase * Math.PI * 2 + si * 1.45) * 0.00055;
              const driftX = Math.cos(phase * Math.PI * 1.4 + si * 0.95) * 0.00045;
              // Rise softly UP (+Z gun local) straight from the open chamber — small, wispy & fading away
              puff.position.set(
                bp[0] - 0.00025 + driftX,
                bp[1] + 0.0001 + swayY,
                bp[2] + 0.0028 + phase * 0.0072
              );
              const envFade = Math.sin(phase * Math.PI) * (1 - phase * 0.55);
              if (puff.userData && puff.userData.isBillboard) {
                const sc = 0.0038 + phase * 0.0068;
                puff.scale.set(sc, sc * 1.12, 1);
                if (hasBill) {
                  puff.quaternion.copy(_q2);
                  if (initFingerMath(T) && _fAxisZ && _fqTmp) {
                    _fqTmp.setFromAxisAngle(_fAxisZ, (puff.userData.spinOffset || 0) + phase * 0.85);
                    puff.quaternion.multiply(_fqTmp);
                  }
                }
                if (puff.material) puff.material.opacity = Math.min(1, sa * envFade * 1.05);
              } else {
                puff.scale.setScalar(0.45 + phase * 0.80);
                if (puff.material) puff.material.opacity = sa * envFade * 0.35;
              }
            }
          } else {
            sp.breakSmokeGroup.visible = false;
          }
        }
      }
      // 10. Real THREE.Group trigger-guard pivot for pistol inspect spin & pistol draw flip (rotates strictly around +Z normal to pistol side face).
      //     Always restore mesh back to its normal parent (fppWeaponWrapper) when inactive or cancelled.
      const wantPistolPivot = !!(rs && (rs.isPistolInspect || rs.isDraw) && sp.spec.kind === "pistol" && sp.spec.triggerPivotWrap && Math.abs(rs.pivotSpinRad || 0) > 1e-4 && T && T.Group && vm.fppWeaponWrapper);
      if (wantPistolPivot && sp.meshRef) {
        const pv = sp.spec.triggerPivotWrap;
        if (!vm._pistolSpinPivot) {
          vm._pistolSpinPivot = new T.Group();
          vm._pistolSpinPivot.name = "__pistolTriggerSpinPivot";
        }
        const pivot = vm._pistolSpinPivot;
        if (pivot.parent !== vm.fppWeaponWrapper) {
          vm.fppWeaponWrapper.add(pivot);
        }
        pivot.position.set(pv[0], pv[1], pv[2]);
        if (sp.meshRef.parent !== pivot) {
          pivot.add(sp.meshRef);
        }
        // Offset child so pistol sits at the EXACT same world spot at angle 0 (zero jump)
        sp.meshRef.position.set(sp.meshRestPos[0] - pv[0], sp.meshRestPos[1] - pv[1], sp.meshRestPos[2] - pv[2]);
        sp.meshRef.quaternion.set(sp.meshRestQuat[0], sp.meshRestQuat[1], sp.meshRestQuat[2], sp.meshRestQuat[3]);
        pivot.rotation.set(0, 0, rs.pivotSpinRad);
        vm._pistolSpinPivotDeg = Number((rs.pivotSpinRad * 180 / Math.PI).toFixed(2));
        vm._pistolSpinPivotAxis = "Z";
      } else {
        restorePistolPivot(vm);
        if (sp.meshRef && sp.meshRestPos && sp.meshRestQuat) {
          sp.meshRef.position.set(sp.meshRestPos[0], sp.meshRestPos[1], sp.meshRestPos[2]);
          sp.meshRef.quaternion.set(sp.meshRestQuat[0], sp.meshRestQuat[1], sp.meshRestQuat[2], sp.meshRestQuat[3]);
          const spin = rs && !rs.isPistolInspect && typeof rs.weaponSpinRad === "number" ? rs.weaponSpinRad : 0;
          if (Math.abs(spin) > 1e-4 && initFingerMath(T) && _fAxisX && _fAxisY && _fAxisZ && _fqTmp && _fqRest) {
            const ax = rs.weaponSpinAxis === "x" ? _fAxisX : rs.weaponSpinAxis === "z" ? _fAxisZ : _fAxisY;
            _fqRest.set(sp.meshRestQuat[0], sp.meshRestQuat[1], sp.meshRestQuat[2], sp.meshRestQuat[3]);
            _fqTmp.setFromAxisAngle(ax, spin);
            sp.meshRef.quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
          }
        }
      }
    } else {
      bundle.chgMesh.visible = false;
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

    // Procedural shotgun inspect props (spinning red shell toss + top rail shells)
    if (bundle.tossShellGroup) {
      if (rs && rs.tossShellVisible) {
        const so = rs.tossShellOffset || { x: 0, y: 0, z: 0 };
        const sr = rs.tossShellRot || { x: 0, y: 0, z: 0 };
        bundle.tossShellGroup.visible = true;
        bundle.tossShellGroup.position.set(so.x, so.y, so.z);
        bundle.tossShellGroup.rotation.set(sr.x, sr.y, sr.z);
      } else {
        bundle.tossShellGroup.visible = false;
        bundle.tossShellGroup.position.set(0, 0, 0);
        bundle.tossShellGroup.rotation.set(0, 0, 0);
      }
    }
    if (bundle.portShellsGroup) {
      // Hide procedural vmPortShells_sg_sawed rack on sawed-off (eliminates stray red/yellow object on right wrist/forearm)
      const isBreakSg = hasSplit && sp && sp.spec && sp.spec.kind === "shotgun_break";
      bundle.portShellsGroup.visible = !isBreakSg && !!(rs && rs.showPortShells);
    }

    vm.fppMotionGroup.updateMatrixWorld(true);
    if (rs && rs.leftHandBlend > 0.01 && initMath(T) && _v5) {
      const mode = rs.leftHandMode || "rest";
      vm._leftHandIkMode = mode;
      let handled = false;
      if (mode === "magwell" || mode === "pouch" || mode === "magPalm") {
        if (hasSplit) sp.magGrip.getWorldPosition(_v5);
        else if (bundle.magGroup.visible) bundle.magHandGrip.getWorldPosition(_v5);
        else bundle.magAnchor.getWorldPosition(_v5);
        if (mode === "magPalm" && vm.fppMotionGroup && _v4 && _q3) {
          _v4.set(-0.014, -0.042, 0.018);
          vm.fppMotionGroup.getWorldQuaternion(_q3);
          _v4.applyQuaternion(_q3);
          _v5.add(_v4);
        }
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      } else if (mode === "bulletCatch" && hasSplit && sp.ejectBulletTarget) {
        sp.ejectBulletTarget.getWorldPosition(_v5);
        if (vm.fppMotionGroup && _v4 && _q3) {
          // Place wrist lower-left and slightly behind bullet so the golden round rests visibly in front of the open palm
          _v4.set(-0.008, -0.072, -0.022);
          vm.fppMotionGroup.getWorldQuaternion(_q3);
          _v4.applyQuaternion(_q3);
          _v5.add(_v4);
        }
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
        if (mode === "slideRack" && vm.fppMotionGroup && _v4 && _q3) {
          // Shift wrist slightly lower-left and away in viewmodel-space so distal fingers pinch the slide cleanly without blocking the gun
          _v4.set(-0.048, -0.056, -0.012);
          vm.fppMotionGroup.getWorldQuaternion(_q3);
          _v4.applyQuaternion(_q3);
          _v5.add(_v4);
        }
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      } else if (mode === "breakShellLoad" && hasSplit && sp.breakLoadShellTarget) {
        sp.breakLoadShellTarget.getWorldPosition(_v5);
        if (vm.fppMotionGroup && _v4 && _q3) {
          // Place wrist lower-left & slightly back so open thumb+fingertips hold the horizontal shell cleanly in front
          _v4.set(-0.042, -0.066, -0.038);
          vm.fppMotionGroup.getWorldQuaternion(_q3);
          _v4.applyQuaternion(_q3);
          _v5.add(_v4);
        }
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      } else if (mode === "breakShellInsert" && hasSplit && sp.breakLoadShellTarget) {
        sp.breakLoadShellTarget.getWorldPosition(_v5);
        if (vm.fppMotionGroup && _v4 && _q3) {
          // Keep left hand to the LEFT of the breech pushing the rear rim so the breech face stays clearly visible
          _v4.set(-0.082, -0.032, -0.024);
          vm.fppMotionGroup.getWorldQuaternion(_q3);
          _v4.applyQuaternion(_q3);
          _v5.add(_v4);
        }
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      } else if (mode === "breakPalmOpen") {
        // Open spread hand cleanly lower-left, smaller & separated from the gun (matching TARGET 2.25)
        _v5.set(-0.17, -0.23, -0.56);
        if (vm.fppMotionGroup) _v5.applyMatrix4(vm.fppMotionGroup.matrixWorld);
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      } else if (mode === "palmShow") {
        // Place open palm clearly in lower front-left of camera so it never crowds the lens
        _v5.set(-0.16, -0.14, -0.45);
        if (vm.fppMotionGroup) _v5.applyMatrix4(vm.fppMotionGroup.matrixWorld);
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      } else if ((mode === "revolverLoad" || mode === "revolverInsert" || mode === "revolverDropAway") && rs && rs.revLeftTarget) {
        // Use camera space so left hand stays strictly anchored to target screen coords regardless of gun tilt/lift
        _v5.set(rs.revLeftTarget.x, rs.revLeftTarget.y, rs.revLeftTarget.z);
        if (vm.camera) _v5.applyMatrix4(vm.camera.matrixWorld);
        else if (vm.fppMotionGroup) _v5.applyMatrix4(vm.fppMotionGroup.matrixWorld);
        handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
      } else if (mode === "dropAway") {
        // Tuck left arm cleanly downward & behind the camera bottom edge during pistol inspect spin
        const sPair = vm._restLeftArmQuats && vm._restLeftArmQuats["DEF-shoulderL"];
        const uPair = vm._restLeftArmQuats && vm._restLeftArmQuats["DEF-upper_armL"];
        if (uPair && uPair[0] && initFingerMath(T) && _fAxisX && _fqTmp && _fqRest) {
          _fqRest.set(uPair[1], uPair[2], uPair[3], uPair[4]);
          _fqTmp.setFromAxisAngle(_fAxisX, -rs.leftHandBlend * 1.75);
          uPair[0].quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
          if (sPair && sPair[0]) {
            _fqRest.set(sPair[1], sPair[2], sPair[3], sPair[4]);
            _fqTmp.setFromAxisAngle(_fAxisX, -rs.leftHandBlend * 0.65);
            sPair[0].quaternion.copy(_fqRest).multiply(_fqTmp).normalize();
          }
          handled = true;
        }
        // Also target world-space tuck below camera if arm IK is present
        if (!handled) {
          _v5.set(-0.42, -0.88, 0.25);
          if (vm.fppRigGroup) _v5.applyMatrix4(vm.fppRigGroup.matrixWorld);
          handled = applyLeftArmIk(vm, _v5, rs.leftHandBlend, T);
        }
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

    if (hasSplit || (rs && (rs.leftFingerMode === "breakOpen" || rs.leftFingerMode === "breakPinch"))) {
      applyFingerArticulation(vm, rs, fa, T);
    } else {
      restoreRestFingers(vm);
    }

    // Lock sg_sawed fresh 12ga shell cleanly IN FRONT of the live index/thumb pinch midpoint while held/approaching
    if (hasSplit && sp.breakLoadShell && rs && rs.breakLoadVisible && !rs.breakLoadSeated && (rs.breakLoadPinchBlend || 0) > 0.01 && vm.fppRigGroup && sp.breakLoadShell.parent && initMath(T) && _v3 && _v4 && _v5) {
      const idxB = vm.fppRigGroup.getObjectByName("DEF-f_index02L") || vm.fppRigGroup.getObjectByName("DEF-f_index01L");
      const thmB = vm.fppRigGroup.getObjectByName("DEF-thumb02L") || vm.fppRigGroup.getObjectByName("DEF-thumb01L");
      if (idxB && thmB) {
        idxB.getWorldPosition(_v3);
        thmB.getWorldPosition(_v4);
        _v5.copy(_v3).add(_v4).multiplyScalar(0.5);
        // Nudge slightly right & toward camera so the red hull + brass rim sit clearly visible between thumb and fingertips
        if (vm.fppMotionGroup && _q3) {
          _v4.set(0.016, -0.004, 0.026);
          vm.fppMotionGroup.getWorldQuaternion(_q3);
          _v4.applyQuaternion(_q3);
          _v5.add(_v4);
        }
        sp.breakLoadShell.parent.updateMatrixWorld(true);
        sp.breakLoadShell.parent.worldToLocal(_v5);
        const pb = clamp01(rs.breakLoadPinchBlend);
        sp.breakLoadShell.position.lerp(_v5, pb);
      }
    }

    // Track single brass revolver cartridge strictly to the live left-hand pinch midpoint while entering/pushing
    if (hasSplit && sp.revCartridge) {
      if (rs && rs.revCartVisible && vm.fppRigGroup && sp.revCartridge.parent && initMath(T) && _v3 && _v4 && _v5) {
        const idxB = vm.fppRigGroup.getObjectByName("DEF-f_index02L") || vm.fppRigGroup.getObjectByName("DEF-f_index01L");
        const thmB = vm.fppRigGroup.getObjectByName("DEF-thumb02L") || vm.fppRigGroup.getObjectByName("DEF-thumb01L");
        if (idxB && thmB) {
          idxB.getWorldPosition(_v3);
          thmB.getWorldPosition(_v4);
          _v5.copy(_v3).add(_v4).multiplyScalar(0.5);
          if ((vm.camera || vm.fppMotionGroup) && _q3) {
            _v4.set(0.014, 0.008, 0.026);
            (vm.camera || vm.fppMotionGroup).getWorldQuaternion(_q3);
            _v4.applyQuaternion(_q3);
            _v5.add(_v4);
          }
          sp.revCartridge.parent.updateMatrixWorld(true);
          sp.revCartridge.parent.worldToLocal(_v5);
          sp.revCartridge.position.copy(_v5);
          sp.revCartridge.rotation.set(0.08, 0.25, -0.18, "YXZ");
          sp.revCartridge.scale.setScalar(1.05);
          sp.revCartridge.visible = true;
        } else {
          sp.revCartridge.visible = false;
          sp.revCartridge.scale.setScalar(1.0);
        }
      } else {
        sp.revCartridge.visible = false;
        sp.revCartridge.scale.setScalar(1.0);
      }
    }

    // Toggle crosshair visibility strictly during revolver reload (hidden 0.50-3.17 s, visible again 3.57 s)
    const wantHideCross = !!(rs && rs.isRevolverNewReload && rs.hideCrosshair);
    vm._hideReloadCrosshair = wantHideCross;
    if (typeof document !== "undefined") {
      const chEl = document.querySelector('[data-testid="hud-crosshair"]');
      if (chEl) {
        chEl.style.visibility = wantHideCross ? "hidden" : "";
      }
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
    DRAW_TIMINGS,
    INSPECT_DURATIONS,
    RELOAD_AUDIO_SEGMENTS,
    CATALOG_RELOAD_FILE,
    resolveReloadProfile,
    resolveSplitSpec,
    getReloadDurationSec,
    getMagCommitNorm,
    getDrawTimings,
    getInspectDurationSec,
    resolveReloadAudioSegment,
    sampleReload,
    sampleReloadAr2,
    collectReloadSoundCues,
    collectInspectSoundCues,
    collectDrawSoundCues,
    sampleKnifeSwing,
    beginSwapState,
    stepSwapState,
    playReloadMoment,
    playSwapMoment,
    playKnifeSwingSound,
    playAnimSegmentCue,
    playSynthAnimCue,
    cacheRestLeftArm,
    restoreRestLeftArm,
    restoreRestRightArm,
    restorePistolPivot,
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
