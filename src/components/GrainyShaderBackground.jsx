'use client'

import { useEffect, useRef, useState } from 'react'

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  void main() {
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec2 uPan;
  uniform vec2 uVelocity;
  uniform vec2 uPointer;
  uniform float uDrag;
  uniform float uIntro;

  // High-frequency crisp film grain hash
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // Smooth value noise for organic silk folds
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 1.95 + vec2(11.3, 7.7);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 st = gl_FragCoord.xy / uResolution.xy;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Aspect-corrected coordinates centered at (0, 0)
    vec2 p = (st - 0.5) * vec2(aspect, 1.0);
    float centerDist = length(p);
    float maxDist = length(vec2(aspect * 0.5, 0.5)) + 0.38;
    float introEase = 1.0 - pow(1.0 - clamp(uIntro, 0.0, 1.0), 3.0);
    float radialSpread = smoothstep(introEase * maxDist + 0.12, introEase * maxDist - 0.48, centerDist);
    vec2 radialDir = centerDist > 0.001 ? (p / centerDist) : vec2(0.0);

    // Very subtle parallax + drag tilt
    vec2 panOffset = uPan * 0.22 - radialDir * (1.0 - introEase) * 0.12;
    vec2 velTilt = clamp(uVelocity, vec2(-1.0), vec2(1.0)) * 0.085;
    vec2 pointerShift = (uPointer - 0.5) * vec2(aspect, 1.0) * 0.035;

    float slowTime = uTime * 0.045;

    // Domain warp for soft volumetric fabric folds
    vec2 q = p * 1.35 + panOffset + pointerShift;
    float n1 = fbm(q + vec2(slowTime * 0.55, -slowTime * 0.35) + velTilt * 0.6);
    float n2 = fbm(q * 1.55 + vec2(n1 * 1.15, -n1 * 0.85) - vec2(slowTime * 0.25) - velTilt * 0.9);

    // Primary diagonal silk ribbon (top-left -> center -> bottom-right, matching background-black.png)
    float diagCoord = (st.y - 0.74 + 0.62 * st.x);
    float organicWave = (n1 - 0.5) * 0.30 + (n2 - 0.5) * 0.18;
    float dragRipple = dot(p, velTilt) * 0.28;

    float d1 = diagCoord + organicWave + dragRipple;
    float mainRibbon = exp(-pow(d1 * 3.15, 2.0));

    // Softer upper-mid secondary fold (visible in upper-right/center of background-black.png)
    float d2 = (st.y - 0.84 + 0.14 * st.x) + (n2 - 0.5) * 0.22 - velTilt.y * 0.15;
    float upperFold = exp(-pow(d2 * 4.4, 2.0)) * 0.34;

    // Gentle lower-right secondary catchlight
    float d3 = (st.y - 0.10 + 0.42 * (st.x - 0.45)) + (n1 - 0.5) * 0.16;
    float lowerFold = exp(-pow(d3 * 5.2, 2.0)) * smoothstep(0.32, 0.85, st.x) * 0.28;

    // Velvety dark corner vignette (keeps bottom-left & top-right deep black)
    float cornerDarken = smoothstep(1.38, 0.22, length((st - vec2(0.48, 0.50)) * vec2(1.1, 1.05)));

    float field = (mainRibbon * 0.78 + upperFold + lowerFold) * mix(0.68, 1.05, cornerDarken);
    field += n2 * 0.09 * mainRibbon;
    field = clamp(field, 0.0, 1.0);
    field = pow(field, 1.28);

    // Subtle overall luminance matching background-black.png at ~25% opacity over #000000 (no brightness flash on drag)
    float baseLum = field * 0.215 * radialSpread;

    // Crisp pixel-scale monochrome film grain with ultra-subtle breathing auto-movement + center-outward intro spread
    vec2 grainCoord = gl_FragCoord.xy + floor(uPan * 95.0) - floor(radialDir * (1.0 - introEase) * 150.0);
    float grainPhase = uTime * 1.15;
    float phaseA = floor(grainPhase);
    float phaseB = phaseA + 1.0;
    float phaseMix = smoothstep(0.0, 1.0, fract(grainPhase));

    float ga1 = hash12(grainCoord + vec2(mod(phaseA, 64.0) * 17.0, mod(phaseA, 32.0) * 29.0));
    float gb1 = hash12(grainCoord + vec2(mod(phaseB, 64.0) * 17.0, mod(phaseB, 32.0) * 29.0));
    float g1 = mix(ga1, gb1, phaseMix);

    float ga2 = hash12(grainCoord + vec2(37.0, 19.0) + vec2(mod(phaseA, 48.0) * 23.0, mod(phaseA, 40.0) * 13.0));
    float gb2 = hash12(grainCoord + vec2(37.0, 19.0) + vec2(mod(phaseB, 48.0) * 23.0, mod(phaseB, 40.0) * 13.0));
    float g2 = mix(ga2, gb2, phaseMix);

    float triNoise = (g1 - g2);

    // Stronger grain across soft silver highlights, whisper-quiet in pure black shadows
    float grainStrength = mix(0.004, 0.044, smoothstep(0.01, 0.18, baseLum)) * radialSpread;
    float finalLum = clamp(baseLum + triNoise * grainStrength, 0.0, 1.0);

    gl_FragColor = vec4(vec3(finalLum), 1.0);
  }
