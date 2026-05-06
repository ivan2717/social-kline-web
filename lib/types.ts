// 这些类型必须和 social-kline-data 项目的 src/types.ts 保持一致

export interface DataPoint {
  date: string;
  value: number;
  raw?: number;
}

export interface Component {
  name: string;
  weight: number;
  value: number | null;
  source: string;
}

export interface IndicatorData {
  code: string;
  name: string;
  description: string;
  unit: string;
  current: number;
  change_1w: number;
  change_1w_pct: number;
  change_1y_pct: number;
  high_52w: number;
  low_52w: number;
  avg_52w: number;
  alert: boolean;
  history: DataPoint[];
  components?: Component[];
  updated_at: string;
  methodology: string;
}

export interface SummaryData {
  updated_at: string;
  indicators: Array<{
    code: string;
    name: string;
    current: number;
    change_1w: number;
    change_1w_pct: number;
    alert: boolean;
    sparkline: number[];
  }>;
  composite_pressure: number;
  alert_count: number;
}

// 历史类比 —— 详情页用，目前是手工维护
export interface HistoricalAnalogy {
  era: string;       // 例如 '1810s'
  event: string;     // 例如 '卢德运动 · 织布工捣毁纺织机'
  tag: string;       // 例如 '机械化'
  highlight?: boolean;
}

// 关键事件标注 —— 长走势图上画竖线用
export interface EventMarker {
  date: string;      // 'YYYY-MM-DD'
  label: string;
}
