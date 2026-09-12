export type DateKey = `${number}-${number}-${number}`

/**
 * Pad a number with a leading zero.
 */
function pad(value: number): string {
  return value.toString().padStart(2, "0")
}

/**
 * Convert a local Date object into the stable YYYY-MM-DD format.
 *
 * This intentionally uses local date components instead of toISOString()
 * so the calendar date is not shifted by UTC conversion.
 */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`
}

/**
 * Return today's local calendar date as YYYY-MM-DD.
 */
export function getTodayKey(): string {
  return toDateKey(new Date())
}

/**
 * Return yesterday's local calendar date as YYYY-MM-DD.
 */
export function getYesterdayKey(): string {
  const date = new Date()
  date.setDate(date.getDate() - 1)

  return toDateKey(date)
}

/**
 * Convert a YYYY-MM-DD date key into a local Date object.
 *
 * The date is created at local midnight rather than UTC midnight.
 */
export function fromDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number)

  return new Date(year, month - 1, day)
}

/**
 * Format a date key for human-readable display.
 *
 * Example:
 * 2026-09-10
 * → Thursday, September 10, 2026
 */
export function formatDate(
  dateKey: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = fromDateKey(dateKey)

  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    ...options,
  }).format(date)
}

/**
 * Return the date key for a given number of days relative to a date.
 *
 * Example:
 * getRelativeDateKey("2026-09-10", -1)
 * → "2026-09-09"
 */
export function getRelativeDateKey(
  dateKey: string,
  offsetDays: number,
): string {
  const date = fromDateKey(dateKey)
  date.setDate(date.getDate() + offsetDays)

  return toDateKey(date)
}

/**
 * Return true when two date keys represent the same calendar date.
 */
export function isSameDate(
  firstDateKey: string,
  secondDateKey: string,
): boolean {
  return firstDateKey === secondDateKey
}

/**
 * Return true when a date key represents today.
 */
export function isToday(dateKey: string): boolean {
  return dateKey === getTodayKey()
}

/**
 * Return true when a date key represents yesterday.
 */
export function isYesterday(dateKey: string): boolean {
  return dateKey === getYesterdayKey()
}