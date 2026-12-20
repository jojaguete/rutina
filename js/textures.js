/**
 * Generador de texturas procedimentales (CanvasTexture) con ruido,
 * juntas y suciedad para que el hospital 3D tenga textura real sin archivos externos.
 */
function makeNoise(ctx, w, h, intensity = 18) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * intensity;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

export function createTileFloorTexture(repeatX = 10, repeatY = 8) {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#3a403e";
  ctx.fillRect(0, 0, size, size);

  // Baldosas alternas tipo hospital antiguo
  const tile = 64;
  for (let y = 0; y < size; y += tile) {
    for (let x = 0; x < size; x += tile) {
      const alt = ((x / tile + y / tile) % 2 === 0);
      ctx.fillStyle = alt ? "#454c49" : "#383f3d";
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      // Leve suciedad en esquinas
      ctx.fillStyle = "rgba(10,12,10,0.22)";
      ctx.fillRect(x + 2, y + 2, tile - 4, 5);
    }
  }
  makeNoise(ctx, size, size, 24);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createHospitalWallTexture(repeatX = 4, repeatY = 1) {
  const w = 256;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  // Parte superior: blanco sucio / amarillento
  ctx.fillStyle = "#5c615b";
  ctx.fillRect(0, 0, w, h * 0.58);

  // Franja oscura separadora
  ctx.fillStyle = "#2b3532";
  ctx.fillRect(0, h * 0.58, w, 8);

  // Zócalo inferior verde-gris de hospital antiguo
  ctx.fillStyle = "#364540";
  ctx.fillRect(0, h * 0.58 + 8, w, h * 0.42 - 8);

  // Manchas de humedad
  for (let i = 0; i < 6; i++) {
    const grad = ctx.createRadialGradient(
      Math.random() * w, Math.random() * h, 4,
      Math.random() * w, Math.random() * h, 45
    );
    grad.addColorStop(0, "rgba(18, 22, 18, 0.25)");
    grad.addColorStop(1, "rgba(18, 22, 18, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  makeNoise(ctx, w, h, 20);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createCeilingTexture(repeatX = 8, repeatY = 6) {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#262b2a";
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "#181c1b";
  ctx.lineWidth = 4;
  for (let i = 0; i <= size; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
  }
  makeNoise(ctx, size, size, 16);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createLockerTexture() {
  const w = 256;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#324148";
  ctx.fillRect(0, 0, w, h);

  // 4 taquillas por textura
  for (let i = 0; i < 4; i++) {
    const x = i * 64;
    ctx.strokeStyle = "#141a1d";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, 4, 60, h - 8);

    // Rejillas de ventilación arriba
    ctx.fillStyle = "#0e1214";
    for (let r = 0; r < 4; r++) {
      ctx.fillRect(x + 14, 24 + r * 9, 36, 4);
    }
    // Tirador
    ctx.fillStyle = "#7a878c";
    ctx.fillRect(x + 48, 120, 6, 18);
  }
  makeNoise(ctx, w, h, 18);

  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createHospitalDoorTexture() {
  const w = 128;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#3f524e";
  ctx.fillRect(0, 0, w, h);

  // Marco y moldura interior
  ctx.strokeStyle = "#1d2624";
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Ventanilla superior rectangular
  ctx.fillStyle = "#1a282c";
  ctx.fillRect(36, 26, 56, 68);
  ctx.strokeStyle = "#627370";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 26, 56, 68);

  // Reflejo diagonal sutil en el cristal
  ctx.fillStyle = "rgba(180, 220, 220, 0.14)";
  ctx.beginPath();
  ctx.moveTo(42, 88);
  ctx.lineTo(74, 30);
  ctx.lineTo(84, 30);
  ctx.lineTo(52, 88);
  ctx.fill();

  // Placa protectora inferior de acero
  ctx.fillStyle = "#525a59";
  ctx.fillRect(10, h - 46, w - 20, 38);

  // Pomo / manilla
  ctx.fillStyle = "#9aa8a6";
  ctx.fillRect(w - 28, 134, 16, 6);

  return new THREE.CanvasTexture(c);
}

export function createVendingTexture() {
  const w = 128;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#2b1b1b";
  ctx.fillRect(0, 0, w, h);

  // Escaparate iluminado
  ctx.fillStyle = "#94b5b0";
  ctx.fillRect(12, 16, 82, 160);

  // Filas de latas y snacks
  const colors = ["#c94232", "#3a7ec9", "#d9a836", "#45a66d"];
  for (let row = 0; row < 5; row++) {
    const y = 30 + row * 30;
    ctx.fillStyle = "#2a3030";
    ctx.fillRect(14, y + 14, 78, 3);
    for (let col = 0; col < 5; col++) {
      ctx.fillStyle = colors[(row + col) % colors.length];
      ctx.fillRect(18 + col * 15, y, 10, 13);
    }
  }

  // Panel de botones y moneda
  ctx.fillStyle = "#181a1c";
  ctx.fillRect(98, 22, 22, 150);
  ctx.fillStyle = "#4cd188";
  ctx.fillRect(102, 34, 14, 10);

  // Bandeja inferior
  ctx.fillStyle = "#0e1012";
  ctx.fillRect(16, 192, 92, 42);

  return new THREE.CanvasTexture(c);
}