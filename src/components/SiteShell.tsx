import type { ReactNode } from 'react'
import CursorRing from './CursorRing'
import DotGrid from './DotGrid'
import Pet from './Pet'
import TopBar from './TopBar'
import { THEME_COLORS } from '../config/site'
import { useBackgroundMusic } from '../hooks/useBackgroundMusic'
import { useColorScheme } from '../hooks/useColorScheme'
import { useRevealOnScroll } from '../hooks/useRevealOnScroll'

interface SiteShellProps {
  /** 当前页面，供导航高亮与跨页链接使用 */
  page: 'home' | 'timeline'
  children: ReactNode
}

/**
 * 站点共享外壳：点阵背景、顶部导航、背景音乐、光标环、看板小猫与页脚。
 * 主页与事记页复用同一套视觉与交互，只替换中间的 main 内容。
 */
export default function SiteShell({ page, children }: SiteShellProps) {
  const mode = useColorScheme()
  const { audioRef, playing, toggle } = useBackgroundMusic()
  useRevealOnScroll()
  const palette = THEME_COLORS[mode]

  return (
    <>
      <div className="site-bg" aria-hidden="true">
        <DotGrid
          baseColor={palette.dotBase}
          activeColor={palette.dotActive}
          shape="circle"
          dotSize={4}
          gap={24}
          proximity={140}
          strength={1}
          bounce={0.6}
          tension={0.4}
          returnDuration={0.8}
          shockRadius={300}
          shockStrength={5}
          swell={0.9}
          stretch={0.5}
          glow={0.4}
          fade={0.35}
          opacity={0.85}
          intro
        />
      </div>

      <div className="site-content">
        <TopBar page={page} playing={playing} onToggleMusic={toggle} />
        {children}
        <audio ref={audioRef} id="bgm" loop preload="none" src={`${import.meta.env.BASE_URL}bgm.mp3`}>
          你的浏览器不支持音频播放。
        </audio>
        <footer>© BradeyLau</footer>
      </div>

      <CursorRing />
      <Pet />
    </>
  )
}
