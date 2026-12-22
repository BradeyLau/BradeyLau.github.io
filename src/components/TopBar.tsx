import { LINKS, SITE } from '../config/site'
import { withSearch } from '../lib/navigation'

interface TopBarProps {
  page: 'home' | 'timeline'
  playing: boolean
  onToggleMusic: () => void
}

/** 顶部导航栏：品牌、页面链接、背景音乐开关 */
export default function TopBar({ page, playing, onToggleMusic }: TopBarProps) {
  const home = withSearch('index.html')
  const timeline = withSearch('timeline.html')
  const about = `${home}#about`
  const top = page === 'home' ? '#top' : `${home}#top`

  return (
    <nav className="topbar">
      <div className="topbar-inner">
        <a className="brand" href={top}>
          {SITE.name}<span>.</span>
        </a>
        <div className="topbar-right">
          <div className="nav-links">
            <a href={LINKS.github} target="_blank" rel="noopener">GitHub</a>
            <a href={LINKS.blog} target="_blank" rel="noopener">博客</a>
            <a href={about}>关于</a>
            <a href={timeline} className={page === 'timeline' ? 'is-active' : undefined}>事记</a>
          </div>
          <button
            className="sound-toggle"
            type="button"
            onClick={onToggleMusic}
            title={playing ? '暂停背景音乐' : '播放背景音乐'}
            aria-label={playing ? '暂停背景音乐' : '播放背景音乐'}
          >
            <svg className="ico-play" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>
            <svg className="ico-pause" viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
          </button>
        </div>
      </div>
    </nav>
  )
}
