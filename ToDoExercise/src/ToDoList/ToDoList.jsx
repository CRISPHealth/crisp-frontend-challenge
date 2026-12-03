import './ToDoList.css';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Task from './Task';
import {
  addTask,
  deleteTask,
  editTaskName,
  redo,
  toggleComplete,
  undo,
} from '../store/tasksSlice';

export default function ToDoList() {
  const [taskName, setTaskName] = useState('');
  const dispatch = useDispatch();
  const tasks = useSelector((state) => state.tasks.tasks);
  const history = useSelector((state) => state.tasks.history);
  const redoHistory = useSelector((state) => state.tasks.redoHistory);

  function handleAddTask(e) {
    e.preventDefault();
    if (!taskName.trim()) return;

    dispatch(addTask(taskName));
    setTaskName('');
  }

  const orderedTasks = [...tasks].sort(
    (a, b) => Number(Boolean(a.completed)) - Number(Boolean(b.completed))
  );

  return (
    <>
      <form className="todo-form" onSubmit={handleAddTask}>
        <input
          type="text"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          placeholder="New task"
        />
        <button type="submit" disabled={!taskName.trim()}>
          Add
        </button>
        <button type="button" onClick={() => dispatch(undo())} disabled={history.length === 0}>
          Undo
        </button>
        <button type="button" onClick={() => dispatch(redo())} disabled={redoHistory.length === 0}>
          Redo
        </button>
      </form>

      <div className="todo-list">
        {orderedTasks.map((task) => (
          <div key={task.id}>
            <Task
              id={task.id}
              name={task.name}
              completed={task.completed}
              onToggleComplete={(id) => dispatch(toggleComplete(id))}
              onEditTaskName={(id, name) => dispatch(editTaskName({ id, name }))}
              onDeleteTask={(id) => dispatch(deleteTask(id))}
            />
          </div>
        ))}
      </div>
    </>
  );
}
