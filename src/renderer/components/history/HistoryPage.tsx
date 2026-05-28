import { useState } from 'react';
import { useUsageHistory } from '../../hooks/useUsageHistory';
import LoadingSpinner from '../shared/LoadingSpinner';
import UsageTable from './UsageTable';

export default function HistoryPage() {
  const { records, loading } = useUsageHistory();
  const [filter, setFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  const filteredRecords = (() => {
    switch (filter) {
      case 'today':
        return records.filter((r) => r.date === todayStr);
      case 'week': {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        return records.filter((r) => r.date >= weekAgo);
      }
      case 'month': {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        return records.filter((r) => r.date >= monthAgo);
      }
      default:
        return records;
    }
  })();

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <header>
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">History</p>
        <h1 className="mt-1 text-lg font-semibold text-neutral-100">用量记录</h1>
      </header>

      <div className="grid grid-cols-4 gap-1 rounded-lg border border-white/[0.08] bg-[#151819] p-1">
        {([
          ['all', '全部'],
          ['today', '今日'],
          ['week', '7天'],
          ['month', '30天'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`h-8 rounded-md text-xs transition-colors ${
              filter === key ? 'bg-white/[0.08] text-neutral-100' : 'text-neutral-500 hover:text-neutral-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filteredRecords.length === 0 ? (
        <div className="rounded-lg border border-white/[0.08] bg-[#151819] p-8 text-center text-sm text-neutral-500">
          暂无用量记录
        </div>
      ) : (
        <UsageTable records={filteredRecords} />
      )}
    </div>
  );
}
