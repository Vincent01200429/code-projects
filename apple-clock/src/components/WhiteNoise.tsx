import type { ThemeColors } from '../themes'
import type { NoiseType } from '../hooks/useWhiteNoise'

interface WhiteNoiseProps {
  colors: ThemeColors
  active: NoiseType
  volume: number
  onPlay: (type: NoiseType) => void
  onStop: () => void
  onVolumeChange: (v: number) => void
}

const NOISE_OPTIONS: { type: NoiseType; label: string; icon: string }[] = [
  { type: 'rain', label: '雨声', icon: '🌧' },
  { type: 'ocean', label: '海浪', icon: '🌊' },
  { type: 'wind', label: '风声', icon: '🌬' },
]

export default function WhiteNoise({ colors, active, volume, onPlay, onStop, onVolumeChange }: WhiteNoiseProps) {
  const glassBg = {
    background: colors.glassBg,
    backdropFilter: 'blur(40px) saturate(180%)',
    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
    border: `1px solid ${colors.glassBorder}`,
    borderRadius: 28,
    padding: '20px 24px',
    boxShadow: `0 8px 32px rgba(0,0,0,0.12), 0 0 0 0.5px ${colors.glassHighlight}, inset 0 1px 0 ${colors.glassHighlight}`,
  }

  return (
    <div style={glassBg} className="no-drag">
      <div style={{
        fontSize: 11,
        fontWeight: 500,
        color: colors.textMuted,
        letterSpacing: 3,
        textTransform: 'uppercase',
        marginBottom: 14,
        textAlign: 'center',
      }}>
        白噪音
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 14 }}>
        {NOISE_OPTIONS.map((opt) => {
          const isActive = active === opt.type
          return (
            <button
              key={opt.type}
              className="no-drag"
              onClick={() => isActive ? onStop() : onPlay(opt.type)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                padding: '12px 16px',
                borderRadius: 18,
                border: `1px solid ${isActive ? colors.accent : colors.glassBorder}`,
                background: isActive ? colors.accentDim : colors.glassBg,
                cursor: 'pointer',
                fontFamily: 'inherit',
                outline: 'none',
                transition: 'border-color 0.3s, background 0.3s',
              }}
            >
              <span style={{ fontSize: 20 }}>{opt.icon}</span>
              <span style={{
                fontSize: 11,
                fontWeight: 350,
                color: isActive ? colors.accent : colors.textSecondary,
                letterSpacing: 1,
              }}>
                {opt.label}
              </span>
            </button>
          )
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px' }}>
        <span style={{ fontSize: 10, color: colors.textMuted, letterSpacing: 1 }}>音量</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          className="no-drag"
          style={{
            flex: 1,
            height: 4,
            appearance: 'none',
            WebkitAppearance: 'none',
            background: `linear-gradient(to right, ${colors.accent} ${volume * 100}%, ${colors.ringBg} ${volume * 100}%)`,
            borderRadius: 2,
            outline: 'none',
            cursor: 'pointer',
          }}
        />
      </div>
    </div>
  )
}
