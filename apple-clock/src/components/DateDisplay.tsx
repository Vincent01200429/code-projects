import { motion, AnimatePresence } from 'framer-motion'
import { useMemo } from 'react'
import type { ThemeColors } from '../themes'
import { formatDateCN, getGreeting } from '../utils/time'

interface DateDisplayProps {
  date: Date
  colors: ThemeColors
  emotionalText?: string | null
  emotionalVisible?: boolean
}

export default function DateDisplay({
  date, colors, emotionalText, emotionalVisible,
}: DateDisplayProps) {
  const dateStr = useMemo(() => formatDateCN(date), [date])
  const greeting = useMemo(() => getGreeting(date.getHours()), [date])
  const showEmotion = emotionalVisible && emotionalText

  return (
    <div
      style={{
        textAlign: 'center',
        marginTop: 12,
        userSelect: 'none',
        position: 'relative',
        minHeight: 48,
      }}
    >
      <AnimatePresence mode="wait">
        {showEmotion ? (
          <motion.div
            key="emotional"
            initial={{ opacity: 0, filter: 'blur(8px)', y: 6 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            exit={{ opacity: 0, filter: 'blur(8px)', y: -4 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
            style={{
              fontSize: 15,
              fontWeight: 350,
              color: colors.text,
              letterSpacing: 3,
              fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
              paddingTop: 6,
            }}
          >
            {emotionalText}
          </motion.div>
        ) : (
          <motion.div
            key="date"
            initial={{ opacity: 0, filter: 'blur(8px)', y: 4 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            exit={{ opacity: 0, filter: 'blur(8px)', y: -4 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
          >
            <div style={{
              fontSize: 14,
              fontWeight: 350,
              color: colors.textMuted,
              letterSpacing: 3,
              fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
            }}>
              {dateStr}
            </div>
            <div style={{
              fontSize: 12,
              fontWeight: 300,
              color: colors.textMuted,
              opacity: 0.7,
              letterSpacing: 2,
              marginTop: 4,
            }}>
              {greeting}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
