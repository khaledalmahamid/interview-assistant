const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
  onToggleListen:    (cb) => ipcRenderer.on("toggle-listen",    ()       => cb()),
  onError:           (cb) => ipcRenderer.on("error",            (_, msg) => cb(msg)),
  onClear:           (cb) => ipcRenderer.on("clear",            ()       => cb()),
  getCredentials:    () => ipcRenderer.invoke("credentials:get"),
  saveCredentials:   (credentials) => ipcRenderer.invoke("credentials:set", credentials),
  getProfileDefaults: () => ipcRenderer.invoke("profile:get-defaults"),
  getWindowLayout:  () => ipcRenderer.invoke("window-layout:get"),
  setWindowLayout:  (layout) => ipcRenderer.invoke("window-layout:set", layout),
  resetWindowLayout: () => ipcRenderer.invoke("window-layout:reset"),
});
