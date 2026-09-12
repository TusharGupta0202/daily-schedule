"use client"

import { useMemo } from "react"
import type { ScheduleTask } from "../types/task"
import {
  DAY_END,
  GRID_INTERVAL,
  SLOT_HEIGHT,
  formatTime,
  minutesToPixels,
} from "../utils/time"
import { TaskItem } from "./task-item"

interface TimeGridProps {
  tasks: ScheduleTask[]
  onComplete: (taskId: string) => void
  onDelayed: (taskId: string) => void
  onMissed: (taskId: string) => void
  onEdit: (task: ScheduleTask) => void
  onDelete: (taskId: string) => void
  onCreateAt: (startTime: number) => void
}

export function TimeGrid({
  tasks,
  onComplete,
  onDelayed,
  onMissed,
  onEdit,
  onDelete,
  onCreateAt,
}: TimeGridProps) {
  const timeSlots = useMemo(() => {
    const slots: number[] = []

    for (
      let minutes = 0;
      minutes <= DAY_END;
      minutes += GRID_INTERVAL
    ) {
      slots.push(minutes)
    }

    return slots
  }, [])

  const handleTimelineClick = (
    event: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (event.target !== event.currentTarget) {
      return
    }

    const rect = event.currentTarget.getBoundingClientRect()
    const offsetY = event.clientY - rect.top

    const minutes = Math.round(offsetY / SLOT_HEIGHT)

    const safeMinutes = Math.max(
      0,
      Math.min(minutes, DAY_END - 1),
    )

    onCreateAt(safeMinutes)
  }

  return (
    <section className="border shadow-sm rounded-xl border-border bg-card">
      <div className="px-5 py-4 border-b border-border">
        <h2 className="text-lg font-semibold text-card-foreground">
          Today
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Your permanent daily routine
        </p>
      </div>

      <div className="overflow-x-auto">
        <div
          className="relative min-w-[760px]"
          style={{
            height: `${minutesToPixels(DAY_END)}px`,
          }}
          onClick={handleTimelineClick}
        >
          {/* Time labels */}
          <div className="absolute inset-y-0 left-0 w-24 border-r border-border bg-background">
            {timeSlots.map((minutes) => {
              if (minutes === DAY_END) {
                return null
              }

              return (
                <div
                  key={minutes}
                  className="absolute left-0 right-0 flex items-start justify-end pr-3"
                  style={{
                    top: `${minutesToPixels(minutes)}px`,
                    height: `${minutesToPixels(GRID_INTERVAL)}px`,
                  }}
                >
                  <span className="text-xs font-medium -translate-y-1/2 text-muted-foreground">
                    {formatTime(minutes)}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Timeline */}
          <div
            className="absolute inset-y-0 right-0 left-24 cursor-crosshair bg-background"
            onClick={handleTimelineClick}
          >
            {/* Grid lines */}
            {timeSlots.map((minutes) => {
              const isHour = minutes % 60 === 0

              if (minutes === DAY_END) {
                return null
              }

              return (
                <div
                  key={minutes}
                  className={[
                    "absolute left-0 right-0 border-t",
                    isHour
                      ? "border-border"
                      : "border-border/50",
                  ].join(" ")}
                  style={{
                    top: `${minutesToPixels(minutes)}px`,
                  }}
                />
              )
            })}

            <div
              className="absolute inset-x-0 border-t border-border"
              style={{
                top: `${minutesToPixels(DAY_END)}px`,
              }}
            />

            {/* Tasks */}
            {tasks.map((task) => {
              const taskHeight = Math.max(
                minutesToPixels(task.duration),
                1,
              )

              return (
                <div
                  key={task.id}
                  className="absolute left-3 right-3"
                  style={{
                    top: `${minutesToPixels(task.startTime)}px`,
                    height: `${taskHeight}px`,
                  }}
                >
                  <TaskItem
                    task={task}
                    onComplete={onComplete}
                    onDelayed={onDelayed}
                    onMissed={onMissed}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}