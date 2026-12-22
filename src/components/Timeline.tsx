import { useEffect, useRef, useState, type CSSProperties } from 'react'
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
 * 事记：中轴随滚动向下绘制（scroll-drawn center spine）。
 * 数据按年份降序渲染，越靠后的时间越靠上。
 */
export default function Timeline() {
  const rootRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [progress, setProgress] = useState(0)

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
      style={{ '--spine-progress': `${progress}%` } as CSSProperties}
    >
      <header className="timeline-intro">
        <h2 className="timeline-intro__line">{TIMELINE_INTRO}</h2>
      </header>
      <ol className="timeline-list">
        {TIMELINE_ENTRIES.map((entry, index) => (
          <TimelineItem key={`${entry.year}-${entry.date}`} entry={entry} index={index} />
        ))}
      </ol>
    </section>
  )
}
