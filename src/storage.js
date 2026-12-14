import {plainText} from "./night.js";
import { APP_META, STORAGE_KEYS } from "./config.js";
import {
  defaultCustomizationOverrides,
  defaultEquippedCosmetics,
  defaultOwnedCosmetics,
  defaultSelectedTitle,
  isTitleUnlocked,
  WIZARD_TITLES,
} from "./customization.js";

function getBrowserStorage(storageOverride) {
  if (storageOverride) {
    return storageOverride;
  }
  try { if (typeof window !== "undefined" && window.localStorage) {
    return window.localStorage;
  }} catch { return null; }
  return null;
}

// Saves are local but editable. Never pass markup or object internals to UI templates.
function parseRecord(raw) {
  if (raw.length > 2_000_000) throw new Error("Oversized record");
  const record = JSON.parse(raw, (key, value) => {
    if (["__proto__", "prototype", "constructor"].includes(key) ||
        /[<>"]/.test(key) || (typeof value === "string" && /[<>]/.test(value))) {
      throw new Error("Invalid saved field");
    }
    return value;
  });
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    throw new Error("Expected a saved object");
  }
  return record;
}

export function rankFromBestStreak(bestStreak = 0) {
  if (bestStreak >= 3) {
    return "Licensed Menace";
  }
  if (bestStreak >= 2) {
    return "Table Problem";
  }
  return "Suspicious Visitor";
}

export function calculateRoundGold(state) {
  let gold = 0;
  if (state.humanResult === "won") {
    gold += state.gameType === "poker" ? 12 : 10;
  } else if (state.humanResult === "tied") {
    gold += 4;
  }
  if (state.runCleared) {
    gold += 28;
  }
  if (state.doubleOrNothing && state.humanResult === "won") {
    gold += 6;
  }
  return gold;
}

export function createDefaultProfile() {
  return {
    storageVersion: APP_META.storageSchemaVersion,
    appVersion: APP_META.version,
    updatedAt: null,
    seals: [],
    runsStarted: 0,
    runsCleared: 0,
    dailyRuns: 0,
    chaosRuns: 0,
    doubleRuns: 0,
    totalRoundWins: 0,
    totalRoundLosses: 0,
    totalRoundTies: 0,
    bestStreak: 0,
    playerName: "You",
    selectedTitle: defaultSelectedTitle(),
    lastSeed: "",
    spellCastCounts: {},
    handWinCounts: {},
    gold: 0,
    ownedCosmetics: defaultOwnedCosmetics(),
    equippedCosmetics: defaultEquippedCosmetics(),
    customizationOverrides: defaultCustomizationOverrides(),
    lastClear: null,
  };
}

export function createDefaultSettings() {
  return {
    storageVersion: APP_META.storageSchemaVersion,
    appVersion: APP_META.version,
    updatedAt: null,
    uiScale: "normal",
    stableVisuals: false,
    reducedFlash: false,
    soundEnabled: true,
  };
}

export function stampStoredRecord(record = {}) {
  return {
    ...record,
    storageVersion: APP_META.storageSchemaVersion,
    appVersion: APP_META.version,
    updatedAt: new Date().toISOString(),
  };
}

export function loadProfile(storageOverride) {
  const storage = getBrowserStorage(storageOverride);
  if (!storage) {
    return createDefaultProfile();
  }

  try {
    const raw = storage.getItem(STORAGE_KEYS.profile);
    if (!raw) {
      return createDefaultProfile();
    }
    const parsed = parseRecord(raw);
    const parsedTitle =
      typeof parsed.selectedTitle === "string" && parsed.selectedTitle
        ? parsed.selectedTitle
        : defaultSelectedTitle();
    const titleDefinition = WIZARD_TITLES.find((title) => title.id === parsedTitle);
    const selectedTitle =
      titleDefinition && isTitleUnlocked(titleDefinition, parsed)
        ? parsedTitle
        : defaultSelectedTitle();

    return {
      ...createDefaultProfile(),
      ...parsed,
      seals: Array.isArray(parsed.seals) ? parsed.seals.filter(id => ["poker", "uno", "spades"].includes(id)) : [],
      spellCastCounts: {
        ...createDefaultProfile().spellCastCounts,
        ...(parsed.spellCastCounts ?? {}),
      },
      handWinCounts: {
        ...createDefaultProfile().handWinCounts,
        ...(parsed.handWinCounts ?? {}),
      },
      playerName:
        typeof parsed.playerName === "string" && parsed.playerName.trim()
          ? plainText(parsed.playerName,20)||"You"
          : "You",
      selectedTitle,
      ownedCosmetics: Array.isArray(parsed.ownedCosmetics)
        ? parsed.ownedCosmetics
        : defaultOwnedCosmetics(),
      equippedCosmetics: {
        ...defaultEquippedCosmetics(),
        ...(parsed.equippedCosmetics ?? {}),
      },
      customizationOverrides: {
        ...defaultCustomizationOverrides(),
        ...(parsed.customizationOverrides ?? {}),
      },
    };
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile, storageOverride) {
  const storage = getBrowserStorage(storageOverride);
  if (!storage) {
    return;
  }
  try {
    storage.setItem(STORAGE_KEYS.profile, JSON.stringify(stampStoredRecord(profile)));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

export function loadSettings(storageOverride) {
  const storage = getBrowserStorage(storageOverride);
  if (!storage) {
    return createDefaultSettings();
  }
  try {
    const raw = storage.getItem(STORAGE_KEYS.settings);
    if (!raw) {
      return createDefaultSettings();
    }
    const saved = parseRecord(raw);
    const settings = createDefaultSettings();
    if (saved.uiScale === "large") settings.uiScale = "large";
    for (const key of ["stableVisuals", "reducedFlash", "soundEnabled"]) {
      if (typeof saved[key] === "boolean") settings[key] = saved[key];
    }
    return settings;
  } catch {
    return createDefaultSettings();
  }
}

export function saveSettings(settingsState, storageOverride) {
  const storage = getBrowserStorage(storageOverride);
  if (!storage) {
    return;
  }
  try {
    storage.setItem(STORAGE_KEYS.settings, JSON.stringify(stampStoredRecord(settingsState)));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

export function loadSavedRun(storageOverride) {
  const storage = getBrowserStorage(storageOverride);
  if (!storage) {
    return null;
  }
  try {
    const raw = storage.getItem(STORAGE_KEYS.run);
    if (!raw) {
      return null;
    }
    const parsed = parseRecord(raw);
    const run = parsed.snapshot ?? parsed;
    const state = run.state;
    if (!state || !["poker", "uno", "spades"].includes(state.gameType) ||
        !Array.isArray(state.players) || !state.players.length ||
        !state.players.every(player => Array.isArray(player?.hand)) ||
        !Array.isArray(state.deck) || !Array.isArray(state.communityCards)) return null;
    return run;
  } catch {
    return null;
  }
}

export function saveRun(snapshot, storageOverride) {
  const storage = getBrowserStorage(storageOverride);
  if (!storage) {
    return;
  }
  try {
    storage.setItem(STORAGE_KEYS.run, JSON.stringify(stampStoredRecord(snapshot)));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

export function clearSavedRun(storageOverride) {
  const storage = getBrowserStorage(storageOverride);
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(STORAGE_KEYS.run);
  } catch {
    // Ignore storage errors.
  }
}
