const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  getWidgetMode: () => ipcRenderer.invoke('get-widget-mode'),
  getLocked: () => ipcRenderer.invoke('get-locked'),
  setWidgetMode: (enabled) => ipcRenderer.invoke('set-widget-mode', enabled),
  setLocked: (locked) => ipcRenderer.invoke('set-locked', locked),
  setIgnoreMouse: (ignore) => ipcRenderer.invoke('set-ignore-mouse', ignore),
  moveWindow: (dx, dy) => ipcRenderer.invoke('move-window', dx, dy),
  getAutoLaunch: () => ipcRenderer.invoke('get-auto-launch'),
  setAutoLaunch: (enabled) => ipcRenderer.invoke('set-auto-launch', enabled),
})
