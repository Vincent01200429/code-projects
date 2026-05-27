import { useState, useRef, useEffect, useCallback } from 'react'
import { pickText } from '../data/emotionalTexts'

interface EmotionalTextState {
  text: string | null
  visible: boolean
  atmosphereBoost: number // 0~1 for background glow
}

export default function useEmotionalText(
  hours: number,
  date: Date,
  mouseIdleMs: number,
  sessionMs: number,
) {
  const [state, setState] = useState<EmotionalTextState>({
    text: null,
    visible: false,
    atmosphereBoost: 0,
  })

  const dailyCountRef = useRef(0)
  const lastDateRef = useRef('')
  const lastTriggerRef = useRef(0)
  const cooldownRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const atmosphereTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Reset daily count at midnight
  const today = `${date.getMonth() + 1}-${date.getDate()}`
  if (lastDateRef.current !== today) {
    dailyCountRef.current = 0
    lastDateRef.current = today
  }

  const trigger = useCallback(() => {
    const now = Date.now()
    const day = date.getDay()
    const monthDay = `${date.getMonth() + 1}-${String(date.getDate()).padStart(2, '0')}`
    const sessionMinutes = Math.floor(sessionMs / 60000)

    const text = pickText(hours, day, monthDay, sessionMinutes)
    if (!text) return

    setState({ text, visible: true, atmosphereBoost: 1 })
    dailyCountRef.current++
    lastTriggerRef.current = now
    cooldownRef.current = 10 + Math.floor(Math.random() * 20) // 10~30 min

    // Fade out text after display duration
    const displayMs = 6000 + Math.floor(Math.random() * 4000) // 6~10s
    if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current)
    fadeTimerRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, visible: false }))
      // After fade out animation (~1.5s), clear text
      setTimeout(() => {
        setState({ text: null, visible: false, atmosphereBoost: 0 })
      }, 1800)
    }, displayMs)

    // Atmosphere boost decay — slowly reduce over ~3s after text disappears
    const totalBoostDuration = displayMs + 3000
    const decayStart = displayMs
    if (atmosphereTimerRef.current) clearInterval(atmosphereTimerRef.current)
    atmosphereTimerRef.current = setInterval(() => {
      const elapsed = Date.now() - now
      if (elapsed > totalBoostDuration) {
        setState((prev) => ({ ...prev, atmosphereBoost: 0 }))
        if (atmosphereTimerRef.current) {
          clearInterval(atmosphereTimerRef.current)
          atmosphereTimerRef.current = null
        }
        return
      }
      if (elapsed < decayStart) {
        setState((prev) => ({ ...prev, atmosphereBoost: 1 }))
      } else {
        const decay = 1 - (elapsed - decayStart) / (totalBoostDuration - decayStart)
        setState((prev) => ({ ...prev, atmosphereBoost: Math.max(0, decay) }))
      }
    }, 200)
  }, [hours, date, sessionMs])

  // Check triggers periodically
  useEffect(() => {
    function shouldTrigger(): boolean {
      if (dailyCountRef.current >= 10) return false

      const now = Date.now()
      const cooldownMs = cooldownRef.current * 60 * 1000
      if (now - lastTriggerRef.current < cooldownMs) return false

      // Trigger conditions
      const idledMinutes = mouseIdleMs / 60000

      // Late night (23-5) or early morning (5-7)
      if ((hours >= 23 || hours < 5) && Math.random() < 0.25) return true
      if (hours >= 5 && hours < 7 && dailyCountRef.current < 3) return true

      // Friday
      if (date.getDay() === 5 && hours >= 15 && Math.random() < 0.2) return true

      // Long focus session (>20 min)
      if (sessionMs > 20 * 60 * 1000 && Math.random() < 0.15) return true

      // Mouse idle > 3 minutes
      if (idledMinutes > 3 && Math.random() < 0.2) return true

      // Cross-year
      const m = date.getMonth() + 1
      const d = date.getDate()
      if ((m === 12 && d === 31) || (m === 1 && d === 1)) {
        if (dailyCountRef.current < 6 && Math.random() < 0.2) return true
      }

      return false
    }

    timerRef.current = setInterval(() => {
      if (state.text !== null) return // Don't trigger while text is showing
      if (shouldTrigger()) {
        trigger()
      }
    }, 10000) // Check every 10 seconds

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [hours, date, mouseIdleMs, sessionMs, state.text, trigger])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current)
      if (atmosphereTimerRef.current) clearInterval(atmosphereTimerRef.current)
    }
  }, [])

  return state
}
