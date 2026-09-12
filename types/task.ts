export type TaskStatus =
  | "NONE"
  | "COMPLETED"
  | "DELAYED"
  | "MISSED"

export interface Task {
  id: string
  title: string
  description?: string
  startTime: number
  duration: number
  createdAt: string
  updatedAt: string
  active: boolean
  deletedAt: string | null
}

export interface DailyResult {
  taskId: string
  date: string
  status: TaskStatus
  completedAt: string | null
}

export interface ScheduleTask extends Task {
  result: DailyResult
}

export interface TimeSlot {
  hour: number
  minute: number
  label: string
}

export interface YesterdayReport {
  date: string
  completed: number
  delayed: number
  missed: number
  totalRecorded: number
  disciplinePercentage: number | null
}