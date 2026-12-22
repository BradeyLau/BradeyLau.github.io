import type { RGB } from './webgl'

/**
 * 颜色转换工具。原项目里 DotGrid 用正则解析 hex、FrameBorder 用 canvas 解析任意 CSS 色，
 * 这里把两种能力合并：hex 走快速路径，其余交给 canvas 2D 上下文。
 */

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

/** 解析 #rgb / #rrggbb 为 0..1 的 RGB 三元组 */
export function hexToRgb(color: string): RGB | null {
  const match = HEX_PATTERN.exec(color.trim())
  if (!match) return null

  const hex = match[1].length === 3
    ? match[1].replace(/./g, (digit) => digit + digit)
    : match[1]

  return [
    parseInt(hex.slice(0, 2), 16) / 255,
    parseInt(hex.slice(2, 4), 16) / 255,
    parseInt(hex.slice(4, 6), 16) / 255,
  ]
}

/** 解析任意 CSS 颜色（含 rgb/hsl/命名色）为 0..1 的 RGB 三元组 */
export function cssColorToRgb(color: string, fallback: RGB): RGB {
  const hex = hexToRgb(color)
  if (hex) return hex

  const context = document.createElement('canvas').getContext('2d')
  if (!context) return fallback

  context.fillStyle = '#000'
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}
