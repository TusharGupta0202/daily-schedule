"use client"

import {
  Check,
  CircleAlert,
  Clock3,
  Pencil,
  Timer,
  Trash2,
} from "lucide-react"
import type { ScheduleTask } from "../types/task"
import { formatTime } from "../utils/time"

interface TaskItemProps {
  task: ScheduleTask
  onComplete: (taskId: string) => void
  onDelayed: (taskId: string) => void
  onMissed: (taskId: string) => void
  onEdit: (task: ScheduleTask) => void
  onDelete: (taskId: string) => void
}

export function TaskItem({
  task,
  onComplete,
  onDelayed,
  onMissed,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const startTime = task.startTime
  const endTime = Math.min(
    task.startTime + task.duration,
    24 * 60,
  )

  const status = task.result.status
  const isCompleted = status === "COMPLETED"
  const isDelayed = status === "DELAYED"
  const isMissed = status === "MISSED"

  const completedAt = task.result.completedAt
    ? new Date(task.result.completedAt)
    : null

  const completedAtLabel =
    completedAt && !Number.isNaN(completedAt.getTime())
      ? completedAt.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })
      : null

  return (
    <article
      className={[
        "group relative h-full min-h-0 overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md",
        isCompleted
          ? "border-primary/30"
          : isDelayed
            ? "border-amber-500/40"
            : isMissed
              ? "border-destructive/30"
              : "border-border",
      ].join(" ")}
    >
      <div
        className={[
          "absolute inset-y-0 left-0 w-1",
          isCompleted
            ? "bg-primary"
            : isDelayed
              ? "bg-amber-500"
              : isMissed
                ? "bg-destructive"
                : "bg-primary/70",
        ].join(" ")}
        aria-hidden="true"
      />

      <div className="flex flex-col h-full min-h-0 p-2 pl-3">
        <div className="flex items-start min-h-0 gap-2">
          <div
            className={[
              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border",
              isCompleted
                ? "border-primary bg-primary text-primary-foreground"
                : isDelayed
                  ? "border-amber-500 bg-amber-500 text-white"
                  : isMissed
                    ? "border-destructive bg-destructive text-destructive-foreground"
                    : "border-border bg-background",
            ].join(" ")}
            aria-hidden="true"
          >
            {isCompleted && (
              <Check className="h-3.5 w-3.5" />
            )}

            {isDelayed && (
              <Timer className="h-3.5 w-3.5" />
            )}

            {isMissed && (
              <CircleAlert className="h-3.5 w-3.5" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-1">
              <h3
                className={[
                  "truncate text-sm font-semibold",
                  isCompleted
                    ? "text-muted-foreground line-through"
                    : "text-card-foreground",
                ].join(" ")}
              >
                {task.title}
              </h3>

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onEdit(task)}
                  className="p-1 transition-colors rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label={`Edit ${task.title}`}
                  title="Edit task"
                >
                  <Pencil className="w-3 h-3" />
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  className="p-1 transition-colors rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  aria-label={`Delete ${task.title}`}
                  title="Delete task"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock3 className="w-3 h-3 shrink-0" />

              <span>
                {formatTime(startTime)} – {formatTime(endTime)}
              </span>

              <span>· {task.duration} min</span>
            </div>

            {task.description && (
              <p className="mt-1 line-clamp-1 text-[11px] leading-4 text-muted-foreground">
                {task.description}
              </p>
            )}

            <div className="mt-1.5 flex items-center gap-1">
              <button
                type="button"
                onClick={() => onComplete(task.id)}
                className={[
                  "inline-flex items-center gap-1 rounded-md border px-1.5 py-1 text-[10px] font-medium transition-colors",
                  isCompleted
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted",
                ].join(" ")}
              >
                <Check className="w-3 h-3" />
                Done
              </button>

              <button
                type="button"
                onClick={() => onDelayed(task.id)}
                className={[
                  "inline-flex items-center gap-1 rounded-md border px-1.5 py-1 text-[10px] font-medium transition-colors",
                  isDelayed
                    ? "border-amber-500 bg-amber-500 text-white"
                    : "border-border bg-background text-foreground hover:bg-muted",
                ].join(" ")}
              >
                <Timer className="w-3 h-3" />
                Delayed
              </button>

              <button
                type="button"
                onClick={() => onMissed(task.id)}
                className={[
                  "inline-flex items-center gap-1 rounded-md border px-1.5 py-1 text-[10px] font-medium transition-colors",
                  isMissed
                    ? "border-destructive bg-destructive text-destructive-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted",
                ].join(" ")}
              >
                <CircleAlert className="w-3 h-3" />
                Missed
              </button>

              {completedAtLabel && (
                <span className="ml-auto truncate text-[10px] text-muted-foreground">
                  {isDelayed ? "Completed " : "At "}
                  {completedAtLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}