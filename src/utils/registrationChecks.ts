/** "Please choose your education and income." for the required fields that are still empty, else null. */
export const missingMessage = (fields: Array<[name: string, value: unknown]>) => {
  const missing = fields.filter(([, value]) => !value).map(([name]) => name)
  if (!missing.length) return null
  const names = missing.length > 1 ? `${missing.slice(0, -1).join(', ')} and ${missing[missing.length - 1]}` : missing[0]
  return `Please choose your ${names}.`
}

/** The date `years` years ago as a date field wants it (YYYY-MM-DD, local time). */
export const yearsAgo = (years: number) => {
  const date = new Date()
  date.setFullYear(date.getFullYear() - years)
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
