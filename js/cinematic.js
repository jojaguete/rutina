import { INTRO_MESSAGES, formatText, state } from "./config.js";
import { audio } from "./audio.js";

/**
 * Cinemática inicial en 4 planos:
 * 1) Exterior: llegando al hospital (21:58) - Radio Canción A
 * 2) Interior coche: envías mensaje (22:00) - Radio Canción A
 * 3) Salto a 23:30 - Radio cambia a Canción B + cortes intermitentes de estática
 * 4) 23:35 (segundo mensaje pidiendo que vayas al vestuario)
 */
export function playIntroCinematic({ setBackdrop, onFinish }) {
  const hud = document.getElementById("cinematic-hud");
  const clockEl = document.getElementById("car-clock");
  const radioEl = document.getElementById("car-radio");
  const radioFreq = document.getElementById("radio-freq");
  const radioSong = document.getElementById("radio-song");
  const subEl = document.getElementById("subtitle-box");
  const fade = document.getElementById("fade-overlay");
  const toast = document.getElementById("phone-toast");
  const toastSender = document.getElementById("toast-sender");
  const toastTime = document.getElementById("toast-time");
  const toastText = document.getElementById("toast-text");
  const skipBtn = document.getElementById("btn-skip-intro");

  let cancelled = false;
  const timers = [];

  const wait = (ms, fn) => {
    const id = setTimeout(() => {
      if (!cancelled) fn();
    }, ms);
    timers.push(id);
  };

  function showToast(msg) {
    const formatted = formatText(msg.text);
    const isMe = msg.from === "me";

    state.messages.push({ time: msg.time, text: formatted, from: msg.from });
    document.getElementById("phone-clock").textContent = msg.time;

    if (!isMe) {
      state.unreadMessages = true;
      document.getElementById("phone-dot").classList.remove("hidden");
    }

    toastSender.textContent = isMe ? `Tú → ${state.partnerName}` : state.partnerName;
    toastTime.textContent = msg.time;
    toastText.textContent = formatted;
    toast.classList.remove("hidden");
    audio.playNotification();

    wait(4800, () => toast.classList.add("hidden"));
  }

  function finish() {
    if (cancelled) return;
    cancelled = true;
    timers.forEach(clearTimeout);
    audio.stopGlitchLoop();
    radioEl.classList.remove("glitch");
    toast.classList.add("hidden");
    hud.classList.add("hidden");
    fade.classList.remove("dark");
    onFinish();
  }

  skipBtn.onclick = finish;

  // Plano 1: Exterior del hospital con Radio encendida (Canción A)
  setBackdrop("exterior");
  hud.classList.remove("hidden");
  clockEl.textContent = "21:58";
  radioFreq.textContent = "FM 98.4";
  radioSong.textContent = "· Noche en la ciudad";
  radioEl.classList.remove("glitch");
  audio.startRadioTrack("A");
  audio.stopGlitchLoop();

  subEl.textContent = formatText("Llegas al parking de Urgencias a recoger a {partner}.");

  // Transición a Plano 2: Interior del coche
  wait(4200, () => fade.classList.add("dark"));
  wait(5400, () => {
    setBackdrop("interior");
    clockEl.textContent = "22:00";
    fade.classList.remove("dark");
    subEl.textContent = "Aparcamos un momento. Le aviso de que ya estoy aquí.";
  });

  // Tú envías el mensaje a las 22:00
  wait(6400, () => showToast(INTRO_MESSAGES[0]));

  // Antes del salto: primer amago de estática
  wait(11800, () => {
    subEl.textContent = "(La radio empieza a distorsionarse...)";
    radioEl.classList.add("glitch");
    audio.setStaticLevel(0.14);
  });

  wait(14600, () => fade.classList.add("dark"));

  // Plano 3: 23:30 — cambia de canción y la estática va a cortes/ráfagas
  wait(16800, () => {
    clockEl.textContent = "23:30";
    radioFreq.textContent = "AM 612";
    radioSong.textContent = "· Transmisión desconocida";
    audio.startRadioTrack("B");
    audio.startGlitchLoop((isGlitching) => {
      radioEl.classList.toggle("glitch", isGlitching);
      radioSong.textContent = isGlitching ? "· [INTERFERENCIA]" : "· Transmisión desconocida";
    });
    fade.classList.remove("dark");
    subEl.textContent = "¿Cómo se ha hecho tan tarde...? ¿Y esta emisora?";
  });

  wait(18000, () => showToast(INTRO_MESSAGES[1]));

  // Plano 4: Segundo mensaje (23:35)
  wait(23600, () => {
    clockEl.textContent = "23:35";
    showToast(INTRO_MESSAGES[2]);
    subEl.textContent = formatText("Mejor entro a buscar{p_la_lo} al vestuario.");
  });

  wait(29200, finish);
}