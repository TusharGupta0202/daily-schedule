export interface Task {
  id: string
  title: string
  description?: string
  startTime: number // minutes from 5:00 AM
  duration: number // duration in minutes
  completed: boolean
  createdAt: string
}

export interface TimeSlot {
  hour: number
  minute: number
  label: string
}
