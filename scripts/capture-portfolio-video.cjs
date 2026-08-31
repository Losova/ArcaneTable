const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const rootDir = path.resolve(__dirname, "..");
const outputDir = path.join(rootDir, "docs", "portfolio-video");
const framesDir = path.join(outputDir, "frames");
const outputFile = path.join(outputDir, "arcane-table-demo.mp4");
const baseUrl = `file://${path.join(rootDir, "index.html")}`;
const frameRate = 10;

app.on("window-all-closed", (event) => {
  event.preventDefault();
});

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
  await wait(500);
}

async function openApp(window, query = "") {
  await window.loadURL(`${baseUrl}${query}`);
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
  await wait(900);
}

function cleanOutput() {
  fs.rmSync(framesDir, { force: true, recursive: true });
  fs.mkdirSync(framesDir, { recursive: true });
  fs.mkdirSync(outputDir, { recursive: true });
}

async function createRecorder(window) {
  let frame = 0;

  async function captureFrame() {
    const image = await window.webContents.capturePage();
    const filePath = path.join(framesDir, `frame-${String(frame).padStart(5, "0")}.png`);
    fs.writeFileSync(filePath, image.toPNG());
    frame += 1;
  }

  async function recordFor(ms) {
    const count = Math.ceil((ms / 1000) * frameRate);
    for (let index = 0; index < count; index += 1) {
      await captureFrame();
      await wait(1000 / frameRate);
    }
  }

  return { recordFor };
}

function encodeVideo() {
  return new Promise((resolve, reject) => {
    const args = [
      "-y",
      "-framerate",
      String(frameRate),
      "-i",
      path.join(framesDir, "frame-%05d.png"),
      "-vf",
      "scale=1920:-2",
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      "20",
      "-pix_fmt",
      "yuv420p",
      outputFile,
    ];
    const ffmpeg = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
    let errorOutput = "";
    ffmpeg.stderr.on("data", (chunk) => {
      errorOutput += chunk.toString();
    });
    ffmpeg.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(errorOutput || `ffmpeg exited with code ${code}`));
    });
  });
}

async function main() {
  cleanOutput();

  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    show: false,
    backgroundColor: "#100b12",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.webContents.setAudioMuted(true);
  const recorder = await createRecorder(window);

  await openApp(window, "?capture=1");
  await recorder.recordFor(2400);

  await runInPage(window, `
    document.querySelector(".title-tables")?.scrollIntoView({ block: "center", behavior: "smooth" });
  `);
  await recorder.recordFor(1800);

  await click(window, "#wardrobe-button");
  await recorder.recordFor(2800);

  await openApp(window);
  await runInPage(window, `
    (() => {
      window.wizardTableDev?.ui?.onStartMatch?.({
        gameType: "poker",
        seed: "portfolio-video",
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
  await recorder.recordFor(2800);

  await runInPage(window, `
    (() => {
      const entries = [...document.querySelectorAll("[data-spell-draft-id]")];
      entries.slice(0, 2).forEach((entry) => entry.click());
      document.querySelector("#spell-draft-confirm-button")?.click();
      document.querySelector("#title-screen")?.classList.add("hidden");
    })();
  `);
  await wait(1200);
  await runInPage(window, `document.querySelector("#title-screen")?.classList.add("hidden");`);
  await recorder.recordFor(4600);

  await runInPage(window, `
    (() => {
      window.wizardTableDev?.ui?.toggleSpellPouch?.(true);
      document.querySelector("#title-screen")?.classList.add("hidden");
      document.querySelector("#spell-pouch-overlay")?.classList.remove("hidden");
    })();
  `);
  await waitForSelector(window, "#spell-pouch-overlay:not(.hidden)");
  await recorder.recordFor(3000);

  await encodeVideo();
  window.destroy();
  console.log(`Saved portfolio video to ${outputFile}`);
}

app.whenReady()
  .then(main)
  .then(() => app.quit())
  .catch((error) => {
    console.error(error);
    app.quit();
    process.exitCode = 1;
  });
