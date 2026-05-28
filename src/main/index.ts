import {
  app,
  BrowserWindow,
  Tray,
  Menu,
  Notification,
  ipcMain,
  type IpcMainInvokeEvent,
} from 'electron';
import path from 'path';
import { createWindow, getMainWindow, setMainWindow } from './window';
import { createTray } from './tray';
import { registerIpcHandlers } from './ipc-handlers';
import { startPolling, stopPolling, forcePoll } from './api-poller';
import store from './store';

let tray: Tray | null = null;

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = getMainWindow();
    if (win) {
      if (win.isMinimized()) win.restore();
      if (!win.isVisible()) win.show();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    registerIpcHandlers();

    const win = createWindow();
    setMainWindow(win);
    tray = createTray();

    startPolling();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        const newWin = createWindow();
        setMainWindow(newWin);
      } else {
        const mw = getMainWindow();
        if (mw) {
          if (!mw.isVisible()) mw.show();
          mw.focus();
        }
      }
    });
  });

  app.on('window-all-closed', () => {
    // Windows 下不退出，保留托盘
  });

  app.on('before-quit', () => {
    stopPolling();
    if (tray) {
      tray.destroy();
      tray = null;
    }
  });
}
