import { useEffect, useRef } from 'react'
import { PET_SAYINGS } from '../config/pet'

/** 看板小猫：瞳孔跟随鼠标，点击随机说话 */
export default function Pet() {
  const petRef = useRef<SVGSVGElement>(null)
  const pupilRef = useRef<SVGGElement>(null)
  const sayRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    const pet = petRef.current
    const pupil = pupilRef.current
    if (!pet || !pupil) return

    const onMove = (event: MouseEvent) => {
      const rect = pet.getBoundingClientRect()
      const dx = Math.max(-2.6, Math.min(2.6, ((event.clientX - (rect.left + rect.width / 2)) / rect.width) * 5))
      const dy = Math.max(-2.6, Math.min(2.6, ((event.clientY - (rect.top + rect.height / 2)) / rect.height) * 5))
      pupil.style.transform = `translate(${dx}px, ${dy}px)`
    }

    document.addEventListener('mousemove', onMove)
    return () => {
      document.removeEventListener('mousemove', onMove)
      window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleClick = () => {
    const pet = petRef.current
    const say = sayRef.current
    if (!pet || !say) return

    pet.style.transform = 'translateY(-11px)'
    window.setTimeout(() => { pet.style.transform = '' }, 170)

    say.textContent = PET_SAYINGS[Math.floor(Math.random() * PET_SAYINGS.length)]
    say.classList.add('show')
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => say.classList.remove('show'), 1900)
  }

  return (
    <>
      <div className="pet-say" ref={sayRef} aria-live="polite" />
      <svg
        className="pet"
        ref={petRef}
        onClick={handleClick}
        viewBox="0 0 120 120"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="看板小猫"
      >
        <defs>
          <linearGradient id="fur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FCEDD9" />
            <stop offset="1" stopColor="#E9CBA6" />
          </linearGradient>
        </defs>
        <g className="pet-body">
          <path className="pet-tail" d="M79 88 C100 90 104 67 91 59" fill="none" stroke="#E6C39E" strokeWidth="11" strokeLinecap="round" />
          <path d="M91 59 C89 57 87 57 85 58" fill="none" stroke="#F6E3CE" strokeWidth="9" strokeLinecap="round" />
          <path d="M42 90 C39 68 47 57 60 57 C73 57 81 68 78 90 C78 96 70 99 60 99 C50 99 42 96 42 90 Z" fill="url(#fur)" />
          <path d="M51 63 C53 59 67 59 69 63 C73 75 68 87 60 89 C52 87 47 75 51 63 Z" fill="#FFFAF2" opacity=".85" />
          <path d="M35 29 Q34 10 51 21 Q44 27 35 29 Z" fill="#EFCDA9" />
          <path d="M85 29 Q86 10 69 21 Q76 27 85 29 Z" fill="#EFCDA9" />
          <path d="M38 26 Q38 15 48 22 Q43 26 38 26 Z" fill="#F3B9B7" />
          <path d="M82 26 Q82 15 72 22 Q77 26 82 26 Z" fill="#F3B9B7" />
          <ellipse cx="60" cy="44" rx="28" ry="25" fill="url(#fur)" />
          <path d="M56 24 L60 29 L64 24" fill="none" stroke="#DDB68E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="40" cy="53" rx="5.5" ry="3.2" fill="#F2B7B5" opacity=".55" />
          <ellipse cx="80" cy="53" rx="5.5" ry="3.2" fill="#F2B7B5" opacity=".55" />
          <g className="pet-eye">
            <ellipse cx="49" cy="44" rx="6.2" ry="8" fill="#4A3B32" />
            <ellipse cx="71" cy="44" rx="6.2" ry="8" fill="#4A3B32" />
            <g className="pet-pupil" ref={pupilRef}>
              <circle cx="47" cy="41" r="2.6" fill="#fff" />
              <circle cx="69" cy="41" r="2.6" fill="#fff" />
              <circle cx="51.5" cy="47" r="1.1" fill="#fff" opacity=".8" />
              <circle cx="73.5" cy="47" r="1.1" fill="#fff" opacity=".8" />
            </g>
          </g>
          <path d="M56.5 54 Q60 53 63.5 54 Q61.5 58 60 58 Q58.5 58 56.5 54 Z" fill="#E79A9A" />
          <path d="M60 58 L60 60.5 M60 60.5 Q55.5 65 51.5 60.5 M60 60.5 Q64.5 65 68.5 60.5" fill="none" stroke="#967963" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M29 49 L43 51 M29 55 L43 55 M91 49 L77 51 M91 55 L77 55" fill="none" stroke="#D9C1A6" strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="50.5" cy="95" rx="7.5" ry="4.8" fill="#FFF8EF" />
          <ellipse cx="69.5" cy="95" rx="7.5" ry="4.8" fill="#FFF8EF" />
        </g>
      </svg>
    </>
  )
}
