"use client"

import {
  Check,
  CircleAlert,
  Clock3,
  Target,
  Timer,
} from "lucide-react"
import type { ScheduleTask } from "../types/task"
import { formatDate, getYesterdayKey } from "../utils/date"

interface YesterdayReportProps {
  tasks: ScheduleTask[]
}

export function YesterdayReport({
  tasks,
}: YesterdayReportProps) {
  const yesterday = getYesterdayKey()

  const completed = tasks.filter(
    (task) => task.result.status === "COMPLETED",
  ).length

  const delayed = tasks.filter(
    (task) => task.result.status === "DELAYED",
  ).length

  const missed = tasks.filter(
    (task) => task.result.status === "MISSED",
  ).length

  const notRecorded = tasks.filter(
    (task) => task.result.status === "NONE",
  ).length

  const totalTasks = tasks.length
  const successfulTasks = completed + delayed

  const disciplinePercentage =
    totalTasks > 0
      ? Math.round((completed / totalTasks) * 100)
      : null

  return (
    <section className="p-5 border shadow-sm rounded-xl border-border bg-card">
      <div className="mb-5">
        <p className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
          Yesterday — Progress Report
        </p>

        <h2 className="mt-1 text-lg font-semibold text-card-foreground">
          {formatDate(yesterday)}
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-5">
        <div className="p-4 border rounded-lg border-border bg-background">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Target className="w-4 h-4" />
            Total Tasks
          </div>

          <p className="mt-2 text-2xl font-semibold text-card-foreground">
            {totalTasks}
          </p>
        </div>

        <div className="p-4 border rounded-lg border-border bg-background">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Check className="w-4 h-4" />
            Completed
          </div>

          <p className="mt-2 text-2xl font-semibold text-card-foreground">
            {completed}
          </p>
        </div>

        <div className="p-4 border rounded-lg border-border bg-background">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Timer className="w-4 h-4" />
            Delayed
          </div>

          <p className="mt-2 text-2xl font-semibold text-card-foreground">
            {delayed}
          </p>
        </div>

        <div className="p-4 border rounded-lg border-border bg-background">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CircleAlert className="w-4 h-4" />
            Missed
          </div>

          <p className="mt-2 text-2xl font-semibold text-card-foreground">
            {missed}
          </p>
        </div>

        <div className="p-4 border rounded-lg border-border bg-background">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock3 className="w-4 h-4" />
            Not Recorded
          </div>

          <p className="mt-2 text-2xl font-semibold text-card-foreground">
            {notRecorded}
          </p>
        </div>
      </div>

      <div className="grid gap-4 mt-4 sm:grid-cols-2">
        <div className="flex items-center justify-between px-4 py-3 border rounded-lg border-border bg-muted/40">
          <span className="text-sm font-medium text-muted-foreground">
            Discipline
          </span>

          <span className="text-sm font-semibold text-card-foreground">
            {disciplinePercentage === null
              ? "—"
              : `${disciplinePercentage}%`}
          </span>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border rounded-lg border-border bg-muted/40">
          <span className="text-sm font-medium text-muted-foreground">
            Progress Score
          </span>

          <span className="text-sm font-semibold text-card-foreground">
            {successfulTasks} / {totalTasks}
          </span>
        </div>
      </div>
    </section>
  )
}