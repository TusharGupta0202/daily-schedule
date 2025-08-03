"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"
import { Card } from "@/components/ui/card"
import type { Task } from "../types/task"
import { TaskItem } from "./task-item"
import { getTimeSlots, minutesToPixels, pixelsToMinutes, snapToGrid } from "../utils/time"

interface TimeGridProps {
  tasks: Task[]
  onCreateTask: (startTime: number, duration: number) => void
  onEditTask: (task: Task) => void
  onDeleteTask: (id: string) => void
  onToggleComplete: (id: string) => void
  onUpdateTask: (id: string, updates: Partial<Task>) => void
}

export function TimeGrid({
  tasks,
  onCreateTask,
  onEditTask,
  onDeleteTask,
  onToggleComplete,
  onUpdateTask,
}: TimeGridProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState<{ x: number; y: number; time: number } | null>(null)
  const [dragEnd, setDragEnd] = useState<{ x: number; y: number; time: number } | null>(null)
  const [draggedTask, setDraggedTask] = useState<Task | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  const timeSlots = getTimeSlots()

  const getTimeFromPosition = useCallback((y: number): number => {
    if (!gridRef.current) return 0
    const rect = gridRef.current.getBoundingClientRect()
    const relativeY = y - rect.top
    const minutes = pixelsToMinutes(relativeY)
    return snapToGrid(Math.max(0, Math.min(minutes, 19 * 60)), 30)
  }, [])

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("time-slot")) {
      const time = getTimeFromPosition(e.clientY)
      setDragStart({ x: e.clientX, y: e.clientY, time })
      setIsDragging(true)
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && dragStart) {
      const time = getTimeFromPosition(e.clientY)
      setDragEnd({ x: e.clientX, y: e.clientY, time })
    }
  }

  const handleMouseUp = () => {
    if (isDragging && dragStart && dragEnd) {
      const startTime = Math.min(dragStart.time, dragEnd.time)
      const endTime = Math.max(dragStart.time, dragEnd.time)
      const duration = Math.max(30, endTime - startTime)

      onCreateTask(startTime, duration)
    }

    setIsDragging(false)
    setDragStart(null)
    setDragEnd(null)
  }

  const handleTaskDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleTaskDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }

  const handleTaskDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (draggedTask) {
      const newStartTime = getTimeFromPosition(e.clientY)
      onUpdateTask(draggedTask.id, { startTime: newStartTime })
      setDraggedTask(null)
    }
  }

  const renderDragPreview = () => {
    if (!isDragging || !dragStart || !dragEnd) return null

    const startTime = Math.min(dragStart.time, dragEnd.time)
    const endTime = Math.max(dragStart.time, dragEnd.time)
    const duration = Math.max(30, endTime - startTime)
    const top = minutesToPixels(startTime)
    const height = minutesToPixels(duration)

    return (
      <div
        className="absolute left-1 right-1 bg-blue-200 border-2 border-blue-400 border-dashed rounded opacity-50 pointer-events-none"
        style={{
          top: `${top}px`,
          height: `${height}px`,
        }}
      />
    )
  }

  return (
    <Card className="relative overflow-hidden">
      <div className="flex">
        {/* Time labels */}
        <div className="w-20 flex-shrink-0 border-r">
          {timeSlots.map((slot, index) => (
            <div
              key={`${slot.hour}-${slot.minute}`}
              className="h-[60px] flex items-start justify-end pr-2 pt-1 text-xs text-muted-foreground border-b border-gray-100"
            >
              {slot.minute === 0 && <span className="font-medium">{slot.label}</span>}
            </div>
          ))}
        </div>

        {/* Task area */}
        <div
          ref={gridRef}
          className="flex-1 relative cursor-crosshair"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onDragOver={handleTaskDragOver}
          onDrop={handleTaskDrop}
        >
          {/* Grid lines */}
          {timeSlots.map((slot, index) => (
            <div
              key={`grid-${slot.hour}-${slot.minute}`}
              className={`time-slot h-[60px] border-b ${
                slot.minute === 0 ? "border-gray-200" : "border-gray-100"
              } hover:bg-gray-50`}
            />
          ))}

          {/* Tasks */}
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onToggleComplete={onToggleComplete}
              onDragStart={handleTaskDragStart}
              style={{
                top: `${minutesToPixels(task.startTime)}px`,
                zIndex: draggedTask?.id === task.id ? 10 : 1,
              }}
            />
          ))}

          {/* Drag preview */}
          {renderDragPreview()}
        </div>
      </div>
    </Card>
  )
}
