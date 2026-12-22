/** 数学与缓动工具：集中原项目里散落的插值函数 */

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

/** 五次平滑插值，t 自动钳制到 0..1 */
export const smootherstep = (t: number): number => {
  const x = clamp(t, 0, 1)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

/** 回弹缓出，用于入场动画 */
export const backOut = (t: number): number => {
  const overshoot = 1.9
  const x = t - 1
  return 1 + x * x * ((overshoot + 1) * x + overshoot)
}
