import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { TIMELINE_ENTRIES, TIMELINE_INTRO, type TimelineEntry } from '../config/timeline'
import { useReducedMotion } from '../hooks/useReducedMotion'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** 单条事件：中轴上的圆点 + 左右交替的卡片 */
function TimelineItem({ entry, index }: { entry: TimelineEntry; index: number }) {
  const side = index % 2 === 0 ? 'left' : 'right'
  const hasImage = Boolean(entry.image)

  return (
    <li className={`timeline-item timeline-item--${side}`}>
      <span className="timeline-dot" aria-hidden="true" />
      <article className="timeline-card">
        <div className="timeline-card__meta">
          <span className="timeline-card__year">{entry.year}</span>
          <span className="timeline-card__date">{entry.date}</span>
        </div>
        <h3 className="timeline-card__title">{entry.title}</h3>
        <p className="timeline-card__body">{entry.body}</p>
        {hasImage ? (
          <figure className="timeline-card__media">
            <img src={entry.image} alt={entry.imageCaption ?? entry.title} loading="lazy" />
            {entry.imageCaption && <figcaption>{entry.imageCaption}</figcaption>}
          </figure>
        ) : (
          <div className="timeline-card__media timeline-card__media--placeholder" role="img" aria-label="图片预留位置">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" ry="2" />
              <circle cx="8.5" cy="9" r="1.5" />
              <path d="M21 16l-5-5-6 6-3-3-4 4" />
            </svg>
            <span>图片预留</span>
          </div>
        )}
      </article>
    </li>
  )
}

/**
 * 生成像手绘一样贯穿列表的 S 形中轴。
 * 每个事件圆点落在曲线的一个“波峰/波谷”上：偶数项偏左、奇数项偏右，
 * 相邻圆点之间用三次贝塞尔平滑过渡，整体形成一条连绵的 S，而不是逐段回到中线。
 */
function buildSpinePath(
  width: number,
  height: number,
  points: number[],
  amplitude: number,
  narrow: boolean,
): string {
  if (!width || !height || points.length === 0) return ''
  const centerX = narrow ? 8 : width / 2

  // 宽屏时圆点左右交替；窄屏时中轴固定在左侧 8px。
  const nodeX = (index: number) =>
    narrow ? centerX : centerX + (index % 2 === 0 ? -amplitude : amplitude)

  const firstX = nodeX(0)
  // 顶部留一小段向左的起笔，模仿手绘 S 的开头。
  const startX = narrow ? centerX : firstX - 18
  let path = `M ${startX} 0`

  let prevX = startX
  let prevY = 0

  for (let i = 0; i < points.length; i += 1) {
    const y = points[i]
    const x = nodeX(i)
    const dy = y - prevY
    const controlX1 = i === 0 ? startX : prevX
    const controlX2 = x
    path += ` C ${controlX1} ${prevY + dy * 0.55}, ${controlX2} ${y - dy * 0.55}, ${x} ${y}`
    prevX = x
    prevY = y
  }

  // 末尾继续半个波，再收一小段水平笔锋。
  const tailX = nodeX(points.length)
  const dy = height - prevY
  path += ` C ${prevX} ${prevY + dy * 0.55}, ${tailX} ${height - dy * 0.55}, ${tailX} ${height}`
  if (!narrow) {
    const endX = tailX + (tailX > centerX ? 18 : -18)
    path += ` L ${endX} ${height}`
  }

  return path
}

/**
 * 事记：手绘感 S 形中轴随滚动向下绘制（scroll-drawn S spine）。
 * 圆点落在 S 的波峰/波谷上，卡片安静地待在两侧，不额外连线。
 * 数据按年份降序渲染，越靠后的时间越靠上。
 */
export default function Timeline() {
  const rootRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const reduced = useReducedMotion()
  const [progress, setProgress] = useState(0)
  const [spine, setSpine] = useState({ width: 0, height: 0, path: '', amplitude: 0 })

  // 列表尺寸或内容变化后，重新测量节点位置并重建曲线
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return

    const measure = () => {
      const { width, height } = list.getBoundingClientRect()
      const items = Array.from(list.querySelectorAll<HTMLElement>('.timeline-item'))
      // 圆点中心相对列表顶部的 y：top 6px + 高 14px / 2 = 13px
      const points = items.map((item) => item.offsetTop + 13)
      // 与 CSS 媒体查询断点保持一致（视口 <=720px 时中轴靠左）
      const narrow = window.innerWidth <= 720
      const amplitude = narrow ? 6 : Math.min(width * 0.32, 260)
      setSpine({
        width,
        height,
        amplitude,
        path: buildSpinePath(width, height, points, amplitude, narrow),
      })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    // 减少动态效果：直接显示完整中轴与全部卡片，不绑定滚动计算
    if (reduced) {
      setProgress(100)
      el.querySelectorAll('.timeline-item').forEach((item) => item.classList.add('in'))
      return
    }

    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      const rect = el.getBoundingClientRect()
      // 顶部到达视口 75% 处开始绘制，底部到达视口 25% 处绘制完成
      const scrolled = vh * 0.75 - rect.top
      const total = rect.height + vh * 0.5
      setProgress(clamp(scrolled / total, 0, 1) * 100)
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    // 卡片进入视口时淡入，圆点随之点亮
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.15 },
    )
    el.querySelectorAll('.timeline-item').forEach((item) => observer.observe(item))

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [reduced])

  return (
    <section
      id="timeline"
      className="timeline reveal"
      ref={rootRef}
    >
      <header className="timeline-intro">
        <h2 className="timeline-intro__line">{TIMELINE_INTRO}</h2>
      </header>
      <ol
        className="timeline-list"
        ref={listRef}
        style={{ '--spine-amplitude': `${spine.amplitude}px` } as CSSProperties}
      >
        {spine.path && (
          <svg
            className="timeline-spine"
            viewBox={`0 0 ${spine.width} ${spine.height}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="spine-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" />
                <stop offset="100%" stopColor="var(--ring)" />
              </linearGradient>
            </defs>
            <path className="timeline-spine__track" d={spine.path} />
            <path
              className="timeline-spine__draw"
              d={spine.path}
              pathLength={100}
              style={{ strokeDashoffset: `${100 - progress}` } as CSSProperties}
            />
          </svg>
        )}
        {TIMELINE_ENTRIES.map((entry, index) => (
          <TimelineItem key={`${entry.year}-${entry.date}`} entry={entry} index={index} />
        ))}
      </ol>
    </section>
  )
}
