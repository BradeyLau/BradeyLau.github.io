/**
 * 站点级配置：文案、链接、主题色集中管理。
 * 修改个人信息时只需改这里，不必翻组件。
 */

export const SITE = {
  name: 'Bradey',
  fullName: 'BradeyLau',
  description: 'BradeyLau 的个人主页',
  tagline: '衣带渐宽终不悔，为伊消得人憔悴',
} as const

export const LINKS = {
  github: 'https://github.com/BradeyLau',
  blog: 'https://548248664.xyz',
} as const

/** WebGL 特效使用的颜色，按明暗主题区分 */
export const THEME_COLORS = {
  light: {
    dotBase: '#d2d2d7',
    dotActive: '#0071e3',
    borderA: '#0071e3',
    borderB: '#7d5cf0',
  },
  dark: {
    dotBase: '#2c2c2e',
    dotActive: '#2997ff',
    borderA: '#2997ff',
    borderB: '#5e5ce6',
  },
} as const

export type ThemeMode = keyof typeof THEME_COLORS
