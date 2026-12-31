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

test('Inspect showcases prompt-faithful mechanics and exact durations across every weapon class', () => {
  const FPS = 30;
  const inspectCases = [
    ['ar', 'ar_2', 4.0],
    ['pistol', 'pst_std', 3.5],
    ['revolver', 'rev_cannon', 4.0],
    ['smg', 'smg_2', 5.2],
    ['bullpup', 'bullpup_1', 4.0],
    ['shotgun', 'sg_pump', 5.5],
    ['shotgun_break', 'sg_sawed', 4.6],
    ['sniper', 'sn_1', 7.0]
  ];
  for (const [prof, cid, expectedDur] of inspectCases) {
    const dur = wa.getInspectDurationSec(prof, cid);
    assert.equal(dur, expectedDur, `${cid} inspect duration must be ${expectedDur}s`);
    const N = Math.round(dur * FPS);
    let maxPz = -Infinity;
    let maxStepCm = 0;
    let maxSpin = 0;
    let maxMag = 0;
    let maxCyl = 0;
    let maxBrk = 0;
    let maxPump = 0;
    let maxCharge = 0;
    let balanceFrames = 0;
    let sawBullets = false;
    let sawTossShell = false;
    let sawPortShells = false;
    let sawPalmShow = false;
    let sawFingerFlex = false;
    let prev = null;

    for (let i = 0; i <= N; i++) {
      const s = wa.sampleInspect(prof, cid, i / N);
      if (i > 0 && i < N) {
        assert.equal(s.active, true);
        assertFiniteSample(s, `inspect:${cid}@${i}`);
      }
      maxPz = Math.max(maxPz, s.weaponPosOffset.z);
      maxSpin = Math.max(maxSpin, Math.abs(s.weaponSpinRad || 0));
      maxMag = Math.max(maxMag, Math.hypot(s.magOffsetM.x, s.magOffsetM.y, s.magOffsetM.z));
      maxCyl = Math.max(maxCyl, s.cylSwingNorm || 0);
      maxBrk = Math.max(maxBrk, s.barrelBreakNorm || 0);
      maxPump = Math.max(maxPump, s.pumpPullNorm || 0);
      maxCharge = Math.max(maxCharge, s.chargePull || 0);
      if (s.stage === 'balanceMuzzle') balanceFrames++;
      if (s.showBullets) sawBullets = true;
      if (s.tossShellVisible) sawTossShell = true;
      if (s.showPortShells) sawPortShells = true;
      if (s.leftHandMode === 'palmShow') sawPalmShow = true;
      if (s.leftFingerMode === 'flex') sawFingerFlex = true;
      if (prev) {
        const curPos = (prof === 'pistol' && s.handShift) ? s.handShift : s.weaponPosOffset;
        const prvPos = (prof === 'pistol' && prev.handShift) ? prev.handShift : prev.weaponPosOffset;
        const stepCm = Math.hypot(
          curPos.x - prvPos.x,
          curPos.y - prvPos.y,
          curPos.z - prvPos.z
        ) * 100;
        maxStepCm = Math.max(maxStepCm, stepCm);
      }
      prev = s;
    }

    assert.ok(maxPz <= 0.032 + 1e-6, `${cid} inspect must clear camera (maxPz=${maxPz})`);
    assert.ok(maxStepCm <= 6, `${cid} inspect max step (${maxStepCm.toFixed(2)} cm) must stay <= 6 cm`);
    assert.equal(wa.sampleInspect(prof, cid, 0).active, false);
    assert.equal(wa.sampleInspect(prof, cid, 1).active, false);

    if (prof === 'ar' || prof === 'bullpup') {
      assert.ok(maxMag > 0.3, `${cid} inspect must remove/toss magazine`);
      assert.ok(sawPalmShow && sawFingerFlex, `${cid} inspect must flex fingers and show open palm`);
    } else if (prof === 'smg') {
      assert.ok(maxMag > 0.1 && maxCharge > 0.8, `${cid} SMG inspect must drop mag and cycle bolt`);
      let sawEject = false, sawCatch = false;
      for (let i = 0; i <= N; i++) {
        const ss = wa.sampleInspect('smg', cid, i / N);
        if (ss.ejectBulletVisible) sawEject = true;
        if (ss.stage === 'catchBullet') sawCatch = true;
      }
      assert.ok(sawEject && sawCatch, `${cid} SMG inspect must eject brass bullet from bolt and catch it`);
    } else    if (prof === 'pistol') {
      assert.ok(maxSpin >= Math.PI * 5.99, `${cid} pistol inspect must spin full 3 turns (1080 deg)`);
      let maxPivot = 0, maxOpen = 0, maxIdx = 0, sawZAxis = false;
      for (let i = 0; i <= N; i++) {
        const ps = wa.sampleInspect('pistol', cid, i / N);
        if (ps.weaponSpinAxis === 'z') sawZAxis = true;
        if (typeof ps.pivotSpinRad === 'number') maxPivot = Math.max(maxPivot, ps.pivotSpinRad);
        if (typeof ps.rightFingerOpen === 'number') maxOpen = Math.max(maxOpen, ps.rightFingerOpen);
        if (typeof ps.rightIndexCurl === 'number') maxIdx = Math.max(maxIdx, ps.rightIndexCurl);
      }
      assert.ok(sawZAxis, `${cid} pistol inspect must rotate around Z axis normal to pistol side`);
      assert.ok(maxPivot >= Math.PI * 5.99, `${cid} pistol inspect must spin clockwise +1080 deg (got ${(maxPivot * 180 / Math.PI).toFixed(1)} deg)`);
      assert.ok(maxOpen > 0.9 && maxIdx > 0.9, `${cid} pistol inspect must open grip fingers and curl index into trigger guard`);

      // Also verify Pistol Sprint Inspect (2.10s slide check)
      const spDur = wa.getInspectDurationSec('pistol', cid, 'sprint');
      assert.equal(spDur, 2.1, `${cid} pistol sprint inspect duration must be 2.1s`);
      const sN = Math.round(spDur * FPS);
      let spMaxCharge = 0, spMaxStepCm = 0, spPrev = null;
      const seenStages = new Set();
      for (let i = 0; i <= sN; i++) {
        const s = wa.sampleInspect('pistol', cid, i / sN, 'sprint');
        if (i > 0 && i < sN) {
          assert.equal(s.active, true);
          assertFiniteSample(s, `sprintInspect:${cid}@${i}`);
        }
        seenStages.add(s.stage);
        spMaxCharge = Math.max(spMaxCharge, s.chargePull || 0);
        if (spPrev) {
          const curPos = s.handShift || s.weaponPosOffset;
          const prvPos = spPrev.handShift || spPrev.weaponPosOffset;
          const stepCm = Math.hypot(curPos.x - prvPos.x, curPos.y - prvPos.y, curPos.z - prvPos.z) * 100;
          spMaxStepCm = Math.max(spMaxStepCm, stepCm);
        }
        spPrev = s;
      }
      assert.ok(spMaxCharge > 1.0, `${cid} sprint inspect must pull slide clearly back (got ${spMaxCharge})`);
      assert.ok(spMaxStepCm <= 6, `${cid} sprint inspect max step (${spMaxStepCm.toFixed(2)} cm) <= 6 cm`);
      assert.ok(seenStages.has('pullSlideBack') && seenStages.has('holdSlideBack') && seenStages.has('releaseSlide'));
      assert.equal(wa.sampleInspect('pistol', cid, 0, 'sprint').active, false);
      assert.equal(wa.sampleInspect('pistol', cid, 1, 'sprint').active, false);
    } else if (prof === 'revolver') {
      assert.ok(maxCyl > 0.9, `${cid} revolver inspect must swing cylinder open`);
    } else if (prof === 'sniper') {
      const balSec = balanceFrames / FPS;
      assert.ok(balSec >= 1.3 && balSec <= 1.75, `${cid} sniper must balance mag on muzzle ~1.5s (got ${balSec.toFixed(2)}s)`);
      assert.ok(sawBullets, `${cid} sniper inspect must show bullets to camera`);
      assert.ok(maxMag > 0.4, `${cid} sniper inspect must toss & reinsert mag`);
    } else if (prof === 'shotgun') {
      assert.ok(sawPortShells && sawTossShell, `${cid} shotgun inspect must show shells and toss red shell`);
      assert.ok(maxPump > 0.8, `${cid} shotgun inspect must rack action`);
    } else if (prof === 'shotgun_break') {
      assert.ok(maxBrk > 0.8 && sawPortShells && sawTossShell, `${cid} sawed-off inspect must break barrel & toss shell`);
    }
  }
});

