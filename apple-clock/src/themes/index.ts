export type ThemeMode = 'dark' | 'light' | 'auto'
export type ThemePreset = 'deep-space' | 'glacier' | 'ocean'

export interface ThemeColors {
  bg: string
  bgSecondary: string
  glassBg: string
  glassBorder: string
  glassHighlight: string
  text: string
  textSecondary: string
  textMuted: string
  accent: string
  accentDim: string
  ringBg: string
  ringProgress: string
}

export interface ThemePresetConfig {
  name: string
  colors: ThemeColors
  gradientFrom: string
  gradientVia: string
  gradientTo: string
}

export const darkTheme: ThemeColors = {
  bg: '#0a0a0f',
  bgSecondary: '#111118',
  glassBg: 'rgba(255,255,255,0.07)',
  glassBorder: 'rgba(255,255,255,0.10)',
  glassHighlight: 'rgba(255,255,255,0.14)',
  text: '#f5f5f7',
  textSecondary: '#d0d0d6',
  textMuted: '#86868b',
  accent: '#6e8efb',
  accentDim: 'rgba(110,142,251,0.15)',
  ringBg: 'rgba(255,255,255,0.08)',
  ringProgress: '#6e8efb',
}

export const lightTheme: ThemeColors = {
  bg: '#f5f5f7',
  bgSecondary: '#e8e8ed',
  glassBg: 'rgba(255,255,255,0.55)',
  glassBorder: 'rgba(0,0,0,0.08)',
  glassHighlight: 'rgba(255,255,255,0.8)',
  text: '#1d1d1f',
  textSecondary: '#3a3a3c',
  textMuted: '#86868b',
  accent: '#0071e3',
  accentDim: 'rgba(0,113,227,0.1)',
  ringBg: 'rgba(0,0,0,0.06)',
  ringProgress: '#0071e3',
}

export const presets: Record<ThemePreset, ThemePresetConfig> = {
  'deep-space': {
    name: '深空黑',
    colors: darkTheme,
    gradientFrom: '#0a0a14',
    gradientVia: '#0d1025',
    gradientTo: '#0a0a18',
  },
  'glacier': {
    name: '冰川白',
    colors: lightTheme,
    gradientFrom: '#f0f0f5',
    gradientVia: '#e8eaf0',
    gradientTo: '#f5f5fa',
  },
  'ocean': {
    name: '海洋蓝',
    colors: {
      ...darkTheme,
      accent: '#5ea3d4',
      accentDim: 'rgba(94,163,212,0.15)',
      ringProgress: '#5ea3d4',
      glassBg: 'rgba(30,60,100,0.15)',
    },
    gradientFrom: '#0a1220',
    gradientVia: '#0d1a30',
    gradientTo: '#0a1428',
  },
}

export function getPresetColors(preset: ThemePreset): ThemeColors {
  return presets[preset].colors
}

export function getPresetGradient(preset: ThemePreset): { from: string; via: string; to: string } {
  const p = presets[preset]
  return { from: p.gradientFrom, via: p.gradientVia, to: p.gradientTo }
}
