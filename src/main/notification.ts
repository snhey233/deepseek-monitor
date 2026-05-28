import { Notification } from 'electron';

export function showLowBalanceNotification(balance: number, threshold: number): void {
  if (!Notification.isSupported()) return;

  const notification = new Notification({
    title: 'DeepSeek 余额不足',
    body: `当前余额 ¥${balance.toFixed(2)}，已低于告警阈值 ¥${threshold.toFixed(2)}，请及时充值。`,
    urgency: 'critical',
  });

  notification.on('click', () => {
    const { getMainWindow } = require('./window');
    const win = getMainWindow();
    if (win) {
      if (win.isMinimized()) win.restore();
      if (!win.isVisible()) win.show();
      win.focus();
    }
  });

  notification.show();
}

export function showApiErrorNotification(message: string): void {
  if (!Notification.isSupported()) return;

  const notification = new Notification({
    title: 'DeepSeek API 连接失败',
    body: message,
    urgency: 'normal',
  });

  notification.show();
}

export function showBalanceUpdateNotification(balance: number): void {
  // 余额更新通知，默认关闭（托盘提示已足够）
  // 如需开启，调用此函数
  if (!Notification.isSupported()) return;

  const notification = new Notification({
    title: 'DeepSeek 余额更新',
    body: `当前余额: ¥${balance.toFixed(2)}`,
    silent: true,
  });

  notification.show();
}
