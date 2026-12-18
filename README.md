# Arcane Table

[Controls](#controls) · [Troubleshooting](#troubleshooting) · [Local preview](#local-preview) · [Deployment](#deployment)

A single player card tavern with three wizard rivals, a wardrobe and local runs. Choose Rune Poker, Ninefold or Wizard Spades.

The menu opens inside the tavern. Move between tables with the arrow keys and press Enter to play. In the wardrobe, your wizard wears the same hat and robe you see at the table.

The room uses low polygon geometry, locally generated textures and a 512 pixel rendering height cap. The interface stays at the display resolution for reading cards and spells. Choose Stable visuals under Options for a steadier view.

![The moonlit tavern](docs/tavern.png)

## Play version 1.2.1

[Play on Duat Realm Studio](https://www.duatrealmstudio.com/arcane-table) · [Open the game in its own tab](https://losova.github.io/ArcaneTable/)

Run `npm ci` and `npm run build`, then open `out/Arcane-Table.html` in a current browser. The file includes the game and Three.js. It needs no account or network connection. The browser uses a compact table if WebGL is unavailable.

- **Three seals**. Win one hand at each table to earn 30 wardrobe gold once per profile. Gold only works inside the game.
- **Ninefold**. Play a color or rank match, or use an Eclipse. Two numbers adding to nine reverse the direction, even across colors. For example, a Leaf 7 on a Gold 2 switches the table to Leaf and sends play back the other way.
- **Controls**. Select a highlighted card and press Play. In Ninefold and Wizard Spades you can also use keys 1 through 9 for the first nine cards. Select a card again to play it. Change rival speed in Options.
- **Continue**. One unfinished run is saved per browser profile or desktop app. Keep the same browser and file location. Versions before 1.2 lack the random sequence position, so an older saved hand can resume with different future draws. Clearing local storage can erase progress.

![A hand at the table](docs/hand.png)

## Desktop downloads

- [Mac for Apple silicon](https://github.com/Losova/ArcaneTable/releases/download/v1.2.1/Arcane-Table-Mac-arm64.zip) — extract the ZIP and open Arcane Table.app.
- [Windows x64](https://github.com/Losova/ArcaneTable/releases/download/v1.2.1/Arcane-Table-Windows-x64.zip) — extract the entire ZIP and open Arcane Table.exe inside win-unpacked. Keep the folder together.

These builds have no verified publisher signature or Apple notarization. Your system may block launch. [Release notes and SHA-256 checksums](https://github.com/Losova/ArcaneTable/releases/tag/v1.2.1)

## Troubleshooting

- **Compact table or unsteady camera**. The game switches to a simpler table when WebGL is unavailable. Try the standalone browser link above and choose **Stable visuals** in Options.
- **Continue missing**. Return to the browser profile, site or desktop app where you started. Progress stays local. Resume before starting another run.
- **Desktop app blocked**. Check the platform and checksum above. Use the browser version if your device requires a trusted publisher. Keep security protections enabled.

## Local Preview

Use Git, Node 24 and npm. Run these commands in a terminal.

```bash
git clone https://github.com/Losova/ArcaneTable.git
cd ArcaneTable
npm ci
npm run check
npm test
npm run build
npm run dev
```

Visit http://127.0.0.1:4173 and press Ctrl+C in the terminal to stop. Open `out/Arcane-Table.html` offline to check the standalone build. Run `npm run desktop` to try Electron. Play a hand at each table and check that Continue restores an unfinished run after relaunch.

## Deployment

For Vercel, use the repository root. [vercel.json](vercel.json) installs build tools without running Electron install scripts and runs `npm run build:web`. Only `dist/index.html` is needed to serve the game. Open it locally to check the web build.

For GitHub Pages, copy the tested `out/Arcane-Table.html` to `index.html` on the `gh-pages` branch. Keep `.nojekyll`. Publish from that branch root and check both play links above. Keep local saves and signing material out of the site.

The [Windows workflow](.github/workflows/build-windows-exe.yml) runs manually or on a `v*` tag. It uploads a test ZIP to Actions. For a release, verify both platform builds, create checksums for the final ZIPs and attach them to the matching GitHub release. Update the download links and state the signing status for each platform.

## Desktop builds

Use Node 24. Run `npm ci`, `npm audit`, `npm run check` and `npm test` before packaging.
The builds check the contents of app.asar and the Electron security flags.

- `npm run build:win` creates `release/Arcane Table-win32-x64/`. The Windows workflow launches the game and uploads a test ZIP.
- `npm run build:mac` on macOS creates `release/Arcane Table-darwin-arm64/` with a local ad hoc signature.

### Publisher signing

Use a trusted checkout on the signing machine. Keep credentials out of the repo.
Signed builds use `release/pending/`. Publish only after the command exits successfully and prints “Verified publisher signature”.

- On macOS, set `MAC_IDENTITY` to the full Developer ID Application identity in Keychain and `NOTARY_PROFILE` to an existing notarytool Keychain profile. Run `npm run build:mac -- --signed`. The build submits the app for notarization, staples the ticket and runs Gatekeeper assessment. Package only the final .app with ditto.
- On Windows, use a Developer PowerShell with SignTool on PATH and a trusted code signing certificate accessible in the current user's certificate store. Set `WIN_CERT_SHA1` to its thumbprint. Run `npm run build:win -- --signed`. SignTool signs Arcane Table.exe using SHA-256, requests a timestamp and verifies the signature. Keep all runtime files with the executable.

Generate fresh checksums after signing. The CI workflow has no publishing credentials.

## Development

Use Node 24 for builds and tests.

Core architecture:

- [src/config.js](./src/config.js) — app metadata, versioning, and browser storage keys.
- [src/storage.js](./src/storage.js) — profile, settings, and run persistence with schema stamping.
- [src/audio.js](./src/audio.js) — Web Audio synthesizer for card, chip, and spell effects.
- [src/content/table-data.js](./src/content/table-data.js) and [src/content/ui-copy.js](./src/content/ui-copy.js) — shared deck rules, banter, tutorials, and onboarding copy.
- `window.wizardTableDev` — available in ?capture=1 as a browser console helper for inspecting state and testing runs.

Useful local checks:

```bash
npm run check
npm test
```

Individual syntax checks:

```bash
node --check src/main.js
node --check src/ui.js
node --check src/rendering.js
node --check src/game.js
node --check src/ai.js
node --check src/spells.js
```

Useful dev console helpers:

- `window.wizardTableDev.getVisibleState()`
- `window.wizardTableDev.getInternalState()`
- `window.wizardTableDev.getProfile()`
- `window.wizardTableDev.getSettings()`
- `window.wizardTableDev.saveCurrentRun()`
- `window.wizardTableDev.clearSavedRun()`
- `window.wizardTableDev.refreshUi()`

Version-one priorities from here:

- tighten remaining gameplay balance across all 3 tables
- move repeated UI strings into a shared content layer
- extend the deterministic smoke harness with more targeted state cases
- separate rendering-only state from game rules even further

### Starting a run

Click or press a key to skip the splash. Use the arrows to choose a table, then Enter or **Play** to start. Choose **Continue** first if you want to finish a saved run.

## Tables

- `Rune Poker`: 3-card poker-lite with betting, mana, and a 22-spell sabotage deck.
- `Ninefold`: a color and number game with one rotating magical table rule each hand.
- `Wizard Spades`: a compact 3-trick Spades ladder with bidding, trump moons, and exact-contract scoring.

## How To Play

For Ninefold, match a color or rank or use the rule of nine above. In Wizard Spades, bid how many of the three tricks you expect to win. Follow suit when possible. Moons are trump. Aim to hit your bid exactly.

### Rune Poker

- Each round deals 3 private cards to every player.
- Everyone antes 1 chip.
- Everyone starts each round with 6 mana.
- The title screen lets you choose a table, enter a test seed, start the date-seeded `Daily Run`, enable `Chaos Mode`, or turn on debug tools before starting a fresh match.
- The title screen can also resume an unfinished local run if one was autosaved in the browser.
- There are 4 betting beats:
  - Arcane Ante
  - First Rune
  - Second Rune
  - Final Rune
- A new community rune card reveals at the start of each rune phase.
- The HUD tracks the current phase, how much you need to call, active round modifiers, and your running win-loss-tie record.
- On your turn, you can cast one spell before choosing to check/call, raise by 2, or fold.
- At showdown, the best 3-card hand from your private cards plus the revealed community cards wins, unless `Patch Notes` flipped the ranking system upside down.
- Solo wins now offer a relic draft: pick 1 passive bonus and carry it into later rounds of the run.
- Fresh runs now begin with a short spell draft: pick 2 opening spells to guarantee in your first round spellbook.
- The title screen now keeps a small local profile with run count, clears, wins, best streak, and your most recent tavern clear.
- `Ninefold` uses a simpler action flow: play a valid card, draw once, or pass after drawing.
- Each Ninefold hand now rolls 1 cursed rule such as `Echo Skip`, `Reverse Bloom`, or `Witch Tax`.

## Controls

- `PLAY`: begin a fresh run from the selected table.
- `CONTINUE`: resume the most recent unfinished local autosave for the currently saved table.
- `DAILY RUN`: begin the current date-seeded challenge run with 3 fixed mutators.
- `HOW TO PLAY` or `HELP`: open the tutorial overlay.
- `CODEX`: open the quick glossary for statuses and run systems.
- `SETTINGS`: open the in-match settings drawer for sound, visual stability, flash reduction, UI scale, and a quick return home.
- `CAM`: cycle the fixed PS2 camera angles.
- `CHECK`, `RAISE`, `FOLD`: take your normal Poker turn action.
- `PLAY`, `DRAW`, `PASS`: take your normal Ninefold turn action.
- Spell `CAST` / `PICK`: cast an untargeted spell immediately or enter targeting mode for targeted spells.
- `DEAL AGAIN` / `NEXT ROUND`: begin the next round after a result.
- `CLAIM RELIC`: appears after a solo win when a relic draft is waiting.
- `RESET`: hard reset the current round immediately.

Targeting flow:

- If a spell says `PICK`, click it first.
- Then click a wizard, one of your own cards, or a revealed community rune depending on the spell.
- Some spells now use multi-step targeting. `Trust Fallacy` asks for an opponent first, then which of your own face-down cards you want to risk.
- `Not My Problem` and `Fake News` now let you pick both the rival wizard and the exact face-down slot you want to snoop or corrupt.
- Click the same spell again to cancel targeting mode.

Daily run:

- `DAILY RUN` uses the current local date as the seed.
- Each daily run rolls 3 mutators from a fixed pool, such as extra mana, extra spells, richer tables, higher antes, cheaper first spells, or a wild first rune.
- Everyone gets the same daily modifier set for that date, but decisions still branch normally within the run.

Relics:

- A solo win offers 3 random relics from the run pool.
- Pick 1 and keep it for the rest of the run.
- Current relic effects include extra mana, extra spells, bonus chips, cheaper first spells, free peeks, and a wild opening rune.

Opening spell draft:

- Starting a fresh run now opens a 4-spell draft before round 1 begins.
- Pick 2 spells and they are guaranteed to appear in your opening spell hand.
- This only affects the first round, so runs start with more intent without changing the whole spell economy.

Persistence:

- Settings for sound, UI scale, stable visuals, and reduced flash are saved locally in the browser.
- The game also autosaves the current run state locally so unfinished runs can be resumed from the title screen.

Debug controls:

- `+6 MANA`: adds mana to the human player.
- `REDRAW SPELLS`: deals a fresh spell hand.
- `REVEAL CARDS`: toggles all private hands face-up for testing.

## Graphics

The tavern renders at up to 512 pixels high. Cards and interface text stay at display resolution. Adjust UI scale and reduced flash in the settings drawer.

## Hand Ranking

From strongest to weakest:

1. Straight Flush
2. Three of a Kind
3. Straight
4. Flush
5. Pair
6. High Card

## Spellbook

The current build includes every spell concept listed in the prompt, which landed at 22 total spells across:

- Card Manipulation
- Deception
- Economy
- Disruption
- Defense
- Chaos

Highlights:

- `Working As Intended`: duplicate a community rune into your hand.
- `Sorry Not Sorry`: reroll a revealed community rune and ruin somebody's math.
- `Tax Season`: skim 20% from winners to yourself.
- `Wrong Pot`: redirect the next bet into a fake pot that disappears.
- `Return to Sender`: reflect the next hostile spell.
- `Patch Notes`: invert hand rankings so the worst hand wins.
- `This Is Fine`: double spell costs for everybody else in the current turn cycle.

UI support:

- Hover any spell card for name, live mana cost, category, description, combo tag, and backfire warning.
- Some spells now use explicit targeting: pick the spell first, then click a wizard, one of your cards, or a revealed rune depending on the spell.
- A `RUN BUILD` panel now shows active daily mutators and the relics you have collected so far.
- Category-colored floating spell text appears above the table.
- Category-colored PS2-style sprite splashes fire when spells resolve.
- The quick balance pass pushed the most explosive spells slightly upward in mana cost: `Working As Intended`, `Hot Potato Hexed`, `Oops All Aces`, `Tax Season`, `Mana Laundering`, `Wrong Pot`, and `This Is Fine`.

## Replay Extras

- Title screen with `PLAY`, tutorial access, seed entry, `Chaos Mode`, and debug toggle.
- Fresh runs now begin with a small opening spell draft so the player gets early agency immediately.
- Title screen now also includes a `DAILY RUN` start path for a date-seeded challenge mode.
- The title screen stores a lightweight local profile and remembers your most recent run clear.
- The title screen can resume an unfinished run from local autosave.
- Round transition banner between phases and end-of-round summary modal with streak tracking.
- Each table now gets a stronger intro banner the first time you arrive there in a run.
- Post-win relic drafting gives runs a stronger build identity without changing the core poker loop.
- A compact `Codex` overlay explains the nastier status effects without forcing more HUD text into the match.
- Random table flavor events such as `House Special`, `Cheap Seats`, and `Lucky Lantern`.
- Silly ambient wizard banter layered on top of direct AI voice lines.
- Placeholder Web Audio beeps for boot, round changes, turns, spells, impacts, and round end.
- Debug tools can add mana, redraw your spell hand, and reveal all private cards for testing.

## File Structure

- [index.html](./index.html): static shell, HUD regions, overlays, and start screen markup
- [style.css](./style.css): PS2 UI styling, overlay styles, responsive rules, and impact effects
- [src/config.js](./src/config.js): app metadata, build version, and storage-key definitions
- [src/main.js](./src/main.js): app bootstrap, audio hooks, title flow, and AI turn scheduling
- [src/game.js](./src/game.js): core game state, daily modifiers, relics, turn logic, round flow, summaries, streaks, and seeded randomness
- [src/rendering.js](./src/rendering.js): Three.js scene, low-res renderer, tokens, cards, VFX, and camera behavior
- [src/ui.js](./src/ui.js): DOM rendering, overlays, relic draft flow, targeting flow, and button wiring
- [src/spells.js](./src/spells.js): spell data model and spell effect implementations
- [src/ai.js](./src/ai.js): lightweight wizard personalities, betting heuristics, and spell selection

## Future Ideas

- Add richer sound and a few per-spell signature stingers.
- Extend multi-step targeting to even nastier spells, like picking both a victim and a community rune for more deliberate sabotage.
- Turn the relic layer into a bigger run meta with rarity tiers, cursed relics, and rival-only signatures.
- Push the fake-console layer further with pause menus, save-slot parody UI, and more cursed low-res textures.
