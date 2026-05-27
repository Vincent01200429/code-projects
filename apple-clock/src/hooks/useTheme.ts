import { useState, useEffect, useCallback } from 'react'
import type { ThemeMode, ThemePreset } from '../themes'
import { getPresetColors, getPresetGradient } from '../themes'

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>('auto')
  const [preset, setPreset] = useState<ThemePreset>('deep-space')
  const [isDark, setIsDark] = useState(true)

  // System theme detection
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const update = () => {
      if (mode === 'auto') {
        setIsDark(mq.matches)
      }
    }
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [mode])

  // Apply dark/light mode
  useEffect(() => {
    const dark = mode === 'auto' ? window.matchMedia('(prefers-color-scheme: dark)').matches : mode === 'dark'
    setIsDark(dark)
    document.documentElement.classList.toggle('dark', dark)
  }, [mode])

  const colors = getPresetColors(preset)
  const gradient = getPresetGradient(preset)

  const setThemeMode = useCallback((m: ThemeMode) => setMode(m), [])
  const setThemePreset = useCallback((p: ThemePreset) => setPreset(p), [])

  return {
    mode,
    preset,
    isDark,
    colors,
    gradient,
    setThemeMode,
    setThemePreset,
  }
}
