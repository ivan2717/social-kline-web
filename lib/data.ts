/**
 * 数据加载层
 *
 * 开发模式：从 /public/data/*.json 读（前端项目自带的 mock 数据，方便开发）
 * 生产模式：从 jsDelivr CDN 读（数据采集仓库每周更新后自动同步）
 *
 * 用环境变量 NEXT_PUBLIC_DATA_SOURCE 切换：
 *   'local'  -> /data/xxx.json （走 public 目录）
 *   'cdn'    -> jsDelivr CDN
 *   未设置   -> 默认 local
 */

import type { IndicatorData, SummaryData } from './types';

const DATA_SOURCE = process.env.NEXT_PUBLIC_DATA_SOURCE || 'local';
const CDN_BASE = process.env.NEXT_PUBLIC_CDN_BASE ||
  'https://cdn.jsdelivr.net/gh/YOUR_USERNAME/social-kline-data@main/data';

function getDataUrl(filename: string): string {
  if (DATA_SOURCE === 'cdn') {
    return `${CDN_BASE}/${filename}`;
  }
  // 本地：从 public/data 读，构建到 /data/xxx.json
  // SSG 的 fetch 在 build time 跑，需要绝对 URL，所以读文件系统更可靠
  return `local:${filename}`;
}

/**
 * 通用 fetch，处理本地和远程两种情况
 * 在 build time 走文件系统，runtime 走 fetch
 */
async function loadData<T>(filename: string): Promise<T> {
  const url = getDataUrl(filename);

  if (url.startsWith('local:')) {
    // 服务端读文件
    const { readFile } = await import('fs/promises');
    const path = await import('path');
    const filePath = path.join(process.cwd(), 'public', 'data', filename);
    const content = await readFile(filePath, 'utf-8');
    return JSON.parse(content) as T;
  }

  // CDN fetch，每小时重新验证一次
  const res = await fetch(url, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${filename}: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function getSummary(): Promise<SummaryData> {
  return loadData<SummaryData>('summary.json');
}

export async function getIndicator(code: string): Promise<IndicatorData> {
  // 指标 code 到文件名的映射
  const filenameMap: Record<string, string> = {
    AIFEAR: 'ai-anxiety.json',
    GCI: 'global-conflict.json',
    USCN: 'us-china.json',
  };
  const filename = filenameMap[code];
  if (!filename) throw new Error(`Unknown indicator code: ${code}`);
  return loadData<IndicatorData>(filename);
}

export async function getAllIndicators(): Promise<IndicatorData[]> {
  const codes = ['AIFEAR', 'GCI', 'USCN'];
  return Promise.all(codes.map(getIndicator));
}
