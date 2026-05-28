import { CalendarDays } from 'lucide-react';
import { formatCurrency, formatTokens } from '../../lib/format';
import type { MonthlyUsage } from '../../../shared/types';

interface Props {
  monthlyUsage: MonthlyUsage[];
}

export default function MonthlyUsageCard({ monthlyUsage }: Props) {
  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthData = monthlyUsage.find((m) => m.month === thisMonth);

  return (
    <section className="panel metric-card">
      <div className="metric-head">
        <span>本月</span>
        <CalendarDays size={14} className="text-violet-300" />
      </div>
      {monthData ? (
        <>
          <div className="metric-value">{formatTokens(monthData.totalTokens)}</div>
          <div className="metric-note">{formatCurrency(monthData.totalCost)}</div>
        </>
      ) : (
        <>
          <div className="metric-value">0</div>
          <div className="metric-note">暂无消耗</div>
        </>
      )}
    </section>
  );
}
