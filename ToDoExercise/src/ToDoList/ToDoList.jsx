import './ToDoList.css';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AddItemForm from './AddItemForm';
import Task from './Task';
import {
  addCategory,
  addTask,
  changeTaskCategory,
  changeTaskDueDate,
  deleteTask,
  editTaskName,
  redo,
  toggleComplete,
  undo,
} from '../store/tasksSlice';

export default function ToDoList() {
  const [taskName, setTaskName] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const dispatch = useDispatch();
  const tasks = useSelector((state) => state.tasks.tasks);
  const categories = useSelector((state) => state.tasks.categories);
  const history = useSelector((state) => state.tasks.history);
  const redoHistory = useSelector((state) => state.tasks.redoHistory);

  function handleAddTask(name) {
    dispatch(addTask(name));
    setTaskName('');
  }

  function handleAddCategory(name) {
    dispatch(addCategory(name));
    setCategoryName('');
  }

  const orderedTasks = [...tasks].sort((a, b) => {
    if (filterCategory) {
      const aOther = a.category === filterCategory ? 0 : 1;
      const bOther = b.category === filterCategory ? 0 : 1;
      if (aOther !== bOther) return aOther - bOther;
    }
    return Number(Boolean(a.completed)) - Number(Boolean(b.completed));
  });

  return (
    <>
      <AddItemForm
        value={taskName}
        onChange={setTaskName}
        onSubmit={handleAddTask}
        placeholder="New task"
        buttonLabel="Add"
      >
        <button type="button" onClick={() => dispatch(undo())} disabled={history.length === 0}>
          Undo
        </button>
        <button type="button" onClick={() => dispatch(redo())} disabled={redoHistory.length === 0}>
          Redo
        </button>
      </AddItemForm>

      <AddItemForm
        value={categoryName}
        onChange={setCategoryName}
        onSubmit={handleAddCategory}
        placeholder="New category"
        buttonLabel="Add Category"
      >
        <label htmlFor="filter-category">Filter by:</label>
        <select
          id="filter-category"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value=""></option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </AddItemForm>

      <div className="todo-list">
        {orderedTasks.map((task) => (
          <div key={task.id}>
            <Task
              id={task.id}
              name={task.name}
              completed={task.completed}
              category={task.category}
              categories={categories}
              dueDate={task.dueDate}
              dimmed={Boolean(filterCategory && task.category !== filterCategory)}
              onToggleComplete={(id) => dispatch(toggleComplete(id))}
              onEditTaskName={(id, name) => dispatch(editTaskName({ id, name }))}
              onDeleteTask={(id) => dispatch(deleteTask(id))}
              onChangeCategory={(id, category) => dispatch(changeTaskCategory({ id, category }))}
              onChangeDueDate={(id, dueDate) => dispatch(changeTaskDueDate({ id, dueDate }))}
            />
          </div>
        ))}
      </div>
    </>
  );
}
