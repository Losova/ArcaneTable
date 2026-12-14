const { app, BrowserWindow } = require("electron");
const path = require("node:path");

const createWindow = () => {
  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: "#17101b",
    title: "Arcane Table",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false,
      devTools: !app.isPackaged
    }
  });

  const contents = window.webContents;
  contents.on("will-navigate", event => event.preventDefault());
  contents.on("will-attach-webview", event => event.preventDefault());
  contents.setWindowOpenHandler(() => ({ action: "deny" }));

  window.loadFile(path.join(__dirname, "..", "index.html"));
};

app.whenReady().then(() => {
  const { defaultSession } = require("electron").session;
  defaultSession.setPermissionCheckHandler(() => false);
  defaultSession.setPermissionRequestHandler((_wc, _perm, reply) => reply(false));
  defaultSession.on("will-download", event => event.preventDefault());
  defaultSession.webRequest.onBeforeRequest((details, reply) => {
    reply({ cancel: !/^(file|data|blob|about):/.test(details.url) });
  });
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
