export const taskReducer = (state = { tasks: [], undo: null }, action) => {
  const { tasks, undo } = state
  switch (action.type) {
    case 'todo/add': {
      return { tasks: [...tasks, action.task], undo: { type: 'remove', id: action.task.id } }
    }
    case 'todo/delete': {
      const index = tasks.findIndex(task => task.id === action.id)
      if (index === -1) return state
      return {
        tasks: tasks.filter(task => task.id !== action.id),
        undo: { type: 'restore', task: tasks[index], index },
      }
    }
    case 'todo/edit': {
      return {
        ...state,
        tasks: tasks.map(task => task.id === action.id ? { ...task, title: action.title, dueDate: action.dueDate, category: action.category } : task),
      }
    }
    case 'todo/toggle': {
      return {
        ...state,
        tasks: tasks.map(task => task.id === action.id
          ? { ...task, completedAt: task.completedAt === null ? action.now : null }
          : task),
      }
    }
    case 'todo/undo': {
      if (!undo) return state
      if (undo.type === 'remove') {
        return { tasks: tasks.filter(task => task.id !== undo.id), undo: null }
      }
      const restored = [...tasks]
      restored.splice(undo.index, 0, undo.task)
      return { tasks: restored, undo: null }
    }
    default: {
      return state
    }
  }
}