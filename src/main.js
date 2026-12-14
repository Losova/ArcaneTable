import {showSeals,recordSeal,plainText} from "./night.js";
import {
  chooseAiAction,
  chooseAiSpadesAction,
  chooseAiSpell,
  chooseAiUnoAction,
} from "./ai.js";
import { createAudioEngine } from "./audio.js";
import { APP_META, BUILD_STAMP } from "./config.js";
import {
  defaultCustomizationOverrides,
  defaultEquippedCosmetics,
  defaultSelectedTitle,
  getCosmeticItem,
  getWizardLoadoutFlavor,
  isCosmeticUnlocked,
  isTitleUnlocked,
  resolveCustomizationStyleWithOverrides,
  WIZARD_TITLES,
} from "./customization.js";
import { WizardPokerGame } from "./game.js";
import { TableRenderer } from "./rendering.js";
import {
  calculateRoundGold,
  clearSavedRun,
  loadProfile,
  loadSavedRun,
  loadSettings,
  rankFromBestStreak,
  saveProfile,
  saveRun,
  saveSettings,
} from "./storage.js";
import { UIController } from "./ui.js";

const canvas = document.getElementById("scene");
const floatingTextLayer = document.getElementById("floating-text-layer");
const sceneRenderWarning = document.getElementById("scene-render-warning");
const bootScreen = document.getElementById("boot-screen");
const buildStamp = document.getElementById("build-stamp");
const body = document.body;

function initTable(){
  try {return new TableRenderer(canvas, floatingTextLayer)}
  catch{
    body.classList.add("flat")
    const list=document.createElement("div")
    list.className="flat-table"
    canvas.replaceWith(list)
    document.querySelector("#camera-button").hidden=true
    return {
      update(state){
        list.replaceChildren(...state.players.map(player=>{
          const seat=document.createElement("div")
          seat.textContent=player.name+" · "+(state.gameType==="poker"?player.stack+" chips":player.hand.length+" cards")
          seat.classList.toggle("current",state.currentPlayerId===player.id)
          return seat
        }))
      },
      setCustomizationStyle(){},setTargetPreview(){},setPresentationSettings(){},animate(){}
    }
  }
}
const renderer=initTable();
const audio = createAudioEngine();
const aiTimers = new Set();

let lastFrameTime = 0;
let previousState = null;
let aiSequenceLock = null;
let renderFailureNoted = false;

const urlParams = new URLSearchParams(window.location.search);
const captureMode = urlParams.get("capture") === "1";

const playerVoiceStamps = {
  table: null,
  round: null,
  result: null,
};

const AI_LOG_MOOD = {
  bluff: "deception",
  frost: "defense",
  chaos: "chaos",
};

const profile = loadProfile();
const settings = loadSettings();
let savedRun = loadSavedRun();

audio.setMuted(!settings.soundEnabled);
renderer.setCustomizationStyle(
  resolveCustomizationStyleWithOverrides(
    profile.equippedCosmetics,
    profile.customizationOverrides,
  ),
);

function pickFlavorLine(lines = [], seed = 0) {
  if (!lines.length) {
    return null;
  }
  return lines[Math.abs(seed) % lines.length];
}

function resetPlayerVoiceStamps() {
  playerVoiceStamps.table = null;
  playerVoiceStamps.round = null;
  playerVoiceStamps.result = null;
}

function currentProfileStyle() {
  return {
    equippedCosmetics: profile.equippedCosmetics ?? {},
    customizationOverrides: profile.customizationOverrides ?? {},
    selectedTitle: profile.selectedTitle ?? defaultSelectedTitle(),
  };
}

