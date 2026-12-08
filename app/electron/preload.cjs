const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('palimpsest', {
  platform: process.platform,
  rpc: (method, params = {}) => ipcRenderer.invoke('palimpsest:rpc', { method, params }),
  pickDirectory: (title) => ipcRenderer.invoke('palimpsest:pickDirectory', title),
  setTheme: (pref) => ipcRenderer.invoke('palimpsest:setTheme', pref),
  onEvent: (handler) => {
    const wrapped = (_event, payload) => handler(payload);
    ipcRenderer.on('palimpsest:event', wrapped);
    return () => ipcRenderer.removeListener('palimpsest:event', wrapped);
  },
  onMenuAction: (handler) => {
    const wrapped = (_event, action) => handler(action);
    ipcRenderer.on('palimpsest:menu', wrapped);
    return () => ipcRenderer.removeListener('palimpsest:menu', wrapped);
  },
});
