'use client';

import { useEffect, useId, useRef } from 'react';
import { cn } from '@/lib/cn';
import type { LiveKey, Shade } from '@/lib/types';
import { isDark, LIVE } from './config';
import { garland } from './garland';

const range = <T,>(n: number, at: (i: number) => T) => Array.from({ length: n }, (_, i) => at(i));
const r2 = (v: number) => Math.round(v * 100) / 100;

/** الإكليل بينرسم مرة وحدة لكل لون وبينحفظ */
const drawn = new Map<string, HTMLCanvasElement>();

/** نصّين: كل واحد لازق بزاويته. على الجوال بيلتقوا بالنص، وعلى الشاشة العريضة باقتين على الأطراف */
function Garland({ art, shade }: { art: LiveKey; shade: Shade }) {
  const box = useRef<HTMLSpanElement>(null);
  const options = LIVE[art].garland?.(shade);
  const flip = options?.flip;
  const dark = isDark(shade);

  useEffect(() => {
    const spec = LIVE[art].garland?.(shade);
    if (!spec || !box.current) return;
    const key = `${art}-${dark}`;
    let source = drawn.get(key);
    if (!source) {
      source = document.createElement('canvas');
      garland(source, spec);
      drawn.set(key, source);
    }
    box.current.querySelectorAll('canvas').forEach((cv) => {
      cv.width = source.width;
      cv.height = source.height;
      cv.getContext('2d')?.drawImage(source, 0, 0);
    });
    // اللون بيفرق بس بين غامق وفاتح
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [art, dark]);

  if (!options) return null;
  return (
    <span ref={box} dir="ltr" className="absolute inset-0">
      {(['start', 'end'] as const).map((side) => (
        <span
          key={side}
          className={cn(
            'absolute w-[calc(var(--u)*0.5+0.5px)] overflow-hidden',
            side === 'start' ? 'start-0 live-side-start' : 'end-0 live-side-end',
            flip ? 'top-[calc(var(--u)*-0.036)]' : 'bottom-[calc(var(--u)*-0.087)] live-fade-up',
          )}
          style={{ height: `calc(var(--u) * ${r2(options.h / 780)})` }}
        >
          <canvas className={cn('absolute inset-y-0 h-full w-(--u) max-w-none', side === 'start' ? 'start-0' : 'end-0')} />
        </span>
      ))}
    </span>
  );
}

/** الثريا: طابقين أذرع، شموع، وحبّات كريستال */
function Chandelier() {
  const id = useId().replace(/[^\w-]/g, '');
  const gold = `url(#${id}g)`;
  const glass = `url(#${id}c)`;
  const drop = (key: string, x: number, y: number, s: number) => (
    <path key={key} d={`M${r2(x)} ${r2(y)}l${s * 0.55} ${s * 0.8}l${-s * 0.55} ${s * 1.2}l${-s * 0.55} ${-s * 1.2}z`} fill={glass} stroke="#fff" strokeOpacity=".5" strokeWidth=".4" />
  );
  const strand = (key: string, x0: number, y0: number, x1: number, y1: number, sag: number, n: number) =>
    range(n + 1, (i) => {
      const k = i / n;
      return <circle key={`${key}${i}`} cx={r2(x0 + (x1 - x0) * k)} cy={r2(y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag)} r="1.7" fill={glass} />;
    });
  const tier = (y: number, width: number, arms: number) =>
    range(arms, (i) => {
      const u = (i / (arms - 1)) * 2 - 1;
      const x = r2(100 + u * width);
      const e = r2(y + (1 - Math.abs(u)) * 9);
      return (
        <g key={`${y}${i}`}>
          <path d={`M100 ${y + 16}Q${r2(100 + u * width * 0.75)} ${y + 38} ${x} ${e}`} fill="none" stroke={gold} strokeWidth="2.4" />
          <ellipse cx={x} cy={e} rx="6.5" ry="2.2" fill={gold} />
          <rect x={x - 2} y={e - 16} width="4" height="15" rx="1" fill="#fff3d8" />
          <circle className="live-flick" cx={x} cy={e - 21} r="17" fill={`url(#${id}f)`} style={{ animationDelay: `${r2(-i * 0.37)}s` }} />
          <path d={`M${x} ${e - 28}q4 7 0 11q-4 -4 0 -11`} fill="#fff6d2" />
          {drop('a', x, e + 3, 8)}
          {drop('b', x, e + 19, 5)}
        </g>
      );
    });

  return (
    <span className="absolute inset-x-0 top-[calc(var(--u)*0.067)] flex justify-center">
      <svg viewBox="0 0 200 190" className="live-sway w-[calc(var(--u)*0.54)] overflow-visible">
        <defs>
          <linearGradient id={`${id}g`}>
            <stop stopColor="#8b6220" />
            <stop offset=".5" stopColor="#ffe6a6" />
            <stop offset="1" stopColor="#a87a2e" />
          </linearGradient>
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#fff" />
            <stop offset=".5" stopColor="#ffe9c2" stopOpacity=".75" />
            <stop offset="1" stopColor="#fff" stopOpacity=".9" />
          </linearGradient>
          <radialGradient id={`${id}f`}>
            <stop stopColor="#fff0c0" stopOpacity=".95" />
            <stop offset=".3" stopColor="#ffc766" stopOpacity=".45" />
            <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M100 -60V34" stroke={gold} strokeWidth="2.4" strokeDasharray="5 2" />
        <path d="M92 34h16l-4 12h-8zM95 46q-8 14 0 26q-10 12 0 28h10q10 -16 0 -28q8 -12 0 -26z" fill={gold} />
        {tier(62, 48, 5)}
        {strand('l', 14, 106, 100, 54, 16, 22)}
        {strand('r', 186, 106, 100, 54, 16, 22)}
        {tier(100, 86, 7)}
        {range(6, (i) => strand(`s${i}-`, 14 + i * 28.6, 112, 42.6 + i * 28.6, 112, 16, 9))}
        {range(9, (i) => drop(`d${i}`, 68 + i * 8, 132 + Math.sin((i / 8) * Math.PI) * 16, 7))}
        {drop('end', 100, 158, 14)}
      </svg>
    </span>
  );
}

/** اللي فوق المشهد: الثريا والورد. جوّا الدعوة بيتحرك مع التمرير */
export function Decor({ art, shade }: { art: LiveKey; shade: Shade }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 block overflow-hidden">
      {art === 'velvet' && <Chandelier />}
      <Garland art={art} shade={shade} />
    </span>
  );
}
