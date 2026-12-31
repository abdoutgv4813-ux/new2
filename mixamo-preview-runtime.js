/* Shared FULL-BODY Mixamo locomotion runtime for player AND all bots (teammates & enemies).
 *
 * Architecture:
 * - ONE shared pose pack (_pack, _pistolPack) and ONE shared override map (_savedOverrides in
 *   localStorage 'mixamo_pose_overrides_v1') — zero copies, so every pose/slider edit updates
 *   the player, teammates, and enemies together immediately.
 * - Two-handed weapons (ar, smg, shotgun, sniper): mixamo_loco_pack.json (14 body bones).
 * - Pistol: mixamo_pistol_pack.json (22 bones incl. shoulders/arms/hands).
 * - Distance & off-screen animation throttling for bots (near on-screen: full rate;
 *   mid 16-32m on-screen: 1/2 rate (~30 Hz at 60 FPS); far >32m or off-screen: 1/5 rate (~12 Hz at 60 FPS)).
 * - Bot AI, damage, first-person arms, team colors (olive vest + blue/red sleeves), and death ragdoll
 *   remain untouched.
 * - Debug/preview buttons (OFFICIAL v15, CAM, DBG, SHOTS, VIDEO) are hidden behind ?dev=1
 *   (or localStorage.pg_dev_ui === '1'). The shared animation system itself is ALWAYS active.
 */
