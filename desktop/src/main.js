'use strict';
const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { createWebsiteEntry } = require('./core');
const dataFile = () => path.join(app.getPath('userData'), 'websites.json');
function readEntries() { try { const data = JSON.parse(fs.readFileSync(dataFile(), 'utf8')); return Array.isArray(data) ? data : []; } catch { return []; } }
function writeEntries(entries) { fs.mkdirSync(path.dirname(dataFile()), { recursive: true }); fs.writeFileSync(dataFile(), JSON.stringify(entries, null, 2)); }
function createMainWindow() {
  const win = new BrowserWindow({ width: 1180, height: 780, minWidth: 800, minHeight: 600, backgroundColor: '#080d1d', title: 'Space Launcher', webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  win.loadFile(path.join(__dirname, 'index.html'));
}
ipcMain.handle('apps:list', () => readEntries());
ipcMain.handle('apps:add', (_event, payload) => { const entry = createWebsiteEntry(payload?.name, payload?.url); const entries = readEntries(); if (entries.some(item => item.url === entry.url)) throw new Error('This website is already in Space Launcher.'); entries.push(entry); writeEntries(entries); return entries; });
ipcMain.handle('apps:remove', (_event, id) => { const entries = readEntries().filter(item => item.id !== id); writeEntries(entries); return entries; });
ipcMain.handle('apps:open', (_event, id) => {
  const entry = readEntries().find(item => item.id === id); if (!entry) throw new Error('App not found.');
  const partition = `persist:space-${entry.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const win = new BrowserWindow({ width: 1200, height: 820, title: entry.name, webPreferences: { partition, contextIsolation: true, nodeIntegration: false, sandbox: true } });
  win.webContents.session.setPermissionRequestHandler((_contents, permission, callback, details) => callback(permission === 'notifications' && (details?.requestingUrl || '').startsWith('https://')));
  win.webContents.on('will-navigate', (event, targetUrl) => { if (!targetUrl.startsWith('https://') && !targetUrl.startsWith('http://')) event.preventDefault(); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://') || url.startsWith('http://')) shell.openExternal(url); return { action: 'deny' }; });
  win.loadURL(entry.url); return true;
});
app.whenReady().then(() => { createMainWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createMainWindow(); }); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
