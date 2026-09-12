"use client"

import { Minus, Plus } from "lucide-react"
import { getMaxDuration, MIN_TASK_DURATION } from "../utils/time"

interface DurationInputProps {
  value: number
  startTime: number
  onChange: (duration: number) => void
  disabled?: boolean
}

export function DurationInput({
  value,
  startTime,
  onChange,
  disabled = false,
}: DurationInputProps) {
  const maxDuration = getMaxDuration(startTime)

  const safeMaxDuration = Math.max(
    MIN_TASK_DURATION,
    maxDuration,
  )

  const safeValue = Math.min(
    Math.max(value, MIN_TASK_DURATION),
    safeMaxDuration,
  )

  const updateDuration = (nextValue: number) => {
    const clampedValue = Math.min(
      Math.max(
        Math.round(nextValue),
        MIN_TASK_DURATION,
      ),
      safeMaxDuration,
    )

    onChange(clampedValue)
  }

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const parsedValue = Number(event.target.value)

    if (!Number.isFinite(parsedValue)) {
      return
    }

    updateDuration(parsedValue)
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">
        Duration
      </label>

      <div className="flex items-center h-10 border rounded-md border-input bg-background">
        <button
          type="button"
          onClick={() => updateDuration(safeValue - 1)}
          disabled={
            disabled || safeValue <= MIN_TASK_DURATION
          }
          className="flex items-center justify-center w-10 h-full transition-colors border-r border-input text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Decrease duration"
        >
          <Minus className="w-4 h-4" />
        </button>

        <input
          type="number"
          min={MIN_TASK_DURATION}
          max={safeMaxDuration}
          step={1}
          value={safeValue}
          onChange={handleInputChange}
          disabled={disabled}
          className="flex-1 h-full min-w-0 px-3 text-sm font-medium text-center bg-transparent border-0 outline-none focus:ring-0"
          aria-label="Duration in minutes"
        />

        <button
          type="button"
          onClick={() => updateDuration(safeValue + 1)}
          disabled={
            disabled || safeValue >= safeMaxDuration
          }
          className="flex items-center justify-center w-10 h-full transition-colors border-l border-input text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Increase duration"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-muted-foreground">
        Minutes · maximum {safeMaxDuration} min from this start time
      </p>
    </div>
  )
}