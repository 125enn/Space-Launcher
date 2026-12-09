const { app, BrowserWindow, WebContentsView, ipcMain, session } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
let win;
let browserView;
let browserVisible = false;
const downloadDir = () => {
  const dir = path.join(app.getPath('userData'), 'EF Downloads');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
};
function validWebUrl(raw) {
  try {
    const url = new URL(String(raw));
    return ['http:', 'https:'].includes(url.protocol) && Boolean(url.hostname) ? url.href : null;
  } catch { return null; }
}
function ensureBrowser() {
  if (browserView) return browserView;
  const browserSession = session.fromPartition('persist:ef-browser');
  browserSession.on('will-download', (_event, item) => {
    const safeName = path.basename(item.getFilename()).replace(/[<>:"/\\|?*]/g, '_');
    item.setSavePath(path.join(downloadDir(), safeName));
  });
  browserView = new WebContentsView({
    webPreferences: {
      session: browserSession,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  browserView.webContents.setWindowOpenHandler(({ url }) => {
    const safe = validWebUrl(url);
    if (safe) browserView.webContents.loadURL(safe);
    return { action: 'deny' };
  });
  browserView.webContents.on('will-navigate', (event, url) => {
    if (!validWebUrl(url)) event.preventDefault();
  });
  browserView.webContents.on('did-fail-load', (_event, code, description, url, isMainFrame) => {
    if (isMainFrame && code !== -3) win?.webContents.send('ef:browser-error', { code, description, url });
  });
  win.contentView.addChildView(browserView);
  browserView.setBounds({ x: 0, y: 0, width: 1, height: 1 });
  browserView.setVisible(false);
  return browserView;
}
function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 960, minWidth: 980, minHeight: 720,
    backgroundColor: '#080b15', title: 'EF iPhone Emulator', autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.on('resize', () => win.webContents.send('ef:window-resized'));
  win.on('closed', () => { browserView?.webContents.close(); browserView = null; win = null; });
}
ipcMain.handle('ef:browser-show', () => {
  const view = ensureBrowser();
  browserVisible = true;
  view.setVisible(true);
  return true;
});
ipcMain.handle('ef:browser-hide', () => {
  browserVisible = false;
  browserView?.setVisible(false);
  return true;
});
ipcMain.handle('ef:browser-bounds', (_event, bounds) => {
  if (!browserView || !bounds || ![bounds.x,bounds.y,bounds.width,bounds.height].every(Number.isFinite)) return false;
  browserView.setBounds({
    x: Math.max(0, Math.round(bounds.x)), y: Math.max(0, Math.round(bounds.y)),
    width: Math.max(1, Math.round(bounds.width)), height: Math.max(1, Math.round(bounds.height))
  });
  return true;
});
ipcMain.handle('ef:browser-navigate', async (_event, raw) => {
  const url = validWebUrl(raw);
  if (!url) return { ok: false, error: 'Only valid HTTP and HTTPS websites are allowed.' };
  try { await ensureBrowser().webContents.loadURL(url); return { ok: true, url }; }
  catch (error) { return { ok: false, error: error.message }; }
});
ipcMain.handle('ef:browser-action', (_event, action) => {
  if (!browserView) return false;
  const wc = browserView.webContents;
  if (action === 'back' && wc.canGoBack()) wc.goBack();
  else if (action === 'forward' && wc.canGoForward()) wc.goForward();
  else if (action === 'reload') wc.reload();
  else if (action === 'home') wc.loadURL('https://www.google.com');
  return true;
});
ipcMain.handle('ef:browser-state', () => {
  if (!browserView) return { url: '', loading: false, canGoBack: false, canGoForward: false };
  const wc = browserView.webContents;
  return { url: wc.getURL(), loading: wc.isLoading(), canGoBack: wc.canGoBack(), canGoForward: wc.canGoForward() };
});
app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
