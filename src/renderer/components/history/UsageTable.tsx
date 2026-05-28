import { ArrowRight } from 'lucide-react';
import { formatCurrency, formatDateTime, formatTokens } from '../../lib/format';
import type { UsageRecord } from '../../../shared/types';

interface Props {
  records: UsageRecord[];
}

export default function UsageTable({ records }: Props) {
  return (
    <div className="space-y-2.5">
      {records.map((r, i) => (
        <article key={i} className="rounded-lg border border-white/[0.08] bg-[#151819] p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-medium text-neutral-100">{formatTokens(r.tokensUsed)} tokens</div>
              <div className="mt-1 text-[11px] text-neutral-500">{formatDateTime(r.timestamp)}</div>
            </div>
            <div className="text-right text-sm font-medium text-sky-300">{formatCurrency(r.estimatedCost)}</div>
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-md bg-[#101314] px-3 py-2 text-xs text-neutral-500">
            <span>{formatCurrency(r.balanceBefore)}</span>
            <ArrowRight size={13} />
            <span className="text-neutral-300">{formatCurrency(r.balanceAfter)}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
