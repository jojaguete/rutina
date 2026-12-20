const SAVE_KEY = "rutina_t1";

const defaultState = {
  floor: 0,
  unlockedFloors: [0], // Plantas disponibles desde "Continuar" (0, 1, 2, -1)
  blackoutTriggered: false,
  hasCardLevel1: false,
  vendingScared: false,
  trayScared: false,
  doorsOpen: {},
  pos: null,
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed };
  } catch {
    return { ...defaultState };
  }
}

export function saveGame(partial) {
  try {
    const current = loadSave();
    const next = { ...current, ...partial };
    localStorage.setItem(SAVE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
}

export function unlockFloor(floorNumber) {
  const current = loadSave();
  const list = Array.isArray(current.unlockedFloors) ? [...current.unlockedFloors] : [0];
  if (!list.includes(floorNumber)) {
    list.push(floorNumber);
    saveGame({ unlockedFloors: list });
  }
}

export function hasSave() {
  return localStorage.getItem(SAVE_KEY) !== null;
}

export function clearSave() {
  localStorage.removeItem(SAVE_KEY);
}