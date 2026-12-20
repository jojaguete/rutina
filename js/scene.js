/**
 * Escena visual 2D para el menú y la cinemática inicial:
 * Controla el cambio entre el plano exterior del hospital y el interior del coche,
 * y dibuja lluvia atmosférica en el canvas superior.
 */
export function createMenuScene(canvas) {
  const ctx = canvas.getContext("2d");
  const bg = document.getElementById("scene-bg");

  let w = 0;
  let h = 0;
  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  // Gotas de lluvia diagonales
  const drops = Array.from({ length: 180 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    len: 14 + Math.random() * 22,
    speed: 11 + Math.random() * 10,
    alpha: 0.12 + Math.random() * 0.28,
  }));

  function setBackdrop(mode) {
    bg.classList.remove("exterior", "interior");
    bg.classList.add(mode);

    // En interior recortamos la lluvia al área del parabrisas
    canvas.classList.toggle("windshield-mask", mode === "interior");
  }

  function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, w, h);

    ctx.lineWidth = 1.2;
    for (const d of drops) {
      ctx.strokeStyle = `rgba(190, 215, 230, ${d.alpha})`;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 4, d.y + d.len);
      ctx.stroke();

      d.y += d.speed;
      d.x -= 2.2;
      if (d.y > h) {
        d.y = -d.len;
        d.x = Math.random() * (w + 120);
      }
    }
  }
  animate();

  return { setBackdrop };
}