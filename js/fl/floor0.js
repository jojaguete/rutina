import { loadSave, saveGame } from "../save.js";
import {
  createTileFloorTexture,
  createHospitalWallTexture,
  createCeilingTexture,
  createLockerTexture,
  createHospitalDoorTexture,
  createVendingTexture,
} from "../textures.js";
import { audio } from "../audio.js";
import { state } from "../config.js";
import { touchInput } from "../controls.js";

export function startFloor0(canvas) {
  const bg = document.getElementById("scene-bg");
  if (bg) bg.style.display = "none";
  canvas.classList.remove("windshield-mask");

  audio.setRainLevel(0.025);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.0));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x141a1c);
  scene.fog = new THREE.FogExp2(0x141a1c, 0.032);

  const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.1, 80);
  camera.position.set(1.5, 1.65, -2.5);
  camera.rotation.order = "YXZ";

  // --- LUCES ---
  const ambient = new THREE.AmbientLight(0xdce8e6, 0.85);
  scene.add(ambient);

  const recLight = new THREE.PointLight(0xeef7f5, 2.2, 16);
  recLight.position.set(1.5, 3.5, -7.5);
  scene.add(recLight);

  const westLight = new THREE.PointLight(0xd8e8e6, 1.3, 14);
  westLight.position.set(-10, 3.5, -6);
  scene.add(westLight);

  const urgLight = new THREE.PointLight(0xcde2de, 1.2, 14);
  urgLight.position.set(-11, 3.5, 12);
  scene.add(urgLight);

  const elevLight = new THREE.PointLight(0xff6b57, 1.3, 9);
  elevLight.position.set(-9.5, 2.8, -11.2);
  scene.add(elevLight);

  const lightningLight = new THREE.DirectionalLight(0xbcd8ff, 0);
  lightningLight.position.set(18, 12, 8);
  scene.add(lightningLight);

  const flashlight = new THREE.SpotLight(0xfff1d6, 0, 24, Math.PI / 5.2, 0.65, 1.15);
  flashlight.position.set(0, -0.1, 0);
  flashlight.target.position.set(0, -0.1, -1);
  camera.add(flashlight, flashlight.target);
  scene.add(camera);

  // --- TEXTURAS PROCEDURALES ---
  function createAccessCardTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 80;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#e6eceb";
    ctx.fillRect(0, 0, 128, 80);
    ctx.fillStyle = "#1b4d3e";
    ctx.fillRect(0, 0, 128, 22);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("ACCESO NIVEL 1", 10, 15);
    ctx.fillStyle = "#8aa09a";
    ctx.fillRect(10, 30, 32, 38);
    ctx.fillStyle = "#222";
    ctx.fillRect(50, 34, 64, 6);
    ctx.fillRect(50, 46, 52, 5);
    ctx.fillStyle = "#4cd188";
    ctx.fillRect(50, 58, 40, 8);
    return new THREE.CanvasTexture(c);
  }

  function createWoodTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#4d3b2f";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = Math.sin(y * 0.14) * 10 + (Math.random() - 0.5) * 14;
      ctx.fillStyle = `rgb(${77 + shade},${59 + shade * 0.8},${47 + shade * 0.6})`;
      ctx.fillRect(0, y, 256, 2);
    }
    ctx.strokeStyle = "rgba(20,12,8,0.22)";
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      const sy = Math.random() * 256;
      ctx.moveTo(0, sy);
      ctx.bezierCurveTo(85, sy + (Math.random() - 0.5) * 18, 170, sy + (Math.random() - 0.5) * 18, 256, sy);
      ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  function createGrimyMetalTexture(baseHex = "#2a2f33", streakAlpha = 0.16) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${streakAlpha * 0.25})` : `rgba(0,0,0,${streakAlpha})`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 24 + Math.random() * 48, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  function createFabricBumpTexture() {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 3) {
      for (let x = 0; x < 128; x += 3) {
        const v = 110 + Math.floor(Math.random() * 35);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 6);
    return t;
  }

  function createGrimeBumpTexture(repeatX = 4, repeatY = 1) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#909090";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const v = 90 + Math.floor(Math.random() * 75);
      ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 6, 2 + Math.random() * 6);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    return t;
  }

  function createFoliageTexture() {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#1d3824";
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 360; i++) {
      const shade = Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgb(${28 + shade},${62 + shade * 1.3},${36 + shade * 0.7})`;
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * 128,
        Math.random() * 128,
        3 + Math.random() * 5,
        2 + Math.random() * 3,
        Math.random() * Math.PI,
        0, Math.PI * 2
      );
      ctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  function createBlueCurtainTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    const pleats = 8;
    for (let x = 0; x < 256; x++) {
      const wave = 0.5 + 0.5 * Math.sin((x / 256) * Math.PI * 2 * pleats);
      const r = Math.floor(22 + wave * 28);
      const g = Math.floor(38 + wave * 38);
      const b = Math.floor(48 + wave * 48);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, 0, 1, 256);
    }
    const grad = ctx.createLinearGradient(0, 190, 0, 256);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.4)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 190, 256, 66);
    return new THREE.CanvasTexture(c);
  }

  function createPCTexture(title = "HOSPITAL CENTRAL") {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 160;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0e2226";
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = "#1b4d46";
    ctx.fillRect(0, 0, 256, 26);
    ctx.fillStyle = "#d8f5ee";
    ctx.font = "bold 12px monospace";
    ctx.fillText(title, 10, 17);
    ctx.fillStyle = "#5ee0b8";
    for (let y = 42; y < 126; y += 16) {
      ctx.fillRect(14, y, 110 + (y % 3) * 28, 6);
    }
    ctx.fillStyle = "#224a44";
    ctx.fillRect(190, 42, 52, 82);
    return new THREE.CanvasTexture(c);
  }

  function createWaitingScreenTexture() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0b1a1c";
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "#195e54";
    ctx.fillRect(0, 0, 512, 54);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("URGENCIAS — TURNOS", 26, 36);
    ctx.fillStyle = "#4aff9f";
    ctx.font = "bold 76px monospace";
    ctx.fillText("A-047", 36, 148);
    ctx.fillStyle = "#d2ebe6";
    ctx.font = "24px sans-serif";
    ctx.fillText("BOX 2  •  ESPERE SU TURNO", 36, 206);
    return new THREE.CanvasTexture(c);
  }

  // --- MATERIALES ---
  const wallTex = createHospitalWallTexture(4, 1);
  const wallBump = createGrimeBumpTexture(4, 1);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, bumpMap: wallBump, bumpScale: 0.04, roughness: 0.88, metalness: 0.05 });

  const doorTex = createHospitalDoorTexture();
  const doorMat = new THREE.MeshStandardMaterial({ map: doorTex, bumpMap: doorTex, bumpScale: 0.025, roughness: 0.52, metalness: 0.12 });

  const lockerTex = createLockerTexture();
  const lockerMat = new THREE.MeshStandardMaterial({ map: lockerTex, bumpMap: lockerTex, bumpScale: 0.03, roughness: 0.48, metalness: 0.45 });

  const darkMetalTex = createGrimyMetalTexture("#23272a", 0.22);
  const darkMetal = new THREE.MeshStandardMaterial({ map: darkMetalTex, bumpMap: darkMetalTex, bumpScale: 0.02, metalness: 0.68, roughness: 0.42 });

  const steelTex = createGrimyMetalTexture("#828e94", 0.18);
  const steelMat = new THREE.MeshStandardMaterial({ map: steelTex, bumpMap: steelTex, bumpScale: 0.015, metalness: 0.82, roughness: 0.28 });

  const woodTex = createWoodTexture();
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, bumpMap: woodTex, bumpScale: 0.03, roughness: 0.72, metalness: 0.05 });

  const plasticBlueTex = createGrimyMetalTexture("#2a3d8a", 0.18);
  const plasticBlue = new THREE.MeshStandardMaterial({ map: plasticBlueTex, bumpMap: plasticBlueTex, bumpScale: 0.012, roughness: 0.46, metalness: 0.08 });

  const glassMat = new THREE.MeshStandardMaterial({ color: 0x8cc2c9, transparent: true, opacity: 0.32, roughness: 0.12, metalness: 0.35 });

  const fabricBump = createFabricBumpTexture();
  const sheetMat = new THREE.MeshStandardMaterial({ color: 0xd0d8d6, bumpMap: fabricBump, bumpScale: 0.02, roughness: 0.92 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0xe8eeec, bumpMap: fabricBump, bumpScale: 0.018, roughness: 0.88 });

  const foliageTex = createFoliageTexture();
  const foliageMat = new THREE.MeshStandardMaterial({ map: foliageTex, bumpMap: foliageTex, bumpScale: 0.04, roughness: 0.9 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0x4b4642, bumpMap: wallBump, bumpScale: 0.025, roughness: 0.82 });
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x221a14, roughness: 0.98 });

  const floorTex = createTileFloorTexture(20, 18);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 34),
    new THREE.MeshStandardMaterial({ map: floorTex, bumpMap: floorTex, bumpScale: 0.035, roughness: 0.48, metalness: 0.15 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-2, 0, 2);
  scene.add(floor);

  const ceilTex = createCeilingTexture(16, 14);
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 34),
    new THREE.MeshStandardMaterial({ map: ceilTex, bumpMap: ceilTex, bumpScale: 0.025, roughness: 0.95 })
  );
  ceiling.position.set(-2, 3.8, 2);
  ceiling.rotation.x = Math.PI / 2;
  scene.add(ceiling);

  // --- HELPERS ---
  const colliders = [];
  function addBox(x, y, z, w, h, d, mat, isSolid = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    if (isSolid) {
      colliders.push({
        minX: x - w / 2 - 0.28, maxX: x + w / 2 + 0.28,
        minZ: z - d / 2 - 0.28, maxZ: z + d / 2 + 0.28,
      });
    }
    return mesh;
  }

  function addLintel(x, z, w, d) {
    addBox(x, 3.1, z, w, 1.4, d, wallMat, false);
  }

  const blueCurtainTex = createBlueCurtainTexture();
  const curtainMeshes = [];
  function addWindowCurtain(x, z, rotY, width = 2.6, height = 2.2) {
    const g = new THREE.Group();
    const geo = new THREE.PlaneGeometry(width, height, 24, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const depth = Math.sin((vx / width) * Math.PI * 2 * 8) * 0.055;
      pos.setZ(i, depth * (vy < 0 ? 1.15 : 0.75));
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ map: blueCurtainTex, roughness: 0.92, emissive: 0x0e1c24, emissiveIntensity: 0.35, side: THREE.DoubleSide });
    const cloth = new THREE.Mesh(geo, mat);
    cloth.position.y = 1.9;
    g.add(cloth);
    curtainMeshes.push(cloth);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.05, 0.05), steelMat);
    rail.position.y = 1.9 + height / 2 + 0.06;
    g.add(rail);
    for (let r = 0; r < 9; r++) {
      const rx = -width / 2 + (r / 8) * width;
      const ring = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.08, 0.03), darkMetal);
      ring.position.set(rx, 1.9 + height / 2 + 0.02, 0);
      g.add(ring);
    }
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
  }

  function addHospitalBench(x, z, rotY = 0, seats = 6) {
    const g = new THREE.Group();
    const spacing = 0.56;
    const totalW = seats * spacing;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(totalW, 0.08, 0.08), darkMetal);
    bar.position.set(0, 0.42, 0);
    g.add(bar);
    for (const lx of [-totalW / 2 + 0.3, totalW / 2 - 0.3]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), darkMetal);
      leg.position.set(lx, 0.21, 0);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.44), darkMetal);
      foot.position.set(lx, 0.02, 0);
      g.add(leg, foot);
    }
    for (let i = 0; i < seats; i++) {
      const sx = -totalW / 2 + spacing / 2 + i * spacing;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.42), plasticBlue);
      seat.position.set(sx, 0.47, 0.05);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.05), plasticBlue);
      back.position.set(sx, 0.72, -0.16);
      g.add(seat, back);
    }
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
  }

  function addChair(x, z, rotY = 0) {
    const g = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.44), woodMat);
    seat.position.y = 0.44;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.05), woodMat);
    back.position.set(0, 0.66, -0.2);
    g.add(seat, back);
    for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.04), darkMetal);
      leg.position.set(lx, 0.22, lz);
      g.add(leg);
    }
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
  }

  function addOfficeChair(x, z, rotY = 0) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 6), darkMetal);
    base.position.y = 0.06;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 8), steelMat);
    pole.position.y = 0.27;
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.7 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.48), cushionMat);
    seat.position.y = 0.5;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.07), cushionMat);
    back.position.set(0, 0.84, -0.22);
    g.add(base, pole, seat, back);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
  }

  function addComputer(x, y, z, rotY = 0, label = "RECEPCIÓN - TURNO") {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.16), darkMetal);
    base.position.y = 0.01;
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.04), steelMat);
    stand.position.set(0, 0.09, -0.02);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.04), darkMetal);
    frame.position.set(0, 0.31, 0);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.51, 0.31), new THREE.MeshBasicMaterial({ map: createPCTexture(label) }));
    screen.position.set(0, 0.31, 0.022);
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.15), darkMetal);
    kb.position.set(0, 0.01, 0.22);
    const keysStrip = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.01, 0.11), new THREE.MeshStandardMaterial({ color: 0x3a4045, roughness: 0.7 }));
    keysStrip.position.set(0, 0.02, 0.22);
    g.add(base, stand, frame, screen, kb, keysStrip);
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    scene.add(g);
  }

  function createDetailedTray(x, y, z) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 0.42), steelMat);
    const rimF = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.025), steelMat);
    rimF.position.set(0, 0.02, 0.2);
    const rimB = rimF.clone(); rimB.position.z = -0.2;
    const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.05, 0.42), steelMat);
    rimL.position.set(-0.34, 0.02, 0);
    const rimR = rimL.clone(); rimR.position.x = 0.34;
    const handleL = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.14), darkMetal);
    handleL.position.set(-0.36, 0.035, 0);
    const handleR = handleL.clone(); handleR.position.x = 0.36;
    g.add(base, rimF, rimB, rimL, rimR, handleL, handleR);
    g.position.set(x, y, z);
    scene.add(g);
    return g;
  }

  function addPottedTree(x, z) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.56, 12), potMat);
    pot.position.y = 0.28;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 12), potMat);
    rim.position.y = 0.55;
    const dirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12), dirtMat);
    dirt.position.y = 0.54;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.9, 8), woodMat);
    trunk.position.y = 0.95;
    const leaves = [[0, 1.52, 0, 0.38], [-0.22, 1.36, 0.12, 0.26], [0.24, 1.38, -0.1, 0.27], [0.05, 1.4, -0.22, 0.24], [-0.08, 1.35, 0.22, 0.23]];
    for (const [lx, ly, lz, r] of leaves) {
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), foliageMat);
      bush.position.set(lx, ly, lz);
      g.add(bush);
    }
    g.add(pot, rim, dirt, trunk);
    g.position.set(x, 0, z);
    scene.add(g);
    colliders.push({ minX: x - 0.45, maxX: x + 0.45, minZ: z - 0.45, maxZ: z + 0.45 });
  }

  function createDoor(x, z, rotY, openDir = -1, colBox) {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0, z);
    pivot.rotation.y = rotY;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.12), doorMat);
    mesh.position.set(0.7, 1.2, 0);
    pivot.add(mesh);
    scene.add(pivot);
    return { pivot, open: false, baseRot: rotY, openDir, colBox };
  }

  // =========================================================
  // 1. PERÍMETRO EN FORMA DE «L»
  // =========================================================
  addBox(-1, 1.9, -12, 30, 3.8, 0.35, wallMat);
  addBox(14, 1.9, -6.5, 0.35, 3.8, 11, wallMat);
  addBox(-2.575, 1.9, -1, 4.85, 3.8, 0.35, wallMat);
  addBox(8.575, 1.9, -1, 10.85, 3.8, 0.35, wallMat);
  addBox(1.5, 3.3, -1, 3.3, 1.0, 0.35, wallMat, false);
  addBox(-5, 1.9, 7, 0.35, 3.8, 16, wallMat);
  addBox(-10.5, 1.9, 15, 11.4, 3.8, 0.35, wallMat);
  addBox(-16, 1.9, 1.5, 0.35, 3.8, 27, wallMat);

  addWindowCurtain(13.78, -9.2, -Math.PI / 2, 2.2);
  addWindowCurtain(13.78, -4.0, -Math.PI / 2, 2.4);
  addWindowCurtain(10.5, -1.22, Math.PI, 2.4);
  addWindowCurtain(-5.22, 1.8, -Math.PI / 2, 2.2);
  addWindowCurtain(-5.22, 8.8, -Math.PI / 2, 2.2);
  addWindowCurtain(-5.22, 13.0, -Math.PI / 2, 2.0);

  // =========================================================
  // 2. RECEPCIÓN, RECEPCIONISTA Y ASCENSORES
  // =========================================================
  const parkTex = new THREE.TextureLoader().load("assets/parking-desde-dentro.jpg");
  parkTex.wrapS = THREE.ClampToEdgeWrapping;
  parkTex.wrapT = THREE.ClampToEdgeWrapping;
  parkTex.repeat.set(0.86, 0.86);
  parkTex.offset.set(0.07, 0.07);

  const parkView = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 2.8),
    new THREE.MeshBasicMaterial({ map: parkTex, color: 0x73828a, side: THREE.DoubleSide })
  );
  parkView.position.set(1.5, 1.4, -1.04);
  scene.add(parkView);

  const doorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.26, 2.76),
    new THREE.MeshStandardMaterial({ color: 0x9ec5cf, transparent: true, opacity: 0.18, roughness: 0.08, metalness: 0.6, side: THREE.DoubleSide })
  );
  doorGlass.position.set(1.5, 1.4, -1.0);
  scene.add(doorGlass);
  colliders.push({ minX: -0.2, maxX: 3.2, minZ: -1.35, maxZ: -0.7 });

  addBox(-0.15, 1.4, -1.0, 0.14, 2.8, 0.38, darkMetal, false);
  addBox(3.15, 1.4, -1.0, 0.14, 2.8, 0.38, darkMetal, false);
  addBox(1.5, 1.4, -1.0, 0.08, 2.8, 0.14, darkMetal, false);

  for (const ax of [-10.8, -8.2]) {
    addBox(ax, 1.4, -11.78, 2.0, 2.8, 0.18, steelMat, false);
    addBox(ax, 1.4, -11.68, 0.06, 2.7, 0.04, darkMetal, false);
    addBox(ax, 2.85, -11.75, 2.2, 0.16, 0.24, darkMetal, false);
  }

  const elevPanel = new THREE.Group();
  elevPanel.position.set(-9.5, 1.35, -11.76);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.06), steelMat);
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.02), new THREE.MeshBasicMaterial({ color: 0xd94836 }));
  ledStrip.position.set(0, 0.16, 0.032);
  const cardSlot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.02), darkMetal);
  cardSlot.position.set(0, 0.04, 0.032);
  const btnUp = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 16), steelMat);
  btnUp.rotation.x = Math.PI / 2; btnUp.position.set(0, -0.08, 0.035);
  const btnDown = btnUp.clone(); btnDown.position.set(0, -0.16, 0.035);
  elevPanel.add(plate, ledStrip, cardSlot, btnUp, btnDown);
  scene.add(elevPanel);

  addBox(1.5, 0.55, -8.2, 4.4, 1.1, 1.0, new THREE.MeshStandardMaterial({ color: 0x3b4442, roughness: 0.7 }));
  addBox(1.5, 1.12, -8.2, 4.55, 0.08, 1.12, woodMat, false);
  addComputer(2.6, 1.16, -8.25, Math.PI, "RECEPCIÓN - TURNO");
  addOfficeChair(0.6, -9.3, 0);
  addOfficeChair(2.4, -9.3, 0);
  // Guardar referencia de las sillas de oficina para descolocarlas en el apagón
  const officeChair1 = new THREE.Group();
  const officeChair2 = new THREE.Group();
  function buildOfficeChairInto(g, x, z, rotY = 0) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 6), darkMetal);
    base.position.y = 0.06;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 8), steelMat);
    pole.position.y = 0.27;
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.7 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.48), cushionMat);
    seat.position.y = 0.5;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.07), cushionMat);
    back.position.set(0, 0.84, -0.22);
    g.add(base, pole, seat, back);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    scene.add(g);
  }
  buildOfficeChairInto(officeChair1, 0.6, -9.3, 0);
  buildOfficeChairInto(officeChair2, 2.4, -9.3, 0);

  // --- HELPER: SILLA DE RUEDAS DETALLADA Y VISIBLE ---
  function createWheelchair(x, z, rotY = 0) {
    const root = new THREE.Group();
    root.position.set(x, 0, z);
    root.rotation.y = rotY;

    // Grupo interior para volcarla limpia sin deformar el eje de giro
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const vinylMat = new THREE.MeshStandardMaterial({
      color: 0x37474f,
      bumpMap: fabricBump,
      bumpScale: 0.02,
      roughness: 0.58,
      metalness: 0.08,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x9aa7ad,
      metalness: 0.75,
      roughness: 0.32,
    });

    // Asiento acolchado con borde
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.48), vinylMat);
    seat.position.set(0, 0.52, 0.02);
    bodyGroup.add(seat);

    // Respaldo acolchado + marco trasero
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.54, 0.09), vinylMat);
    back.position.set(0, 0.81, -0.21);
    bodyGroup.add(back);

    const backFrame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.05), frameMat);
    backFrame.position.set(0, 1.06, -0.23);
    bodyGroup.add(backFrame);

    // Chasis bajo el asiento
    for (const sx of [-0.21, 0.21]) {
      const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.56), frameMat);
      sideBar.position.set(sx, 0.46, 0.02);
      const postUp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.58, 0.04), frameMat);
      postUp.position.set(sx, 0.75, -0.23);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 8), darkMetal);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(sx, 1.06, -0.28);
      bodyGroup.add(sideBar, postUp, handle);

      // Reposabrazos + soporte
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.42), darkMetal);
      arm.position.set(sx * 1.22, 0.73, -0.02);
      const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.25, 0.035), frameMat);
      armPost.position.set(sx * 1.22, 0.6, -0.18);
      bodyGroup.add(arm, armPost);

      // Soporte y plataforma de reposapiés
      const legTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 8), frameMat);
      legTube.position.set(sx * 0.92, 0.3, 0.32);
      legTube.rotation.x = 0.25;
      const footPlate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.2), frameMat);
      footPlate.position.set(sx * 0.92, 0.14, 0.43);
      bodyGroup.add(legTube, footPlate);

      // Rueda trasera grande + neumático + buje
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.036, 10, 24), darkMetal);
      tire.rotation.y = Math.PI / 2;
      tire.position.set(sx * 1.42, 0.31, -0.08);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.015, 8, 20), frameMat);
      rim.rotation.y = Math.PI / 2;
      rim.position.set(sx * 1.42, 0.31, -0.08);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 10), frameMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(sx * 1.42, 0.31, -0.08);
      bodyGroup.add(tire, rim, hub);

      // Rueda delantera
      const frontWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.045, 12), darkMetal);
      frontWheel.rotation.z = Math.PI / 2;
      frontWheel.position.set(sx * 1.05, 0.095, 0.34);
      bodyGroup.add(frontWheel);
    }

    root.userData.bodyGroup = bodyGroup;
    scene.add(root);
    return root;
  }

  // --- HELPER: PALO DE GOTERO CON BOLSA DE SANGRE ---
  function createBloodIVStand(x, z) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.05, 6), steelMat);
    base.position.y = 0.05;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.85, 8), steelMat);
    pole.position.y = 0.96;
    const hook = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.03, 0.03), steelMat);
    hook.position.set(0, 1.88, 0);
    // Bolsa de sangre (roja oscura translúcida)
    const bloodMat = new THREE.MeshStandardMaterial({ color: 0x7a0d0d, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.92 });
    const bloodBag = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.24, 0.05), bloodMat);
    bloodBag.position.set(-0.14, 1.66, 0);
    // Bolsa de suero (translúcida)
    const salineBag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.05), glassMat);
    salineBag.position.set(0.14, 1.68, 0);
    // Tubo fino
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.65, 6), bloodMat);
    tube.position.set(-0.14, 1.24, 0);
    g.add(base, pole, hook, bloodBag, salineBag, tube);
    g.position.set(x, 0, z);
    scene.add(g);
    return g;
  }

  // Colocación inicial en el hueco de las antiguas taquillas (pared Oeste de Recepción)
  const wheelchair1 = createWheelchair(-4.05, -2.1, Math.PI / 2 - 0.12);
  const wheelchair2 = createWheelchair(-4.05, -3.35, Math.PI / 2 + 0.08);
  const bloodStand1 = createBloodIVStand(-4.1, -4.45);

  // Recepcionista detallada
  function createFaceTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#c9a892"; ctx.fillRect(0, 0, 256, 256);
    const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 120);
    grad.addColorStop(0, "rgba(255,235,220,0.12)"); grad.addColorStop(1, "rgba(70,45,35,0.28)");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#241915"; ctx.fillRect(88, 92, 28, 5); ctx.fillRect(140, 92, 28, 5);
    for (const ex of [102, 154]) {
      ctx.fillStyle = "#e8e4df"; ctx.beginPath(); ctx.ellipse(ex, 110, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2b1f1a"; ctx.beginPath(); ctx.arc(ex, 110, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0a0a0a"; ctx.beginPath(); ctx.arc(ex, 110, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(90,60,45,0.28)";
    ctx.beginPath(); ctx.moveTo(128, 114); ctx.lineTo(122, 144); ctx.lineTo(134, 144); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#966157"; ctx.beginPath(); ctx.ellipse(128, 168, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
    return new THREE.CanvasTexture(c);
  }

  function createCoatTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#cfd6d4"; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#3f6a70"; ctx.beginPath(); ctx.moveTo(96, 0); ctx.lineTo(160, 0); ctx.lineTo(128, 72); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#8a9492"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(128, 72); ctx.lineTo(128, 256); ctx.stroke();
    ctx.strokeStyle = "#9aa3a1"; ctx.strokeRect(156, 98, 42, 34);
    ctx.fillStyle = "#1b4d8a"; ctx.fillRect(166, 86, 5, 18);
    ctx.fillStyle = "#e8eeec"; ctx.fillRect(72, 92, 30, 38);
    ctx.fillStyle = "#1b4d3e"; ctx.fillRect(72, 92, 30, 10);
    ctx.fillStyle = "#7a8f8a"; ctx.fillRect(76, 106, 12, 14);
    return new THREE.CanvasTexture(c);
  }

  const receptionist = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ map: createCoatTexture(), bumpMap: fabricBump, bumpScale: 0.015, roughness: 0.85 });
  const scrubMat = new THREE.MeshStandardMaterial({ color: 0x3b6369, bumpMap: fabricBump, bumpScale: 0.015, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc9a892, roughness: 0.72 });
  const faceMat = new THREE.MeshStandardMaterial({ map: createFaceTexture(), roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1613, roughness: 0.88 });

  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.78, 10), scrubMat);
  legL.position.set(-0.11, 0.39, 0);
  const legR = legL.clone(); legR.position.x = 0.11;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.58, 12), coatMat);
  torso.position.set(0, 1.07, 0); torso.scale.set(1.15, 1, 0.72);
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), coatMat);
  shoulders.position.set(-0.24, 1.32, 0);
  const shoulderR = shoulders.clone(); shoulderR.position.x = 0.24;
  const upperArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.28, 10), coatMat);
  upperArmL.position.set(-0.28, 1.19, 0.05); upperArmL.rotation.x = -0.35;
  const foreArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.26, 10), coatMat);
  foreArmL.position.set(-0.24, 1.12, 0.22); foreArmL.rotation.x = -1.35;
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
  handL.position.set(-0.22, 1.12, 0.36);
  const upperArmR = upperArmL.clone(); upperArmR.position.x = 0.28;
  const foreArmR = foreArmL.clone(); foreArmR.position.x = 0.24;
  const handR = handL.clone(); handR.position.x = 0.22;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.12, 10), skinMat);
  neck.position.set(0, 1.41, 0);

  const recHeadGroup = new THREE.Group();
  recHeadGroup.position.set(0, 1.56, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 16), faceMat);
  head.scale.set(0.92, 1.08, 0.96); head.rotation.y = -Math.PI / 2;
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.142, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hairTop.position.set(0, 0.02, -0.015); hairTop.scale.set(0.96, 1.08, 1.02);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.1), hairMat);
  hairBack.position.set(0, -0.02, -0.09);
  const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), hairMat);
  hairBun.position.set(0, 0.02, -0.16);
  recHeadGroup.add(head, hairTop, hairBack, hairBun);

  receptionist.add(legL, legR, torso, shoulders, shoulderR, upperArmL, foreArmL, handL, upperArmR, foreArmR, handR, neck, recHeadGroup);
  receptionist.position.set(2.4, 0, -9.25);
  scene.add(receptionist);

  addBox(-4.9, 1.9, -4.75, 0.35, 3.8, 7.5, wallMat);

  // =========================================================
  // 3. SALA DE ESPERA Y CAFETERÍA
  // =========================================================
  addBox(6.0, 1.9, -10.4, 0.3, 3.8, 3.2, wallMat);
  addLintel(6.0, -8.1, 0.3, 1.4);
  addBox(6.0, 1.9, -6.5, 0.3, 3.8, 1.8, wallMat);
  addLintel(6.0, -4.9, 0.3, 1.4);
  addBox(6.0, 1.9, -2.6, 0.3, 3.8, 3.2, wallMat);
  addBox(10.0, 1.9, -6.5, 8.0, 3.8, 0.3, wallMat);

  const doorWait = createDoor(6.0, -8.8, -Math.PI / 2, -1, { minX: 5.7, maxX: 6.3, minZ: -8.8, maxZ: -7.4 });
  const doorCafe = createDoor(6.0, -4.2, Math.PI / 2, 1, { minX: 5.7, maxX: 6.3, minZ: -5.6, maxZ: -4.2 });

  addHospitalBench(10.0, -10.0, Math.PI, 6);
  addHospitalBench(10.0, -8.7, Math.PI, 6);
  addHospitalBench(10.0, -7.4, Math.PI, 6);
  addBox(10.0, 2.6, -11.75, 2.2, 1.1, 0.1, darkMetal, false);
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.96), new THREE.MeshBasicMaterial({ map: createWaitingScreenTexture() }));
  tvScreen.position.set(10.0, 2.6, -11.68);
  scene.add(tvScreen);

  const vendMat = new THREE.MeshStandardMaterial({ map: createVendingTexture(), roughness: 0.4 });
  addBox(6.7, 1.05, -11.2, 1.1, 2.1, 0.9, vendMat);

  addBox(7.2, 0.5, -2.8, 0.85, 1.0, 3.2, woodMat);
  addBox(7.2, 1.03, -2.8, 0.96, 0.08, 3.3, steelMat, false);
  addBox(7.05, 1.38, -2.8, 0.42, 0.62, 2.6, glassMat, false);
  addBox(7.05, 1.7, -2.8, 0.46, 0.06, 2.7, steelMat, false);

  addBox(8.6, 0.8, -5.9, 1.2, 1.6, 0.55, new THREE.MeshStandardMaterial({ color: 0x2f523e }));
  addBox(8.6, 0.95, -5.6, 0.95, 0.9, 0.08, darkMetal, false);
  const fallingTray = createDetailedTray(8.6, 1.25, -5.45);
  let trayFalling = false;
  let trayVy = 0;

  for (const [tx, tz] of [[10.2, -4.6], [12.1, -4.6], [10.2, -2.6], [12.1, -2.6]]) {
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 12), woodMat);
    tbl.position.set(tx, 0.75, tz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.75, 8), darkMetal);
    leg.position.set(tx, 0.375, tz);
    scene.add(tbl, leg);
    addChair(tx - 0.62, tz, Math.PI / 2);
    addChair(tx + 0.62, tz, -Math.PI / 2);
  }

  // =========================================================
  // 4. PASILLO, ARBOLITOS, DESCANSO, LIMPIEZA, DESPACHO Y URGENCIAS
  // =========================================================
  addBox(-9.5, 1.9, -8.5, 9.0, 3.8, 0.3, wallMat);
  addBox(-11.5, 1.9, -5.0, 9.0, 3.8, 0.3, wallMat);

  addBox(-14.0, 1.9, 4.0, 4.0, 3.8, 0.3, wallMat);
  addPottedTree(-15.2, 3.2);
  addPottedTree(-13.9, 3.2);

  addBox(-9.1, 1.9, 0.0, 8.2, 3.8, 0.3, wallMat);
  addBox(-13.2, 1.9, 0.35, 0.3, 3.8, 0.7, wallMat);
  addLintel(-13.2, 1.4, 0.3, 1.4);
  addBox(-13.2, 1.9, 3.05, 0.3, 3.8, 1.9, wallMat);
  const doorRest = createDoor(-13.2, 2.1, Math.PI / 2, -1, { minX: -13.5, maxX: -12.9, minZ: 0.7, maxZ: 2.1 });

  addBox(-10.8, 1.9, 4.0, 4.8, 3.8, 0.3, wallMat);
  addLintel(-7.7, 4.0, 1.4, 0.3);
  addBox(-6.0, 1.9, 4.0, 2.0, 3.8, 0.3, wallMat);
  const doorHallSouth = createDoor(-8.4, 4.0, 0, 1, { minX: -8.4, maxX: -7.0, minZ: 3.7, maxZ: 4.3 });
  addHospitalBench(-9.2, 0.52, 0, 6);

  addBox(-14.0, 1.9, 6.5, 4.0, 3.8, 0.3, wallMat);
  addBox(-12.0, 1.9, 6.9, 0.3, 3.8, 0.8, wallMat);
  addLintel(-12.0, 8.0, 0.3, 1.4);
  addBox(-12.0, 1.9, 9.9, 0.3, 3.8, 2.2, wallMat);
  const doorClean = createDoor(-12.0, 8.7, Math.PI / 2, 1, { minX: -12.3, maxX: -11.7, minZ: 7.3, maxZ: 8.7 });

  // Cuarto de limpieza
  const cleanCabinet = new THREE.Group();
  cleanCabinet.position.set(-14.2, 0, 7.05);
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.6), lockerMat); cabBody.position.y = 1.1;
  const cabSplit = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.1, 0.04), darkMetal); cabSplit.position.set(0, 1.1, 0.3);
  const handleL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.05), steelMat); handleL.position.set(-0.08, 1.05, 0.32);
  const handleR = handleL.clone(); handleR.position.x = 0.08;
  cleanCabinet.add(cabBody, cabSplit, handleL, handleR);
  scene.add(cleanCabinet);
  colliders.push({ minX: -15.0, maxX: -13.4, minZ: 6.7, maxZ: 7.55 });

  for (const by of [0.5, 1.1, 1.7]) addBox(-15.3, by, 9.0, 0.55, 0.05, 1.8, steelMat, false);
  for (const [bx, bz] of [[-15.55, 8.15], [-15.05, 8.15], [-15.55, 9.85], [-15.05, 9.85]]) addBox(bx, 1.0, bz, 0.05, 2.0, 0.05, darkMetal, false);

  function addCleaningJug(x, y, z, hexColor) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.22), new THREE.MeshStandardMaterial({ color: hexColor, roughness: 0.45 }));
    body.position.y = 0.15;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 10), new THREE.MeshStandardMaterial({ color: 0xe6e6e6 }));
    cap.position.set(0.04, 0.32, 0.04);
    const label = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.12, 0.14), new THREE.MeshStandardMaterial({ color: 0xf0f0f0 }));
    label.position.set(0, 0.16, 0);
    g.add(body, cap, label); g.position.set(x, y, z); scene.add(g);
  }
  addCleaningJug(-15.3, 1.125, 8.5, 0x3b82c4);
  addCleaningJug(-15.3, 1.125, 9.0, 0xd9a836);
  addCleaningJug(-15.3, 1.125, 9.45, 0x45a66d);
  addCleaningJug(-15.3, 0.525, 8.55, 0xc44b4b);

  addBox(-15.3, 1.88, 9.1, 0.42, 0.32, 0.52, new THREE.MeshStandardMaterial({ color: 0x7a5c43, roughness: 0.92 }), false);
  const paperRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.28, 12), sheetMat);
  paperRoll.position.set(-15.3, 0.66, 9.4); scene.add(paperRoll);

  const bucketGroup = new THREE.Group();
  bucketGroup.position.set(-13.8, 0, 9.8);
  const yellowPlastic = new THREE.MeshStandardMaterial({ color: 0xe6b830, roughness: 0.48 });
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.38, 12), yellowPlastic); bucket.position.y = 0.19;
  const wringer = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.26), darkMetal); wringer.position.set(0.08, 0.38, 0);
  bucketGroup.add(bucket, wringer); scene.add(bucketGroup);

  const mopGroup = new THREE.Group();
  mopGroup.position.set(-13.82, 0, 9.76);
  const mopStick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.45, 8), woodMat); mopStick.position.set(0, 0.78, 0); mopStick.rotation.z = 0.18;
  const mopHead = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.18, 10), sheetMat); mopHead.position.set(0.12, 0.14, 0);
  mopGroup.add(mopStick, mopHead); scene.add(mopGroup);

  const broomStick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.38, 8), woodMat);
  broomStick.position.set(-13.1, 0.69, 7.1); broomStick.rotation.z = -0.1; scene.add(broomStick);
  const broomHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), darkMetal);
  broomHead.position.set(-13.17, 0.08, 7.1); scene.add(broomHead);

  const wetSign = new THREE.Group();
  wetSign.position.set(-14.6, 0, 10.2); wetSign.rotation.y = 0.45;
  const signA = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.03), yellowPlastic); signA.position.set(0, 0.3, 0.09); signA.rotation.x = -0.22;
  const signB = signA.clone(); signB.position.z = -0.09; signB.rotation.x = 0.22;
  wetSign.add(signA, signB); scene.add(wetSign);

  addBox(-7.0, 1.9, 6.5, 4.0, 3.8, 0.3, wallMat);
  addBox(-9.0, 1.9, 6.9, 0.3, 3.8, 0.8, wallMat);
  addLintel(-9.0, 8.0, 0.3, 1.4);
  addBox(-9.0, 1.9, 9.9, 0.3, 3.8, 2.2, wallMat);
  const doorOffice = createDoor(-9.0, 8.7, Math.PI / 2, -1, { minX: -9.3, maxX: -8.7, minZ: 7.3, maxZ: 8.7 });

  addBox(-6.9, 0.76, 8.8, 1.0, 0.08, 2.1, woodMat);
  addBox(-6.9, 0.38, 7.95, 0.9, 0.72, 0.45, darkMetal, false);
  addBox(-6.9, 0.38, 9.65, 0.9, 0.72, 0.45, darkMetal, false);
  addComputer(-6.85, 0.80, 8.8, Math.PI / 2, "ARCHIVO - REGISTROS");
  addOfficeChair(-5.95, 8.8, -Math.PI / 2);

  addBox(-13.6, 1.9, 11.0, 4.8, 3.8, 0.3, wallMat);
  addLintel(-10.5, 11.0, 1.4, 0.3);
  addBox(-7.4, 1.9, 11.0, 4.8, 3.8, 0.3, wallMat);
  const doorUrg = createDoor(-11.2, 11.0, 0, -1, { minX: -11.2, maxX: -9.8, minZ: 10.7, maxZ: 11.3 });

  function createMonitorScreenTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 160;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#081210"; ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = "rgba(45, 160, 120, 0.16)"; ctx.lineWidth = 1;
    for (let x = 0; x < 256; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 160); ctx.stroke(); }
    for (let y = 0; y < 160; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
    ctx.strokeStyle = "#4aff9f"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 52); ctx.lineTo(42, 52); ctx.lineTo(50, 44); ctx.lineTo(58, 52);
    ctx.lineTo(74, 52); ctx.lineTo(80, 62); ctx.lineTo(88, 18); ctx.lineTo(96, 76);
    ctx.lineTo(104, 52); ctx.lineTo(150, 52); ctx.lineTo(158, 44); ctx.lineTo(166, 52);
    ctx.lineTo(182, 52); ctx.lineTo(188, 62); ctx.lineTo(196, 18); ctx.lineTo(204, 76);
    ctx.lineTo(212, 52); ctx.lineTo(256, 52); ctx.stroke();
    ctx.strokeStyle = "#3ce0ff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 118);
    for (let x = 0; x <= 256; x += 8) ctx.lineTo(x, 118 + Math.sin(x * 0.14) * 10);
    ctx.stroke();
    ctx.fillStyle = "#4aff9f"; ctx.font = "bold 18px monospace"; ctx.fillText("78", 214, 34);
    ctx.fillStyle = "#3ce0ff"; ctx.font = "bold 15px monospace"; ctx.fillText("98%", 212, 102);
    return new THREE.CanvasTexture(c);
  }

  function createPleatedCurtainTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    const pleats = 10;
    for (let x = 0; x < 256; x++) {
      const wave = 0.5 + 0.5 * Math.sin((x / 256) * Math.PI * 2 * pleats);
      ctx.fillStyle = `rgb(${Math.floor(34 + wave * 42)},${Math.floor(72 + wave * 68)},${Math.floor(58 + wave * 54)})`;
      ctx.fillRect(x, 0, 1, 256);
    }
    ctx.fillStyle = "rgba(0,0,0,0.08)";
    for (let y = 0; y < 256; y += 4) ctx.fillRect(0, y, 256, 1);
    const grad = ctx.createLinearGradient(0, 190, 0, 256);
    grad.addColorStop(0, "rgba(0,0,0,0)"); grad.addColorStop(1, "rgba(0,0,0,0.38)");
    ctx.fillStyle = grad; ctx.fillRect(0, 190, 256, 66);
    return new THREE.CanvasTexture(c);
  }

  const pleatedCurtainMat = new THREE.MeshStandardMaterial({ map: createPleatedCurtainTexture(), roughness: 0.92, metalness: 0.05, side: THREE.DoubleSide });

  function addPleatedCurtain(x, z, width = 2.1, height = 2.15) {
    const g = new THREE.Group();
    const geo = new THREE.PlaneGeometry(width, height, 28, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      pos.setZ(i, Math.sin((vx / width) * Math.PI * 2 * 9) * 0.055 * (vy < 0 ? 1.15 : 0.75));
    }
    geo.computeVertexNormals();
    const cloth = new THREE.Mesh(geo, pleatedCurtainMat);
    cloth.position.y = 1.38; cloth.rotation.y = Math.PI / 2; g.add(cloth);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, width + 0.12), steelMat);
    rail.position.y = 1.38 + height / 2 + 0.08; g.add(rail);
    for (let r = 0; r < 9; r++) {
      const ring = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.02), darkMetal);
      ring.position.set(0, 1.38 + height / 2 + 0.04, -width / 2 + (r / 8) * width);
      g.add(ring);
    }
    g.position.set(x, 0, z); scene.add(g);
  }

  const monitorScreenTex = createMonitorScreenTexture();
  const monitorScreenMat = new THREE.MeshBasicMaterial({ map: monitorScreenTex });
  const monitorScreens = [];

  function addVitalMonitor(x, z) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 8), darkMetal); base.position.y = 0.06;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.25, 8), steelMat); pole.position.y = 0.68;
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.2), darkMetal); basket.position.set(0, 0.96, 0.04);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.18), new THREE.MeshStandardMaterial({ color: 0x9aa3a1, roughness: 0.55 })); body.position.set(0, 1.36, 0);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.22), monitorScreenMat.clone()); scr.position.set(0, 1.37, -0.095); scr.rotation.y = Math.PI;
    g.add(base, pole, basket, body, scr); g.position.set(x, 0, z); scene.add(g);
    monitorScreens.push(scr);
  }

  for (let i = 0; i < 5; i++) {
    const cx = -14.8 + i * 2.15;
    addBox(cx, 0.42, 13.6, 0.82, 0.08, 1.95, steelMat, false);
    addBox(cx, 0.54, 13.6, 0.86, 0.16, 1.92, sheetMat);
    addBox(cx, 0.66, 14.3, 0.62, 0.1, 0.34, pillowMat, false);
    for (const [lx, lz] of [[-0.36, -0.82], [0.36, -0.82], [-0.36, 0.82], [0.36, 0.82]]) addBox(cx + lx, 0.21, 13.6 + lz, 0.05, 0.42, 0.05, steelMat, false);
    addBox(cx, 0.72, 14.58, 0.86, 0.42, 0.05, steelMat, false);
    for (const side of [-0.44, 0.44]) {
      addBox(cx + side, 0.82, 13.6, 0.03, 0.04, 1.35, steelMat, false);
      addBox(cx + side, 0.65, 13.0, 0.03, 0.34, 0.03, steelMat, false);
      addBox(cx + side, 0.65, 14.2, 0.03, 0.34, 0.03, steelMat, false);
    }
    addBox(cx + 0.56, 0.92, 14.35, 0.03, 1.84, 0.03, steelMat, false);
    addBox(cx + 0.56, 1.84, 14.35, 0.22, 0.03, 0.03, steelMat, false);
    addBox(cx + 0.64, 1.66, 14.35, 0.1, 0.22, 0.06, glassMat, false);
    addBox(cx, 1.48, 14.78, 1.35, 0.26, 0.08, steelMat, false);
    addBox(cx - 0.35, 1.48, 14.73, 0.1, 0.1, 0.03, darkMetal, false);
    addBox(cx + 0.35, 1.48, 14.73, 0.1, 0.1, 0.03, new THREE.MeshBasicMaterial({ color: 0x3b8a6d }), false);
    addVitalMonitor(cx - 0.68, 13.95);
    if (i < 4) addPleatedCurtain(cx + 1.08, 13.5, 2.1, 2.15);
  }

  const cardMat = new THREE.MeshBasicMaterial({ map: createAccessCardTexture() });
  const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.18), cardMat);
  cardMesh.position.set(-6.2, 0.64, 13.2); cardMesh.rotation.y = 0.35; scene.add(cardMesh);
  // Luz roja de alarma sobre el monitor de la camilla de la tarjeta (i = 4, cx = -6.2)
  const ecgAlarmLight = new THREE.PointLight(0xff1e1e, 0, 8);
  ecgAlarmLight.position.set(-6.88, 1.55, 13.75);
  scene.add(ecgAlarmLight);
  let ecgAlarmTimer = 0; // Tiempo restante de parpadeo intenso

  // --- CARGAR PROGRESO GUARDADO ---
  const saved = loadSave();
  let blackoutTriggered = saved.blackoutTriggered;
  let hasCardLevel1 = saved.hasCardLevel1;
  let vendingScared = saved.vendingScared;
  let trayScared = saved.trayScared;
  let isCrouching = false;
  let nextLightning = 8;
  let whisperPlayed = false;
  let ecgScared = false;

  if (blackoutTriggered) {
    receptionist.visible = false;
    ambient.intensity = 0.07; recLight.intensity = 0.18; westLight.intensity = 0.04; urgLight.intensity = 0.04;
    scene.background.setHex(0x040607); scene.fog.color.setHex(0x040607); scene.fog.density = 0.085;
    wheelchair1.position.set(-3.65, 0.34, -2.0);
    wheelchair1.rotation.y = Math.PI / 2 + 0.25;
    wheelchair1.userData.bodyGroup.rotation.z = Math.PI / 2;

    wheelchair2.position.set(-3.55, 0.34, -3.45);
    wheelchair2.rotation.y = Math.PI / 2 + 0.85;
    wheelchair2.userData.bodyGroup.rotation.z = -Math.PI / 2;
  }
  if (hasCardLevel1) {
    cardMesh.visible = false;
    elevLight.color.setHex(0x4cd188);
    ledStrip.material.color.setHex(0x4cd188);
  }
  if (trayScared) {
    fallingTray.position.y = 0.03; fallingTray.position.z = -5.45 + 0.45; fallingTray.rotation.x = Math.PI;
  }

  const promptEl = document.getElementById("interact-prompt");
  const subEl = document.getElementById("subtitle-box");

  function showHint(text, ms = 5000) {
    if (!subEl) return;
    subEl.textContent = text;
    document.getElementById("cinematic-hud").classList.remove("hidden");
    document.getElementById("btn-skip-intro").classList.add("hidden");
    document.getElementById("car-radio").classList.add("hidden");
    document.getElementById("car-clock").classList.add("hidden");
    clearTimeout(showHint._t);
    showHint._t = setTimeout(() => { subEl.textContent = ""; }, ms);
  }

  function triggerBlackout() {
    blackoutTriggered = true;
    receptionist.visible = false;
    ambient.intensity = 0.07; recLight.intensity = 0.18; westLight.intensity = 0.04; urgLight.intensity = 0.04;
    scene.background.setHex(0x040607); scene.fog.color.setHex(0x040607); scene.fog.density = 0.085;
    audio.playBlackout();
    saveGame({ floor: 0, blackoutTriggered: true });
    showHint("Se ha ido la luz... ¿Dónde ha ido la recepcionista? Pulsa [F] para la linterna.", 6500);
    wheelchair1.position.set(-3.65, 0.34, -2.0);
    wheelchair1.rotation.y = Math.PI / 2 + 0.25;
    wheelchair1.userData.bodyGroup.rotation.z = Math.PI / 2;

    wheelchair2.position.set(-3.55, 0.34, -3.45);
    wheelchair2.rotation.y = Math.PI / 2 + 0.85;
    wheelchair2.userData.bodyGroup.rotation.z = -Math.PI / 2;
  }

  const allDoors = [doorWait, doorCafe, doorRest, doorHallSouth, doorClean, doorOffice, doorUrg];
  const doorMap = { doorWait, doorCafe, doorRest, doorHallSouth, doorClean, doorOffice, doorUrg };
  if (saved.doorsOpen) {
    for (const [k, d] of Object.entries(doorMap)) {
      if (saved.doorsOpen[k]) { d.open = true; d.pivot.rotation.y = d.baseRot + d.openDir * (Math.PI / 2); }
    }
  }

  const interactables = [
    { pos: new THREE.Vector3(6.0, 1.2, -8.1), dist: 2.5, text: "[E] Puerta Sala de Espera", action: () => { doorWait.open = !doorWait.open; } },
    { pos: new THREE.Vector3(6.0, 1.2, -4.9), dist: 2.5, text: "[E] Puerta Cafetería", action: () => { doorCafe.open = !doorCafe.open; } },
    {
      pos: new THREE.Vector3(6.7, 1.2, -10.5), dist: 2.6, text: "[E] Mirar máquina expendedora",
      action: () => {
        if (vendingScared) { showHint("Ya no responde.", 2500); return; }
        vendingScared = true; saveGame({ vendingScared: true }); audio.playDoorSlam();
        flashlight.intensity = 0.5;
        setTimeout(() => { if (state.flashlightOn) flashlight.intensity = 4.0; }, 350);
        showHint("¡Un golpe metálico dentro de la máquina!", 4500);
      },
    },
    {
      pos: new THREE.Vector3(8.6, 1.2, -5.2), dist: 2.6, text: "[E] Revisar armario de bandejas",
      action: () => {
        if (trayScared) { showHint("La bandeja metálica sigue en el suelo.", 2500); return; }
        trayScared = true; saveGame({ trayScared: true }); trayFalling = true; trayVy = 0.5; audio.playTrayDrop();
        showHint("¡La bandeja se ha caído sola con un estrépito metálico!", 4500);
      },
    },
    { pos: new THREE.Vector3(-13.2, 1.2, 1.4), dist: 2.5, text: "[E] Puerta Sala de Descanso", action: () => { doorRest.open = !doorRest.open; } },
    { pos: new THREE.Vector3(-7.7, 1.2, 4.0), dist: 2.5, text: "[E] Puerta al pasillo inferior", action: () => { doorHallSouth.open = !doorHallSouth.open; } },
    { pos: new THREE.Vector3(-12.0, 1.2, 8.0), dist: 2.5, text: "[E] Puerta Cuarto de Limpieza", action: () => { doorClean.open = !doorClean.open; } },
    { pos: new THREE.Vector3(-9.0, 1.2, 8.0), dist: 2.5, text: "[E] Puerta Despacho", action: () => { doorOffice.open = !doorOffice.open; } },
    { pos: new THREE.Vector3(-10.5, 1.2, 11.0), dist: 2.5, text: "[E] Puerta Sala de Urgencias", action: () => { doorUrg.open = !doorUrg.open; } },
    {
      pos: new THREE.Vector3(-6.2, 0.8, 13.2), dist: 2.8, text: "[E] Coger Tarjeta de Acceso Nivel 1",
      action: () => {
        if (hasCardLevel1) return;
        hasCardLevel1 = true; saveGame({ hasCardLevel1: true });
        cardMesh.visible = false; elevLight.color.setHex(0x4cd188); ledStrip.material.color.setHex(0x4cd188);
        showHint("Has cogido la Tarjeta de Acceso Nivel 1. Ya puedes usar los ascensores.", 5500);
      },
    },
    {
      pos: new THREE.Vector3(-9.5, 1.4, -10.8), dist: 3.0, text: "[E] Usar Ascensores / Montacargas",
      action: () => showHint(hasCardLevel1 ? "Tarjeta aceptada. Acceso a las siguientes plantas desbloqueado." : "Lector en rojo. Busca la Tarjeta en la Sala de Urgencias.", 4500),
    },
  ];

  // --- CONTROLES, PAUSA Y GUARDADO ---
  const keys = {};
  let yaw = 0, pitch = 0;

  function canMove(nx, nz) {
    for (const c of colliders) {
      if (nx > c.minX && nx < c.maxX && nz > c.minZ && nz < c.maxZ) return false;
    }
    for (const d of allDoors) {
      if (!d.open && d.colBox) {
        const b = d.colBox;
        if (nx > b.minX && nx < b.maxX && nz > b.minZ && nz < b.maxZ) return false;
      }
    }
    return true;
  }

  if (saved.pos && canMove(saved.pos.x, saved.pos.z)) {
    camera.position.set(saved.pos.x, saved.pos.y, saved.pos.z);
    yaw = saved.pos.yaw || 0;
    pitch = saved.pos.pitch || 0;
  } else if (saved.pos) {
    camera.position.set(1.5, 1.65, -2.5);
    yaw = 0; pitch = 0;
  }

  setInterval(() => {
    const doorsState = {};
    for (const [k, d] of Object.entries(doorMap)) doorsState[k] = d.open;
    saveGame({
      floor: 0,
      doorsOpen: doorsState,
      pos: { x: camera.position.x, y: camera.position.y, z: camera.position.z, yaw, pitch },
    });
  }, 3000);

  let isPaused = false;
  const btnPause = document.getElementById("btn-pause");
  const pauseModal = document.getElementById("pause-modal");
  const btnResume = document.getElementById("btn-resume");
  const btnPauseSettings = document.getElementById("btn-pause-settings");
  const btnPauseMenu = document.getElementById("btn-pause-menu");
  const btnInteractTouch = document.getElementById("btn-interact");

  btnPause?.classList.remove("hidden");

  function setPaused(val) {
    isPaused = val;
    if (pauseModal) {
      pauseModal.classList.toggle("hidden", !val);
      pauseModal.style.display = val ? "flex" : "none";
    }
    if (val && document.pointerLockElement === canvas) {
      document.exitPointerLock();
    }
  }

  btnPause?.addEventListener("click", (e) => { e.stopPropagation(); setPaused(!isPaused); });
  btnResume?.addEventListener("click", (e) => { e.stopPropagation(); setPaused(false); });
  btnPauseSettings?.addEventListener("click", (e) => {
    e.stopPropagation();
    const settingsModal = document.getElementById("settings-modal");
    if (settingsModal) {
      pauseModal?.classList.add("hidden");
      if (pauseModal) pauseModal.style.display = "none";
      settingsModal.style.zIndex = "120";
      settingsModal.classList.remove("hidden");
    }
  });
  btnPauseMenu?.addEventListener("click", () => { window.location.reload(); });

  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.code === "ShiftLeft") isCrouching = true;

    if (e.code === "Escape" || e.code === "KeyP") {
      setPaused(!isPaused);
      return;
    }

    if (e.code === "KeyF") {
      state.flashlightOn = !state.flashlightOn;
      document.getElementById("btn-flashlight")?.classList.toggle("active", state.flashlightOn);
    }

    if (e.code === "KeyE" && currentInteractable) currentInteractable.action();

    if (e.code === "KeyM") {
      const overlay = document.getElementById("phone-overlay");
      if (overlay) {
        const isOpen = !overlay.classList.contains("hidden");
        if (isOpen) overlay.classList.add("hidden");
        else {
          document.getElementById("phone-dot")?.classList.add("hidden");
          overlay.classList.remove("hidden");
        }
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
    if (e.code === "ShiftLeft") isCrouching = false;
  });

  canvas.addEventListener("click", () => {
    if (!isPaused && canvas.requestPointerLock) canvas.requestPointerLock();
  });
  window.addEventListener("mousemove", (e) => {
    if (document.pointerLockElement === canvas && !isPaused) {
      yaw -= e.movementX * 0.0022;
      pitch = Math.max(-1.0, Math.min(1.0, pitch - e.movementY * 0.0022));
    }
  });
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  });

  let currentInteractable = null;
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (isPaused) {
      renderer.render(scene, camera);
      return;
    }

    flashlight.intensity = state.flashlightOn ? 4.0 : 0;
    isCrouching = keys["ShiftLeft"] || state.crouching;

    if (touchInput.lookDX !== 0 || touchInput.lookDY !== 0) {
      yaw -= touchInput.lookDX * 0.0045;
      pitch = Math.max(-1.0, Math.min(1.0, pitch - touchInput.lookDY * 0.0035));
      touchInput.lookDX = 0;
      touchInput.lookDY = 0;
    }

    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const move = new THREE.Vector3();

    if (Math.abs(touchInput.moveX) > 0.08 || Math.abs(touchInput.moveY) > 0.08) {
      move.addScaledVector(forward, touchInput.moveY);
      move.addScaledVector(right, touchInput.moveX);
    }

    if (keys["KeyW"] || keys["ArrowUp"]) move.add(forward);
    if (keys["KeyS"] || keys["ArrowDown"]) move.sub(forward);
    if (keys["KeyD"] || keys["ArrowRight"]) move.add(right);
    if (keys["KeyA"] || keys["ArrowLeft"]) move.sub(right);

    const targetY = isCrouching ? 0.95 : 1.65;
    const speed = (isCrouching ? 2.1 : 4.2) * dt;
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
      if (canMove(camera.position.x + move.x, camera.position.z)) camera.position.x += move.x;
      if (canMove(camera.position.x, camera.position.z + move.z)) camera.position.z += move.z;
      camera.position.y += (targetY + Math.sin(t * 9) * 0.03 - camera.position.y) * 0.25;
      if (!blackoutTriggered && camera.position.z < -4.2) triggerBlackout();
    } else {
      camera.position.y += (targetY - camera.position.y) * 0.2;
    }

    // Susto 1: Susurro en el pasillo Oeste tras el apagón
    if (
      blackoutTriggered &&
      !whisperPlayed &&
      camera.position.x < -10.5 &&
      camera.position.z > -3.5 &&
      camera.position.z < 1.5
    ) {
      whisperPlayed = true;
      audio.playWhisper();
      showHint("...¿has oído eso? Parecía un susurro detrás de ti...", 4000);
    }

    // Susto 2: Monitor ECG de la camilla de la tarjeta (camilla 5 -> monitorScreens[4])
    const distToCard = Math.hypot(camera.position.x - (-6.2), camera.position.z - 13.2);
    if (!ecgScared && distToCard < 3.8) {
      ecgScared = true;
      ecgAlarmTimer = 4.2;
      audio.playECGFlatline();
      showHint("¡El monitor de esta camilla acaba de saltar a línea plana!", 4500);
    }

    if (trayFalling) {
      trayVy -= 9.8 * dt;
      fallingTray.position.y += trayVy * dt;
      fallingTray.position.z += 0.9 * dt;
      fallingTray.rotation.x += 5.5 * dt;
      if (fallingTray.position.y <= 0.03) {
        fallingTray.position.y = 0.03;
        fallingTray.rotation.x = Math.PI;
        trayFalling = false;
      }
    }

    if (t > nextLightning) {
      nextLightning = t + 10 + Math.random() * 14;
      lightningLight.intensity = 2.6;
      curtainMeshes.forEach((m) => (m.material.emissiveIntensity = 1.6));
      setTimeout(() => {
        lightningLight.intensity = 0;
        curtainMeshes.forEach((m) => (m.material.emissiveIntensity = 0.25));
      }, 180);
      const delayMs = 250 + Math.random() * 2400;
      setTimeout(() => audio.playThunder(), delayMs);
    }

    for (const d of allDoors) {
      const targetRot = d.open ? d.baseRot + d.openDir * (Math.PI / 2) : d.baseRot;
      d.pivot.rotation.y += (targetRot - d.pivot.rotation.y) * 0.12;
    }

    currentInteractable = null;
    for (const item of interactables) {
      if (camera.position.distanceTo(item.pos) < item.dist) {
        currentInteractable = item;
        break;
      }
    }
    if (promptEl) {
      if (currentInteractable) {
        promptEl.textContent = currentInteractable.text;
        promptEl.classList.remove("hidden");
      } else {
        promptEl.classList.add("hidden");
      }
    }

    if (btnInteractTouch) btnInteractTouch.classList.toggle("hidden", !currentInteractable);
    if (touchInput.interact && currentInteractable) {
      touchInput.interact = false;
      currentInteractable.action();
    } else {
      touchInput.interact = false;
    }

    const offX = 0.07 - Math.max(-0.06, Math.min(0.06, (camera.position.x - 1.5) * 0.015));
    const offY = 0.07 + Math.max(-0.04, Math.min(0.04, (camera.position.y - 1.65) * 0.02));
    parkTex.offset.set(offX, offY);

    const pulse = 0.75 + Math.sin(t * 5.2) * 0.18;
    for (let i = 0; i < monitorScreens.length; i++) {
      const s = monitorScreens[i];
      if (i === 4 && ecgScared) {
        const blink = Math.sin(t * 22) > 0;
        if (ecgAlarmTimer > 0) {
          ecgAlarmTimer -= dt;
          s.material.color.setHex(blink ? 0xff2222 : 0x2a0000);
          ecgAlarmLight.intensity = blink ? 3.5 : 0.25;
        } else {
          const slowBlink = 0.4 + Math.sin(t * 4) * 0.35;
          s.material.color.setRGB(1.0, 0.08, 0.08);
          ecgAlarmLight.intensity = slowBlink;
        }
      } else {
        s.material.color.setRGB(pulse, 1.0, pulse);
      }
    }

    if (receptionist.visible) {
      recHeadGroup.rotation.y = Math.sin(t * 0.8) * 0.18;
      recHeadGroup.rotation.x = 0.08 + Math.sin(t * 1.4) * 0.04;
      torso.scale.y = 1 + Math.sin(t * 2.1) * 0.018;
    }

    renderer.render(scene, camera);
  }
  animate();
}