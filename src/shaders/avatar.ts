/** 头像交互着色器：透镜、色散、点击涟漪、环境呼吸 */

export const AVATAR_VERTEX = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`

export const AVATAR_FRAGMENT = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform vec2  uMouse;
uniform float uHover;
uniform float uClick;
uniform float uTime;
uniform float uMotion;

void main() {
  vec2 uv = vUv;
  vec2 toMouse = uv - uMouse;
  float dist = length(toMouse);
  vec2 dir = toMouse / max(dist, 0.0001);

  // 透镜：鼠标附近轻微放大
  float lens = exp(-dist * dist * 15.0) * uHover * 0.055;
  uv -= dir * lens;

  // 环境呼吸流动
  float t = uTime * 0.6;
  vec2 drift = vec2(sin(t + uv.y * 7.0), cos(t * 0.8 + uv.x * 7.0));
  uv += drift * (0.0016 * uMotion + 0.0005);

  // 点击涟漪
  float ripple = sin(dist * 26.0 - uTime * 7.0) * exp(-dist * 5.0) * uClick * 0.014;
  uv += dir * ripple;

  // 色散：RGB 通道按鼠标方向轻微错位
  vec2 ca = (uMouse - 0.5) * 0.012 * uHover;
  float r = texture2D(uTexture, clamp(uv + ca, 0.0, 1.0)).r;
  float g = texture2D(uTexture, clamp(uv, 0.0, 1.0)).g;
  float b = texture2D(uTexture, clamp(uv - ca, 0.0, 1.0)).b;
  vec3 col = vec3(r, g, b);

  // 鼠标附近高光
  col += exp(-dist * dist * 24.0) * uHover * 0.10;

  // 轻微暗角
  float vig = 1.0 - smoothstep(0.35, 0.78, length(uv - 0.5));
  col *= mix(0.90, 1.0, vig);

  gl_FragColor = vec4(col, 1.0);
}
`
