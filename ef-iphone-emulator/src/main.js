const { app, BrowserWindow, WebContentsView, ipcMain, session, dialog } = require('electron');
const { execFile, spawn } = require('node:child_process');
const { promisify } = require('node:util');
const execFileAsync = promisify(execFile);
const { parseAdbDevices, parseInstalledPackages, buildLaunchArgs } = require('./core');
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

function androidSdkCandidates() {
  const sdk = process.env.ANDROID_SDK_ROOT || process.env.ANDROID_HOME || path.join(app.getPath('home'), 'AppData', 'Local', 'Android', 'Sdk');
  const suffix = process.platform === 'win32' ? '.exe' : '';
  return {
    adb: [path.join(sdk, 'platform-tools', 'adb' + suffix), 'adb'],
    emulator: [path.join(sdk, 'emulator', 'emulator' + suffix), 'emulator']
  };
}
async function resolveCommand(candidates) {
  for (const candidate of candidates) {
    if (candidate !== path.basename(candidate)) {
      try { await fs.promises.access(candidate); return candidate; } catch {}
    } else {
      try {
        const { stdout } = await execFileAsync(process.platform === 'win32' ? 'where.exe' : 'which', [candidate], { windowsHide: true });
        const found = stdout.split(/\\r?\\n/).map(value => value.trim()).find(Boolean);
        if (found) return found;
      } catch {}
    }
  }
  return null;
}
async function runAdb(args) {
  const adb = await resolveCommand(androidSdkCandidates().adb);
  if (!adb) throw new Error('Android SDK Platform-Tools (adb) not found. Install Android Studio, then set ANDROID_SDK_ROOT.');
  return (await execFileAsync(adb, args, { windowsHide: true, timeout: 30000, maxBuffer: 8 * 1024 * 1024 })).stdout;
}
ipcMain.handle('ef:android-status', async () => {
  try {
    const [version, devicesText] = await Promise.all([runAdb(['version']), runAdb(['devices'])]);
    return { available: true, version: (version.match(/Android Debug Bridge version ([^\\r\\n]+)/) || [])[1] || 'installed', devices: parseAdbDevices(devicesText) };
  } catch (error) { return { available: false, error: error.message, devices: [] }; }
});
ipcMain.handle('ef:android-avds', async () => {
  const emulator = await resolveCommand(androidSdkCandidates().emulator);
  if (!emulator) throw new Error('Android Emulator not found. Install an Android Virtual Device from Android Studio.');
  const { stdout } = await execFileAsync(emulator, ['-list-avds'], { windowsHide: true, timeout: 15000 });
  return stdout.split(/\\r?\\n/).map(value => value.trim()).filter(Boolean);
});
ipcMain.handle('ef:android-start-avd', async (_event, name) => {
  if (typeof name !== 'string' || !/^[A-Za-z0-9_.-]{1,80}$/.test(name)) throw new Error('Invalid virtual device name.');
  const emulator = await resolveCommand(androidSdkCandidates().emulator);
  if (!emulator) throw new Error('Android Emulator not found. Install it from Android Studio.');
  const child = spawn(emulator, ['-avd', name], { detached: true, stdio: 'ignore', windowsHide: true });
  child.unref();
  return { started: true, name };
});
ipcMain.handle('ef:android-install-apk', async () => {
  const picked = await dialog.showOpenDialog(win, { title: 'Choose Android APK', filters: [{ name: 'Android packages', extensions: ['apk'] }], properties: ['openFile'] });
  if (picked.canceled || !picked.filePaths[0]) return { canceled: true };
  const status = await runAdb(['devices']);
  const device = parseAdbDevices(status).find(item => item.ready);
  if (!device) throw new Error('No running Android emulator or USB-debugging device is connected.');
  const adb = await resolveCommand(androidSdkCandidates().adb);
  const { stdout, stderr } = await execFileAsync(adb, ['-s', device.id, 'install', '-r', picked.filePaths[0]], { windowsHide: true, timeout: 180000, maxBuffer: 4 * 1024 * 1024 });
  return { installed: /Success/i.test(stdout + stderr), output: (stdout + stderr).trim() };
});
ipcMain.handle('ef:android-apps', async () => {
  const status = await runAdb(['devices']);
  const device = parseAdbDevices(status).find(item => item.ready);
  if (!device) return { device: null, packages: [] };
  const adb = await resolveCommand(androidSdkCandidates().adb);
  const { stdout } = await execFileAsync(adb, ['-s', device.id, 'shell', 'pm', 'list', 'packages', '-3'], { windowsHide: true, timeout: 30000 });
  return { device: device.id, packages: parseInstalledPackages(stdout) };
});
ipcMain.handle('ef:android-launch-app', async (_event, packageName) => {
  const args = buildLaunchArgs(packageName);
  const status = await runAdb(['devices']);
  const device = parseAdbDevices(status).find(item => item.ready);
  if (!device) throw new Error('No running Android emulator or USB-debugging device is connected.');
  const adb = await resolveCommand(androidSdkCandidates().adb);
  const { stdout, stderr } = await execFileAsync(adb, ['-s', device.id, ...args], { windowsHide: true, timeout: 30000 });
  return { launched: true, output: (stdout + stderr).trim() };
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
