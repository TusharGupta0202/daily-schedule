"use client"

import { useState } from "react"
import type { ScheduleTask, Task } from "./types/task"
import { useTasks } from "./hooks/use-tasks"
import { YesterdayReport } from "./components/yesterday-report"
import { TimeGrid } from "./components/time-grid"
import { TaskModal } from "./components/task-modal"
import { getYesterdayKey } from "./utils/date"

interface ModalState {
  isOpen: boolean
  task?: Task
  initialStartTime: number
  initialDuration: number
}

type TaskFormData = Omit<
  Task,
  "id" | "createdAt" | "updatedAt" | "active" | "deletedAt"
>

export default function DailySchedule() {
  const {
    scheduleTasks,
    isLoaded,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    toggleTaskDelayed,
    toggleTaskMissed,
    getScheduleForDate,
  } = useTasks()

  const yesterdayTasks = getScheduleForDate(getYesterdayKey())

  const [modalState, setModalState] =
    useState<ModalState>({
      isOpen: false,
      initialStartTime: 0,
      initialDuration: 15,
    })

  const openCreateModal = (startTime = 0) => {
    setModalState({
      isOpen: true,
      initialStartTime: Math.max(
        0,
        Math.min(startTime, 1439),
      ),
      initialDuration: 15,
    })
  }

  const openEditModal = (task: ScheduleTask) => {
    setModalState({
      isOpen: true,
      task,
      initialStartTime: task.startTime,
      initialDuration: task.duration,
    })
  }

  const closeModal = () => {
    setModalState((current) => ({
      ...current,
      isOpen: false,
      task: undefined,
    }))
  }

  const handleSaveTask = (
    taskData: TaskFormData,
  ) => {
    if (modalState.task) {
      return updateTask(
        modalState.task.id,
        taskData,
      )
    }

    return addTask(taskData)
  }

  const handleDeleteTask = (taskId: string) => {
    const task = scheduleTasks.find(
      (item) => item.id === taskId,
    )

    if (!task) return

    const confirmed = window.confirm(
      `Delete "${task.title}" from your permanent daily routine?`,
    )

    if (!confirmed) return

    deleteTask(taskId)
  }

  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-background">
        <div className="max-w-6xl px-4 py-8 mx-auto sm:px-6 lg:px-8">
          <div className="p-8 text-center border shadow-sm rounded-xl border-border bg-card">
            <p className="text-sm text-muted-foreground">
              Loading your daily routine...
            </p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-6xl px-4 py-8 mx-auto space-y-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-wide uppercase text-primary">
              Daily Scheduler
            </p>

            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Your Daily Routine
            </h1>

            <p className="max-w-2xl mt-2 text-sm leading-6 text-muted-foreground">
              One permanent routine, executed every day.
              Change it only when your routine changes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openCreateModal()}
            className="inline-flex items-center justify-center h-10 px-4 text-sm font-medium transition-colors rounded-md shrink-0 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            New Task
          </button>
        </header>

        <YesterdayReport tasks={yesterdayTasks} />

        <div
          className="w-full h-px bg-border"
          aria-hidden="true"
        />

        <TimeGrid
          tasks={scheduleTasks}
          onComplete={toggleTaskCompletion}
          onDelayed={toggleTaskDelayed}
          onMissed={toggleTaskMissed}
          onEdit={openEditModal}
          onDelete={handleDeleteTask}
          onCreateAt={openCreateModal}
        />
      </div>

      <TaskModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        onSave={handleSaveTask}
        task={modalState.task}
        initialStartTime={modalState.initialStartTime}
        initialDuration={modalState.initialDuration}
      />
    </main>
  )
}