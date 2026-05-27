import { useState, useEffect, useCallback } from 'react'

interface TimeState {
  hours: number
  minutes: number
  seconds: number
  milliseconds: number
  date: Date
}

export function useTime() {
  const [time, setTime] = useState<TimeState>(() => {
    const now = new Date()
    return {
      hours: now.getHours(),
      minutes: now.getMinutes(),
      seconds: now.getSeconds(),
      milliseconds: now.getMilliseconds(),
      date: now,
    }
  })

  const tick = useCallback(() => {
    const now = new Date()
    setTime({
      hours: now.getHours(),
      minutes: now.getMinutes(),
      seconds: now.getSeconds(),
      milliseconds: now.getMilliseconds(),
      date: now,
    })
  }, [])

  useEffect(() => {
    // Sync to next second boundary for accurate ticking
    const now = Date.now()
    const delay = 1000 - (now % 1000)
    let rafId: number

    let timerId: ReturnType<typeof setTimeout>
    timerId = setTimeout(() => {
      tick()

      // Then use requestAnimationFrame for smooth updates (20fps is plenty for a clock)
      let lastSecond = Math.floor(Date.now() / 1000)
      function loop() {
        const now = Date.now()
        const currentSecond = Math.floor(now / 1000)
        if (currentSecond !== lastSecond) {
          lastSecond = currentSecond
          tick()
        }
        rafId = requestAnimationFrame(loop)
      }
      rafId = requestAnimationFrame(loop)
    }, delay)

    return () => {
      clearTimeout(timerId)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [tick])

  return time
}
