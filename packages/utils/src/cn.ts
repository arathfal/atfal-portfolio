type ClassValue =
  | string
  | false
  | null
  | undefined
  | ReadonlyArray<ClassValue>
  | Record<string, unknown>

export default function cn(...values: ClassValue[]): string {
  const classes: string[] = []

  for (const value of values) {
    if (!value) continue

    if (typeof value === 'string') {
      classes.push(value)
    } else if (Array.isArray(value)) {
      const nestedClasses = cn(...value)
      if (nestedClasses) classes.push(nestedClasses)
    } else {
      for (const [className, enabled] of Object.entries(value)) {
        if (className && enabled) classes.push(className)
      }
    }
  }

  return classes.join(' ')
}
