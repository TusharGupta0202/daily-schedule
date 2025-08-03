"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Edit, Trash2, GripVertical } from "lucide-react"
import type { Task } from "../types/task"
import { formatTime, minutesToPixels } from "../utils/time"

interface TaskItemProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onToggleComplete: (id: string) => void
  onDragStart?: (e: React.DragEvent, task: Task) => void
  style?: React.CSSProperties
}

export function TaskItem({ task, onEdit, onDelete, onToggleComplete, onDragStart, style }: TaskItemProps) {
  const [isHovered, setIsHovered] = useState(false)
  const height = minutesToPixels(task.duration)

  const handleDragStart = (e: React.DragEvent) => {
    if (onDragStart) {
      onDragStart(e, task)
    }
  }

  return (
    <Card
      className={`absolute left-0 right-0 mx-1 p-3 cursor-pointer transition-all duration-200 border-l-4 ${
        task.completed ? "bg-green-50 border-l-green-500 opacity-75" : "bg-white border-l-blue-500 hover:shadow-md"
      }`}
      style={{
        height: `${height}px`,
        minHeight: "60px",
        ...style,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      draggable
      onDragStart={handleDragStart}
    >
      <div className="flex items-start justify-between h-full">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <Checkbox
            checked={task.completed}
            onCheckedChange={() => onToggleComplete(task.id)}
            className="mt-0.5 flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h4
              className={`font-medium text-sm leading-tight ${
                task.completed ? "line-through text-muted-foreground" : ""
              }`}
            >
              {task.title}
            </h4>
            <p className="text-xs text-muted-foreground mt-1">
              {formatTime(task.startTime)} - {formatTime(task.startTime + task.duration)}
            </p>
            {task.description && (
              <p className={`text-xs mt-1 line-clamp-2 ${task.completed ? "text-muted-foreground" : "text-gray-600"}`}>
                {task.description}
              </p>
            )}
          </div>
        </div>

        {isHovered && (
          <div className="flex items-center gap-1 ml-2">
            <Button
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation()
                onEdit(task)
              }}
            >
              <Edit className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
              onClick={(e) => {
                e.stopPropagation()
                onDelete(task.id)
              }}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
            <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
          </div>
        )}
      </div>
    </Card>
  )
}
