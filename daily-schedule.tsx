"use client"

import { useState } from "react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Calendar } from "lucide-react"
import { useTasks } from "./hooks/use-tasks"
import { TimeGrid } from "./components/time-grid"
import { TaskModal } from "./components/task-modal"
import { ProgressTracker } from "./components/progress-tracker"
import type { Task } from "./types/task"

export default function DailySchedule() {
  const { tasks, addTask, updateTask, deleteTask, toggleTaskCompletion } = useTasks()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [modalInitialTime, setModalInitialTime] = useState(0)
  const [modalInitialDuration, setModalInitialDuration] = useState(30)

  const handleCreateTask = (startTime: number, duration: number) => {
    setModalInitialTime(startTime)
    setModalInitialDuration(duration)
    setEditingTask(null)
    setIsModalOpen(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setIsModalOpen(true)
  }

  const handleSaveTask = (taskData: Omit<Task, "id" | "createdAt">) => {
    if (editingTask) {
      updateTask(editingTask.id, taskData)
    } else {
      addTask(taskData)
    }
  }

  const handleNewTaskClick = () => {
    const now = new Date()
    const currentHour = now.getHours()
    const currentMinute = now.getMinutes()

    // Calculate minutes from 5:00 AM
    let startTime = 0
    if (currentHour >= 5) {
      startTime = (currentHour - 5) * 60 + Math.round(currentMinute / 30) * 30
    } else {
      // Next day after midnight
      startTime = (currentHour + 19) * 60 + Math.round(currentMinute / 30) * 30
    }

    handleCreateTask(startTime, 60)
  }

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Calendar className="h-6 w-6 text-blue-600" />
                <div>
                  <CardTitle className="text-2xl">Daily Schedule</CardTitle>
                  <p className="text-muted-foreground">{today}</p>
                </div>
              </div>
              <Button onClick={handleNewTaskClick} className="gap-2">
                <Plus className="h-4 w-4" />
                New Task
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Progress Tracker */}
        <ProgressTracker tasks={tasks} />

        {/* Schedule Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Schedule (5:00 AM - 12:00 AM)</h2>
            <p className="text-sm text-muted-foreground">Click and drag to create tasks • Drag tasks to move them</p>
          </div>

          <TimeGrid
            tasks={tasks}
            onCreateTask={handleCreateTask}
            onEditTask={handleEditTask}
            onDeleteTask={deleteTask}
            onToggleComplete={toggleTaskCompletion}
            onUpdateTask={updateTask}
          />
        </div>

        {/* Task Modal */}
        <TaskModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setEditingTask(null)
          }}
          onSave={handleSaveTask}
          task={editingTask || undefined}
          initialStartTime={modalInitialTime}
          initialDuration={modalInitialDuration}
        />
      </div>
    </div>
  )
}
