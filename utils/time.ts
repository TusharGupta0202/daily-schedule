export const DAY_START = 0
export const DAY_END = 24 * 60

export const START_HOUR = 0
export const END_HOUR = 24

export const GRID_INTERVAL = 30
export const SLOT_HEIGHT = 2

export const MIN_TASK_DURATION = 1

interface TimeSlot {
  hour: number
  minute: number
  label: string
}

/**
 * Convert minutes from midnight into a 12-hour clock label.
 *
 * Examples:
 * 0    -> 12:00 AM
 * 60   -> 1:00 AM
 * 720  -> 12:00 PM
 * 1439 -> 11:59 PM
 * 1440 -> 12:00 AM
 */
export function formatTime(minutes: number): string {
  const normalizedMinutes = Math.max(DAY_START, Math.min(minutes, DAY_END))

  if (normalizedMinutes === DAY_END) {
    return "12:00 AM"
  }

  const hours = Math.floor(normalizedMinutes / 60)
  const mins = normalizedMinutes % 60

  const period = hours >= 12 ? "PM" : "AM"
  const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours

  return `${displayHour}:${mins.toString().padStart(2, "0")} ${period}`
}

/**
 * Generate the 24-hour timeline in 30-minute visual intervals.
 *
 * The final 12:00 AM entry represents the end boundary of the day.
 */
export function getTimeSlots(): TimeSlot[] {
  const slots: TimeSlot[] = []

  for (
    let minutes = DAY_START;
    minutes <= DAY_END;
    minutes += GRID_INTERVAL
  ) {
    const hour = Math.floor(minutes / 60)
    const minute = minutes % 60

    slots.push({
      hour,
      minute,
      label: formatTime(minutes),
    })
  }

  return slots
}

/**
 * Convert a duration/time value in minutes into pixels.
 */
export function minutesToPixels(minutes: number): number {
  return Math.max(0, minutes) * SLOT_HEIGHT
}

/**
 * Convert pixels back into minutes.
 *
 * We intentionally do not force the result onto the 30-minute grid.
 * Tasks can have arbitrary minute-level durations.
 */
export function pixelsToMinutes(pixels: number): number {
  return Math.round(pixels / SLOT_HEIGHT)
}

/**
 * Snap a value to a requested minute interval.
 *
 * The default is 1 minute, meaning no visual-grid restriction is imposed
 * on task start times or durations.
 */
export function snapToGrid(minutes: number, gridSize = 1): number {
  if (gridSize <= 0) {
    return minutes
  }

  return Math.round(minutes / gridSize) * gridSize
}

/**
 * Check whether a start time is valid within the 24-hour day.
 */
export function isValidStartTime(startTime: number): boolean {
  return (
    Number.isFinite(startTime) &&
    startTime >= DAY_START &&
    startTime < DAY_END
  )
}

/**
 * Check whether a duration is valid.
 */
export function isValidDuration(duration: number): boolean {
  return Number.isFinite(duration) && duration >= MIN_TASK_DURATION
}

/**
 * Check whether a task fits completely inside the 24-hour day.
 */
export function fitsWithinDay(
  startTime: number,
  duration: number,
): boolean {
  return (
    isValidStartTime(startTime) &&
    isValidDuration(duration) &&
    startTime + duration <= DAY_END
  )
}

/**
 * Return the maximum duration available from a given start time.
 */
export function getMaxDuration(startTime: number): number {
  if (!isValidStartTime(startTime)) {
    return 0
  }

  return DAY_END - startTime
}