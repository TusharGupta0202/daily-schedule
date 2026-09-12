"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import type {
  DailyResult,
  ScheduleTask,
  Task,
  TaskStatus,
} from "../types/task"
import {
  DAY_END,
  MIN_TASK_DURATION,
  fitsWithinDay,
} from "../utils/time"
import {
  getTodayKey,
  toDateKey,
} from "../utils/date"

const TASKS_STORAGE_KEY = "daily-scheduler:tasks"
const RESULTS_STORAGE_KEY = "daily-scheduler:daily-results"

function createId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function loadTasks(): Task[] {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const stored = window.localStorage.getItem(TASKS_STORAGE_KEY)

    if (!stored) {
      return []
    }

    const parsed = JSON.parse(stored)

    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed
  } catch {
    return []
  }
}

function loadResults(): DailyResult[] {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const stored = window.localStorage.getItem(RESULTS_STORAGE_KEY)

    if (!stored) {
      return []
    }

    const parsed = JSON.parse(stored)

    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed
  } catch {
    return []
  }
}

function saveTasks(tasks: Task[]): void {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.setItem(
    TASKS_STORAGE_KEY,
    JSON.stringify(tasks),
  )
}

function saveResults(results: DailyResult[]): void {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.setItem(
    RESULTS_STORAGE_KEY,
    JSON.stringify(results),
  )
}

function hasOverlap(
  tasks: Task[],
  startTime: number,
  duration: number,
  excludedTaskId?: string,
): boolean {
  const endTime = startTime + duration

  return tasks.some((task) => {
    if (!task.active || task.id === excludedTaskId) {
      return false
    }

    const taskEnd = task.startTime + task.duration

    return startTime < taskEnd && endTime > task.startTime
  })
}

