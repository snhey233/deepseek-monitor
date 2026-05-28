import { app, BrowserWindow, screen } from 'electron';
import path from 'path';
import store from './store';

const isDev = process.env.NODE_ENV === 'development';

let mainWindow: BrowserWindow | null = null;

function getWindowIconPath(): string {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'icon.ico');
  }
  return path.join(__dirname, '../../../resources/icon.ico');
}

export function createWindow(): BrowserWindow {
  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize;
  const windowWidth = 390;
  const windowHeight = 680;

  const win = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    minWidth: 360,
    minHeight: 560,
    maxWidth: 460,
    x: Math.max(0, Math.round((screenWidth - windowWidth) / 2)),
    y: 60,
    frame: false,
    backgroundColor: '#0b0f19',
    icon: getWindowIconPath(),
    webPreferences: {
      preload: path.join(__dirname, '../preload', 'index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    show: false,
  });

  win.once('ready-to-show', () => {
    win.show();
  });

  // 关闭 → 隐藏到托盘
  win.on('close', (e: Electron.Event) => {
    const settings = store.get('settings');
    if (settings.minimizeToTray) {
      e.preventDefault();
      win.hide();
    }
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools({ mode: 'detach' });
  } else {
    win.loadFile(path.join(__dirname, '../../renderer/index.html'));
  }

  return win;
}

export function getMainWindow(): BrowserWindow | null {
  return mainWindow;
}

export function setMainWindow(win: BrowserWindow): void {
  mainWindow = win;
}
