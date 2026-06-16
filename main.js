const { app, BrowserWindow, ipcMain, dialog, shell, clipboard } = require("electron");
const path = require("path");
const fs = require("fs");
const { resolveIntent } = require("./src/translator");
const { runAction } = require("./src/command-runner");
const { getActionById } = require("./src/command-registry");

function createWindow() {
  const win = new BrowserWindow({
    width: 1360,
    height: 900,
    minWidth: 1100,
    minHeight: 760,
    title: "Command Genius",
    backgroundColor: "#0f1115",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile("index.html");
}

app.whenReady().then(() => {
  createWindow();

  ipcMain.handle("cg:interpret", async (_event, userText) => {
    return resolveIntent(userText);
  });

  ipcMain.handle("cg:run-action", async (_event, payload) => {
    return runAction(payload);
  });

  ipcMain.handle("cg:get-action", async (_event, actionId) => {
    return getActionById(actionId);
  });

  ipcMain.handle("cg:copy-text", async (_event, text) => {
    clipboard.writeText(String(text ?? ""));
    return { ok: true };
  });

  ipcMain.handle("cg:open-external", async (_event, url) => {
    await shell.openExternal(url);
    return { ok: true };
  });

  ipcMain.handle("cg:save-output", async (_event, content) => {
    const result = await dialog.showSaveDialog({
      title: "Save Command Genius Output",
      defaultPath: "command-genius-output.txt",
      filters: [{ name: "Text Files", extensions: ["txt"] }]
    });

    if (result.canceled || !result.filePath) {
      return { ok: false, canceled: true };
    }

    fs.writeFileSync(result.filePath, content, "utf8");
    return { ok: true, path: result.filePath };
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
