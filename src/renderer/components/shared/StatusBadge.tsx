import { AlertTriangle, Wifi, WifiOff } from 'lucide-react';
import type { StoreSchema } from '../../../shared/types';

interface Props {
  status: StoreSchema['apiStatus'];
}

export default function StatusBadge({ status }: Props) {
  if (status === 'online') {
    return (
      <div className="status-badge online">
        <Wifi size={13} />
        <span>在线</span>
      </div>
    );
  }

  if (status === 'offline') {
    return (
      <div className="status-badge">
        <WifiOff size={13} />
        <span>离线</span>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="status-badge error">
        <AlertTriangle size={13} />
        <span>异常</span>
      </div>
    );
  }

  return (
    <div className="status-badge pending">
      <AlertTriangle size={13} />
      <span>未配置</span>
    </div>
  );
}