function currentDateLabel() {
  const now = new Date();
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function cloneForDev(data) {
  try {
    return JSON.parse(JSON.stringify(data));
  } catch {
    return null;
  }
}

function setSceneRenderWarning(message = "") {
  if (!sceneRenderWarning) {
    return;
  }
  if (!message) {
    sceneRenderWarning.classList.add("hidden");
    sceneRenderWarning.textContent = "";
    return;
  }
  sceneRenderWarning.textContent = message;
  sceneRenderWarning.classList.remove("hidden");
}

function clearAiTimers() {
  for (const timer of aiTimers) {
    window.clearTimeout(timer);
  }
  aiTimers.clear();
}

function queueAiStep(callback, delay) {
  const timer = window.setTimeout(() => {
    aiTimers.delete(timer);
    callback();
  }, delay / Number(document.querySelector("#pace").value));
  aiTimers.add(timer);
}

function emitPlayerLoadoutFlavor(previous, state) {
  if (ui.titleVisible || !state.started) {
    return;
  }

  const flavor = getWizardLoadoutFlavor(
    profile.equippedCosmetics,
    profile.customizationOverrides,
  );
  const playerName = profile.playerName || "You";

  if (
    state.currentTable?.id &&
    state.currentTable.id !== previous?.currentTable?.id &&
    !state.roundEnded
  ) {
    const stamp = `${state.gameType}:${state.currentTable.id}:${state.round}`;
    if (playerVoiceStamps.table !== stamp) {
      const line = pickFlavorLine(flavor.tables?.[state.currentTable.id] ?? [], state.round);
      if (line) {
        playerVoiceStamps.table = stamp;
        game.log("Wizard Talk", `${playerName}: ${line}`, flavor.category ?? "deception");
      }
    }
  }

  if (state.round !== previous?.round && !state.roundEnded) {
    const stamp = `${state.gameType}:${state.round}`;
    if (playerVoiceStamps.round !== stamp) {
      const line = pickFlavorLine(flavor.roundStart, state.round);
      if (line) {
        playerVoiceStamps.round = stamp;
        game.log("Wizard Talk", `${playerName}: ${line}`, flavor.category ?? "deception");
      }
    }
  }

  if (state.roundEnded && !previous?.roundEnded) {
    const stamp = `${state.gameType}:${state.round}:${state.humanResult}`;
    if (playerVoiceStamps.result !== stamp) {
      const pool =
        state.humanResult === "won"
          ? flavor.win
          : state.humanResult === "tied"
            ? flavor.tie
            : flavor.lose;
      const line = pickFlavorLine(pool, state.round + (state.pot ?? 0));
      if (line) {
        playerVoiceStamps.result = stamp;
        game.log("Wizard Talk", `${playerName}: ${line}`, flavor.category ?? "deception");
      }
    }
  }
}

function recordRoundOutcome(previous, state) {
  if (!previous || !state.roundEnded || previous.roundEnded || ui.titleVisible) {
    return;
  }

  const roundGold = calculateRoundGold(state)+recordSeal(profile,state,previous);
  showSeals(profile);
  if (state.humanResult === "won") {
    profile.totalRoundWins += 1;
  } else if (state.humanResult === "tied") {
    profile.totalRoundTies += 1;
  } else if (state.humanResult === "lost" || state.humanResult === "folded") {
    profile.totalRoundLosses += 1;
  }

  if (state.humanResult === "won" || state.humanResult === "tied") {
    const handLabel = state.humanEvaluation?.label;
    if (handLabel) {
      profile.handWinCounts[handLabel] = (profile.handWinCounts[handLabel] ?? 0) + 1;
    }
  }

  profile.bestStreak = Math.max(profile.bestStreak, state.match.bestStreak ?? 0);

  if (state.runCleared && !previous?.runCleared) {
    const modeLabel =
      state.gameType === "uno"
        ? "Ninefold"
        : state.gameType === "spades"
          ? "Wizard Spades"
          : "Arcane Table";
    profile.runsCleared += 1;
    profile.lastClear = {
      rank: rankFromBestStreak(state.match.bestStreak ?? 0),
      bestStreak: state.match.bestStreak ?? 0,
      pot: state.pot,
      modeLabel,
      gameType: state.gameType,
      winners: (state.lastRoundSummary?.winners ?? []).map((winner) => winner.name),
    };
  }

  profile.gold = (profile.gold ?? 0) + roundGold;
  saveProfile(profile);
  ui.setProfileStats(profile);
}

function playStateAudio(previous, state) {
  if (ui.titleVisible || !previous) {
    return;
  }

  if (state.round !== previous.round || state.phase !== previous.phase) {
    audio.play("phase");
  }

  const previousTopLog = previous.logEntries[0];
  const currentTopLog = state.logEntries[0];
  const logChanged =
    currentTopLog &&
    (currentTopLog.title !== previousTopLog?.title ||
      currentTopLog.message !== previousTopLog?.message ||
      currentTopLog.time !== previousTopLog?.time);

  if (logChanged) {
    const title = currentTopLog.title;
    if (title === "Call" || title === "Check") {
      audio.play("chip");
    } else if (title === "Raise") {
      audio.play("raise");
    } else if (title === "Fold") {
      audio.play("fold");
    } else if (title === "Showdown") {
      audio.play("showdown");
    } else if (title === "Arcane Ante" || title === "Round Start") {
      audio.play("deal");
    } else if (
      title === "First Rune" ||
      title === "Second Rune" ||
      title === "Final Rune"
    ) {
      audio.play("reveal");
    } else if (title === "Pot Claimed") {
      audio.play("win");
    }
  }

  if (
    state.currentPlayerId === "human" &&
    previous.currentPlayerId !== "human" &&
    !state.roundEnded
  ) {
    audio.play("turn");
  }

  if (state.currentTable?.id && state.currentTable.id !== previous.currentTable?.id) {
    if (state.currentTable.id === "backroom-tavern") {
      audio.play("tableBackroom");
    } else if (state.currentTable.id === "crooked-casino") {
      audio.play("tableCasino");
    } else if (state.currentTable.id === "audit-chamber") {
      audio.play("tableAudit");
    }
  }

  if (state.spellFxEvents.length > previous.spellFxEvents.length) {
    const latest = state.spellFxEvents[state.spellFxEvents.length - 1];
    audio.play(latest?.impact ? "impact" : "spell");
  }

  if (state.roundEnded && !previous.roundEnded) {
    audio.play("roundEnd");
    const human = state.players.find((player) => player.id === "human");
    if (human?.roundResult === "won") {
      audio.play("win");
    } else if (human?.roundResult === "lost" || human?.roundResult === "folded") {
      audio.play("lose");
    }
  }
}

const game = new WizardPokerGame({
  onStateChange: (state) => {
    const previousHistoryLength = previousState?.spellHistory?.length ?? 0;
    if (state.spellHistory?.length > previousHistoryLength) {
      state.spellHistory.slice(previousHistoryLength).forEach((entry) => {
        if (entry.casterId !== "human") {
          return;
        }
        profile.spellCastCounts[entry.name] =
          (profile.spellCastCounts[entry.name] ?? 0) + 1;
      });
      saveProfile(profile);
      ui.setProfileStats(profile);
    }

    ui.render(state);
    renderer.update(state);
    recordRoundOutcome(previousState, state);
    playStateAudio(previousState, state);
    emitPlayerLoadoutFlavor(previousState, state);

    if (!ui.titleVisible && state.started && !state.runCleared && !state.runFailed) {
      savedRun = game.exportSaveState();
      saveRun(savedRun);
      ui.setResumeAvailable(savedRun);
    } else if (!ui.titleVisible && (state.runCleared || state.runFailed) && state.roundEnded) {
      clearSavedRun();
      savedRun = null;
      ui.setResumeAvailable(null);
    }

    if (
      aiSequenceLock &&
      (state.roundEnded || state.currentPlayerId !== aiSequenceLock)
    ) {
      aiSequenceLock = null;
    }

    scheduleAiTurn(state, previousState);
    previousState = state;
  },
});

game.setProfileStyle(currentProfileStyle());

const ui = new UIController({
  game,
  renderer,
  onStartMatch: ({
    seed,
    chaosMode,
    doubleOrNothing,
    loadoutId,
    debugMode,
    dailyMode,
    gameType,
  }) => {
    if(savedRun?.state?.started&&!window.confirm("Starting a new run replaces your saved hand. Continue?"))return;
    audio.unlock();
    audio.play("start");
    const selectedSeed = dailyMode ? currentDateLabel() : seed;
    game.setSeed(selectedSeed);
    game.setGameType(gameType);
    game.setDailyChallenge(dailyMode ? currentDateLabel() : null);
    game.setChaosMode(chaosMode);
    game.setDoubleOrNothing(doubleOrNothing);
    game.setStarterLoadout(loadoutId);
    game.setDebugMode(debugMode);
    game.setHumanPlayerName(profile.playerName);
    game.setProfileStyle(currentProfileStyle());
    ui.prepareForNewMatch({
      seed: game.state.seedLabel,
      gameType,
      chaosMode,
      doubleOrNothing,
      loadoutId,
      debugMode,
      dailyMode,
    });
    ui.showTutorial(false);
    ui.showTitleScreen(false);
    previousState = null;

    profile.runsStarted += 1;
    profile.lastSeed = game.state.seedLabel;
    profile.bestStreak = Math.max(profile.bestStreak, game.state.bestHumanWinStreak ?? 0);
    if (dailyMode) {
      profile.dailyRuns += 1;
    }
    if (chaosMode) {
      profile.chaosRuns += 1;
    }
    if (doubleOrNothing) {
      profile.doubleRuns += 1;
    }
    saveProfile(profile);
    ui.setProfileStats(profile);

    clearSavedRun();
    savedRun = null;
    ui.setResumeAvailable(null);
    game.startGame({ resetMatch: true });
  },
  onBuyCosmetic: (itemId, priceOverride = null) => {
    const item = getCosmeticItem(itemId);
    if (!item) {
      return false;
    }
    const effectivePrice =
      Number.isFinite(priceOverride) && priceOverride >= 0
        ? Math.floor(priceOverride)
        : item.price;
    if (
      !isCosmeticUnlocked(item, profile) ||
      (profile.ownedCosmetics ?? []).includes(itemId) ||
      profile.gold < effectivePrice
    ) {
      return false;
    }
    profile.gold -= effectivePrice;
    profile.ownedCosmetics = [...new Set([...(profile.ownedCosmetics ?? []), itemId])];
    saveProfile(profile);
    game.setProfileStyle(currentProfileStyle());
    ui.setProfileStats(profile);
    return true;
  },
  onRenameWizard: (nextName) => {
    const cleaned = plainText(nextName,20);
    profile.playerName = cleaned || "You";
    saveProfile(profile);
    game.setHumanPlayerName(profile.playerName);
    ui.setProfileStats(profile);
    return true;
  },
  onSelectTitle: (titleId) => {
    const nextTitle = WIZARD_TITLES.find((title) => title.id === titleId);
    profile.selectedTitle = isTitleUnlocked(nextTitle, profile)
      ? titleId || defaultSelectedTitle()
      : defaultSelectedTitle();
    saveProfile(profile);
    game.setProfileStyle(currentProfileStyle());
    ui.setProfileStats(profile);
    return true;
  },
  onEquipCosmetic: (itemId) => {
    const item = getCosmeticItem(itemId);
    if (!item || !(profile.ownedCosmetics ?? []).includes(itemId)) {
      return false;
    }
    profile.equippedCosmetics = {
      ...defaultEquippedCosmetics(),
      ...(profile.equippedCosmetics ?? {}),
      [item.slot]: itemId,
    };
    saveProfile(profile);
    renderer.setCustomizationStyle(
      resolveCustomizationStyleWithOverrides(
        profile.equippedCosmetics,
        profile.customizationOverrides,
      ),
    );
    game.setProfileStyle(currentProfileStyle());
    ui.setProfileStats(profile);
    return true;
  },
  onUpdateCustomization: (nextOverrides) => {
    profile.customizationOverrides = {
      ...defaultCustomizationOverrides(),
      ...(profile.customizationOverrides ?? {}),
      ...(nextOverrides ?? {}),
    };
    saveProfile(profile);
    renderer.setCustomizationStyle(
      resolveCustomizationStyleWithOverrides(
        profile.equippedCosmetics,
        profile.customizationOverrides,
      ),
    );
    game.setProfileStyle(currentProfileStyle());
    ui.setProfileStats(profile);
    return true;
  },
  onResumeRun: () => {
    if (!savedRun) {
      return;
    }
    audio.unlock();
    audio.play("start");
    clearAiTimers();
    aiSequenceLock = null;
    resetPlayerVoiceStamps();
    ui.showTutorial(false);
    ui.showTitleScreen(false);
    previousState = null;
    game.loadSaveState(savedRun);
    game.setProfileStyle(currentProfileStyle());
    game.setHumanPlayerName(profile.playerName);
  },
  onReturnToTitle: () => {
    clearAiTimers();
    aiSequenceLock = null;
    resetPlayerVoiceStamps();
    previousState = null;
  },
  onResetRun: () => {
    clearAiTimers();
    aiSequenceLock = null;
    resetPlayerVoiceStamps();
    previousState = null;
    clearSavedRun();
    savedRun = null;
    ui.setResumeAvailable(null);
    game.startGame({ resetMatch: true });
  },
  onUserInteraction: () => {
    audio.unlock();
    audio.play("click");
  },
  onPresentationChange: ({ stableVisuals, reducedFlash, uiScale, soundEnabled }) => {
    renderer.setPresentationSettings({ stableVisuals, reducedFlash });
    body.classList.toggle("stable-camera", Boolean(stableVisuals));
    body.classList.toggle("reduced-flash", Boolean(reducedFlash));
    body.dataset.uiScale = uiScale || "normal";
    settings.stableVisuals = Boolean(stableVisuals);
    settings.reducedFlash = Boolean(reducedFlash);
    settings.uiScale = uiScale || "normal";
    settings.soundEnabled = Boolean(soundEnabled);
    audio.setMuted(!settings.soundEnabled);
    saveSettings(settings);
  },
});

ui.setProfileStats(profile);
ui.setPersistentSettings(settings);
ui.setResumeAvailable(savedRun);

function scheduleAiTurn(state, previous) {
  clearAiTimers();

  if (aiSequenceLock && state.currentPlayerId === aiSequenceLock && !state.roundEnded) {
    return;
  }

  if (
    ui.titleVisible ||
    state.roundEnded ||
    !state.currentPlayerId ||
    state.currentPlayerId === "human"
  ) {
    return;
  }

  const phaseChanged =
    previous && (state.round !== previous.round || state.phase !== previous.phase);
  const turnChanged = previous && state.currentPlayerId !== previous.currentPlayerId;
  const openingDelay = phaseChanged ? 980 : turnChanged ? 720 : 560;

  queueAiStep(() => {
    const player = game.getCurrentPlayer();
    if (!player || player.id === "human" || ui.titleVisible) {
      return;
    }

    if (state.gameType === "uno") {
      const action = chooseAiUnoAction(game, player);
      if (action.read) {
        game.log("AI Read", action.read, action.category ?? "economy");
      }
      aiSequenceLock = player.id;
      queueAiStep(() => {
        const actingPlayer = game.getCurrentPlayer();
        if (!actingPlayer || actingPlayer.id !== player.id || ui.titleVisible) {
          aiSequenceLock = null;
          return;
        }
        if (action.bark) {
          game.log(
            "Wizard Talk",
            `${player.name}: ${action.bark}`,
            AI_LOG_MOOD[player.personality] ?? "deception",
          );
        }
        // A draw keeps the same seat. Allow notify() to schedule its next move.
        aiSequenceLock = null;
        if (action.type === "play") {
          game.performUnoAction(player.id, "play", {
            handIndex: action.index,
            chosenColor: action.chosenColor ?? null,
          });
        } else {
          game.performUnoAction(player.id, action.type);
        }
        aiSequenceLock = null;
      }, 180);
      return;
    }

    if (state.gameType === "spades") {
      const action = chooseAiSpadesAction(game, player);
      if (!action) {
        return;
      }
      if (action.read) {
        game.log("AI Read", action.read, action.category ?? "economy");
      }
      aiSequenceLock = player.id;
      queueAiStep(() => {
        const actingPlayer = game.getCurrentPlayer();
        if (!actingPlayer || actingPlayer.id !== player.id || ui.titleVisible) {
          aiSequenceLock = null;
          return;
        }
        if (action.bark) {
          game.log(
            "Wizard Talk",
            `${player.name}: ${action.bark}`,
            AI_LOG_MOOD[player.personality] ?? "deception",
          );
        }
        if (action.type === "bid") {
          game.performSpadesAction(player.id, "bid", { bid: action.bid });
        } else {
          game.performSpadesAction(player.id, "play", { handIndex: action.index });
        }
        aiSequenceLock = null;
      }, 200);
      return;
    }

    const spellDecision = chooseAiSpell(game, player);
    if (spellDecision) {
      if (spellDecision.read) {
        game.log("AI Read", spellDecision.read, spellDecision.category);
      }
      aiSequenceLock = player.id;
      queueAiStep(() => {
        const livePlayer = game.getCurrentPlayer();
        if (!livePlayer || livePlayer.id !== player.id || ui.titleVisible) {
          aiSequenceLock = null;
          return;
        }

        if (spellDecision.bark) {
          game.log(
            "Wizard Talk",
            `${player.name}: ${spellDecision.bark}`,
            AI_LOG_MOOD[player.personality] ?? spellDecision.category,
          );
        }
        game.castSpell(player.id, spellDecision.spell.id, spellDecision.selected);

        queueAiStep(() => {
          const actingPlayer = game.getCurrentPlayer();
          if (!actingPlayer || actingPlayer.id !== player.id || ui.titleVisible) {
            aiSequenceLock = null;
            return;
          }

          const action = chooseAiAction(game, player);
          if (action.read) {
            game.log("AI Read", action.read, action.category ?? "economy");
          }
          if (action.bark) {
            game.log(
              "Wizard Talk",
              `${player.name}: ${action.bark}`,
              AI_LOG_MOOD[player.personality] ?? "deception",
            );
          }
          game.performAction(player.id, action.type);
          aiSequenceLock = null;
        }, 420);
      }, 260);
      return;
    }

    const action = chooseAiAction(game, player);
    if (action.read) {
      game.log("AI Read", action.read, action.category ?? "economy");
    }
    aiSequenceLock = player.id;
    queueAiStep(() => {
      const actingPlayer = game.getCurrentPlayer();
      if (!actingPlayer || actingPlayer.id !== player.id || ui.titleVisible) {
        aiSequenceLock = null;
        return;
      }
      if (action.bark) {
        game.log(
          "Wizard Talk",
          `${player.name}: ${action.bark}`,
          AI_LOG_MOOD[player.personality] ?? "deception",
        );
      }
      game.performAction(player.id, action.type);
      aiSequenceLock = null;
    }, 180);
  }, openingDelay);
}

function bootSequence() {
  let finished = false;
  let timerId = null;

  const finishBoot = () => {
    if (finished) {
      return;
    }
    finished = true;
    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
    bootScreen?.removeEventListener("click", finishBoot);
    window.removeEventListener("keydown", finishBoot);
    bootScreen?.classList.add("hidden");
    ui.showTitleScreen(true);
    ui.render(game.getVisibleState());
  };

  audio.play("boot");
  bootScreen?.addEventListener("click", finishBoot);
  window.addEventListener("keydown", finishBoot);
  timerId = window.setTimeout(finishBoot, 1800);
}

function attachDevSurface() {
  window.wizardTableDev = {
    app: APP_META,
    game,
    ui,
    renderer,
    audio,
    getVisibleState: () => cloneForDev(game.getVisibleState()),
    getInternalState: () => cloneForDev(game.state),
    getProfile: () => cloneForDev(profile),
    getSettings: () => cloneForDev(settings),
    getSavedRun: () => cloneForDev(loadSavedRun()),
    saveCurrentRun: () => {
      const snapshot = game.exportSaveState();
      savedRun = snapshot;
      saveRun(snapshot);
      ui.setResumeAvailable(savedRun);
      return cloneForDev(snapshot);
    },
    clearSavedRun: () => {
      clearSavedRun();
      savedRun = null;
      ui.setResumeAvailable(null);
    },
    refreshUi: () => ui.render(game.getVisibleState()),
  };
}

function tick(now) {
  window.requestAnimationFrame(tick);
  if (now - lastFrameTime < 1000 / 30) {
    return;
  }
  lastFrameTime = now;
  if (ui.titleVisible || document.hidden) return;
  try {
    renderer.animate();
    if (renderFailureNoted) {
      renderFailureNoted = false;
      body.classList.remove("render-failed");
      setSceneRenderWarning("");
    }
  } catch (error) {
    if (!renderFailureNoted) {
      renderFailureNoted = true;
      body.classList.add("render-failed");
      setSceneRenderWarning(
        "The live 3D table hit a render problem. Refresh once. If it stays like this, open the console and send the error.",
      );
      console.error("Arcane Table render loop failed:", error);
    }
  }
}

ui.showTitleScreen(true);
ui.showTutorial(false);
ui.hideRoundSummary();
renderer.setPresentationSettings({
  stableVisuals: settings.stableVisuals,
  reducedFlash: settings.reducedFlash,
});
body.classList.toggle("stable-camera", Boolean(settings.stableVisuals));
body.classList.toggle("reduced-flash", Boolean(settings.reducedFlash));
body.dataset.uiScale = settings.uiScale || "normal";
body.dataset.appVersion = APP_META.version;
body.dataset.captureMode = captureMode ? "title" : "";
if (buildStamp) {
  buildStamp.textContent = `${APP_META.collectionName} build ${BUILD_STAMP}`;
}
ui.render(game.getVisibleState());
showSeals(profile);
if(captureMode)attachDevSurface();
const pace=document.getElementById("pace");
pace.value=["1","2","4"].includes(settings.pace)?settings.pace:"1";
pace.addEventListener("change",()=>{settings.pace=pace.value;saveSettings(settings)});
document.addEventListener("keydown",event=>{
 if((event.key==="Enter"||event.key===" ")&&event.target.matches(".card-tile.targetable")){
 event.preventDefault();if(!event.repeat)event.target.click();return
 }
 if(event.repeat||event.altKey||event.metaKey||event.ctrlKey||ui.titleVisible||document.querySelector(".overlay:not(.hidden)")||event.target.matches("input,textarea,select"))return;
 if(/^[1-9]$/.test(event.key)){
 const card=document.querySelectorAll("#hand-cards > *")[Number(event.key)-1];
 if(card&&game.getCurrentPlayer()?.id==="human"&&game.state.gameType!=="poker")card.click()
 }
})
window.requestAnimationFrame(tick);

if (captureMode) {
  bootScreen?.classList.add("hidden");
  ui.showTitleScreen(true);
  ui.scrollTitleToTop();
  ui.render(game.getVisibleState());
} else {
  bootSequence();
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    clearAiTimers();
    aiSequenceLock = null;
    delete window.wizardTableDev;
  });
}
