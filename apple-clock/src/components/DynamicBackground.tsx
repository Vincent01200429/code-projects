import { motion } from 'framer-motion'
import { useMemo } from 'react'

interface DynamicBackgroundProps {
  gradientFrom: string
  gradientVia: string
  gradientTo: string
  isDark: boolean
  atmosphereBoost?: number
}

interface Orb {
  id: number
  x: number
  y: number
  size: number
  color: string
  duration: number
  delay: number
  blur: number
}

export default function DynamicBackground({
  gradientFrom, gradientVia, gradientTo, isDark, atmosphereBoost = 0,
}: DynamicBackgroundProps) {
  const orbs: Orb[] = useMemo(() => {
    const baseAlpha = 0.05 + atmosphereBoost * 0.04
    const colors = isDark
      ? [
          `rgba(100,130,255,${baseAlpha + 0.03})`,
          `rgba(140,100,220,${baseAlpha + 0.01})`,
          `rgba(60,100,200,${baseAlpha + 0.02})`,
          `rgba(120,80,200,${baseAlpha})`,
        ]
      : [
          `rgba(100,130,255,${baseAlpha + 0.01})`,
          `rgba(140,160,220,${baseAlpha})`,
          `rgba(180,200,240,${baseAlpha + 0.01})`,
          `rgba(160,180,220,${baseAlpha - 0.01})`,
        ]

    return Array.from({ length: 4 }, (_, i) => ({
      id: i,
      x: 20 + Math.random() * 60,
      y: 20 + Math.random() * 60,
      size: 180 + Math.random() * 200,
      color: colors[i],
      duration: 20 + Math.random() * 20,
      delay: -(Math.random() * 20),
      blur: 60 + Math.random() * 40,
    }))
  }, [isDark, atmosphereBoost])

  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: `linear-gradient(135deg, ${gradientFrom}, ${gradientVia} 40%, ${gradientTo})`,
      borderRadius: 28,
      overflow: 'hidden',
    }}>
      {/* Atmosphere boost overlay */}
      {atmosphereBoost > 0 && (
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 50% 40%, rgba(255,255,255,${atmosphereBoost * 0.04}), transparent 70%)`,
          borderRadius: 28,
          pointerEvents: 'none',
          transition: 'opacity 1.5s ease',
        }} />
      )}

      {/* Floating orbs */}
      {orbs.map((orb) => (
        <motion.div
          key={orb.id}
          animate={{
            x: [0, 30, -20, 10, 0],
            y: [0, -20, 30, -10, 0],
            scale: [1, 1.15 + atmosphereBoost * 0.1, 0.9, 1.05, 1],
          }}
          transition={{
            duration: orb.duration - atmosphereBoost * 2,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
            delay: orb.delay,
          }}
          style={{
            position: 'absolute',
            left: `${orb.x}%`,
            top: `${orb.y}%`,
            width: orb.size,
            height: orb.size,
            borderRadius: '50%',
            background: orb.color,
            filter: `blur(${orb.blur}px)`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}

      {/* Subtle noise texture overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        opacity: 0.015,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        borderRadius: 28,
        pointerEvents: 'none',
      }} />
    </div>
  )
}
