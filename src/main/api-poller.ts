import store from './store';
import { updateTrayText } from './tray';
import { showLowBalanceNotification, showApiErrorNotification } from './notification';
import { getMainWindow } from './window';
import { IPC } from '../shared/ipc-channels';
import type { BalanceInfo, BalanceSnapshot, UsageRecord } from '../shared/types';
import { estimateTokens } from '../shared/pricing';

let pollTimer: ReturnType<typeof setInterval> | null = null;

async function fetchBalance(apiKey: string): Promise<BalanceInfo> {
  const response = await fetch('https://api.deepseek.com/user/balance', {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    throw new Error(`API 返回错误: ${response.status} ${response.statusText}`);
  }

  const data = (await response.json()) as {
    is_available: boolean;
    balance_infos: Array<{
      currency: string;
      total_balance: string;
      granted_balance: string;
      topped_up_balance: string;
    }>;
  };

  if (!data.balance_infos || data.balance_infos.length === 0) {
    throw new Error('余额数据为空');
  }

  const info = data.balance_infos[0];
  return {
    currency: info.currency,
    totalBalance: parseFloat(info.total_balance),
    grantedBalance: parseFloat(info.granted_balance),
    toppedUpBalance: parseFloat(info.topped_up_balance),
  };
}

export async function forcePoll(): Promise<void> {
  await pollOnce();
}

async function pollOnce(): Promise<void> {
  const settings = store.get('settings');
  const apiKey = store.get('apiKey') || settings.apiKey;

  if (!apiKey) {
    store.set('apiStatus', 'unconfigured');
    store.set('apiErrorMessage', null);
    updateTrayText();
    notifyRenderer(IPC.API_KEY_MISSING);
    return;
  }

  try {
    const prevBalance = store.get('currentBalance');
    const balance = await fetchBalance(apiKey);

    if (!balance) {
      throw new Error('获取余额失败');
    }

    const now = new Date().toISOString();
    const today = now.slice(0, 10);
    const month = now.slice(0, 7);

    // 保存余额快照
    const snapshot: BalanceSnapshot = {
      timestamp: now,
      totalBalance: balance.totalBalance,
    };

    const history = store.get('balanceHistory');
    history.push(snapshot);

    // 只保留 90 天
    const cutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
    const trimmedHistory = history.filter((h: BalanceSnapshot) => h.timestamp >= cutoff);
    store.set('balanceHistory', trimmedHistory);

    // 计算用量
    if (prevBalance) {
      const costDelta = prevBalance.totalBalance - balance.totalBalance;
      if (costDelta > 0) {
        const tokensUsed = estimateTokens(costDelta, 'deepseek-chat');
        const record: UsageRecord = {
          date: today,
          timestamp: now,
          tokensUsed,
          estimatedCost: costDelta,
          model: 'deepseek-chat',
          balanceBefore: prevBalance.totalBalance,
          balanceAfter: balance.totalBalance,
        };

        const usageHistory = store.get('usageHistory');
        usageHistory.push(record);
        if (usageHistory.length > 10000) {
          usageHistory.splice(0, usageHistory.length - 10000);
        }
        store.set('usageHistory', usageHistory);

        // 更新每日用量
        const dailyUsage = store.get('dailyUsage');
        if (!dailyUsage[today]) {
          dailyUsage[today] = { date: today, totalTokens: 0, totalCost: 0, promptTokens: 0, completionTokens: 0 };
        }
        dailyUsage[today].totalTokens += tokensUsed;
        dailyUsage[today].totalCost += costDelta;
        store.set('dailyUsage', dailyUsage);

        // 更新每月用量
        const monthlyUsage = store.get('monthlyUsage');
        if (!monthlyUsage[month]) {
          monthlyUsage[month] = { month, totalTokens: 0, totalCost: 0 };
        }
        monthlyUsage[month].totalTokens += tokensUsed;
        monthlyUsage[month].totalCost += costDelta;
        store.set('monthlyUsage', monthlyUsage);
      }
    }

    store.set('currentBalance', balance);
    store.set('lastPollTime', now);
    store.set('apiStatus', 'online');
    store.set('apiErrorMessage', null);

    updateTrayText();
    notifyRenderer(IPC.BALANCE_UPDATED, balance);

    // 低余额告警
    if (balance.totalBalance < settings.lowBalanceThreshold) {
      showLowBalanceNotification(balance.totalBalance, settings.lowBalanceThreshold);
      notifyRenderer(IPC.LOW_BALANCE_WARNING, { balance: balance.totalBalance, threshold: settings.lowBalanceThreshold });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : '未知错误';
    store.set('apiStatus', 'error');
    store.set('apiErrorMessage', message);
    updateTrayText();
    showApiErrorNotification(message);
    notifyRenderer(IPC.API_ERROR, message);
  }
}

function notifyRenderer(channel: string, data?: unknown): void {
  const win = getMainWindow();
  if (win && !win.isDestroyed()) {
    win.webContents.send(channel, data);
  }
}

export function startPolling(): void {
  stopPolling();
  pollOnce();

  const settings = store.get('settings');
  const interval = Math.max(60000, settings.pollIntervalMs);
  pollTimer = setInterval(pollOnce, interval);
}

export function stopPolling(): void {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

export function restartPolling(): void {
  startPolling();
}
