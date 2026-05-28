import { useState } from 'react';
import { Check, Download, Key, RefreshCw, Save, Trash2 } from 'lucide-react';
import { LOW_BALANCE_OPTIONS, POLL_INTERVAL_OPTIONS } from '../../lib/constants';
import { useSettings } from '../../hooks/useSettings';

export default function SettingsPage() {
  const { settings, maskedKey, apiStatus, loading, updateApiKey, updateSettings, checkNow, exportData, clearData } =
    useSettings();
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [saved, setSaved] = useState(false);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-300 border-t-transparent" />
      </div>
    );
  }

  const handleSaveKey = async () => {
    if (!apiKeyInput.trim()) return;
    await updateApiKey(apiKeyInput.trim());
    setApiKeyInput('');
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = async () => {
    const data = await exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deepseek-monitor-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3">
      <header>
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">Settings</p>
        <h1 className="mt-1 text-lg font-semibold text-neutral-100">偏好设置</h1>
      </header>

      <section className="space-y-3 rounded-lg border border-white/[0.08] bg-[#151819] p-4">
        <h2 className="flex items-center gap-2 text-sm font-medium text-neutral-200">
          <Key size={15} />
          API Key
        </h2>
        {maskedKey && (
          <div className="text-xs text-neutral-500">
            当前 <code className="rounded-md bg-[#101314] px-2 py-1 text-neutral-300">{maskedKey}</code>
          </div>
        )}
        <input
          type="password"
          value={apiKeyInput}
          onChange={(e) => setApiKeyInput(e.target.value)}
          placeholder="输入 DeepSeek API Key"
          className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#101314] px-3 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-emerald-400/50 focus:outline-none"
        />
        <button
          onClick={handleSaveKey}
          disabled={!apiKeyInput.trim()}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-400 text-sm font-medium text-neutral-950 transition-colors hover:bg-emerald-300 disabled:bg-[#101314] disabled:text-neutral-600"
        >
          {saved ? <Check size={15} /> : <Save size={15} />}
          {saved ? '已保存' : '保存 Key'}
        </button>
      </section>

      <section className="space-y-3 rounded-lg border border-white/[0.08] bg-[#151819] p-4">
        <h2 className="text-sm font-medium text-neutral-200">余额检查</h2>
        <div className="grid grid-cols-3 gap-2">
          {POLL_INTERVAL_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => updateSettings({ pollIntervalMs: opt.value })}
              className={`h-8 rounded-md border text-xs transition-colors ${
                settings.pollIntervalMs === opt.value
                  ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                  : 'border-white/[0.08] bg-[#101314] text-neutral-500 hover:text-neutral-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-lg border border-white/[0.08] bg-[#151819] p-4">
        <h2 className="text-sm font-medium text-neutral-200">低余额提醒</h2>
        <div className="grid grid-cols-5 gap-2">
          {LOW_BALANCE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => updateSettings({ lowBalanceThreshold: opt.value })}
              className={`h-8 rounded-md border text-xs transition-colors ${
                settings.lowBalanceThreshold === opt.value
                  ? 'border-amber-300/30 bg-amber-300/10 text-amber-300'
                  : 'border-white/[0.08] bg-[#101314] text-neutral-500 hover:text-neutral-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-lg border border-white/[0.08] bg-[#151819] p-4">
        <h2 className="text-sm font-medium text-neutral-200">数据</h2>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={checkNow}
            className="flex h-10 items-center justify-center rounded-lg bg-[#101314] text-neutral-300 transition-colors hover:bg-white/[0.06]"
            title="立即检查"
          >
            <RefreshCw size={16} />
          </button>
          <button
            onClick={handleExport}
            className="flex h-10 items-center justify-center rounded-lg bg-[#101314] text-neutral-300 transition-colors hover:bg-white/[0.06]"
            title="导出数据"
          >
            <Download size={16} />
          </button>
          <button
            onClick={() => {
              if (confirm('确定要清除所有历史数据吗？此操作不可撤销。')) clearData();
            }}
            className="flex h-10 items-center justify-center rounded-lg bg-[#101314] text-neutral-300 transition-colors hover:bg-red-500/12 hover:text-red-300"
            title="清除数据"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </section>

      <div className="px-1 text-xs text-neutral-600">
        API 状态: {apiStatus.status} · 最后检查:{' '}
        {apiStatus.lastPollTime ? new Date(apiStatus.lastPollTime).toLocaleString() : '从未'}
      </div>
    </div>
  );
}
