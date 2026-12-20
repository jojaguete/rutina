import { state } from "./config.js";

// Estado compartido entre controls.js y las plantas 3D (floor0, floor1...)
export const touchInput = {
  moveX: 0,      // -1 izquierda, +1 derecha
  moveY: 0,      // -1 atrás, +1 adelante
  lookDX: 0,     // delta horizontal de cámara
  lookDY: 0,     // delta vertical de cámara
  interact: false,
};

export function initTouchControls() {
  const container = document.getElementById("touch-controls");
  const joyZone = document.getElementById("joystick-zone");
  const joyBase = document.getElementById("joystick-base");
  const joyKnob = document.getElementById("joystick-knob");
  const lookZone = document.getElementById("look-zone");

  const btnFlash = document.getElementById("btn-flashlight");
  const btnPhone = document.getElementById("btn-phone");
  const btnCrouch = document.getElementById("btn-crouch");
  const btnInteract = document.getElementById("btn-interact");
  const phoneOverlay = document.getElementById("phone-overlay");
  const btnClosePhone = document.getElementById("btn-close-phone");

  const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  if (isTouchDevice && container) {
    container.classList.remove("hidden");
  }

  // --- Joystick flotante ---
  let joyId = null;
  let originX = 0;
  let originY = 0;

  joyZone?.addEventListener("touchstart", (e) => {
    const t = e.changedTouches[0];
    joyId = t.identifier;
    originX = t.clientX;
    originY = t.clientY;
    joyBase.style.left = `${originX}px`;
    joyBase.style.top = `${originY}px`;
    joyBase.classList.remove("hidden");
  }, { passive: true });

  joyZone?.addEventListener("touchmove", (e) => {
    const t = [...e.changedTouches].find((x) => x.identifier === joyId);
    if (!t) return;
    const dx = Math.max(-40, Math.min(40, t.clientX - originX));
    const dy = Math.max(-40, Math.min(40, t.clientY - originY));
    joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    touchInput.moveX = dx / 40;
    touchInput.moveY = -dy / 40; // arriba es avanzar (+1)
  }, { passive: true });

  const endJoy = () => {
    joyId = null;
    touchInput.moveX = 0;
    touchInput.moveY = 0;
    joyBase?.classList.add("hidden");
    if (joyKnob) joyKnob.style.transform = "translate(-50%, -50%)";
  };
  joyZone?.addEventListener("touchend", endJoy);
  joyZone?.addEventListener("touchcancel", endJoy);

  // --- Arrastre de cámara (mitad derecha) ---
  let lookId = null;
  let lastX = 0;
  let lastY = 0;

  lookZone?.addEventListener("touchstart", (e) => {
    const t = e.changedTouches[0];
    lookId = t.identifier;
    lastX = t.clientX;
    lastY = t.clientY;
  }, { passive: true });

  lookZone?.addEventListener("touchmove", (e) => {
    const t = [...e.changedTouches].find((x) => x.identifier === lookId);
    if (!t) return;
    touchInput.lookDX += (t.clientX - lastX) * state.sensitivity;
    touchInput.lookDY += (t.clientY - lastY) * state.sensitivity;
    lastX = t.clientX;
    lastY = t.clientY;
  }, { passive: true });

  lookZone?.addEventListener("touchend", () => (lookId = null));

  // --- Botones ---
  btnFlash?.addEventListener("click", () => {
    state.flashlightOn = !state.flashlightOn;
    btnFlash.classList.toggle("active", state.flashlightOn);
  });

  btnCrouch?.addEventListener("click", () => {
    state.crouching = !state.crouching;
    btnCrouch.classList.toggle("active", state.crouching);
  });

  btnInteract?.addEventListener("click", () => {
    touchInput.interact = true;
  });

  btnPhone?.addEventListener("click", () => {
    state.unreadMessages = false;
    document.getElementById("phone-dot")?.classList.add("hidden");
    const nameEl = document.getElementById("phone-chat-name");
    if (nameEl) nameEl.textContent = state.partnerName;

    const list = document.getElementById("phone-messages");
    if (list) {
      list.innerHTML = "";
      state.messages.forEach((m) => {
        const b = document.createElement("div");
        b.className = "msg-bubble";
        b.innerHTML = `${m.text}<span class="msg-time">${m.time}</span>`;
        list.appendChild(b);
      });
    }
    phoneOverlay?.classList.remove("hidden");
  });

  btnClosePhone?.addEventListener("click", () => {
    phoneOverlay?.classList.add("hidden");
  });
}