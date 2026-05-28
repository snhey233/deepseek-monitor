import { ipcMain, type IpcMainInvokeEvent } from 'electron';
import store from './store';
import { IPC } from '../shared/ipc-channels';
import { forcePoll } from './api-poller';
import { restartPolling } from './api-poller';
import { getMainWindow } from './window';
import type { BalanceInfo, AppSettings, ApiStatusInfo, DateRange, DailyUsage, MonthlyUsage, UsageRecord, BalanceSnapshot } from '../shared/types';

export function registerIpcHandlers(): void {
  // 窗口控制
  ipcMain.handle(IPC.WINDOW_MINIMIZE, () => {
    getMainWindow()?.minimize();
  });
  ipcMain.handle(IPC.WINDOW_MAXIMIZE, () => {
    const win = getMainWindow();
    if (win?.isMaximized()) {
      win.unmaximize();
    } else {
      win?.maximize();
    }
  });
  ipcMain.handle(IPC.WINDOW_CLOSE, () => {
    getMainWindow()?.close();
  });

  // 获取当前余额
  ipcMain.handle(IPC.GET_BALANCE, (): BalanceInfo | null => {
    return store.get('currentBalance');
  });

  // 获取余额历史
  ipcMain.handle(IPC.GET_BALANCE_HISTORY, (_e: IpcMainInvokeEvent, days?: number): BalanceSnapshot[] => {
    const history = store.get('balanceHistory');
    if (days != null) {
      const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
      return history.filter((h) => h.timestamp >= cutoff);
    }
    return history;
  });

  // 获取用量历史
  ipcMain.handle(IPC.GET_USAGE_HISTORY, (_e: IpcMainInvokeEvent, range?: DateRange): UsageRecord[] => {
    const history = store.get('usageHistory');
    if (range) {
      return history.filter((r) => r.date >= range.start && r.date <= range.end);
    }
    return history;
  });

  // 获取每日用量
  ipcMain.handle(IPC.GET_DAILY_USAGE, (_e: IpcMainInvokeEvent, days?: number): DailyUsage[] => {
    const dailyUsage = store.get('dailyUsage');
    const entries = Object.values(dailyUsage) as DailyUsage[];
    entries.sort((a, b) => b.date.localeCompare(a.date));
    if (days != null) {
      return entries.slice(0, days);
    }
    return entries;
  });

  // 获取每月用量
  ipcMain.handle(IPC.GET_MONTHLY_USAGE, (): MonthlyUsage[] => {
    const monthlyUsage = store.get('monthlyUsage');
    const entries = Object.values(monthlyUsage) as MonthlyUsage[];
    entries.sort((a, b) => b.month.localeCompare(a.month));
    return entries;
  });

  // 获取设置
  ipcMain.handle(IPC.GET_SETTINGS, (): AppSettings => {
    return store.get('settings');
  });

  // 获取脱敏的 API Key
  ipcMain.handle(IPC.GET_MASKED_API_KEY, (): string => {
    const settings = store.get('settings');
    const key = store.get('apiKey') || settings.apiKey;
    if (!key) return '';
    if (key.length <= 10) return '****';
    return key.slice(0, 5) + '...' + key.slice(-4);
  });

  // 设置 API Key
  ipcMain.handle(IPC.SET_API_KEY, (_e: IpcMainInvokeEvent, apiKey: string): { success: boolean } => {
    store.set('apiKey', apiKey);
    const settings = store.get('settings');
    settings.apiKey = apiKey;
    store.set('settings', settings);
    store.set('apiStatus', 'unconfigured');
    store.set('apiErrorMessage', null);
    restartPolling();
    return { success: true };
  });

  // 保存设置
  ipcMain.handle(IPC.SET_SETTINGS, (_e: IpcMainInvokeEvent, newSettings: Partial<AppSettings>): { success: boolean } => {
    const settings = store.get('settings');
    Object.assign(settings, newSettings);
    store.set('settings', settings);
    restartPolling();
    return { success: true };
  });

  // 立即检查余额
  ipcMain.handle(IPC.FORCE_POLL, async (): Promise<BalanceInfo | null> => {
    await forcePoll();
    return store.get('currentBalance');
  });

  // 获取 API 状态
  ipcMain.handle(IPC.GET_API_STATUS, (): ApiStatusInfo => {
    return {
      status: store.get('apiStatus'),
      message: store.get('apiErrorMessage'),
      lastPollTime: store.get('lastPollTime'),
    };
  });

  // 导出数据
  ipcMain.handle(IPC.EXPORT_DATA, (): string => {
    const data = {
      balanceHistory: store.get('balanceHistory'),
      usageHistory: store.get('usageHistory'),
      dailyUsage: store.get('dailyUsage'),
      monthlyUsage: store.get('monthlyUsage'),
      exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
  });

  // 清除数据
  ipcMain.handle(IPC.CLEAR_DATA, (): { success: boolean } => {
    store.set('balanceHistory', []);
    store.set('usageHistory', []);
    store.set('dailyUsage', {});
    store.set('monthlyUsage', {});
    store.set('currentBalance', null);
    store.set('lastPollTime', null);
    return { success: true };
  });
}
