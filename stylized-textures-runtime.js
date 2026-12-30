(() => {
  // src/game/stylizedTextures.ts
  var STYLIZED_TEXTURE_SPECS = {
    wood: {
      key: "wood",
      fileName: "tex_wood.jpg",
      tileSizeM: 2.2,
      roughness: 0.9,
      metalness: 0,
      bumpScale: 0.04,
      envMapIntensity: 0.09,
      surfaceTag: "wood"
    },
    red_barn: {
      key: "red_barn",
      fileName: "tex_red_barn.jpg",
      tileSizeM: 3.4,
      roughness: 0.88,
      metalness: 0,
      bumpScale: 0.045,
      envMapIntensity: 0.1,
      surfaceTag: "wood"
    },
    roof: {
      key: "roof",
      fileName: "tex_roof.jpg",
      tileSizeM: 2.6,
      roughness: 0.44,
      metalness: 0.28,
      bumpScale: 0.05,
      envMapIntensity: 0.48,
      surfaceTag: "metal"
    },
    ground: {
      key: "ground",
      fileName: "tex_ground.jpg",
      tileSizeM: 7.5,
      roughness: 0.96,
      metalness: 0,
      bumpScale: 0.04,
      envMapIntensity: 0.05,
      surfaceTag: "sand"
    },
    painted_metal: {
      key: "painted_metal",
      fileName: "tex_painted_metal.jpg",
      tileSizeM: 2.4,
      roughness: 0.38,
      metalness: 0.3,
      bumpScale: 0.022,
      envMapIntensity: 0.52,
      surfaceTag: "metal"
    },
    metal_rust: {
      key: "metal_rust",
      fileName: "tex_metal_rust.jpg",
      tileSizeM: 2.4,
      roughness: 0.72,
      metalness: 0.42,
      bumpScale: 0.04,
      envMapIntensity: 0.38,
      surfaceTag: "metal"
    },
    container: {
      key: "container",
      fileName: "tex_container.jpg",
      tileSizeM: 3,
      roughness: 0.4,
      metalness: 0.3,
      bumpScale: 0.055,
      envMapIntensity: 0.52,
      surfaceTag: "metal"
    },
    hay: {
      key: "hay",
      fileName: "tex_hay.jpg",
      tileSizeM: 1.5,
      roughness: 0.96,
      metalness: 0,
      bumpScale: 0.06,
      envMapIntensity: 0.06,
      surfaceTag: "wood"
    }
  };
  var STYLIZED_TEXTURE_KEYS = [
    "wood",
    "red_barn",
    "roof",
    "ground",
    "metal_rust",
    "container",
    "hay"
  ];
  var ALL_CANVAS_KEYS = [
    ...STYLIZED_TEXTURE_KEYS,
    "painted_metal"
  ];
  var REQUESTED_TEXTURE_FILES = STYLIZED_TEXTURE_KEYS.map(
    (k) => STYLIZED_TEXTURE_SPECS[k].fileName
  );
  function mapMaterialToTextureKey(matName, meshName) {
    const mat = String(matName || "").toLowerCase();
    const mesh = String(meshName || "").toLowerCase();
    const combined = `${mat} ${mesh}`;
    if (/carmaterial/i.test(mat)) return null;
    if (/window_glass|lampglobe|decal|shadow|targetface|scrub|foliage|cactus|leaf|leaves|desert_rock/i.test(combined)) {
      return null;
    }
    if (/windowglass|win[ns]_?\d|winew|winns/i.test(mesh) && !/frame|mul/i.test(mesh)) {
      return null;
    }
    if (/intelcase|intellatch|doorlamp/i.test(mesh)) return null;
    if (/container_|corrugatedhull|red_container|green_container|courtyard_.*container/i.test(combined)) {
      return "container";
    }
    if (/roof|ridgecap|opsroofdeck|towerroof|leantoroof|canopyroof|overhangroof|gableroof|camonetroof/i.test(combined)) {
      return "roof";
    }
    if (/hay|bale|sandbag|whitesack|bermbag|trenchwall|burlap|tarp/i.test(combined)) {
      return "hay";
    }
    if (/building_white_siding|cabinwalls|cabinbody|mainbody|opsbody|upperhall|baybackwall|bayeastwall|baywestwall|frontpier|frontheader|barn|red_barn/i.test(
      combined
    )) {
      return "red_barn";
    }
    if (/wood|timber|crate|pallet|bench|lumber|fence|picket|slat|railtop|railbot|windowframe|win.*frame|win.*mul|doorframe|entrydoor|eastdoor|westdoor|cav|palm_trunk|trunk|branch/i.test(
      combined
    )) {
      return "wood";
    }
    if (/oiltank|tanktrap|wirecoil|wirepost|strand|\brust\b/i.test(combined) && !/drum|gate_barrier|streetlamp|perimeter_fence|container|steel_galvanized|steel_iron/i.test(combined)) {
      return "metal_rust";
    }
    if (/drum|steel|metal|elecbox|watertank|riserpipe|bridge|hvac|ammo_case|perimeter_fence|streetlamp|lamppole|lamparm|doorlockbar|gate_barrier|gatepedestal|mast|dish|towerleg|midbeam|midrail|toprail|ladder|rackpost|rackrail|cornerpost/i.test(
      combined
    )) {
      return "painted_metal";
    }
    if (/desert_sand|desert_ground|trench_excavated_dirt|trenchdirt|trenchfloor|helipad|concrete|brick|foundation|plinth|entrystep|weststep|southstep|apron|pad|parapet|jersey|barrier|ground|terrain|floor|sandstone|salmon/i.test(
      combined
    )) {
      return "ground";
    }
    return "ground";
  }
  function computeBoxProjectedUV(wx, wy, wz, nx, ny, nz, tileSizeM) {
    const safeTile = Math.max(0.25, tileSizeM || 2);
    const ax = Math.abs(nx);
    const ay = Math.abs(ny);
    const az = Math.abs(nz);
    if (ay >= ax && ay >= az) {
      return [wx / safeTile, wz / safeTile];
    }
    if (ax >= ay && ax >= az) {
      return [wz / safeTile, wy / safeTile];
    }
    return [wx / safeTile, wy / safeTile];
  }
  function shouldReplacePlainBox(meshName) {
    const nm = String(meshName || "");
    if (!nm) return false;
    return /^(Box\d+|InteriorCrate\d*|ShedCrate\d*|ShelterCrate\d*|Crate_[A-Za-z0-9_]+|TopCrate\d*|ShedDrum_?\d*|Yard_Drum_?\d*|AmmoStack\d*|AmmoStackTop|TarpPallet\d*|WhiteSackStack|TireStack_?\d*|SalmonChest|LeftAmmoChest)$/i.test(
      nm
    );
  }
  function choosePropReplacementKind(meshName, index, widthM, heightM, depthM) {
    const nm = meshName.toLowerCase();
    if (/drum|barrel/.test(nm)) return "barrel";
    if (/tire|tyre/.test(nm)) return "tyre";
    if (/sack|hay|bale|tarp/.test(nm)) return "hay_bale";
    const horizMax = Math.max(widthM, depthM);
    const horizMin = Math.max(0.05, Math.min(widthM, depthM));
    if (horizMax / horizMin > 3.2 && heightM < 2.2) return "fence";
    if (/crate|chest|ammo/.test(nm)) {
      const cycle = ["crate", "crate", "hay_bale", "barrel", "crate", "tyre"];
      return cycle[Math.abs(index) % cycle.length];
    }
    const all = ["crate", "barrel", "hay_bale", "tyre", "fence"];
    return all[Math.abs(index) % all.length];
  }
  function classifyArchitecturalTrim(meshName) {
    const nm = String(meshName || "");
    if (/^(EntryDoor|EastDoor|WestDoor)$/i.test(nm)) return { kind: "door" };
    if (/^(WindowGlass_\d+|WinN_\d+|WinS_\d+|WinEW_?\d*|WinNS_?\d*)$/i.test(nm)) return { kind: "window" };
    if (/^(MainBody|OpsBody|CabinWalls|CabinBody(_\d+)?|UpperHall)$/i.test(nm)) return { kind: "building" };
    return null;
  }
  function computeContainerTint(matName, meshName) {
    const text = `${matName || ""} ${meshName || ""}`.toLowerCase();
    if (/rust_red|red_container/.test(text)) return 13920858;
    if (/olive_green|green_container/.test(text)) return 9347182;
    if (/steel_blue|blue_container/.test(text)) return 7312824;
    return 16777215;
  }

  // src/game/stylizedTexturesRuntime.ts
  var REPEAT_WRAPPING = 1e3;
  var LINEAR_FILTER = 1006;
  var LINEAR_MIPMAP_LINEAR = 1008;
  var TEXTURE_PUBLIC_FOLDER = "./ (same folder as index.html)";
  var TEXTURE_WEB_BASE = "./";
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  function clampByte(n) {
    return n < 0 ? 0 : n > 255 ? 255 : n | 0;
  }
  function adjustHex(hex, delta) {
    const v = parseInt(hex.replace("#", ""), 16);
    const r = clampByte((v >> 16 & 255) + delta);
    const g = clampByte((v >> 8 & 255) + delta);
    const b = clampByte((v & 255) + delta);
    return `rgb(${r},${g},${b})`;
  }
  function makeCanvasPair(size = 512) {
    const albedoCanvas = document.createElement("canvas");
    albedoCanvas.width = size;
    albedoCanvas.height = size;
    const albedoCtx = albedoCanvas.getContext("2d");
    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bumpCtx = bumpCanvas.getContext("2d");
    bumpCtx.fillStyle = "#808080";
    bumpCtx.fillRect(0, 0, size, size);
    return { albedoCanvas, albedoCtx, bumpCanvas, bumpCtx };
  }
  function drawWrappedRect(ctx, size, x, y, w, h) {
    for (let ox = -size; ox <= size; ox += size) {
      for (let oy = -size; oy <= size; oy += size) {
        if (x + ox + w < 0 || x + ox > size || y + oy + h < 0 || y + oy > size) continue;
        ctx.fillRect(x + ox, y + oy, w, h);
      }
    }
  }
  function drawWrappedEllipse(ctx, size, cx, cy, rx, ry, rot = 0) {
    for (let ox = -size; ox <= size; ox += size) {
      for (let oy = -size; oy <= size; oy += size) {
        const px = cx + ox;
        const py = cy + oy;
        if (px + rx < -40 || px - rx > size + 40 || py + ry < -40 || py - ry > size + 40) continue;
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  function drawBrushStrokeWrapped(ctx, size, x0, y0, len, width, angle, color, alpha = 0.25) {
    const dx = Math.cos(angle) * len;
    const dy = Math.sin(angle) * len;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.globalAlpha = alpha;
    for (let ox = -size; ox <= size; ox += size) {
      for (let oy = -size; oy <= size; oy += size) {
        ctx.beginPath();
        ctx.moveTo(x0 + ox, y0 + oy);
        ctx.quadraticCurveTo(
          x0 + ox + dx * 0.5 + (angle > 0 ? 4 : -4),
          y0 + oy + dy * 0.5 - 2,
          x0 + ox + dx,
          y0 + oy + dy
        );
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function generateWoodCanvases(size = 512) {
    const rng = makeRng(104729);
    const { albedoCanvas, albedoCtx: ctx, bumpCanvas, bumpCtx: bctx } = makeCanvasPair(size);
    const plankCount = 6;
    const plankH = size / plankCount;
    const palette = ["#b78149", "#a9723c", "#c38d53", "#9d6836", "#b87d43", "#ad7640"];
    for (let i = 0; i < plankCount; i++) {
      const y = i * plankH;
      const base = palette[i % palette.length];
      const grad = ctx.createLinearGradient(0, y, 0, y + plankH);
      grad.addColorStop(0, adjustHex(base, 14));
      grad.addColorStop(0.5, base);
      grad.addColorStop(1, adjustHex(base, -18));
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, size, plankH);
      bctx.fillStyle = i % 2 === 0 ? "#929292" : "#858585";
      bctx.fillRect(0, y, size, plankH);
      for (let g = 0; g < 22; g++) {
        const gy = y + 6 + rng() * (plankH - 12);
        const wave = 1.5 + rng() * 3.5;
        const dark = rng() > 0.35;
        ctx.save();
        ctx.strokeStyle = dark ? "#6e4522" : "#d8a86e";
        ctx.globalAlpha = dark ? 0.16 + rng() * 0.16 : 0.14 + rng() * 0.12;
        ctx.lineWidth = 1.2 + rng() * 2.4;
        ctx.beginPath();
        for (let x = 0; x <= size; x += 16) {
          const wy = gy + Math.sin(x / size * Math.PI * 2 * (1 + g % 2) + g) * wave;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
        ctx.restore();
        bctx.save();
        bctx.strokeStyle = dark ? "#606060" : "#a8a8a8";
        bctx.globalAlpha = 0.22;
        bctx.lineWidth = 1.4;
        bctx.beginPath();
        for (let x = 0; x <= size; x += 24) {
          const wy = gy + Math.sin(x / size * Math.PI * 2 + g) * wave;
          if (x === 0) bctx.moveTo(x, wy);
          else bctx.lineTo(x, wy);
        }
        bctx.stroke();
        bctx.restore();
      }
      if (rng() > 0.3) {
        const kx = 50 + rng() * (size - 100);
        const ky = y + plankH * (0.3 + rng() * 0.4);
        const kr = 8 + rng() * 8;
        ctx.save();
        ctx.fillStyle = "#5c381a";
        ctx.globalAlpha = 0.55;
        drawWrappedEllipse(ctx, size, kx, ky, kr * 1.4, kr * 0.72, 0);
        ctx.strokeStyle = "#7c4e26";
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.42;
        ctx.beginPath();
        ctx.ellipse(kx, ky, kr * 2, kr * 1.05, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        bctx.fillStyle = "#505050";
        drawWrappedEllipse(bctx, size, kx, ky, kr * 1.2, kr * 0.65, 0);
      }
      const jointX = Math.floor((i * 173 + 96) % (size - 60) + 30);
      ctx.fillStyle = "#4f3016";
      ctx.globalAlpha = 0.72;
      ctx.fillRect(jointX, y, 3, plankH);
      ctx.fillStyle = "#d7ab76";
      ctx.globalAlpha = 0.28;
      ctx.fillRect(jointX + 3, y, 2, plankH);
      ctx.globalAlpha = 1;
      bctx.fillStyle = "#303030";
      bctx.fillRect(jointX, y, 4, plankH);
      for (const ny of [y + 18, y + plankH - 18]) {
        for (const nx of [jointX - 10, jointX + 13]) {
          ctx.fillStyle = "#3f352f";
          ctx.beginPath();
          ctx.arc(nx, ny, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#8b7e74";
          ctx.beginPath();
          ctx.arc(nx - 0.8, ny - 0.8, 1.1, 0, Math.PI * 2);
          ctx.fill();
          bctx.fillStyle = "#c8c8c8";
          bctx.beginPath();
          bctx.arc(nx, ny, 3, 0, Math.PI * 2);
          bctx.fill();
        }
      }
      ctx.fillStyle = "#4a2b13";
      ctx.fillRect(0, y, size, 4);
      ctx.fillStyle = "#e0b37a";
      ctx.globalAlpha = 0.24;
      ctx.fillRect(0, y + 4, size, 3);
      ctx.globalAlpha = 1;
      bctx.fillStyle = "#202020";
      bctx.fillRect(0, y, size, 5);
      bctx.fillStyle = "#bdbdbd";
      bctx.fillRect(0, y + 5, size, 3);
    }
    return { albedoCanvas, bumpCanvas };
  }
  function generateRedBarnCanvases(size = 512) {
    const rng = makeRng(21931);
    const { albedoCanvas, albedoCtx: ctx, bumpCanvas, bumpCtx: bctx } = makeCanvasPair(size);
    const boardCount = 8;
    const boardW = size / boardCount;
    const reds = ["#9e3528", "#a83c2e", "#943025", "#b04234", "#8f2d22", "#a43a2b"];
    for (let i = 0; i < boardCount; i++) {
      const x = i * boardW;
      const base = reds[i % reds.length];
      const grad = ctx.createLinearGradient(x, 0, x + boardW, 0);
      grad.addColorStop(0, adjustHex(base, -18));
      grad.addColorStop(0.2, adjustHex(base, 10));
      grad.addColorStop(0.8, base);
      grad.addColorStop(1, adjustHex(base, -22));
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, boardW, size);
      bctx.fillStyle = i % 2 === 0 ? "#969696" : "#888888";
      bctx.fillRect(x, 0, boardW, size);
      for (let s = 0; s < 18; s++) {
        const sx = x + 4 + rng() * (boardW - 8);
        const sy = rng() * size;
        const len = 45 + rng() * 140;
        const col = rng() > 0.45 ? "#6e1e15" : "#ca5d49";
        drawBrushStrokeWrapped(ctx, size, sx, sy, len, 2 + rng() * 4, Math.PI * 0.5 + (rng() - 0.5) * 0.04, col, 0.16 + rng() * 0.12);
      }
      for (let d = 0; d < 4; d++) {
        const dy = rng() * size;
        ctx.save();
        ctx.fillStyle = "#cf9e7b";
        ctx.globalAlpha = 0.07 + rng() * 0.06;
        drawWrappedEllipse(ctx, size, x + boardW * (0.2 + rng() * 0.6), dy, 10 + rng() * 12, 24 + rng() * 35, 0);
        ctx.restore();
      }
      const battenW = 10;
      ctx.fillStyle = "#47150f";
      ctx.globalAlpha = 0.62;
      ctx.fillRect(x - 2, 0, 4, size);
      ctx.globalAlpha = 1;
      ctx.fillStyle = adjustHex(base, 14);
      ctx.fillRect(x, 0, battenW, size);
      ctx.fillStyle = "#d46c56";
      ctx.globalAlpha = 0.25;
      ctx.fillRect(x + 1, 0, 2, size);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#531912";
      ctx.fillRect(x + battenW, 0, 3, size);
      bctx.fillStyle = "#d2d2d2";
      bctx.fillRect(x, 0, battenW, size);
      bctx.fillStyle = "#242424";
      bctx.fillRect(x + battenW, 0, 4, size);
    }
    return { albedoCanvas, bumpCanvas };
  }
  function generateRoofCanvases(size = 512) {
    const rng = makeRng(44193);
    const { albedoCanvas, albedoCtx: ctx, bumpCanvas, bumpCtx: bctx } = makeCanvasPair(size);
    const rows = 8;
    const cols = 6;
    const rh = size / rows;
    const cw = size / cols;
    const baseSlates = ["#49525e", "#525b66", "#3f4854", "#5c5a57", "#4e545c", "#574e47"];
    ctx.fillStyle = "#2a3038";
    ctx.fillRect(0, 0, size, size);
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const offsetX = r % 2 * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + offsetX;
        const base = baseSlates[Math.floor(rng() * baseSlates.length)];
        const grad = ctx.createLinearGradient(0, y, 0, y + rh);
        grad.addColorStop(0, adjustHex(base, -14));
        grad.addColorStop(0.5, adjustHex(base, 8));
        grad.addColorStop(0.88, base);
        grad.addColorStop(1, adjustHex(base, -24));
        ctx.fillStyle = grad;
        ctx.fillRect(x + 2, y + 1, cw - 4, rh - 2);
        if (rng() > 0.62) {
          ctx.save();
          ctx.fillStyle = rng() > 0.5 ? "#8b6246" : "#657268";
          ctx.globalAlpha = 0.16 + rng() * 0.14;
          drawWrappedEllipse(ctx, size, x + cw * (0.25 + rng() * 0.5), y + rh * 0.55, 16 + rng() * 14, 10 + rng() * 10, 0);
          ctx.restore();
        }
        ctx.fillStyle = "#8b99a8";
        ctx.globalAlpha = 0.18;
        ctx.fillRect(x + 3, y + rh - 6, cw - 6, 3);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#1b2026";
        ctx.globalAlpha = 0.65;
        ctx.fillRect(x + 2, y + rh - 3, cw - 4, 4);
        ctx.globalAlpha = 1;
        const bGrad = bctx.createLinearGradient(0, y, 0, y + rh);
        bGrad.addColorStop(0, "#555555");
        bGrad.addColorStop(0.85, "#c8c8c8");
        bGrad.addColorStop(1, "#202020");
        bctx.fillStyle = bGrad;
        bctx.fillRect(x + 2, y + 1, cw - 4, rh - 2);
      }
    }
    for (let i = 0; i < 65; i++) {
      drawBrushStrokeWrapped(
        ctx,
        size,
        rng() * size,
        rng() * size,
        20 + rng() * 44,
        1.8 + rng() * 2.5,
        (rng() - 0.5) * 0.25,
        rng() > 0.5 ? "#c6d1dc" : "#262d36",
        0.08
      );
    }
    return { albedoCanvas, bumpCanvas };
  }
  function generateGroundCanvases(size = 512) {
    const rng = makeRng(88177);
    const { albedoCanvas, albedoCtx: ctx, bumpCanvas, bumpCtx: bctx } = makeCanvasPair(size);
    ctx.fillStyle = "#cfa774";
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);
    const patches = ["#d9b482", "#c39763", "#e0be8f", "#b88b58", "#cda16d"];
    for (let i = 0; i < 90; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const rx = 28 + rng() * 72;
      const ry = 18 + rng() * 42;
      const rot = (rng() - 0.5) * 0.9;
      ctx.save();
      ctx.fillStyle = patches[Math.floor(rng() * patches.length)];
      ctx.globalAlpha = 0.22 + rng() * 0.16;
      drawWrappedEllipse(ctx, size, x, y, rx, ry, rot);
      ctx.restore();
      bctx.save();
      bctx.fillStyle = rng() > 0.5 ? "#969696" : "#6c6c6c";
      bctx.globalAlpha = 0.24;
      drawWrappedEllipse(bctx, size, x, y, rx * 0.9, ry * 0.9, rot);
      bctx.restore();
    }
    for (let r = 0; r < 14; r++) {
      const ry = r / 14 * size + rng() * 14;
      ctx.save();
      ctx.strokeStyle = "#e7c99d";
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 4 + rng() * 5;
      ctx.beginPath();
      for (let x = 0; x <= size; x += 16) {
        const y = ry + Math.sin(x / size * Math.PI * 2 + r * 0.8) * 9;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = "#9f7546";
      ctx.globalAlpha = 0.15;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= size; x += 16) {
        const y = ry + 5 + Math.sin(x / size * Math.PI * 2 + r * 0.8) * 9;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    for (let p = 0; p < 240; p++) {
      const px = rng() * size;
      const py = rng() * size;
      const pr = 1.6 + rng() * 4.8;
      const light = rng() > 0.45;
      ctx.save();
      ctx.fillStyle = light ? "#e8cfa6" : "#8a6540";
      ctx.globalAlpha = 0.26 + rng() * 0.28;
      drawWrappedEllipse(ctx, size, px, py, pr * 1.25, pr * 0.85, rng() * Math.PI);
      ctx.restore();
      bctx.save();
      bctx.fillStyle = light ? "#b8b8b8" : "#585858";
      bctx.globalAlpha = 0.35;
      drawWrappedEllipse(bctx, size, px, py, pr * 1.1, pr * 0.8, 0);
      bctx.restore();
    }
    return { albedoCanvas, bumpCanvas };
  }
  function generateMetalRustCanvases(size = 512) {
    const rng = makeRng(55213);
    const { albedoCanvas, albedoCtx: ctx, bumpCanvas, bumpCtx: bctx } = makeCanvasPair(size);
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, "#727982");
    bg.addColorStop(0.5, "#646b73");
    bg.addColorStop(1, "#797f87");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#8a8a8a";
    bctx.fillRect(0, 0, size, size);
    const half = size / 2;
    ctx.fillStyle = "#33373c";
    ctx.fillRect(0, 0, size, 4);
    ctx.fillRect(0, half - 2, size, 4);
    ctx.fillRect(0, 0, 4, size);
    ctx.fillRect(half - 2, 0, 4, size);
    ctx.fillStyle = "#9aa3ad";
    ctx.globalAlpha = 0.32;
    ctx.fillRect(0, 4, size, 2);
    ctx.fillRect(0, half + 2, size, 2);
    ctx.fillRect(4, 0, 2, size);
    ctx.fillRect(half + 2, 0, 2, size);
    ctx.globalAlpha = 1;
    bctx.fillStyle = "#303030";
    bctx.fillRect(0, 0, size, 5);
    bctx.fillRect(0, half - 2, size, 5);
    bctx.fillRect(0, 0, 5, size);
    bctx.fillRect(half - 2, 0, 5, size);
    for (let i = 0; i < 95; i++) {
      drawBrushStrokeWrapped(
        ctx,
        size,
        rng() * size,
        rng() * size,
        30 + rng() * 90,
        1.5 + rng() * 3,
        (rng() - 0.5) * 0.08,
        rng() > 0.5 ? "#9ba4ad" : "#40464d",
        0.16
      );
    }
    const rustPalette = ["#9a4b26", "#7d3a1f", "#b56131", "#69341d"];
    for (let i = 0; i < 55; i++) {
      const rx = rng() * size;
      const ry = rng() * size;
      const radX = 12 + rng() * 42;
      const radY = 10 + rng() * 30;
      ctx.save();
      ctx.fillStyle = rustPalette[Math.floor(rng() * rustPalette.length)];
      ctx.globalAlpha = 0.24 + rng() * 0.32;
      drawWrappedEllipse(ctx, size, rx, ry, radX, radY, (rng() - 0.5) * 0.6);
      ctx.restore();
      bctx.save();
      bctx.fillStyle = "#606060";
      bctx.globalAlpha = 0.35;
      drawWrappedEllipse(bctx, size, rx, ry, radX * 0.9, radY * 0.9, 0);
      bctx.restore();
    }
    for (const sy of [14, half - 14, half + 14, size - 14]) {
      for (let rx = 20; rx < size; rx += 42) {
        ctx.fillStyle = "#3d4248";
        ctx.beginPath();
        ctx.arc(rx, sy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#adb5bd";
        ctx.beginPath();
        ctx.arc(rx - 1, sy - 1, 1.8, 0, Math.PI * 2);
        ctx.fill();
        bctx.fillStyle = "#e0e0e0";
        bctx.beginPath();
        bctx.arc(rx, sy, 4, 0, Math.PI * 2);
        bctx.fill();
      }
    }
    return { albedoCanvas, bumpCanvas };
  }
  function generateContainerCanvases(size = 512) {
    const rng = makeRng(30971);
    const { albedoCanvas, albedoCtx: ctx, bumpCanvas, bumpCtx: bctx } = makeCanvasPair(size);
    const ribs = 16;
    const ribW = size / ribs;
    for (let i = 0; i < ribs; i++) {
      const x = i * ribW;
      const grad = ctx.createLinearGradient(x, 0, x + ribW, 0);
      grad.addColorStop(0, "#b9bcc0");
      grad.addColorStop(0.18, "#e3e6ea");
      grad.addColorStop(0.55, "#d5d9de");
      grad.addColorStop(0.84, "#92969c");
      grad.addColorStop(1, "#b3b6bb");
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, ribW, size);
      const bGrad = bctx.createLinearGradient(x, 0, x + ribW, 0);
      bGrad.addColorStop(0, "#404040");
      bGrad.addColorStop(0.22, "#dcdcdc");
      bGrad.addColorStop(0.58, "#dadada");
      bGrad.addColorStop(0.85, "#353535");
      bGrad.addColorStop(1, "#404040");
      bctx.fillStyle = bGrad;
      bctx.fillRect(x, 0, ribW, size);
    }
    for (let i = 0; i < 60; i++) {
      drawBrushStrokeWrapped(
        ctx,
        size,
        rng() * size,
        rng() * size,
        36 + rng() * 110,
        2 + rng() * 5,
        Math.PI * 0.5 + (rng() - 0.5) * 0.12,
        rng() > 0.45 ? "#6e523d" : "#f2f4f7",
        0.14 + rng() * 0.12
      );
    }
    const topGrime = ctx.createLinearGradient(0, 0, 0, 42);
    topGrime.addColorStop(0, "rgba(65,45,32,0.42)");
    topGrime.addColorStop(1, "rgba(65,45,32,0)");
    ctx.fillStyle = topGrime;
    ctx.fillRect(0, 0, size, 42);
    const botGrime = ctx.createLinearGradient(0, size - 48, 0, size);
    botGrime.addColorStop(0, "rgba(85,58,36,0)");
    botGrime.addColorStop(1, "rgba(85,58,36,0.46)");
    ctx.fillStyle = botGrime;
    ctx.fillRect(0, size - 48, size, 48);
    return { albedoCanvas, bumpCanvas };
  }
  function generateHayCanvases(size = 512) {
    const rng = makeRng(71237);
    const { albedoCanvas, albedoCtx: ctx, bumpCanvas, bumpCtx: bctx } = makeCanvasPair(size);
    ctx.fillStyle = "#cda24e";
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#707070";
    bctx.fillRect(0, 0, size, size);
    const strawCols = ["#e3be68", "#c6973f", "#f0d285", "#a97b2f", "#d7ad53", "#b88935"];
    for (let i = 0; i < 650; i++) {
      const sx = rng() * size;
      const sy = rng() * size;
      const len = 32 + rng() * 78;
      const ang = (rng() - 0.5) * 0.42;
      const w = 1.6 + rng() * 2.8;
      const col = strawCols[Math.floor(rng() * strawCols.length)];
      drawBrushStrokeWrapped(ctx, size, sx, sy, len, w, ang, col, 0.72 + rng() * 0.25);
      drawBrushStrokeWrapped(
        bctx,
        size,
        sx,
        sy,
        len,
        w,
        ang,
        rng() > 0.35 ? "#c4c4c4" : "#424242",
        0.55
      );
    }
    for (let b = 0; b < 4; b++) {
      const by = (b + 0.5) * (size / 4);
      ctx.save();
      ctx.fillStyle = "#6f4f1c";
      ctx.globalAlpha = 0.22;
      drawWrappedRect(ctx, size, 0, by - 4, size, 8);
      ctx.restore();
      bctx.fillStyle = "#404040";
      drawWrappedRect(bctx, size, 0, by - 4, size, 8);
    }
    return { albedoCanvas, bumpCanvas };
  }
  function generateCleanPaintedMetalCanvases(size = 256) {
    const rng = makeRng(61803);
    const { albedoCanvas, albedoCtx: ctx, bumpCanvas, bumpCtx: bctx } = makeCanvasPair(size);
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, "#cfd6de");
    grad.addColorStop(0.5, "#bfc8d2");
    grad.addColorStop(1, "#d5dce4");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#888888";
    bctx.fillRect(0, 0, size, size);
    const half = Math.floor(size / 2);
    ctx.fillStyle = "rgba(45,54,66,0.18)";
    ctx.fillRect(0, half - 1, size, 2);
    ctx.fillRect(half - 1, 0, 2, size);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(0, half + 1, size, 1);
    ctx.fillRect(half + 1, 0, 1, size);
    bctx.fillStyle = "#626262";
    bctx.fillRect(0, half - 1, size, 2);
    bctx.fillRect(half - 1, 0, 2, size);
    for (let i = 0; i < 42; i++) {
      drawBrushStrokeWrapped(
        ctx,
        size,
        rng() * size,
        rng() * size,
        18 + rng() * 52,
        1 + rng() * 1.6,
        (rng() - 0.5) * 0.05,
        rng() > 0.5 ? "#eef3f8" : "#8b97a6",
        0.12
      );
      drawBrushStrokeWrapped(
        bctx,
        size,
        rng() * size,
        rng() * size,
        18 + rng() * 44,
        1,
        (rng() - 0.5) * 0.05,
        rng() > 0.5 ? "#9c9c9c" : "#747474",
        0.14
      );
    }
    return { albedoCanvas, bumpCanvas };
  }
  function generateCanvasesForKey(key) {
    switch (key) {
      case "wood":
        return generateWoodCanvases(256);
      case "red_barn":
        return generateRedBarnCanvases(256);
      case "roof":
        return generateRoofCanvases(256);
      case "ground":
        return generateGroundCanvases(256);
      case "painted_metal":
        return generateCleanPaintedMetalCanvases(256);
      case "metal_rust":
        return generateMetalRustCanvases(256);
      case "container":
        return generateContainerCanvases(256);
      case "hay":
        return generateHayCanvases(256);
    }
  }
  function configureTexture(tex, T, isSRGB, maxAniso) {
    tex.wrapS = REPEAT_WRAPPING;
    tex.wrapT = REPEAT_WRAPPING;
    tex.minFilter = LINEAR_MIPMAP_LINEAR;
    tex.magFilter = LINEAR_FILTER;
    tex.generateMipmaps = true;
    if (maxAniso > 0) tex.anisotropy = maxAniso;
    if (isSRGB && T.SRGBColorSpace) {
      tex.colorSpace = T.SRGBColorSpace;
    } else if (isSRGB) {
      tex.colorSpace = "srgb";
    }
    tex.needsUpdate = true;
    return tex;
  }
  function buildFallbackTextures(T, maxAniso) {
    const result = {};
    for (const key of ALL_CANVAS_KEYS) {
      const { albedoCanvas, bumpCanvas } = generateCanvasesForKey(key);
      const map = configureTexture(new T.CanvasTexture(albedoCanvas), T, true, maxAniso);
      const bumpMap = configureTexture(new T.CanvasTexture(bumpCanvas), T, false, maxAniso);
      result[key] = {
        map,
        bumpMap,
        source: "canvas",
        fileName: STYLIZED_TEXTURE_SPECS[key].fileName
      };
    }
    return result;
  }
  function loadExternalJpgFromFolder(key, pair, boundMaterials, T, maxAniso, stats, onSettled) {
    const fileName = STYLIZED_TEXTURE_SPECS[key].fileName;
    const url = `${TEXTURE_WEB_BASE}${fileName}`;
    const markFallback = () => {
      pair.source = "canvas";
      if (!stats.canvasFallbackFiles.includes(fileName)) {
        stats.canvasFallbackFiles.push(fileName);
      }
      const existing = stats.textureSources.find((e) => e.key === key);
      if (existing) {
        existing.source = "canvas_fallback";
        existing.url = null;
      } else {
        stats.textureSources.push({ key, fileName, source: "canvas_fallback", url: null });
      }
      onSettled();
    };
    if (typeof window !== "undefined" && window.location && window.location.protocol === "file:") {
      markFallback();
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) {
        markFallback();
        return;
      }
      const prevFallback = pair.map;
      const tex = configureTexture(new T.CanvasTexture(img), T, true, maxAniso);
      pair.map = tex;
      pair.source = "jpg";
      if (!stats.loadedJpgFiles.includes(fileName)) {
        stats.loadedJpgFiles.push(fileName);
      }
      const existing = stats.textureSources.find((e) => e.key === key);
      if (existing) {
        existing.source = "file";
        existing.url = url;
      } else {
        stats.textureSources.push({ key, fileName, source: "file", url });
      }
      for (const mat of boundMaterials) {
        mat.map = tex;
        mat.needsUpdate = true;
      }
      if (prevFallback && prevFallback !== tex && typeof prevFallback.dispose === "function") {
        prevFallback.dispose();
      }
      onSettled();
    };
    img.onerror = () => markFallback();
    img.src = url;
  }
  function applyWorldBoxUVs(mesh, tileSizeM, T, usedGeoSet) {
    const geo = mesh.geometry;
    if (!geo || !geo.attributes || !geo.attributes.position) return false;
    if (mesh.isInstancedMesh || mesh.isSkinnedMesh) return false;
    let targetGeo = geo;
    if (usedGeoSet.has(geo)) {
      targetGeo = geo.clone();
      mesh.geometry = targetGeo;
    }
    usedGeoSet.add(targetGeo);
    if (!targetGeo.attributes.normal) {
      targetGeo.computeVertexNormals();
    }
    const posAttr = targetGeo.attributes.position;
    const normAttr = targetGeo.attributes.normal;
    const count = posAttr.count;
    const uvs = new Float32Array(count * 2);
    const v = new T.Vector3();
    const n = new T.Vector3();
    const mw = mesh.matrixWorld;
    const me = mw.elements;
    for (let i = 0; i < count; i++) {
      v.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i)).applyMatrix4(mw);
      const nx0 = normAttr.getX(i);
      const ny0 = normAttr.getY(i);
      const nz0 = normAttr.getZ(i);
      n.set(
        me[0] * nx0 + me[4] * ny0 + me[8] * nz0,
        me[1] * nx0 + me[5] * ny0 + me[9] * nz0,
        me[2] * nx0 + me[6] * ny0 + me[10] * nz0
      ).normalize();
      const [u, w] = computeBoxProjectedUV(v.x, v.y, v.z, n.x, n.y, n.z, tileSizeM);
      uvs[i * 2] = u;
      uvs[i * 2 + 1] = w;
    }
    targetGeo.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
    targetGeo.attributes.uv.needsUpdate = true;
    return true;
  }
  function surfaceKeyword(surfaceTag) {
    if (surfaceTag === "wood") return "Wood_";
    if (surfaceTag === "metal") return "Metal_";
    return "Sand_";
  }
  function makeMaterialForKey(key, pair, origMatName, meshName, T, tintHex = 16777215, extraRoughness = 0, extraMetalness = 0) {
    const spec = STYLIZED_TEXTURE_SPECS[key];
    const kw = surfaceKeyword(spec.surfaceTag);
    const baseName = `${kw}Stylized_${key}_${origMatName || meshName || "Mat"}`;
    return new T.MeshStandardMaterial({
      name: baseName,
      color: new T.Color(tintHex),
      map: pair.map,
      bumpMap: pair.bumpMap,
      bumpScale: spec.bumpScale,
      roughness: Math.min(1, Math.max(0.1, spec.roughness + extraRoughness)),
      metalness: Math.min(1, Math.max(0, spec.metalness + extraMetalness)),
      envMapIntensity: spec.envMapIntensity,
      side: key === "roof" || key === "ground" ? (T.DoubleSide ?? 2) : (T.FrontSide ?? 0)
    });
  }
  function createBeveledTyreGeometry(outerR, innerR, width, T, radialSegs = 18) {
    const bevel = Math.min(outerR - innerR, width) * 0.22;
    const hw = width * 0.5;
    const profile = [
      [innerR, -hw + bevel * 0.5],
      [innerR + bevel * 0.6, -hw],
      [outerR - bevel, -hw],
      [outerR, -hw + bevel],
      [outerR, hw - bevel],
      [outerR - bevel, hw],
      [innerR + bevel * 0.6, hw],
      [innerR, hw - bevel * 0.5]
    ];
    const pLen = profile.length;
    const positions = [];
    const uvs = [];
    const indices = [];
    for (let i = 0; i <= radialSegs; i++) {
      const theta = i / radialSegs * Math.PI * 2;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      for (let j = 0; j < pLen; j++) {
        const [r, py] = profile[j];
        const tread = j === 3 || j === 4 ? i % 2 === 0 ? 1.022 : 0.988 : 1;
        const rr = r * tread;
        positions.push(rr * ct, py, rr * st);
        uvs.push(i / radialSegs * 4, j / pLen);
      }
    }
    for (let i = 0; i < radialSegs; i++) {
      for (let j = 0; j < pLen; j++) {
        const nextJ = (j + 1) % pLen;
        const a = i * pLen + j;
        const b = (i + 1) * pLen + j;
        const c = (i + 1) * pLen + nextJ;
        const d = i * pLen + nextJ;
        indices.push(a, d, b);
        indices.push(b, d, c);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(new Float32Array(positions), 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(uvs), 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }
  function addShadowProps(mesh, cast = true, receive = true) {
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    return mesh;
  }
  function buildBeveledCrate(w, h, d, mats, T) {
    const g = new T.Group();
    const rw = Math.max(0.04, Math.min(w, d) * 0.1);
    const rd = Math.max(0.024, rw * 0.52);
    const core = addShadowProps(
      new T.Mesh(new T.BoxGeometry(Math.max(0.12, w - rd * 1.4), Math.max(0.12, h - rd * 1.4), Math.max(0.12, d - rd * 1.4)), mats.woodBody)
    );
    core.position.y = h * 0.5;
    g.add(core);
    for (const sy of [rw * 0.5, h - rw * 0.5]) {
      for (const sz of [-d * 0.5 + rd * 0.5, d * 0.5 - rd * 0.5]) {
        const bar = addShadowProps(new T.Mesh(new T.BoxGeometry(w, rw, rd), mats.woodTrim));
        bar.position.set(0, sy, sz);
        g.add(bar);
      }
      for (const sx of [-w * 0.5 + rd * 0.5, w * 0.5 - rd * 0.5]) {
        const bar = addShadowProps(new T.Mesh(new T.BoxGeometry(rd, rw, Math.max(0.05, d - rd * 1.2)), mats.woodTrim));
        bar.position.set(sx, sy, 0);
        g.add(bar);
      }
    }
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const post = addShadowProps(new T.Mesh(new T.BoxGeometry(rw * 0.88, h, rw * 0.88), mats.woodTrim));
        post.position.set(sx * (w * 0.5 - rw * 0.42), h * 0.5, sz * (d * 0.5 - rw * 0.42));
        g.add(post);
        for (const by of [rw * 0.45, h - rw * 0.45]) {
          const cap = addShadowProps(new T.Mesh(new T.BoxGeometry(rw * 1.06, rw * 0.72, rw * 1.06), mats.iron));
          cap.position.set(sx * (w * 0.5 - rw * 0.36), by, sz * (d * 0.5 - rw * 0.36));
          g.add(cap);
        }
      }
    }
    const diagLenFB = Math.sqrt(Math.max(0.01, (w - rw * 1.4) ** 2 + (h - rw * 1.4) ** 2));
    const diagAngFB = Math.atan2(h - rw * 1.4, w - rw * 1.4);
    for (const sz of [-d * 0.5 + rd * 0.52, d * 0.5 - rd * 0.52]) {
      const brace = addShadowProps(new T.Mesh(new T.BoxGeometry(diagLenFB, rw * 0.62, rd * 0.65), mats.woodTrim));
      brace.position.set(0, h * 0.5, sz);
      brace.rotation.z = sz > 0 ? diagAngFB : -diagAngFB;
      g.add(brace);
    }
    const diagLenLR = Math.sqrt(Math.max(0.01, (d - rw * 1.4) ** 2 + (h - rw * 1.4) ** 2));
    const diagAngLR = Math.atan2(h - rw * 1.4, d - rw * 1.4);
    for (const sx of [-w * 0.5 + rd * 0.52, w * 0.5 - rd * 0.52]) {
      const brace = addShadowProps(new T.Mesh(new T.BoxGeometry(rd * 0.65, rw * 0.62, diagLenLR), mats.woodTrim));
      brace.position.set(sx, h * 0.5, 0);
      brace.rotation.x = sx > 0 ? diagAngLR : -diagAngLR;
      g.add(brace);
    }
    const lid = addShadowProps(new T.Mesh(new T.BoxGeometry(w * 0.94, rd * 0.7, d * 0.94), mats.woodDark));
    lid.position.y = h - rd * 0.3;
    g.add(lid);
    return g;
  }
  function buildBeveledBarrel(w, h, d, mats, T, variant) {
    const g = new T.Group();
    const radius = Math.max(0.18, Math.min(w, d) * 0.46);
    const bodyMat = variant % 3 === 0 ? mats.barrelRed : variant % 3 === 1 ? mats.barrelOlive : mats.barrelCharcoal;
    const drum = addShadowProps(new T.Mesh(new T.CylinderGeometry(radius, radius * 0.99, h * 0.94, 16), bodyMat));
    drum.position.y = h * 0.5;
    g.add(drum);
    const stripe = addShadowProps(new T.Mesh(new T.CylinderGeometry(radius * 1.008, radius * 1.008, h * 0.14, 16), mats.barrelStripe));
    stripe.position.y = h * 0.5;
    g.add(stripe);
    for (const ry of [h * 0.03, h * 0.97]) {
      const rim = addShadowProps(
        new T.Mesh(new T.CylinderGeometry(radius * 1.055, radius * 1.055, Math.max(0.032, h * 0.055), 16), mats.iron)
      );
      rim.position.y = ry;
      g.add(rim);
    }
    for (const hy of [h * 0.31, h * 0.69]) {
      const hoop = addShadowProps(
        new T.Mesh(new T.CylinderGeometry(radius * 1.045, radius * 1.045, Math.max(0.026, h * 0.042), 16), bodyMat)
      );
      hoop.position.y = hy;
      g.add(hoop);
    }
    const lid = addShadowProps(
      new T.Mesh(new T.CylinderGeometry(radius * 0.95, radius * 0.95, Math.max(0.018, h * 0.025), 16), mats.iron)
    );
    lid.position.y = h * 0.955;
    g.add(lid);
    const bungLarge = addShadowProps(new T.Mesh(new T.CylinderGeometry(radius * 0.1, radius * 0.1, 0.04, 10), mats.brass));
    bungLarge.position.set(radius * 0.42, h * 0.985, radius * 0.1);
    g.add(bungLarge);
    const bungSmall = addShadowProps(new T.Mesh(new T.CylinderGeometry(radius * 0.06, radius * 0.06, 0.035, 8), mats.iron));
    bungSmall.position.set(-radius * 0.46, h * 0.985, -radius * 0.1);
    g.add(bungSmall);
    return g;
  }
  function buildHayBale(w, h, d, mats, T) {
    const g = new T.Group();
    const chamfer = Math.min(w, h, d) * 0.1;
    const coreX = addShadowProps(new T.Mesh(new T.BoxGeometry(w, Math.max(0.1, h - chamfer * 2), Math.max(0.1, d - chamfer * 2)), mats.hay));
    coreX.position.y = h * 0.5;
    g.add(coreX);
    const coreY = addShadowProps(new T.Mesh(new T.BoxGeometry(Math.max(0.1, w - chamfer * 2), h, Math.max(0.1, d - chamfer * 2)), mats.hay));
    coreY.position.y = h * 0.5;
    g.add(coreY);
    const coreZ = addShadowProps(new T.Mesh(new T.BoxGeometry(Math.max(0.1, w - chamfer * 2), Math.max(0.1, h - chamfer * 2), d), mats.hay));
    coreZ.position.y = h * 0.5;
    g.add(coreZ);
    const alongX = w >= d;
    const strapT = 0.036;
    for (const offset of [-0.27, 0.27]) {
      if (alongX) {
        const strap = addShadowProps(new T.Mesh(new T.BoxGeometry(strapT, h + 0.015, d + 0.015), mats.twine));
        strap.position.set(offset * w, h * 0.5, 0);
        g.add(strap);
      } else {
        const strap = addShadowProps(new T.Mesh(new T.BoxGeometry(w + 0.015, h + 0.015, strapT), mats.twine));
        strap.position.set(0, h * 0.5, offset * d);
        g.add(strap);
      }
    }
    const tuftGeo = new T.BoxGeometry(0.16, 0.035, 0.04);
    for (let i = 0; i < 6; i++) {
      const t = addShadowProps(new T.Mesh(tuftGeo, mats.hay));
      const side = i % 2 === 0 ? 1 : -1;
      t.position.set(side * (w * 0.48), h * (0.25 + i % 3 * 0.26), (i * 0.23 % 0.6 - 0.3) * d);
      t.rotation.set(0.18 * side, (i - 2.5) * 0.2, 0.24 * side);
      g.add(t);
    }
    return g;
  }
  function buildStylizedFence(w, h, d, mats, T) {
    const g = new T.Group();
    const alongX = w >= d;
    const span = Math.max(w, d);
    const thick = Math.max(0.08, Math.min(w, d) * 0.32);
    const postW = Math.max(0.09, Math.min(0.15, thick * 1.15));
    const numPosts = Math.max(2, Math.min(5, Math.round(span / 1.15) + 1));
    for (let i = 0; i < numPosts; i++) {
      const u = numPosts === 1 ? 0 : -0.5 + i / (numPosts - 1);
      const pos = u * (span - postW);
      const post = addShadowProps(new T.Mesh(new T.BoxGeometry(postW, h, postW), mats.woodDark));
      post.position.set(alongX ? pos : 0, h * 0.5, alongX ? 0 : pos);
      g.add(post);
      const cap = addShadowProps(new T.Mesh(new T.BoxGeometry(postW * 1.24, 0.055, postW * 1.24), mats.iron));
      cap.position.set(alongX ? pos : 0, h + 0.02, alongX ? 0 : pos);
      g.add(cap);
    }
    const railH = Math.max(0.09, h * 0.14);
    const railT = Math.max(0.04, postW * 0.42);
    for (const ry of [h * 0.34, h * 0.72]) {
      const rail = addShadowProps(
        new T.Mesh(
          alongX ? new T.BoxGeometry(span, railH, railT) : new T.BoxGeometry(railT, railH, span),
          mats.woodTrim
        )
      );
      rail.position.set(0, ry, alongX ? postW * 0.46 : 0);
      if (!alongX) rail.position.x = postW * 0.46;
      g.add(rail);
    }
    if (numPosts >= 2) {
      const bayLen = (span - postW) / (numPosts - 1);
      const braceLen = Math.sqrt(bayLen * bayLen + (h * 0.45) ** 2);
      const ang = Math.atan2(h * 0.45, bayLen);
      const brace = addShadowProps(
        new T.Mesh(
          alongX ? new T.BoxGeometry(braceLen, railH * 0.7, railT * 0.8) : new T.BoxGeometry(railT * 0.8, railH * 0.7, braceLen),
          mats.woodBody
        )
      );
      const center = -0.5 * (span - postW) + bayLen * 0.5;
      brace.position.set(alongX ? center : -postW * 0.42, h * 0.52, alongX ? -postW * 0.42 : center);
      if (alongX) brace.rotation.z = ang;
      else brace.rotation.x = ang;
      g.add(brace);
    }
    return g;
  }
  function buildStylizedTyreStack(w, h, d, mats, T, sharedGeoCache) {
    const g = new T.Group();
    const outerR = Math.max(0.24, Math.min(w, d) * 0.48);
    const innerR = outerR * 0.54;
    const tyreW = Math.max(0.18, Math.min(0.29, outerR * 0.62));
    const key = `${outerR.toFixed(2)}_${innerR.toFixed(2)}_${tyreW.toFixed(2)}`;
    let geo = sharedGeoCache.get(key);
    if (!geo) {
      geo = createBeveledTyreGeometry(outerR, innerR, tyreW, T, 18);
      sharedGeoCache.set(key, geo);
    }
    const stackCount = Math.max(1, Math.min(4, Math.round(h / tyreW)));
    for (let i = 0; i < stackCount; i++) {
      const tyre = addShadowProps(new T.Mesh(geo, mats.tyreRubber));
      tyre.position.set(
        (i % 2 === 0 ? 1 : -1) * Math.min(0.03, outerR * 0.08),
        tyreW * 0.5 + i * tyreW * 0.94,
        i === 2 ? 0.03 : -0.015
      );
      tyre.rotation.y = i * 0.65;
      g.add(tyre);
    }
    if (stackCount >= 2 && Math.max(w, d) > outerR * 1.9) {
      const spare = addShadowProps(new T.Mesh(geo, mats.tyreRubber));
      spare.position.set(outerR * 0.85, outerR * 0.92, outerR * 0.15);
      spare.rotation.z = Math.PI * 0.42;
      spare.rotation.y = 0.25;
      g.add(spare);
    }
    return g;
  }
  function addBuildingTrimAndFrames(mesh, kind, parentGroup, mats, T, stats) {
    const box = new T.Box3().setFromObject(mesh);
    if (box.isEmpty()) return;
    const size = new T.Vector3();
    const center = new T.Vector3();
    box.getSize(size);
    box.getCenter(center);
    if (size.x < 0.08 && size.z < 0.08) return;
    if (kind === "building") {
      if (size.x < 1.5 || size.z < 1.5 || size.y < 1.5) return;
      const g2 = new T.Group();
      g2.name = `Trim_${mesh.name}`;
      const plinthH = Math.min(0.45, size.y * 0.12);
      const plinth = addShadowProps(
        new T.Mesh(new T.BoxGeometry(size.x + 0.18, plinthH, size.z + 0.18), mats.iron),
        false,
        true
      );
      plinth.position.set(center.x, box.min.y + plinthH * 0.5, center.z);
      g2.add(plinth);
      const fasciaH = Math.min(0.26, size.y * 0.08);
      const fascia = addShadowProps(
        new T.Mesh(new T.BoxGeometry(size.x + 0.22, fasciaH, size.z + 0.22), mats.trimWhite),
        true,
        true
      );
      fascia.position.set(center.x, box.max.y - fasciaH * 0.5, center.z);
      g2.add(fascia);
      const postSize = Math.min(0.28, Math.min(size.x, size.z) * 0.06);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const post = addShadowProps(
            new T.Mesh(new T.BoxGeometry(postSize, size.y + 0.06, postSize), mats.trimWhite),
            true,
            true
          );
          post.position.set(
            center.x + sx * (size.x * 0.5 + 0.02),
            center.y,
            center.z + sz * (size.z * 0.5 + 0.02)
          );
          g2.add(post);
        }
      }
      parentGroup.add(g2);
      stats.trimAdded.buildings++;
      return;
    }
    const thinX = size.x < size.z;
    const span = thinX ? size.z : size.x;
    const depth = Math.max(0.14, Math.min(0.32, (thinX ? size.x : size.z) + 0.16));
    const frameT = kind === "door" ? 0.13 : 0.1;
    const g = new T.Group();
    g.name = `Frame_${mesh.name}`;
    for (const s of [-1, 1]) {
      const j = addShadowProps(
        new T.Mesh(
          thinX ? new T.BoxGeometry(depth, size.y + frameT * 1.4, frameT) : new T.BoxGeometry(frameT, size.y + frameT * 1.4, depth),
          kind === "door" ? mats.woodDark : mats.trimWhite
        ),
        true,
        true
      );
      j.position.set(
        thinX ? center.x : center.x + s * (span * 0.5 + frameT * 0.35),
        center.y,
        thinX ? center.z + s * (span * 0.5 + frameT * 0.35) : center.z
      );
      g.add(j);
    }
    const lintel = addShadowProps(
      new T.Mesh(
        thinX ? new T.BoxGeometry(depth + 0.08, frameT * 1.35, span + frameT * 2.4) : new T.BoxGeometry(span + frameT * 2.4, frameT * 1.35, depth + 0.08),
        kind === "door" ? mats.woodDark : mats.trimWhite
      ),
      true,
      true
    );
    lintel.position.set(center.x, box.max.y + frameT * 0.45, center.z);
    g.add(lintel);
    if (kind === "window") {
      const sill = addShadowProps(
        new T.Mesh(
          thinX ? new T.BoxGeometry(depth + 0.18, frameT * 0.9, span + frameT * 2.6) : new T.BoxGeometry(span + frameT * 2.6, frameT * 0.9, depth + 0.18),
          mats.trimWhite
        ),
        true,
        true
      );
      sill.position.set(center.x, box.min.y - frameT * 0.35, center.z);
      g.add(sill);
      const mulT = 0.055;
      const mulH = addShadowProps(
        new T.Mesh(
          thinX ? new T.BoxGeometry(depth * 0.72, mulT, span) : new T.BoxGeometry(span, mulT, depth * 0.72),
          mats.trimWhite
        ),
        false,
        true
      );
      mulH.position.set(center.x, center.y, center.z);
      g.add(mulH);
      const mulV = addShadowProps(
        new T.Mesh(
          thinX ? new T.BoxGeometry(depth * 0.72, size.y, mulT) : new T.BoxGeometry(mulT, size.y, depth * 0.72),
          mats.trimWhite
        ),
        false,
        true
      );
      mulV.position.set(center.x, center.y, center.z);
      g.add(mulV);
      stats.trimAdded.windows++;
    } else {
      for (const s of [-1, 1]) {
        const handle = addShadowProps(new T.Mesh(new T.BoxGeometry(0.05, 0.22, 0.05), mats.brass), false, true);
        handle.position.set(
          thinX ? center.x + s * (size.x * 0.5 + 0.06) : center.x + span * 0.32,
          box.min.y + size.y * 0.48,
          thinX ? center.z + span * 0.32 : center.z + s * (size.z * 0.5 + 0.06)
        );
        g.add(handle);
      }
      stats.trimAdded.doors++;
    }
    parentGroup.add(g);
  }
  function computeSurfaceTint(key, matName, meshName) {
    const combined = `${matName} ${meshName}`.toLowerCase();
    if (key === "container") {
      return { tint: computeContainerTint(matName, meshName), roughOffset: 0, metalOffset: 0 };
    }
    if (key === "painted_metal") {
      if (/drum_red/.test(combined)) return { tint: 13384248, roughOffset: -0.02, metalOffset: -0.02 };
      if (/drum_charcoal/.test(combined)) return { tint: 4147274, roughOffset: 0.02, metalOffset: 0.08 };
      if (/perimeter_fence_white|gate_barrier_white/.test(combined)) return { tint: 15592682, roughOffset: 0.04, metalOffset: -0.08 };
      if (/gate_barrier_red/.test(combined)) return { tint: 13514810, roughOffset: -0.02, metalOffset: -0.06 };
      if (/streetlamp_blue/.test(combined)) return { tint: 3633320, roughOffset: -0.04, metalOffset: 0.04 };
      if (/ammo_case_olive/.test(combined)) return { tint: 6389060, roughOffset: 0.02, metalOffset: -0.04 };
      if (/steel_iron|steel_galvanized|cornerpost|towerleg|ladder|mast|dish|riserpipe|doorlockbar|bridge|rack/.test(combined)) {
        return { tint: 7964042, roughOffset: -0.04, metalOffset: 0.52 };
      }
      return { tint: 9214884, roughOffset: 0.02, metalOffset: 0.14 };
    }
    if (key === "metal_rust") {
      return { tint: 14732998, roughOffset: 0, metalOffset: 0 };
    }
    if (key === "red_barn") {
      return { tint: 13117984, roughOffset: 0.02, metalOffset: 0 };
    }
    if (key === "hay") {
      if (/camo_netting|tarp_moss_green/.test(combined)) return { tint: 7310405, roughOffset: 0, metalOffset: 0 };
      if (/white_sack/.test(combined)) return { tint: 15918276, roughOffset: 0, metalOffset: 0 };
      return { tint: 16041038, roughOffset: 0, metalOffset: 0 };
    }
    if (key === "wood") {
      if (/timber_dark/.test(combined)) return { tint: 8867881, roughOffset: 0.02, metalOffset: 0 };
      return { tint: 14987638, roughOffset: 0, metalOffset: 0 };
    }
    if (key === "ground") {
      if (/concrete|helipad|jersey|ops_wall|ops_trim/.test(combined)) {
        return { tint: 14735560, roughOffset: -0.04, metalOffset: 0 };
      }
      if (/brick_pallet_salmon/.test(combined)) {
        return { tint: 13200453, roughOffset: -0.02, metalOffset: 0 };
      }
      if (/trench_excavated_dirt/.test(combined)) {
        return { tint: 12612148, roughOffset: 0.02, metalOffset: 0 };
      }
      return { tint: 14982482, roughOffset: 0, metalOffset: 0 };
    }
    return { tint: 16777215, roughOffset: 0, metalOffset: 0 };
  }
  function createRuntimeAPI() {
    let lastStats = null;
    let appliedOnce = false;
    const api = {
      REQUESTED_TEXTURE_FILES,
      TEXTURE_FOLDER: TEXTURE_PUBLIC_FOLDER,
      getStats: () => lastStats,
      getTextureReport: () => lastStats ? {
        folder: lastStats.textureFolder,
        ready: lastStats.textureReportReady,
        loadedFromFile: [...lastStats.loadedJpgFiles],
        canvasFallback: [...lastStats.canvasFallbackFiles],
        entries: [...lastStats.textureSources]
      } : null,
      applyToMap: (mapScene, renderer, T) => {
        if (!mapScene || !T || !T.CanvasTexture || !T.MeshStandardMaterial) {
          return null;
        }
        if (appliedOnce) {
          return lastStats;
        }
        appliedOnce = true;
        const maxAniso = renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === "function" ? Math.min(8, Math.max(1, renderer.capabilities.getMaxAnisotropy())) : 4;
        const stats = {
          requestedFiles: [...REQUESTED_TEXTURE_FILES],
          textureFolder: `${TEXTURE_PUBLIC_FOLDER} (URL: ${TEXTURE_WEB_BASE}<file>)`,
          loadedJpgFiles: [],
          canvasFallbackFiles: [],
          textureSources: [],
          textureReportReady: false,
          generatedCanvasKeys: [...STYLIZED_TEXTURE_KEYS],
          meshesTextured: 0,
          meshesUvProjected: 0,
          propsReplacedTotal: 0,
          propsReplacedByKind: {
            crate: 0,
            barrel: 0,
            hay_bale: 0,
            fence: 0,
            tyre: 0
          },
          trimAdded: {
            buildings: 0,
            doors: 0,
            windows: 0
          },
          skippedMeshes: 0
        };
        const texPairs = buildFallbackTextures(T, maxAniso);
        const boundMatsByKey = {
          wood: [],
          red_barn: [],
          roof: [],
          ground: [],
          painted_metal: [],
          metal_rust: [],
          container: [],
          hay: []
        };
        const matCache = /* @__PURE__ */ new Map();
        const getCachedMat = (key, origMatName, meshName) => {
          const { tint, roughOffset, metalOffset } = computeSurfaceTint(key, origMatName, meshName);
          const qRough = Math.round(roughOffset * 50) / 50;
          const qMetal = Math.round(metalOffset * 50) / 50;
          const cacheKey = `${key}|${tint}|${qRough}|${qMetal}`;
          let mat = matCache.get(cacheKey);
          if (!mat) {
            mat = makeMaterialForKey(
              key,
              texPairs[key],
              origMatName,
              meshName,
              T,
              tint,
              qRough,
              qMetal
            );
            matCache.set(cacheKey, mat);
            boundMatsByKey[key].push(mat);
          }
          return mat;
        };
        const propMats = {
          woodBody: getCachedMat("wood", "Wood_Supply_Crate", "PropCrate"),
          woodTrim: getCachedMat("wood", "Timber_Natural", "PropTrim"),
          woodDark: getCachedMat("wood", "Timber_Dark", "PropDark"),
          iron: getCachedMat("painted_metal", "Steel_Iron", "PropIron"),
          barrelRed: getCachedMat("painted_metal", "Drum_Red_Steel", "PropBarrelRed"),
          barrelOlive: getCachedMat("container", "Container_Olive_Green", "PropBarrelOlive"),
          barrelCharcoal: getCachedMat("painted_metal", "Drum_Charcoal_Steel", "PropBarrelCharcoal"),
          barrelStripe: new T.MeshStandardMaterial({
            name: "Metal_Barrel_Stripe",
            color: new T.Color(15325350),
            roughness: 0.38,
            metalness: 0.24,
            envMapIntensity: 0.48
          }),
          hay: getCachedMat("hay", "Hay_Bale", "PropHay"),
          twine: new T.MeshStandardMaterial({
            name: "Wood_Hay_Twine",
            color: new T.Color(5979940),
            roughness: 0.95,
            metalness: 0,
            envMapIntensity: 0.05
          }),
          tyreRubber: new T.MeshStandardMaterial({
            name: "Rubber_Tyre_Matte",
            color: new T.Color(2961461),
            roughness: 0.9,
            metalness: 0,
            envMapIntensity: 0.08
          }),
          trimWhite: new T.MeshStandardMaterial({
            name: "Wood_Building_Trim_Cream",
            color: new T.Color(15722197),
            map: texPairs.wood.map,
            bumpMap: texPairs.wood.bumpMap,
            bumpScale: 0.025,
            roughness: 0.86,
            metalness: 0,
            envMapIntensity: 0.1
          }),
          windowDark: new T.MeshStandardMaterial({
            name: "Metal_Window_Dark",
            color: new T.Color(2372679),
            roughness: 0.14,
            metalness: 0.65,
            envMapIntensity: 0.95
          }),
          brass: new T.MeshStandardMaterial({
            name: "Metal_Brass_Hardware",
            color: new T.Color(12950858),
            roughness: 0.26,
            metalness: 0.88,
            envMapIntensity: 0.88
          })
        };
        boundMatsByKey.wood.push(propMats.trimWhite);
        mapScene.updateMatrixWorld(true);
        const meshes = [];
        mapScene.traverse((obj) => {
          if (obj && obj.isMesh && obj.geometry) {
            meshes.push(obj);
          }
        });
        const usedGeoSet = /* @__PURE__ */ new Set();
        const trimGroup = new T.Group();
        trimGroup.name = "Stylized_Building_Trim";
        const propsGroup = new T.Group();
        propsGroup.name = "Stylized_Replacement_Props";
        const tyreGeoCache = /* @__PURE__ */ new Map();
        let replaceIdx = 0;
        const isVehicleObject = (obj, matNm) => {
          if (/carmaterial/i.test(matNm)) return true;
          let cur = obj;
          while (cur) {
            const cn = String(cur.name || "");
            if (/^(Object546|Object552|tractor_|truck_|car_)/i.test(cn)) return true;
            cur = cur.parent;
          }
          return false;
        };
        for (const mesh of meshes) {
          const meshName = String(mesh.name || "");
          const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
          const matName = String(origMat?.name || "");
          if (isVehicleObject(mesh, matName)) {
            stats.skippedMeshes++;
            continue;
          }
          const trimTarget = classifyArchitecturalTrim(meshName);
          if (trimTarget) {
            addBuildingTrimAndFrames(mesh, trimTarget.kind, trimGroup, propMats, T, stats);
          }
          if (shouldReplacePlainBox(meshName) && mesh.visible !== false) {
            const box = new T.Box3().setFromObject(mesh);
            if (!box.isEmpty()) {
              const size = new T.Vector3();
              const center = new T.Vector3();
              box.getSize(size);
              box.getCenter(center);
              let pW = size.x, pH = size.y, pD = size.z, pYaw = 0;
              if (mesh.geometry) {
                if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
                const bb = mesh.geometry.boundingBox;
                const el = mesh.matrixWorld && mesh.matrixWorld.elements;
                if (bb && el) {
                  const lx = Math.hypot(el[0], el[1], el[2]);
                  const ly = Math.hypot(el[4], el[5], el[6]);
                  const lz = Math.hypot(el[8], el[9], el[10]);
                  if (lx > 1e-5 && ly > 1e-5 && lz > 1e-5 && Math.abs(el[5] / ly) > 0.98) {
                    pW = (bb.max.x - bb.min.x) * lx;
                    pH = (bb.max.y - bb.min.y) * ly;
                    pD = (bb.max.z - bb.min.z) * lz;
                    pYaw = Math.atan2(-el[2], el[0]);
                  }
                }
              }
              if (pW > 0.15 && pH > 0.15 && pD > 0.15) {
                const kind = choosePropReplacementKind(meshName, replaceIdx, pW, pH, pD);
                let prop;
                if (kind === "crate") {
                  prop = buildBeveledCrate(pW, pH, pD, propMats, T);
                } else if (kind === "barrel") {
                  prop = buildBeveledBarrel(pW, pH, pD, propMats, T, replaceIdx);
                } else if (kind === "hay_bale") {
                  prop = buildHayBale(pW, pH, pD, propMats, T);
                } else if (kind === "fence") {
                  prop = buildStylizedFence(pW, pH, pD, propMats, T);
                } else {
                  prop = buildStylizedTyreStack(pW, pH, pD, propMats, T, tyreGeoCache);
                }
                prop.name = `Prop_${kind}_${meshName}`;
                prop.position.set(center.x, box.min.y, center.z);
                if (pYaw) prop.rotation.y = pYaw;
                propsGroup.add(prop);
                mesh.visible = false;
                stats.propsReplacedTotal++;
                stats.propsReplacedByKind[kind]++;
                replaceIdx++;
                continue;
              }
            }
          }
          if (/tire_rubber/i.test(matName)) {
            mesh.material = propMats.tyreRubber;
            stats.meshesTextured++;
            continue;
          }
          const key = mapMaterialToTextureKey(matName, meshName);
          if (!key) {
            stats.skippedMeshes++;
            continue;
          }
          const spec = STYLIZED_TEXTURE_SPECS[key];
          const nextMat = getCachedMat(key, matName, meshName);
          mesh.material = nextMat;
          stats.meshesTextured++;
          if (applyWorldBoxUVs(mesh, spec.tileSizeM, T, usedGeoSet)) {
            stats.meshesUvProjected++;
          }
        }
        mapScene.add(trimGroup);
        mapScene.add(propsGroup);
        let remaining = STYLIZED_TEXTURE_KEYS.length;
        const onSettled = () => {
          remaining--;
          if (remaining === 0 && !stats.textureReportReady) {
            stats.textureReportReady = true;
            const ordered = STYLIZED_TEXTURE_KEYS.map((k) => {
              const found = stats.textureSources.find((e) => e.key === k);
              return found || {
                key: k,
                fileName: STYLIZED_TEXTURE_SPECS[k].fileName,
                source: "canvas_fallback",
                url: null
              };
            });
            stats.textureSources = ordered;
            console.log("[stylized-textures] Texture load folder: ./ (same folder as index.html, e.g. ./tex_wood.jpg)");
            for (const entry of ordered) {
              console.log(
                `[stylized-textures] ${entry.fileName}: ${entry.source === "file" ? `LOADED FROM FILE (${entry.url})` : "CANVAS FALLBACK"}`
              );
            }
            console.log(
              "[stylized-textures] Summary -> file:",
              stats.loadedJpgFiles,
              "| canvas fallback:",
              stats.canvasFallbackFiles
            );
          }
        };
        for (const key of STYLIZED_TEXTURE_KEYS) {
          loadExternalJpgFromFolder(key, texPairs[key], boundMatsByKey[key], T, maxAniso, stats, onSettled);
        }
        lastStats = stats;
        return stats;
      }
    };
    return api;
  }
  window.__STYLIZED_TEX__ = createRuntimeAPI();
})();
