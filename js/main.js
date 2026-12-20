import { APP_TITLE, state } from "./config.js";
import { audio } from "./audio.js";
import { createMenuScene } from "./scene.js";
import { playIntroCinematic } from "./cinematic.js";
import { initTouchControls } from "./controls.js";
import { startFloor0 } from "./fl/floor0.js";
import { hasSave, clearSave, loadSave } from "./save.js";

document.getElementById("game-title").textContent = APP_TITLE;
const { setBackdrop } = createMenuScene(document.getElementById("game-canvas"));

const dashboard = document.getElementById("dashboard");
const setupModal = document.getElementById("setup-modal");
const settingsModal = document.getElementById("settings-modal");

const inputPlayer = document.getElementById("input-player");
const inputPartner = document.getElementById("input-partner");
const selPlayerGender = document.getElementById("select-player-gender");
const selPartnerGender = document.getElementById("select-partner-gender");

const btnContinue = document.getElementById("btn-continue");

// Función auxiliar para arrancar directamente el canvas 3D en la planta correspondiente
function launchFloor(floorNumber) {
  dashboard.classList.remove("active");
  initTouchControls(null);
  document.getElementById("game-canvas").classList.add("hidden");
  const canvas3d = document.getElementById("game-canvas-3d");
  canvas3d.classList.remove("hidden");

  // Por ahora solo existe la Planta 0; cuando crees floor1, floor2 y floor-1 se añaden aquí
  if (floorNumber === 0 || !floorNumber) {
    startFloor0(canvas3d);
  }
}

// Activar audio en la primera interacción del usuario
window.addEventListener("pointerdown", () => audio.init(state.volume), { once: true });

// 1. HABILITAR Y CONECTAR EL BOTÓN "CONTINUAR"
if (btnContinue) {
  btnContinue.disabled = !hasSave();
  btnContinue.addEventListener("click", () => {
    if (!hasSave()) return;
    audio.init(state.volume);
    const saved = loadSave();
    launchFloor(saved.floor || 0);
  });
}

// 2. MENÚ PRINCIPAL — "NUEVA PARTIDA"
document.getElementById("btn-new-game").addEventListener("click", () => {
  audio.init(state.volume);
  inputPlayer.value = state.playerName;
  inputPartner.value = state.partnerName;
  selPlayerGender.value = state.playerGender;
  selPartnerGender.value = state.partnerGender;
  setupModal.classList.remove("hidden");
});

document.getElementById("btn-setup-cancel").addEventListener("click", () => {
  setupModal.classList.add("hidden");
});

document.getElementById("btn-setup-start").addEventListener("click", () => {
  // BORRAR EL GUARDADO ANTERIOR PARA QUE SEA UNA NUEVA PARTIDA LITERAL
  clearSave();
  if (btnContinue) btnContinue.disabled = true;

  // Reiniciar mensajes de la cinemática para que no se dupliquen
  state.messages = [];
  state.unreadMessages = false;

  state.playerName = inputPlayer.value.trim() || "Álex";
  state.partnerName = inputPartner.value.trim() || "Alba";
  state.playerGender = selPlayerGender.value;
  state.partnerGender = selPartnerGender.value;

  localStorage.setItem("fdh_player", state.playerName);
  localStorage.setItem("fdh_partner", state.partnerName);
  localStorage.setItem("fdh_player_gender", state.playerGender);
  localStorage.setItem("fdh_partner_gender", state.partnerGender);

  setupModal.classList.add("hidden");
  dashboard.classList.remove("active");

  playIntroCinematic({
    setBackdrop,
    onFinish: () => {
      launchFloor(0);
    },
  });
});

// Ajustes
document.getElementById("btn-settings").addEventListener("click", () => {
  settingsModal.classList.remove("hidden");
});

document.getElementById("btn-settings-close").addEventListener("click", () => {
  settingsModal.classList.add("hidden");
});

document.getElementById("range-volume").addEventListener("input", (e) => {
  state.volume = Number(e.target.value) / 100;
  document.getElementById("vol-label").textContent = `${e.target.value}%`;
  audio.setVolume(state.volume);
});

document.getElementById("range-sens").addEventListener("input", (e) => {
  state.sensitivity = Number(e.target.value);
  document.getElementById("sens-label").textContent = state.sensitivity.toFixed(1);
});

const controlsModal = document.getElementById("controls-modal");
document.getElementById("btn-controls").addEventListener("click", () => {
  controlsModal.classList.remove("hidden");
});
document.getElementById("btn-controls-close").addEventListener("click", () => {
  controlsModal.classList.add("hidden");
});