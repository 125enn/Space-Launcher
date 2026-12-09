const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('efDevice', {
  platform: process.platform, version: '1.1.1', product: 'EF iPhone Emulator',
  android: {
    status: () => ipcRenderer.invoke('ef:android-status'),
    avds: () => ipcRenderer.invoke('ef:android-avds'),
    startAvd: name => ipcRenderer.invoke('ef:android-start-avd', name),
    installApk: () => ipcRenderer.invoke('ef:android-install-apk'),
    apps: () => ipcRenderer.invoke('ef:android-apps'),
    launchApp: packageName => ipcRenderer.invoke('ef:android-launch-app', packageName)
  },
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
