import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Evaluate weapon-animations-runtime.js in globalThis scope for deterministic logic checks
const code = fs.readFileSync(new URL('./weapon-animations-runtime.js', import.meta.url), 'utf8');
new Function(code)();
const wa = globalThis.__WEAPON_ANIM__;

const ALL_21_CATALOG_IDS = [
  'pst_std', 'pst_classic', 'pst_match', 'pst_heavy',
  'rev_mk1', 'rev_frontier', 'rev_cannon',
  'smg_2', 'smg_3',
  'ar_2', 'ar_4', 'ar_x', 'bullpup_1',
  'sg_pump', 'sg_hunter', 'sg_tactical', 'sg_sawed',
  'sn_1', 'sn_3', 'sn_4', 'sn_5'
];

function assertFiniteSample(s, label) {
  assert.ok(s && typeof s === 'object', `${label} missing sample`);
  for (const k of ['x', 'y', 'z']) {
    assert.ok(Number.isFinite(s.weaponPosOffset[k]), `${label} weaponPosOffset.${k} non-finite`);
    assert.ok(Number.isFinite(s.weaponRotOffsetRad[k]), `${label} weaponRotOffsetRad.${k} non-finite`);
    assert.ok(Number.isFinite(s.magOffsetM[k]), `${label} magOffsetM.${k} non-finite`);
  }
  for (const k of ['chargePull', 'boltLiftNorm', 'cylSwingNorm', 'barrelBreakNorm', 'leverTurnNorm', 'pumpPullNorm', 'hammerCockNorm', 'leftHandBlend', 'rightHandBlend']) {
    if (k in s) assert.ok(Number.isFinite(s[k]), `${label} ${k} non-finite`);
  }
  assert.ok(s.weaponPosOffset.z <= 0.045, `${label} weaponPosOffset.z (${s.weaponPosOffset.z}) too close to camera`);
}

test('All 21 firearms have valid split specs and profile resolution', () => {
  for (const id of ALL_21_CATALOG_IDS) {
    const sp = wa.resolveSplitSpec(id);
    assert.ok(sp, `Missing split spec for ${id}`);
    assert.ok(Array.isArray(sp.magDropRaw) && sp.magDropRaw.length === 3);
    assert.ok(Array.isArray(sp.magGripRaw) && sp.magGripRaw.length === 3);
    assert.ok(Array.isArray(sp.boltGripRaw) && sp.boltGripRaw.length === 3);
    assert.ok(Number.isFinite(sp.scaleFac) && sp.scaleFac > 0);
  }
  assert.equal(wa.resolveReloadProfile('shotgun', 'shotgun', 'shotgun', 'sg_sawed'), 'shotgun_break');
  assert.equal(wa.resolveReloadProfile('shotgun', 'shotgun', 'shotgun', 'sg_pump'), 'shotgun');
  assert.equal(wa.resolveReloadProfile('pistol', 'revolver', 'revolver', 'rev_frontier'), 'revolver');
  assert.equal(wa.resolveReloadProfile('ar', 'bullpup', 'bullpup', 'bullpup_1'), 'bullpup');
});

test('AK tactical reload has holds, mag rock-and-lock, staggered fingers, and clean rest endpoints', () => {
  const s0 = wa.sampleReloadAr2(0, false);
  const s1 = wa.sampleReloadAr2(1, false);
  assert.equal(s0.active, false);
  assert.equal(s1.active, false);

  const sHoldClearA = wa.sampleReloadAr2(0.32, false);
  const sHoldClearB = wa.sampleReloadAr2(0.35, false);
  assert.equal(sHoldClearA.stage, 'holdClear');
  assert.equal(sHoldClearA.magLocalRotY, sHoldClearB.magLocalRotY);
  assert.ok(sHoldClearA.magLocalRotY < -0.3, 'AK mag rocks forward/down around top-front lug');

  const sHoldSeat = wa.sampleReloadAr2(0.81, false);
  assert.equal(sHoldSeat.stage, 'holdSeat');
  assert.equal(sHoldSeat.magAttach, 'weapon');

  const sRecover = wa.sampleReloadAr2(0.95, false);
  assert.equal(sRecover.stage, 'recover');
  assert.equal(sRecover.leftFingerMode, 'open');
  assert.ok(sRecover.leftFingerCloseT > 0 && sRecover.leftFingerCloseT < 1);
});

