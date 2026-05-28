import { useState, useEffect, useCallback } from 'react';
import type { UsageRecord, DailyUsage, MonthlyUsage, DateRange } from '../../shared/types';

export function useUsageHistory() {
  const [records, setRecords] = useState<UsageRecord[]>([]);
  const [dailyUsage, setDailyUsage] = useState<DailyUsage[]>([]);
  const [monthlyUsage, setMonthlyUsage] = useState<MonthlyUsage[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [recs, daily, monthly] = await Promise.all([
        window.electronAPI.getUsageHistory(),
        window.electronAPI.getDailyUsage(),
        window.electronAPI.getMonthlyUsage(),
      ]);
      setRecords(recs);
      setDailyUsage(daily);
      setMonthlyUsage(monthly);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const unsubscribe = window.electronAPI.onBalanceUpdated(() => {
      fetchAll();
    });
    return unsubscribe;
  }, [fetchAll]);

  const fetchByRange = useCallback(async (range: DateRange) => {
    const data = await window.electronAPI.getUsageHistory(range);
    setRecords(data);
  }, []);

  return { records, dailyUsage, monthlyUsage, loading, fetchByRange, refetch: fetchAll };
}
