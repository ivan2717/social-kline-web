/**
 * 格式化工具
 */

export function formatNumber(n: number, digits = 1): string {
  return n.toFixed(digits);
}

export function formatPct(n: number): string {
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(1)}%`;
}

export function formatChange(abs: number, pct: number): string {
  const arrow = abs > 0 ? '↑' : abs < 0 ? '↓' : '→';
  return `${arrow} ${Math.abs(abs).toFixed(1)} (${formatPct(pct)})`;
}

export function formatDate(iso: string): string {
  return iso.slice(0, 10);
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

/**
 * 涨跌色判定。我们的指标是"压力"型 ——
 * 上升=红色（紧张/焦虑加剧），下降=绿色（缓和）
 */
export function getChangeColor(change: number): string {
  if (change > 0) return 'text-up';
  if (change < 0) return 'text-down';
  return 'text-ink-500';
}

export function getChangeBg(change: number): string {
  if (change > 0) return 'bg-up/10';
  if (change < 0) return 'bg-down/10';
  return 'bg-ink-100';
}
