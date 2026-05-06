/**
 * 首页指标卡片 —— 这是产品的"一图传播"基本单元
 * 设计目标：截图友好、信息密度高、单卡可独立传播
 */

import Link from 'next/link';
import Sparkline from './Sparkline';
import { formatChange, getChangeColor } from '@/lib/format';

interface Props {
  code: string;
  name: string;
  current: number;
  change_1w: number;
  change_1w_pct: number;
  alert: boolean;
  sparkline: number[];
  description?: string;        // "GDELT事件流·烈度加权" 这种小字
  analogy?: string;            // "已超越ChatGPT发布时(2023)峰值"
  // 视觉色板
  colorVariant?: 'red' | 'amber' | 'purple' | 'pink';
}

const COLOR_MAP = {
  red:    { stroke: '#A32D2D', fill: '#FCEBEB' },
  amber:  { stroke: '#BA7517', fill: '#FAEEDA' },
  purple: { stroke: '#534AB7', fill: '#EEEDFE' },
  pink:   { stroke: '#993556', fill: '#FBEAF0' },
};

export default function IndicatorCard({
  code,
  name,
  current,
  change_1w,
  change_1w_pct,
  alert,
  sparkline,
  description,
  analogy,
  colorVariant = 'red',
}: Props) {
  const colors = COLOR_MAP[colorVariant];
  const changeColor = getChangeColor(change_1w);

  return (
    <Link
      href={`/indicator/${code}`}
      className="block bg-bg-card border border-ink-100 rounded-lg p-4 hover:border-ink-300 transition-colors relative"
    >
      {alert && (
        <span className="absolute top-3 right-3 bg-up/10 text-up text-[10px] px-2 py-0.5 rounded-md font-medium">
          警报
        </span>
      )}

      <div className="flex items-baseline gap-2 mb-0.5">
        <span className="text-sm font-medium text-ink-900">{name}</span>
        <span className="text-[11px] text-ink-300 font-mono">{code}</span>
      </div>

      {description && (
        <div className="text-[11px] text-ink-300 mb-3">{description}</div>
      )}

      <div className="flex items-baseline gap-2 mb-2 tabular">
        <span className="text-3xl font-medium tracking-tight text-ink-900">
          {current.toFixed(1)}
        </span>
        <span className={`text-sm font-medium ${changeColor}`}>
          {formatChange(change_1w, change_1w_pct)}
        </span>
      </div>

      <div className="mb-2">
        <Sparkline data={sparkline} color={colors.stroke} fillColor={colors.fill} />
      </div>

      {analogy && (
        <div className="border-t border-ink-100 pt-2 text-xs text-ink-500 leading-relaxed">
          <span className="text-ink-300">历史类比：</span>
          <span className="text-ink-900 font-medium">{analogy}</span>
        </div>
      )}
    </Link>
  );
}
