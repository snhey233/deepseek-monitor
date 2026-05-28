import { contextBridge, ipcRenderer } from 'electron';
import { IPC } from '../shared/ipc-channels';
import type { BalanceInfo, AppSettings, ApiStatusInfo, DateRange, DailyUsage, MonthlyUsage, UsageRecord, BalanceSnapshot } from '../shared/types';

const electronAPI = {
  // 请求-响应
  getBalance: (): Promise<BalanceInfo | null> => ipcRenderer.invoke(IPC.GET_BALANCE),
  getBalanceHistory: (days?: number): Promise<BalanceSnapshot[]> => ipcRenderer.invoke(IPC.GET_BALANCE_HISTORY, days),
  getUsageHistory: (range?: DateRange): Promise<UsageRecord[]> => ipcRenderer.invoke(IPC.GET_USAGE_HISTORY, range),
  getDailyUsage: (days?: number): Promise<DailyUsage[]> => ipcRenderer.invoke(IPC.GET_DAILY_USAGE, days),
  getMonthlyUsage: (): Promise<MonthlyUsage[]> => ipcRenderer.invoke(IPC.GET_MONTHLY_USAGE),
  getSettings: (): Promise<AppSettings> => ipcRenderer.invoke(IPC.GET_SETTINGS),
  getMaskedApiKey: (): Promise<string> => ipcRenderer.invoke(IPC.GET_MASKED_API_KEY),
  setApiKey: (key: string): Promise<{ success: boolean }> => ipcRenderer.invoke(IPC.SET_API_KEY, key),
  setSettings: (settings: Partial<AppSettings>): Promise<{ success: boolean }> => ipcRenderer.invoke(IPC.SET_SETTINGS, settings),
  forcePoll: (): Promise<BalanceInfo | null> => ipcRenderer.invoke(IPC.FORCE_POLL),
  getApiStatus: (): Promise<ApiStatusInfo> => ipcRenderer.invoke(IPC.GET_API_STATUS),
  exportData: (): Promise<string> => ipcRenderer.invoke(IPC.EXPORT_DATA),
  clearData: (): Promise<{ success: boolean }> => ipcRenderer.invoke(IPC.CLEAR_DATA),

  // 窗口控制
  minimizeWindow: (): Promise<void> => ipcRenderer.invoke(IPC.WINDOW_MINIMIZE),
  maximizeWindow: (): Promise<void> => ipcRenderer.invoke(IPC.WINDOW_MAXIMIZE),
  closeWindow: (): Promise<void> => ipcRenderer.invoke(IPC.WINDOW_CLOSE),

  // 事件订阅
  onBalanceUpdated: (cb: (data: BalanceInfo) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, data: BalanceInfo) => cb(data);
    ipcRenderer.on(IPC.BALANCE_UPDATED, listener);
    return () => ipcRenderer.removeListener(IPC.BALANCE_UPDATED, listener);
  },
  onApiError: (cb: (message: string) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, message: string) => cb(message);
    ipcRenderer.on(IPC.API_ERROR, listener);
    return () => ipcRenderer.removeListener(IPC.API_ERROR, listener);
  },
  onApiKeyMissing: (cb: () => void) => {
    const listener = () => cb();
    ipcRenderer.on(IPC.API_KEY_MISSING, listener);
    return () => ipcRenderer.removeListener(IPC.API_KEY_MISSING, listener);
  },
  onLowBalance: (cb: (data: { balance: number; threshold: number }) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, data: { balance: number; threshold: number }) => cb(data);
    ipcRenderer.on(IPC.LOW_BALANCE_WARNING, listener);
    return () => ipcRenderer.removeListener(IPC.LOW_BALANCE_WARNING, listener);
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

export type ElectronAPI = typeof electronAPI;
