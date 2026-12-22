import FrameBorder from './FrameBorder'
import { THEME_COLORS, type ThemeMode } from '../config/site'
import { ABOUT_PARAGRAPHS, ABOUT_QUOTE } from '../config/content'

interface AboutSectionProps {
  mode: ThemeMode
}

/** 关于区：带流光边框的卡片 */
export default function AboutSection({ mode }: AboutSectionProps) {
  const colors = THEME_COLORS[mode]

  return (
    <FrameBorder
      id="about"
      className="reveal about-frame"
      colors={[colors.borderA, colors.borderB]}
      backgroundColor="var(--card)"
      radius={24}
      lineWidth={1.4}
      glow={0.55}
      glowWidth={120}
      noise={0.6}
      noiseScale={3}
      flowSpeed={1}
    >
      <h2>关于</h2>
      <div className="quote">{ABOUT_QUOTE}</div>
      {ABOUT_PARAGRAPHS.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </FrameBorder>
  )
}