test('Draw action drives per-weapon choreography with exact zero endpoints across all 21 firearms', () => {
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
    const timings = wa.getDrawTimings(prof, cid);
    assert.ok(timings && timings.totalSec >= 0.7 && timings.totalSec <= 1.1, `${cid} draw timing out of range`);
    assert.ok(Math.abs(timings.dropOutSec + timings.riseInSec - timings.totalSec) < 1e-6);

    for (const empty of [false, true]) {
      const f0 = wa.sampleDrawAction(prof, cid, 0, empty);
      const f1 = wa.sampleDrawAction(prof, cid, 1, empty);
      assert.equal(f0.active, false, `${cid} draw must be inactive at 0`);
      assert.equal(f1.active, false, `${cid} draw must be inactive at 1`);
      assert.equal(f0.weaponPosOffset.x, 0);
      assert.equal(f1.weaponPosOffset.y, 0);

      let sawLh = false, sawRh = false, maxSpin = 0, maxPivot = 0, sawZAxis = false, maxCharge = 0, maxLift = 0, maxPump = 0, maxCyl = 0, maxBrk = 0;
      let maxStepCm = 0, prev = null;
      for (let i = 1; i <= 19; i++) {
        const s = wa.sampleDrawAction(prof, cid, i / 20, empty);
        assertFiniteSample(s, `draw:${cid}:${empty}@${i}`);
        if (s.leftHandMode !== 'rest' && s.leftHandBlend > 0.5) sawLh = true;
        if (s.rightHandMode !== 'rest' && s.rightHandBlend > 0.5) sawRh = true;
        if (s.weaponSpinAxis === 'z') sawZAxis = true;
        maxSpin = Math.max(maxSpin, Math.abs(s.weaponSpinRad || 0));
        maxPivot = Math.max(maxPivot, Math.abs(s.pivotSpinRad || 0));
        maxCharge = Math.max(maxCharge, s.chargePull || 0);
        maxLift = Math.max(maxLift, s.boltLiftNorm || 0);
        maxPump = Math.max(maxPump, s.pumpPullNorm || 0);
        maxCyl = Math.max(maxCyl, s.cylSwingNorm || 0);
        maxBrk = Math.max(maxBrk, s.barrelBreakNorm || 0);
        if (prev) {
          const curPos = (prof === 'pistol' && s.handShift) ? s.handShift : s.weaponPosOffset;
          const prvPos = (prof === 'pistol' && prev.handShift) ? prev.handShift : prev.weaponPosOffset;
          const dp = Math.hypot(
            curPos.x - prvPos.x,
            curPos.y - prvPos.y,
            curPos.z - prvPos.z
          );
          maxStepCm = Math.max(maxStepCm, dp * 100);
        }
        prev = s;
      }

      assert.ok(maxStepCm <= 6, `${cid} draw internal max step (${maxStepCm.toFixed(2)} cm) must stay <= 6 cm`);
      if (prof === 'pistol') {
        assert.ok(sawZAxis && maxPivot >= Math.PI * 1.95 && maxCharge > 0.9 && sawLh, `${cid} pistol draw must flip 360 around Z pivot and rack slide`);
      } else if (prof === 'sniper') {
        assert.ok(sawRh && maxLift > 0.8 && maxCharge > 0.8, `${cid} sniper draw must work bolt with right hand`);
      } else if (prof === 'shotgun') {
        assert.ok(sawLh && maxPump > 0.8, `${cid} pump shotgun draw must rack pump`);
      } else if (prof === 'shotgun_break') {
        assert.ok(sawLh && maxBrk > 0.25, `${cid} break shotgun draw must close breech`);
      } else if (prof === 'revolver') {
        assert.ok(sawLh && maxCyl > 0.25, `${cid} revolver draw must flick cylinder shut`);
      } else {
        assert.ok(sawLh && maxCharge > 0.7, `${cid} rifle/SMG draw must pull charging handle`);
      }
    }
  }
});

