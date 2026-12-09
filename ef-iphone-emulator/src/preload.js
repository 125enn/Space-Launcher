const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('efDevice', {
  platform: process.platform, version: '1.0.0', product: 'EF iPhone Emulator'
});