import './Task.css';
import { useState } from 'react';
import PropTypes from 'prop-types';

export default function Task({ id, name, completed, onToggleComplete, onEditTaskName, onDeleteTask }) {
  const [isEditing, setIsEditing] = useState(false);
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

  return (
    <div className='task-row'>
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
        <span className={nameClass(completed)}>{displayName}</span>
      )}
      <button type="button" onClick={handleEditToggle}>{isEditing ? 'Save' : 'Edit'}</button>
      <button type="button" onClick={() => onToggleComplete(id)}>{completed ? 'Undo' : 'Complete'}
      </button>
      <button type="button" onClick={() => onDeleteTask(id)}>Delete</button>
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
  name: PropTypes.string.isRequired,
  completed: PropTypes.bool.isRequired,
  createdAt: PropTypes.number.isRequired,
  completedAt: PropTypes.number,
  onToggleComplete: PropTypes.func.isRequired,
  onEditTaskName: PropTypes.func.isRequired,
  onDeleteTask: PropTypes.func.isRequired
};