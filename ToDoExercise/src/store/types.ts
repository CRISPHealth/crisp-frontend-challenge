export type Task = {
  id: string
  title: string
  completed: boolean
  createdAt: number
  completedAt: number | null
}

export type HistoryEntry =
  { type: 'add'; task: Task } | { type: 'delete'; task: Task; index: number }

export type TasksState = {
  items: Task[]
  history: {
    past: HistoryEntry[] // top of this stack is most recent entry
    future: HistoryEntry[] // top of this stack is most recent undo
  }
}
