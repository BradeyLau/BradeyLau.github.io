import { useEffect, useRef } from 'react'

/** 自定义鼠标光环：仅在精确指针设备上启用，跟随鼠标并高亮可交互元素 */
export default function CursorRing() {
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const ring = ringRef.current
    if (!ring) return

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let started = false
    let raf = 0

    const onMove = (event: MouseEvent) => {
      targetX = event.clientX
      targetY = event.clientY
      if (!started) {
        currentX = targetX
        currentY = targetY
        started = true
        ring.classList.add('on')
      }
    }

    const onOver = (event: MouseEvent) => {
      const target = event.target as Element | null
      const interactive = target?.closest('a, button, .pet, .avatar-stage')
      ring.classList.toggle('hover', Boolean(interactive))
    }

    const onLeave = () => ring.classList.remove('on')
    const onEnter = () => { if (started) ring.classList.add('on') }

    const follow = () => {
      currentX += (targetX - currentX) * 0.18
      currentY += (targetY - currentY) * 0.18
      ring.style.transform = `translate(-50%, -50%) translate(${currentX}px, ${currentY}px)`
      raf = requestAnimationFrame(follow)
    }
    raf = requestAnimationFrame(follow)

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseover', onOver)
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseenter', onEnter)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseenter', onEnter)
    }
  }, [])

  return <div className="cursor-ring" ref={ringRef} aria-hidden="true" />
}
