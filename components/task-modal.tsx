"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"
import type { Task } from "../types/task"
import { formatTime, getMaxDuration } from "../utils/time"
import { DurationInput } from "./duration-input"

interface TaskModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (
    taskData: Omit<
      Task,
      "id" | "createdAt" | "updatedAt" | "active" | "deletedAt"
    >,
  ) => boolean | void
  task?: Task
  initialStartTime?: number
  initialDuration?: number
}

function formatTimeInput(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60

  return `${hours.toString().padStart(2, "0")}:${mins
    .toString()
    .padStart(2, "0")}`
}

function parseTimeInput(value: string): number {
  const [hours, minutes] = value.split(":").map(Number)

  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes)
  ) {
    return 0
  }

  return hours * 60 + minutes
}

export function TaskModal({
  isOpen,
  onClose,
  onSave,
  task,
  initialStartTime = 0,
  initialDuration = 15,
}: TaskModalProps) {
  const isEditing = Boolean(task)

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [startTime, setStartTime] = useState(initialStartTime)
  const [duration, setDuration] = useState(initialDuration)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!isOpen) return

    if (task) {
      setTitle(task.title)
      setDescription(task.description ?? "")
      setStartTime(task.startTime)
      setDuration(task.duration)
    } else {
      const safeStartTime = Math.max(
        0,
        Math.min(initialStartTime, 1439),
      )

      const maxDuration = getMaxDuration(safeStartTime)

      setTitle("")
      setDescription("")
      setStartTime(safeStartTime)
      setDuration(
        Math.min(
          Math.max(initialDuration, 1),
          Math.max(1, maxDuration),
        ),
      )
    }

    setError("")
  }, [
    isOpen,
    task,
    initialStartTime,
    initialDuration,
  ])

  useEffect(() => {
    const maxDuration = getMaxDuration(startTime)

    if (maxDuration <= 0) {
      setDuration(1)
      return
    }

    setDuration((currentDuration) =>
      Math.min(
        Math.max(currentDuration, 1),
        maxDuration,
      ),
    )
  }, [startTime])

  if (!isOpen) return null

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    const trimmedTitle = title.trim()

    if (!trimmedTitle) {
      setError("Please enter a task title.")
      return
    }

    if (startTime < 0 || startTime >= 1440) {
      setError("Please choose a valid start time.")
      return
    }

    const maxDuration = getMaxDuration(startTime)

    if (duration < 1 || duration > maxDuration) {
      setError(
        `This task can be at most ${maxDuration} minutes long from the selected start time.`,
      )
      return
    }

    const result = onSave({
      title: trimmedTitle,
      description: description.trim() || undefined,
      startTime,
      duration,
    })

    if (result === false) {
      setError(
        "This task could not be saved. It may overlap another task or fall outside the day.",
      )
      return
    }

    onClose()
  }

  const handleTimeChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const nextStartTime = parseTimeInput(event.target.value)

    if (
      Number.isFinite(nextStartTime) &&
      nextStartTime >= 0 &&
      nextStartTime < 1440
    ) {
      setStartTime(nextStartTime)
    }
  }

  const endTime = Math.min(
    startTime + duration,
    1440,
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-md border shadow-xl rounded-xl border-border bg-card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-semibold text-card-foreground"
            >
              {isEditing
                ? "Edit Task"
                : "Create New Task"}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {isEditing
                ? "Changes apply to your permanent daily routine."
                : "This task will repeat every day until you change or delete it."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 transition-colors rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 space-y-5"
        >
          <div className="space-y-2">
            <label
              htmlFor="task-title"
              className="text-sm font-medium text-foreground"
            >
              Task Title
            </label>

            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="e.g. Cycling and exercise"
              autoFocus
              className="flex w-full h-10 px-3 py-2 text-sm transition-shadow border rounded-md outline-none border-input bg-background placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="task-description"
              className="text-sm font-medium text-foreground"
            >
              Description
              <span className="ml-1 font-normal text-muted-foreground">
                (optional)
              </span>
            </label>

            <textarea
              id="task-description"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Add any useful details..."
              rows={3}
              className="w-full px-3 py-2 text-sm transition-shadow border rounded-md outline-none resize-none border-input bg-background placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="task-start-time"
              className="text-sm font-medium text-foreground"
            >
              Start Time
            </label>

            <input
              id="task-start-time"
              type="time"
              value={formatTimeInput(startTime)}
              onChange={handleTimeChange}
              className="flex w-full h-10 px-3 py-2 text-sm transition-shadow border rounded-md outline-none border-input bg-background focus:ring-2 focus:ring-ring"
            />

            <p className="text-xs text-muted-foreground">
              {formatTime(startTime)}
              {" · "}
              Ends at {formatTime(endTime)}
            </p>
          </div>

          <DurationInput
            value={duration}
            startTime={startTime}
            onChange={setDuration}
          />

          {error && (
            <div className="px-3 py-2 text-sm border rounded-md border-destructive/30 bg-destructive/5 text-destructive">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium transition-colors border rounded-md border-input bg-background hover:bg-muted"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium transition-colors rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isEditing
                ? "Save Changes"
                : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}