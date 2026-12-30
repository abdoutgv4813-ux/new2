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
      if (prof !== 'shotgun') assert.ok(sawHold, `${cid} must preserve short holds between fast moves`);
      assert.equal(wa.sampleReload(slot, 0, shells, prof, empty, cid).active, false);
      assert.equal(wa.sampleReload(slot, 1, shells, prof, empty, cid).active, false);
    }
  }
});

test('Inspect showcases mechanics across every weapon class with safe camera clearance', () => {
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
    for (let i = 1; i < 100; i++) {
      const s = wa.sampleInspect(prof, cid, i / 100);
      assert.equal(s.active, true);
      assertFiniteSample(s, `inspect:${cid}@${i}`);
      peak = Math.max(peak, s[field] || 0);
      maxPz = Math.max(maxPz, s.weaponPosOffset.z);
    }
    assert.ok(peak > 0.8, `${cid} inspect must actuate ${field}`);
    assert.ok(maxPz <= 0.032 + 1e-6, `${cid} inspect must clear camera`);
    assert.equal(wa.sampleInspect(prof, cid, 1).active, false);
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
