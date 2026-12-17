const DAY = 24 * 60 * 60 * 1000

export const isWithinDays = (date: string | undefined, days: number) =>
  Boolean(date) && Date.now() - new Date(date as string).getTime() < days * DAY

const daysAgo = (date: Date) => {
  const midnight = new Date()
  midnight.setHours(0, 0, 0, 0)
  return date.getTime() >= midnight.getTime() ? 0 : Math.ceil((midnight.getTime() - date.getTime()) / DAY)
}

/** "Active today" or "Active yesterday"; nothing for anybody else. */
export const activeText = (date?: string) => (date ? ['Active today', 'Active yesterday'][daysAgo(new Date(date))] ?? '' : '')

/** "Last seen at 2:14 AM", "Last seen yesterday" or "Last seen on 4 December". */
export const lastSeenText = (date?: string) => {
  if (!date) return ''
  const seen = new Date(date)
  const days = daysAgo(seen)
  if (days === 0) return `Last seen at ${seen.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase()}`
  if (days === 1) return 'Last seen yesterday'
  if (days > 30) return 'Last seen over a month ago'
  return `Last seen on ${seen.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}`
}
