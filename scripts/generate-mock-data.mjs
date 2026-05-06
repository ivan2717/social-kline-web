/**
 * 生成开发模式用的 mock 数据
 * 模拟数据采集脚本的输出，让前端能立即跑起来
 *
 * 运行：node scripts/generate-mock-data.mjs
 */

import { writeFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'public', 'data');

mkdirSync(OUT_DIR, { recursive: true });

// 用确定性的伪随机数（基于种子），保证 mock 数据每次一致
function mulberry32(seed) {
  let t = seed;
  return () => {
    t = (t + 0x6D2B79F5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function generateHistory(seed, opts = {}) {
  const {
    baseLevel = 50,
    trendStrength = 20,
    seasonalAmp = 5,
    noiseAmp = 8,
    peakBoost = 35,
    peakStart = 0.92,
  } = opts;

  const rand = mulberry32(seed);
  const totalWeeks = 52 * 10; // 10 年周度数据
  const start = new Date();
  start.setUTCFullYear(start.getUTCFullYear() - 10);
  // 对齐到周一
  while (start.getUTCDay() !== 1) {
    start.setUTCDate(start.getUTCDate() + 1);
  }

  const history = [];
  for (let i = 0; i < totalWeeks; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i * 7);

    const trend = (i / totalWeeks) * trendStrength;
    const seasonal = Math.sin((i / 52) * 2 * Math.PI) * seasonalAmp;
    const noise = (rand() - 0.5) * noiseAmp;
    const peak =
      i > totalWeeks * peakStart
        ? ((i - totalWeeks * peakStart) / (totalWeeks * (1 - peakStart))) ** 2 *
          peakBoost
        : 0;

    let value = baseLevel + trend + seasonal + noise + peak;
    value = Math.max(0, Math.min(100, value));

    history.push({
      date: d.toISOString().slice(0, 10),
      value: Math.round(value * 10) / 10,
    });
  }
  return history;
}

function buildIndicator(spec) {
  const history = generateHistory(spec.seed, spec.opts);
  const last = history[history.length - 1].value;
  const prev = history[history.length - 2].value;
  const yearAgo = history[history.length - 53]?.value ?? prev;

  const change_1w = Math.round((last - prev) * 10) / 10;
  const change_1w_pct = prev === 0 ? 0 : Math.round(((last - prev) / prev) * 1000) / 10;
  const change_1y_pct = yearAgo === 0 ? 0 : Math.round(((last - yearAgo) / yearAgo) * 1000) / 10;

  const last52 = history.slice(-52).map(p => p.value);
  const high = Math.max(...last52);
  const low = Math.min(...last52);
  const avg = last52.reduce((a, b) => a + b, 0) / last52.length;

  // 警报：80分位以上 或 周变化绝对值 ≥ 10%
  const sorted = [...last52].sort((a, b) => a - b);
  const p80 = sorted[Math.floor(sorted.length * 0.8)];
  const alert = last >= p80 || Math.abs(change_1w_pct) >= 10;

  return {
    code: spec.code,
    name: spec.name,
    description: spec.description,
    unit: '0-100标准化',
    current: last,
    change_1w,
    change_1w_pct,
    change_1y_pct,
    high_52w: Math.round(high * 10) / 10,
    low_52w: Math.round(low * 10) / 10,
    avg_52w: Math.round(avg * 10) / 10,
    alert,
    history,
    components: spec.components,
    updated_at: new Date().toISOString(),
    methodology: spec.methodology,
  };
}

const SPECS = [
  {
    code: 'AIFEAR',
    name: 'AI失业焦虑',
    description: '公众对AI取代就业的焦虑程度',
    seed: 42,
    opts: { baseLevel: 25, trendStrength: 15, peakBoost: 50, peakStart: 0.88 },
    components: [
      { name: '搜索热度', weight: 0.4, value: 92.4, source: 'Google Trends' },
      { name: '媒体讨论量', weight: 0.35, value: 81.7, source: 'GDELT' },
      { name: '媒体负面情感', weight: 0.25, value: 85.1, source: 'GDELT Tone' },
    ],
    methodology:
      '搜索热度40% + 媒体讨论量35% + 媒体负面情感25%。基准期为前60%数据，z-score标准化后映射到0-100。',
  },
  {
    code: 'GCI',
    name: '全球冲突指数',
    description: '全球武装冲突的报道密度与烈度',
    seed: 123,
    opts: { baseLevel: 45, trendStrength: 10, seasonalAmp: 6, peakBoost: 25, peakStart: 0.75 },
    components: [
      { name: '冲突报道量', weight: 0.6, value: 71.2, source: 'GDELT' },
      { name: '报道负面情感', weight: 0.4, value: 65.8, source: 'GDELT Tone' },
    ],
    methodology:
      '冲突报道量60% + 报道负面情感40%。基准期为前60%数据，z-score标准化后映射到0-100。',
  },
  {
    code: 'USCN',
    name: '中美关系紧张度',
    description: '中美摩擦相关报道的密度与负面情感',
    seed: 7,
    opts: { baseLevel: 30, trendStrength: 25, peakBoost: 30, peakStart: 0.7 },
    components: [
      { name: '摩擦报道量', weight: 0.5, value: 68.4, source: 'GDELT' },
      { name: '报道负面情感', weight: 0.5, value: 72.1, source: 'GDELT Tone' },
    ],
    methodology: '摩擦报道量50% + 报道负面情感50%。GDELT 查询限定中美同时出现且包含贸易/台海/军事议题。',
  },
];

const FILE_MAP = { AIFEAR: 'ai-anxiety.json', GCI: 'global-conflict.json', USCN: 'us-china.json' };

const indicators = SPECS.map(buildIndicator);

for (const ind of indicators) {
  const filename = FILE_MAP[ind.code];
  writeFileSync(join(OUT_DIR, filename), JSON.stringify(ind, null, 2));
  console.log(`✓ ${filename} (current=${ind.current}, alert=${ind.alert})`);
}

const summary = {
  updated_at: new Date().toISOString(),
  indicators: indicators.map(d => ({
    code: d.code,
    name: d.name,
    current: d.current,
    change_1w: d.change_1w,
    change_1w_pct: d.change_1w_pct,
    alert: d.alert,
    sparkline: d.history.slice(-12).map(p => p.value),
  })),
  composite_pressure:
    Math.round((indicators.reduce((s, d) => s + d.current, 0) / indicators.length) * 10) / 10,
  alert_count: indicators.filter(d => d.alert).length,
};
writeFileSync(join(OUT_DIR, 'summary.json'), JSON.stringify(summary, null, 2));
console.log(`✓ summary.json (composite=${summary.composite_pressure}, alerts=${summary.alert_count})`);

console.log('\nMock 数据写入完成，npm run dev 即可看到效果');
