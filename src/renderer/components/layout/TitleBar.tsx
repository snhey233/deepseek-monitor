import { Minus, X } from 'lucide-react';

export default function TitleBar() {
  return (
    <div className="titlebar-drag app-titlebar">
      <div className="app-brand">
        <div className="app-brand-mark">D</div>
        <span className="app-brand-text">DeepSeek Monitor</span>
      </div>
      <div className="titlebar-no-drag window-actions">
        <button
          className="window-action"
          onClick={() => window.electronAPI.minimizeWindow()}
          title="最小化"
        >
          <Minus size={14} />
        </button>
        <button
          className="window-action danger"
          onClick={() => window.electronAPI.closeWindow()}
          title="关闭"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
