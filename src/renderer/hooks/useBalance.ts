import { useState, useEffect, useCallback } from 'react';
import type { BalanceInfo } from '../../shared/types';

export function useBalance() {
  const [balance, setBalance] = useState<BalanceInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchBalance = useCallback(async () => {
    try {
      const data = await window.electronAPI.getBalance();
      setBalance(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBalance();
    const unsubscribe = window.electronAPI.onBalanceUpdated((data) => {
      setBalance(data);
      setLoading(false);
    });
    return unsubscribe;
  }, [fetchBalance]);

  return { balance, loading, refetch: fetchBalance };
}
