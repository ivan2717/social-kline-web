/**
 * 历史类比与关键事件 —— 这是产品的核心资产
 *
 * 数据采集脚本只产出连续的数字时间序列，
 * 但"历史叙事"必须由人来选和写。这是社会K线区别于普通数据网站的灵魂。
 *
 * 后续可以考虑迁移到 CMS 或 markdown 文件，但第一版直接写在代码里最快。
 */

import type { HistoricalAnalogy, EventMarker } from './types';

// 每个指标的历史类比（详情页用）
export const ANALOGIES: Record<string, HistoricalAnalogy[]> = {
  AIFEAR: [
    { era: '1810s', event: '卢德运动 · 织布工捣毁纺织机', tag: '机械化' },
    { era: '1930s', event: '大萧条 · "技术性失业"概念诞生', tag: '凯恩斯' },
    { era: '1960s', event: '自动化恐慌 · 肯尼迪向国会汇报', tag: 'Cybernation' },
    { era: '2010s', event: 'Frey & Osborne 47%岗位威胁论', tag: '机器学习' },
    { era: '2026 ←', event: '生成式AI · 白领恐慌进入新阶段', tag: '当前', highlight: true },
  ],
  GCI: [
    { era: '1914', event: '一战爆发前夕 · 全球化破裂', tag: '帝国冲突' },
    { era: '1939', event: '二战开始 · 现代战争升级', tag: '总体战' },
    { era: '1962', event: '古巴导弹危机 · 冷战巅峰', tag: '核对峙' },
    { era: '1989', event: '冷战末期 · 局部冲突活跃', tag: '转型期' },
    { era: '2026 ←', event: '多极化时代 · 多线并行冲突', tag: '当前', highlight: true },
  ],
  USCN: [
    { era: '1972', event: '尼克松访华 · 关系正常化起点', tag: '破冰' },
    { era: '1989', event: '六四后制裁 · 第一次低谷', tag: '低谷' },
    { era: '2001', event: '入世 · 战略接触巅峰', tag: '蜜月期' },
    { era: '2018', event: '贸易战开打 · 战略竞争转向', tag: '转折点' },
    { era: '2026 ←', event: '科技与地缘双轨竞争', tag: '当前', highlight: true },
  ],
};

// 每个指标的关键事件（标注在长走势图上）
export const EVENT_MARKERS: Record<string, EventMarker[]> = {
  AIFEAR: [
    { date: '2016-03-15', label: 'AlphaGo' },
    { date: '2020-06-01', label: 'GPT-3发布' },
    { date: '2022-11-30', label: 'ChatGPT' },
    { date: '2024-05-13', label: 'GPT-4o' },
  ],
  GCI: [
    { date: '2022-02-24', label: '俄乌战争' },
    { date: '2023-10-07', label: '加沙冲突' },
  ],
  USCN: [
    { date: '2018-03-22', label: '贸易战' },
    { date: '2020-01-15', label: '第一阶段协议' },
    { date: '2022-08-02', label: 'Pelosi访台' },
    { date: '2023-02-04', label: '气球事件' },
  ],
};

// 简短的"指标导读" —— 在详情页方法论之上提供一段叙事
export const NARRATIVES: Record<string, string> = {
  AIFEAR:
    '人类对技术性失业的焦虑不是新事 —— 卢德运动、大萧条、1960年代自动化恐慌都曾让公众对机器取代人产生集体焦虑。生成式AI让这种焦虑从蓝领蔓延到白领，是2022年以来该指数持续走高的核心原因。',
  GCI:
    '本指数追踪全球冲突相关报道的密度与负面情感强度。它不直接衡量"伤亡数"，而是公众视野中的冲突存在感 —— 这往往是政策反应和社会情绪的更直接驱动。',
  USCN:
    '用GDELT追踪中美同时被提及、且涉及贸易/军事/地缘议题的全球新闻流。值越高代表媒体话语越紧张，但要注意：媒体注意力本身具有滞后性和放大效应，应与官方政策行为对照阅读。',
};
