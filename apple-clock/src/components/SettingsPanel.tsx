import type { ThemeMode, ThemePreset, ThemeColors } from '../themes'

interface SettingsPanelProps {
  colors: ThemeColors
  themeMode: ThemeMode
  themePreset: ThemePreset
  isWidget: boolean
  isLocked: boolean
  autoLaunch: boolean
  onSetMode: (mode: ThemeMode) => void
  onSetPreset: (preset: ThemePreset) => void
  onToggleWidget: () => void
  onToggleLock: () => void
  onToggleAutoLaunch: () => void
  onClose: () => void
}

const MODE_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'dark', label: '深色' },
  { value: 'light', label: '浅色' },
  { value: 'auto', label: '自动' },
]

const PRESET_OPTIONS: { value: ThemePreset; label: string }[] = [
  { value: 'deep-space', label: '深空黑' },
  { value: 'glacier', label: '冰川白' },
  { value: 'ocean', label: '海洋蓝' },
]

export default function SettingsPanel({
  colors, themeMode, themePreset, isWidget, isLocked, autoLaunch,
  onSetMode, onSetPreset, onToggleWidget, onToggleLock, onToggleAutoLaunch, onClose,
}: SettingsPanelProps) {
  const glassBg = {
    background: colors.glassBg,
    backdropFilter: 'blur(40px) saturate(180%)',
    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
    border: `1px solid ${colors.glassBorder}`,
    borderRadius: 28,
    padding: '24px',
    boxShadow: `0 8px 32px rgba(0,0,0,0.15), 0 0 0 0.5px ${colors.glassHighlight}, inset 0 1px 0 ${colors.glassHighlight}`,
  }

  return (
    <div
      className="no-drag"
      style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(0,0,0,0.35)',
        backdropFilter: 'blur(12px)',
        borderRadius: 28,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
      }}
      onClick={onClose}
    >
      <div
        className="no-drag"
        onClick={(e) => e.stopPropagation()}
        style={{ width: '85%', maxWidth: 320 }}
      >
        <div style={glassBg}>
          <div style={{
            fontSize: 14,
            fontWeight: 500,
            color: colors.text,
            letterSpacing: 2,
            textAlign: 'center',
            marginBottom: 20,
          }}>
            设置
          </div>

          <div>
            <Section label="外观模式" colors={colors}>
              <div style={{ display: 'flex', gap: 6 }}>
                {MODE_OPTIONS.map((opt) => (
                  <ToggleBtn
                    key={opt.value}
                    active={themeMode === opt.value}
                    label={opt.label}
                    colors={colors}
                    onClick={() => onSetMode(opt.value)}
                  />
                ))}
              </div>
            </Section>

            <Section label="主题" colors={colors}>
              <div style={{ display: 'flex', gap: 6 }}>
                {PRESET_OPTIONS.map((opt) => (
                  <ToggleBtn
                    key={opt.value}
                    active={themePreset === opt.value}
                    label={opt.label}
                    colors={colors}
                    onClick={() => onSetPreset(opt.value)}
                  />
                ))}
              </div>
            </Section>

            <Section label="小组件模式" colors={colors}>
              <button
                className="no-drag"
                onClick={onToggleWidget}
                style={{
                  padding: '6px 18px',
                  borderRadius: 18,
                  border: `1px solid ${isWidget ? colors.accent : colors.glassBorder}`,
                  background: isWidget ? colors.accentDim : 'transparent',
                  color: isWidget ? colors.accent : colors.textMuted,
                  fontSize: 12,
                  fontWeight: 400,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  letterSpacing: 1,
                  outline: 'none',
                }}
              >
                {isWidget ? '展开' : '切换'}
              </button>
            </Section>

            <Section label="开机自启" colors={colors}>
              <button
                className="no-drag"
                onClick={onToggleAutoLaunch}
                style={{
                  padding: '6px 18px',
                  borderRadius: 18,
                  border: `1px solid ${autoLaunch ? colors.accent : colors.glassBorder}`,
                  background: autoLaunch ? colors.accentDim : 'transparent',
                  color: autoLaunch ? colors.accent : colors.textMuted,
                  fontSize: 12,
                  fontWeight: 400,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  letterSpacing: 1,
                  outline: 'none',
                }}
              >
                {autoLaunch ? '已开启' : '关闭'}
              </button>
            </Section>

            <Section label="锁定位置" colors={colors}>
              <button
                className="no-drag"
                onClick={onToggleLock}
                style={{
                  padding: '6px 18px',
                  borderRadius: 18,
                  border: `1px solid ${isLocked ? colors.accent : colors.glassBorder}`,
                  background: isLocked ? colors.accentDim : 'transparent',
                  color: isLocked ? colors.accent : colors.textMuted,
                  fontSize: 12,
                  fontWeight: 400,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  letterSpacing: 1,
                  outline: 'none',
                }}
              >
                {isLocked ? '已锁定' : '锁定'}
              </button>
            </Section>
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({ label, colors, children }: { label: string; colors: ThemeColors; children: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 0',
        borderBottom: `1px solid ${colors.glassBorder}`,
      }}
    >
      <span style={{ fontSize: 12, fontWeight: 350, color: colors.textSecondary, letterSpacing: 1 }}>{label}</span>
      {children}
    </div>
  )
}

function ToggleBtn({ active, label, colors, onClick }: {
  active: boolean; label: string; colors: ThemeColors; onClick: () => void
}) {
  return (
    <button
      className="no-drag"
      onClick={onClick}
      style={{
        padding: '4px 12px',
        borderRadius: 14,
        border: `1px solid ${active ? colors.accent : colors.glassBorder}`,
        background: active ? colors.accentDim : 'transparent',
        color: active ? colors.accent : colors.textMuted,
        fontSize: 11,
        fontWeight: 400,
        cursor: 'pointer',
        fontFamily: 'inherit',
        letterSpacing: 1,
        outline: 'none',
      }}
    >
      {label}
    </button>
  )
}
