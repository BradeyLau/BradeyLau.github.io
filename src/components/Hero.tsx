import AvatarGL from './AvatarGL'
import { SITE } from '../config/site'

/** 首屏：交互头像 + 姓名 + 一句话标签 */
export default function Hero() {
  return (
    <header className="hero" id="top">
      <AvatarGL />
      <h1>{SITE.fullName}</h1>
      <div className="tag">{SITE.tagline}</div>
    </header>
  )
}
