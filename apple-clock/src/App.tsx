import { useState, useCallback, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTime } from './hooks/useTime'
import { useTheme } from './hooks/useTheme'
import { useMousePosition } from './hooks/useMousePosition'
import { useWhiteNoise } from './hooks/useWhiteNoise'
import useEmotionalText from './hooks/useEmotionalText'
import type { ThemeMode, ThemePreset } from './themes'
import DynamicBackground from './components/DynamicBackground'
import ClockDisplay from './components/ClockDisplay'
import DateDisplay from './components/DateDisplay'
import GlassCard from './components/GlassCard'
import MiniWidget from './components/MiniWidget'
import WorldClock from './components/WorldClock'
import PomodoroTimer from './components/PomodoroTimer'
import WhiteNoise from './components/WhiteNoise'
import SettingsPanel from './components/SettingsPanel'
import { spring, fadeScaleIn, initialFadeScale } from './animations'

type Panel = 'clock' | 'world' | 'pomodoro' | 'noise'

export default function App() {
  const time = useTime()
  const theme = useTheme()
  const noise = useWhiteNoise()
  const containerRef = useRef<HTMLDivElement>(null)
  const mouse = useMousePosition(containerRef)

  const [panel, setPanel] = useState<Panel>('clock')
  const [showSettings, setShowSettings] = useState(false)
  const [isWidget, setIsWidget] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [autoLaunch, setAutoLaunch] = useState(false)

  // Session start time for "long computer usage" trigger
  const sessionStartRef = useRef(Date.now())
  const [sessionMs, setSessionMs] = useState(0)

  // Mouse idle tracking
  const lastMouseMoveRef = useRef(Date.now())
  const [mouseIdleMs, setMouseIdleMs] = useState(0)

  useEffect(() => {
    const onMove = () => { lastMouseMoveRef.current = Date.now() }
    window.addEventListener('mousemove', onMove, { passive: true })
    const tick = setInterval(() => {
      setSessionMs(Date.now() - sessionStartRef.current)
      setMouseIdleMs(Date.now() - lastMouseMoveRef.current)
    }, 5000)
    return () => {
      window.removeEventListener('mousemove', onMove)
      clearInterval(tick)
    }
  }, [])

  const emotion = useEmotionalText(time.hours, time.date, mouseIdleMs, sessionMs)

  useEffect(() => {
    const api = window.electronAPI
    if (!api) return
    api.getWidgetMode().then(setIsWidget)
    api.getLocked().then(setIsLocked)
    api.getAutoLaunch().then(setAutoLaunch)
  }, [])

  const toggleWidget = useCallback(async () => {
    const next = !isWidget
    setIsWidget(next)
    await window.electronAPI?.setWidgetMode(next)
  }, [isWidget])

  const toggleLock = useCallback(async () => {
    const next = !isLocked
    setIsLocked(next)
    await window.electronAPI?.setLocked(next)
    await window.electronAPI?.setIgnoreMouse(next)
  }, [isLocked])

  const toggleAutoLaunch = useCallback(async () => {
    const next = !autoLaunch
    setAutoLaunch(next)
    await window.electronAPI?.setAutoLaunch(next)
  }, [autoLaunch])

  const { colors, gradient, isDark } = theme

  if (isWidget) {
    return (
      <div ref={containerRef} className="drag-region" style={{ width: '100%', height: '100%', borderRadius: 22 }}>
        <MiniWidget
          hours={time.hours}
          minutes={time.minutes}
          seconds={time.seconds}
          colors={colors}
          onExpand={toggleWidget}
        />
      </div>
    )
  }

  return (
    <motion.div
      ref={containerRef}
      initial={initialFadeScale}
      animate={fadeScaleIn}
      transition={{ ...spring, duration: 0.6 }}
      style={{
        width: '100%',
        height: '100%',
        borderRadius: 28,
        position: 'relative',
        overflow: 'hidden',
      }}
      className="drag-region"
    >
      <DynamicBackground
        gradientFrom={gradient.from}
        gradientVia={gradient.via}
        gradientTo={gradient.to}
        isDark={isDark}
        atmosphereBoost={emotion.atmosphereBoost}
      />

      <div style={{
        position: 'relative',
        zIndex: 10,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px 20px',
        gap: 8,
      }}>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowSettings(true)}
          className="no-drag"
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 28,
            height: 28,
            borderRadius: '50%',
            border: `1px solid ${colors.glassBorder}`,
            background: colors.glassBg,
            backdropFilter: 'blur(20px)',
            color: colors.textMuted,
            fontSize: 14,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            fontFamily: 'inherit',
            lineHeight: 1,
          }}
          title="设置"
        >
          &#x2699;
        </motion.button>

        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
        }}>
          {panel === 'clock' && (
            <div style={{ textAlign: 'center' }}>
              <GlassCard
                colors={colors}
                highlightX={mouse.normalizedX}
                highlightY={mouse.normalizedY}
                glowIntensity={Math.abs(mouse.normalizedX) * 0.5 + Math.abs(mouse.normalizedY) * 0.5}
                style={{ padding: '18px 36px 14px' }}
              >
                <ClockDisplay
                  hours={time.hours}
                  minutes={time.minutes}
                  seconds={time.seconds}
                  colors={colors}
                />
                <DateDisplay
                  date={time.date}
                  colors={colors}
                  emotionalText={emotion.text}
                  emotionalVisible={emotion.visible}
                />
              </GlassCard>
            </div>
          )}

          {panel === 'world' && <WorldClock colors={colors} />}

          {panel === 'pomodoro' && <PomodoroTimer colors={colors} />}

          {panel === 'noise' && (
            <WhiteNoise
              colors={colors}
              active={noise.active}
              volume={noise.volume}
              onPlay={noise.play}
              onStop={noise.stop}
              onVolumeChange={noise.changeVolume}
            />
          )}
        </div>

        <div style={{
          display: 'flex',
          gap: 6,
          marginTop: 'auto',
          padding: '8px 16px',
          borderRadius: 22,
          background: colors.glassBg,
          backdropFilter: 'blur(20px)',
          border: `1px solid ${colors.glassBorder}`,
        }}>
          {[
            { id: 'clock' as Panel, label: '时钟', icon: '🕐' },
            { id: 'world' as Panel, label: '世界', icon: '🌍' },
            { id: 'pomodoro' as Panel, label: '番茄', icon: '🍅' },
            { id: 'noise' as Panel, label: '白噪', icon: '🎵' },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setPanel(tab.id)}
              className="no-drag"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                padding: '6px 14px',
                borderRadius: 16,
                border: 'none',
                background: panel === tab.id ? colors.accentDim : 'transparent',
                color: panel === tab.id ? colors.accent : colors.textMuted,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 10,
                fontWeight: 400,
                letterSpacing: 1,
                transition: 'background 0.2s, color 0.2s',
              }}
            >
              <span style={{ fontSize: 16 }}>{tab.icon}</span>
              <span>{tab.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {showSettings && (
        <SettingsPanel
          colors={colors}
          themeMode={theme.mode}
          themePreset={theme.preset}
          isWidget={isWidget}
          isLocked={isLocked}
          autoLaunch={autoLaunch}
          onSetMode={(mode: ThemeMode) => theme.setThemeMode(mode)}
          onSetPreset={(preset: ThemePreset) => theme.setThemePreset(preset)}
          onToggleWidget={toggleWidget}
          onToggleLock={toggleLock}
          onToggleAutoLaunch={toggleAutoLaunch}
          onClose={() => setShowSettings(false)}
        />
      )}
    </motion.div>
  )
}