test('Pistol, revolver, SMG, AR-X, bullpup, pump shotgun, break-action sawed-off, and sniper reloads animate cleanly', () => {
  const cases = [
    ['pistol', 'pistol', 'pst_std', 1],
    ['pistol', 'revolver', 'rev_mk1', 1],
    ['pistol', 'revolver', 'rev_frontier', 1],
    ['ar', 'smg', 'smg_2', 1],
    ['ar', 'ar', 'ar_x', 1],
    ['ar', 'ar', 'ar_4', 1],
    ['ar', 'bullpup', 'bullpup_1', 1],
    ['shotgun', 'shotgun', 'sg_pump', 4],
    ['shotgun', 'shotgun_break', 'sg_sawed', 1],
    ['sniper', 'sniper', 'sn_1', 1],
    ['sniper', 'sniper', 'sn_3', 1]
  ];
  for (const [slot, prof, cid, shells] of cases) {
    for (const empty of [false, true]) {
      let maxCyl = 0, maxBreak = 0, maxPump = 0, maxLift = 0, maxCharge = 0, maxRight = 0, sawHold = false;
      for (let i = 1; i < 100; i++) {
        const s = wa.sampleReload(slot, i / 100, shells, prof, empty, cid);
        assert.equal(s.active, true);
        assertFiniteSample(s, `${cid}:${empty ? 'empty' : 'tac'}@${i}`);
        maxCyl = Math.max(maxCyl, s.cylSwingNorm || 0);
        maxBreak = Math.max(maxBreak, s.barrelBreakNorm || 0);
        maxPump = Math.max(maxPump, s.pumpPullNorm || 0);
        maxLift = Math.max(maxLift, s.boltLiftNorm || 0);
        maxCharge = Math.max(maxCharge, s.chargePull || 0);
        maxRight = Math.max(maxRight, s.rightHandBlend || 0);
        if (String(s.stage).startsWith('hold')) sawHold = true;
      }
      if (prof === 'revolver') assert.ok(maxCyl > 0.9, `${cid} must swing cylinder open`);
      if (prof === 'shotgun_break') assert.ok(maxBreak > 0.9, `${cid} must hinge barrels open`);
      if (prof === 'shotgun' && empty) assert.ok(maxPump > 0.8, `${cid} empty must rack pump`);
      if (prof === 'sniper' && empty) {
        assert.ok(maxLift > 0.9, `${cid} empty must lift bolt handle`);
        assert.ok(maxRight > 0.9, `${cid} empty must drive right-hand bolt IK`);
      }
      if (empty && prof !== 'revolver' && prof !== 'shotgun_break') {
        assert.ok(maxCharge > 0.8, `${cid} empty must cycle action`);
      }
      assert.ok(sawHold, `${cid} must preserve short holds between fast moves`);
      assert.equal(wa.sampleReload(slot, 0, shells, prof, empty, cid).active, false);
      assert.equal(wa.sampleReload(slot, 1, shells, prof, empty, cid).active, false);

      let maxRf = 0;
      let maxStepCm = 0;
      let prev = null;
      for (let i = 1; i < 100; i++) {
        const s = wa.sampleReload(slot, i / 100, shells, prof, empty, cid);
        maxRf = Math.max(maxRf, Math.abs(s.rightFingerShift || 0));
        if (prev) {
          const dp = Math.hypot(
            s.weaponPosOffset.x - prev.weaponPosOffset.x,
            s.weaponPosOffset.y - prev.weaponPosOffset.y,
            s.weaponPosOffset.z - prev.weaponPosOffset.z
          );
          maxStepCm = Math.max(maxStepCm, dp * 100);
        }
        prev = s;
      }
      assert.ok(maxRf > 0.1, `${cid} reload must drive subtle firing-hand grip flex`);
      assert.ok(maxStepCm <= 6, `${cid} reload max step (${maxStepCm.toFixed(2)} cm) must stay <= 6 cm`);
    }
  }
});

