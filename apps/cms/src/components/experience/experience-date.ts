export function formatExperienceDate(isoDate: string) {
  return isoDate.slice(0, 10).split('-').reverse().join(' ')
}

export function parseExperienceDate(value: string, field: string) {
  const match = /^(\d{2}) (\d{2}) (\d{4})$/.exec(value.trim())
  if (match) {
    const [, day, month, year] = match
    const date = `${year}-${month}-${day}`
    const parsed = new Date(date)
    if (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().startsWith(date)
    ) {
      return date
    }
  }
  throw new Error(`${field} must be a valid date in DD MM YYYY format.`)
}
