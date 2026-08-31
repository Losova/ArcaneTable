# Arcane Table: Portfolio Documentation Summary

## Project Overview

Arcane Table is a single-player fantasy card-game collection set around a low-poly magical tavern table. It combines three playable rulesets in one application:

- **Arcane Table:** a three-card poker-inspired game with betting, shared community runes, mana, and a 22-spell sabotage system.
- **Wizard Uno:** a color-and-value matching game with familiar action cards and one rotating cursed rule per hand.
- **Wizard Spades:** a compact three-trick bidding game where Moons act as the trump suit.

The player faces three AI-controlled wizard rivals across a three-table run. Outside matches, the player earns gold, customizes a persistent 3D wizard, reviews statistics, changes accessibility settings, and resumes locally saved runs.

This is a client-side game. It does not use a backend, cloud database, Supabase, authentication service, or private API keys. Game state, profile data, settings, and wardrobe progress are stored in the browser or Electron app through `localStorage`.

## What The Player Experiences

### 1. Boot And Home Screen

The game opens with a two-second fictional `WIZCORP ENTERTAINMENT` boot sequence and generated startup audio. It then reveals the Arcane Table home screen.

From the home screen, the player can:

- choose Arcane Table, Wizard Uno, or Wizard Spades;
- start a normal run or a date-seeded daily run;
- continue an autosaved run;
- open the wardrobe and customize their wizard;
- review profile statistics;
- open the tutorial;
- select a starter loadout, seed, Chaos Mode, Double or Nothing, text size, sound, reduced effects, and stable visuals.

A first-time onboarding prompt explains how to choose a table and where to find cards and spells.

### 2. Starting A Run

Starting a run resets match progression, applies the selected game mode and modifiers, records the run in the local profile, and hides the title overlay.

Each run moves through three themed venues:

1. **Backroom Tavern:** begins rounds with bonus chips in the pot.
2. **Crooked Casino:** increases raise sizes.
3. **Audit Chamber:** reduces starting mana.

Winning a table advances the player to the next venue. Winning at the final venue clears the run. In Double or Nothing mode, failing a required win ends the run immediately.

### 3. Arcane Table Gameplay Loop

1. A fresh Arcane Table run begins with a draft of four spells. The player chooses two to guarantee in the opening spell hand.
2. Each of the four wizards receives three private cards, a fresh mana pool, and a hand of spells.
3. Everyone antes chips into the pot.
4. The round moves through four phases: Arcane Ante, First Rune, Second Rune, and Final Rune.
5. One shared community rune is revealed during each rune phase.
6. On the player's turn, they may cast one affordable spell before taking a betting action.
7. Normal actions are check/call, raise, or fold.
8. Targeted spells ask the player to select a wizard, private-card slot, or community rune. Some spells use multi-step targeting.
9. AI rivals evaluate their cards, table pressure, personality profile, spell options, and possible targets before acting.
10. If only one wizard remains, that wizard wins by fold. Otherwise, the game evaluates the best three-card hand available from private and community cards.
11. The pot is distributed, round results and streaks are recorded, and the player receives gold based on the outcome.
12. A solo win can offer a relic draft. The chosen passive bonus carries into later rounds of the run.

The standard hand ranking is Straight Flush, Three of a Kind, Straight, Flush, Pair, then High Card. A spell can invert that order for the current round.

### 4. Wizard Uno Gameplay Loop

1. Each wizard receives five cards, with certain progression bonuses able to reduce the player's starting hand.
2. A top discard card and active color are established.
3. The game rolls one cursed table rule for the hand, such as Echo Skip, Witch Tax, Reverse Bloom, or Mirror Match.
4. On a turn, the player may play a card matching the active color or top-card value, play a Wild card, or draw once.
5. After drawing, the player can play a valid card or pass.
6. Skip, Reverse, Draw Two, Wild, and Draw Four alter turn order, direction, penalties, or color.
7. Wild cards open a dedicated color-selection overlay for the human player.
8. The rotating cursed rule modifies particular actions and creates additional risk or disruption.
9. The first wizard to empty their hand wins the round and may advance through the same three-table ladder.

### 5. Wizard Spades Gameplay Loop

1. Each wizard receives three cards.
2. Every wizard bids from zero to three tricks.
3. After all bids are locked, the leading wizard plays a card.
4. Other players must follow the lead suit when possible.
5. Moons are the trump suit. A Moon beats any non-Moon card, and Moons cannot normally lead until trump has been broken unless the player holds only Moons.
6. The highest trump card wins the trick; otherwise, the highest card in the lead suit wins.
7. The trick winner leads the next trick.
8. After three tricks, each player is scored against their bid.
9. Meeting a bid scores `bid × 10` plus one point per overtrick. Missing a bid scores negative `bid × 10`.
10. The highest score wins the round and can advance through the table ladder.

