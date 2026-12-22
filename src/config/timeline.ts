/**
 * 事记数据集中管理。
 * 顺序即显示顺序：按年份降序排列，最新的年份排在最上方（如 2026 在 2024 之上）。
 * 修改内容只需改这里，组件只负责渲染。
 */

/** 事记开场引言 */
export const TIMELINE_INTRO = '没有惊天动地的开篇，也没有写好的结局，只有一些普通的日子，被时间悄悄收好。' as const

export interface TimelineEntry {
  /** 年份，轴上的大标题 */
  year: string
  /** 具体日期，如 "2026.03" */
  date: string
  /** 事件标题 */
  title: string
  /** 正文，文字框预留 */
  body: string
  /** 图片地址；留空则显示图片占位框 */
  image?: string
  /** 图片说明，可选 */
  imageCaption?: string
}

export const TIMELINE_ENTRIES: readonly TimelineEntry[] = [
  {
    year: '2026',
    date: '2026.01',
    title: '新的开始',
    body: '在这里写下这一年的大事。文字框已预留，直接替换本段文案即可；下方图片框也会在填入 image 后自动显示真实图片。',
    image: '',
    imageCaption: '图片预留 · 建议 16:9',
  },
  {
    year: '2025',
    date: '2025.07',
    title: '一个重要节点',
    body: '描述这件事的经过与意义。可以是一段经历、一次转折，或任何值得被记住的时刻。',
    image: '',
    imageCaption: '图片预留 · 建议 16:9',
  },
  {
    year: '2024',
    date: '2024.09',
    title: '继续向前',
    body: '这一年的关键词、收获与成长。文字框和图片框均已为你预留好位置。',
    image: '',
    imageCaption: '图片预留 · 建议 16:9',
  },
  {
    year: '2023',
    date: '2023.06',
    title: '起点',
    body: '故事从哪里开始。把这里换成你的真实经历。',
    image: '',
    imageCaption: '图片预留 · 建议 16:9',
  },
] as const
