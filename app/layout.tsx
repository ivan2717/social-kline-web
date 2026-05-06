import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '社会K线 · Social Kline',
  description: '追踪人类社会的连续信号 —— 从冲突烈度到精英过剩，每周更新',
  openGraph: {
    title: '社会K线 · Social Kline',
    description: '文明的仪表盘',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
