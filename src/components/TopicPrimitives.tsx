import React from 'react';
import type { TopicKey, XpFloatEvent } from '../types/omOs';
import { TOPIC_MAP } from '../types/omOs';

export function PanelScrews({ inset = 'p-1.5' }: { inset?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 flex flex-col justify-between ${inset}`}>
      <div className="flex justify-between">
        <span className="te-screw" />
        <span className="te-screw" />
      </div>
      <div className="flex justify-between">
        <span className="te-screw" />
        <span className="te-screw" />
      </div>
    </div>
  );
}

export function LedDot({
  tone = 'green',
  title,
  className = '',
}: {
  tone?: 'green' | 'orange' | 'red' | 'off';
  title?: string;
  className?: string;
}) {
  const cls =
    tone === 'green'
      ? 'te-led te-led-green'
      : tone === 'orange'
      ? 'te-led te-led-orange'
      : tone === 'red'
      ? 'te-led te-led-red'
      : 'te-led te-led-off';
  return <span className={`${cls} ${className}`} title={title} aria-hidden="true" />;
}

export function SpeakerGrille({ className = 'h-3 w-16' }: { className?: string }) {
  return <div className={`te-grille shrink-0 opacity-80 ${className}`} aria-hidden="true" />;
}

export function TopicDot({ topic, showLabel = false }: { topic: TopicKey; showLabel?: boolean }) {
  const meta = TOPIC_MAP[topic];
  if (!showLabel) {
    return (
      <span
        className="inline-block h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: meta.hex }}
        title={meta.label}
      />
    );
  }
  return (
    <span
      className="inline-flex items-center gap-1 rounded-[3px] border border-[#C9C8C3] bg-[#F7F6F3] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-[#45464A]"
      title={meta.label}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.hex }} />
      {meta.shortLabel}
    </span>
  );
}

/**
 * Hardware pill/tick segmented progress bar for Unlock Ladder & XP meters.
 */
export function HardwareSegmentedBar({
  pct,
  segments = 16,
  activeColor = '#FF4D00',
  heightClass = 'h-2.5',
}: {
  pct: number;
  segments?: number;
  activeColor?: string;
  heightClass?: string;
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  const filled = Math.round((clamped / 100) * segments);
  return (
    <div className="flex w-full items-center gap-[3px]" role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
      {Array.from({ length: segments }).map((_, idx) => {
        const isOn = idx < filled;
        return (
          <span
            key={idx}
            className={`${heightClass} flex-1 rounded-[2px] transition-colors duration-200`}
            style={{
              backgroundColor: isOn ? activeColor : '#D5D4CE',
              boxShadow: isOn
                ? 'inset 0 1px 0 rgba(255,255,255,0.35), 0 0 2px rgba(255,77,0,0.2)'
                : 'inset 0 1px 1px rgba(0,0,0,0.12)',
            }}
          />
        );
      })}
    </div>
  );
}

/**
 * Physical machined circular rotary dial for Arena Status (Lane 1: 2/3 ACTIVE).
 */
export function RotaryArenaDial({
  activeCount,
  maxCap,
  size = 132,
}: {
  activeCount: number;
  maxCap: number;
  size?: number;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 4;
  const arcR = size / 2 - 17;
  const innerR = size / 2 - 30;
  const cap = Math.max(1, maxCap);
  const gapDeg = 9;
  const startOffset = -90;
  const sliceDeg = 360 / cap;

  const polar = (r: number, deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const describeArc = (r: number, startAngle: number, endAngle: number) => {
    const start = polar(r, endAngle);
    const end = polar(r, startAngle);
    const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
  };

  const tickCount = 36;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center rounded-full border border-[#BDBCB7] bg-gradient-to-b from-[#EAE9E5] to-[#DCDCD7] shadow-[inset_0_2px_4px_rgba(255,255,255,0.85),0_2px_5px_rgba(0,0,0,0.09)]"
      style={{ width: size, height: size }}
    >
      {/* Subtle 4 corner dial screws */}
      <span className="te-screw !absolute left-3 top-3" />
      <span className="te-screw !absolute right-3 top-3" />
      <span className="te-screw !absolute bottom-3 left-3" />
      <span className="te-screw !absolute bottom-3 right-3" />

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="relative z-10">
        {/* Track recess ring */}
        <circle
          cx={cx}
          cy={cy}
          r={arcR}
          fill="none"
          stroke="#C8C7C2"
          strokeWidth={11}
        />

        {/* Segmented orange active arcs */}
        {Array.from({ length: cap }).map((_, i) => {
          const s = startOffset + i * sliceDeg + gapDeg / 2;
          const e = startOffset + (i + 1) * sliceDeg - gapDeg / 2;
          const isFilled = i < activeCount;
          const stroke = isFilled ? (activeCount > maxCap ? '#DC2626' : '#FF4D00') : '#D3D2CD';
          return (
            <path
              key={i}
              d={describeArc(arcR, s, e)}
              fill="none"
              stroke={stroke}
              strokeWidth={10}
              strokeLinecap="butt"
              className="transition-all duration-300"
            />
          );
        })}

        {/* Machined inner bezel + tick marks */}
        <circle
          cx={cx}
          cy={cy}
          r={innerR}
          fill="#ECEBE7"
          stroke="#C0BFB9"
          strokeWidth={1}
        />
        {Array.from({ length: tickCount }).map((_, i) => {
          const deg = (i * 360) / tickCount;
          const isMajor = i % 3 === 0;
          const p1 = polar(innerR - (isMajor ? 6 : 3.5), deg);
          const p2 = polar(innerR - 1, deg);
          return (
            <line
              key={i}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={isMajor ? '#7A7B7E' : '#A9AAA8'}
              strokeWidth={isMajor ? 1.1 : 0.7}
            />
          );
        })}

        {/* Outer faint ring */}
        <circle cx={cx} cy={cy} r={outerR} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={0.75} />
      </svg>

      {/* Center Readout */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center">
        <span className="font-mono text-[22px] font-bold leading-none tracking-tight text-[#FF4D00] tabular-nums">
          {activeCount}/{maxCap}
        </span>
        <span className="mt-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#55565A]">
          {activeCount >= maxCap ? 'AT CAP' : 'ACTIVE'}
        </span>
      </div>
    </div>
  );
}

/**
 * Silent floating XP popups styled as sleek hardware indicator pills.
 */
export function XpFloaters({ events }: { events: XpFloatEvent[] }) {
  if (events.length === 0) return null;
  return (
    <div className="pointer-events-none fixed right-6 top-20 z-50 flex flex-col items-end gap-1.5">
      {events.map((ev) => (
        <div
          key={ev.id}
          className="te-float-anim flex items-center gap-1.5 rounded-[5px] border border-[#141517] bg-[#1D1E21] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F6F5F2] shadow-[0_4px_12px_rgba(0,0,0,0.22)]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D00]" />
          <span className="text-[#FF7A3D]">+{ev.amount} XP</span>
          <span className="text-[#A8A9AD]">{ev.label}</span>
        </div>
      ))}
    </div>
  );
}

export function ModuleHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-start justify-between gap-2">
      <div className="min-w-0">
        <h2 className="font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-[#1E1F21]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-0.5 text-[11px] text-[#66676B]">{subtitle}</p>
        )}
      </div>
      {right ? <div className="shrink-0">{right}</div> : <SpeakerGrille className="mt-1 h-2.5 w-14" />}
    </div>
  );
}
