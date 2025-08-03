"use client"

import { useState, useEffect } from "react"
import type { Task } from "../types/task"

const STORAGE_KEY = "daily-schedule-tasks"

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])

  // Load tasks from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsedTasks: Task[] = JSON.parse(stored)
      // Reset completion status daily
      const today = new Date().toDateString()
      const updatedTasks = parsedTasks.map((task) => ({
        ...task,
        completed: task.createdAt === today ? task.completed : false,
      }))
      setTasks(updatedTasks)
    }
  }, [])

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  const addTask = (task: Omit<Task, "id" | "createdAt">) => {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
      createdAt: new Date().toDateString(),
    }
    setTasks((prev) => [...prev, newTask])
    return newTask
  }

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...updates } : task)))
  }

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }

  const toggleTaskCompletion = (id: string) => {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)))
  }

  const getTasksInTimeRange = (startTime: number, endTime: number) => {
    return tasks.filter((task) => {
      const taskEnd = task.startTime + task.duration
      return task.startTime < endTime && taskEnd > startTime
    })
  }

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    getTasksInTimeRange,
  }
}
