const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

const rootDir = path.resolve(__dirname, "..");
const outputDir = path.join(rootDir, "docs", "portfolio-screenshots");
const baseUrl = `file://${path.join(rootDir, "index.html")}`;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function saveShot(window, name) {
  await wait(700);
  const image = await window.webContents.capturePage();
  const filePath = path.join(outputDir, `${name}.png`);
  fs.writeFileSync(filePath, image.toPNG());
  return filePath;
}

async function runInPage(window, script) {
  return window.webContents.executeJavaScript(script, true);
}

async function waitForSelector(window, selector, timeout = 12000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const found = await runInPage(window, `Boolean(document.querySelector(${JSON.stringify(selector)}))`);
    if (found) {
      return true;
    }
    await wait(150);
  }
  throw new Error(`Timed out waiting for ${selector}`);
}

async function click(window, selector) {
  await waitForSelector(window, selector);
  await runInPage(window, `
    (() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return false;
      el.scrollIntoView({ block: "center", inline: "center" });
      el.click();
      return true;
    })();
  `);
  await wait(450);
}

async function openApp(window, query = "") {
  await window.loadURL(`${baseUrl}${query}`);
  await waitForSelector(window, "body");
  await waitForSelector(window, "body[data-app-version]");
  await runInPage(window, `
    (() => {
      localStorage.setItem("wizard-table-onboarding-v1", JSON.stringify({ dismissed: true }));
      document.body.dataset.uiScale = "normal";
      document.body.classList.remove("reduced-flash");
      document.querySelector("#boot-screen")?.classList.add("hidden");
      document.querySelector("#title-first-run-guide")?.classList.add("hidden");
    })();
  `);
  await waitForSelector(window, "#title-screen");
  await wait(900);
}

async function main() {
  fs.mkdirSync(outputDir, { recursive: true });

  const window = new BrowserWindow({
    width: 1680,
    height: 1050,
    show: false,
    backgroundColor: "#100b12",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.webContents.setAudioMuted(true);

  await openApp(window, "?capture=1");
  await saveShot(window, "01-home-menu");

  await runInPage(window, `
    document.querySelector(".title-tables")?.scrollIntoView({ block: "center" });
  `);
  await saveShot(window, "02-table-selection");

  await click(window, "#wardrobe-button");
  await saveShot(window, "03-wizard-wardrobe");

  await openApp(window);
  await runInPage(window, `
    (() => {
      window.wizardTableDev?.ui?.onStartMatch?.({
        gameType: "poker",
        seed: "portfolio",
        chaosMode: false,
        doubleOrNothing: false,
        loadoutId: "plain-deck",
        debugMode: false,
        dailyMode: false
      });
      window.wizardTableDev?.ui?.showTitleScreen?.(false);
      document.querySelector("#title-screen")?.classList.add("hidden");
    })();
  `);
  await waitForSelector(window, "#spell-draft-overlay:not(.hidden)");
  await runInPage(window, `document.querySelector("#title-screen")?.classList.add("hidden");`);
  await saveShot(window, "04-opening-spell-book");

  await runInPage(window, `
    (() => {
      const entries = [...document.querySelectorAll("[data-spell-draft-id]")];
      entries.slice(0, 2).forEach((entry) => entry.click());
      document.querySelector("#spell-draft-confirm-button")?.click();
      document.querySelector("#title-screen")?.classList.add("hidden");
    })();
  `);
  await wait(2000);
  await runInPage(window, `document.querySelector("#title-screen")?.classList.add("hidden");`);
  await saveShot(window, "05-live-arcane-table");

  await runInPage(window, `
    (() => {
      window.wizardTableDev?.ui?.toggleSpellPouch?.(true);
      document.querySelector("#title-screen")?.classList.add("hidden");
      document.querySelector("#spell-pouch-overlay")?.classList.remove("hidden");
    })();
  `);
  await waitForSelector(window, "#spell-pouch-overlay:not(.hidden)");
  await saveShot(window, "06-spell-pouch");

  window.close();
  console.log(`Saved portfolio screenshots to ${outputDir}`);
}

app.whenReady()
  .then(main)
  .then(() => app.quit())
  .catch((error) => {
    console.error(error);
    app.quit();
    process.exitCode = 1;
  });
