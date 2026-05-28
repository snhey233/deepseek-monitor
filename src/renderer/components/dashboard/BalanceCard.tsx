import { ArrowUpRight, Wallet } from 'lucide-react';
import { formatCurrency } from '../../lib/format';
import type { BalanceInfo } from '../../../shared/types';

interface Props {
  balance: BalanceInfo | null;
}

export default function BalanceCard({ balance }: Props) {
  if (!balance) {
    return (
      <section className="panel balance-panel">
        <div className="label-row">
          <Wallet size={15} />
          <span>账户余额</span>
        </div>
        <p className="subtle-text">还没有获取到余额数据</p>
      </section>
    );
  }

  return (
    <section className="panel balance-panel">
      <div className="panel-row">
        <div className="label-row">
          <Wallet size={15} />
          <span>账户余额</span>
        </div>
        <div className="pill">
          <span>DeepSeek</span>
          <ArrowUpRight size={12} />
        </div>
      </div>

      <div className="balance-value">{formatCurrency(balance.totalBalance)}</div>
      <div className="subtle-text">当前可用余额</div>

      <div className="mini-grid">
        <div className="mini-cell">
          <div className="mini-label">充值</div>
          <div className="mini-value">{formatCurrency(balance.toppedUpBalance)}</div>
        </div>
        <div className="mini-cell">
          <div className="mini-label">赠送</div>
          <div className="mini-value">{formatCurrency(balance.grantedBalance)}</div>
        </div>
      </div>
    </section>
  );
}
