const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('efDevice', {
  platform: process.platform, version: '1.1.1', product: 'EF iPhone Emulator',
  browser: {
    show: () => ipcRenderer.invoke('ef:browser-show'),
    hide: () => ipcRenderer.invoke('ef:browser-hide'),
    setBounds: bounds => ipcRenderer.invoke('ef:browser-bounds', bounds),
    navigate: url => ipcRenderer.invoke('ef:browser-navigate', url),
    action: action => ipcRenderer.invoke('ef:browser-action', action),
    state: () => ipcRenderer.invoke('ef:browser-state'),
    onError: callback => ipcRenderer.on('ef:browser-error', (_event, error) => callback(error)),
    onResize: callback => ipcRenderer.on('ef:window-resized', callback)
  }
});
