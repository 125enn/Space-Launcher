'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('spaceLauncher', {
  list: () => ipcRenderer.invoke('apps:list'),
  add: (payload) => ipcRenderer.invoke('apps:add', payload),
  remove: (id) => ipcRenderer.invoke('apps:remove', id),
  open: (id) => ipcRenderer.invoke('apps:open', id)
});
