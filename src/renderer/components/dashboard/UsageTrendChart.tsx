import { useEffect, useMemo, useState } from 'react';
import ReactEChartsCore from 'echarts-for-react/lib/core';
import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { BalanceSnapshot } from '../../../shared/types';
import { CHART_COLORS } from '../../lib/constants';

echarts.use([LineChart, GridComponent, TooltipComponent, CanvasRenderer]);

export default function UsageTrendChart() {
  const [history, setHistory] = useState<BalanceSnapshot[]>([]);

  useEffect(() => {
    window.electronAPI.getBalanceHistory(30).then(setHistory);
    const unsubscribe = window.electronAPI.onBalanceUpdated(() => {
      window.electronAPI.getBalanceHistory(30).then(setHistory);
    });
    return unsubscribe;
  }, []);

  const displayHistory = useMemo(() => history.slice(-12), [history]);

  if (displayHistory.length < 2) {
    return (
      <section className="panel trend-panel">
        <div className="panel-row">
          <h3 className="label-row">余额趋势</h3>
          <span className="mini-label">30 天</span>
        </div>
        <div className="empty-trend">
          记录还不够，稍后生成趋势
        </div>
      </section>
    );
  }

  const option = {
    backgroundColor: 'transparent',
    grid: { left: 0, right: 0, top: 8, bottom: 0, containLabel: false },
    xAxis: {
      type: 'category',
      data: displayHistory.map((h) => h.timestamp.slice(5, 10)),
      boundaryGap: false,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { show: false },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { show: false },
      splitLine: { show: false },
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#111414',
      borderColor: '#2a2f2f',
      borderWidth: 1,
      padding: [8, 10],
      textStyle: { color: '#e5e5e5', fontSize: 12 },
      formatter: (params: { data: number; axisValue: string }[]) => {
        const p = params[0];
        return `${p.axisValue}<br/>余额 <b>¥${p.data.toFixed(2)}</b>`;
      },
    },
    series: [
      {
        type: 'line',
        data: displayHistory.map((h) => h.totalBalance),
        smooth: true,
        symbol: 'none',
        lineStyle: { color: CHART_COLORS.primary, width: 2.5 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(52, 211, 153, 0.18)' },
            { offset: 1, color: 'rgba(52, 211, 153, 0.02)' },
          ]),
        },
      },
    ],
  };

  return (
    <section className="panel trend-panel">
      <div className="panel-row">
        <h3 className="label-row">余额趋势</h3>
        <span className="mini-label">最近 30 天</span>
      </div>
      <div className="trend-frame">
        <ReactEChartsCore echarts={echarts} option={option} style={{ height: 78 }} notMerge />
      </div>
    </section>
  );
}
