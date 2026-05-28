import { Zap } from 'lucide-react';
import { formatCurrency, formatTokens } from '../../lib/format';
import type { DailyUsage } from '../../../shared/types';

interface Props {
  dailyUsage: DailyUsage[];
}

export default function TodayUsageCard({ dailyUsage }: Props) {
  const today = new Date().toISOString().slice(0, 10);
  const todayData = dailyUsage.find((d) => d.date === today);

  return (
    <section className="panel metric-card">
      <div className="metric-head">
        <span>今日</span>
        <Zap size={14} className="text-sky-300" />
      </div>
      {todayData ? (
        <>
          <div className="metric-value">{formatTokens(todayData.totalTokens)}</div>
          <div className="metric-note">{formatCurrency(todayData.totalCost)}</div>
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