`

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export function GrainyShaderBackground({ interactionRef, isActive = true }) {
  const canvasRef = useRef(null)
  const [fallbackActive, setFallbackActive] = useState(false)

  useEffect(() => {
    if (!isActive) return
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    })

    if (!gl) {
      queueMicrotask(() => setFallbackActive(true))
      return
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs)
      if (fs) gl.deleteShader(fs)
      queueMicrotask(() => setFallbackActive(true))
      return
    }

    const program = gl.createProgram()
    if (!program) {
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      queueMicrotask(() => setFallbackActive(true))
      return
    }

    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      queueMicrotask(() => setFallbackActive(true))
      return
    }

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    )

    const aPosition = gl.getAttribLocation(program, 'aPosition')
    gl.useProgram(program)
    gl.enableVertexAttribArray(aPosition)
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0)

    const uResolution = gl.getUniformLocation(program, 'uResolution')
    const uTime = gl.getUniformLocation(program, 'uTime')
    const uPan = gl.getUniformLocation(program, 'uPan')
    const uVelocity = gl.getUniformLocation(program, 'uVelocity')
    const uPointer = gl.getUniformLocation(program, 'uPointer')
    const uDrag = gl.getUniformLocation(program, 'uDrag')
    const uIntro = gl.getUniformLocation(program, 'uIntro')

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, Math.floor(window.innerWidth * dpr))
      const height = Math.max(1, Math.floor(window.innerHeight * dpr))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
    }

    resize()
    window.addEventListener('resize', resize)

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const smoothed = {
      panX: 0,
      panY: 0,
      velX: 0,
      velY: 0,
      pointerX: 0.5,
      pointerY: 0.5,
      drag: 0,
      intro: prefersReducedMotion ? 1 : 0,
    }

    const startTime = performance.now()
    let lastFrameTime = startTime
    let rafId = 0

    const render = (now) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05)
      lastFrameTime = now

      const target = interactionRef?.current
      const ease = 1 - Math.exp(-8 * dt)

      if (target) {
        smoothed.panX += (target.panX - smoothed.panX) * ease
        smoothed.panY += (target.panY - smoothed.panY) * ease
        smoothed.velX += (target.velX - smoothed.velX) * ease
        smoothed.velY += (target.velY - smoothed.velY) * ease
        smoothed.pointerX += (target.pointerX - smoothed.pointerX) * ease
        smoothed.pointerY += (target.pointerY - smoothed.pointerY) * ease
        smoothed.drag += ((target.dragging ? 1 : 0) - smoothed.drag) * ease
        if (target.introActive && smoothed.intro < 1) {
          smoothed.intro += (1 - smoothed.intro) * (1 - Math.exp(-2.8 * dt))
          if (1 - smoothed.intro < 0.001) {
            smoothed.intro = 1
          }
        }
      } else if (smoothed.intro < 1) {
        smoothed.intro += (1 - smoothed.intro) * (1 - Math.exp(-2.8 * dt))
        if (1 - smoothed.intro < 0.001) {
          smoothed.intro = 1
        }
      }

      const elapsed = prefersReducedMotion ? 0 : (now - startTime) / 1000

      gl.uniform2f(uResolution, canvas.width, canvas.height)
      gl.uniform1f(uTime, elapsed)
      gl.uniform2f(uPan, smoothed.panX, smoothed.panY)
      gl.uniform2f(uVelocity, smoothed.velX, smoothed.velY)
      gl.uniform2f(uPointer, smoothed.pointerX, smoothed.pointerY)
      gl.uniform1f(uDrag, smoothed.drag)
      gl.uniform1f(uIntro, smoothed.intro)

      gl.drawArrays(gl.TRIANGLES, 0, 6)
      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [interactionRef, isActive])

  if (fallbackActive) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-25 mix-blend-screen"
        style={{ backgroundImage: 'url(/media/background-black.png)' }}
      />
    )
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
