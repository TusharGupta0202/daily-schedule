import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Circle, Target } from "lucide-react"
import type { Task } from "../types/task"

interface ProgressTrackerProps {
  tasks: Task[]
}

export function ProgressTracker({ tasks }: ProgressTrackerProps) {
  const completedTasks = tasks.filter((task) => task.completed).length
  const totalTasks = tasks.length
  const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Target className="h-5 w-5" />
          Daily Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Completed: {completedTasks}
          </span>
          <span className="flex items-center gap-1">
            <Circle className="h-4 w-4 text-gray-400" />
            Remaining: {totalTasks - completedTasks}
          </span>
        </div>
        <Progress value={progressPercentage} className="h-2" />
        <p className="text-xs text-muted-foreground text-center">
          {Math.round(progressPercentage)}% of daily tasks completed
        </p>
      </CardContent>
    </Card>
  )
}
