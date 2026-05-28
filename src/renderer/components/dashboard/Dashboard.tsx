import { RefreshCw } from 'lucide-react';
import { useBalance } from '../../hooks/useBalance';
import { useSettings } from '../../hooks/useSettings';
import { useUsageHistory } from '../../hooks/useUsageHistory';
import BalanceCard from './BalanceCard';
import MonthlyUsageCard from './MonthlyUsageCard';
import TodayUsageCard from './TodayUsageCard';
import UsageTrendChart from './UsageTrendChart';
import StatusBadge from '../shared/StatusBadge';
import LoadingSpinner from '../shared/LoadingSpinner';

export default function Dashboard() {
  const { balance, loading: balanceLoading } = useBalance();
  const { dailyUsage, monthlyUsage } = useUsageHistory();
  const { apiStatus, checkNow } = useSettings();

  if (balanceLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Monitor</p>
          <h1 className="page-title">账户概览</h1>
        </div>
        <div className="header-actions">
          <StatusBadge status={apiStatus.status} />
          <button
            onClick={checkNow}
            className="icon-button"
            title="立即刷新"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </header>

      <BalanceCard balance={balance} />

      <div className="metric-grid">
        <TodayUsageCard dailyUsage={dailyUsage} />
        <MonthlyUsageCard monthlyUsage={monthlyUsage} />
      </div>

      <UsageTrendChart />
    </div>
  );
}
