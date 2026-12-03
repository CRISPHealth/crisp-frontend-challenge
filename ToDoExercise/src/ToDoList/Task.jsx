import './Task.css';
import { useState } from 'react';
import PropTypes from 'prop-types';

export default function Task({
  id,
  name,
  completed,
  category = 'No Category',
  categories = ['No Category'],
  dueDate = null,
  dimmed = false,
  onToggleComplete,
  onEditTaskName,
  onDeleteTask,
  onChangeCategory = () => {},
  onChangeDueDate = () => {},
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingDueDate, setIsEditingDueDate] = useState(false);
  const [draftName, setDraftName] = useState(name);

  function handleSave() {
    const trimmed = draftName.trim();
    if (!trimmed) return;

    onEditTaskName(id, trimmed);
    setDraftName(trimmed);
    setIsEditing(false);
  }

  function handleEditToggle() {
    if (isEditing) {
      handleSave();
    } else {
      setDraftName(name);
      setIsEditing(true);
    }
  }

  const displayName = name.length > 70 ? `${name.slice(0, 70)}...` : name;
  const todayStr = new Date().toLocaleDateString('en-CA');
  const isOverdue = Boolean(dueDate && dueDate < todayStr);

  return (
    <div className={dimmed ? 'task-row task-row--dimmed' : 'task-row'}>
      {isEditing ? (
        <input
          type="text"
          className="task-edit-input"
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
          }}
        />
      ) : (
        <span className={nameClass(completed)} onDoubleClick={handleEditToggle}>
          {displayName}
        </span>
      )}
      {isEditingDueDate ? (
        <input
          type="date"
          aria-label="Due date"
          value={dueDate || ''}
          onChange={(e) => {
            onChangeDueDate(id, e.target.value || null);
            setIsEditingDueDate(false);
          }}
          onBlur={() => setIsEditingDueDate(false)}
          autoFocus
        />
      ) : (
        <span
          className={isOverdue ? 'task-due-date task-due-date--overdue' : 'task-due-date'}
          onClick={() => setIsEditingDueDate(true)}
        >
          {dueDate || 'No due date'}
        </span>
      )}
      <select
        aria-label="Category"
        value={category}
        onChange={(e) => onChangeCategory(id, e.target.value)}
      >
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
      <button type="button" onClick={handleEditToggle}>{isEditing ? 'Save' : 'Edit'}</button>
      <button
        type="button"
        className="task-btn-complete"
        onClick={() => onToggleComplete(id)}
      >
        {completed ? 'Undo' : 'Complete'}
      </button>
      <button
        type="button"
        className="task-btn-delete"
        onClick={() => onDeleteTask(id)}
      >
        Delete
      </button>
    </div >
  );
}

function nameClass(completed) {
  return completed
    ? 'task-name task-name--completed'
    : 'task-name';
}

Task.propTypes = {
  id: PropTypes.string.isRequired,
  category: PropTypes.string,
  categories: PropTypes.arrayOf(PropTypes.string),
  dueDate: PropTypes.string,
  dimmed: PropTypes.bool,
  onChangeCategory: PropTypes.func,
  onChangeDueDate: PropTypes.func,
  name: PropTypes.string.isRequired,
  completed: PropTypes.bool.isRequired,
  createdAt: PropTypes.number.isRequired,
  completedAt: PropTypes.number,
  onToggleComplete: PropTypes.func.isRequired,
  onEditTaskName: PropTypes.func.isRequired,
  onDeleteTask: PropTypes.func.isRequired
};