import { useMemo } from 'react'
import type { ThemeColors } from '../themes'
import GlassCard from './GlassCard'
import { WORLD_CITIES, getWorldTime, isDaytime } from '../utils/time'

interface WorldClockProps {
  colors: ThemeColors
}

export default function WorldClock({ colors }: WorldClockProps) {
  const cities = useMemo(() => {
    return WORLD_CITIES.map((city) => {
      const time = getWorldTime(city.offset)
      const hour = parseInt(time.hh, 10)
      const daytime = isDaytime(hour)
      return { ...city, time, daytime }
    })
  }, [])

  return (
    <GlassCard
      colors={colors}
      style={{ padding: '20px 24px' }}
    >
      <div style={{
        fontSize: 11,
        fontWeight: 500,
        color: colors.textMuted,
        letterSpacing: 3,
        textTransform: 'uppercase',
        marginBottom: 14,
        textAlign: 'center',
      }}>
        世界时钟
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 8,
      }}>
        {cities.map((city) => (
          <div
            key={city.id}
            style={{
              textAlign: 'center',
              padding: '10px 6px',
              borderRadius: 16,
              background: colors.glassBg,
              border: `1px solid ${colors.glassBorder}`,
              cursor: 'default',
            }}
          >
            <div style={{
              fontSize: 13,
              fontWeight: 500,
              color: colors.text,
              letterSpacing: 1.5,
              marginBottom: 4,
            }}>
              {city.nameCN}
            </div>
            <div style={{
              fontSize: 18,
              fontWeight: 350,
              color: colors.text,
              letterSpacing: 2,
              fontVariantNumeric: 'tabular-nums',
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", monospace',
            }}>
              {city.time.hh}:{city.time.mm}
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              marginTop: 2,
            }}>
              <span style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: city.daytime ? '#f5a623' : '#6e8efb',
                display: 'inline-block',
              }} />
              <span style={{ fontSize: 8, color: colors.textMuted, letterSpacing: 1 }}>
                {city.time.offsetStr}
              </span>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  )
}
