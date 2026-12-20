/**
 * Configuración global y textos dinámicos de la antología.
 * Variables disponibles:
 *  {player}, {partner}, {p_ao}, {p_la_lo}, {p_ella_el}, {p_enf}, {j_ao}
 */
export const APP_TITLE = "RUTINA";
export const SEASON_LABEL = "TEMPORADA 1 · AL FINAL DEL TURNO";

export const DEFAULT_SETTINGS = {
  volume: 0.7,
  sensitivity: 1.0,
};

export const INTRO_MESSAGES = [
  {
    from: "me",
    time: "22:00",
    text: "Ya estoy aquí amor, puedes salir cuando termines.",
  },
  {
    from: "partner",
    time: "23:30",
    text: "Perdona cariño, hemos tenido un paciente de urgencia y he tenido que quedarme más tiempo. Voy a cambiarme.",
  },
  {
    from: "partner",
    time: "23:35",
    text: "{player}, ¿puedes venir al vestuario? La puerta de Urgencias está abierta.",
  },
];

export const state = {
  playerName: localStorage.getItem("fdh_player") || "Álex",
  playerGender: localStorage.getItem("fdh_player_gender") || "M",
  partnerName: localStorage.getItem("fdh_partner") || "Alba",
  partnerGender: localStorage.getItem("fdh_partner_gender") || "F",
  volume: DEFAULT_SETTINGS.volume,
  sensitivity: DEFAULT_SETTINGS.sensitivity,
  flashlightOn: false,
  crouching: false,
  messages: [],
  unreadMessages: false,
};

export function formatText(template) {
  const isPF = state.partnerGender === "F";
  const isJF = state.playerGender === "F";

  return template
    .replaceAll("{player}", state.playerName)
    .replaceAll("{partner}", state.partnerName)
    .replaceAll("{p_ao}", isPF ? "a" : "o")
    .replaceAll("{p_la_lo}", isPF ? "la" : "lo")
    .replaceAll("{p_ella_el}", isPF ? "ella" : "él")
    .replaceAll("{p_enf}", isPF ? "enfermera" : "enfermero")
    .replaceAll("{j_ao}", isJF ? "a" : "o");
}