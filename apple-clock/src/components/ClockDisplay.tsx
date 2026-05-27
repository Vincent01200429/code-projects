import { motion } from 'framer-motion'
import { useMemo } from 'react'
import type { ThemeColors } from '../themes'
import { formatTime } from '../utils/time'
import { spring, numberTransition } from '../animations'

interface ClockDisplayProps {
  hours: number
  minutes: number
  seconds: number
  colors: ThemeColors
  compact?: boolean
}

export default function ClockDisplay({ hours, minutes, seconds, colors, compact = false }: ClockDisplayProps) {
  const { hh, mm, ss } = useMemo(() => formatTime(hours, minutes, seconds), [hours, minutes, seconds])

  if (compact) {
    return (
      <div style={{
        fontSize: 36,
        fontWeight: 250,
        color: colors.text,
        letterSpacing: 4,
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 1,
        userSelect: 'none',
      }}>
        <motion.span
          key={`h-${hh}`}
          initial={{ opacity: 0.6, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={numberTransition}
          style={{ display: 'inline-block' }}
        >
          {hh}
        </motion.span>
        <span style={{ color: colors.textMuted, margin: '0 2px' }}>:</span>
        <motion.span
          key={`m-${mm}`}
          initial={{ opacity: 0.6, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={numberTransition}
          style={{ display: 'inline-block' }}
        >
          {mm}
        </motion.span>
      </div>
    )
  }

  return (
    <div style={{
      fontSize: 78,
      fontWeight: 200,
      color: colors.text,
      letterSpacing: 6,
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
      fontVariantNumeric: 'tabular-nums',
      lineHeight: 1,
      userSelect: 'none',
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'center',
    }}>
      <motion.span
        key={`h-${hh}`}
        initial={{ opacity: 0.4, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
        style={{ display: 'inline-block', minWidth: 130, textAlign: 'right' }}
      >
        {hh}
      </motion.span>
      <span style={{ color: colors.textSecondary, margin: '0 2px' }}>:</span>
      <motion.span
        key={`m-${mm}`}
        initial={{ opacity: 0.4, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
        style={{ display: 'inline-block', minWidth: 130, textAlign: 'left' }}
      >
        {mm}
      </motion.span>
      <span style={{
        color: colors.accent,
        fontSize: 32,
        fontWeight: 250,
        minWidth: 70,
        verticalAlign: 'baseline',
        letterSpacing: 3,
      }}>
        {ss}
      </span>
    </div>
  )
}
