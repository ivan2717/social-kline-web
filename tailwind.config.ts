import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'PingFang SC', 'Microsoft YaHei', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        // 沿用原型的金融终端色板
        ink: {
          900: '#0f0f0f',
          700: '#3a3a3a',
          500: '#6b6b6b',
          300: '#9a9a9a',
          100: '#e5e5e5',
        },
        bg: {
          DEFAULT: '#fafaf7',
          card: '#ffffff',
          muted: '#f3f1ea',
        },
        // 涨跌色（红涨绿跌，符合中国股市习惯，更直观表达"压力上升"）
        up: '#A32D2D',
        down: '#0F6E56',
        warn: '#BA7517',
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
      },
    },
  },
  plugins: [],
};

export default config;
