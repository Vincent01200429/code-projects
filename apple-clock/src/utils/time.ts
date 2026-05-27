import dayjs from 'dayjs'

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

export function formatTime(h: number, m: number, s: number): { hh: string; mm: string; ss: string } {
  const pad = (n: number) => (n < 10 ? '0' : '') + n
  return { hh: pad(h), mm: pad(m), ss: pad(s) }
}

export function formatDateCN(date: Date): string {
  const d = dayjs(date)
  return `${d.year()}年${d.month() + 1}月${d.date()}日 星期${WEEKDAYS[d.day()]}`
}

export function getGreeting(hour: number): string {
  if (hour < 6) return '夜深了'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  if (hour < 22) return '晚上好'
  return '夜深了'
}

export interface WorldCity {
  id: string
  name: string
  nameCN: string
  offset: number // UTC offset in hours
}

export const WORLD_CITIES: WorldCity[] = [
  { id: 'beijing', name: 'Beijing', nameCN: '北京', offset: 8 },
  { id: 'tokyo', name: 'Tokyo', nameCN: '东京', offset: 9 },
  { id: 'london', name: 'London', nameCN: '伦敦', offset: 0 },
  { id: 'newyork', name: 'New York', nameCN: '纽约', offset: -5 },
  { id: 'paris', name: 'Paris', nameCN: '巴黎', offset: 1 },
  { id: 'sydney', name: 'Sydney', nameCN: '悉尼', offset: 10 },
  { id: 'dubai', name: 'Dubai', nameCN: '迪拜', offset: 4 },
  { id: 'moscow', name: 'Moscow', nameCN: '莫斯科', offset: 3 },
]

export function getWorldTime(offsetHours: number): { hh: string; mm: string; offsetStr: string } {
  const now = new Date()
  const utcHours = now.getUTCHours()
  const utcMinutes = now.getUTCMinutes()
  let localHours = (utcHours + offsetHours) % 24
  if (localHours < 0) localHours += 24
  const pad = (n: number) => (n < 10 ? '0' : '') + n
  const sign = offsetHours >= 0 ? '+' : ''
  return {
    hh: pad(localHours),
    mm: pad(utcMinutes),
    offsetStr: `UTC${sign}${offsetHours}`,
  }
}

export function isDaytime(hour: number): boolean {
  return hour >= 6 && hour < 19
}
