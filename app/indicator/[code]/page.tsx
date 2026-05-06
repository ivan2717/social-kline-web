/**
 * 指标详情页 —— 支持任意指标 code
 */

import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getIndicator } from '@/lib/data';
import { ANALOGIES, EVENT_MARKERS, NARRATIVES } from '@/lib/analogies';
import HistoryChart from '@/components/HistoryChart';
import { formatChange, formatPct, getChangeColor } from '@/lib/format';

export const revalidate = 3600;

// SSG: 预先生成所有指标的页面
export function generateStaticParams() {
  return [{ code: 'AIFEAR' }, { code: 'GCI' }, { code: 'USCN' }];
}

const COLOR_MAP: Record<string, { stroke: string; fill: string; bg: string; text: string }> = {
  AIFEAR: { stroke: '#A32D2D', fill: '#FCEBEB', bg: 'bg-up/10', text: 'text-up' },
  GCI: { stroke: '#BA7517', fill: '#FAEEDA', bg: 'bg-warn/10', text: 'text-warn' },
  USCN: { stroke: '#A32D2D', fill: '#FCEBEB', bg: 'bg-up/10', text: 'text-up' },
};

interface PageProps {
  params: Promise<{ code: string }>;
}

export default async function IndicatorPage({ params }: PageProps) {
  const { code } = await params;
  const upperCode = code.toUpperCase();

  let data;
  try {
    data = await getIndicator(upperCode);
  } catch {
    notFound();
  }

  const colors = COLOR_MAP[upperCode] || COLOR_MAP.AIFEAR;
  const analogies = ANALOGIES[upperCode] || [];
  const events = EVENT_MARKERS[upperCode] || [];
  const narrative = NARRATIVES[upperCode];

  return (
    <main className="max-w-3xl mx-auto px-4 py-6">
      {/* 面包屑 */}
      <nav className="flex items-center gap-2 text-xs text-ink-300 mb-4">
        <Link href="/" className="hover:text-ink-700">社会K线</Link>
        <span>›</span>
        <span className="text-ink-700">{data.name}</span>
      </nav>

      {/* 头部：标题 + 大数字 */}
      <div className="flex justify-between items-start gap-4 mb-5 flex-wrap">
        <div className="flex-1 min-w-[240px]">
          <div className="flex items-center gap-2.5 mb-1 flex-wrap">
            <h1 className="text-2xl font-medium tracking-tight">{data.name}</h1>
            <span className="font-mono text-xs text-ink-500 bg-bg-muted px-2 py-0.5 rounded">
              {data.code}
            </span>
            {data.alert && (
              <span className={`${colors.bg} ${colors.text} text-[10px] px-2 py-0.5 rounded-md font-medium`}>
                警报
              </span>
            )}
          </div>
          <p className="text-sm text-ink-500 leading-relaxed">
            {data.description} · {data.unit} · 周度更新
          </p>
        </div>
        <div className="text-right tabular">
          <div className="text-4xl font-medium tracking-tighter leading-none">
            {data.current.toFixed(1)}
          </div>
          <div className={`text-sm font-medium mt-1 ${getChangeColor(data.change_1w)}`}>
            {formatChange(data.change_1w, data.change_1w_pct)} 本周
          </div>
        </div>
      </div>

      {/* 关键统计 4 格 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-bg-muted rounded-md p-3 mb-5">
        <Stat label="历史最高" value={data.high_52w.toFixed(1)} sub="52周内" />
        <Stat label="历史最低" value={data.low_52w.toFixed(1)} sub="52周内" />
        <Stat label="52周均值" value={data.avg_52w.toFixed(1)} sub="基线" />
        <Stat
          label="同比"
          value={formatPct(data.change_1y_pct)}
          sub="vs 一年前"
          highlight={data.change_1y_pct > 0}
        />
      </div>

      {/* 长走势图 */}
      <section className="mb-6">
        <div className="flex justify-between items-baseline mb-2">
          <h2 className="text-sm font-medium">十年走势 · 关键事件标注</h2>
        </div>
        <div className="bg-bg-card border border-ink-100 rounded-lg p-4">
          <HistoryChart
            data={data.history}
            events={events}
            color={colors.stroke}
            fillColor={colors.fill}
          />
        </div>
      </section>

      {/* 指标分解 */}
      {data.components && data.components.length > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-medium mb-2">指标分解</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {data.components.map(c => {
              const hasValue = typeof c.value === 'number' && Number.isFinite(c.value);
              return (
                <div key={c.name} className="bg-bg-muted rounded-md p-3">
                  <div className="text-[11px] text-ink-300 mb-1">
                    {c.name} · {(c.weight * 100).toFixed(0)}%
                  </div>
                  <div className="text-lg font-medium tabular mb-1.5">
                    {hasValue ? (c.value as number).toFixed(1) : '—'}
                  </div>
                  <div className="h-1 bg-bg-card rounded-sm overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: hasValue ? `${Math.min(100, c.value as number)}%` : '0%',
                        backgroundColor: colors.stroke,
                      }}
                    />
                  </div>
                  <div className="text-[10px] text-ink-300 mt-1.5">{c.source}</div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 历史类比 */}
      <section className="mb-6">
        <div className="bg-bg-card border border-ink-100 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-medium">历史类比</span>
          </div>
          {narrative && (
            <p className="text-[13px] text-ink-700 leading-relaxed mb-3">
              {narrative}
            </p>
          )}
          <div className="flex flex-col gap-2">
            {analogies.map(a => (
              <div
                key={a.era}
                className={
                  a.highlight
                    ? `flex items-center gap-3 p-2.5 ${colors.bg} rounded-md border border-up/30`
                    : 'flex items-center gap-3 p-2.5 bg-bg-muted rounded-md'
                }
              >
                <span
                  className={`font-mono text-xs min-w-[60px] ${a.highlight ? colors.text + ' font-medium' : 'text-ink-300'}`}
                >
                  {a.era}
                </span>
                <span
                  className={`text-[13px] flex-1 ${a.highlight ? 'font-medium' : ''}`}
                >
                  {a.event}
                </span>
                <span className={`text-[11px] ${a.highlight ? colors.text : 'text-ink-300'}`}>
                  {a.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 方法论 */}
      <section className="mb-6">
        <div className="bg-bg-muted rounded-lg p-4">
          <h3 className="text-sm font-medium mb-2">方法论</h3>
          <p className="text-[13px] text-ink-700 leading-relaxed">{data.methodology}</p>
        </div>
      </section>

      <p className="text-[11px] text-ink-300 text-center mt-6">
        实验性产品 · 数据仅供研究参考 · 不构成任何决策建议
      </p>
    </main>
  );
}

function Stat({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <div className="text-[11px] text-ink-300">{label}</div>
      <div className={`text-base font-medium tabular mt-0.5 ${highlight ? 'text-up' : ''}`}>
        {value}
      </div>
      {sub && <div className="text-[11px] text-ink-300">{sub}</div>}
    </div>
  );
}