test('Inspect showcases mechanics across every weapon class with aaa-gun-skills motion gates', () => {
  const FPS = 30;
  const DUR = 4.2;
  const N = Math.round(DUR * FPS);
  const inspectCases = [
    ['ar', 'ar_2', 'chargePull'],
    ['pistol', 'pst_std', 'chargePull'],
    ['revolver', 'rev_cannon', 'cylSwingNorm'],
    ['smg', 'smg_2', 'chargePull'],
    ['bullpup', 'bullpup_1', 'chargePull'],
    ['shotgun', 'sg_pump', 'pumpPullNorm'],
    ['shotgun_break', 'sg_sawed', 'barrelBreakNorm'],
    ['sniper', 'sn_1', 'boltLiftNorm']
  ];
  for (const [prof, cid, field] of inspectCases) {
    let peak = 0;
    let maxPz = -Infinity;
    let maxStepCm = 0;
    let holdFr = 0;
    let rfMin = Infinity, rfMax = -Infinity;
    let lhActive = 0;
    let peakDegS = 0;
    const speeds = [0];
    let prev = null;
    for (let i = 0; i <= N; i++) {
      const s = wa.sampleInspect(prof, cid, i / N);
      if (i > 0 && i < N) {
        assert.equal(s.active, true);
        assertFiniteSample(s, `inspect:${cid}@${i}`);
      }
      peak = Math.max(peak, s[field] || 0);
      maxPz = Math.max(maxPz, s.weaponPosOffset.z);
      const rf = s.rightFingerShift || 0;
      rfMin = Math.min(rfMin, rf);
      rfMax = Math.max(rfMax, rf);
      if (s.leftHandMode && s.leftHandMode !== 'rest') lhActive++;
      if (prev) {
        const dp = Math.hypot(
          s.weaponPosOffset.x - prev.weaponPosOffset.x,
          s.weaponPosOffset.y - prev.weaponPosOffset.y,
          s.weaponPosOffset.z - prev.weaponPosOffset.z
        );
        const dr = Math.hypot(
          s.weaponRotOffsetRad.x - prev.weaponRotOffsetRad.x,
          s.weaponRotOffsetRad.y - prev.weaponRotOffsetRad.y,
          s.weaponRotOffsetRad.z - prev.weaponRotOffsetRad.z
        );
        const stepCm = dp * 100;
        const v = stepCm * FPS;
        const degS = dr * (180 / Math.PI) * FPS;
        maxStepCm = Math.max(maxStepCm, stepCm);
        peakDegS = Math.max(peakDegS, degS);
        speeds.push(v + dr * FPS * 25);
        if (degS < 18 && v < 8) holdFr++;
      }
      prev = s;
    }
    let moves = 0, inPeak = false, peakVal = 0;
    for (let i = 1; i < speeds.length; i++) {
      const sp = speeds[i];
      if (!inPeak) {
        if (sp > 12) { inPeak = true; peakVal = sp; moves++; }
      } else {
        if (sp > peakVal) peakVal = sp;
        else if (sp < peakVal * 0.4 || sp <= 12) { inPeak = false; peakVal = 0; }
      }
    }
    assert.ok(peak > 0.8, `${cid} inspect must actuate ${field}`);
    assert.ok(maxPz <= 0.032 + 1e-6, `${cid} inspect must clear camera`);
    assert.ok(maxStepCm <= 6, `${cid} inspect max step (${maxStepCm.toFixed(2)} cm) must stay <= 6 cm`);
    assert.ok(moves >= 8, `${cid} inspect must have >= 8 distinct moves (got ${moves})`);
    assert.ok(peakDegS >= 400, `${cid} inspect peak turn rate (${peakDegS.toFixed(0)} deg/s) must be >= 400 deg/s`);
    assert.ok(holdFr >= 20, `${cid} inspect must include clear holds (got ${holdFr} frames)`);
    assert.ok(lhActive >= 15, `${cid} inspect must drive left-hand beats (got ${lhActive} frames)`);
    assert.ok(rfMax - rfMin >= 0.5, `${cid} inspect must flex firing-hand grip`);
    assert.equal(wa.sampleInspect(prof, cid, 1).active, false);
  }
});

