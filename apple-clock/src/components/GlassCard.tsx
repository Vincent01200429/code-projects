import { motion, type HTMLMotionProps } from 'framer-motion'
import { useRef } from 'react'
import type { ThemeColors } from '../themes'

interface GlassCardProps extends HTMLMotionProps<'div'> {
  colors: ThemeColors
  highlightX?: number
  highlightY?: number
  glowIntensity?: number
}

export default function GlassCard({
  colors, highlightX = 0, highlightY = 0, glowIntensity = 0,
  children, style, ...props
}: GlassCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  return (
    <motion.div
      ref={ref}
      style={{
        background: colors.glassBg,
        backdropFilter: 'blur(40px) saturate(180%)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%)',
        border: `1px solid ${colors.glassBorder}`,
        borderRadius: 28,
        boxShadow: `
          0 8px 32px rgba(0,0,0,0.12),
          0 0 0 0.5px ${colors.glassHighlight},
          inset 0 1px 0 ${colors.glassHighlight},
          ${glowIntensity > 0 ? `0 0 ${60 + glowIntensity * 20}px rgba(120,130,255,${0.04 + glowIntensity * 0.04})` : ''}
        `,
        overflow: 'hidden',
        ...style,
      }}
      {...props}
    >
      {/* Mouse-following highlight */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(
            300px circle at ${50 + highlightX * 15}% ${50 + highlightY * 15}%,
            rgba(255,255,255,0.06) 0%,
            transparent 70%
          )`,
          borderRadius: 28,
          zIndex: 0,
        }}
      />
      <div style={{ position: 'relative', zIndex: 1 }}>
        {children}
      </div>
    </motion.div>
  )
}
