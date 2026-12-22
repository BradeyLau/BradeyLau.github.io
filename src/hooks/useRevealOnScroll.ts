import { useEffect } from 'react'

/** 为所有 .reveal 元素绑定滚动入场观察器，挂载时启用，卸载时清理 */
export function useRevealOnScroll(): void {
  useEffect(() => {
    document.documentElement.classList.add('js')

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12 },
    )

    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])
}
