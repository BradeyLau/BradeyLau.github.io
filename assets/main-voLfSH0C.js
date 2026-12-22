import{r as u,u as we,c as Re,g as Ee,j as i,a as he,T as Te,S as pe,w as _e,b as Me,d as Se,e as Le}from"./index-Dcyp7da8.js";const Fe=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`,Pe=`#version 300 es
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
`,Ce=["uRes","uTime","uColorA","uColorB","uRadius","uLineWidth","uGlow","uGlowWidth","uNoise","uNoiseScale","uFlowSpeed","uIdleStrength","uIntensity","uOpacity","uGrain","uGrow","uHover","uPulse","uPulseAge"],ge=[.32,.15,1],xe=[1,.62,.99];function Ne({id:f,children:h,colors:R=["#5227FF","#FF9FFC"],backgroundColor:b="transparent",radius:X=16,lineWidth:$=1,inset:c=0,glow:E=.5,glowWidth:e=110,noise:g=.6,noiseScale:d=3,flowSpeed:O=1,pulseSpeed:n=1,idlePulses:y=3,idleSpeed:T=1,idleStrength:_=1,intensity:M=1,opacity:C=1,grain:N=0,interactive:U=!0,intro:D=!0,paused:W=!1,dpr:H,width:x="100%",height:p="100%",className:m="",style:Y}){const S=u.useRef(null),K=u.useRef(null),A=u.useRef(null),L=u.useRef(0),V=u.useRef(0),[F,Z]=u.useState(0),B=we(),z={colors:R,backgroundColor:b,radius:X,lineWidth:$,inset:c,glow:E,glowWidth:e,noise:g,noiseScale:d,flowSpeed:O,pulseSpeed:n,idlePulses:y,idleSpeed:T,idleStrength:_,intensity:M,opacity:C,grain:N,interactive:U,intro:D,paused:W,dpr:H},v=u.useRef(z);return v.current=z,u.useEffect(()=>{const w=S.current,l=K.current;if(!w||!l)return;const t=l.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!t)return;const k=Re(t,Fe,Pe);if(!k)return;const a=Ee(t,k,Ce),te=t.createVertexArray(),s={width:1,height:1,ratio:1,grow:0,growing:!1,colorA:ge,colorB:xe,colorKey:""};let I=0,j=0,Q=!0,J=!0;const oe=()=>{const r=v.current,o=Math.max(1,w.clientWidth),P=Math.max(1,w.clientHeight),q=Math.min(r.dpr||window.devicePixelRatio||1,2),me=Math.max(1,Math.round(o*q)),ve=Math.max(1,Math.round(P*q));(l.width!==me||l.height!==ve)&&(l.width=me,l.height=ve),Object.assign(s,{width:o,height:P,ratio:q})},be=()=>{const r=v.current,o=r.colors.join("|");o!==s.colorKey&&(s.colorKey=o,s.colorA=he(r.colors[0],ge),s.colorB=he(r.colors[1],xe))},ye=r=>{const o=v.current;be();const P=(r-j)/1e3;L.current+=(V.current-L.current)*.12,s.growing&&(s.grow=Math.min(1,s.grow+.018),s.grow>=1&&(s.growing=!1));const q=A.current?(r-A.current.start)/1e3/Math.max(.2,o.pulseSpeed):99;t.viewport(0,0,l.width,l.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.useProgram(k),t.bindVertexArray(te),t.uniform2f(a.uRes,l.width,l.height),t.uniform1f(a.uTime,B?0:P),t.uniform3f(a.uColorA,s.colorA[0],s.colorA[1],s.colorA[2]),t.uniform3f(a.uColorB,s.colorB[0],s.colorB[1],s.colorB[2]),t.uniform1f(a.uRadius,(o.radius+o.inset)*s.ratio),t.uniform1f(a.uLineWidth,o.lineWidth*s.ratio),t.uniform1f(a.uGlow,o.glow),t.uniform1f(a.uGlowWidth,o.glowWidth*s.ratio),t.uniform1f(a.uNoise,o.noise),t.uniform1f(a.uNoiseScale,o.noiseScale),t.uniform1f(a.uFlowSpeed,o.flowSpeed),t.uniform1f(a.uIdleStrength,B?0:o.idleStrength*Math.min(1,o.idlePulses/3)*o.idleSpeed),t.uniform1f(a.uIntensity,o.intensity),t.uniform1f(a.uOpacity,o.opacity),t.uniform1f(a.uGrain,o.grain),t.uniform1f(a.uGrow,s.grow),t.uniform1f(a.uHover,L.current),A.current?t.uniform2f(a.uPulse,A.current.x*s.ratio,(s.height-A.current.y)*s.ratio):t.uniform2f(a.uPulse,0,0),t.uniform1f(a.uPulseAge,q),t.drawArrays(t.TRIANGLES,0,3),t.bindVertexArray(null)},re=r=>{I=0,!(!J||!Q||document.hidden||v.current.paused)&&(j||(j=r),ye(r),I=requestAnimationFrame(re))},G=()=>{!I&&J&&Q&&!document.hidden&&!v.current.paused&&(I=requestAnimationFrame(re))},ne=r=>{const o=w.getBoundingClientRect();return{x:r.clientX-o.left,y:r.clientY-o.top,inside:r.clientX>=o.left&&r.clientX<=o.right&&r.clientY>=o.top&&r.clientY<=o.bottom}},ie=r=>{v.current.interactive&&(V.current=ne(r).inside?1:0,G())},se=r=>{if(!v.current.interactive||r.button!==0||B)return;const P=ne(r);P.inside&&(A.current={x:P.x,y:P.y,start:performance.now()},G())},ae=()=>{V.current=0,G()},ue=()=>{document.hidden||(j=0,G())},le=r=>{r.preventDefault(),J=!1,cancelAnimationFrame(I),I=0},ce=()=>Z(r=>r+1),fe=new ResizeObserver(()=>{oe(),j||(j=performance.now()),G()});fe.observe(w);const de=new IntersectionObserver(r=>{Q=r.some(o=>o.isIntersecting),Q&&G()});return de.observe(w),window.addEventListener("pointermove",ie,{passive:!0}),w.addEventListener("pointerdown",se),document.documentElement.addEventListener("pointerleave",ae),document.addEventListener("visibilitychange",ue),l.addEventListener("webglcontextlost",le),l.addEventListener("webglcontextrestored",ce),oe(),s.grow=v.current.intro&&!B?0:1,s.growing=s.grow<1,j=performance.now(),G(),()=>{J=!1,cancelAnimationFrame(I),fe.disconnect(),de.disconnect(),window.removeEventListener("pointermove",ie),w.removeEventListener("pointerdown",se),document.documentElement.removeEventListener("pointerleave",ae),document.removeEventListener("visibilitychange",ue),l.removeEventListener("webglcontextlost",le),l.removeEventListener("webglcontextrestored",ce),t.deleteVertexArray(te),t.deleteProgram(k)}},[F,B]),i.jsxs("div",{ref:S,id:f,className:`frame-border${m?` ${m}`:""}`,style:{width:x,height:p,backgroundColor:b,...Y},children:[i.jsx("canvas",{ref:K,className:"frame-border__canvas","aria-hidden":"true"}),i.jsx("div",{className:"frame-border__content",children:h})]})}const Be="「我要让我的名字响彻天堂。」—— ロロノア・ゾロ",Ie=["Welcome to my personal website! I'm BradeyLau. I created this site to share my journey, work, and resources with you. Whether you're here to explore my portfolio, read my blog, or simply connect, I hope you find something that inspires you.","欢迎你来了解我，听首音乐放松一下吧 😄",'关于目标，我特别喜欢ロロノア・ゾロ说的"我要让我的名字响彻天堂"，虽然我没有他那般的豪情壮志，但我也有我的目标：比较现实的就是学好技术，找好工作😂 这个世界很浮躁，可我们要沉下来。如果每天花 1h 练习编程，那么每周就有 7h 的时间，周末可以多一点，于是我最终决定每周用 10h+ 的时间去练习编程。',"更多的以后再更新吧😄下次见~"];function je({mode:f}){const h=Te[f];return i.jsxs(Ne,{id:"about",className:"reveal about-frame",colors:[h.borderA,h.borderB],backgroundColor:"var(--card)",radius:24,lineWidth:1.4,glow:.55,glowWidth:120,noise:.6,noiseScale:3,flowSpeed:1,children:[i.jsx("h2",{children:"关于"}),i.jsx("div",{className:"quote",children:Be}),Ie.map((R,b)=>i.jsx("p",{children:R},b))]})}const Ge=`
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`,Oe=`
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
`,Ue=["uMouse","uHover","uClick","uTime","uMotion"],De=()=>({mouse:{x:.5,y:.5},targetMouse:{x:.5,y:.5},hover:0,targetHover:0,click:0,time:0});function We(){const f=u.useRef(null),h=u.useRef(null),[R,b]=u.useState(!1),[X,$]=u.useState(!1);return u.useEffect(()=>{const c=f.current,E=h.current;if(!c||!E)return;const e=E.getContext("webgl",{alpha:!1,antialias:!0});if(!e)return;const g=Re(e,Ge,Oe);if(!g)return;const d=Ee(e,g,Ue),O=window.matchMedia("(prefers-reduced-motion: reduce)").matches,n=De();let y=!1,T=0;const _=e.createBuffer();let M=null;if(_){e.bindBuffer(e.ARRAY_BUFFER,_),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);const p=e.getAttribLocation(g,"aPosition");e.enableVertexAttribArray(p),e.vertexAttribPointer(p,2,e.FLOAT,!1,0,0)}const C=p=>{const m=c.getBoundingClientRect();n.targetMouse.x=(p.clientX-m.left)/m.width,n.targetMouse.y=1-(p.clientY-m.top)/m.height},N=()=>{n.targetHover=1},U=()=>{n.targetHover=0,n.targetMouse={x:.5,y:.5}},D=()=>{n.click=1},W=()=>{y||(n.mouse.x+=(n.targetMouse.x-n.mouse.x)*.12,n.mouse.y+=(n.targetMouse.y-n.mouse.y)*.12,n.hover+=(n.targetHover-n.hover)*.09,n.click*=.94,n.click<.001&&(n.click=0),n.time+=.016,e.useProgram(g),e.uniform2f(d.uMouse,n.mouse.x,n.mouse.y),e.uniform1f(d.uHover,n.hover),e.uniform1f(d.uClick,n.click),e.uniform1f(d.uTime,n.time),e.uniform1f(d.uMotion,O?0:1),e.drawArrays(e.TRIANGLE_STRIP,0,4),T=requestAnimationFrame(W))},H=()=>{if(y)return;M=e.createTexture(),e.bindTexture(e.TEXTURE_2D,M),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,x),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR);const p=Math.min(window.devicePixelRatio||1,2),m=Math.max(1,Math.round(c.clientWidth*p));E.width=m,E.height=m,e.viewport(0,0,m,m),e.useProgram(g),e.uniform2f(d.uMouse,.5,.5),e.uniform1f(d.uHover,0),e.uniform1f(d.uClick,0),e.uniform1f(d.uTime,0),e.uniform1f(d.uMotion,O?0:1),e.drawArrays(e.TRIANGLE_STRIP,0,4),b(!0),T=requestAnimationFrame(W),c.addEventListener("pointermove",C),c.addEventListener("pointerenter",N),c.addEventListener("pointerleave",U),c.addEventListener("pointerdown",D)},x=new Image;return x.src="/avatar.jpg",x.complete&&x.naturalWidth>0?H():x.onload=H,()=>{y=!0,cancelAnimationFrame(T),c.removeEventListener("pointermove",C),c.removeEventListener("pointerenter",N),c.removeEventListener("pointerleave",U),c.removeEventListener("pointerdown",D),x.onload=null,_&&e.deleteBuffer(_),M&&e.deleteTexture(M),e.deleteProgram(g)}},[]),i.jsxs("div",{className:`avatar-stage${X?" is-failed":""}`,ref:f,children:[i.jsx("img",{src:"/avatar.jpg",alt:"avatar",onError:()=>$(!0)}),i.jsx("div",{className:"fallback",children:"B"}),i.jsx("canvas",{className:`avatar-canvas${R?" ready":""}`,ref:h})]})}const ee=(f,h,R)=>Math.min(R,Math.max(h,f));function He({size:f="md",radius:h=12,tint:R="#ffffff",tintOpacity:b=.05,textColor:X="#ffffff",lineColor:$="#ffffff",baseColor:c="#1d1d1f",intensity:E=1,idleIntensity:e=.35,shineSize:g=10,shineFade:d=34,thickness:O=1,glow:n=.6,followMouse:y=!0,proximity:T=250,onClick:_,children:M}){const C=u.useRef(null),N=we(),[U,D]=u.useState(50),[W,H]=u.useState(0),[x,p]=u.useState(e);u.useEffect(()=>{if(N||!y)return;const Y=C.current;if(!Y)return;let S=0;const K=(L,V)=>{S=0;const F=Y.getBoundingClientRect(),Z=F.left+F.width/2,B=F.top+F.height/2,z=L-Z,v=V-B,w=Math.hypot(z,v),l=ee(1-w/T,0,1),t=ee(z/F.width*100+50,-40,140),k=ee(v/F.height*100+50,-40,140);D(t),H(k),p(e+(E-e)*l)},A=L=>{S||(S=window.requestAnimationFrame(()=>K(L.clientX,L.clientY)))};return window.addEventListener("mousemove",A,{passive:!0}),()=>{window.removeEventListener("mousemove",A),S&&window.cancelAnimationFrame(S)}},[N,y,T,E,e]);const m={"--sb-radius":`${h}px`,"--sb-tint":R,"--sb-tint-opacity":b,"--sb-text":X,"--sb-line":$,"--sb-base":c,"--sb-thickness":`${O}px`,"--sb-glow":n,"--sb-mx":`${U}%`,"--sb-my":`${W}%`,"--sb-spec":x,"--sb-shine-size":`${g}%`,"--sb-shine-fade":`${d}%`};return i.jsxs("button",{ref:C,type:"button",className:`specular-btn specular-btn--${f}`,style:m,onClick:_,children:[i.jsx("span",{className:"specular-btn__tint","aria-hidden":"true"}),i.jsx("span",{className:"specular-btn__shine","aria-hidden":"true"}),i.jsx("span",{className:"specular-btn__line","aria-hidden":"true"}),i.jsx("span",{className:"specular-btn__label",children:M})]})}function ke(){const f=()=>{window.location.href=_e("timeline.html")};return i.jsxs("header",{className:"hero",id:"top",children:[i.jsx(We,{}),i.jsx("h1",{children:pe.fullName}),i.jsx("div",{className:"tag",children:pe.tagline}),i.jsx("div",{className:"hero-actions",children:i.jsx(He,{size:"lg",radius:18,tint:"#ffffff",tintOpacity:.04,textColor:"#f5f5f5",lineColor:"#ffffff",baseColor:"#525252",intensity:1,idleIntensity:.35,shineSize:10,shineFade:34,thickness:1.2,glow:1,followMouse:!0,proximity:250,onClick:f,children:"翻阅事记"})})]})}function Xe(){const f=Me();return i.jsxs(Se,{page:"home",children:[i.jsx(ke,{}),i.jsx("main",{children:i.jsx(je,{mode:f})})]})}const Ae=document.getElementById("root");if(!Ae)throw new Error("Root element #root not found");Le.createRoot(Ae).render(i.jsx(Xe,{}));
