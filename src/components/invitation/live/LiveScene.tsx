'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import type { LiveKey, Shade } from '@/lib/types';
import { LIVE, posterOf, rgb } from './config';
import { PRELUDE, SHADERS, VERTEX } from './shaders';

const UNIFORMS = ['R', 'T', 'O', 'M', 'A', 'B', 'C', 'D'] as const;
/** سقف البكسلات: شاشات الكمبيوتر الكبيرة ما بتحتاج دقة كاملة لمشهد متحرك */
const MAX_PIXELS = 900_000;
/** 30 إطار بالثانية بتكفي وبتوفّر بطارية */
const FRAME_MS = 30;

function setup(canvas: HTMLCanvasElement, art: LiveKey) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, PRELUDE + SHADERS[art]],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'a');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  return { gl, at };
}

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2);

/**
 * المشهد الحي. open بتشغّل الفتح من وضع الغلاف، وinstant بتنقله مفتوح فوراً.
 * مع "تقليل الحركة" بينرسم إطار واحد ثابت، وبدون WebGL بتطلع الصورة الجاهزة.
 */
export function LiveScene({ art, shade, open, instant = false, className }: { art: LiveKey; shade: Shade; open: boolean; instant?: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const state = useRef({ shade, open, instant, dirty: true });

  useEffect(() => {
    state.current = { shade, open, instant, dirty: true };
  }, [shade, open, instant]);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    let scene = setup(cv, art);
    if (!scene) {
      setFailed(true);
      return;
    }
    const { rest, ms } = LIVE[art];
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = 0;
    let previous = 0;
    let progress = state.current.open && state.current.instant ? 1 : rest;
    let startedAt = 0;
    let visible = true;
    let mouse = 0;
    // إذا الجهاز بطيء بننزّل دقة المشهد لحاله
    let quality = 1;
    let pace = 16;
    let adjustedAt = 0;

    function draw(time: number) {
      if (!scene || !cv) return;
      const { gl, at } = scene;
      const { clientWidth: cw, clientHeight: ch } = cv;
      if (!cw || !ch) return;
      const scale = Math.min(Math.min(window.devicePixelRatio || 1, 1.35), Math.sqrt(MAX_PIXELS / (cw * ch))) * quality;
      const w = Math.max(1, Math.round(cw * scale));
      const h = Math.max(1, Math.round(ch * scale));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(at.R, w, h);
      gl.uniform1f(at.T, time);
      gl.uniform1f(at.O, progress);
      gl.uniform2f(at.M, mouse, 0);
      (['A', 'B', 'C', 'D'] as const).forEach((name, i) => gl.uniform3fv(at[name], rgb(state.current.shade.tones?.[i] ?? '#000000').map((v) => v / 255)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function loop(now: number) {
      frame = requestAnimationFrame(loop);
      const gap = now - previous;
      previous = now;
      // فراغ طويل = الصفحة كانت بالخلفية، مش بطء
      if (gap < 250) pace += (gap - pace) * 0.15;
      if (now - adjustedAt > 500 && pace > 30 && quality > 0.4) {
        quality = Math.max(0.4, quality * 0.75);
        adjustedAt = now;
        pace = 25;
      }
      if (!visible || now - last < FRAME_MS) return;
      last = now;

      const { open: isOpen, instant: jump } = state.current;
      if (!isOpen) {
        startedAt = 0;
        progress = rest;
      } else if (jump || calm.matches) progress = 1;
      else if (progress < 1) {
        startedAt ||= now;
        progress = rest + (1 - rest) * ease(Math.min(1, (now - startedAt) / ms));
      }
      if (calm.matches) {
        if (state.current.dirty) draw(12);
        state.current.dirty = false;
      } else draw(((now / 1000) % 2000) + 5);
    }

    const onMove = (e: PointerEvent) => (mouse = e.clientX / window.innerWidth - 0.5);
    const onLost = (e: Event) => {
      e.preventDefault();
      scene = null;
    };
    const onRestored = () => {
      scene = setup(cv, art);
      state.current.dirty = true;
    };
    const resized = new ResizeObserver(() => (state.current.dirty = true));
    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    resized.observe(cv);
    seen.observe(cv);
    window.addEventListener('pointermove', onMove, { passive: true });
    cv.addEventListener('webglcontextlost', onLost);
    cv.addEventListener('webglcontextrestored', onRestored);
    state.current.dirty = true;
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      seen.disconnect();
      window.removeEventListener('pointermove', onMove);
      cv.removeEventListener('webglcontextlost', onLost);
      cv.removeEventListener('webglcontextrestored', onRestored);
    };
  }, [art]);

  return (
    <span aria-hidden className={cn('pointer-events-none absolute inset-0 block overflow-hidden bg-cover bg-center', className)} style={failed ? { backgroundImage: `url(${posterOf(shade)})` } : { background: shade.bg }}>
      {!failed && <canvas ref={canvas} className="block size-full" />}
    </span>
  );
}
