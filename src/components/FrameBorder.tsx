import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cssColorToRgb } from '../lib/color'
import { createProgram, getUniforms } from '../lib/webgl'
import type { RGB } from '../lib/webgl'
import { FRAME_BORDER_VERTEX, FRAME_BORDER_FRAGMENT, FRAME_BORDER_UNIFORMS } from '../shaders/frameBorder'
import './FrameBorder.css'

export interface FrameBorderProps {
  id?: string
  children?: ReactNode
  colors?: [string, string]
  backgroundColor?: string
  radius?: number
  lineWidth?: number
  inset?: number
  glow?: number
  glowWidth?: number
  noise?: number
  noiseScale?: number
  flowSpeed?: number
  pulseSpeed?: number
  idlePulses?: number
  idleSpeed?: number
  idleStrength?: number
  intensity?: number
  opacity?: number
  grain?: number
  interactive?: boolean
  intro?: boolean
  paused?: boolean
  dpr?: number
  width?: string | number
  height?: string | number
  className?: string
  style?: CSSProperties
}

type Pulse = { x: number; y: number; start: number }

const FALLBACK_A: RGB = [0.32, 0.15, 1.0]
const FALLBACK_B: RGB = [1.0, 0.62, 0.99]

/** 边框流光容器：WebGL2 绘制流动边框，内容作为子元素叠加其上 */
export default function FrameBorder({
  id,
  children,
  colors = ['#5227FF', '#FF9FFC'],
  backgroundColor = 'transparent',
  radius = 16,
  lineWidth = 1,
  inset = 0,
  glow = 0.5,
  glowWidth = 110,
  noise = 0.6,
  noiseScale = 3,
  flowSpeed = 1,
  pulseSpeed = 1,
  idlePulses = 3,
  idleSpeed = 1,
  idleStrength = 1,
  intensity = 1,
  opacity = 1,
  grain = 0,
  interactive = true,
  intro = true,
  paused = false,
  dpr,
  width = '100%',
  height = '100%',
  className = '',
  style,
}: FrameBorderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pulseRef = useRef<Pulse | null>(null)
  const hoverRef = useRef(0)
  const targetHoverRef = useRef(0)
  const [generation, setGeneration] = useState(0)
  const reduced = useReducedMotion()

  const settings = {
    colors, backgroundColor, radius, lineWidth, inset, glow, glowWidth,
    noise, noiseScale, flowSpeed, pulseSpeed, idlePulses, idleSpeed,
    idleStrength, intensity, opacity, grain, interactive, intro, paused, dpr,
  }
  const settingsRef = useRef(settings)
  settingsRef.current = settings

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    })
    if (!gl) return

    const program = createProgram(gl, FRAME_BORDER_VERTEX, FRAME_BORDER_FRAGMENT)
    if (!program) return

    const uniforms = getUniforms(gl, program, FRAME_BORDER_UNIFORMS)
    const vao = gl.createVertexArray()

    const state = {
      width: 1, height: 1, ratio: 1,
      grow: 0, growing: false,
      colorA: FALLBACK_A,
      colorB: FALLBACK_B,
      colorKey: '',
    }
    let raf = 0
    let start = 0
    let visible = true
    let alive = true

    const resize = () => {
      const s = settingsRef.current
      const w = Math.max(1, root.clientWidth)
      const h = Math.max(1, root.clientHeight)
      const ratio = Math.min(s.dpr || window.devicePixelRatio || 1, 2)
      const pw = Math.max(1, Math.round(w * ratio))
      const ph = Math.max(1, Math.round(h * ratio))
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw
        canvas.height = ph
      }
      Object.assign(state, { width: w, height: h, ratio })
    }

    const syncColors = () => {
      const s = settingsRef.current
      const key = s.colors.join('|')
      if (key === state.colorKey) return
      state.colorKey = key
      state.colorA = cssColorToRgb(s.colors[0], FALLBACK_A)
      state.colorB = cssColorToRgb(s.colors[1], FALLBACK_B)
    }

    const render = (now: number) => {
      const s = settingsRef.current
      syncColors()
      const t = (now - start) / 1000
      hoverRef.current += (targetHoverRef.current - hoverRef.current) * 0.12

      if (state.growing) {
        state.grow = Math.min(1, state.grow + 0.018)
        if (state.grow >= 1) state.growing = false
      }

      const pulseAge = pulseRef.current ? (now - pulseRef.current.start) / 1000 / Math.max(0.2, s.pulseSpeed) : 99

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(program)
      gl.bindVertexArray(vao)

      gl.uniform2f(uniforms.uRes, canvas.width, canvas.height)
      gl.uniform1f(uniforms.uTime, reduced ? 0 : t)
      gl.uniform3f(uniforms.uColorA, state.colorA[0], state.colorA[1], state.colorA[2])
      gl.uniform3f(uniforms.uColorB, state.colorB[0], state.colorB[1], state.colorB[2])
      gl.uniform1f(uniforms.uRadius, (s.radius + s.inset) * state.ratio)
      gl.uniform1f(uniforms.uLineWidth, s.lineWidth * state.ratio)
      gl.uniform1f(uniforms.uGlow, s.glow)
      gl.uniform1f(uniforms.uGlowWidth, s.glowWidth * state.ratio)
      gl.uniform1f(uniforms.uNoise, s.noise)
      gl.uniform1f(uniforms.uNoiseScale, s.noiseScale)
      gl.uniform1f(uniforms.uFlowSpeed, s.flowSpeed)
      gl.uniform1f(uniforms.uIdleStrength, reduced ? 0 : s.idleStrength * Math.min(1, s.idlePulses / 3) * s.idleSpeed)
      gl.uniform1f(uniforms.uIntensity, s.intensity)
      gl.uniform1f(uniforms.uOpacity, s.opacity)
      gl.uniform1f(uniforms.uGrain, s.grain)
      gl.uniform1f(uniforms.uGrow, state.grow)
      gl.uniform1f(uniforms.uHover, hoverRef.current)

      if (pulseRef.current) {
        gl.uniform2f(uniforms.uPulse, pulseRef.current.x * state.ratio, (state.height - pulseRef.current.y) * state.ratio)
      } else {
        gl.uniform2f(uniforms.uPulse, 0, 0)
      }
      gl.uniform1f(uniforms.uPulseAge, pulseAge)

      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.bindVertexArray(null)
    }

    const frame = (now: number) => {
      raf = 0
      if (!alive || !visible || document.hidden || settingsRef.current.paused) return
      if (!start) start = now
      render(now)
      raf = requestAnimationFrame(frame)
    }

    const wake = () => {
      if (!raf && alive && visible && !document.hidden && !settingsRef.current.paused) {
        raf = requestAnimationFrame(frame)
      }
    }

    const locate = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect()
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        inside:
          event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom,
      }
    }

    const onMove = (event: PointerEvent) => {
      if (!settingsRef.current.interactive) return
      targetHoverRef.current = locate(event).inside ? 1 : 0
      wake()
    }
    const onDown = (event: PointerEvent) => {
      const s = settingsRef.current
      if (!s.interactive || event.button !== 0 || reduced) return
      const spot = locate(event)
      if (!spot.inside) return
      pulseRef.current = { x: spot.x, y: spot.y, start: performance.now() }
      wake()
    }
    const onLeave = () => { targetHoverRef.current = 0; wake() }
    const onVisibility = () => { if (!document.hidden) { start = 0; wake() } }
    const onLost = (event: Event) => {
      event.preventDefault()
      alive = false
      cancelAnimationFrame(raf)
      raf = 0
    }
    const onRestored = () => setGeneration((value) => value + 1)

    const resizeObserver = new ResizeObserver(() => {
      resize()
      if (!start) start = performance.now()
      wake()
    })
    resizeObserver.observe(root)

    const intersectionObserver = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting)
      if (visible) wake()
    })
    intersectionObserver.observe(root)

    window.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerdown', onDown)
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVisibility)
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', onRestored)

    resize()
    state.grow = settingsRef.current.intro && !reduced ? 0 : 1
    state.growing = state.grow < 1
    start = performance.now()
    wake()

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      window.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerdown', onDown)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
    }
  }, [generation, reduced])

  return (
    <div
      ref={rootRef}
      id={id}
      className={`frame-border${className ? ` ${className}` : ''}`}
      style={{ width, height, backgroundColor, ...style }}
    >
      <canvas ref={canvasRef} className="frame-border__canvas" aria-hidden="true" />
      <div className="frame-border__content">{children}</div>
    </div>
  )
}
