(() => {
  // src/game/tdmMode.ts
  var TDM_TARGET_KILLS = 30;
  var TDM_DURATION_SEC = 180;
  var TDM_TEAM_SIZE = 5;
  var TDM_RESPAWN_SEC = 3;
  var TDM_SPAWN_PROTECT_SEC = 2;
  var TDM_PREFS_STORAGE_KEY = "polygun_tdm_prefs_v1";
  var TDM_MAPS = {
    outpost_bravo: {
      id: "outpost_bravo",
      name: "Outpost Bravo",
      tagline: "Daylight Desert Compound",
      accent: "#FACC15",
      swatchTop: "#0B63F6",
      swatchBottom: "#C97B38",
      skyCfg: {
        zenith: "#0B63F6",
        mid: "#38A2FF",
        horizon: "#A9DCFF",
        dunesColor: "#C97B38",
        fogColor: "#9ED2FF",
        fogNear: 132,
        fogFar: 360,
        sunColor: "#FFE1A3",
        sunIntensity: 2.55,
        sunElevationDeg: 46,
        sunAzimuthDeg: 42,
        sunGlow: 0.78,
        hemiSky: "#63B8FF",
        hemiGround: "#D9863B",
        hemiIntensity: 0.88,
        fillColor: "#5DA6FF",
        fillIntensity: 0.34,
        exposure: 0.96,
        saturation: 1.16,
        contrast: 1.06,
        sandTint: "#D88940",
        buildingTint: "#B9241C"
      },
      materialTint: "#FFFFFF",
      materialTintMix: 0
    },
    canyon_dusk: {
      id: "canyon_dusk",
      name: "Canyon Dusk",
      tagline: "Golden Hour Ridgeline",
      accent: "#FB7185",
      swatchTop: "#2E2A5E",
      swatchBottom: "#E07A4B",
      skyCfg: {
        zenith: "#2E2A5E",
        mid: "#A34A5E",
        horizon: "#F2A365",
        dunesColor: "#7A4D3E",
        fogColor: "#DA8F65",
        fogNear: 68,
        fogFar: 215,
        sunColor: "#FFB067",
        sunIntensity: 2.25,
        sunElevationDeg: 18,
        sunAzimuthDeg: 242,
        sunGlow: 1.25,
        hemiSky: "#F09A7B",
        hemiGround: "#59332C",
        hemiIntensity: 0.62,
        fillColor: "#7A86D9",
        fillIntensity: 0.28,
        exposure: 1.02,
        saturation: 1.12,
        contrast: 1.09,
        sandTint: "#B37352",
        buildingTint: "#C8A491"
      },
      materialTint: "#FFB48A",
      materialTintMix: 0.28
    },
    arctic_station: {
      id: "arctic_station",
      name: "Arctic Station",
      tagline: "Glacial Overcast Sector",
      accent: "#38BDF8",
      swatchTop: "#335273",
      swatchBottom: "#CFE2F0",
      skyCfg: {
        zenith: "#335273",
        mid: "#6D93B5",
        horizon: "#D8E7F4",
        dunesColor: "#AFC1D0",
        fogColor: "#C8DCEA",
        fogNear: 60,
        fogFar: 195,
        sunColor: "#ECF6FF",
        sunIntensity: 1.65,
        sunElevationDeg: 31,
        sunAzimuthDeg: 128,
        sunGlow: 0.55,
        hemiSky: "#CBE5FF",
        hemiGround: "#829AB0",
        hemiIntensity: 0.92,
        fillColor: "#90C4F0",
        fillIntensity: 0.34,
        exposure: 1.04,
        saturation: 0.84,
        contrast: 1.06,
        sandTint: "#DCE6F0",
        buildingTint: "#BCCBD8"
      },
      materialTint: "#CBE4FA",
      materialTintMix: 0.38
    }
  };
  var TDM_MAP_LIST = [
    TDM_MAPS.outpost_bravo,
    TDM_MAPS.canyon_dusk,
    TDM_MAPS.arctic_station
  ];
  var TDM_DIFFICULTIES = {
    easy: {
      id: "easy",
      label: "Easy",
      shortDesc: "Relaxed aim & pace",
      accent: "#34D399",
      fireCooldownMult: 1.48,
      hitChanceMult: 0.6,
      headshotChance: 0.06,
      damageMult: 0.65,
      botMaxHp: 90
    },
    normal: {
      id: "normal",
      label: "Normal",
      shortDesc: "Balanced firefights",
      accent: "#38BDF8",
      fireCooldownMult: 1,
      hitChanceMult: 1,
      headshotChance: 0.12,
      damageMult: 1,
      botMaxHp: 100
    },
    hard: {
      id: "hard",
      label: "Hard",
      shortDesc: "Sharp bot reflexes",
      accent: "#F59E0B",
      fireCooldownMult: 0.78,
      hitChanceMult: 1.28,
      headshotChance: 0.2,
      damageMult: 1.2,
      botMaxHp: 105
    },
    veteran: {
      id: "veteran",
      label: "Veteran",
      shortDesc: "Lethal squad play",
      accent: "#F87171",
      fireCooldownMult: 0.62,
      hitChanceMult: 1.52,
      headshotChance: 0.28,
      damageMult: 1.38,
      botMaxHp: 110
    }
  };
  var TDM_DIFFICULTY_LIST = [
    TDM_DIFFICULTIES.easy,
    TDM_DIFFICULTIES.normal,
    TDM_DIFFICULTIES.hard,
    TDM_DIFFICULTIES.veteran
  ];
  var TDM_ROSTER_BOTS = [
    { name: "Viper-01", team: "red", role: "rusher", weapon: "ar", spawnTeam: "red", spawnIndex: 0 },
    { name: "Kestrel-02", team: "red", role: "rifleman", weapon: "ar", spawnTeam: "red", spawnIndex: 1 },
    { name: "Dune-03", team: "red", role: "marksman", weapon: "sniper", spawnTeam: "red", spawnIndex: 2 },
    { name: "Jackal-04", team: "red", role: "rusher", weapon: "pistol", spawnTeam: "red", spawnIndex: 3 },
    { name: "Talon-05", team: "red", role: "rifleman", weapon: "ar", spawnTeam: "red", spawnIndex: 4 },
    { name: "Bravo-02", team: "blue", role: "rifleman", weapon: "ar", spawnTeam: "blue", spawnIndex: 1 },
    { name: "Atlas-03", team: "blue", role: "rusher", weapon: "ar", spawnTeam: "blue", spawnIndex: 2 },
    { name: "Hawk-04", team: "blue", role: "marksman", weapon: "sniper", spawnTeam: "blue", spawnIndex: 3 },
    { name: "Sentinel-05", team: "blue", role: "rusher", weapon: "pistol", spawnTeam: "blue", spawnIndex: 4 }
  ];
  function normalizeMapId(raw) {
    if (raw === "canyon_dusk" || raw === "arctic_station" || raw === "outpost_bravo") {
      return raw;
    }
    return "outpost_bravo";
  }
  function normalizeDifficultyId(raw) {
    if (raw === "easy" || raw === "normal" || raw === "hard" || raw === "veteran") {
      return raw;
    }
    return "normal";
  }
  function computeParticipantScore(p) {
    const streakBonus = p.bestStreak >= 3 ? p.bestStreak * 25 : 0;
    return p.kills * 100 + p.headshots * 35 + Math.round(p.damage * 0.2) + streakBonus;
  }
  function createMatchStatsLedger(bots = TDM_ROSTER_BOTS) {
    const ledger = {
      YOU: {
        id: "YOU",
        name: "YOU",
        team: "blue",
        isPlayer: true,
        role: "operator",
        kills: 0,
        deaths: 0,
        headshots: 0,
        damage: 0,
        streak: 0,
        bestStreak: 0,
        score: 0
      }
    };
    for (const b of bots) {
      ledger[b.name] = {
        id: b.name,
        name: b.name,
        team: b.team,
        isPlayer: false,
        role: b.role || "rifleman",
        kills: 0,
        deaths: 0,
        headshots: 0,
        damage: 0,
        streak: 0,
        bestStreak: 0,
        score: 0
      };
    }
    return ledger;
  }
  function ensureParticipant(ledger, name, team) {
    const key = name || (team === "blue" ? "BLUE" : "RED");
    if (!ledger[key]) {
      ledger[key] = {
        id: key,
        name: key,
        team,
        isPlayer: key === "YOU",
        role: "operator",
        kills: 0,
        deaths: 0,
        headshots: 0,
        damage: 0,
        streak: 0,
        bestStreak: 0,
        score: 0
      };
    }
    return ledger[key];
  }
  function recordDamageStat(ledger, attackerName, attackerTeam, amount) {
    const dmg = Math.max(0, Math.round(Number(amount) || 0));
    if (dmg <= 0) return;
    const attacker = ensureParticipant(ledger, attackerName, attackerTeam);
    attacker.damage += dmg;
    attacker.score = computeParticipantScore(attacker);
  }
  function recordKillStat(ledger, killerName, killerTeam, victimName, victimTeam, isHeadshot) {
    const killer = ensureParticipant(ledger, killerName, killerTeam);
    const victim = ensureParticipant(ledger, victimName, victimTeam);
    if (killer.name !== victim.name && killer.team !== victim.team) {
      killer.kills += 1;
      if (isHeadshot) killer.headshots += 1;
      killer.streak += 1;
      if (killer.streak > killer.bestStreak) killer.bestStreak = killer.streak;
      killer.score = computeParticipantScore(killer);
    }
    victim.deaths += 1;
    victim.streak = 0;
    victim.score = computeParticipantScore(victim);
  }
  function compareParticipants(a, b) {
    if (b.score !== a.score) return b.score - a.score;
    if (b.kills !== a.kills) return b.kills - a.kills;
    if (a.deaths !== b.deaths) return a.deaths - b.deaths;
    if (b.headshots !== a.headshots) return b.headshots - a.headshots;
    if (b.damage !== a.damage) return b.damage - a.damage;
    if (a.isPlayer !== b.isPlayer) return a.isPlayer ? -1 : 1;
    return a.name.localeCompare(b.name);
  }
  function computeMvp(ledger) {
    const all = Object.values(ledger);
    if (all.length === 0) {
      return {
        id: "YOU",
        name: "YOU",
        team: "blue",
        isPlayer: true,
        role: "operator",
        kills: 0,
        deaths: 0,
        headshots: 0,
        damage: 0,
        streak: 0,
        bestStreak: 0,
        score: 0
      };
    }
    const sorted = [...all].sort(compareParticipants);
    return { ...sorted[0] };
  }
  function buildMatchSummary(params) {
    const targetKills = params.targetKills ?? TDM_TARGET_KILLS;
    const durationSec = params.durationSec ?? TDM_DURATION_SEC;
    const remaining = Math.max(0, Math.min(durationSec, params.timeRemainingSec ?? 0));
    const map = TDM_MAPS[normalizeMapId(params.mapId)];
    const diff = TDM_DIFFICULTIES[normalizeDifficultyId(params.difficultyId)];
    const all = Object.values(params.ledger).map((p) => ({
      ...p,
      score: computeParticipantScore(p)
    }));
    const blueTeam = all.filter((p) => p.team === "blue").sort(compareParticipants);
    const redTeam = all.filter((p) => p.team === "red").sort(compareParticipants);
    const mvp = [...all].sort(compareParticipants)[0] ?? computeMvp(params.ledger);
    return {
      winner: params.winner,
      blueScore: params.blueScore,
      redScore: params.redScore,
      targetKills,
      durationSec,
      elapsedSec: Math.max(0, Math.round(durationSec - remaining)),
      mapId: map.id,
      mapName: map.name,
      difficultyId: diff.id,
      difficultyLabel: diff.label,
      mvp: { ...mvp },
      blueTeam,
      redTeam
    };
  }
  function evaluateTdmOutcome(params) {
    const target = params.targetKills ?? TDM_TARGET_KILLS;
    if (params.blueScore >= target) return "blue";
    if (params.redScore >= target) return "red";
    if (params.timeRemainingSec <= 0) {
      if (params.blueScore > params.redScore) return "blue";
      if (params.redScore > params.blueScore) return "red";
      return "draw";
    }
    return null;
  }
  function scaleBotCombatStats(base, difficultyId) {
    const d = TDM_DIFFICULTIES[normalizeDifficultyId(difficultyId)];
    return {
      fireCooldown: Math.max(0.16, base.fireCooldown * d.fireCooldownMult),
      hitChance: Math.max(0.05, Math.min(0.85, base.hitChance * d.hitChanceMult)),
      headshotChance: Math.max(0.02, Math.min(0.55, d.headshotChance)),
      damage: Math.max(4, Math.round(base.damage * d.damageMult))
    };
  }
  function selectSafestSpawn(spawns, enemies, fallbackIndex = 0) {
    if (!spawns.length) {
      throw new Error("selectSafestSpawn requires at least one spawn point");
    }
    if (!enemies.length) {
      return spawns[Math.abs(fallbackIndex) % spawns.length];
    }
    let best = spawns[0];
    let bestMinDistSq = -1;
    for (const sp of spawns) {
      let minDistSq = Infinity;
      for (const en of enemies) {
        const dx = sp.x - en.x;
        const dz = sp.z - en.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < minDistSq) minDistSq = dSq;
      }
      if (minDistSq > bestMinDistSq) {
        bestMinDistSq = minDistSq;
        best = sp;
      }
    }
    return best;
  }
  function formatMatchClock(seconds) {
    const s = Math.max(0, Math.ceil(Number(seconds) || 0));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${mins}:${String(rem).padStart(2, "0")}`;
  }
  var LOADING_STAGES = [
    { id: "map", label: "Loading Arena Geometry", weight: 32 },
    { id: "ranger", label: "Loading Squad Characters", weight: 24 },
    { id: "textures", label: "Applying Surface Textures", weight: 14 },
    { id: "fpp", label: "Loading First-Person Rig", weight: 14 },
    { id: "weapons", label: "Loading Weapons Arsenal", weight: 16 }
  ];
  function createLoadingTracker() {
    const totalWeight = LOADING_STAGES.reduce((sum, s) => sum + s.weight, 0);
    const stageFractions = {};
    for (const s of LOADING_STAGES) stageFractions[s.id] = 0;
    let maxPercent = 0;
    let snapshot = {
      percent: 0,
      stageId: "map",
      stageLabel: LOADING_STAGES[0].label,
      loadedItems: 0,
      totalItems: LOADING_STAGES.length,
      done: false
    };
    function recompute(stageId, label, done) {
      let weighted = 0;
      let completedCount = 0;
      for (const s of LOADING_STAGES) {
        const f = Math.max(0, Math.min(1, stageFractions[s.id] || 0));
        weighted += s.weight * f;
        if (f >= 0.999) completedCount += 1;
      }
      const rawPct = done ? 100 : Math.min(99, Math.round(weighted / totalWeight * 100));
      maxPercent = Math.max(maxPercent, rawPct);
      snapshot = {
        percent: maxPercent,
        stageId,
        stageLabel: label,
        loadedItems: done ? LOADING_STAGES.length : completedCount,
        totalItems: LOADING_STAGES.length,
        done
      };
      return { ...snapshot };
    }
    return {
      updateStage(stageId, fraction, labelOverride) {
        if (stageId === "ready") {
          return this.complete();
        }
        const prev = stageFractions[stageId] || 0;
        const clamped = Math.max(prev, Math.max(0, Math.min(1, Number.isFinite(fraction) ? fraction : 0)));
        stageFractions[stageId] = clamped;
        const def = LOADING_STAGES.find((s) => s.id === stageId);
        return recompute(stageId, labelOverride || def?.label || "Loading Assets", false);
      },
      complete() {
        for (const s of LOADING_STAGES) stageFractions[s.id] = 1;
        return recompute("ready", "Ready to Deploy", true);
      },
      getSnapshot() {
        return { ...snapshot };
      }
    };
  }

  // src/game/polygunRedesign.ts
  var LOCOMOTION_FIX_CONFIG = {
    walkSpeed: 1.455,
    runSpeed: 3.089,
    crouchSpeed: 0.8,
    walkStrideM: 0.78,
    walkBackStrideM: 0.76,
    strafeStrideM: 0.68,
    runStrideM: 1.32,
    crouchStrideM: 0.638,
    walkLeanDeg: 0,
    sprintLeanDeg: 3.5,
    maxWeaponBladeScale: 0,
    strafeHipLiftM: 0,
    walkBackHipLiftM: 0,
    maxGroundLiftM: 0.055
  };
  function computeDirectionalWeights(forwardSign, strafeSign, cfg = LOCOMOTION_FIX_CONFIG) {
    const f = Number.isFinite(forwardSign) ? Math.max(-1, Math.min(1, forwardSign)) : 0;
    const s = Number.isFinite(strafeSign) ? Math.max(-1, Math.min(1, strafeSign)) : 0;
    const fwdPos = f > 0.03 ? f : 0;
    const fwdNeg = f < -0.03 ? -f : 0;
    const strNeg = s < -0.03 ? -s : 0;
    const strPos = s > 0.03 ? s : 0;
    const sum = fwdPos * fwdPos + fwdNeg * fwdNeg + strNeg * strNeg + strPos * strPos;
    if (sum < 1e-4) {
      return { walkFwd: 0, walkBack: 0, strafeLeft: 0, strafeRight: 0, strideM: cfg.walkStrideM };
    }
    const wF = fwdPos * fwdPos / sum;
    const wB = fwdNeg * fwdNeg / sum;
    const wL = strNeg * strNeg / sum;
    const wR = strPos * strPos / sum;
    const strideM = wF * cfg.walkStrideM + wB * cfg.walkBackStrideM + (wL + wR) * cfg.strafeStrideM;
    return {
      walkFwd: wF,
      walkBack: wB,
      strafeLeft: wL,
      strafeRight: wR,
      strideM
    };
  }
  function computeTeammateFadeOpacity(distanceM, isAlly) {
    if (!isAlly) return 1;
    if (!Number.isFinite(distanceM)) return 1;
    const hideBelow = 1.05;
    const fullAbove = 2.35;
    if (distanceM <= hideBelow) return 0;
    if (distanceM >= fullAbove) return 1;
    const t = (distanceM - hideBelow) / (fullAbove - hideBelow);
    return t * t * (3 - 2 * t);
  }
  function computeBotPlayerRepulsion(botX, botZ, playerX, playerZ, isAlly, playerYaw, botY, playerY) {
    const minDist = isAlly ? 2.45 : 1.65;
    if (Number.isFinite(botY) && Number.isFinite(playerY) && Math.abs(botY - playerY) > 2.6) {
      return { dx: 0, dz: 0, pushed: false };
    }
    const rx = botX - playerX;
    const rz = botZ - playerZ;
    const dist = Math.hypot(rx, rz);
    let dx = 0;
    let dz = 0;
    let pushed = false;
    if (dist < minDist) {
      const push = minDist - dist;
      if (dist < 1e-4) {
        dx += push;
      } else {
        dx += rx / dist * push;
        dz += rz / dist * push;
      }
      pushed = true;
    }
    if (isAlly && Number.isFinite(playerYaw)) {
      const fwdX = -Math.sin(playerYaw);
      const fwdZ = -Math.cos(playerYaw);
      const rightX = Math.cos(playerYaw);
      const rightZ = -Math.sin(playerYaw);
      const fwdDist = rx * fwdX + rz * fwdZ;
      const latDist = rx * rightX + rz * rightZ;
      const coneRange = 4.6;
      const coneHalfW = Math.min(1.95, 0.95 + fwdDist * 0.34);
      if (fwdDist > -0.35 && fwdDist < coneRange && Math.abs(latDist) < coneHalfW) {
        const sign = latDist >= -0.02 ? 1 : -1;
        const depthFade = 1 - Math.max(0, fwdDist) / coneRange;
        const latPush = (coneHalfW - Math.abs(latDist)) * (0.42 + 0.52 * depthFade);
        dx += rightX * sign * latPush;
        dz += rightZ * sign * latPush;
        pushed = true;
      }
    }
    return { dx, dz, pushed };
  }
  var TEAM_ACCENT_PALETTE = {
    blue: {
      primaryHex: "#1D8CFF",
      secondaryHex: "#0A4CC7",
      emissiveHex: "#1A7FFF",
      emissiveIntensity: 0.62,
      tagHex: "#2294FF",
      tagTextHex: "#EAF5FF",
      clothTintHex: "#2A6BD6",
      clothTintMix: 0.28
    },
    red: {
      primaryHex: "#FF2D2D",
      secondaryHex: "#B91414",
      emissiveHex: "#FF2626",
      emissiveIntensity: 0.66,
      tagHex: "#FF3B30",
      tagTextHex: "#FFEAEA",
      clothTintHex: "#D1322A",
      clothTintMix: 0.26
    }
  };
  var HUD_SCHEMA_VERSION = 3;
  var HUD_STORAGE_KEY = "polygun_hud_layout_v3";
  var HUD_REGISTRY_V3 = [
    // Left: large thin white ring joystick + tucked sprint toggle above
    { id: "joystick", label: "Joystick", anchor: "bl", offsetX: 10.5, offsetY: 19.5, scale: 1.12, opacity: 0.9, visible: true, dockable: false, color: "#ffffff", sel: '[data-hud-id="joystick"]' },
    { id: "sprint", label: "Sprint", anchor: "bl", offsetX: 4.5, offsetY: 43, scale: 0.84, opacity: 0.78, visible: true, dockable: false, color: "#e2e8f0", sel: '[data-hud-id="sprint"]' },
    // Right arc: jump bottom corner, reload beside, fire primary, knife/aim/medkit/grenade fanning cleanly up-right
    { id: "stand", label: "Jump", anchor: "br", offsetX: 5, offsetY: 11.5, scale: 0.96, opacity: 0.94, visible: true, dockable: false, color: "#ffffff", sel: '[data-hud-id="stand"]' },
    { id: "reload", label: "Reload", anchor: "br", offsetX: 13.8, offsetY: 11.5, scale: 1, opacity: 0.95, visible: true, dockable: false, color: "#ffffff", sel: '[data-hud-id="reload"]' },
    { id: "fire", label: "Fire", anchor: "br", offsetX: 8.6, offsetY: 28, scale: 1.08, opacity: 0.95, visible: true, dockable: false, color: "#ffffff", sel: '[data-hud-id="fire"]' },
    { id: "aim", label: "Aim", anchor: "br", offsetX: 18, offsetY: 25.5, scale: 0.96, opacity: 0.92, visible: true, dockable: false, color: "#ffffff", sel: '[data-hud-id="aim"]' },
    { id: "knife", label: "Knife", anchor: "br", offsetX: 15.8, offsetY: 43.5, scale: 0.92, opacity: 0.92, visible: true, dockable: false, color: "#ffffff", sel: '[data-hud-id="knife"]' },
    { id: "heal", label: "Heal", anchor: "br", offsetX: 8, offsetY: 47, scale: 0.9, opacity: 0.92, visible: true, dockable: false, color: "#ffffff", sel: '[data-hud-id="medkit"]' },
    { id: "medkit", label: "Medkit", anchor: "br", offsetX: 8, offsetY: 47, scale: 0.9, opacity: 0.92, visible: true, dockable: false, color: "#ffffff", sel: '[data-hud-id="medkit"]' },
    { id: "grenade", label: "Grenade", anchor: "br", offsetX: 13.5, offsetY: 60.5, scale: 0.9, opacity: 0.92, visible: true, dockable: false, color: "#ffffff", sel: '[data-hud-id="grenade"]' },
    // Tucked secondary buttons so they never clutter combat sightlines
    { id: "crouch", label: "Crouch", anchor: "br", offsetX: 22.8, offsetY: 11.5, scale: 0.84, opacity: 0.8, visible: true, dockable: false, color: "#e2e8f0", sel: '[data-hud-id="crouch"]' },
    { id: "swap", label: "Swap", anchor: "bc", offsetX: 24, offsetY: 6.5, scale: 0.8, opacity: 0.78, visible: false, dockable: false, color: "#e2e8f0", sel: '[data-hud-id="swap"]' },
    // Bottom center: compact blue/yellow owned weapon cards
    { id: "weaponBar", label: "Weapon Bar", anchor: "bc", offsetX: 0, offsetY: 6.8, scale: 1, opacity: 0.98, visible: true, dockable: false, color: "#2b7fff", sel: '[data-hud-id="weaponBar"]' },
    // Moved out of top-right kill feed zone; coinPill lives in shop/pause, shop shows only at spawn
    { id: "coinPill", label: "Coin Pill", anchor: "tl", offsetX: 18, offsetY: 16, scale: 0.9, opacity: 0.96, visible: false, dockable: true, color: "#fbbf24", sel: '[data-hud-id="coinPill"]' },
    { id: "shop", label: "Shop", anchor: "tl", offsetX: 2.2, offsetY: 22.5, scale: 0.92, opacity: 0.96, visible: true, dockable: true, color: "#facc15", sel: '[data-hud-id="shop"]' }
  ];
  var VIEWMODEL_PRESETS = {
    rifle: {
      scaleMult: 1.0,
      adsScaleMult: 1.0,
      offsetX: 0,
      offsetY: 0,
      offsetZ: 0,
      rotYDeg: 0,
      rotXDeg: 0,
      fovDeg: 62,
      adsFovDeg: 62,
      gunmetalHex: "#1a2029",
      accentHex: "#F2A922"
    },
    smg: {
      scaleMult: 1.0,
      adsScaleMult: 1.0,
      offsetX: 0,
      offsetY: 0,
      offsetZ: 0,
      rotYDeg: 0,
      rotXDeg: 0,
      fovDeg: 62,
      adsFovDeg: 62,
      gunmetalHex: "#1d232d",
      accentHex: "#38BDF8"
    },
    shotgun: {
      scaleMult: 1.0,
      adsScaleMult: 1.0,
      offsetX: 0,
      offsetY: 0,
      offsetZ: 0,
      rotYDeg: 0,
      rotXDeg: 0,
      fovDeg: 62,
      adsFovDeg: 62,
      gunmetalHex: "#1a1f28",
      accentHex: "#E0533C"
    },
    sniper: {
      scaleMult: 1.0,
      adsScaleMult: 1.0,
      offsetX: 0,
      offsetY: 0,
      offsetZ: 0,
      rotYDeg: 0,
      rotXDeg: 0,
      fovDeg: 62,
      adsFovDeg: 62,
      gunmetalHex: "#181d25",
      accentHex: "#84CC16"
    },
    lmg: {
      scaleMult: 1.0,
      adsScaleMult: 1.0,
      offsetX: 0,
      offsetY: 0,
      offsetZ: 0,
      rotYDeg: 0,
      rotXDeg: 0,
      fovDeg: 62,
      adsFovDeg: 62,
      gunmetalHex: "#1a1f27",
      accentHex: "#F59E0B"
    },
    pistol: {
      scaleMult: 1.0,
      adsScaleMult: 1.0,
      offsetX: 0,
      offsetY: 0,
      offsetZ: 0,
      rotYDeg: 0,
      rotXDeg: 0,
      fovDeg: 62,
      adsFovDeg: 62,
      gunmetalHex: "#1c222b",
      accentHex: "#FACC15"
    }
  };
  var OUTPOST_BRAVO_LOOK_V2 = {
    // Bright saturated sky + warm orange-ochre desert floor + strong sun/cool fill contrast
    zenith: "#0B63F6",
    mid: "#38A2FF",
    horizon: "#A9DCFF",
    dunesColor: "#C97B38",
    fogColor: "#9ED2FF",
    fogNear: 130,
    fogFar: 360,
    sunColor: "#FFE1A3",
    sunIntensity: 2.55,
    sunElevationDeg: 46,
    sunAzimuthDeg: 42,
    hemiSky: "#63B8FF",
    hemiGround: "#D9863B",
    hemiIntensity: 0.88,
    fillColor: "#5DA6FF",
    fillIntensity: 0.34,
    worldEnvIntensity: 0.28,
    // Linear/No-wash tone mapping preserves vivid orange-ochre sand & deep barn red
    // (ACES=4 mutes warm reds & oranges under bright outdoor daylight)
    toneMapping: 1,
    // THREE.LinearToneMapping
    exposure: 0.96,
    saturation: 1.16,
    contrast: 1.06,
    sandTint: "#D88940",
    buildingTint: "#B9241C",
    crateTint: "#C8843F",
    contactShadowOpacity: 0.62,
    characterShadowScale: 1.38,
    cloudOpacity: 0.98
  };

  // src/game/tdmModeRuntime.ts
  function safeReadPrefs() {
    try {
      if (typeof window === "undefined" || !window.localStorage) {
        return { mapId: "outpost_bravo", difficultyId: "normal" };
      }
      const raw = window.localStorage.getItem(TDM_PREFS_STORAGE_KEY);
      if (!raw) return { mapId: "outpost_bravo", difficultyId: "normal" };
      const parsed = JSON.parse(raw);
      return {
        mapId: normalizeMapId(parsed?.mapId),
        difficultyId: normalizeDifficultyId(parsed?.difficultyId)
      };
    } catch {
      return { mapId: "outpost_bravo", difficultyId: "normal" };
    }
  }
  function safeSavePrefs(prefs) {
    try {
      if (typeof window === "undefined" || !window.localStorage) return;
      window.localStorage.setItem(TDM_PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
    }
  }
  var currentPrefs = safeReadPrefs();
  var activeTracker = createLoadingTracker();
  function applyMapAtmosphere(engine, rawMapId) {
    const mapId = normalizeMapId(rawMapId ?? currentPrefs.mapId);
    const preset = TDM_MAPS[mapId];
    const w = typeof window !== "undefined" ? window : null;
    if (!w) return mapId;
    w.__SKY_CFG__ = Object.assign({}, w.__SKY_CFG__ || {}, preset.skyCfg);
    if (engine) {
      engine.selectedMapId = mapId;
      try {
        if (typeof engine._applySkyConfig === "function") {
          engine._applySkyConfig();
        }
      } catch {
      }
      try {
        const sky = preset.skyCfg;
        if (engine.worldScene?.background?.set) {
          engine.worldScene.background.set(sky.horizon);
        }
        if (engine.worldScene?.fog?.color?.set) {
          engine.worldScene.fog.color.set(sky.fogColor);
          engine.worldScene.fog.near = sky.fogNear;
          engine.worldScene.fog.far = sky.fogFar;
        }
        if (engine._linearFog?.color?.set) {
          engine._linearFog.color.set(sky.fogColor);
          engine._linearFog.near = sky.fogNear;
          engine._linearFog.far = sky.fogFar;
        }
        if (engine._sunLight) {
          engine._sunLight.color?.set?.(sky.sunColor);
          engine._sunLight.intensity = sky.sunIntensity;
        }
        if (engine._hemiLight) {
          engine._hemiLight.color?.set?.(sky.hemiSky);
          engine._hemiLight.groundColor?.set?.(sky.hemiGround);
          engine._hemiLight.intensity = sky.hemiIntensity;
        }
        if (engine._fillLight) {
          engine._fillLight.color?.set?.(sky.fillColor);
          engine._fillLight.intensity = sky.fillIntensity;
        }
        if (engine.renderer && typeof engine.renderer.toneMappingExposure === "number") {
          engine.renderer.toneMapping = mapId === "outpost_bravo" ? 1 : 4;
          engine.renderer.toneMappingExposure = sky.exposure;
        }
        if (engine._contactShadowMat) {
          engine._contactShadowMat.opacity = mapId === "outpost_bravo" ? 0.62 : 0.54;
          engine._contactShadowMat.needsUpdate = true;
        }
        if (engine._dunesMat?.color?.set) {
          engine._dunesMat.color.set(sky.dunesColor);
        }
      } catch {
      }
      try {
        const mapRoot = engine._mapRoot;
        const T = w.__TASK_B_THREE__;
        if (mapRoot && T?.Color) {
          const tintColor = new T.Color(preset.materialTint);
          const mix = preset.materialTintMix;
          const visited = /* @__PURE__ */ new Set();
          mapRoot.traverse((obj) => {
            if (!obj || !obj.isMesh || !obj.material) return;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const mat of mats) {
              if (!mat || visited.has(mat) || !mat.color) continue;
              visited.add(mat);
              if (!mat._tdmOrigColor && typeof mat.color.clone === "function") {
                mat._tdmOrigColor = mat.color.clone();
              }
              if (mat._tdmOrigColor && typeof mat.color.copy === "function") {
                mat.color.copy(mat._tdmOrigColor);
                if (mix > 0 && typeof mat.color.lerp === "function") {
                  mat.color.lerp(tintColor, mix);
                }
                mat.needsUpdate = true;
              }
            }
          });
        }
      } catch {
      }
      try {
        if (engine.renderFrame) engine.renderFrame();
      } catch {
      }
    }
    return mapId;
  }
  function getPrefs() {
    return { ...currentPrefs };
  }
  function setSelectedMap(mapId, engine) {
    const next = normalizeMapId(mapId);
    currentPrefs = { ...currentPrefs, mapId: next };
    safeSavePrefs(currentPrefs);
    const targetEngine = engine || (typeof window !== "undefined" ? window.__GAME_ENGINE__ : null);
    applyMapAtmosphere(targetEngine, next);
    try {
      if (targetEngine && typeof targetEngine.pushHudSnapshot === "function") {
        targetEngine.pushHudSnapshot();
      }
    } catch {
    }
    return next;
  }
  function setSelectedDifficulty(difficultyId, engine) {
    const next = normalizeDifficultyId(difficultyId);
    currentPrefs = { ...currentPrefs, difficultyId: next };
    safeSavePrefs(currentPrefs);
    const targetEngine = engine || (typeof window !== "undefined" ? window.__GAME_ENGINE__ : null);
    if (targetEngine) {
      targetEngine.selectedDifficultyId = next;
      try {
        if (typeof targetEngine.pushHudSnapshot === "function") {
          targetEngine.pushHudSnapshot();
        }
      } catch {
      }
    }
    return next;
  }
  function resetLoadingProgress(engine) {
    activeTracker = createLoadingTracker();
    const snap = activeTracker.getSnapshot();
    if (engine) {
      engine.loadingProgress = snap;
      try {
        engine.pushHudSnapshot?.();
      } catch {
      }
    }
    return snap;
  }
  function reportLoadingStage(engine, stageId, fraction, labelOverride) {
    const snap = activeTracker.updateStage(stageId, fraction, labelOverride);
    if (engine) {
      engine.loadingProgress = snap;
      try {
        if (typeof engine.pushHudSnapshot === "function") {
          const now = typeof performance !== "undefined" ? performance.now() : Date.now();
          const prev = engine._lastLoadHudPush || 0;
          if (snap.done || fraction >= 0.999 || now - prev > 40) {
            engine._lastLoadHudPush = now;
            engine.pushHudSnapshot();
          }
        }
      } catch {
      }
    }
    return snap;
  }
  function completeLoadingProgress(engine) {
    const snap = activeTracker.complete();
    if (engine) {
      engine.loadingProgress = snap;
      try {
        engine.pushHudSnapshot?.();
      } catch {
      }
    }
    return snap;
  }
  function applyBotSpawnProtectVisual(mats, protectedActive) {
    if (!mats || !mats.length) return;
    for (let i = 0; i < mats.length; i++) {
      const m = mats[i];
      if (!m || !m.emissive) continue;
      if (protectedActive) {
        m.emissive.setRGB(0.08, 0.34, 0.52);
      } else {
        m.emissive.setRGB(0, 0, 0);
      }
    }
  }
  var api = {
    TDM_TARGET_KILLS,
    TDM_DURATION_SEC,
    TDM_TEAM_SIZE,
    TDM_RESPAWN_SEC,
    TDM_SPAWN_PROTECT_SEC,
    TDM_MAPS,
    TDM_MAP_LIST,
    TDM_DIFFICULTIES,
    TDM_DIFFICULTY_LIST,
    TDM_ROSTER_BOTS,
    LOADING_STAGES,
    normalizeMapId,
    normalizeDifficultyId,
    getPrefs,
    getSelectedMapId: () => currentPrefs.mapId,
    getSelectedDifficultyId: () => currentPrefs.difficultyId,
    getMapPreset: (id) => TDM_MAPS[normalizeMapId(id ?? currentPrefs.mapId)],
    getDifficultyConfig: (id) => TDM_DIFFICULTIES[normalizeDifficultyId(id ?? currentPrefs.difficultyId)],
    setSelectedMap,
    setSelectedDifficulty,
    applyMapAtmosphere,
    createMatchStatsLedger,
    recordDamageStat,
    recordKillStat,
    computeParticipantScore,
    computeMvp,
    buildMatchSummary,
    evaluateTdmOutcome,
    scaleBotCombatStats,
    selectSafestSpawn,
    formatMatchClock,
    resetLoadingProgress,
    reportLoadingStage,
    completeLoadingProgress,
    getLoadingProgress: () => activeTracker.getSnapshot(),
    applyBotSpawnProtectVisual
  };
  function liftClipHipsZ(clip, liftZ) {
    if (!clip || !Array.isArray(clip.tracks) || !liftZ || clip.__polyHipLifted) return;
    clip.__polyHipLifted = true;
    for (let i = 0; i < clip.tracks.length; i++) {
      const tr = clip.tracks[i];
      if (!tr || typeof tr.name !== "string") continue;
      if (tr.name.includes("DEF-hips") && tr.name.endsWith(".position") && tr.values) {
        const vals = tr.values;
        for (let j = 2; j < vals.length; j += 3) {
          vals[j] += liftZ;
        }
      }
    }
  }
  function patchLocomotionClips(clipsMap, _T) {
    if (!clipsMap) return false;
    if (clipsMap.__polyLocoPatched) return true;
    clipsMap.__polyLocoPatched = true;
    if (clipsMap.ar_strafe_left) {
      liftClipHipsZ(clipsMap.ar_strafe_left, LOCOMOTION_FIX_CONFIG.strafeHipLiftM);
    }
    if (clipsMap.ar_strafe_right) {
      liftClipHipsZ(clipsMap.ar_strafe_right, LOCOMOTION_FIX_CONFIG.strafeHipLiftM);
    }
    if (clipsMap.ar_walk && !clipsMap.ar_walk_back && typeof clipsMap.ar_walk.clone === "function") {
      const wb = clipsMap.ar_walk.clone();
      wb.name = "ar_walk_back";
      const dur = Math.max(0.05, wb.duration || 0.77);
      const idleClip = clipsMap.ar_idle;
      for (let i = 0; i < wb.tracks.length; i++) {
        const tr = wb.tracks[i];
        if (!tr || !tr.times || !tr.values) continue;
        const n = tr.times.length;
        if (n < 2) continue;
        const stride = Math.max(1, Math.round(tr.values.length / n));
        const newTimes = new Float32Array(n);
        const newVals = new Float32Array(tr.values.length);
        for (let k = 0; k < n; k++) {
          const src = n - 1 - k;
          newTimes[k] = Math.max(0, Math.min(dur, dur - tr.times[src]));
          for (let c = 0; c < stride; c++) {
            newVals[k * stride + c] = tr.values[src * stride + c];
          }
        }
        if (typeof tr.name === "string" && tr.name.includes("DEF-hips") && tr.name.endsWith(".position")) {
          for (let j = 2; j < newVals.length; j += 3) {
            newVals[j] += LOCOMOTION_FIX_CONFIG.walkBackHipLiftM;
          }
        }
        if (idleClip && typeof tr.name === "string" && /DEF-(spine001|spine002|spine003)/.test(tr.name) && tr.name.endsWith(".quaternion")) {
          const idleTr = idleClip.tracks.find((it) => it && it.name === tr.name);
          if (idleTr && idleTr.values && idleTr.values.length >= 4) {
            const ix = idleTr.values[0], iy = idleTr.values[1], iz = idleTr.values[2], iw = idleTr.values[3];
            for (let k = 0; k < n; k++) {
              const b = k * 4;
              let qx = newVals[b] * 0.55 + ix * 0.45;
              let qy = newVals[b + 1] * 0.55 + iy * 0.45;
              let qz = newVals[b + 2] * 0.55 + iz * 0.45;
              let qw = newVals[b + 3] * 0.55 + iw * 0.45;
              const len = Math.hypot(qx, qy, qz, qw) || 1;
              newVals[b] = qx / len;
              newVals[b + 1] = qy / len;
              newVals[b + 2] = qz / len;
              newVals[b + 3] = qw / len;
            }
          }
        }
        tr.times = newTimes;
        tr.values = newVals;
      }
      clipsMap.ar_walk_back = wb;
    }
    return true;
  }
  function resolveViewClass(weaponId) {
    const w = String(weaponId || "ar").toLowerCase();
    if (w.includes("pistol") || w.includes("pst_") || w.includes("deagle") || w.includes("glock") || w.includes("revolver")) return "pistol";
    if (w.includes("smg") || w.includes("mp5") || w.includes("ump") || w.includes("p90")) return "smg";
    if (w.includes("shotgun") || w.includes("sg_")) return "shotgun";
    if (w.includes("sniper") || w.includes("awp") || w.includes("sr_") || w.includes("marksman")) return "sniper";
    if (w.includes("lmg") || w.startsWith("mg_") || w.includes("_mg_")) return "lmg";
    return "rifle";
  }
  function applyBotTeamFade(bot, playerPos, isAlly) {
    if (!bot || !bot.root || !playerPos || !bot.pos) return;
    const dist = Math.hypot(bot.pos.x - playerPos.x, bot.pos.z - playerPos.z);
    const op = computeTeammateFadeOpacity(dist, isAlly);
    const prevOp = typeof bot._polyFadeOp === "number" ? bot._polyFadeOp : 1;
    if (Math.abs(prevOp - op) < 0.02 && bot._polyFadeInit) return;
    bot._polyFadeInit = true;
    bot._polyFadeOp = op;
    if (isAlly && op <= 0.02) {
      bot.root.visible = false;
      const wHide = bot.anim && (bot.anim.catalogWeaponHolder || bot.anim.currentWeaponObj);
      if (wHide) wHide.visible = false;
      return;
    }
    if (bot.alive) {
      bot.root.visible = true;
    }
    const mats = [];
    const seen = /* @__PURE__ */ new Set();
    if (Array.isArray(bot.meshMaterials)) {
      for (let i = 0; i < bot.meshMaterials.length; i++) {
        const m = bot.meshMaterials[i];
        if (m && !seen.has(m)) {
          seen.add(m);
          mats.push(m);
        }
      }
    }
    if (typeof bot.root.traverse === "function") {
      bot.root.traverse((obj) => {
        if (!obj || !obj.isMesh || !obj.material) return;
        const ms = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (let i = 0; i < ms.length; i++) {
          const m = ms[i];
          if (m && !seen.has(m)) {
            seen.add(m);
            mats.push(m);
          }
        }
      });
    }
    const needAlpha = op < 0.985;
    for (let i = 0; i < mats.length; i++) {
      const m = mats[i];
      if (!m) continue;
      if (needAlpha) {
        if (!m._polyOrigTransSaved) {
          m._polyOrigTransSaved = true;
          m._polyOrigTrans = !!m.transparent;
          m._polyOrigDepth = m.depthWrite !== false;
          m._polyOrigOpacity = typeof m.opacity === "number" ? m.opacity : 1;
        }
        m.transparent = true;
        m.depthWrite = false;
        m.opacity = op * m._polyOrigOpacity;
      } else if (m._polyOrigTransSaved) {
        m.transparent = m._polyOrigTrans;
        m.depthWrite = m._polyOrigDepth;
        m.opacity = typeof m._polyOrigOpacity === "number" ? m._polyOrigOpacity : 1;
        m._polyOrigTransSaved = false;
      }
    }
    const wObj = bot.anim && (bot.anim.catalogWeaponHolder || bot.anim.currentWeaponObj);
    if (wObj && bot.weapon !== "knife" && bot.weapon !== "grenade") {
      wObj.visible = (!isAlly || dist > 1.35) && (!wObj.children || wObj.children.length > 0);
    }
  }
  var redesignApi = {
    LOCOMOTION_FIX_CONFIG,
    TEAM_ACCENT_PALETTE,
    HUD_SCHEMA_VERSION,
    HUD_STORAGE_KEY,
    HUD_REGISTRY_V3,
    VIEWMODEL_PRESETS,
    OUTPOST_BRAVO_LOOK_V2,
    computeDirectionalWeights,
    computeTeammateFadeOpacity,
    computeBotPlayerRepulsion,
    patchLocomotionClips,
    resolveViewClass,
    getViewmodelPreset: (weaponId) => VIEWMODEL_PRESETS[resolveViewClass(weaponId)],
    applyBotTeamFade
  };
  if (typeof window !== "undefined") {
    window.__TDM_MODE__ = api;
    window.__POLY_REDESIGN__ = redesignApi;
  }
  var tdmModeRuntime_default = api;
})();