test('Draw and inspect sound cues emit synthesized Web Audio mechanism cues', () => {
  assert.equal(typeof wa.playSynthAnimCue, 'function');
  assert.deepEqual(wa.collectDrawSoundCues(0, 1, 'pistol', 'pst_std'), ['spin', 'slide_back', 'slide_forward']);
  assert.deepEqual(wa.collectInspectSoundCues(0, 1, 'pistol', 'pst_std', 'standing'), ['spin_1', 'spin_2', 'spin_3', 'catch']);
  assert.deepEqual(wa.collectInspectSoundCues(0, 1, 'pistol', 'pst_std', 'sprint'), ['catch', 'slide_back', 'slide_forward']);

  const cases = [
    ['ar', 'ar_2', ['bolt_back', 'bolt_forward'], ['mag_out', 'mag_in']],
    ['ar', 'ar_x', ['bolt_back', 'bolt_forward'], ['mag_out', 'mag_in']],
    ['smg', 'smg_2', ['bolt_back', 'bolt_forward'], ['mag_out', 'charge_pull', 'catch', 'mag_in', 'charge_release']],
    ['pistol', 'pst_std', ['spin', 'slide_back', 'slide_forward'], ['spin_1', 'spin_2', 'spin_3', 'catch']],
    ['revolver', 'rev_mk1', ['draw'], ['charge_pull', 'charge_release']],
    ['sniper', 'sn_1', ['bolt_back', 'bolt_forward'], ['mag_out', 'mag_in']],
    ['sniper', 'sn_3', ['bolt_back', 'bolt_forward'], ['mag_out', 'mag_in']],
    ['shotgun', 'sg_pump', ['pump_open', 'pump_close'], ['shell_insert', 'pump_open', 'pump_close']],
    ['shotgun_break', 'sg_sawed', ['pump_close'], ['pump_open', 'shell_insert', 'pump_close']]
  ];
  for (const [prof, cid, expDraw, expInsp] of cases) {
    assert.deepEqual(wa.collectDrawSoundCues(0, 1, prof, cid), expDraw, `${cid} draw cues mismatch`);
    assert.deepEqual(wa.collectInspectSoundCues(0, 1, prof, cid), expInsp, `${cid} inspect cues mismatch`);
  }

  // Verify mute & active voice tracking in playSynthAnimCue with a lightweight Web Audio mock
  const activeVoices = [];
  const makeNode = () => ({
    type: 'sine',
    frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    Q: { setValueAtTime() {} },
    gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
    connect() {},
    disconnect() {},
    start() {},
    stop() {},
    onended: null
  });
  const mockHost = {
    muted: false,
    masterVolume: 0.8,
    weaponAudio: {
      muted: false,
      masterVolume: 0.8,
      _activeAnimVoices: activeVoices,
      ctx: {
        sampleRate: 44100,
        currentTime: 0,
        state: 'running',
        destination: {},
        createBuffer: () => ({ sampleRate: 44100, getChannelData: () => new Float32Array(16000) }),
        createOscillator: makeNode,
        createGain: makeNode,
        createBufferSource: makeNode,
        createBiquadFilter: makeNode
      }
    }
  };
  for (const c of ['mag_out', 'mag_in', 'slide_back', 'bolt_back', 'slide_forward', 'bolt_forward', 'shell_insert', 'catch', 'spin']) {
    assert.equal(wa.playSynthAnimCue(mockHost, 'inspect', c, 'pistol', 'pst_std'), true);
  }
  assert.ok(activeVoices.length > 0, 'playSynthAnimCue must register Web Audio voices for cancellation');
  mockHost.muted = true;
  assert.equal(wa.playSynthAnimCue(mockHost, 'inspect', 'spin', 'pistol', 'pst_std'), false);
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
