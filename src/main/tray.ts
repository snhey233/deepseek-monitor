import { Tray, Menu, nativeImage, app } from 'electron';
import path from 'path';
import { getMainWindow } from './window';
import { forcePoll } from './api-poller';
import store from './store';

const isDev = !app.isPackaged;

let trayRef: Tray | null = null;

function getTrayIconPath(): string {
  if (isDev) {
    return path.join(__dirname, '../../../resources/tray-icon.png');
  }
  return path.join(process.resourcesPath, 'tray-icon.png');
}

export function createTray(): Tray {
  const trayIconPath = getTrayIconPath();

  let tray: Tray;
  try {
    const img = nativeImage.createFromPath(trayIconPath);
    const resized = img.resize({ width: 16, height: 16 });
    tray = new Tray(resized);
  } catch {
    const size = 16;
    const buffer = Buffer.alloc(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      const offset = i * 4;
      buffer[offset] = 52;
      buffer[offset + 1] = 211;
      buffer[offset + 2] = 153;
      buffer[offset + 3] = 255;
    }
    const placeholderIcon = nativeImage.createFromBuffer(buffer, { width: size, height: size });
    tray = new Tray(placeholderIcon);
  }

  tray.setToolTip('DeepSeek Monitor');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示面板',
      click: () => {
        const win = getMainWindow();
        if (win) {
          if (win.isMinimized()) win.restore();
          if (!win.isVisible()) win.show();
          win.focus();
        }
      },
    },
    {
      label: '立即检查余额',
      click: () => forcePoll(),
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => app.exit(0),
    },
  ]);

  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    const win = getMainWindow();
    if (win) {
      if (win.isVisible()) {
        win.hide();
      } else {
        if (win.isMinimized()) win.restore();
        win.show();
        win.focus();
      }
    }
  });

  trayRef = tray;
  return tray;
}

export function updateTrayText(): void {
  if (!trayRef) return;
  const balance = store.get('currentBalance');
  const status = store.get('apiStatus');

  let tooltip = 'DeepSeek Monitor';
  if (status === 'unconfigured') {
    tooltip = 'DeepSeek Monitor - 请配置 API Key';
  } else if (status === 'error') {
    tooltip = 'DeepSeek Monitor - 连接错误';
  } else if (status === 'online' && balance) {
    tooltip = `DeepSeek 余额: ¥${balance.totalBalance.toFixed(2)}`;
  }

  trayRef.setToolTip(tooltip);
}
