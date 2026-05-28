// 余额信息
export interface BalanceInfo {
  currency: string;
  totalBalance: number;
  grantedBalance: number;
  toppedUpBalance: number;
}

// 余额快照（时间序列数据点）
export interface BalanceSnapshot {
  timestamp: string; // ISO 8601
  totalBalance: number;
}

// Token 用量记录
export interface UsageRecord {
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO 8601
  tokensUsed: number;
  estimatedCost: number;
  model: string;
  balanceBefore: number;
  balanceAfter: number;
}

// 每日用量汇总
export interface DailyUsage {
  date: string; // YYYY-MM-DD
  totalTokens: number;
  totalCost: number;
  promptTokens: number;
  completionTokens: number;
}

// 每月用量汇总
export interface MonthlyUsage {
  month: string; // YYYY-MM
  totalTokens: number;
  totalCost: number;
}

// 应用设置
export interface AppSettings {
  apiKey: string;
  pollIntervalMs: number;
  lowBalanceThreshold: number;
  currency: string;
  minimizeToTray: boolean;
  launchAtStartup: boolean;
  theme: 'dark' | 'light' | 'system';
}

// 本地存储顶层结构
export interface StoreSchema {
  apiKey: string;
  currentBalance: BalanceInfo | null;
  balanceHistory: BalanceSnapshot[];
  usageHistory: UsageRecord[];
  dailyUsage: Record<string, DailyUsage>;
  monthlyUsage: Record<string, MonthlyUsage>;
  settings: AppSettings;
  lastPollTime: string | null;
  apiStatus: 'online' | 'offline' | 'error' | 'unconfigured';
  apiErrorMessage: string | null;
}

// API 状态信息
export interface ApiStatusInfo {
  status: StoreSchema['apiStatus'];
  message: string | null;
  lastPollTime: string | null;
}

// 日期范围
export interface DateRange {
  start: string;
  end: string;
}

// 图表数据点
export interface ChartDataPoint {
  date: string;
  value: number;
}
