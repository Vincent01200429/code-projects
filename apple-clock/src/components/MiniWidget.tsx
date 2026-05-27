import { motion } from 'framer-motion'
import type { ThemeColors } from '../themes'
import { formatTime } from '../utils/time'
import { useMemo } from 'react'
import { spring, numberTransition } from '../animations'

interface MiniWidgetProps {
  hours: number
  minutes: number
  seconds: number
  colors: ThemeColors
  onExpand: () => void
}

const duskGradient = 'linear-gradient(135deg, #f5a623 0%, #e8695a 35%, #c44d8f 70%, #7b5ea7 100%)'

export default function MiniWidget({ hours, minutes, seconds, colors, onExpand }: MiniWidgetProps) {
  const { hh, mm } = useMemo(() => formatTime(hours, minutes, seconds), [hours, minutes, seconds])
  const colonVisible = seconds % 2 === 0

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={spring}
      style={{
        background: 'rgba(255, 245, 235, 0.55)',
        backdropFilter: 'blur(30px) saturate(180%)',
        WebkitBackdropFilter: 'blur(30px) saturate(180%)',
        border: '1px solid rgba(255, 200, 150, 0.4)',
        borderRadius: 22,
        padding: '12px 16px 10px',
        userSelect: 'none',
        textAlign: 'center',
        position: 'relative',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08), 0 0 30px rgba(255,180,120,0.25), inset 0 1px 0 rgba(255,255,255,0.6)',
      }}
    >
      {/* Expand button */}
      <button
        className="no-drag"
        onClick={onExpand}
        title="展开"
        style={{
          position: 'absolute',
          top: 4,
          right: 6,
          width: 16,
          height: 16,
          borderRadius: '50%',
          border: '1px solid rgba(255,200,150,0.5)',
          background: 'rgba(255,240,225,0.6)',
          color: 'rgba(180,120,80,0.8)',
          fontSize: 9,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'inherit',
          outline: 'none',
          lineHeight: 1,
        }}
      >
        &#x26F6;
      </button>

      {/* Time with dusk gradient */}
      <div style={{
        fontSize: 32,
        fontWeight: 250,
        letterSpacing: 2,
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 1,
        userSelect: 'none',
        background: duskGradient,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        display: 'inline-block',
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
        <span style={{
          opacity: colonVisible ? 0.55 : 0.1,
          margin: '0 1px',
          transition: 'opacity 0.15s',
        }}>
          :
        </span>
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

      <div style={{
        fontSize: 10,
        fontWeight: 350,
        color: 'rgba(180,130,100,0.7)',
        letterSpacing: 2,
        marginTop: 2,
        opacity: 0.8,
      }}>
        拖拽移动
      </div>
    </motion.div>
  )
}
