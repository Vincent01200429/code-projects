import { useState, useRef, useEffect } from 'react'
import type { ThemeColors } from '../themes'
import ProgressRing from './ProgressRing'
import TimeDial from './TimeDial'

interface Props {
  colors: ThemeColors
}

const MIN_WORK = 5
const MAX_WORK = 60
const STEP = 5
const MIN_BREAK = 1
const MAX_BREAK = 15

export default function PomodoroTimer({ colors }: Props) {
  const [workMinutes, setWorkMinutes] = useState(25)
  const [breakMinutes, setBreakMinutes] = useState(5)
  const [running, setRunning] = useState(false)
  const [isWork, setIsWork] = useState(true)
  const [remaining, setRemaining] = useState(workMinutes * 60)

  const runningRef = useRef(false)
  const isWorkRef = useRef(true)
  const remainRef = useRef(workMinutes * 60)
  const workRef = useRef(workMinutes)
  const breakRef = useRef(breakMinutes)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  runningRef.current = running
  isWorkRef.current = isWork
  remainRef.current = remaining
  workRef.current = workMinutes
  breakRef.current = breakMinutes

  useEffect(() => {
    if (!running) {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      return
    }

    timerRef.current = setInterval(() => {
      const r = remainRef.current
      if (r <= 1) {
        if (isWorkRef.current) {
          setIsWork(false)
          isWorkRef.current = false
          remainRef.current = breakRef.current * 60
          setRemaining(breakRef.current * 60)
        } else {
          setIsWork(true)
          isWorkRef.current = true
          remainRef.current = workRef.current * 60
          setRemaining(workRef.current * 60)
        }
      } else {
        remainRef.current = r - 1
        setRemaining(r - 1)
      }
    }, 1000)

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [running])

  const toggle = () => {
    if (!running) {
      setRemaining(workMinutes * 60)
      setIsWork(true)
      isWorkRef.current = true
      remainRef.current = workMinutes * 60
    }
    setRunning((prev) => !prev)
  }

  const reset = () => {
    setRunning(false)
    setIsWork(true)
    setRemaining(workMinutes * 60)
    isWorkRef.current = true
    remainRef.current = workMinutes * 60
  }

  const total = isWork ? workMinutes * 60 : breakMinutes * 60
  const progress = total > 0 ? 1 - remaining / total : 0
  const mins = Math.floor(remaining / 60)
  const secs = remaining % 60
  const label = isWork ? '专注' : '休息'
  const ringColor = isWork ? colors.accent : '#4ecb71'

  const glassBg = {
    background: colors.glassBg,
    backdropFilter: 'blur(40px) saturate(180%)',
    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
    border: `1px solid ${colors.glassBorder}`,
    borderRadius: 28,
    padding: '14px 20px',
    boxShadow: `0 8px 32px rgba(0,0,0,0.12), 0 0 0 0.5px ${colors.glassHighlight}, inset 0 1px 0 ${colors.glassHighlight}`,
  }

  const btnBase = {
    borderRadius: 18,
    cursor: 'pointer',
    fontFamily: 'inherit',
    letterSpacing: 1,
    border: 'none',
    outline: 'none',
  } as const

  return (
    <div style={glassBg} className="no-drag">
      <div style={{ textAlign: 'center', marginBottom: 6 }}>
        <span style={{
          fontSize: 11,
          fontWeight: 500,
          color: running ? (isWork ? colors.accent : '#4ecb71') : colors.textMuted,
          letterSpacing: 3,
          transition: 'color 0.3s',
        }}>
          番茄钟{running ? ` · ${label}` : ''}
        </span>
      </div>

      {running ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
            <ProgressRing progress={progress} size={140} strokeWidth={6} colors={{ ...colors, ringProgress: ringColor }}>
              <span style={{
                fontSize: 28,
                fontWeight: 250,
                color: colors.text,
                letterSpacing: 2,
                fontVariantNumeric: 'tabular-nums',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", monospace',
              }}>
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </span>
            </ProgressRing>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'center' }}>
            <button
              onClick={toggle}
              className="no-drag"
              style={{
                ...btnBase,
                padding: '8px 28px',
                border: `1px solid ${colors.glassBorder}`,
                background: colors.glassBg,
                color: colors.text,
                fontSize: 14,
                fontWeight: 400,
              }}
            >
              暂停
            </button>
            <button
              onClick={reset}
              className="no-drag"
              style={{
                ...btnBase,
                padding: '8px 20px',
                border: `1px solid ${colors.glassBorder}`,
                background: 'transparent',
                color: colors.textMuted,
                fontSize: 13,
                fontWeight: 300,
              }}
            >
              重置
            </button>
          </div>
        </>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <TimeDial
            value={workMinutes}
            min={MIN_WORK}
            max={MAX_WORK}
            step={STEP}
            colors={colors}
            onChange={setWorkMinutes}
            label="专注时长"
            size={110}
          />

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            flex: 1,
          }}>
            {/* Break duration */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <span style={{ fontSize: 11, fontWeight: 350, color: colors.textMuted, letterSpacing: 1 }}>
                休息
              </span>
              <button
                className="no-drag"
                onClick={() => setBreakMinutes((v) => Math.max(MIN_BREAK, v - 1))}
                style={{
                  ...btnBase,
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: colors.glassBg,
                  border: `1px solid ${colors.glassBorder}`,
                  color: colors.textMuted,
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                }}
              >
                −
              </button>
              <span style={{
                fontSize: 16,
                fontWeight: 300,
                color: colors.text,
                minWidth: 20,
                textAlign: 'center',
                fontVariantNumeric: 'tabular-nums',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", monospace',
              }}>
                {breakMinutes}
              </span>
              <button
                className="no-drag"
                onClick={() => setBreakMinutes((v) => Math.min(MAX_BREAK, v + 1))}
                style={{
                  ...btnBase,
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: colors.glassBg,
                  border: `1px solid ${colors.glassBorder}`,
                  color: colors.textMuted,
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                }}
              >
                +
              </button>
              <span style={{ fontSize: 11, fontWeight: 350, color: colors.textMuted, letterSpacing: 1 }}>
                分钟
              </span>
            </div>

            <button
              onClick={toggle}
              className="no-drag"
              style={{
                ...btnBase,
                padding: '8px 28px',
                border: `1px solid ${colors.accent}`,
                background: colors.accentDim,
                color: colors.accent,
                fontSize: 14,
                fontWeight: 400,
              }}
            >
              开始专注
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
