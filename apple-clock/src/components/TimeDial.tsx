import { useRef, useCallback, useState } from 'react'
import type { ThemeColors } from '../themes'

interface TimeDialProps {
  value: number
  min: number
  max: number
  step: number
  colors: ThemeColors
  onChange: (v: number) => void
  label: string
  size?: number
}

export default function TimeDial({ value, min, max, step, colors, onChange, label, size = 140 }: TimeDialProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [dragging, setDragging] = useState(false)
  const center = size / 2
  const outerR = size * 0.443
  const innerR = size * 0.371
  const trackR = (outerR + innerR) / 2

  // Full circle = max minutes. 0° at 12 o'clock, clockwise.
  function valueToAngle(v: number): number {
    return (v / max) * 360
  }

  function angleToValue(angleDeg: number): number {
    // Normalize angle to [0, 360)
    let a = angleDeg % 360
    if (a < 0) a += 360
    const raw = (a / 360) * max
    const v = Math.round(raw / step) * step
    return Math.max(min, Math.min(max, v))
  }

  const progressAngle = valueToAngle(value)

  function polarToCartesian(angleDeg: number, r: number) {
    const rad = (angleDeg - 90) * (Math.PI / 180)
    return {
      x: center + r * Math.cos(rad),
      y: center + r * Math.sin(rad),
    }
  }

  function arcPath(startAngle: number, endAngle: number, r: number) {
    if (endAngle - startAngle >= 359.9) {
      // Full circle — draw two half-circles
      const mid = startAngle + 180
      const s = polarToCartesian(startAngle, r)
      const m = polarToCartesian(mid, r)
      const e = polarToCartesian(startAngle + 0.01, r)
      return `M ${s.x} ${s.y} A ${r} ${r} 0 1 1 ${m.x} ${m.y} A ${r} ${r} 0 1 1 ${e.x} ${e.y}`
    }
    const s = polarToCartesian(startAngle, r)
    const e = polarToCartesian(endAngle, r)
    const large = endAngle - startAngle > 180 ? 1 : 0
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`
  }

  const handlePointer = useCallback(
    (e: React.PointerEvent) => {
      const svg = svgRef.current
      if (!svg) return
      const rect = svg.getBoundingClientRect()
      const x = e.clientX - rect.left - center
      const y = e.clientY - rect.top - center
      let angle = Math.atan2(y, x) * (180 / Math.PI) + 90
      if (angle < 0) angle += 360
      const v = angleToValue(angle)
      onChange(v)
    },
    [onChange, min, max, step],
  )

  function onPointerDown(e: React.PointerEvent) {
    setDragging(true)
    handlePointer(e)
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
  }

  function onPointerMove(e: React.PointerEvent) {
    if (dragging) handlePointer(e)
  }

  function onPointerUp() {
    setDragging(false)
  }

  const knobPos = polarToCartesian(progressAngle, trackR)

  // Build ticks: 5-min marks around the circle
  const ticks: { angle: number; major: boolean; show: boolean }[] = []
  for (let v = min; v <= max; v += step) {
    const angle = valueToAngle(v)
    ticks.push({ angle, major: v % 15 === 0, show: true })
  }

  return (
    <div
      className="no-drag"
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}
    >
      <svg
        ref={svgRef}
        width={size}
        height={size}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        style={{ cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' }}
      >
        {/* Subtle outer ring */}
        <circle
          cx={center}
          cy={center}
          r={outerR + size * 0.014}
          fill="none"
          stroke={colors.glassBorder}
          strokeWidth={0.5}
          opacity={0.4}
        />

        {/* Track background — full circle */}
        <circle
          cx={center}
          cy={center}
          r={trackR}
          fill="none"
          stroke={colors.ringBg}
          strokeWidth={outerR - innerR}
          opacity={0.5}
        />

        {/* Tick marks */}
        {ticks.map((t) => {
          const outer = polarToCartesian(t.angle, outerR)
          const inner = polarToCartesian(t.angle, t.major ? outerR - size * 0.071 : outerR - size * 0.043)
          return (
            <line
              key={t.angle}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke={t.major ? colors.textMuted : colors.ringBg}
              strokeWidth={t.major ? 1.5 : 0.8}
              opacity={t.major ? 0.6 : 0.4}
            />
          )
        })}

        {/* Progress arc */}
        <path
          d={arcPath(0, progressAngle, trackR)}
          fill="none"
          stroke={colors.accent}
          strokeWidth={outerR - innerR}
          strokeLinecap="round"
          style={{
            filter: `drop-shadow(0 0 6px ${colors.accent}40)`,
            transition: dragging ? 'none' : 'd 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />

        {/* Knob */}
        <circle
          cx={knobPos.x}
          cy={knobPos.y}
          r={size * 0.05}
          fill={colors.accent}
          stroke="#fff"
          strokeWidth={2}
          style={{
            filter: `drop-shadow(0 2px 6px ${colors.accent}80)`,
            transition: dragging ? 'none' : 'cx 0.3s cubic-bezier(0.4, 0, 0.2, 1), cy 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />

        {/* Minute labels at major ticks */}
        {ticks.filter(t => t.major).map((t) => {
          const pos = polarToCartesian(t.angle, innerR - size * 0.071)
          const v = Math.round((t.angle / 360) * max)
          return (
            <text
              key={`lbl-${t.angle}`}
              x={pos.x}
              y={pos.y}
              textAnchor="middle"
              dominantBaseline="central"
              fill={colors.textMuted}
              opacity={0.5}
              style={{
                fontSize: size * 0.057,
                fontWeight: 350,
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", monospace',
                userSelect: 'none',
                pointerEvents: 'none',
              }}
            >
              {v}
            </text>
          )
        })}
      </svg>

      <div style={{ textAlign: 'center', marginTop: -6 }}>
        <span
          style={{
            fontSize: size * 0.214,
            fontWeight: 200,
            color: colors.text,
            letterSpacing: 1,
            fontVariantNumeric: 'tabular-nums',
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", monospace',
            userSelect: 'none',
          }}
        >
          {value}
        </span>
        <span
          style={{
            fontSize: size * 0.086,
            fontWeight: 300,
            color: colors.textMuted,
            marginLeft: 4,
            userSelect: 'none',
          }}
        >
          分钟
        </span>
      </div>

      <div
        style={{
          fontSize: size * 0.071,
          fontWeight: 350,
          color: colors.textMuted,
          letterSpacing: 2,
          opacity: 0.5,
          userSelect: 'none',
        }}
      >
        {label}
      </div>
    </div>
  )
}
