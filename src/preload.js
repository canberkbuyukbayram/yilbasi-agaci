const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  iste: (ad, veri) => ipcRenderer.invoke('iste', ad, veri),
  dinle: (ad, fn) => ipcRenderer.on('olay', (_e, a, v) => { if (a === ad) fn(v); }),
});
