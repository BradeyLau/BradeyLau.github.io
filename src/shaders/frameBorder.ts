/** 边框流光着色器：流动噪声、内发光、点击脉冲、胶片颗粒 */

export const FRAME_BORDER_VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`

export const FRAME_BORDER_FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uRadius;
uniform float uLineWidth;
uniform float uGlow;
uniform float uGlowWidth;
uniform float uNoise;
uniform float uNoiseScale;
uniform float uFlowSpeed;
uniform float uIdleStrength;
uniform float uIntensity;
uniform float uOpacity;
uniform float uGrain;
uniform float uGrow;
uniform float uHover;
uniform vec2 uPulse;
uniform float uPulseAge;

out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float sdRoundRect(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p) - halfSize + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = frag - uRes * 0.5;
  vec2 halfSize = uRes * 0.5 - 2.0;
  float d = sdRoundRect(p, halfSize, uRadius);

  // 沿边框用角度分布 travels 参数
  float ang = atan(p.y, p.x);
  float perimeter = mix(0.0, 1.0, (ang + 3.14159265) / 6.2831853);

  // 流动噪声
  float n = valueNoise(vec2(perimeter * uNoiseScale * 3.0, uTime * 0.35 * uFlowSpeed));
  float n2 = valueNoise(vec2(perimeter * uNoiseScale * 6.0 + 11.0, uTime * 0.5 * uFlowSpeed));
  float flow = perimeter - uTime * 0.12 * uFlowSpeed * (1.0 + uHover * 0.6) + n * uNoise * 0.12;
  float blend = 0.5 + 0.5 * sin(flow * 6.2831853);

  // idle 柔光
  float idle = pow(0.5 + 0.5 * sin(flow * 18.84956 + uTime * uIdleStrength), 6.0) * uIdleStrength * 0.5;
  vec3 col = mix(uColorA, uColorB, blend);
  col += idle * 0.25;

  // 边框线
  float line = 1.0 - smoothstep(uLineWidth * 0.5, uLineWidth * 0.5 + 1.4, abs(d));

  // 内发光：仅在框内
  float inside = step(d, 0.0);
  float glowFall = exp(-max(-d, 0.0) / max(uGlowWidth, 1.0) * 3.2);
  float glow = inside * glowFall * uGlow;

  // 点击脉冲
  float pulse = 0.0;
  if (uPulseAge > 0.0 && uPulseAge < 2.0) {
    float dist = length(p - uPulse);
    float front = uPulseAge * 520.0;
    float ring = exp(-pow((dist - front) / 26.0, 2.0));
    pulse = ring * (1.0 - uPulseAge / 2.0) * 0.9;
  }

  float light = (line + glow + pulse) * uIntensity * uGrow;

  // 胶片颗粒
  if (uGrain > 0.0) {
    float g = hash(frag + fract(uTime) * 137.0) - 0.5;
    light += g * uGrain * 0.15;
  }

  float alpha = clamp(light, 0.0, 1.0) * uOpacity;
  outColor = vec4(col * alpha, alpha);
}
`

export const FRAME_BORDER_UNIFORMS = [
  'uRes', 'uTime', 'uColorA', 'uColorB', 'uRadius', 'uLineWidth', 'uGlow',
  'uGlowWidth', 'uNoise', 'uNoiseScale', 'uFlowSpeed', 'uIdleStrength',
  'uIntensity', 'uOpacity', 'uGrain', 'uGrow', 'uHover', 'uPulse', 'uPulseAge',
] as const
