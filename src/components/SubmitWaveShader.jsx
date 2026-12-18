'use client'

import { useEffect, useRef } from 'react'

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
  uniform vec2 uPointer;
  uniform float uPulse;
  uniform float uDpr;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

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

  float dotWaveLayer(vec2 fragCoord, float spacing, float time, vec2 ptrShift, float pulseRing) {
    vec2 gridUv = fragCoord / spacing;
    vec2 cell = floor(gridUv);
    vec2 local = fract(gridUv) - 0.5;

    vec2 normPos = (cell * spacing) / uResolution.xy;
    float waveA = sin(normPos.x * 5.4 - normPos.y * 3.8 + time * 0.45 + ptrShift.x * 1.4);
    float waveB = cos(normPos.x * 3.1 + normPos.y * 5.2 - time * 0.32 + ptrShift.y * 1.4);
    float organic = noise(normPos * 3.2 + vec2(time * 0.12, -time * 0.08));

    float crest = smoothstep(-0.2, 0.95, waveA * 0.5 + waveB * 0.35 + (organic - 0.5) * 0.7);
    float jitter = hash12(cell) * 0.4 + 0.6;

    float radius = mix(0.07, 0.22, crest) * jitter + pulseRing * 0.08;
    float dist = length(local);
    return (1.0 - smoothstep(radius - 0.08, radius + 0.08, dist)) * crest * jitter;
  }

  void main() {
    vec2 st = gl_FragCoord.xy / uResolution.xy;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (st - 0.5) * vec2(aspect, 1.0);

    vec2 ptrShift = (uPointer - 0.5) * 0.6;

    // Gentle expanding ripple on keystroke or step transition
    float distCenter = length(st - vec2(0.35, 0.5));
    float pulseRing = exp(-pow((distCenter - (1.0 - uPulse) * 0.95) * 7.5, 2.0)) * uPulse;

    // Two layered dot-wave grids for depth
    float dotsMain = dotWaveLayer(gl_FragCoord.xy, 12.0 * uDpr, uTime, ptrShift, pulseRing);
    float dotsFine = dotWaveLayer(gl_FragCoord.xy + vec2(6.0 * uDpr), 8.5 * uDpr, uTime * 1.15 + 2.0, ptrShift, pulseRing * 0.6);

    // Subtle atmospheric silk glow + whisper-soft #FF4124 warmth behind right visual prop
    vec2 glowCenter = vec2(0.70, 0.48) + ptrShift * 0.06;
    float propDist = length((st - glowCenter) * vec2(aspect, 1.0));
    float emberGlow = exp(-propDist * propDist * 2.8) * (0.085 + uPulse * 0.025);

    vec2 leftGlowCenter = vec2(0.28, 0.52) - ptrShift * 0.04;
    float leftDist = length((st - leftGlowCenter) * vec2(aspect, 1.0));
    float silverMist = exp(-leftDist * leftDist * 2.2) * 0.065;

    vec3 baseColor = vec3(0.0);
    baseColor += vec3(0.88, 0.88, 0.90) * (dotsMain * 0.14 + dotsFine * 0.075);
    baseColor += vec3(0.95) * silverMist;
    baseColor += vec3(1.0, 0.255, 0.141) * (emberGlow + dotsMain * emberGlow * 1.4);

    // Crisp analog film grain
    float g1 = hash12(gl_FragCoord.xy + floor(uTime * 1.2) * 0.01);
    float g2 = hash12(gl_FragCoord.xy + vec2(29.0, 47.0));
    float grain = (g1 - g2) * 0.024;

    vec3 finalCol = clamp(baseColor + vec3(grain), 0.0, 1.0);
    gl_FragColor = vec4(finalCol, 1.0);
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

export function SubmitWaveShader({ isActive, pulseKey, pointerRef }) {
  const canvasRef = useRef(null)
  const pulseRef = useRef(0)
  const lastPulseKeyRef = useRef(pulseKey)

  useEffect(() => {
    if (pulseKey !== lastPulseKeyRef.current) {
      lastPulseKeyRef.current = pulseKey
      pulseRef.current = 1
    }
  }, [pulseKey])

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
    if (!gl) return

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs)
      if (fs) gl.deleteShader(fs)
      return
    }

    const program = gl.createProgram()
    if (!program) {
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      return
    }

    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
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
    const uPointer = gl.getUniformLocation(program, 'uPointer')
    const uPulse = gl.getUniformLocation(program, 'uPulse')
    const uDpr = gl.getUniformLocation(program, 'uDpr')

    let currentDpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      currentDpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.max(1, Math.floor(window.innerWidth * currentDpr))
      const height = Math.max(1, Math.floor(window.innerHeight * currentDpr))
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

    const smoothedPtr = { x: 0.5, y: 0.5 }
    const startTime = performance.now()
    let lastTime = startTime
    let rafId = 0

    const render = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const ptr = pointerRef?.current || { x: 0.5, y: 0.5 }
      const ease = 1 - Math.exp(-6 * dt)
      smoothedPtr.x += (ptr.x - smoothedPtr.x) * ease
      smoothedPtr.y += (ptr.y - smoothedPtr.y) * ease

      if (pulseRef.current > 0.001) {
        pulseRef.current *= Math.exp(-2.8 * dt)
      } else {
        pulseRef.current = 0
      }

      const elapsed = prefersReducedMotion ? 0 : (now - startTime) / 1000

      gl.uniform2f(uResolution, canvas.width, canvas.height)
      gl.uniform1f(uTime, elapsed)
      gl.uniform2f(uPointer, smoothedPtr.x, smoothedPtr.y)
      gl.uniform1f(uPulse, pulseRef.current)
      gl.uniform1f(uDpr, currentDpr)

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
  }, [isActive, pointerRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
