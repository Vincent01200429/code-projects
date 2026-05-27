export interface EmotionalText {
  text: string
  /** Only show in this time range [startHour, endHour) */
  timeRange?: [number, number]
  /** Only show on these days (0=Sun, 1=Mon, ...) */
  days?: number[]
  /** Only show on specific dates 'MM-DD' */
  dates?: string[]
}

const texts: EmotionalText[] = [
  // 深夜 23:00-05:00
  { text: '已经很晚了', timeRange: [23, 5] },
  { text: '夜很安静', timeRange: [23, 5] },
  { text: '别太累了', timeRange: [23, 5] },
  { text: '外面应该很安静', timeRange: [23, 5] },
  { text: '该休息了', timeRange: [23, 5] },
  { text: '不用什么都今天做完', timeRange: [23, 5] },

  // 清晨 05:00-07:00
  { text: '新的一天', timeRange: [5, 7] },
  { text: '天快亮了', timeRange: [5, 7] },
  { text: '今天也开始了', timeRange: [5, 7] },
  { text: '早', timeRange: [5, 7] },

  // 长时间专注
  { text: '你已经专注很久了', timeRange: undefined },
  { text: '休息一下眼睛吧', timeRange: undefined },
  { text: '起来走走', timeRange: undefined },
  { text: '喝杯水吧', timeRange: undefined },

  // 长时间未动鼠标
  { text: '你还在吗', timeRange: undefined },
  { text: '时间还在走', timeRange: undefined },

  // 周五
  { text: '周末快到了', days: [5] },
  { text: '这一周辛苦了', days: [5] },

  // 跨年
  { text: '新的一年', dates: ['12-31', '01-01'] },
  { text: '又是新的一天', dates: ['12-31', '01-01'] },
  { text: '不着急', dates: ['12-31', '01-01'] },

  // 通用（任何时间）
  { text: '时间一直在走' },
  { text: '不必太着急' },
  { text: '现在这样就很好' },
  { text: '慢下来' },
  { text: '没关系的' },
  { text: '今天也辛苦了' },
  { text: '偶尔停下来' },
]

export default texts

export function pickText(
  hour: number,
  day: number,
  monthDay: string,
  sessionMinutes: number,
): string | null {
  const candidates = texts.filter((t) => {
    if (t.timeRange) {
      const [start, end] = t.timeRange
      if (start < end) {
        if (hour < start || hour >= end) return false
      } else {
        // Overnight range e.g. [23, 5]
        if (hour < start && hour >= end) return false
      }
    }
    if (t.days && !t.days.includes(day)) return false
    if (t.dates && !t.dates.includes(monthDay)) return false
    return true
  })

  if (candidates.length === 0) return null

  // Weight: prefer context-specific texts over generic ones
  const specific = candidates.filter(
    (t) => t.timeRange || t.days || t.dates,
  )
  const pool = specific.length > 0 ? specific : candidates

  return pool[Math.floor(Math.random() * pool.length)].text
}
