import { useEffect, useState } from 'react'
import type { ThemeMode } from '../config/site'

const QUERY = '(prefers-color-scheme: dark)'

/** 跟随系统明暗主题，返回对应的主题标识 */
export function useColorScheme(): ThemeMode {
  const [mode, setMode] = useState<ThemeMode>(() =>
    typeof window !== 'undefined' && window.matchMedia(QUERY).matches ? 'dark' : 'light',
  )

  useEffect(() => {
    const media = window.matchMedia(QUERY)
    const onChange = (event: MediaQueryListEvent) =>
      setMode(event.matches ? 'dark' : 'light')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return mode
}