### 6. Progression And Customization

Round results award tavern gold. Gold can be spent in the Wizard Wardrobe, which includes a live 3D preview and a persistent player profile.

Customization covers:

- wizard name and unlockable title;
- robe, hat, trim, collar, sigil, charm, focus, and familiar slots;
- robe, hat, trim, skin, eye-glow, and charm colors;
- face and pose variants;
- focus finishes and magical mirror frames;
- purchased items and performance-based unlocks.

Some cosmetics unlock through completed runs, total round wins, or daily-run participation instead of gold. Equipped items affect the title preview, wardrobe preview, table avatar, spell flavor text, victory language, idle animation, and selected visual effects.

### 7. Saving And Returning

The app automatically stores:

- unfinished run state;
- profile statistics and earned gold;
- owned and equipped cosmetics;
- wizard name and title;
- presentation and sound settings;
- onboarding completion.

The home screen exposes `Continue run` when a valid local save exists. Save data is version-stamped, but there is no cloud synchronization or account system.

## Technology Stack

### Languages And Data Formats

- **HTML5:** application shell, menus, HUD, overlays, dialogs, and canvas elements.
- **CSS3:** the complete visual system, responsive layout, mode-specific themes, accessibility states, and UI animation.
- **JavaScript (ES modules):** game rules, state management, AI, UI rendering, customization, audio, persistence, and Three.js rendering.
- **CommonJS JavaScript:** the Electron desktop entry file.
- **JSON:** npm metadata, dependency lockfile, and Electron Builder configuration embedded in `package.json`.
- **YAML:** GitHub Actions build and release workflow.
- **Markdown:** README, launch checklist, and portfolio documentation.

### Frameworks And Libraries Actually In Use

- **Three.js 0.164.1:** vendored in `vendor/three.module.js`; used for the 3D table, wizard figures, cards, lighting, raycasting, particles, VFX, and wardrobe previews.
- **Electron 31.7.7:** wraps the local web application as a desktop app.
- **electron-builder 24.13.3:** packages the Electron build for Windows.
- **Node.js:** runs checks, deterministic smoke tests, and packaging scripts.
- **npm:** dependency and script management.
- **GitHub Actions:** checks, tests, Windows packaging, artifact upload, and release attachment.

### Browser And Platform APIs

- **WebGL:** used through Three.js.
- **Canvas 2D:** generates card faces, plaques, icons, felt patterns, dither textures, and effect sprites at runtime.
- **Web Audio API:** synthesizes interface and gameplay sounds without external audio files.
- **DOM APIs:** drive menus, overlays, controls, tooltips, and the HUD.
- **localStorage:** stores profiles, settings, onboarding state, and autosaved runs.
- **requestAnimationFrame:** drives the main render loop and 3D preview animation.

### External Presentation Resources

The HTML requests four Google Fonts:

- Cormorant Garamond;
- IM Fell English SC;
- Press Start 2P;
- Silkscreen.

The desktop app can still run without those network fonts because CSS fallback fonts are defined, but its typography will not be identical while offline.

### Explicitly Not Used

The source does **not** use React, Vue, Svelte, TypeScript, Phaser, React Three Fiber, Supabase, Firebase, a server framework, a database, authentication, or private API keys.

## Application Architecture

The game follows a hand-built event/state architecture rather than a frontend framework architecture.

1. `main.js` creates the game engine, UI controller, renderer, audio system, profile, settings, and AI scheduler.
2. `WizardPokerGame` owns the authoritative mutable game state and all rules.
3. Every accepted action calls `notify()`, which produces a player-safe visible-state projection.
4. The central state-change callback rerenders the DOM, updates the Three.js scene, plays audio, records profile rewards, autosaves the run, and schedules the next AI action.
5. `UIController` translates buttons, card clicks, overlay selections, and 3D pouch clicks into game-engine method calls.
6. `TableRenderer` translates visible game state into table geometry, cards, tokens, highlights, targeting cues, and effects.

The seeded `mulberry32` random-number generator makes runs and smoke tests reproducible from a text seed.

## Project Structure

### Root Files