test('Draw action drives left-hand control checks with exact zero endpoints across all 21 firearms', () => {
  const profById = {
    pst_std: 'pistol', pst_classic: 'pistol', pst_match: 'pistol', pst_heavy: 'pistol',
    rev_mk1: 'revolver', rev_frontier: 'revolver', rev_cannon: 'revolver',
    smg_2: 'smg', smg_3: 'smg',
    ar_2: 'ar', ar_4: 'ar', ar_x: 'ar', bullpup_1: 'bullpup',
    sg_pump: 'shotgun', sg_hunter: 'shotgun', sg_tactical: 'shotgun', sg_sawed: 'shotgun_break',
    sn_1: 'sniper', sn_3: 'sniper', sn_4: 'sniper', sn_5: 'sniper'
  };
  for (const cid of ALL_21_CATALOG_IDS) {
    const prof = profById[cid];
    for (const empty of [false, true]) {
      const f0 = wa.sampleDrawAction(prof, cid, 0, empty);
      const f1 = wa.sampleDrawAction(prof, cid, 1, empty);
      assert.equal(f0.active, false, `${cid} draw must be inactive at 0`);
      assert.equal(f1.active, false, `${cid} draw must be inactive at 1`);
      assert.equal(f0.weaponPosOffset.x, 0);
      assert.equal(f1.weaponPosOffset.y, 0);
      let sawLh = false, sawOpen = false, sawBolt = false, maxStepCm = 0, prev = f0;
      for (let i = 1; i <= 14; i++) {
        const s = wa.sampleDrawAction(prof, cid, i / 14, empty);
        assertFiniteSample(s, `draw:${cid}:${empty}@${i}`);
        if (s.leftHandMode !== 'rest' && s.leftHandBlend > 0.5) sawLh = true;
        if (s.leftFingerMode === 'open') sawOpen = true;
        if (s.leftFingerMode === 'bolt') sawBolt = true;
        if (prof === 'sniper') assert.equal(s.boltLiftNorm, 0, `${cid} draw must not float bolt without hand`);
        if (prof === 'revolver') assert.equal(s.hammerCockNorm, 0, `${cid} draw must not float hammer without hand`);
        const dp = Math.hypot(
          s.weaponPosOffset.x - prev.weaponPosOffset.x,
          s.weaponPosOffset.y - prev.weaponPosOffset.y,
          s.weaponPosOffset.z - prev.weaponPosOffset.z
        );
        maxStepCm = Math.max(maxStepCm, dp * 100);
        prev = s;
      }
      assert.ok(sawLh, `${cid} draw must engage left hand`);
      assert.ok(sawOpen && sawBolt, `${cid} draw must open then close left fingers`);
      assert.ok(maxStepCm <= 6, `${cid} draw max step (${maxStepCm.toFixed(2)} cm) must stay <= 6 cm`);
    }
  }
});

test('Draw state overshoots gently on riseIn and settles to exact zero', () => {
  let st = wa.beginSwapState('pistol', 'ar', false, { fromSlot: 'sidearm', toSlot: 'primary' });
  let minYDuringRise = 0;
  for (let step = 0; step < 80 && st.active; step++) {
    st = wa.stepSwapState(st, 0.016);
    if (st.phase === 'riseIn') minYDuringRise = Math.min(minYDuringRise, st.yOffsetM);
  }
  assert.equal(st.active, false);
  assert.equal(st.phase, 'idle');
  assert.equal(st.yOffsetM, 0);
  assert.equal(st.pitchOffsetRad, 0);
  assert.equal(st.rollOffsetRad, 0);
  assert.ok(minYDuringRise < 0);
});
