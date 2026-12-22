import { useEffect, useRef, useState } from 'react'
import { createProgram, getUniforms } from '../lib/webgl'
import { AVATAR_VERTEX, AVATAR_FRAGMENT } from '../shaders/avatar'

const UNIFORMS = ['uMouse', 'uHover', 'uClick', 'uTime', 'uMotion'] as const

type InteractionState = {
  mouse: { x: number; y: number }
  targetMouse: { x: number; y: number }
  hover: number
  targetHover: number
  click: number
  time: number
}

const createInitialState = (): InteractionState => ({
  mouse: { x: 0.5, y: 0.5 },
  targetMouse: { x: 0.5, y: 0.5 },
  hover: 0,
  targetHover: 0,
  click: 0,
  time: 0,
})

/**
 * 头像交互层：静态 <img> 先显示，WebGL 首帧渲染成功后才淡入覆盖。
 * 任一环节失败（不支持 WebGL / 着色器编译失败 / 图片加载失败）都保持静态头像。
 */
export default function AvatarGL() {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return

    const gl = canvas.getContext('webgl', { alpha: false, antialias: true })
    if (!gl) return

    const program = createProgram(gl, AVATAR_VERTEX, AVATAR_FRAGMENT)
    if (!program) return

    const uniforms = getUniforms(gl, program, UNIFORMS)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const state = createInitialState()

    let disposed = false
    let raf = 0

    const buffer = gl.createBuffer()
    let texture: WebGLTexture | null = null
    if (buffer) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      )
      const position = gl.getAttribLocation(program, 'aPosition')
      gl.enableVertexAttribArray(position)
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    }

    const onMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect()
      state.targetMouse.x = (event.clientX - rect.left) / rect.width
      state.targetMouse.y = 1 - (event.clientY - rect.top) / rect.height
    }
    const onEnter = () => { state.targetHover = 1 }
    const onLeave = () => {
      state.targetHover = 0
      state.targetMouse = { x: 0.5, y: 0.5 }
    }
    const onClick = () => { state.click = 1 }

    const render = () => {
      if (disposed) return

      // 平滑逼近目标值
      state.mouse.x += (state.targetMouse.x - state.mouse.x) * 0.12
      state.mouse.y += (state.targetMouse.y - state.mouse.y) * 0.12
      state.hover += (state.targetHover - state.hover) * 0.09
      state.click *= 0.94
      if (state.click < 0.001) state.click = 0
      state.time += 0.016

      gl.useProgram(program)
      gl.uniform2f(uniforms.uMouse, state.mouse.x, state.mouse.y)
      gl.uniform1f(uniforms.uHover, state.hover)
      gl.uniform1f(uniforms.uClick, state.click)
      gl.uniform1f(uniforms.uTime, state.time)
      gl.uniform1f(uniforms.uMotion, reduceMotion ? 0 : 1)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      raf = requestAnimationFrame(render)
    }

    const setup = () => {
      if (disposed) return

      texture = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const size = Math.max(1, Math.round(stage.clientWidth * dpr))
      canvas.width = size
      canvas.height = size
      gl.viewport(0, 0, size, size)
      gl.useProgram(program)

      // 首帧成功后淡入
      gl.uniform2f(uniforms.uMouse, 0.5, 0.5)
      gl.uniform1f(uniforms.uHover, 0)
      gl.uniform1f(uniforms.uClick, 0)
      gl.uniform1f(uniforms.uTime, 0)
      gl.uniform1f(uniforms.uMotion, reduceMotion ? 0 : 1)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      setReady(true)
      raf = requestAnimationFrame(render)

      stage.addEventListener('pointermove', onMove)
      stage.addEventListener('pointerenter', onEnter)
      stage.addEventListener('pointerleave', onLeave)
      stage.addEventListener('pointerdown', onClick)
    }

    const image = new Image()
    image.src = `${import.meta.env.BASE_URL}avatar.jpg`
    if (image.complete && image.naturalWidth > 0) setup()
    else image.onload = setup

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerenter', onEnter)
      stage.removeEventListener('pointerleave', onLeave)
      stage.removeEventListener('pointerdown', onClick)
      image.onload = null
      if (buffer) gl.deleteBuffer(buffer)
      if (texture) gl.deleteTexture(texture)
      gl.deleteProgram(program)
    }
  }, [])

  return (
    <div className={`avatar-stage${failed ? ' is-failed' : ''}`} ref={stageRef}>
      <img
        src={`${import.meta.env.BASE_URL}avatar.jpg`}
        alt="avatar"
        onError={() => setFailed(true)}
      />
      <div className="fallback">B</div>
      <canvas className={`avatar-canvas${ready ? ' ready' : ''}`} ref={canvasRef} />
    </div>
  )
}