- **`index.html`** — Main application shell. Defines the title screen, table picker, wardrobe, stats, tutorial, settings, spell draft, relic draft, spell pouch, round summary, 3D scene canvas, and right-side HUD.
- **`style.css`** — Entire visual and responsive system. Contains parchment and brass styling, typography, game-mode color changes, reduced-flash behavior, large-text mode, desktop/mobile breakpoints, overlays, cards, HUD, and wardrobe layout.
- **`package.json`** — npm scripts, Electron entry point, desktop metadata, and Windows packaging configuration.
- **`package-lock.json`** — Exact npm dependency graph.
- **`README.md`** — Existing project overview, gameplay notes, build instructions, controls, spell examples, and file map.
- **`capture-home.html`** — Standalone static title-screen composition used for promotional screenshots. It is not the live application entry point.
- **`.gitignore`** — Excludes dependencies, generated builds, coverage, local environment files, and Vercel metadata.

### `src/`

- **`src/config.js`** — App name, displayed version/channel, storage schema version, and localStorage keys.
- **`src/main.js`** — Application bootstrap, profile/settings persistence, Web Audio synthesis, AI timing, autosave, reward accounting, render-loop protection, boot flow, and developer-console helpers.
- **`src/game.js`** — Core engine and rules for all three game modes. Also contains seeded randomness, deck creation, hand evaluation, run ladder, daily modifiers, starter loadouts, relics, table events, state serialization, and visible-state projections.
- **`src/ai.js`** — Personality profiles and decision heuristics for poker betting, spell choice and targeting, Uno play, and Spades bidding/trick play.
- **`src/spells.js`** — The 22-spell library, categories, costs, target requirements, effect implementations, backfires, undo snapshots, and spell assignment helpers.
- **`src/customization.js`** — Cosmetic catalog, default appearance, swatches, titles, unlock conditions, equipped-style resolution, wardrobe flavor text, cosmetic-dependent spell naming, and victory flavor.
- **`src/rendering.js`** — Three.js scene construction, runtime-generated textures, low-poly wizard models, themed rooms, cards, chips, 3D spell pouch, raycasting, camera presets, targeting markers, floating text, showdown reveals, VFX, and title/wardrobe previews.
- **`src/ui.js`** — DOM controller and renderer. Handles table selection, title flow, onboarding, action guidance, overlays, targeting, spell selection, card selection, settings, wardrobe shop, profile display, rival summaries, results, and mode-specific HUD copy.

### Supporting Folders

- **`vendor/three.module.js`** — Local Three.js runtime used by the browser and desktop build.
- **`electron/main.cjs`** — Secure Electron window setup. Loads `index.html` locally with context isolation, Node integration disabled, and sandboxing enabled.
- **`scripts/smoke-test.mjs`** — Deterministic automated scenarios for normal and chaos variants of Poker, Uno, and Spades, including mid-round save/resume coverage.
- **`.github/workflows/build-windows-exe.yml`** — Windows CI workflow. Installs dependencies, runs checks and smoke tests, builds the Electron app, and publishes the Windows artifact/release asset.
- **`docs/launch-checklist.md`** — Manual release checklist covering title flow, each table, end states, responsive layouts, save/resume, and visual regressions.

## AI Design

The AI is heuristic rather than machine-learned. Each rival has a personality profile that adjusts aggression, bluffing, risk tolerance, spell use, mana conservation, targeting preference, and voice lines.

The AI system separately handles:

- poker hand confidence, bet pressure, calling, raising, and folding;
- spell scoring, target selection, and multi-step target construction;
- Uno card choice, draw/pass behavior, color selection, and cursed-rule awareness;
- Spades bid estimation, legal-card filtering, and trick-play strategy.

AI turns are deliberately staged with short delays and table chatter so they read as decisions rather than instantaneous state changes.

## Testing And Debugging

The current source passes:

```bash
npm run check
npm run test:smoke
```

The smoke suite runs six deterministic scenarios:

- standard Arcane Table;
- Chaos/Double-or-Nothing Arcane Table;
- standard Wizard Uno;
- Chaos Wizard Uno;
- standard Wizard Spades;
- Chaos Wizard Spades.

Every scenario completes a round, begins another round, saves during play, loads into a new engine instance, and verifies that the resumed round finishes.

The app also exposes `window.wizardTableDev` for inspecting visible state, internal state, profile data, settings, saved runs, and manual UI refreshes during development.

## Deployment And Distribution

### Live Web Build

The public web build is hosted as a static site on Vercel:

<https://arcane-table.vercel.app>

Verification performed for this audit:

- Vercel returned a successful `200` response and identified itself through the `Server: Vercel` header.
- The live `index.html`, `style.css`, every source module, customization module, and vendored Three.js file matched the current local application files byte-for-byte.
- The live homepage completed its boot sequence, displayed all three playable table choices, created the expected WebGL canvases, and logged no browser errors.
- A live Arcane Table run reached the opening spell draft and 3D table without a render warning.

The live application therefore matches the current **application source**. It reports application build `1.0.0 · V1 release` because `src/config.js` still uses version `1.0.0`.

### Windows Desktop Build

The repository is hosted at:

<https://github.com/Losova/ArcaneTable>

Electron packages the same local HTML/CSS/JavaScript application for Windows. The latest published GitHub Release at the time of this audit is `v1.0.1`, containing `Arcane.Table.Setup.1.0.0.exe`.

The current local working tree contains uncommitted changes that prepare version `1.0.2` as a portable zip: users would download `Arcane-Table-Windows-Portable.zip`, extract it, and run `Arcane Table.exe`. Those portable-build changes are not yet present in the published GitHub Release.

## Distinctive Design Decisions

### A Card Collection Built Around One Physical Table

Instead of treating each mode as a separate screen or app, all three games reuse the same tavern, rivals, run ladder, player identity, save system, and 3D table. Rules change while the physical and narrative context remains continuous.

### Spellcasting As A Physical Object

Spells are not only another HUD row. The player's spell inventory is represented by a labeled 3D pouch placed beside the player. Clicking the pouch opens the spell selection overlay, tying a menu action to an object in the game world.

### Runtime-Generated Art Direction

Most visual assets are generated in code. Card textures, suit glyphs, plaques, felt, dither shadows, spell splashes, pointers, and low-poly wizard bodies are constructed at runtime with Canvas 2D and Three.js geometry. This gives the game a coherent handmade look without an external asset pipeline.

### Deliberate Low-Fidelity Presentation

The game uses flat-shaded polygonal forms, canvas-generated pixel glyphs, dither textures, fixed camera cuts, quantized motion, restrained jitter, scanlines, and occasional camera glitches. Accessibility settings can reduce flashing and stabilize the scene without removing the visual identity.

### Wizard Fantasy Through Systems, Not Only Decoration

The fantasy theme affects mechanics and language: mana limits spell use, spells can manipulate cards and betting rules, relics shape a run, table venues alter rules, rival passives express personality, wardrobe equipment changes spell names and victory copy, and Moons replace conventional Spades as trump.

### Persistent Player Identity

The wardrobe is not a disconnected cosmetic menu. The chosen appearance is rendered on the title screen, in the shop mirror, and at the table. Cosmetics also influence idle motion, familiar effects, spell flavor, shopkeeper reactions, and result language.

### Authored AI Personality

The three rivals do not share one generic decision profile. Their betting tendencies, mana behavior, targeting preferences, signatures, reactions, and dialogue are differentiated, giving the table a social tone even though the game is single-player.

### Multiple Layers Of Replayability

Text seeds, daily modifiers, Chaos Mode, Double or Nothing, starter loadouts, opening spell drafts, relic drafts, table events, cursed Uno rules, a three-venue ladder, unlockable cosmetics, and tracked profile statistics all vary repeat runs without requiring online services.

## Documentation Notes Before Portfolio Publication

The project is functional and the live application source is current, but a few documentation details should be reconciled before treating every file as canonical:

- `package.json` currently says `1.0.2`, while `src/config.js`, the live build stamp, and the latest packaged executable still identify the app as `1.0.0`.
- `capture-home.html` is an older promotional capture page. It still includes a Wizard Blackjack placeholder and an old development build label that are not present in the live home screen.
- The README's older presentation section describes a fixed `480×360` renderer, while the current renderer starts from `720×540` constants and dynamically sizes to the displayed canvas at up to 2× device pixel ratio.
- The local working tree currently contains uncommitted portable-release changes, including deletion of `vercel.json`. The live Vercel deployment remains active and matches the application assets.

These are documentation and release-version mismatches, not discrepancies in the verified live gameplay files.

## Short Portfolio Description

**Arcane Table is a browser and Electron-based fantasy card-game collection built with vanilla JavaScript and Three.js. It combines a spell-driven three-card poker game, a cursed Uno variant, and a compact Spades ruleset inside one persistent low-poly tavern. I designed the game engine, heuristic AI personalities, seeded run systems, local save architecture, responsive grimoire UI, procedural 3D presentation, wardrobe economy, and automated cross-mode smoke tests without relying on a frontend framework or backend service.**
