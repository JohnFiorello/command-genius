const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("cg", {
  interpret: (userText) => ipcRenderer.invoke("cg:interpret", userText),
  runAction: (payload) => ipcRenderer.invoke("cg:run-action", payload),
  getAction: (actionId) => ipcRenderer.invoke("cg:get-action", actionId),
  copyText: (text) => ipcRenderer.invoke("cg:copy-text", text),
  saveOutput: (content) => ipcRenderer.invoke("cg:save-output", content),
  openExternal: (url) => ipcRenderer.invoke("cg:open-external", url)
});
