'use client';

/**
 * 详情页长走势图 —— 用 Recharts 做可交互
 * 关键功能：事件标注（ReferenceLine）、悬停显示具体值、平滑曲线
 */

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { DataPoint, EventMarker } from '@/lib/types';

interface Props {
  data: DataPoint[];
  events?: EventMarker[];
  color?: string;
  fillColor?: string;
  height?: number;
}

export default function HistoryChart({
  data,
  events = [],
  color = '#A32D2D',
  fillColor = '#FCEBEB',
  height = 280,
}: Props) {
  // 构造图表数据。Recharts 要求每个点是对象
  const chartData = data.map(d => ({
    date: d.date,
    value: d.value,
  }));

  // 把日期格式化成更紧凑的形式
  const formatTick = (s: string) => {
    if (typeof s !== 'string') return s;
    return s.slice(0, 7); // YYYY-MM
  };

  // 只在年份变化时显示 X 轴标签
  const xTicks: string[] = [];
  let lastYear = '';
  for (const d of chartData) {
    const year = d.date.slice(0, 4);
    if (year !== lastYear) {
      xTicks.push(d.date);
      lastYear = year;
    }
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 8 }}>
          <defs>
            <linearGradient id={`fill-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e5e5e5" strokeDasharray="2 3" vertical={false} />
          <XAxis
            dataKey="date"
            ticks={xTicks}
            tickFormatter={formatTick}
            tick={{ fontSize: 11, fill: '#9a9a9a' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tick={{ fontSize: 11, fill: '#9a9a9a' }}
            axisLine={false}
            tickLine={false}
            width={32}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '0.5px solid #e5e5e5',
              borderRadius: 8,
              fontSize: 12,
              padding: '6px 10px',
            }}
            labelStyle={{ color: '#9a9a9a', fontSize: 11, marginBottom: 4 }}
            formatter={(v: number) => [v.toFixed(1), '指数']}
          />
          {events.map(e => (
            <ReferenceLine
              key={e.date}
              x={e.date}
              stroke="#9a9a9a"
              strokeDasharray="3 3"
              label={{
                value: e.label,
                position: 'top',
                fill: '#3a3a3a',
                fontSize: 10,
              }}
            />
          ))}
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            fill={`url(#fill-${color})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
