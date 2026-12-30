(() => {
  // src/game/combatFeedback.ts
  var DAMAGE_POPUP_DURATION_SEC = 0.7;
  var DAMAGE_POPUP_CROSSHAIR_RADIUS_PX = 48;
  var HIT_FLASH_DURATION_SEC = 0.08;
  var HITMARKER_SIZE_PX = 18;
  var HITMARKER_COLORS = {
    hit: "#FFFFFF",
    headshot: "#FF3B30",
    kill: "#EF4444",
    killAccent: "#FACC15"
  };
  var TEAM_FEED_COLORS = {
    blue: "#38A2FF",
    red: "#FF3B30"
  };
  function computePopupFrame(ageSec, maxAgeSec = DAMAGE_POPUP_DURATION_SEC, headshot = false) {
    const dur = Math.max(0.1, maxAgeSec);
    const norm = Math.max(0, Math.min(1, ageSec / dur));
    if (norm >= 1) {
      return { scale: 0.9, alpha: 0, expired: true };
    }
    let scale;
    if (norm < 0.14) {
      const t = norm / 0.14;
      scale = 0.72 + t * (headshot ? 0.82 : 0.62);
    } else if (norm < 0.34) {
      const t = (norm - 0.14) / 0.2;
      const peak = headshot ? 1.54 : 1.34;
      const rest = headshot ? 1.12 : 1;
      scale = peak + (rest - peak) * t;
    } else {
      scale = headshot ? 1.12 : 1;
    }
    const alpha = norm > 0.58 ? Math.max(0, 1 - (norm - 0.58) / 0.42) : 1;
    return { scale, alpha, expired: false };
  }
  function offsetPopupFromCrosshair(screenX, screenY, centerX, centerY, minRadiusPx = DAMAGE_POPUP_CROSSHAIR_RADIUS_PX, lane = 0, headshot = false) {
    const rMin = Math.max(24, minRadiusPx);
    const dx = screenX - centerX;
    const dy = screenY - centerY;
    const dist = Math.hypot(dx, dy);
    if (dist >= rMin) {
      return { x: screenX, y: screenY };
    }
    const laneSign = lane === 0 ? 1 : lane > 0 ? 1 : -1;
    let dirX;
    let dirY;
    if (dist < 4) {
      dirX = laneSign * 0.72;
      dirY = headshot ? -0.78 : -0.69;
    } else {
      dirX = dx / dist;
      dirY = dy / dist;
      if (Math.abs(dirX) < 0.35) {
        dirX = laneSign * 0.65;
      }
      if (dirY > 0.1) {
        dirY = -Math.max(0.45, dirY);
      }
    }
    const mag = Math.hypot(dirX, dirY) || 1;
    const pushDist = rMin + (headshot ? 8 : 2);
    return {
      x: centerX + dirX / mag * pushDist,
      y: centerY + dirY / mag * pushDist
    };
  }
  function getHitmarkerSpec(isKill, isHeadshot) {
    if (isKill) {
      return {
        kind: "kill",
        sizePx: 28,
        strokeColor: HITMARKER_COLORS.kill,
        accentColor: HITMARKER_COLORS.killAccent,
        strokeWidth: 3.1,
        scale: 1.28,
        durationSec: 0.30
      };
    }
    if (isHeadshot) {
      return {
        kind: "headshot",
        sizePx: 24,
        strokeColor: HITMARKER_COLORS.headshot,
        accentColor: "#FCA5A5",
        strokeWidth: 2.7,
        scale: 1.18,
        durationSec: 0.22
      };
    }
    return {
      kind: "body",
      sizePx: HITMARKER_SIZE_PX,
      strokeColor: HITMARKER_COLORS.hit,
      accentColor: null,
      strokeWidth: 2.1,
      scale: 1.0,
      durationSec: 0.16
    };
  }
  function getKillMedalSoundSpec(streak, headshot) {
    const s = Math.max(1, Math.floor(streak));
    const semitoneOffset = Math.min(7, (s - 1) * 2) + (headshot ? 2 : 0);
    const baseHz = Math.round(587.33 * Math.pow(2, semitoneOffset / 12));
    const harmonicHz = Math.round(baseHz * 1.5);
    return {
      baseHz,
      harmonicHz,
      durationSec: 0.24,
      gain: s >= 2 ? 0.22 : 0.18,
      streak: s
    };
  }
  function getTeamColor(team) {
    return team === "blue" ? TEAM_FEED_COLORS.blue : TEAM_FEED_COLORS.red;
  }
  function normalizeFeedWeaponIcon(weapon, catalogId) {
    const raw = `${catalogId || ""}_${weapon || ""}`.toLowerCase();
    if (raw.includes("knife") || raw.includes("bayonet") || raw.includes("karambit")) return "knife";
    if (raw.includes("frag") || raw.includes("grenade") || raw.includes("he_")) return "frag";
    if (raw.includes("sniper") || raw.includes("awp") || raw.includes("sr_") || raw.includes("marksman")) return "sniper";
    if (raw.includes("shotgun") || raw.includes("sg_")) return "shotgun";
    if (raw.includes("smg") || raw.includes("mp5") || raw.includes("ump") || raw.includes("p90")) return "smg";
    if (raw.includes("lmg") || raw.startsWith("mg_") || raw.includes("_mg_")) return "lmg";
    if (raw.includes("pistol") || raw.includes("pst_") || raw.includes("deagle") || raw.includes("glock")) return "pistol";
    return "ar";
  }

  // src/game/combatFeedbackRuntime.ts
  function applyBotHitFlash(materials, active) {
    if (!materials || materials.length === 0) return false;
    let flashed = false;
    for (let i = 0; i < materials.length; i++) {
      const mat = materials[i];
      if (!mat || !mat.emissive) continue;
      if (mat._origEmissiveRGB === void 0) {
        mat._origEmissiveRGB = [mat.emissive.r || 0, mat.emissive.g || 0, mat.emissive.b || 0];
        mat._origEmissiveIntensity = typeof mat.emissiveIntensity === "number" ? mat.emissiveIntensity : 1;
      }
      if (active) {
        mat.emissive.setRGB(1, 1, 1);
        if (typeof mat.emissiveIntensity === "number") {
          mat.emissiveIntensity = Math.max(1.35, mat._origEmissiveIntensity ?? 1);
        }
        flashed = true;
      } else {
        const [er, eg, eb] = mat._origEmissiveRGB;
        mat.emissive.setRGB(er, eg, eb);
        if (typeof mat.emissiveIntensity === "number" && mat._origEmissiveIntensity !== void 0) {
          mat.emissiveIntensity = mat._origEmissiveIntensity;
        }
      }
    }
    return flashed;
  }
  function playKillMedalSound(audioMgr, streak, headshot) {
    const spec = getKillMedalSoundSpec(streak, headshot);
    try {
      const eng = window.__GAME_ENGINE__;
      if (eng) {
        eng._killMedalSoundCount = (Number(eng._killMedalSoundCount) || 0) + 1;
        eng._lastKillMedalSound = {
          streak: spec.streak,
          headshot: !!headshot,
          baseHz: spec.baseHz,
          harmonicHz: spec.harmonicHz,
          at: performance.now()
        };
      }
    } catch {
    }
    const ctx = audioMgr && typeof audioMgr.ensureContext === "function" ? audioMgr.ensureContext() : null;
    if (!ctx) return spec;
    try {
      const t = ctx.currentTime;
      const out = audioMgr?.weaponAudio?.getFeedbackOutputNode && audioMgr.weaponAudio.getFeedbackOutputNode(ctx) || ctx.destination;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(spec.baseHz, t);
      osc1.frequency.exponentialRampToValueAtTime(spec.baseHz * 1.12, t + 0.09);
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(spec.harmonicHz, t + 0.035);
      osc2.frequency.exponentialRampToValueAtTime(spec.harmonicHz * 1.06, t + spec.durationSec);
      gain.gain.setValueAtTime(1e-3, t);
      gain.gain.linearRampToValueAtTime(spec.gain, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(1e-3, t + spec.durationSec);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(out);
      osc1.start(t);
      osc2.start(t + 0.035);
      osc1.stop(t + spec.durationSec + 0.01);
      osc2.stop(t + spec.durationSec + 0.01);
    } catch {
    }
    return spec;
  }
  var _hmNoiseMap = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  function getHmNoise(ctx) {
    if (_hmNoiseMap && _hmNoiseMap.has(ctx)) return _hmNoiseMap.get(ctx);
    const len = Math.max(512, Math.floor(ctx.sampleRate * 0.06));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    if (_hmNoiseMap) _hmNoiseMap.set(ctx, buf);
    return buf;
  }
  function playHitmarkerSound(audioMgr, headshot, isKill) {
    const kind = isKill ? "kill" : headshot ? "headshot" : "body";
    try {
      const eng = window.__GAME_ENGINE__;
      if (eng) {
        eng._hitmarkerSoundCount = (Number(eng._hitmarkerSoundCount) || 0) + 1;
        eng._lastHitmarkerSound = { kind, headshot: !!headshot, isKill: !!isKill, at: performance.now() };
      }
    } catch {
    }
    const ctx = audioMgr && typeof audioMgr.ensureContext === "function" ? audioMgr.ensureContext() : null;
    if (!ctx) return kind;
    try {
      const t = ctx.currentTime;
      const out = audioMgr?.weaponAudio?.getFeedbackOutputNode && audioMgr.weaponAudio.getFeedbackOutputNode(ctx) || ctx.destination;
      const pitchJitter = 0.96 + Math.random() * 0.08;
      // Short crisp tick snap shared across all hits
      const snap = ctx.createBufferSource();
      snap.buffer = getHmNoise(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime((isKill ? 2400 : headshot ? 3100 : 1900) * pitchJitter, t);
      bp.Q.setValueAtTime(2.6, t);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(isKill ? 0.22 : headshot ? 0.20 : 0.16, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.026);
      snap.connect(bp);
      bp.connect(sg);
      sg.connect(out);
      snap.start(t);
      snap.stop(t + 0.032);

      if (isKill) {
        // Kill: punchy low confirm thump + crisp ascending dual tick
        const thump = ctx.createOscillator();
        const tg = ctx.createGain();
        thump.type = "triangle";
        thump.frequency.setValueAtTime(165 * pitchJitter, t);
        thump.frequency.exponentialRampToValueAtTime(52, t + 0.11);
        tg.gain.setValueAtTime(0.32, t);
        tg.gain.exponentialRampToValueAtTime(0.001, t + 0.125);
        thump.connect(tg);
        tg.connect(out);
        thump.start(t);
        thump.stop(t + 0.13);

        const c1 = ctx.createOscillator();
        const cg = ctx.createGain();
        c1.type = "sine";
        c1.frequency.setValueAtTime(headshot ? 1680 * pitchJitter : 1180 * pitchJitter, t);
        c1.frequency.exponentialRampToValueAtTime(headshot ? 2360 * pitchJitter : 1760 * pitchJitter, t + 0.09);
        cg.gain.setValueAtTime(0.24, t);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.165);
        c1.connect(cg);
        cg.connect(out);
        c1.start(t);
        c1.stop(t + 0.175);
      } else if (headshot) {
        // Headshot: sharp bright double metallic "dink"
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const g = ctx.createGain();
        o1.type = "sine";
        o2.type = "triangle";
        o1.frequency.setValueAtTime(1920 * pitchJitter, t);
        o1.frequency.exponentialRampToValueAtTime(2240 * pitchJitter, t + 0.045);
        o2.frequency.setValueAtTime(2880 * pitchJitter, t + 0.022);
        o2.frequency.exponentialRampToValueAtTime(3220 * pitchJitter, t + 0.078);
        g.gain.setValueAtTime(0.26, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        o1.connect(g);
        o2.connect(g);
        g.connect(out);
        o1.start(t);
        o2.start(t + 0.022);
        o1.stop(t + 0.095);
        o2.stop(t + 0.095);
      } else {
        // Body: clean crisp neutral tick
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1060 * pitchJitter, t);
        osc.frequency.exponentialRampToValueAtTime(620 * pitchJitter, t + 0.044);
        g.gain.setValueAtTime(0.19, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.055);
      }
    } catch {
    }
    return kind;
  }
  window.__COMBAT_FEEDBACK__ = {
    DAMAGE_POPUP_DURATION_SEC,
    DAMAGE_POPUP_CROSSHAIR_RADIUS_PX,
    HIT_FLASH_DURATION_SEC,
    HITMARKER_SIZE_PX,
    HITMARKER_COLORS,
    computePopupFrame,
    offsetPopupFromCrosshair,
    getHitmarkerSpec,
    getKillMedalSoundSpec,
    getTeamColor,
    normalizeFeedWeaponIcon,
    applyBotHitFlash,
    playHitmarkerSound,
    playKillMedalSound
  };
})();
