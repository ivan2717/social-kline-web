/**
 * 首页 —— 社会K线主仪表盘
 * SSG + 每小时重新验证
 */

import { getSummary, getAllIndicators } from '@/lib/data';
import IndicatorCard from '@/components/IndicatorCard';
import { ANALOGIES } from '@/lib/analogies';
import { formatDateTime } from '@/lib/format';

// 每小时重新构建一次首页
export const revalidate = 3600;

const COLOR_VARIANTS: Record<string, 'red' | 'amber' | 'purple' | 'pink'> = {
  AIFEAR: 'red',
  GCI: 'amber',
  USCN: 'red',
};

export default async function HomePage() {
  let summary;
  let indicators;
  try {
    [summary, indicators] = await Promise.all([getSummary(), getAllIndicators()]);
  } catch (err) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-up/10 border border-up/30 rounded-lg p-4 text-sm">
          <strong className="text-up">数据加载失败</strong>
          <p className="mt-1 text-ink-700">
            首次启动需要先运行数据采集脚本生成 JSON 文件，或配置 NEXT_PUBLIC_DATA_SOURCE=cdn 从 CDN 读取。
          </p>
          <p className="mt-2 font-mono text-xs text-ink-500">
            {err instanceof Error ? err.message : String(err)}
          </p>
        </div>
      </main>
    );
  }

  // 用代码索引，方便取每个指标的描述和类比
  const byCode = Object.fromEntries(indicators.map(i => [i.code, i]));

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <header className="mb-8">
        <div className="flex items-baseline justify-between mb-1">
          <div className="flex items-baseline gap-3">
            <h1 className="text-2xl font-medium tracking-tight">社会K线</h1>
            <span className="text-xs text-ink-300">
              Social Kline · 文明的仪表盘
            </span>
          </div>
          <span className="text-xs text-ink-300 font-mono">
            {formatDateTime(summary.updated_at)}
          </span>
        </div>
        <p className="text-sm text-ink-700 leading-relaxed">
          追踪人类社会的连续信号，从冲突烈度到精英过剩，每周更新。每个指标都附历史类比 ——
          看看现在和哪一年最像。
        </p>
      </header>

      {/* 概览数据条 */}
      <div className="grid grid-cols-3 gap-4 bg-bg-muted rounded-md p-3 mb-5">
        <Stat label="综合社会压力" value={summary.composite_pressure.toFixed(1)} />
        <Stat label="追踪指标" value={summary.indicators.length.toString()} suffix="个" />
        <Stat
          label="本周警报"
          value={summary.alert_count.toString()}
          suffix="个"
          alertValue={summary.alert_count > 0}
        />
      </div>

      {/* 指标卡片网格 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {summary.indicators.map(s => {
          const detail = byCode[s.code];
          if (!detail) return null;
          // 取最新历史类比作为卡片底部那行
          const analogies = ANALOGIES[s.code] || [];
          const latestAnalogy = analogies.find(a => a.highlight);
          const prevAnalogy = analogies[analogies.length - 2];
          // 用倒数第二条作为对比锚点
          const analogyText = prevAnalogy
            ? `${s.current > 70 ? '逼近' : '类似'} ${prevAnalogy.era} ${prevAnalogy.event.split(' · ')[0]}`
            : undefined;

          return (
            <IndicatorCard
              key={s.code}
              code={s.code}
              name={s.name}
              current={s.current}
              change_1w={s.change_1w}
              change_1w_pct={s.change_1w_pct}
              alert={s.alert}
              sparkline={s.sparkline}
              description={detail.description}
              analogy={analogyText}
              colorVariant={COLOR_VARIANTS[s.code] || 'red'}
            />
          );
        })}
      </div>

      {/* Footer */}
      <div className="mt-8 bg-bg-muted rounded-md px-4 py-3 flex justify-between items-center flex-wrap gap-3">
        <p className="text-xs text-ink-500 leading-relaxed">
          <span className="text-ink-300">下周更新：</span>新增"霸权周期指数"，基于莫德尔斯基理论
        </p>
        <a
          href="#methodology"
          className="text-xs text-ink-500 hover:text-ink-900 underline-offset-2 hover:underline"
        >
          查看方法论 →
        </a>
      </div>

      <p className="text-[11px] text-ink-300 text-center mt-4">
        数据来源：GDELT · Google Trends · 各国统计局 · 实验性产品，仅供研究参考
      </p>
    </main>
  );
}

function Stat({
  label,
  value,
  suffix,
  alertValue,
}: {
  label: string;
  value: string;
  suffix?: string;
  alertValue?: boolean;
}) {
  return (
    <div>
      <div className="text-[11px] text-ink-300 mb-0.5">{label}</div>
      <div className="flex items-baseline gap-1.5 tabular">
        <span
          className={`text-xl font-medium ${alertValue ? 'text-up' : 'text-ink-900'}`}
        >
          {value}
        </span>
        {suffix && <span className="text-xs text-ink-300">{suffix}</span>}
      </div>
    </div>
  );
}
