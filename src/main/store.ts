import { app } from 'electron';
import fs from 'fs';
import path from 'path';
import type { StoreSchema } from '../shared/types';

const defaults: StoreSchema = {
  apiKey: '',
  currentBalance: null,
  balanceHistory: [],
  usageHistory: [],
  dailyUsage: {},
  monthlyUsage: {},
  settings: {
    apiKey: '',
    pollIntervalMs: 300000,
    lowBalanceThreshold: 10,
    currency: 'CNY',
    minimizeToTray: true,
    launchAtStartup: false,
    theme: 'dark' as const,
  },
  lastPollTime: null,
  apiStatus: 'unconfigured' as const,
  apiErrorMessage: null,
};

class Store {
  private data: StoreSchema;
  private filePath: string;

  constructor() {
    const userDataPath = app.getPath('userData');
    this.filePath = path.join(userDataPath, 'deepseek-monitor-data.json');
    this.data = this.load();
  }

  private load(): StoreSchema {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        return { ...defaults, ...JSON.parse(raw) };
      }
    } catch {
      // ignore
    }
    return { ...defaults };
  }

  private save(): void {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch {
      // ignore write errors
    }
  }

  get<K extends keyof StoreSchema>(key: K): StoreSchema[K] {
    return this.data[key];
  }

  set<K extends keyof StoreSchema>(key: K, value: StoreSchema[K]): void {
    this.data[key] = value;
    this.save();
  }
}

const store = new Store();
export default store;
