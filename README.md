# Social Kline Web 社会K线网站

社会K线（Social Kline）项目的前端网站。Next.js 15 + Tailwind + Recharts。

## 快速启动

```bash
npm install

# 1. 先生成 mock 数据（让前端能跑起来）
npm run mock-data

# 2. 启动开发服务器
npm run dev
```

打开 http://localhost:3000 看首页，http://localhost:3000/indicator/AIFEAR 看详情页。

## 项目结构

```
app/
├── layout.tsx                 # 根布局
├── globals.css                # 全局样式
├── page.tsx                   # 首页
└── indicator/[code]/page.tsx  # 指标详情页（动态路由）

components/
├── IndicatorCard.tsx          # 首页卡片
├── Sparkline.tsx              # 迷你走势图（纯 SVG，零依赖）
└── HistoryChart.tsx           # 详情页长走势图（Recharts，带事件标注）

lib/
├── types.ts                   # 类型定义（与 social-kline-data 对齐）
├── data.ts                    # 数据加载（本地/CDN 双模式）
├── format.ts                  # 数字/日期/涨跌格式化
└── analogies.ts               # 历史类比与事件标注（产品资产，手工维护）

public/data/                   # mock JSON 输出
scripts/generate-mock-data.mjs # mock 数据生成脚本
```

## 数据源切换

通过 `NEXT_PUBLIC_DATA_SOURCE` 环境变量：

```bash
# 默认：从 public/data/ 读本地 JSON（开发用）
NEXT_PUBLIC_DATA_SOURCE=local npm run dev

# 生产：从 jsDelivr CDN 读（连接到 social-kline-data 仓库）
NEXT_PUBLIC_DATA_SOURCE=cdn \
NEXT_PUBLIC_CDN_BASE=https://cdn.jsdelivr.net/gh/yourname/social-kline-data@main/data \
npm run build
```

CDN 模式下 fetch 配了 `revalidate: 3600`，每小时重新拉一次数据。

## 部署

最便捷的部署方式：

1. 把这个仓库推到 GitHub
2. 到 Vercel 导入仓库
3. 配置环境变量：
   - `NEXT_PUBLIC_DATA_SOURCE=cdn`
   - `NEXT_PUBLIC_CDN_BASE=https://cdn.jsdelivr.net/gh/<your-user>/social-kline-data@main/data`
4. 部署完成

数据采集仓库（social-kline-data）每周自动更新 → jsDelivr CDN 自动同步 → 前端 ISR 每小时重新验证 → 用户看到最新数据。整套链路无需服务器。

## 设计要点

### 首页是"截图传播单元"

每张卡片设计成可独立成立的视觉对象：指标全名+英文代码、大数字、涨跌、迷你走势、历史类比一行。鼓励用户截图发微博/即刻/X。

### 详情页是"信任建立漏斗"

从快到深：面包屑 → 大数字 → 关键统计 → 长走势图（带事件标注）→ 指标分解 → 历史类比 → 方法论。绝大多数人不会看完，但每一层都让"愿意停留多一秒"的人多一份信任。

### 涨跌色

红色=上升=压力增加（焦虑/紧张/冲突加剧），绿色=下降=缓和。沿用中国股市习惯，更直观传达"压力"语义。

### 历史类比是产品的灵魂

`lib/analogies.ts` 是手工维护的产品资产 —— 数据采集脚本只产出连续数字，但"现在和哪一年最像"必须由人来选。这是社会K线区别于普通数据网站的核心。

后续可以迁移到 CMS 或 markdown，但第一版直接写在代码里最快、最可控。

## 开发提示

- mock 数据用确定性种子生成，每次结果一致 —— 改了 `generate-mock-data.mjs` 后重新跑
- TypeScript 严格模式，加新指标记得同步 `types.ts` 和 `data.ts` 的 `filenameMap`
- 用 `font-variant-numeric: tabular-nums`（class `tabular`）让数字等宽对齐 —— 这是金融终端感的关键
- 卡片 hover 用 `hover:border-ink-300` 而非阴影，符合扁平设计

## 待办（按优先级）

- [ ] 移动端导航和卡片堆叠（当前 `sm:grid-cols-2` 会自动堆叠，但还可以更精细）
- [ ] OG image 自动生成（每个指标一张分享图）
- [ ] 订阅邮件（一周更新提醒）
- [ ] 更多指标：精英过剩、社会撕裂度、霸权周期
- [ ] 暗色模式（虽然金融终端通常是浅色，但夜间阅读需要）
