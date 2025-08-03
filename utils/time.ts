export const START_HOUR = 5 // 5:00 AM
export const END_HOUR = 24 // 12:00 AM (midnight)
export const SLOT_HEIGHT = 60 // pixels per 30-minute slot
export const MIN_TASK_DURATION = 30 // minimum 30 minutes

interface TimeSlot {
  hour: number
  minute: number
  label: string
}

export function formatTime(minutes: number): string {
  const totalMinutes = START_HOUR * 60 + minutes
  const hours = Math.floor(totalMinutes / 60) % 24
  const mins = totalMinutes % 60
  const period = hours >= 12 ? "PM" : "AM"
  const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours
  return `${displayHour}:${mins.toString().padStart(2, "0")} ${period}`
}

export function getTimeSlots(): TimeSlot[] {
  const slots: TimeSlot[] = []
  for (let hour = START_HOUR; hour <= END_HOUR; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const actualHour = hour === 24 ? 0 : hour
      slots.push({
        hour: actualHour,
        minute,
        label: formatTime((hour - START_HOUR) * 60 + minute),
      })
    }
  }
  return slots
}

export function minutesToPixels(minutes: number): number {
  return (minutes / 30) * SLOT_HEIGHT
}

export function pixelsToMinutes(pixels: number): number {
  return Math.round((pixels / SLOT_HEIGHT) * 30)
}

export function snapToGrid(minutes: number, gridSize = 1): number {
  return Math.round(minutes / gridSize) * gridSize
}
