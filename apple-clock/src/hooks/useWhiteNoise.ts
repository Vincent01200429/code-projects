import { useState, useCallback } from 'react'
import { playRain, playOcean, playWind, stop, setVolume } from '../utils/audio'

export type NoiseType = 'rain' | 'ocean' | 'wind' | null

export function useWhiteNoise() {
  const [active, setActive] = useState<NoiseType>(null)
  const [volume, setVol] = useState(0.3)

  const play = useCallback((type: NoiseType) => {
    stop()
    setActive(type)
    if (type === 'rain') playRain(volume)
    else if (type === 'ocean') playOcean(volume)
    else if (type === 'wind') playWind(volume)
  }, [volume])

  const stopNoise = useCallback(() => {
    stop()
    setActive(null)
  }, [])

  const changeVolume = useCallback((v: number) => {
    setVol(v)
    setVolume(v)
  }, [])

  return { active, volume, play, stop: stopNoise, changeVolume }
}