function existedOnDate(
  task: Task,
  date: string,
): boolean {
  const createdDate = toDateKey(
    new Date(task.createdAt),
  )

  if (createdDate > date) {
    return false
  }

  if (!task.active) {
    if (!task.deletedAt) {
      return false
    }

    const deletedDate = toDateKey(
      new Date(task.deletedAt),
    )

    if (deletedDate < date) {
      return false
    }
  }

  return true
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [results, setResults] = useState<DailyResult[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  const todayKey = getTodayKey()

  useEffect(() => {
    setTasks(loadTasks())
    setResults(loadResults())
    setIsLoaded(true)
  }, [])

  const activeTasks = useMemo(() => {
    return tasks
      .filter((task) => task.active)
      .sort((a, b) => a.startTime - b.startTime)
  }, [tasks])

  const todayResults = useMemo(() => {
    return results.filter(
      (result) => result.date === todayKey,
    )
  }, [results, todayKey])

  const scheduleTasks = useMemo<ScheduleTask[]>(() => {
    return activeTasks.map((task) => {
      const result = todayResults.find(
        (item) => item.taskId === task.id,
      )

      return {
        ...task,
        result:
          result ?? {
            taskId: task.id,
            date: todayKey,
            status: "NONE",
            completedAt: null,
          },
      }
    })
  }, [activeTasks, todayResults, todayKey])

  const addTask = useCallback(
    (
      taskData: Omit<
        Task,
        "id" | "createdAt" | "updatedAt" | "active" | "deletedAt"
      >,
    ) => {
      const duration = Math.max(
        MIN_TASK_DURATION,
        taskData.duration,
      )

      if (
        !fitsWithinDay(
          taskData.startTime,
          duration,
        )
      ) {
        return false
      }

      if (
        hasOverlap(
          tasks,
          taskData.startTime,
          duration,
        )
      ) {
        return false
      }

      const now = new Date().toISOString()

      const newTask: Task = {
        id: createId(),
        title: taskData.title.trim(),
        description:
          taskData.description?.trim() || undefined,
        startTime: taskData.startTime,
        duration,
        createdAt: now,
        updatedAt: now,
        active: true,
        deletedAt: null,
      }

      setTasks((currentTasks) => {
        const updatedTasks = [
          ...currentTasks,
          newTask,
        ]

        saveTasks(updatedTasks)

        return updatedTasks
      })

      return true
    },
    [tasks],
  )

  const updateTask = useCallback(
    (
      taskId: string,
      updates: Partial<
        Pick<
          Task,
          "title" | "description" | "startTime" | "duration"
        >
      >,
    ) => {
      const existingTask = tasks.find(
        (task) => task.id === taskId,
      )

      if (!existingTask || !existingTask.active) {
        return false
      }

      const nextStartTime =
        updates.startTime ?? existingTask.startTime

      const nextDuration =
        updates.duration ?? existingTask.duration

      if (
        !fitsWithinDay(
          nextStartTime,
          nextDuration,
        )
      ) {
        return false
      }

      if (
        hasOverlap(
          tasks,
          nextStartTime,
          nextDuration,
          taskId,
        )
      ) {
        return false
      }

      setTasks((currentTasks) => {
        const updatedTasks = currentTasks.map((task) => {
          if (task.id !== taskId) {
            return task
          }

          return {
            ...task,
            ...updates,
            title:
              updates.title !== undefined
                ? updates.title.trim()
                : task.title,
            description:
              updates.description !== undefined
                ? updates.description.trim() || undefined
                : task.description,
            startTime: nextStartTime,
            duration: nextDuration,
            updatedAt: new Date().toISOString(),
          }
        })

        saveTasks(updatedTasks)

        return updatedTasks
      })

      return true
    },
    [tasks],
  )

  const deleteTask = useCallback((taskId: string) => {
    setTasks((currentTasks) => {
      const updatedTasks = currentTasks.map((task) => {
        if (task.id !== taskId) {
          return task
        }

        return {
          ...task,
          active: false,
          deletedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      })

      saveTasks(updatedTasks)

      return updatedTasks
    })
  }, [])

  const setTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const existingTask = tasks.find(
        (task) => task.id === taskId,
      )

      if (!existingTask || !existingTask.active) {
        return false
      }

      setResults((currentResults) => {
        const existingIndex =
          currentResults.findIndex(
            (result) =>
              result.taskId === taskId &&
              result.date === todayKey,
          )

        const completedAt =
          status === "COMPLETED" ||
          status === "DELAYED"
            ? new Date().toISOString()
            : null

        const nextResult: DailyResult = {
          taskId,
          date: todayKey,
          status,
          completedAt,
        }

        let updatedResults: DailyResult[]

        if (existingIndex === -1) {
          updatedResults = [
            ...currentResults,
            nextResult,
          ]
        } else {
          updatedResults = [...currentResults]

          updatedResults[existingIndex] =
            nextResult
        }

        saveResults(updatedResults)

        return updatedResults
      })

      return true
    },
    [tasks, todayKey],
  )

  const toggleTaskCompletion = useCallback(
    (taskId: string) => {
      const currentResult = todayResults.find(
        (result) => result.taskId === taskId,
      )

      const nextStatus =
        currentResult?.status === "COMPLETED"
          ? "NONE"
          : "COMPLETED"

      return setTaskStatus(taskId, nextStatus)
    },
    [setTaskStatus, todayResults],
  )

  const toggleTaskDelayed = useCallback(
    (taskId: string) => {
      const currentResult = todayResults.find(
        (result) => result.taskId === taskId,
      )

      const nextStatus =
        currentResult?.status === "DELAYED"
          ? "NONE"
          : "DELAYED"

      return setTaskStatus(taskId, nextStatus)
    },
    [setTaskStatus, todayResults],
  )

  const toggleTaskMissed = useCallback(
    (taskId: string) => {
      const currentResult = todayResults.find(
        (result) => result.taskId === taskId,
      )

      const nextStatus =
        currentResult?.status === "MISSED"
          ? "NONE"
          : "MISSED"

      return setTaskStatus(taskId, nextStatus)
    },
    [setTaskStatus, todayResults],
  )

  const getResultsForDate = useCallback(
    (date: string) => {
      return results.filter(
        (result) => result.date === date,
      )
    },
    [results],
  )

  const getScheduleForDate = useCallback(
    (date: string): ScheduleTask[] => {
      return tasks
        .filter((task) => existedOnDate(task, date))
        .sort((a, b) => a.startTime - b.startTime)
        .map((task) => {
          const result = results.find(
            (item) =>
              item.taskId === task.id &&
              item.date === date,
          )

          return {
            ...task,
            result:
              result ?? {
                taskId: task.id,
                date,
                status: "NONE",
                completedAt: null,
              },
          }
        })
    },
    [tasks, results],
  )

  return {
    tasks,
    activeTasks,
    scheduleTasks,
    results,
    todayResults,
    isLoaded,

    addTask,
    updateTask,
    deleteTask,

    setTaskStatus,
    toggleTaskCompletion,
    toggleTaskDelayed,
    toggleTaskMissed,

    getResultsForDate,
    getScheduleForDate,

    dayStart: 0,
    dayEnd: DAY_END,
  }
}