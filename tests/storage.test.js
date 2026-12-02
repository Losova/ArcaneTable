import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateRoundGold,
  clearSavedRun,
  createDefaultProfile,
  loadProfile,
  loadSavedRun,
  loadSettings,
  rankFromBestStreak,
  saveProfile,
  saveRun,
  saveSettings,
} from "../src/storage.js";

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

test("rankFromBestStreak escalates at 2 and 3 wins", () => {
  assert.equal(rankFromBestStreak(0), "Suspicious Visitor");
  assert.equal(rankFromBestStreak(2), "Table Problem");
  assert.equal(rankFromBestStreak(3), "Licensed Menace");
});

test("calculateRoundGold awards mode, clear, and double-or-nothing bonuses", () => {
  assert.equal(calculateRoundGold({ gameType: "poker", humanResult: "won" }), 12);
  assert.equal(calculateRoundGold({ gameType: "uno", humanResult: "won" }), 10);
  assert.equal(calculateRoundGold({ gameType: "spades", humanResult: "tied" }), 4);
  assert.equal(
    calculateRoundGold({
      gameType: "poker",
      humanResult: "won",
      runCleared: true,
      doubleOrNothing: true,
    }),
    46,
  );
});

test("profile save/load trims player names and falls back on corrupt JSON", () => {
  const storage = createMemoryStorage();
  const profile = createDefaultProfile();
  profile.playerName = "   Merlin the Very Long Name Indeed   ";
  profile.gold = 75;

  saveProfile(profile, storage);
  const loaded = loadProfile(storage);
  assert.equal(loaded.playerName, "Merlin the Very Long");
  assert.equal(loaded.gold, 75);

  storage.setItem("wizard-poker-profile-v1", "{bad json");
  const fallback = loadProfile(storage);
  assert.equal(fallback.playerName, "You");
});

test("settings and saved runs round-trip cleanly", () => {
  const storage = createMemoryStorage();
  saveSettings({ uiScale: "large", soundEnabled: false }, storage);
  const settings = loadSettings(storage);
  assert.equal(settings.uiScale, "large");
  assert.equal(settings.soundEnabled, false);

  saveRun({ gameType: "poker", round: 2 }, storage);
  assert.equal(loadSavedRun(storage).round, 2);

  clearSavedRun(storage);
  assert.equal(loadSavedRun(storage), null);
});
