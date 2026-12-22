import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 背景音乐控制。
 * 重构要点：不再自动播放（浏览器策略会拦截且打扰用户），改为用户主动开启；
 * 播放状态同步到 body 类名，供均衡器动画使用。
 */
export function useBackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    document.body.classList.toggle('music-playing', playing)
    return () => document.body.classList.remove('music-playing')
  }, [playing])

  const toggle = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused) {
      audio.volume = 0.5
      void audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    } else {
      audio.pause()
      setPlaying(false)
    }
  }, [])

  return { audioRef, playing, toggle }
}
