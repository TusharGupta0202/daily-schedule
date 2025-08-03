"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import type { Task } from "../types/task"
import { formatTime } from "../utils/time"

interface TaskModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (task: Omit<Task, "id" | "createdAt">) => void
  task?: Task
  initialStartTime?: number
  initialDuration?: number
}

export function TaskModal({
  isOpen,
  onClose,
  onSave,
  task,
  initialStartTime = 0,
  initialDuration = 30,
}: TaskModalProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [startTime, setStartTime] = useState(initialStartTime)
  const [duration, setDuration] = useState(initialDuration)

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description || "")
      setStartTime(task.startTime)
      setDuration(task.duration)
    } else {
      setTitle("")
      setDescription("")
      setStartTime(initialStartTime)
      setDuration(initialDuration)
    }
  }, [task, initialStartTime, initialDuration, isOpen])

  const handleSave = () => {
    if (!title.trim()) return

    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      startTime,
      duration,
      completed: task?.completed || false,
    })

    onClose()
  }

  const handleStartTimeChange = (value: string) => {
    const minutes = Number.parseInt(value) || 0
    setStartTime(Math.max(0, Math.min(minutes, 19 * 60))) // 0 to 19 hours
  }

  const handleDurationChange = (value: string) => {
    const minutes = Number.parseInt(value) || 30
    setDuration(Math.max(30, Math.min(minutes, 480))) // 30 minutes to 8 hours
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{task ? "Edit Task" : "Create New Task"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Task Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title..."
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add task description..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <div className="text-sm text-muted-foreground">{formatTime(startTime)}</div>
              <Input
                id="startTime"
                type="number"
                value={startTime}
                onChange={(e) => handleStartTimeChange(e.target.value)}
                min="0"
                max="1140"
                step="30"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (min)</Label>
              <Input
                id="duration"
                type="number"
                value={duration}
                onChange={(e) => handleDurationChange(e.target.value)}
                min="30"
                max="480"
                step="30"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!title.trim()}>
            {task ? "Update" : "Create"} Task
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
