/**
 * 迷你走势图 —— 给首页卡片用
 * 只显示形状和方向，不需要坐标轴
 */

interface SparklineProps {
  data: number[];
  color?: string;       // 描边色
  fillColor?: string;   // 填充色
  height?: number;
}

export default function Sparkline({
  data,
  color = '#A32D2D',
  fillColor = '#FCEBEB',
  height = 50,
}: SparklineProps) {
  if (data.length < 2) {
    return <div style={{ height }} className="text-ink-300 text-xs flex items-center">数据不足</div>;
  }

  const width = 280;
  const padding = 2;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - padding - ((v - min) / range) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(' ');

  // 填充区域：连接到底部
  const fillPoints = `${points} ${width},${height} 0,${height}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="w-full block"
      style={{ height }}
    >
      <polygon points={fillPoints} fill={fillColor} stroke="none" />
      <polyline
        points={points}
        stroke={color}
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