(function () {
  'use strict';

  window.__MIXAMO_RUNTIME_LOADED__ = true;
  window.__MIXAMO_PACK_FAILED__ = false;
  var _packPermanentFail = false;
  var _animErrorMsg = null;
  var _refreshBadgeCb = null;
  var _retryAttachCb = null;
  window.__ANIM_STATUS__ = {
    system: 'mixamo-loading',
    riflePackVer: null,
    pistolPackVer: null,
    rifleClips: 0,
    pistolClips: 0,
    active: false,
    error: null,
    playerActive: false,
    botsActive: 0,
    botsTotal: 0,
  };

  function clearAnimError() {
    _animErrorMsg = null;
    window.__ANIM_STATUS__.error = null;
    var el = document.getElementById('pg-anim-error-banner');
    if (el) el.remove();
    if (_refreshBadgeCb) _refreshBadgeCb();
  }

  function showAnimError(msg) {
    var text = String(msg || 'Mixamo animation system failed to load.');
    _animErrorMsg = text;
    window.__ANIM_STATUS__.error = text;
    window.__ANIM_STATUS__.active = false;
    window.__ANIM_STATUS__.system = 'mixamo-error';
    if (_refreshBadgeCb) _refreshBadgeCb();
    var mount = function () {
      var el = document.getElementById('pg-anim-error-banner');
      if (!el) {
        el = document.createElement('div');
        el.id = 'pg-anim-error-banner';
        el.setAttribute('data-testid', 'anim-error-banner');
        el.style.cssText = 'position:fixed;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:200000;display:flex;align-items:center;gap:10px;max-width:94vw;padding:10px 14px;border-radius:10px;background:rgba(153,27,27,0.97);border:2px solid #fca5a5;color:#fff;font:700 12px/1.35 system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,0.65);pointer-events:auto;';
        var span = document.createElement('span');
        span.id = 'pg-anim-error-text';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'RETRY';
        btn.style.cssText = 'border:1px solid rgba(255,255,255,0.65);border-radius:8px;padding:6px 10px;background:#fff;color:#991b1b;font:800 11px/1 system-ui,sans-serif;cursor:pointer;flex-shrink:0;';
        btn.onclick = function () {
          _packPermanentFail = false;
          window.__MIXAMO_PACK_FAILED__ = false;
          clearAnimError();
          if (_retryAttachCb) _retryAttachCb();
        };
        el.appendChild(span);
        el.appendChild(btn);
        document.body.appendChild(el);
      }
      var textEl = document.getElementById('pg-anim-error-text');
      if (textEl) textEl.textContent = 'ANIMATION ERROR: ' + text + ' (Old walking animations are disabled.)';
    };
    if (document.body) mount();
    else document.addEventListener('DOMContentLoaded', mount, { once: true });
  }
  window.__MIXAMO_SHOW_ERROR__ = showAnimError;

  var FULL_BONES = [
    'DEF-hips',
    'DEF-spine001', 'DEF-spine002', 'DEF-spine003',
    'DEF-neck', 'DEF-head',
    'DEF-thighL', 'DEF-shinL', 'DEF-footL', 'DEF-toeL',
    'DEF-thighR', 'DEF-shinR', 'DEF-footR', 'DEF-toeR',
  ];

  var ALL_BONES = FULL_BONES.concat([
    'DEF-shoulderL', 'DEF-upper_armL', 'DEF-forearmL', 'DEF-handL',
    'DEF-shoulderR', 'DEF-upper_armR', 'DEF-forearmR', 'DEF-handR',
  ]);

  // 8 directional sectors clockwise around (fwd, right) at 45-degree intervals
  var DIR_NAMES = [
    'fwd',        // 0 deg
    'fwd_right',  // 45 deg
    'right',      // 90 deg
    'back_right', // 135 deg
    'back',       // 180 deg
    'back_left',  // -135 deg
    'left',       // -90 deg
    'fwd_left',   // -45 deg
  ];

  var WPN_CYCLE = [
    { id: 'ar', label: 'RIFLE', slot: 'primary', cat: 'ar_2', active: 'ar' },
    { id: 'smg', label: 'SMG', slot: 'primary', cat: 'smg_2', active: 'ar' },
    { id: 'shotgun', label: 'SHOTGUN', slot: 'primary', cat: 'sg_pump', active: 'shotgun' },
    { id: 'sniper', label: 'SNIPER', slot: 'primary', cat: 'sn_4', active: 'sniper' },
    { id: 'pistol', label: 'PISTOL', slot: 'sidearm', cat: 'pst_std', active: 'pistol' },
  ];

  var PACK_URL = './mixamo_loco_pack.json?v=23';
  var PISTOL_PACK_URL = './mixamo_pistol_pack.json?v=23';
  var VIDEO_URL = './match_bots_v16.mp4?v=23';
  var SHOT_ITEMS = [
    { label: 'v15 RIFLE CROUCH — FRONT', url: './verify_shots/rifle_crouch_front.png?v=15' },
    { label: 'v15 RIFLE CROUCH — SIDE', url: './verify_shots/rifle_crouch_side.png?v=15' },
    { label: 'v15 RIFLE CROUCH — BACK', url: './verify_shots/rifle_crouch_back.png?v=15' },
    { label: 'v15 PISTOL CROUCH — FRONT', url: './verify_shots/pistol_crouch_front.png?v=15' },
    { label: 'v15 PISTOL CROUCH — SIDE', url: './verify_shots/pistol_crouch_side.png?v=15' },
    { label: 'v15 PISTOL CROUCH — BACK', url: './verify_shots/pistol_crouch_back.png?v=15' },
    { label: 'v14 PISTOL IDLE — FRONT', url: './verify_shots/idle_pistol_front.png?v=14' },
    { label: 'v14 PISTOL IDLE — SIDE', url: './verify_shots/idle_pistol_side.png?v=14' },
    { label: 'v14 RIFLE IDLE — FRONT', url: './verify_shots/idle_rifle_front.png?v=14' },
    { label: 'v14 RIFLE IDLE — SIDE', url: './verify_shots/idle_rifle_side.png?v=14' },
    { label: 'v12 RIFLE (ar_2)', url: './verify_shots/ar.png?v=12' },
    { label: 'v12 SMG (smg_2)', url: './verify_shots/smg.png?v=12' },
    { label: 'v12 SHOTGUN (sg_pump)', url: './verify_shots/shotgun.png?v=12' },
    { label: 'v12 SNIPER (sn_4)', url: './verify_shots/sniper.png?v=12' },
    { label: 'v12 PISTOL (pst_std)', url: './verify_shots/pistol.png?v=12' },
    { label: 'v12 PISTOL ALL STATES', url: './verify_shots/pistol_states.png?v=12' },
  ];

  // === Per-State Pose Tuner Storage & Math ===
  var OVERRIDE_STORAGE_KEY = 'mixamo_pose_overrides_v1';
  function emptyOverride() {
    return {
      hipYaw: 0,
      kneeL: { x: 0, y: 0, z: 0 },
      kneeR: { x: 0, y: 0, z: 0 },
      footL: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 },
      footR: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 },
    };
  }
  function cloneOverride(o) {
    var d = emptyOverride();
    if (!o) return d;
    d.hipYaw = Number(o.hipYaw) || 0;
    ['kneeL', 'kneeR'].forEach(function (k) {
      if (o[k]) {
        d[k].x = Number(o[k].x) || 0;
        d[k].y = Number(o[k].y) || 0;
        d[k].z = Number(o[k].z) || 0;
      }
    });
    ['footL', 'footR'].forEach(function (k) {
      if (o[k]) {
        d[k].x = Number(o[k].x) || 0;
        d[k].y = Number(o[k].y) || 0;
        d[k].z = Number(o[k].z) || 0;
        d[k].rx = Number(o[k].rx) || 0;
        d[k].ry = Number(o[k].ry) || 0;
        d[k].rz = Number(o[k].rz) || 0;
      }
    });
    return d;
  }
  function isOverrideNonZero(o) {
    if (!o) return false;
    if (Math.abs(o.hipYaw || 0) > 0.01) return true;
    if (Math.abs(o.kneeL.x) > 0.0005 || Math.abs(o.kneeL.y) > 0.0005 || Math.abs(o.kneeL.z) > 0.0005) return true;
    if (Math.abs(o.kneeR.x) > 0.0005 || Math.abs(o.kneeR.y) > 0.0005 || Math.abs(o.kneeR.z) > 0.0005) return true;
    if (Math.abs(o.footL.x) > 0.0005 || Math.abs(o.footL.y) > 0.0005 || Math.abs(o.footL.z) > 0.0005 ||
        Math.abs(o.footL.rx) > 0.05 || Math.abs(o.footL.ry) > 0.05 || Math.abs(o.footL.rz) > 0.05) return true;
    if (Math.abs(o.footR.x) > 0.0005 || Math.abs(o.footR.y) > 0.0005 || Math.abs(o.footR.z) > 0.0005 ||
        Math.abs(o.footR.rx) > 0.05 || Math.abs(o.footR.ry) > 0.05 || Math.abs(o.footR.rz) > 0.05) return true;
    return false;
  }
  function loadSavedOverrides() {
    try {
      var raw = window.localStorage.getItem(OVERRIDE_STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (_) {
      return {};
    }
  }
  function persistSavedOverrides(map) {
    try {
      window.localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(map));
      return true;
    } catch (_) {
      return false;
    }
  }
  var _savedOverrides = loadSavedOverrides();
  var _liveDraftKey = null;
  var _liveDraftOverride = null;
  var _tunerStateChangedCb = null;
  var _buildInfo = {
    version: 'v1.6.21',
    label: 'Sawed-Off Reload Round 2 Fixes',
    buildTime: '2026-12-31T13:40:00Z',
    buildDisplay: '2026-12-31 13:40 UTC',
    buildStamp: '20261231-1340Z',
    zipFilename: 'polygun-tactical-ops-v1.6.21-20261231-1340Z.zip',
  };

  function httpNoCacheSuffix() {
    var p = (typeof location !== 'undefined' && location.protocol) ? location.protocol : '';
    return (p === 'http:' || p === 'https:') ? ('?t=' + Date.now()) : '';
  }

  function syncOverridesToServer(map) {
    try {
      return fetch('./api/pose-overrides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(map || {}),
        cache: 'no-store',
      }).then(function (r) { return r.ok; }).catch(function () { return false; });
    } catch (_) {
      return Promise.resolve(false);
    }
  }

  function loadProjectOverrides() {
    // Works both via server.js (/api/pose-overrides) and standalone (./pose_overrides.json)
    return fetch('./pose_overrides.json' + httpNoCacheSuffix(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (fileMap) {
        if (!fileMap || typeof fileMap !== 'object' || Array.isArray(fileMap)) return;
        var merged = {};
        Object.keys(fileMap).forEach(function (k) { merged[k] = cloneOverride(fileMap[k]); });
        // Browser-local edits layer on top of project defaults until synced
        var localMap = loadSavedOverrides();
        Object.keys(localMap).forEach(function (k) { merged[k] = cloneOverride(localMap[k]); });
        _savedOverrides = merged;
      })
      .catch(function () {});
  }

  function loadBuildInfo() {
    return fetch('./build_info.json' + httpNoCacheSuffix(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d !== 'object') return _buildInfo;
        var ver = String(d.version || _buildInfo.version);
        var stamp = String(d.buildStamp || _buildInfo.buildStamp);
        _buildInfo = {
          version: ver,
          label: String(d.label || _buildInfo.label),
          buildTime: String(d.buildTime || _buildInfo.buildTime),
          buildDisplay: String(d.buildDisplay || _buildInfo.buildDisplay),
          buildStamp: stamp,
          zipFilename: 'polygun-tactical-ops-' + ver + '-' + stamp + '.zip',
        };
        window.__BUILD_INFO__ = _buildInfo;
        return _buildInfo;
      })
      .catch(function () {
        window.__BUILD_INFO__ = _buildInfo;
        return _buildInfo;
      });
  }

  function getActiveOverride(stateKey) {
    if (_liveDraftKey === stateKey && _liveDraftOverride) return _liveDraftOverride;
    return _savedOverrides[stateKey] || null;
  }

  window.__MIXAMO_POSE_OVERRIDES__ = {
    storageKey: OVERRIDE_STORAGE_KEY,
    getAll: function () { return JSON.parse(JSON.stringify(_savedOverrides)); },
    setState: function (key, ov) {
      _savedOverrides[key] = cloneOverride(ov);
      persistSavedOverrides(_savedOverrides);
      syncOverridesToServer(_savedOverrides);
      return _savedOverrides[key];
    },
    resetState: function (key) {
      delete _savedOverrides[key];
      persistSavedOverrides(_savedOverrides);
      syncOverridesToServer(_savedOverrides);
    },
    syncToProject: function () {
      return syncOverridesToServer(_savedOverrides);
    },
  };

  var _ovScratch = null;
  function getOvScratch(T) {
    if (!_ovScratch) {
      _ovScratch = {
        vAxis: new T.Vector3(), qTmp: new T.Quaternion(), qWorld: new T.Quaternion(), qParentInv: new T.Quaternion(),
        pTh: new T.Vector3(), pKn: new T.Vector3(), pFt: new T.Vector3(),
        qFtOrig: new T.Quaternion(), qThW: new T.Quaternion(), qShW: new T.Quaternion(),
        curDir: new T.Vector3(), newDir: new T.Vector3(), diff: new T.Vector3(), dirTF: new T.Vector3(),
        pole: new T.Vector3(), bendDir: new T.Vector3(), offVec: new T.Vector3(),
        tgtFt: new T.Vector3(), tgtKn: new T.Vector3(), qSwing: new T.Quaternion(),
        qYaw: new T.Quaternion(), qPitch: new T.Quaternion(), qRoll: new T.Quaternion(), qRotDelta: new T.Quaternion(),
        axX: new T.Vector3(), axY: new T.Vector3(), axZ: new T.Vector3(),
      };
    }
    return _ovScratch;
  }

  function applyPoseOverride(anim, ov, aimRootQ, T) {
    if (!ov || !isOverrideNonZero(ov) || !anim.defBones) return;
    var DEG = Math.PI / 180;
    var sc = getOvScratch(T);
    var vAxis = sc.vAxis, qTmp = sc.qTmp, qWorld = sc.qWorld, qParentInv = sc.qParentInv;

    // 1. Hip yaw around aim-root +Y (counter-rotate spine001 so chest & weapon keep aiming forward)
    if (Math.abs(ov.hipYaw || 0) > 0.01) {
      var hips = anim.defBones['DEF-hips'];
      var sp1 = anim.defBones['DEF-spine001'];
      if (hips && hips.parent) {
        var yawRad = ov.hipYaw * DEG;
        vAxis.set(0, 1, 0).applyQuaternion(aimRootQ).normalize();
        qTmp.setFromAxisAngle(vAxis, yawRad);
        hips.getWorldQuaternion(qWorld);
        hips.parent.getWorldQuaternion(qParentInv).invert();
        hips.quaternion.copy(qParentInv.multiply(qTmp).multiply(qWorld).normalize());
        if (sp1 && sp1.parent) {
          anim.root.updateMatrixWorld(true);
          qTmp.setFromAxisAngle(vAxis, -yawRad);
          sp1.getWorldQuaternion(qWorld);
          sp1.parent.getWorldQuaternion(qParentInv).invert();
          sp1.quaternion.copy(qParentInv.multiply(qTmp).multiply(qWorld).normalize());
        }
        anim.root.updateMatrixWorld(true);
      }
    }

    // 2. Per-leg 2-bone analytical IK for foot position + knee pole offset, plus world foot rotation
    var pTh = sc.pTh, pKn = sc.pKn, pFt = sc.pFt;
    var qFtOrig = sc.qFtOrig, qThW = sc.qThW, qShW = sc.qShW;
    var curDir = sc.curDir, newDir = sc.newDir, diff = sc.diff, dirTF = sc.dirTF;
    var pole = sc.pole, bendDir = sc.bendDir, offVec = sc.offVec;
    var tgtFt = sc.tgtFt, tgtKn = sc.tgtKn, qSwing = sc.qSwing;
    var qYaw = sc.qYaw, qPitch = sc.qPitch, qRoll = sc.qRoll, qRotDelta = sc.qRotDelta;
    var axX = sc.axX.set(1, 0, 0).applyQuaternion(aimRootQ).normalize();
    var axY = sc.axY.set(0, 1, 0).applyQuaternion(aimRootQ).normalize();
    var axZ = sc.axZ.set(0, 0, 1).applyQuaternion(aimRootQ).normalize();

    ['L', 'R'].forEach(function (side) {
      var kOv = side === 'L' ? ov.kneeL : ov.kneeR;
      var fOv = side === 'L' ? ov.footL : ov.footR;
      var hasPos = (Math.abs(kOv.x) > 0.0005 || Math.abs(kOv.y) > 0.0005 || Math.abs(kOv.z) > 0.0005 ||
                    Math.abs(fOv.x) > 0.0005 || Math.abs(fOv.y) > 0.0005 || Math.abs(fOv.z) > 0.0005);
      var hasRot = (Math.abs(fOv.rx) > 0.05 || Math.abs(fOv.ry) > 0.05 || Math.abs(fOv.rz) > 0.05);
      if (!hasPos && !hasRot) return;

      var thigh = anim.defBones['DEF-thigh' + side];
      var shin = anim.defBones['DEF-shin' + side];
      var foot = anim.defBones['DEF-foot' + side];
      if (!thigh || !shin || !foot || !thigh.parent || !shin.parent || !foot.parent) return;

      foot.getWorldQuaternion(qFtOrig);

      if (hasPos) {
        thigh.getWorldPosition(pTh);
        shin.getWorldPosition(pKn);
        foot.getWorldPosition(pFt);

        var l1 = pKn.distanceTo(pTh);
        var l2 = pFt.distanceTo(pKn);
        if (l1 > 0.05 && l2 > 0.05) {
          offVec.set(fOv.x, fOv.y, fOv.z).applyQuaternion(aimRootQ);
          tgtFt.copy(pFt).add(offVec);

          // Base pole from current knee relative to thigh-foot midpoint + user knee offset
          pole.copy(pKn).addScaledVector(pTh, -0.5).addScaledVector(pFt, -0.5);
          offVec.set(kOv.x, kOv.y, kOv.z).applyQuaternion(aimRootQ);
          pole.add(offVec);
          if (pole.lengthSq() < 1e-6) pole.copy(axZ);

          diff.copy(tgtFt).sub(pTh);
          var d = Math.max(0.05, Math.min(l1 + l2 - 0.0005, diff.length()));
          dirTF.copy(diff).normalize();

          var proj = pole.dot(dirTF);
          bendDir.copy(pole).addScaledVector(dirTF, -proj);
          if (bendDir.lengthSq() < 1e-6) bendDir.copy(axZ).addScaledVector(dirTF, -axZ.dot(dirTF));
          bendDir.normalize();

          var cosA = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
          var sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
          tgtKn.copy(pTh).addScaledVector(dirTF, l1 * cosA).addScaledVector(bendDir, l1 * sinA);

          // Swing thigh toward target knee
          curDir.copy(pKn).sub(pTh).normalize();
          newDir.copy(tgtKn).sub(pTh).normalize();
          qSwing.setFromUnitVectors(curDir, newDir);
          thigh.getWorldQuaternion(qThW);
          thigh.parent.getWorldQuaternion(qParentInv).invert();
          thigh.quaternion.copy(qParentInv.multiply(qSwing).multiply(qThW).normalize());
          anim.root.updateMatrixWorld(true);

          // Swing shin from its updated direction toward target foot
          shin.getWorldPosition(pKn);
          foot.getWorldPosition(pFt);
          curDir.copy(pFt).sub(pKn).normalize();
          newDir.copy(tgtFt).sub(pKn).normalize();
          qSwing.setFromUnitVectors(curDir, newDir);
          shin.getWorldQuaternion(qShW);
          shin.parent.getWorldQuaternion(qParentInv).invert();
          shin.quaternion.copy(qParentInv.multiply(qSwing).multiply(qShW).normalize());
          anim.root.updateMatrixWorld(true);

          // Preserve original foot orientation so foot/knee position never twists the ankle
          foot.parent.getWorldQuaternion(qParentInv).invert();
          foot.quaternion.copy(qParentInv.multiply(qFtOrig).normalize());
          anim.root.updateMatrixWorld(true);
        }
      }

      if (hasRot) {
        qYaw.setFromAxisAngle(axY, fOv.ry * DEG);
        qPitch.setFromAxisAngle(axX, fOv.rx * DEG);
        qRoll.setFromAxisAngle(axZ, fOv.rz * DEG);
        qRotDelta.copy(qYaw).multiply(qPitch).multiply(qRoll);
        qWorld.copy(qRotDelta).multiply(qFtOrig);
        foot.parent.getWorldQuaternion(qParentInv).invert();
        foot.quaternion.copy(qParentInv.multiply(qWorld).normalize());
        anim.root.updateMatrixWorld(true);
      }
    });
  }

  var _packPromise = null;
  var _pack = null;
  var _pistolPack = null;

  function fetchJsonWithRetry(url, label, attemptsLeft, delayMs) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) {
        var retryable = r.status === 429 || r.status >= 500;
        if (retryable && attemptsLeft > 0) {
          return new Promise(function (resolve) { setTimeout(resolve, delayMs); })
            .then(function () { return fetchJsonWithRetry(url, label, attemptsLeft - 1, delayMs * 2); });
        }
        throw new Error('Failed to load ' + label + ': HTTP ' + r.status);
      }
      return r.json();
    }).catch(function (err) {
      if (attemptsLeft > 0 && !(err && /HTTP 404/.test(String(err.message)))) {
        return new Promise(function (resolve) { setTimeout(resolve, delayMs); })
          .then(function () { return fetchJsonWithRetry(url, label, attemptsLeft - 1, delayMs * 2); });
      }
      throw err;
    });
  }

  function loadPack() {
    if (_pack && _pistolPack) return Promise.resolve(_pack);
    if (_packPromise) return _packPromise;
    _packPermanentFail = false;
    window.__MIXAMO_PACK_FAILED__ = false;
    window.__ANIM_STATUS__.system = 'mixamo-loading';
    if (_refreshBadgeCb) _refreshBadgeCb();
    _packPromise = Promise.all([
      fetchJsonWithRetry(PACK_URL, 'mixamo_loco_pack.json', 3, 600),
      fetchJsonWithRetry(PISTOL_PACK_URL, 'mixamo_pistol_pack.json', 3, 600),
    ]).then(function (res) {
      _pack = res[0];
      _pistolPack = res[1];
      window.__MIXAMO_PACK__ = _pack;
      window.__MIXAMO_PISTOL_PACK__ = _pistolPack;
      window.__ANIM_STATUS__.system = 'mixamo';
      window.__ANIM_STATUS__.riflePackVer = _pack && _pack.version != null ? _pack.version : '?';
      window.__ANIM_STATUS__.pistolPackVer = _pistolPack && _pistolPack.version != null ? _pistolPack.version : '?';
      window.__ANIM_STATUS__.rifleClips = (_pack && _pack.clips) ? Object.keys(_pack.clips).length : 0;
      window.__ANIM_STATUS__.pistolClips = (_pistolPack && _pistolPack.clips) ? Object.keys(_pistolPack.clips).length : 0;
      clearAnimError();
      return _pack;
    }).catch(function (err) {
      _packPromise = null;
      _packPermanentFail = true;
      var msg = (err && err.message) ? err.message : String(err);
      window.__MIXAMO_PACK_FAILED__ = msg;
      showAnimError(msg);
      throw err;
    });
    return _packPromise;
  }

  function sampleQuatTrack(times, vals, t, out) {
    var n = times.length;
    if (n === 0) { out.set(0, 0, 0, 1); return; }
    var ct = t <= times[0] ? times[0] : (t >= times[n - 1] ? times[n - 1] : t);
    var lo = 0, hi = n - 1;
    while (lo + 1 < hi) {
      var mid = (lo + hi) >> 1;
      if (times[mid] <= ct) lo = mid; else hi = mid;
    }
    var span = times[hi] - times[lo];
    var a = span > 1e-6 ? (ct - times[lo]) / span : 0;
    var i0 = lo * 4, i1 = hi * 4;
    var ax = vals[i0], ay = vals[i0 + 1], az = vals[i0 + 2], aw = vals[i0 + 3];
    var bx = vals[i1], by = vals[i1 + 1], bz = vals[i1 + 2], bw = vals[i1 + 3];
    var dot = ax * bx + ay * by + az * bz + aw * bw;
    if (dot < 0) { bx = -bx; by = -by; bz = -bz; bw = -bw; dot = -dot; }
    var x, y, z, w;
    if (dot > 0.9995) {
      x = ax + (bx - ax) * a; y = ay + (by - ay) * a;
      z = az + (bz - az) * a; w = aw + (bw - aw) * a;
    } else {
      var theta = Math.acos(Math.min(1, Math.max(-1, dot)));
      var sinT = Math.sin(theta);
      var w0 = Math.sin((1 - a) * theta) / sinT;
      var w1 = Math.sin(a * theta) / sinT;
      x = ax * w0 + bx * w1; y = ay * w0 + by * w1;
      z = az * w0 + bz * w1; w = aw * w0 + bw * w1;
    }
    var inv = 1 / (Math.hypot(x, y, z, w) || 1);
    out.set(x * inv, y * inv, z * inv, w * inv);
  }

  function sampleVec3Track(times, vals, t, out) {
    var n = times.length;
    if (n === 0) { out.set(0, 0, 0); return; }
    var ct = t <= times[0] ? times[0] : (t >= times[n - 1] ? times[n - 1] : t);
    var lo = 0, hi = n - 1;
    while (lo + 1 < hi) {
      var mid = (lo + hi) >> 1;
      if (times[mid] <= ct) lo = mid; else hi = mid;
    }
    var span = times[hi] - times[lo];
    var a = span > 1e-6 ? (ct - times[lo]) / span : 0;
    var i0 = lo * 3, i1 = hi * 3;
    out.set(
      vals[i0] + (vals[i1] - vals[i0]) * a,
      vals[i0 + 1] + (vals[i1 + 1] - vals[i0 + 1]) * a,
      vals[i0 + 2] + (vals[i1 + 2] - vals[i0 + 2]) * a
    );
  }

  function getDirWeights(fwd, right) {
    var ang = Math.atan2(right, fwd); // [-pi, pi], 0 = fwd, +pi/2 = right, -pi/2 = left
    var step = Math.PI / 4;
    var pos = ((ang / step) % 8 + 8) % 8;
    var i0 = Math.floor(pos) % 8;
    var i1 = (i0 + 1) % 8;
    var frac = pos - Math.floor(pos);
    return [
      { name: DIR_NAMES[i0], w: 1 - frac },
      { name: DIR_NAMES[i1], w: frac },
    ];
  }

  function addClip(list, pack, clipName, weight, useCyclePhase) {
    if (weight < 0.002) return;
    var c = pack.clips[clipName];
    if (!c) return;
    list.push({ name: clipName, clip: c, w: weight, cyclic: !!useCyclePhase });
  }

  function applyRootSpaceAdditivePitch(anim, bone, angleRad, rootQ, qTmp, qWorld, qParentInv, vAxis) {
    if (!bone || !bone.parent || Math.abs(angleRad) < 1e-6) return;
    vAxis.set(1, 0, 0).applyQuaternion(rootQ);
    qTmp.setFromAxisAngle(vAxis, angleRad);
    bone.getWorldQuaternion(qWorld);
    bone.parent.getWorldQuaternion(qParentInv).invert();
    bone.quaternion.copy(qParentInv.multiply(qTmp).multiply(qWorld).normalize());
  }

  function ensureState(anim) {
    var T = window.__TASK_B_THREE__;
    if (!anim._mixamoState || anim._mixamoState.qAcc.length !== ALL_BONES.length) {
      anim._mixamoState = {
        phaseNorm: 0.3333,
        idleTime: 0,
        wMove: 0,
        wCrouch: 0,
        wRun: 0,
        wSprint: 0,
        lastDirF: 1,
        lastDirR: 0,
        lastWasPistol: false,
        aimYawRad: 0,
        hasAppliedRoot: false,
        vUp: new T.Vector3(0, 1, 0),
        vAxis: new T.Vector3(1, 0, 0),
        qTmp: new T.Quaternion(),
        qWorld: new T.Quaternion(),
        qParentInv: new T.Quaternion(),
        qYawOff: new T.Quaternion(),
        aimRootQ: new T.Quaternion(),
        lastAppliedRootQ: new T.Quaternion(),
        vPosTmp: new T.Vector3(),
        vPosAcc: new T.Vector3(),
        qAcc: [],
        qRef: [],
      };
      for (var i = 0; i < ALL_BONES.length; i++) {
        anim._mixamoState.qAcc.push({ x: 0, y: 0, z: 0, w: 0 });
        anim._mixamoState.qRef.push({ x: 0, y: 0, z: 0, w: 1 });
      }
    }
    return anim._mixamoState;
  }

  // === Shared Bot Attachment & Distance/Off-Screen Throttling ===
  var _botThrottleStats = {
    enabled: true,
    nearDistM: 16,
    midDistM: 32,
    midStep: 2,   // every 2nd frame (~30 Hz at 60 FPS)
    farStep: 5,   // every 5th frame (~12 Hz at 60 FPS)
    evals: 0,
    skipped: 0,
    nearEvals: 0,
    midEvals: 0,
    farEvals: 0,
    offscreenEvals: 0,
    totalAnimMs: 0,
    resetStats: function () {
      this.evals = 0; this.skipped = 0;
      this.nearEvals = 0; this.midEvals = 0; this.farEvals = 0; this.offscreenEvals = 0;
      this.totalAnimMs = 0;
    },
  };
  window.__BOT_ANIM_THROTTLE__ = _botThrottleStats;

  var _camFwdScratch = null;
  var _camPosScratch = null;
  var _camCacheFrame = -1;
  var _globalBotTick = 0;

  function classifyBotLod(bot, cam) {
    if (!bot || !bot.pos || !cam) return { tier: 'near', step: 1, distSq: 0, inView: true };
    var T = window.__TASK_B_THREE__;
    if (T && (!_camFwdScratch || !_camPosScratch)) {
      _camFwdScratch = new T.Vector3();
      _camPosScratch = new T.Vector3();
    }
    var cx = cam.position.x, cy = cam.position.y, cz = cam.position.z;
    var dx = bot.pos.x - cx, dy = (bot.pos.y + 0.9) - cy, dz = bot.pos.z - cz;
    var distSq = dx * dx + dy * dy + dz * dz;
    var inView = true;
    if (_camFwdScratch && distSq > 9) {
      if (_camCacheFrame !== _globalBotTick) {
        _camCacheFrame = _globalBotTick;
        cam.getWorldDirection(_camFwdScratch);
      }
      var invLen = 1 / (Math.sqrt(distSq) || 1);
      var dot = (dx * _camFwdScratch.x + dy * _camFwdScratch.y + dz * _camFwdScratch.z) * invLen;
      // Wide safety cone (~130 deg total FOV) so partially visible bots stay crisp
      var fovDeg = (cam.fov || 65) * 1.15;
      var halfCos = Math.cos(Math.min(1.38, (fovDeg * 0.5 + 22) * (Math.PI / 180)));
      inView = dot >= halfCos;
    }
    var nearSq = _botThrottleStats.nearDistM * _botThrottleStats.nearDistM;
    var midSq = _botThrottleStats.midDistM * _botThrottleStats.midDistM;
    if (!inView || distSq > midSq) {
      return { tier: !inView ? 'offscreen' : 'far', step: _botThrottleStats.farStep, distSq: distSq, inView: inView };
    }
    if (distSq > nearSq) {
      return { tier: 'mid', step: _botThrottleStats.midStep, distSq: distSq, inView: true };
    }
    return { tier: 'near', step: 1, distSq: distSq, inView: true };
  }

  function wrapBotAnimUpdate(bot, anim) {
    if (!anim || anim._mixamoBotWrapped || typeof anim.update !== 'function') return;
    anim._mixamoBotWrapped = true;
    var origUpdate = anim.update.bind(anim);
    anim._mixamoBotTick = 0;
    anim._mixamoAccDt = 0;
    anim._mixamoLastCrouch = -1;
    anim._mixamoLastMoving = false;
    anim._mixamoLastTier = 'near';
    anim._mixamoOrigUpdate = origUpdate;

    anim.update = function (dt, speed, sprinting, isAds, isReload, isGrounded, combatActive, isSwap, crouchBlend, dirRight, isEmptyReload, firingAuto, inHolster, dirFwd) {
      // Keep dead/ragdoll bots completely out of Mixamo pose evaluation
      if (!bot.alive || (bot._ragdoll && bot._ragdoll.active)) {
        if (anim._mixamoState) anim._mixamoState.hasAppliedRoot = false;
        anim._mixamoAccDt = 0;
        return;
      }

      anim._mixamoBotTick = (anim._mixamoBotTick || 0) + 1;
      var eng = window.__GAME_ENGINE__;
      var cam = eng ? eng.worldCamera : null;
      var lod = _botThrottleStats.enabled ? classifyBotLod(bot, cam) : { tier: 'near', step: 1, distSq: 0, inView: true };
      anim._mixamoLastTier = lod.tier;
      anim._botCamDistSq = lod.distSq;

      var moving = speed > 0.08;
      var cr = crouchBlend || 0;
      var urgent = !!(isReload || isSwap || firingAuto || (anim._firePulse && anim._firePulse > 0.01) ||
                      (anim._task5Anim && anim._task5Anim.meleeSample && anim._task5Anim.meleeSample.active) ||
                      Math.abs(cr - anim._mixamoLastCrouch) > 0.08 ||
                      moving !== anim._mixamoLastMoving ||
                      anim._mixamoBotTick === 1);

      var phaseOffset = parseInt((bot.id || '0').replace(/\D/g, ''), 10) || 0;
      var due = urgent || lod.step <= 1 || ((anim._mixamoBotTick + phaseOffset) % lod.step === 0);

      anim._mixamoAccDt = Math.min(0.25, (anim._mixamoAccDt || 0) + (dt || 0.016));
      if (!due) {
        _botThrottleStats.skipped++;
        // Re-apply last aim yaw offset so bot root yaw doesn't flicker back to un-offset visYaw on skipped frames
        var st = anim._mixamoState;
        if (st && st.hasAppliedRoot && anim.root && Math.abs(st.aimYawRad) > 1e-4) {
          st.aimRootQ.copy(anim.root.quaternion);
          anim.root.quaternion.copy(st.aimRootQ).multiply(st.qYawOff).normalize();
          st.lastAppliedRootQ.copy(anim.root.quaternion);
        }
        return;
      }

      var effDt = anim._mixamoAccDt;
      anim._mixamoAccDt = 0;
      anim._mixamoLastCrouch = cr;
      anim._mixamoLastMoving = moving;

      var t0 = performance.now();
      var res = origUpdate(effDt, speed, sprinting, isAds, isReload, isGrounded, combatActive, isSwap, crouchBlend, dirRight, isEmptyReload, firingAuto, inHolster, dirFwd);
      _botThrottleStats.totalAnimMs += (performance.now() - t0);
      _botThrottleStats.evals++;
      if (lod.tier === 'near') _botThrottleStats.nearEvals++;
      else if (lod.tier === 'mid') _botThrottleStats.midEvals++;
      else if (lod.tier === 'far') _botThrottleStats.farEvals++;
      else _botThrottleStats.offscreenEvals++;
      return res;
    };
  }

  function attachAllBots(eng, enable) {
    if (!eng || !eng.bots || !_pack) return 0;
    var count = 0;
    for (var i = 0; i < eng.bots.length; i++) {
      var bot = eng.bots[i];
      if (!bot || !bot.anim) continue;
      var anim = bot.anim;
      anim._mixamoPack = _pack;
      anim._mixamoPistolPack = _pistolPack;
      anim._mixamoPreviewEnabled = !!enable;
      if (enable) {
        var st = ensureState(anim);
        if (!anim._mixamoInitPhase && typeof _pack.idlePhaseNorm === 'number') {
          st.phaseNorm = _pack.idlePhaseNorm;
          anim._mixamoInitPhase = true;
        }
        wrapBotAnimUpdate(bot, anim);
        count++;
      } else if (anim._mixamoState && anim._mixamoState.hasAppliedRoot && anim.root) {
        anim.root.quaternion.copy(anim._mixamoState.aimRootQ);
        anim._mixamoState.hasAppliedRoot = false;
      }
    }
    return count;
  }

  window.__MIXAMO_ATTACH_BOTS__ = function (enable) {
    var eng = window.__GAME_ENGINE__;
    if (!eng) return Promise.resolve(0);
    return loadPack().then(function () { return attachAllBots(eng, enable !== false); });
  };

  // Increment global bot tick counter once per engine.updateBots call for stable frustum cache
  var _ubHooked = false;
  function hookUpdateBotsCounter(eng) {
    if (!eng || _ubHooked || typeof eng.updateBots !== 'function') return;
    _ubHooked = true;
    var origUB = eng.updateBots.bind(eng);
    eng.updateBots = function (dt) {
      _globalBotTick++;
      return origUB(dt);
    };
  }

  window.__MIXAMO_PREVIEW_ENABLE__ = function (anim) {
    if (!anim) return Promise.resolve(false);
    return loadPack().then(function (pack) {
      anim._mixamoPack = pack;
      anim._mixamoPistolPack = _pistolPack;
      anim._mixamoPreviewEnabled = true;
      var st = ensureState(anim);
      if (typeof pack.idlePhaseNorm === 'number') {
        st.phaseNorm = pack.idlePhaseNorm;
      }
      anim.setMixamoPreviewMode = function (on) {
        anim._mixamoPreviewEnabled = !!on;
        if (!on) {
          if (anim._mixamoState && anim._mixamoState.hasAppliedRoot && anim.root) {
            anim.root.quaternion.copy(anim._mixamoState.aimRootQ);
            anim._mixamoState.hasAppliedRoot = false;
          }
          anim._mixamoAimRootQ = null;
          anim._mixamoActiveClip = null;
          anim._mixamoStandingRifleIdle = false;
          anim._mixamoUsingPistolPack = false;
        }
      };
      var eng = window.__GAME_ENGINE__;
      if (eng) {
        hookUpdateBotsCounter(eng);
        attachAllBots(eng, true);
      }
      return true;
    });
  };

  window.__MIXAMO_LOCO_APPLY__ = function (anim, dt, info) {
    var riflePack = anim._mixamoPack || _pack;
    var pistolPack = anim._mixamoPistolPack || _pistolPack;
    if (!riflePack || !anim._mixamoPreviewEnabled) return false;
    var hips = anim.defBones && anim.defBones['DEF-hips'];
    if (!hips) return false;

    var st = ensureState(anim);
    var DEG = Math.PI / 180;

    // 1. Capture un-offset aim-facing root quaternion (guard against double-application)
    if (st.hasAppliedRoot && Math.abs(anim.root.quaternion.dot(st.lastAppliedRootQ)) > 0.99999) {
      // Root wasn't overwritten by game loop; keep previous aimRootQ
    } else {
      st.aimRootQ.copy(anim.root.quaternion);
    }

    // Drop old standing rifle idle override permanently
    anim._mixamoStandingRifleIdle = false;

    // Select pack by weapon: pistol uses Pistol_Handgun Locomotion Pack (22 bones incl. arms)
    var isPistol = !!(anim.currentWeapon === 'pistol' && pistolPack);
    var activePack = isPistol ? pistolPack : riflePack;
    var activeBones = activePack.bones || FULL_BONES;
    anim._mixamoUsingPistolPack = isPistol;

    if (isPistol !== st.lastWasPistol) {
      st.lastWasPistol = isPistol;
      if (!isPistol && typeof activePack.idlePhaseNorm === 'number') {
        st.phaseNorm = activePack.idlePhaseNorm;
      } else {
        st.phaseNorm = 0;
      }
    }

    // 2. Smooth locomotion blend weights (stand <-> crouch, idle <-> walk <-> run <-> sprint)
    var speed = Math.max(0, info.speed || 0);
    var crTgt = Math.max(0, Math.min(1, info.crouchBlend || 0));
    var mvTgt = info.moving ? 1 : 0;
    var runTgt = 0, sprTgt = 0;
    if (info.moving && crTgt < 0.5) {
      if (info.sprinting) {
        if (speed >= 5.6) { sprTgt = 1; runTgt = 0; }
        else if (speed >= 2.8) { runTgt = 1; sprTgt = 0; }
        else if (speed > 2.2) { runTgt = (speed - 2.2) / 0.6; sprTgt = 0; }
      } else if (speed > 3.2) {
        runTgt = Math.min(1, (speed - 3.2) / 1.4);
      }
    }

    var kMove = 1 - Math.exp(-10 * dt);
    var kCrouch = 1 - Math.exp(-9 * dt);
    var kGait = 1 - Math.exp(-10 * dt);
    st.wMove += (mvTgt - st.wMove) * kMove;
    st.wCrouch += (crTgt - st.wCrouch) * kCrouch;
    st.wRun += (runTgt - st.wRun) * kGait;
    st.wSprint += (sprTgt - st.wSprint) * kGait;

    // Keep last movement direction while decelerating (no snap back to forward!)
    var df = info.dirFwd, dr = info.dirRight;
    if (Math.hypot(df, dr) > 0.08 && info.moving) {
      st.lastDirF = df;
      st.lastDirR = dr;
    } else {
      df = st.lastDirF;
      dr = st.lastDirR;
    }

    // 3. Build weighted active clip list across all 8 directions
    var active = [];
    var wIdleAll = Math.max(0, 1 - st.wMove);
    var wMoveAll = Math.max(0, st.wMove);
    var wCr = Math.max(0, Math.min(1, st.wCrouch));
    var wStand = 1 - wCr;

    addClip(active, activePack, 'idle', wIdleAll * wStand, false);
    addClip(active, activePack, 'crouch_idle', wIdleAll * wCr, false);

    if (wMoveAll > 0.002) {
      var dirs = getDirWeights(df, dr);
      var wSpr = Math.min(1, st.wSprint);
      var wRun = Math.min(1 - wSpr, st.wRun);
      var wWalk = Math.max(0, 1 - wRun - wSpr);
      for (var d = 0; d < dirs.length; d++) {
        var dn = dirs[d].name, dw = dirs[d].w;
        if (wStand > 0.002) {
          addClip(active, activePack, 'walk_' + dn, wMoveAll * wStand * wWalk * dw, true);
          addClip(active, activePack, 'run_' + dn, wMoveAll * wStand * (isPistol ? (wRun + wSpr) : wRun) * dw, true);
          if (!isPistol) {
            addClip(active, activePack, 'sprint_' + dn, wMoveAll * wStand * wSpr * dw, true);
          }
        }
        if (wCr > 0.002) {
          addClip(active, activePack, 'crouch_walk_' + dn, wMoveAll * wCr * dw, true);
        }
      }
    }

    // Normalize weights
    var wSum = 0;
    for (var i = 0; i < active.length; i++) wSum += active[i].w;
    if (wSum <= 1e-5) {
      addClip(active, activePack, 'idle', 1, false);
      wSum = 1;
    }
    for (var i = 0; i < active.length; i++) active[i].w /= wSum;

    // 4. Advance playback clock matched to movement speed (prevents foot sliding).
    //    For two-handed weapons, idle is frozen walk_fwd frame 8 (idlePhaseNorm = 0.3333),
    //    so hold phaseNorm at idlePhaseNorm while fully idle -> ZERO jump on idle <-> walk!
    st.idleTime += dt;
    var cycWSum = 0, natSpdAcc = 0, durAcc = 0, aimYawAcc = 0;
    for (var i = 0; i < active.length; i++) {
      aimYawAcc += active[i].w * (active[i].clip.aimYawDeg || 0);
      if (active[i].cyclic) {
        cycWSum += active[i].w;
        natSpdAcc += active[i].w * Math.max(0.5, active[i].clip.naturalSpeedMps || 1.9);
        durAcc += active[i].w * Math.max(0.2, active[i].clip.duration || 1.0);
      }
    }
    if (!isPistol && !info.moving && st.wMove < 0.02 && typeof activePack.idlePhaseNorm === 'number') {
      st.phaseNorm = activePack.idlePhaseNorm;
    } else if (cycWSum > 0.005 && speed > 0.02) {
      var natSpd = natSpdAcc / cycWSum;
      var avgDur = durAcc / cycWSum;
      var rate = Math.max(0.15, Math.min(2.2, speed / natSpd));
      st.phaseNorm = (st.phaseNorm + (dt * rate) / avgDur) % 1;
      if (st.phaseNorm < 0) st.phaseNorm += 1;
    }

    // Dominant clip name for inspection/debugging
    var dom = active[0];
    for (var i = 1; i < active.length; i++) {
      if (active[i].w > dom.w) dom = active[i];
    }
    var domName = dom ? dom.name : 'idle';
    var stateKey = (isPistol ? 'pistol:' : 'rifle:') + domName;
    anim._mixamoActiveClip = (isPistol ? 'pistol:' : '') + domName;
    anim._mixamoStateKey = stateKey;

    // 5. Blend FULL BODY (hips pos + active pack bone quats) straight from Mixamo!
    st.vPosAcc.set(0, 0, 0);
    for (var bi = 0; bi < activeBones.length; bi++) {
      st.qAcc[bi].x = 0; st.qAcc[bi].y = 0; st.qAcc[bi].z = 0; st.qAcc[bi].w = 0;
    }

    for (var ai = 0; ai < active.length; ai++) {
      var item = active[ai];
      var c = item.clip;
      var cw = item.w;
      var ct = item.cyclic ? (st.phaseNorm * c.duration) : (st.idleTime % c.duration);

      sampleVec3Track(c.times, c.tracks['DEF-hips.position'], ct, st.vPosTmp);
      st.vPosAcc.addScaledVector(st.vPosTmp, cw);

      for (var bi = 0; bi < activeBones.length; bi++) {
        var tk = c.tracks[activeBones[bi] + '.quaternion'];
        if (!tk) continue;
        sampleQuatTrack(c.times, tk, ct, st.qTmp);
        var qx = st.qTmp.x, qy = st.qTmp.y, qz = st.qTmp.z, qw = st.qTmp.w;
        var acc = st.qAcc[bi];
        if (ai === 0) {
          st.qRef[bi].x = qx; st.qRef[bi].y = qy; st.qRef[bi].z = qz; st.qRef[bi].w = qw;
        } else {
          var ref = st.qRef[bi];
          if (qx * ref.x + qy * ref.y + qz * ref.z + qw * ref.w < 0) {
            qx = -qx; qy = -qy; qz = -qz; qw = -qw;
          }
        }
        acc.x += qx * cw; acc.y += qy * cw; acc.z += qz * cw; acc.w += qw * cw;
      }
    }

    hips.position.copy(st.vPosAcc);
    for (var bi = 0; bi < activeBones.length; bi++) {
      var bone = anim.defBones[activeBones[bi]];
      if (!bone) continue;
      var acc = st.qAcc[bi];
      var len = Math.hypot(acc.x, acc.y, acc.z, acc.w) || 1;
      bone.quaternion.set(acc.x / len, acc.y / len, acc.z / len, acc.w / len);
    }

    // 6. Rotate the WHOLE character root by the blended clip's aim yaw offset so head & aim face forward
    var targetAimYaw = aimYawAcc * DEG;
    st.aimYawRad += (targetAimYaw - st.aimYawRad) * (1 - Math.exp(-10 * dt));
    st.qYawOff.setFromAxisAngle(st.vUp, -st.aimYawRad);
    anim.root.quaternion.copy(st.aimRootQ).multiply(st.qYawOff).normalize();
    st.lastAppliedRootQ.copy(anim.root.quaternion);
    st.hasAppliedRoot = true;
    anim._mixamoAimRootQ = st.aimRootQ;
    anim._hipYawRad = 0;

    // 6b. Very subtle breathing on frozen two-handed idle (fades smoothly to 0 on walk!)
    if (!isPistol && wIdleAll > 0.005) {
      var breathWave = Math.sin(st.idleTime * 1.65);
      // Tiny vertical rise (DEF-hips.position is in armature space -> Z up or Y up? Add in world Y via matrix update)
      anim.root.updateMatrixWorld(true);
      var bAngle = breathWave * 0.0075 * wIdleAll; // ~0.43 deg chest breath
      // Keep hips grounded (0mm bob) so both feet remain planted while chest breathes
      applyRootSpaceAdditivePitch(anim, anim.defBones['DEF-spine002'], bAngle * 0.55, st.aimRootQ, st.qTmp, st.qWorld, st.qParentInv, st.vAxis);
      applyRootSpaceAdditivePitch(anim, anim.defBones['DEF-spine003'], bAngle * 0.45, st.aimRootQ, st.qTmp, st.qWorld, st.qParentInv, st.vAxis);
    }

    // 7. Subtle weapon bob/roll springs (smoothly scaled by wMove so idle <-> walk has zero jump)
    var wBob = Math.min(1, st.wMove);
    var runRatio = info.runRatio || 0;
    var o = wBob * (0.002 * (1 - runRatio) + 0.005 * runRatio) * Math.abs(Math.sin(st.phaseNorm * Math.PI * 2 - 0.52));
    var s = wBob * ((0.25 * (1 - runRatio) + 0.60 * runRatio) * DEG) * Math.sin(st.phaseNorm * Math.PI * 2 - 0.55);
    if (!isFinite(anim.weaponLagDip)) anim.weaponLagDip = 0;
    if (!isFinite(anim.weaponLagDipVel)) anim.weaponLagDipVel = 0;
    if (!isFinite(anim.weaponLagRoll)) anim.weaponLagRoll = 0;
    if (!isFinite(anim.weaponLagRollVel)) anim.weaponLagRollVel = 0;
    var _steps = Math.max(1, Math.min(8, Math.ceil(Math.max(0.001, dt) / 0.02)));
    var _sdt = Math.min(0.02, Math.max(0.0001, dt) / _steps);
    for (var _si = 0; _si < _steps; _si++) {
      anim.weaponLagDipVel += (-160 * (anim.weaponLagDip - o) - 18 * anim.weaponLagDipVel) * _sdt;
      anim.weaponLagDip += anim.weaponLagDipVel * _sdt;
      anim.weaponLagRollVel += (-160 * (anim.weaponLagRoll - s) - 18 * anim.weaponLagRollVel) * _sdt;
      anim.weaponLagRoll += anim.weaponLagRollVel * _sdt;
    }
    anim.weaponLagDip = Math.max(-0.04, Math.min(0.04, anim.weaponLagDip));
    anim.weaponLagRoll = Math.max(-0.12, Math.min(0.12, anim.weaponLagRoll));

    // 6c. Apply live or saved per-state pose tuner adjustments (hip yaw, knees, feet)
    var T_cur = window.__TASK_B_THREE__;
    if (T_cur) {
      var activeOv = getActiveOverride(stateKey);
      if (activeOv) {
        anim.root.updateMatrixWorld(true);
        applyPoseOverride(anim, activeOv, st.aimRootQ, T_cur);
      }
    }
    if (!anim._isBot && _tunerStateChangedCb) _tunerStateChangedCb(stateKey);

    anim.root.updateMatrixWorld(true);
    anim.prevWalkPhase = anim.walkPhase;
    anim.walkPhase = st.phaseNorm * Math.PI * 2;
    anim._minFootClearanceM = 0;

    return true;
  };

  // Shared animation system is ALWAYS ON by default for player AND all bots (not behind a preview toggle).
  // Debug/preview UI buttons (MIXAMO, WPN, CAM, DBG, SHOTS, VIDEO) stay hidden unless ?dev=1 or localStorage.pg_dev_ui==='1'.
  var params = null;
  try { params = new URLSearchParams(window.location.search); } catch (_) {}
  var mpParam = params ? params.get('mixamo_preview') : null;
  var forceEnter3p = (mpParam === '1' || mpParam === 'true');
  var autoOn = true;
  var devParam = params ? (params.get('dev') || params.get('mixamo_dev')) : null;
  var devUiOn = (devParam === '1' || devParam === 'true') || (function () {
    try { return window.localStorage.getItem('pg_dev_ui') === '1'; } catch (_) { return false; }
  })();

  function mountPreviewBar() {
    if (document.getElementById('mixamo-preview-bar')) return;

    var bar = document.createElement('div');
    bar.id = 'mixamo-preview-bar';
    bar.style.cssText = 'position:fixed;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:99999;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:3px;padding:4px 6px;border-radius:14px;background:rgba(12,18,28,0.90);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,0.28);font:700 10px/1 system-ui,sans-serif;color:#fff;max-width:96vw;width:max-content;white-space:nowrap;pointer-events:auto;box-shadow:0 4px 16px rgba(0,0,0,0.45);';

    function makeBtn(label, bg) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'border:1px solid rgba(255,255,255,0.28);border-radius:999px;padding:5px 7px;color:#fff;font:700 9.5px/1 system-ui,sans-serif;cursor:pointer;touch-action:manipulation;white-space:nowrap;flex-shrink:0;background:' + (bg || 'rgba(255,255,255,0.12)');
      return b;
    }

    var mixOn = false;
    var dbgOn = false;
    var wpnIdx = 0;
    var btnMix = makeBtn('ANIMATIONS: WAIT', 'rgba(71,85,105,0.9)');
    var btnWpn = makeBtn('WPN: PISTOL', 'rgba(59,130,246,0.82)');
    var btnCam = makeBtn('CAM: GAME', 'rgba(255,255,255,0.18)');
    var btnTune = makeBtn('TUNE', 'rgba(13,148,136,0.92)');
    var btnDbg = makeBtn('DBG: OFF', 'rgba(71,85,105,0.85)');
    var btnShots = makeBtn('SHOTS', 'rgba(139,92,246,0.92)');
    var btnVid = makeBtn('VIDEO', 'rgba(245,158,11,0.95)');
    var btnZip = makeBtn('DOWNLOAD ZIP (' + _buildInfo.version + ')', 'rgba(16,185,129,0.96)');
    btnZip.id = 'mixamo-download-zip-btn';
    btnZip.title = 'Download live full game ZIP: ' + _buildInfo.zipFilename;

    // Version & build time badge displayed cleanly on the main menu (title screen)
    var versionBadge = document.createElement('div');
    versionBadge.id = 'pg-build-version-badge';
    versionBadge.setAttribute('data-testid', 'build-version-badge');
    versionBadge.style.cssText = 'position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));z-index:120;padding:5px 10px;border-radius:8px;background:rgba(10,16,26,0.84);border:1px solid rgba(255,255,255,0.22);color:#e2e8f0;font:700 10.5px/1.25 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0.02em;pointer-events:none;box-shadow:0 2px 10px rgba(0,0,0,0.35);';
    function refreshBuildBadge() {
      var animLabel;
      if (_animErrorMsg) {
        animLabel = 'Mixamo ERROR: ' + _animErrorMsg;
        versionBadge.style.background = 'rgba(153,27,27,0.94)';
        versionBadge.style.borderColor = '#fca5a5';
        versionBadge.style.color = '#fff';
      } else if (_pack && _pistolPack) {
        var rVer = _pack.version != null ? _pack.version : '?';
        var pVer = _pistolPack.version != null ? _pistolPack.version : '?';
        animLabel = 'Mixamo rifle v' + rVer + ' / pistol v' + pVer;
        versionBadge.style.background = 'rgba(10,16,26,0.84)';
        versionBadge.style.borderColor = 'rgba(52,211,153,0.45)';
        versionBadge.style.color = '#e2e8f0';
      } else {
        animLabel = 'Mixamo loading...';
        versionBadge.style.background = 'rgba(10,16,26,0.84)';
        versionBadge.style.borderColor = 'rgba(255,255,255,0.22)';
        versionBadge.style.color = '#e2e8f0';
      }
      versionBadge.textContent = _buildInfo.version + ' · ' + _buildInfo.buildDisplay + ' · ' + animLabel;
      if (!_zipBusy) {
        btnZip.textContent = 'DOWNLOAD ZIP (' + _buildInfo.version + ')';
      }
      btnZip.title = 'Download live full game ZIP: ' + _buildInfo.zipFilename;
    }
    _refreshBadgeCb = refreshBuildBadge;
    refreshBuildBadge();
    document.body.appendChild(versionBadge);
    loadBuildInfo().then(refreshBuildBadge);
    loadProjectOverrides();

    function applyDevUiVisibility(playing) {
      var showDev = !!devUiOn;
      btnMix.style.display = showDev ? '' : 'none';
      btnShots.style.display = showDev ? '' : 'none';
      btnVid.style.display = showDev ? '' : 'none';
      btnCam.style.display = (showDev && mixOn && playing) ? '' : 'none';
      btnDbg.style.display = (showDev && mixOn && playing) ? '' : 'none';
      btnWpn.style.display = (showDev && mixOn && playing) ? '' : 'none';
      btnTune.style.display = (mixOn && playing) ? '' : 'none';
      versionBadge.style.display = playing ? 'none' : '';
    }
    window.__SET_DEV_UI__ = function (on) {
      devUiOn = !!on;
      try { window.localStorage.setItem('pg_dev_ui', devUiOn ? '1' : '0'); } catch (_) {}
      var eng = getEng();
      applyDevUiVisibility(!!(eng && eng.phase === 'playing'));
    };

    applyDevUiVisibility(false);

    var dbgCanvas = document.createElement('canvas');
    dbgCanvas.id = 'mixamo-ik-debug-canvas';
    dbgCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:99990;display:none;';
    document.body.appendChild(dbgCanvas);

    function drawDebugOverlay(e, camera) {
      if (!dbgOn || !mixOn || !e || !e.player3pAnim || !e.player3pAnim._mixamoIkDebug) {
        dbgCanvas.style.display = 'none';
        return;
      }
      var T = window.__TASK_B_THREE__;
      if (!T || !camera) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var vw = window.innerWidth, vh = window.innerHeight;
      var cw = Math.round(vw * dpr), ch = Math.round(vh * dpr);
      if (dbgCanvas.width !== cw || dbgCanvas.height !== ch) {
        dbgCanvas.width = cw;
        dbgCanvas.height = ch;
      }
      dbgCanvas.style.display = 'block';
      var ctx = dbgCanvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      var d = e.player3pAnim._mixamoIkDebug;
      camera.updateMatrixWorld();
      var v = new T.Vector3();
      function proj(arr) {
        if (!arr) return null;
        v.set(arr[0], arr[1], arr[2]);
        v.applyMatrix4(camera.matrixWorldInverse);
        if (v.z >= -0.05) return null;
        v.applyMatrix4(camera.projectionMatrix);
        return { x: (v.x * 0.5 + 0.5) * vw, y: (-v.y * 0.5 + 0.5) * vh };
      }
      function line(a, b, col, lw, dash) {
        var pa = proj(a), pb = proj(b);
        if (!pa || !pb) return;
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = lw || 2.5;
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
        ctx.restore();
      }
      function dot(arr, col, r, label) {
        var p = proj(arr);
        if (!p) return;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r || 5, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#000';
        ctx.stroke();
        if (label) {
          ctx.font = '700 10px system-ui,sans-serif';
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(0,0,0,0.85)';
          ctx.strokeText(label, p.x + r + 3, p.y + 3);
          ctx.fillStyle = col;
          ctx.fillText(label, p.x + r + 3, p.y + 3);
        }
      }

      line(d.shR, d.elR, '#ff4d4d', 3);
      line(d.elR, d.hR, '#ff9999', 3);
      line(d.shL, d.elL, '#3b82f6', 3);
      line(d.elL, d.hL, '#93c5fd', 3);
      line(d.shR, d.poleR, '#facc15', 1.8, [4, 3]);
      line(d.shL, d.poleL, '#facc15', 1.8, [4, 3]);
      line(d.chest, d.weapon, '#fb923c', 1.5, [3, 3]);

      dot(d.chest, '#ffffff', 4.5, 'CH');
      dot(d.shR, '#ff4d4d', 4, 'shR');
      dot(d.shL, '#3b82f6', 4, 'shL');
      dot(d.elR, '#fca5a5', 4.5, 'elR');
      dot(d.elL, '#93c5fd', 4.5, 'elL');
      dot(d.poleR, '#facc15', 4.5, 'pR');
      dot(d.poleL, '#facc15', 4.5, 'pL');
      dot(d.tgtR, '#22d3ee', 5.5, 'tgtR');
      dot(d.tgtL, '#4ade80', 5.5, 'tgtL');
      dot(d.weapon, '#fb923c', 6, 'WPN');

      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillRect(10, vh - 46, 280, 36);
      ctx.font = '700 10px system-ui,sans-serif';
      ctx.fillStyle = '#22d3ee'; ctx.fillText('● tgtR', 16, vh - 31);
      ctx.fillStyle = '#4ade80'; ctx.fillText('● tgtL', 62, vh - 31);
      ctx.fillStyle = '#facc15'; ctx.fillText('● pole', 106, vh - 31);
      ctx.fillStyle = '#fb923c'; ctx.fillText('● WPN', 152, vh - 31);
      ctx.fillStyle = '#ffffff'; ctx.fillText('● CH', 202, vh - 31);
      ctx.fillStyle = '#ff6b6b'; ctx.fillText('— R arm', 16, vh - 16);
      ctx.fillStyle = '#60a5fa'; ctx.fillText('— L arm', 72, vh - 16);
      ctx.fillStyle = '#cbd5e1'; ctx.fillText(e.player3pAnim._mixamoActiveClip || '', 130, vh - 16);
    }
    window.__MIXAMO_DRAW_DBG__ = drawDebugOverlay;

    function getEng() { return window.__GAME_ENGINE__ || null; }

    function findWpnIdx(e) {
      if (!e) return 0;
      for (var i = 0; i < WPN_CYCLE.length; i++) {
        if (e.activeCatalogId === WPN_CYCLE[i].cat) return i;
      }
      if (e.activeWeapon === 'pistol') return 4;
      if (e.activeWeapon === 'shotgun') return 2;
      if (e.activeWeapon === 'sniper') return 3;
      return 0;
    }

    function syncWpnBtn() {
      var e = getEng();
      wpnIdx = findWpnIdx(e);
      btnWpn.textContent = 'WPN: ' + WPN_CYCLE[wpnIdx].label;
    }

    var _savedPrimary = undefined;

    function applyWpnSpec(spec) {
      var e = getEng();
      if (!e || !e.player3pAnim || !spec) return Promise.resolve(false);
      try {
        var tb = window.__TASK_B__;
        var ld = tb && tb.getLoadoutManager ? tb.getLoadoutManager() : null;
        if (ld) {
          if (_savedPrimary === undefined) _savedPrimary = ld.primary || null;
          if (spec.slot === 'primary') ld.primary = spec.cat;
          else ld.sidearm = spec.cat;
          ld.currentSlot = spec.slot;
        }
      } catch (_) {}
      if (!e.slotToCatalog) e.slotToCatalog = {};
      e.slotToCatalog[spec.active] = spec.cat;
      e.currentSlot = spec.slot;
      e.activeWeapon = spec.active;
      e.activeCatalogId = spec.cat;
      var p = null;
      if (e.selectCatalogWeapon) {
        p = e.selectCatalogWeapon(spec.cat, false, true);
      } else {
        if (e.player3pAnim.setCatalogWeapon) p = e.player3pAnim.setCatalogWeapon(spec.cat);
        if (e.player3pAnim.setWeapon) e.player3pAnim.setWeapon(spec.active, spec.cat);
      }
      if (e._apply3pWeaponVisibility) e._apply3pWeaponVisibility(spec.active);
      if (e.pushHudSnapshot) { try { e.pushHudSnapshot(); } catch (_) {} }
      syncWpnBtn();
      return p && p.then ? p.then(function () { return true; }) : Promise.resolve(true);
    }

    window.__MIXAMO_SET_WEAPON__ = function (idOrCat) {
      for (var i = 0; i < WPN_CYCLE.length; i++) {
        if (WPN_CYCLE[i].id === idOrCat || WPN_CYCLE[i].cat === idOrCat) {
          wpnIdx = i;
          return applyWpnSpec(WPN_CYCLE[i]);
        }
      }
      return Promise.resolve(false);
    };

    function hookCamOverride(e) {
      var T = window.__TASK_B_THREE__;
      if (!T || e._mixamoCamHooked || !e.renderer || !e.worldCamera || !e.worldScene) return;
      e._mixamoCamHooked = true;
      var origRender = e.renderer.render.bind(e.renderer);
      var _tgt = new T.Vector3();
      var _fwd = new T.Vector3();
      var _side = new T.Vector3();
      e.renderer.render = function (scene, camera) {
        var ov = e._mixamoCamOverride;
        if (ov && scene === e.worldScene && camera === e.worldCamera && e.player3pRig) {
          var savedPos = camera.position.clone();
          var savedQuat = camera.quaternion.clone();
          var savedFov = camera.fov;
          var p = e.player3pRig.position;
          var aimQ = (e.player3pAnim && e.player3pAnim._mixamoAimRootQ) ? e.player3pAnim._mixamoAimRootQ : e.player3pRig.quaternion;
          _fwd.set(0, 0, 1).applyQuaternion(aimQ);
          _side.set(1, 0, 0).applyQuaternion(aimQ);
          var isCrCam = !!(e.crouchDesired || (e.crouchBlend > 0.45) || (e.player3pAnim && e.player3pAnim._mixamoActiveClip && e.player3pAnim._mixamoActiveClip.indexOf('crouch') >= 0));
          var tgtY = isCrCam ? 0.62 : 0.90;
          var camY = isCrCam ? 0.72 : 0.98;
          var camDist = isCrCam ? 2.85 : 3.65;
          _tgt.set(p.x, p.y + tgtY, p.z);
          camera.fov = 38;
          camera.updateProjectionMatrix();
          if (ov === 'front') {
            camera.position.set(p.x + _fwd.x * camDist, p.y + camY, p.z + _fwd.z * camDist);
          } else if (ov === 'side') {
            camera.position.set(p.x + _side.x * camDist, p.y + camY, p.z + _side.z * camDist);
          } else if (ov === 'rear') {
            camera.position.set(p.x - _fwd.x * camDist, p.y + camY, p.z - _fwd.z * camDist);
          } else if (ov === 'back') {
            // Over-the-right-shoulder camera: character on LEFT third, weapon & right elbow clear, crosshair clear
            camera.position.set(p.x - _fwd.x * 2.05 - _side.x * 0.88, p.y + 1.82, p.z - _fwd.z * 2.05 - _side.z * 0.88);
            _tgt.set(p.x + _fwd.x * 2.20 - _side.x * 0.50, p.y + 1.24, p.z + _fwd.z * 2.20 - _side.z * 0.50);
          }
          camera.lookAt(_tgt);
          origRender(scene, camera);
          if (dbgOn) drawDebugOverlay(e, camera);
          camera.position.copy(savedPos);
          camera.quaternion.copy(savedQuat);
          camera.fov = savedFov;
          camera.updateProjectionMatrix();
          return;
        }
        origRender(scene, camera);
        if (scene === e.worldScene && camera === e.worldCamera) {
          if (dbgOn) drawDebugOverlay(e, camera);
          else dbgCanvas.style.display = 'none';
        }
      };
    }

    var _attaching = false;
    function setPreviewState(enable, passiveAttach) {
      var e = getEng();
      if (!e || !e.assetsReady || !e.player3pAnim) {
        if (enable) {
          btnMix.textContent = 'ANIMATIONS: WAIT';
          setTimeout(function () { setPreviewState(true, passiveAttach); }, 350);
        }
        return;
      }
      if (enable) {
        if (!passiveAttach) {
          if (e.phase !== 'playing' && e.startGame) {
            try { e.startGame(false); } catch (_) {}
          }
          if (e.settings && e.settings.cameraMode !== '3p') {
            if (e.toggleCameraMode) { e.toggleCameraMode(); }
            else { e.settings.cameraMode = '3p'; }
          }
          if (e.syncViewMode) e.syncViewMode(false);
          if (e.pushHudSnapshot) e.pushHudSnapshot();
        }
        if (_attaching) return;
        _attaching = true;
        if (!mixOn) btnMix.textContent = 'ANIMATIONS: ...';
        window.__MIXAMO_PREVIEW_ENABLE__(e.player3pAnim).then(function () {
          _attaching = false;
          mixOn = true;
          e.player3pAnim._mixamoPreviewEnabled = true;
          btnMix.textContent = 'ANIMATIONS: ON';
          btnMix.style.background = 'rgba(34,197,94,0.9)';
          var isPlaying = !!(e && e.phase === 'playing');
          applyDevUiVisibility(isPlaying);
          hookUpdateBotsCounter(e);
          attachAllBots(e, true);
          syncWpnBtn();
          hookCamOverride(e);
          updateAnimStatus(e);
        }).catch(function (err) {
          _attaching = false;
          btnMix.textContent = 'ANIMATIONS: ERR';
          btnMix.style.background = 'rgba(239,68,68,0.88)';
          showAnimError((err && err.message) ? err.message : 'Failed to enable Mixamo animation system');
          updateAnimStatus(e);
        });
      } else {
        mixOn = false;
        dbgOn = false;
        dbgCanvas.style.display = 'none';
        closeTuner();
        if (e.player3pAnim.setMixamoPreviewMode) e.player3pAnim.setMixamoPreviewMode(false);
        else e.player3pAnim._mixamoPreviewEnabled = false;
        attachAllBots(e, false);
        updateAnimStatus(e);
        e._mixamoCamOverride = null;
        try {
          var tbR = window.__TASK_B__;
          var ldR = tbR && tbR.getLoadoutManager ? tbR.getLoadoutManager() : null;
          if (ldR && _savedPrimary !== undefined) {
            ldR.primary = _savedPrimary;
            _savedPrimary = undefined;
            if (!ldR.primary && e.selectCatalogWeapon) e.selectCatalogWeapon('pst_std', false, false);
          }
        } catch (_) {}
        btnMix.textContent = 'ANIMATIONS: OFF';
        btnMix.style.background = 'rgba(71,85,105,0.9)';
        btnCam.textContent = 'CAM: GAME';
        btnDbg.textContent = 'DBG: OFF';
        btnDbg.style.background = 'rgba(71,85,105,0.85)';
        camIdx = 0;
        applyDevUiVisibility(false);
      }
    }

    btnMix.onclick = function () { setPreviewState(!mixOn, false); };

    btnWpn.onclick = function () {
      wpnIdx = (wpnIdx + 1) % WPN_CYCLE.length;
      applyWpnSpec(WPN_CYCLE[wpnIdx]);
    };

    var camModes = ['game', 'front', 'side', 'rear', 'back'];
    var camIdx = 0;
    function setCamMode(cm) {
      var e = getEng();
      if (!e) return;
      var idx = camModes.indexOf(cm);
      camIdx = idx >= 0 ? idx : 0;
      btnCam.textContent = 'CAM: ' + camModes[camIdx].toUpperCase();
      if (camModes[camIdx] === 'game') {
        e._mixamoCamOverride = null;
        if (e.settings) e.settings.cameraMode = '3p';
      } else {
        e._mixamoCamOverride = camModes[camIdx];
      }
    }
    btnCam.onclick = function () {
      camIdx = (camIdx + 1) % camModes.length;
      setCamMode(camModes[camIdx]);
    };

    // === Mobile-Friendly Pose Tuner Drawer ===
    var tunerEl = null;
    var tunerTab = 'hip';
    var tunerBoundKey = null;
    var tunerValueEls = {};
    var tunerStatusEl = null;
    var tunerStateLabelEl = null;

    function closeTuner() {
      if (tunerEl) { tunerEl.remove(); tunerEl = null; }
      _liveDraftKey = null;
      _liveDraftOverride = null;
      _tunerStateChangedCb = null;
      btnTune.style.background = 'rgba(13,148,136,0.92)';
    }

    function getCurrentStateKey() {
      var e = getEng();
      if (e && e.player3pAnim && e.player3pAnim._mixamoStateKey) return e.player3pAnim._mixamoStateKey;
      var isP = e && e.activeWeapon === 'pistol';
      var isC = e && (e.crouchDesired || e.crouchBlend > 0.45);
      return (isP ? 'pistol:' : 'rifle:') + (isC ? 'crouch_idle' : 'idle');
    }

    function getDraftValue(path) {
      if (!_liveDraftOverride) return 0;
      if (path === 'hipYaw') return _liveDraftOverride.hipYaw;
      var parts = path.split('.');
      return _liveDraftOverride[parts[0]][parts[1]];
    }
    function setDraftValue(path, v) {
      if (!_liveDraftOverride) return;
      if (path === 'hipYaw') _liveDraftOverride.hipYaw = v;
      else {
        var parts = path.split('.');
        _liveDraftOverride[parts[0]][parts[1]] = v;
      }
    }

    function makeSliderRow(parent, label, path, min, max, step, unit) {
      var row = document.createElement('div');
      row.style.cssText = 'display:grid;grid-template-columns:86px 1fr 48px;align-items:center;gap:8px;padding:3px 0;';
      var lbl = document.createElement('span');
      lbl.textContent = label;
      lbl.style.cssText = 'font:700 11px/1.1 system-ui,sans-serif;color:#e2e8f0;white-space:nowrap;';
      var inp = document.createElement('input');
      inp.type = 'range';
      inp.min = String(min);
      inp.max = String(max);
      inp.step = String(step);
      var val = getDraftValue(path);
      inp.value = String(val);
      inp.setAttribute('data-pose-path', path);
      inp.style.cssText = 'width:100%;height:26px;accent-color:#14b8a6;cursor:pointer;touch-action:none;';
      var ro = document.createElement('span');
      ro.style.cssText = 'font:700 11px/1 monospace;color:#5eead4;text-align:right;';
      ro.textContent = (unit === '°' ? Math.round(val) : (val * 100).toFixed(1)) + unit;
      inp.oninput = function () {
        var nv = parseFloat(inp.value) || 0;
        setDraftValue(path, nv);
        ro.textContent = (unit === '°' ? Math.round(nv) : (nv * 100).toFixed(1)) + unit;
      };
      tunerValueEls[path] = { inp: inp, ro: ro, unit: unit };
      row.appendChild(lbl);
      row.appendChild(inp);
      row.appendChild(ro);
      parent.appendChild(row);
    }

    function renderTunerBody(body) {
      body.innerHTML = '';
      tunerValueEls = {};
      if (tunerTab === 'hip') {
        makeSliderRow(body, 'HIP YAW', 'hipYaw', -35, 35, 1, '°');
        makeSliderRow(body, 'KNEE L X', 'kneeL.x', -0.25, 0.25, 0.005, 'cm');
        makeSliderRow(body, 'KNEE L Y', 'kneeL.y', -0.25, 0.25, 0.005, 'cm');
        makeSliderRow(body, 'KNEE L Z', 'kneeL.z', -0.25, 0.25, 0.005, 'cm');
        makeSliderRow(body, 'KNEE R X', 'kneeR.x', -0.25, 0.25, 0.005, 'cm');
        makeSliderRow(body, 'KNEE R Y', 'kneeR.y', -0.25, 0.25, 0.005, 'cm');
        makeSliderRow(body, 'KNEE R Z', 'kneeR.z', -0.25, 0.25, 0.005, 'cm');
      } else {
        var k = tunerTab === 'footL' ? 'footL' : 'footR';
        var tag = tunerTab === 'footL' ? 'L' : 'R';
        makeSliderRow(body, 'FOOT ' + tag + ' POS X', k + '.x', -0.25, 0.25, 0.005, 'cm');
        makeSliderRow(body, 'FOOT ' + tag + ' POS Y', k + '.y', -0.20, 0.25, 0.005, 'cm');
        makeSliderRow(body, 'FOOT ' + tag + ' POS Z', k + '.z', -0.30, 0.30, 0.005, 'cm');
        makeSliderRow(body, 'FOOT ' + tag + ' PITCH', k + '.rx', -60, 60, 1, '°');
        makeSliderRow(body, 'FOOT ' + tag + ' YAW', k + '.ry', -45, 45, 1, '°');
        makeSliderRow(body, 'FOOT ' + tag + ' ROLL', k + '.rz', -35, 35, 1, '°');
      }
    }

    function bindTunerToKey(key, body) {
      tunerBoundKey = key;
      _liveDraftKey = key;
      _liveDraftOverride = _savedOverrides[key] ? cloneOverride(_savedOverrides[key]) : emptyOverride();
      if (tunerStateLabelEl) {
        tunerStateLabelEl.textContent = key + (_savedOverrides[key] ? ' ★' : '');
      }
      if (body) renderTunerBody(body);
    }

    function showCopyModal(jsonText) {
      var old = document.getElementById('mixamo-copy-modal');
      if (old) old.remove();
      var ov = document.createElement('div');
      ov.id = 'mixamo-copy-modal';
      ov.style.cssText = 'position:fixed;inset:0;z-index:100005;background:rgba(0,0,0,0.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;';
      var lbl = document.createElement('div');
      lbl.textContent = 'COPY SAVED POSE OVERRIDES JSON';
      lbl.style.cssText = 'font:700 12px/1 system-ui,sans-serif;color:#5eead4;';
      var ta = document.createElement('textarea');
      ta.readOnly = true;
      ta.value = jsonText;
      ta.style.cssText = 'width:100%;max-width:520px;height:180px;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:8px;font:11px/1.35 monospace;';
      var cls = makeBtn('CLOSE', 'rgba(239,68,68,0.92)');
      cls.style.padding = '8px 18px';
      cls.onclick = function () { ov.remove(); };
      ov.appendChild(lbl);
      ov.appendChild(ta);
      ov.appendChild(cls);
      document.body.appendChild(ov);
      ta.select();
    }

    function openTuner() {
      if (tunerEl) { closeTuner(); return; }
      var e = getEng();
      if (!e || !mixOn) return;
      btnTune.style.background = 'rgba(20,184,166,1)';

      tunerEl = document.createElement('div');
      tunerEl.id = 'mixamo-pose-tuner';
      tunerEl.style.cssText = 'position:fixed;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(96vw,460px);max-height:48vh;z-index:100002;background:rgba(10,16,26,0.93);backdrop-filter:blur(8px);border:1px solid rgba(94,234,212,0.45);border-radius:14px;padding:10px 12px;color:#fff;box-sizing:border-box;display:flex;flex-direction:column;gap:7px;box-shadow:0 8px 28px rgba(0,0,0,0.6);pointer-events:auto;';

      // Row 1: State badge + quick controls
      var hdr = document.createElement('div');
      hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:4px;flex-wrap:wrap;';
      tunerStateLabelEl = document.createElement('span');
      tunerStateLabelEl.style.cssText = 'font:700 11px/1 monospace;color:#5eead4;background:rgba(15,118,110,0.35);padding:4px 7px;border-radius:6px;';
      var quickWrap = document.createElement('div');
      quickWrap.style.cssText = 'display:flex;gap:3px;align-items:center;';
      var bCr = makeBtn('CROUCH', 'rgba(71,85,105,0.9)');
      bCr.onclick = function () {
        var eng = getEng();
        if (eng && eng.toggleCrouch) eng.toggleCrouch();
        else if (eng) eng.crouchDesired = !eng.crouchDesired;
      };
      var bF = makeBtn('F', 'rgba(51,65,85,0.9)'); bF.onclick = function () { setCamMode('front'); };
      var bS = makeBtn('S', 'rgba(51,65,85,0.9)'); bS.onclick = function () { setCamMode('side'); };
      var bR = makeBtn('B', 'rgba(51,65,85,0.9)'); bR.onclick = function () { setCamMode('rear'); };
      var bClose = makeBtn('✕', 'rgba(239,68,68,0.88)'); bClose.onclick = closeTuner;
      quickWrap.appendChild(bCr);
      quickWrap.appendChild(bF);
      quickWrap.appendChild(bS);
      quickWrap.appendChild(bR);
      quickWrap.appendChild(bClose);
      hdr.appendChild(tunerStateLabelEl);
      hdr.appendChild(quickWrap);
      tunerEl.appendChild(hdr);

      // Row 2: Tabs (Hip & Knees | Foot L | Foot R)
      var tabs = document.createElement('div');
      tabs.style.cssText = 'display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;';
      var tabBtns = {};
      var body = document.createElement('div');
      body.style.cssText = 'overflow-y:auto;-webkit-overflow-scrolling:touch;padding-right:2px;flex:1;min-height:92px;';
      function selectTab(tid) {
        tunerTab = tid;
        ['hip', 'footL', 'footR'].forEach(function (t) {
          tabBtns[t].style.background = (t === tid) ? 'rgba(20,184,166,0.95)' : 'rgba(51,65,85,0.85)';
        });
        renderTunerBody(body);
      }
      [['hip', 'HIP & KNEE'], ['footL', 'FOOT L'], ['footR', 'FOOT R']].forEach(function (pair) {
        var tb = makeBtn(pair[1], 'rgba(51,65,85,0.85)');
        tb.style.borderRadius = '8px';
        tb.style.padding = '7px 4px';
        tb.style.fontSize = '10.5px';
        tb.onclick = function () { selectTab(pair[0]); };
        tabBtns[pair[0]] = tb;
        tabs.appendChild(tb);
      });
      tunerEl.appendChild(tabs);
      tunerEl.appendChild(body);

      // Row 3: Save / Reset / Copy JSON
      var foot = document.createElement('div');
      foot.style.cssText = 'display:flex;align-items:center;gap:6px;';
      var bSave = makeBtn('SAVE STATE', 'rgba(34,197,94,0.92)');
      bSave.style.flex = '1'; bSave.style.padding = '8px'; bSave.style.fontSize = '11px'; bSave.style.borderRadius = '8px';
      bSave.onclick = function () {
        if (!tunerBoundKey || !_liveDraftOverride) return;
        _savedOverrides[tunerBoundKey] = cloneOverride(_liveDraftOverride);
        persistSavedOverrides(_savedOverrides);
        syncOverridesToServer(_savedOverrides).then(function (ok) {
          if (tunerStatusEl) {
            tunerStatusEl.textContent = ok ? ('Saved ' + tunerBoundKey + ' (file + browser)') : ('Saved ' + tunerBoundKey);
            tunerStatusEl.style.color = '#4ade80';
          }
        });
        tunerStateLabelEl.textContent = tunerBoundKey + ' ★';
        tunerStatusEl.textContent = 'Saving ' + tunerBoundKey + '...';
        tunerStatusEl.style.color = '#4ade80';
        setTimeout(function () { if (tunerStatusEl) tunerStatusEl.textContent = ''; }, 2400);
      };
      var bReset = makeBtn('RESET', 'rgba(100,116,139,0.92)');
      bReset.style.padding = '8px 12px'; bReset.style.fontSize = '11px'; bReset.style.borderRadius = '8px';
      bReset.onclick = function () {
        if (!tunerBoundKey) return;
        delete _savedOverrides[tunerBoundKey];
        persistSavedOverrides(_savedOverrides);
        syncOverridesToServer(_savedOverrides);
        bindTunerToKey(tunerBoundKey, body);
        tunerStatusEl.textContent = 'Reset!';
        tunerStatusEl.style.color = '#fbbf24';
        setTimeout(function () { if (tunerStatusEl) tunerStatusEl.textContent = ''; }, 1800);
      };
      var bCopy = makeBtn('COPY', 'rgba(59,130,246,0.9)');
      bCopy.style.padding = '8px 12px'; bCopy.style.fontSize = '11px'; bCopy.style.borderRadius = '8px';
      bCopy.onclick = function () {
        var json = JSON.stringify(_savedOverrides, null, 2);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(json).then(function () {
            if (tunerStatusEl) { tunerStatusEl.textContent = 'Copied!'; tunerStatusEl.style.color = '#60a5fa'; }
            setTimeout(function () { if (tunerStatusEl) tunerStatusEl.textContent = ''; }, 1800);
          }).catch(function () { showCopyModal(json); });
        } else {
          showCopyModal(json);
        }
      };
      foot.appendChild(bSave);
      foot.appendChild(bReset);
      foot.appendChild(bCopy);
      tunerEl.appendChild(foot);

      tunerStatusEl = document.createElement('div');
      tunerStatusEl.style.cssText = 'font:700 10px/1 system-ui,sans-serif;min-height:11px;text-align:center;color:#94a3b8;';
      tunerEl.appendChild(tunerStatusEl);

      document.body.appendChild(tunerEl);
      bindTunerToKey(getCurrentStateKey(), body);
      selectTab(tunerTab);

      _tunerStateChangedCb = function (newKey) {
        if (tunerEl && newKey !== tunerBoundKey) {
          bindTunerToKey(newKey, body);
        }
      };
    }

    btnTune.onclick = openTuner;
    window.__MIXAMO_OPEN_TUNER__ = function () { if (!tunerEl) openTuner(); };

    btnDbg.onclick = function () {
      dbgOn = !dbgOn;
      btnDbg.textContent = dbgOn ? 'DBG: ON' : 'DBG: OFF';
      btnDbg.style.background = dbgOn ? 'rgba(14,165,233,0.92)' : 'rgba(71,85,105,0.85)';
      if (!dbgOn) dbgCanvas.style.display = 'none';
    };

    btnShots.onclick = function () {
      var existing = document.getElementById('mixamo-shots-modal');
      if (existing) { existing.remove(); return; }
      var ov = document.createElement('div');
      ov.id = 'mixamo-shots-modal';
      ov.style.cssText = 'position:fixed;inset:0;z-index:100001;background:rgba(8,12,20,0.96);display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px;overflow-y:auto;-webkit-overflow-scrolling:touch;';
      var top = document.createElement('div');
      top.style.cssText = 'position:sticky;top:0;width:100%;max-width:1100px;display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:10px;background:rgba(15,23,42,0.96);border:1px solid rgba(255,255,255,0.2);z-index:2;';
      var ttl = document.createElement('span');
      ttl.textContent = 'v15 CROUCH KNEEL + v14 IDLE + v12 SHOTS';
      ttl.style.cssText = 'font:700 12px/1 system-ui,sans-serif;color:#fff;';
      var closeBtn = makeBtn('CLOSE', 'rgba(239,68,68,0.92)');
      closeBtn.style.padding = '8px 14px';
      closeBtn.style.fontSize = '11px';
      closeBtn.onclick = function () { ov.remove(); };
      top.appendChild(ttl);
      top.appendChild(closeBtn);
      ov.appendChild(top);
      SHOT_ITEMS.forEach(function (it) {
        var card = document.createElement('div');
        card.style.cssText = 'width:100%;max-width:1100px;background:#0f172a;border:1px solid rgba(255,255,255,0.16);border-radius:10px;padding:8px;box-sizing:border-box;';
        var cap = document.createElement('div');
        cap.textContent = it.label;
        cap.style.cssText = 'font:700 12px/1.4 system-ui,sans-serif;color:#38bdf8;margin-bottom:6px;';
        var img = document.createElement('img');
        img.src = it.url;
        img.alt = it.label;
        img.style.cssText = 'width:100%;height:auto;display:block;border-radius:6px;';
        card.appendChild(cap);
        card.appendChild(img);
        ov.appendChild(card);
      });
      document.body.appendChild(ov);
    };

    btnVid.onclick = function () {
      var existing = document.getElementById('mixamo-video-modal');
      if (existing) { existing.remove(); return; }
      var ov = document.createElement('div');
      ov.id = 'mixamo-video-modal';
      ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,0.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;';
      var vid = document.createElement('video');
      vid.src = VIDEO_URL;
      vid.controls = true;
      vid.playsInline = true;
      vid.setAttribute('playsinline', '');
      vid.setAttribute('webkit-playsinline', '');
      vid.autoplay = true;
      vid.loop = true;
      vid.muted = true;
      vid.style.cssText = 'width:100%;max-width:1080px;max-height:76vh;border-radius:10px;background:#000;';
      var closeBtn = makeBtn('CLOSE VIDEO', 'rgba(239,68,68,0.9)');
      closeBtn.style.padding = '10px 20px';
      closeBtn.style.fontSize = '13px';
      closeBtn.onclick = function () { ov.remove(); };
      ov.appendChild(vid);
      ov.appendChild(closeBtn);
      document.body.appendChild(ov);
    };

    _retryAttachCb = function () { setPreviewState(true, true); };

    function updateAnimStatus(e) {
      var botsTotal = (e && e.bots) ? e.bots.length : 0;
      var botsActive = 0;
      if (e && e.bots) {
        for (var i = 0; i < e.bots.length; i++) {
          var ba = e.bots[i] && e.bots[i].anim;
          if (ba && ba._mixamoPreviewEnabled && ba._mixamoBotWrapped) botsActive++;
        }
      }
      var playerActive = !!(e && e.player3pAnim && e.player3pAnim._mixamoPreviewEnabled);
      window.__ANIM_STATUS__.playerActive = playerActive;
      window.__ANIM_STATUS__.botsActive = botsActive;
      window.__ANIM_STATUS__.botsTotal = botsTotal;
      window.__ANIM_STATUS__.active = !!(mixOn && _pack && _pistolPack && playerActive);
      if (window.__ANIM_STATUS__.active && !_animErrorMsg) window.__ANIM_STATUS__.system = 'mixamo';
    }

    function syncBarPos() {
      var e = getEng();
      var playing = !!(e && e.phase === 'playing');
      bar.style.top = playing ? 'max(62px,calc(env(safe-area-inset-top) + 56px))' : 'max(12px,env(safe-area-inset-top))';
      applyDevUiVisibility(playing);
      if (!mixOn && !_packPermanentFail && !_attaching && e && e.assetsReady && e.player3pAnim) {
        setPreviewState(true, true);
      } else if (mixOn) {
        if (playing) syncWpnBtn();
        if (e && e.assetsReady) {
          if (e.player3pAnim && !e.player3pAnim._mixamoPreviewEnabled) {
            setPreviewState(true, true);
          } else if (e.bots && e.bots.length && _pack) {
            // Re-attach if bots were re-spawned (e.g. new match/restart)
            var needsBotAttach = false;
            for (var bi = 0; bi < e.bots.length; bi++) {
              var ba = e.bots[bi] && e.bots[bi].anim;
              if (ba && (!ba._mixamoPreviewEnabled || !ba._mixamoBotWrapped)) {
                needsBotAttach = true;
                break;
              }
            }
            if (needsBotAttach) {
              hookUpdateBotsCounter(e);
              attachAllBots(e, true);
            }
          }
        }
      }
      updateAnimStatus(e);
    }
    syncBarPos();
    setInterval(syncBarPos, 350);

    function isValidZipBytes(u8) {
      return u8 && u8.length >= 4 && u8[0] === 0x50 && u8[1] === 0x4b && u8[2] === 0x03 && u8[3] === 0x04;
    }

    function showZipFallbackModal(fullUrl, reason, filename) {
      var old = document.getElementById('mixamo-zip-modal');
      if (old) old.remove();
      var ov = document.createElement('div');
      ov.id = 'mixamo-zip-modal';
      ov.style.cssText = 'position:fixed;inset:0;z-index:100006;background:rgba(8,12,20,0.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:18px;text-align:center;';
      var h = document.createElement('div');
      h.textContent = 'LIVE FULL GAME ZIP — ' + _buildInfo.version + ' (' + _buildInfo.buildDisplay + ')';
      h.style.cssText = 'font:700 14px/1.2 system-ui,sans-serif;color:#34d399;';
      var msg = document.createElement('div');
      msg.textContent = reason + ' — Tap below to download directly or copy the URL into Chrome/Safari.';
      msg.style.cssText = 'font:500 12px/1.4 system-ui,sans-serif;color:#e2e8f0;max-width:440px;';
      var a = document.createElement('a');
      a.href = fullUrl;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute('download', filename || _buildInfo.zipFilename);
      a.textContent = 'OPEN DIRECT ZIP LINK';
      a.style.cssText = 'background:rgba(16,185,129,0.96);color:#fff;text-decoration:none;font:700 12px/1 system-ui,sans-serif;padding:12px 18px;border-radius:10px;';
      var copyB = makeBtn('COPY URL', 'rgba(59,130,246,0.94)');
      copyB.style.padding = '10px 16px';
      copyB.style.fontSize = '12px';
      copyB.onclick = function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(fullUrl).then(function () { copyB.textContent = 'COPIED ✓'; }).catch(function () {});
        }
      };
      var cls = makeBtn('CLOSE', 'rgba(239,68,68,0.92)');
      cls.style.padding = '9px 18px';
      cls.onclick = function () { ov.remove(); };
      ov.appendChild(h);
      ov.appendChild(msg);
      ov.appendChild(a);
      ov.appendChild(copyB);
      ov.appendChild(cls);
      document.body.appendChild(ov);
    }

    function downloadLiveZipChunked() {
      var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
      // 1. Push any browser-saved slider overrides into project pose_overrides.json before building the ZIP
      return syncOverridesToServer(_savedOverrides)
        .then(function () {
          // 2. Request a brand-new live ZIP built right now from current project files
          btnZip.textContent = 'ZIP BUILD...';
          return fetch('./api/download-zip/prepare', { method: 'POST', cache: 'no-store' });
        })
        .then(function (prepRes) {
          if (!prepRes.ok) throw new Error('Prepare HTTP ' + prepRes.status);
          return prepRes.json();
        })
        .then(function (meta) {
          if (!meta || !meta.ok || !meta.id || !meta.bytes || meta.bytes < 1000000) {
            throw new Error('Invalid live ZIP metadata');
          }
          var total = meta.bytes;
          var filename = meta.filename || _buildInfo.zipFilename;
          var chunkUrl = './api/download-zip/chunk/' + encodeURIComponent(meta.id);
          var CHUNK = 2 * 1024 * 1024;
          var parts = [];
          var offset = 0;

          function nextChunk() {
            if (offset >= total) {
              var zipBlob = new Blob(parts, { type: 'application/zip' });
              if (zipBlob.size < 1000000) throw new Error('ZIP unexpectedly small: ' + zipBlob.size);
              var blobUrl = URL.createObjectURL(zipBlob);
              var a = document.createElement('a');
              a.href = blobUrl;
              a.download = filename;
              a.style.display = 'none';
              document.body.appendChild(a);
              a.click();
              setTimeout(function () { a.remove(); URL.revokeObjectURL(blobUrl); }, 5000);
              return { bytes: zipBlob.size, filename: filename, fileCount: meta.fileCount };
            }
            var end = Math.min(total - 1, offset + CHUNK - 1);
            btnZip.textContent = 'ZIP ' + Math.round((offset / total) * 100) + '%';
            return fetch(chunkUrl, { headers: { Range: 'bytes=' + offset + '-' + end }, cache: 'no-store' })
              .then(function (res) {
                if (res.status === 429) {
                  return sleep(1000).then(function () {
                    return fetch(chunkUrl, { headers: { Range: 'bytes=' + offset + '-' + end }, cache: 'no-store' });
                  });
                }
                return res;
              })
              .then(function (res) {
                if (res.status !== 206 && res.status !== 200) throw new Error('Chunk HTTP ' + res.status);
                return res.arrayBuffer();
              })
              .then(function (buf) {
                if (offset === 0 && !isValidZipBytes(new Uint8Array(buf))) {
                  throw new Error('Response is not a valid ZIP (got HTML/other)');
                }
                parts.push(buf);
                offset = end + 1;
                return sleep(120).then(nextChunk);
              });
          }
          return nextChunk();
        });
    }

    var _zipBusy = false;
    btnZip.onclick = function () {
      if (_zipBusy) return;
      _zipBusy = true;
      btnZip.textContent = 'ZIP BUILD...';
      btnZip.style.background = 'rgba(5,150,105,0.92)';
      downloadLiveZipChunked()
        .then(function (res) {
          var mb = (res.bytes / (1024 * 1024)).toFixed(2);
          btnZip.textContent = 'ZIP ✓ ' + mb + 'MB';
          btnZip.style.background = 'rgba(34,197,94,0.96)';
          _zipBusy = false;
          setTimeout(function () {
            btnZip.textContent = 'DOWNLOAD ZIP (' + _buildInfo.version + ')';
            btnZip.style.background = 'rgba(16,185,129,0.96)';
          }, 4000);
        })
        .catch(function (err) {
          btnZip.textContent = 'DOWNLOAD ZIP (' + _buildInfo.version + ')';
          btnZip.style.background = 'rgba(16,185,129,0.96)';
          _zipBusy = false;
          var directUrl = new URL('./api/download-zip', window.location.href).href;
          showZipFallbackModal(directUrl, err && err.message ? err.message : 'Download blocked by preview sandbox', _buildInfo.zipFilename);
        });
    };

    bar.appendChild(btnMix);
    bar.appendChild(btnWpn);
    bar.appendChild(btnCam);
    bar.appendChild(btnTune);
    bar.appendChild(btnDbg);
    bar.appendChild(btnShots);
    bar.appendChild(btnVid);
    bar.appendChild(btnZip);
    document.body.appendChild(bar);

    if (autoOn) {
      setPreviewState(true, !forceEnter3p);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountPreviewBar);
  } else {
    mountPreviewBar();
  }
})();
