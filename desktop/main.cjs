'use strict';

const path = require('node:path');
const { app, BrowserWindow, ipcMain, shell } = require('electron');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const { autoUpdater } = require('electron-updater');

app.setName('REDSANT GROUP');

let mainWindow;
let checkingForUpdates = false;
let updateStatus = { state: 'idle', message: 'Vérifications automatiques activées.' };

function sendUpdateStatus(state, message) {
  updateStatus = { state, message };
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('updater:status', updateStatus);
  }
}

function openExternalUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      void shell.openExternal(parsed.toString());
    }
  } catch {
    // Unknown or malformed URLs stay inside the app and are ignored.
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 940,
    minWidth: 960,
    minHeight: 680,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#070b0e',
    title: 'REDSANT GROUP',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.removeMenu();
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openExternalUrl(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('file://')) return;
    event.preventDefault();
    openExternalUrl(url);
  });
  mainWindow.webContents.on('did-finish-load', () => {
    mainWindow.webContents.send('updater:status', updateStatus);
  });
  mainWindow.once('ready-to-show', () => mainWindow.show());
  void mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  mainWindow.on('closed', () => { mainWindow = undefined; });
}

async function checkForUpdates() {
  if (!app.isPackaged) {
    sendUpdateStatus('current', 'La recherche de mises à jour fonctionne dans la version installée.');
    return { state: updateStatus.state };
  }
  if (checkingForUpdates) return { state: 'checking' };

  checkingForUpdates = true;
  sendUpdateStatus('checking', 'Recherche d’une mise à jour…');
  try {
    await autoUpdater.checkForUpdates();
  } catch {
    sendUpdateStatus('error', 'Vérification indisponible. Réessaie plus tard.');
  } finally {
    checkingForUpdates = false;
  }
  return { state: updateStatus.state };
}

autoUpdater.autoDownload = true;
autoUpdater.autoInstallOnAppQuit = true;
autoUpdater.allowPrerelease = false;
autoUpdater.on('checking-for-update', () => {
  checkingForUpdates = true;
  sendUpdateStatus('checking', 'Recherche d’une mise à jour…');
});
autoUpdater.on('update-available', (info) => {
  sendUpdateStatus('downloading', `Téléchargement de la version ${info.version}…`);
});
autoUpdater.on('download-progress', (progress) => {
  sendUpdateStatus('downloading', `Téléchargement de la mise à jour · ${Math.round(progress.percent)} %`);
});
autoUpdater.on('update-not-available', () => {
  checkingForUpdates = false;
  sendUpdateStatus('current', `Application à jour · V${app.getVersion()}`);
});
autoUpdater.on('update-downloaded', (info) => {
  checkingForUpdates = false;
  sendUpdateStatus('downloaded', `Version ${info.version} prête à installer.`);
});
autoUpdater.on('error', () => {
  checkingForUpdates = false;
  sendUpdateStatus('error', 'Vérification indisponible. Réessaie plus tard.');
});

ipcMain.handle('desktop:version', () => app.getVersion());
ipcMain.handle('updater:check', () => checkForUpdates());
ipcMain.handle('updater:install', () => {
  if (updateStatus.state === 'downloaded') autoUpdater.quitAndInstall();
});

const hasSingleInstance = app.requestSingleInstanceLock();
if (!hasSingleInstance) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    createWindow();
    if (app.isPackaged) {
      setTimeout(() => { void checkForUpdates(); }, 9000);
      setInterval(() => { void checkForUpdates(); }, 6 * 60 * 60 * 1000);
    }
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
