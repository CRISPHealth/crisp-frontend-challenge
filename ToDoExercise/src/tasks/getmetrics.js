export const getMetrics = (tasks) => {
  const completed = tasks.filter(task => task.completedAt !== null)
  const totalDuration = completed.reduce(
    (total, task) => total + Math.max(0, task.completedAt - task.createdAt), 0,
  )

  return {
    completed: completed.length,
    open: tasks.length - completed.length,
    average: completed.length ? totalDuration / completed.length : null,
  }
}