import { useDispatch, useSelector } from "react-redux";
import {
  completedCleared,
  draftChanged,
  draftDueDateChanged,
  editCancelled,
  editDraftChanged,
  editDueDateChanged,
  editSaved,
  editStarted,
  filterChanged,
  selectDraft,
  selectDraftDueDate,
  selectEditDraft,
  selectEditDueDate,
  selectEditingId,
  selectFilter,
  selectLastDeleted,
  selectTodos,
  selectVisibleTodos,
  todoAdded,
  todoDeleted,
  todoRestored,
  todoToggled,
  undoDismissed,
} from "./todosSlice";
import { formatDueDate, isOverdue, todayString } from "./dueDate";
import "./TodoPage.css";

function Icon({ size = 16, strokeWidth = 2, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const Plus = (props) => (
  <Icon {...props}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

const Check = (props) => (
  <Icon {...props}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
);

const Trash2 = (props) => (
  <Icon {...props}>
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
  </Icon>
);

const Pencil = (props) => (
  <Icon {...props}>
    <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <path d="m15 5 4 4" />
  </Icon>
);

const X = (props) => (
  <Icon {...props}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Icon>
);

const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "To do" },
  { key: "done", label: "Done" },
];

export default function TodoPage() {
  const dispatch = useDispatch();
  const todos = useSelector(selectTodos);
  const visible = useSelector(selectVisibleTodos);
  const draft = useSelector(selectDraft);
  const filter = useSelector(selectFilter);
  const editingId = useSelector(selectEditingId);
  const editDraft = useSelector(selectEditDraft);
  const draftDueDate = useSelector(selectDraftDueDate);
  const editDueDate = useSelector(selectEditDueDate);
  const lastDeleted = useSelector(selectLastDeleted);
  const today = todayString();

  const remaining = todos.filter((t) => !t.done).length;

  const addTodo = () => {
    const text = draft.trim();
    if (!text) return;
    dispatch(todoAdded(text, draftDueDate));
  };

  const onEditKeyDown = (e) => {
    if (e.key === "Enter") dispatch(editSaved());
    if (e.key === "Escape") dispatch(editCancelled());
  };

  const emptyMessage =
    todos.length === 0
      ? "Nothing on your list. Add your first item above."
      : filter === "done"
      ? "No completed items yet."
      : "Everything is done. Nice work.";

  return (
    <div className="todo-page">
      <main className="todo-main">
        <header className="todo-header">
          <h1 className="todo-title">Today</h1>
          <p className="todo-subtitle">
            {remaining === 0
              ? "All caught up."
              : `${remaining} ${remaining === 1 ? "item" : "items"} left to do.`}
          </p>
        </header>

        <div className="todo-add">
          <input
            className="todo-input"
            value={draft}
            onChange={(e) => dispatch(draftChanged(e.target.value))}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            placeholder="Add a to-do item"
            aria-label="New to-do item"
          />
          <input
            className="todo-date-input"
            type="date"
            value={draftDueDate}
            onChange={(e) => dispatch(draftDueDateChanged(e.target.value))}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            aria-label="Due date"
          />
          <button className="todo-add-button" onClick={addTodo}>
            <Plus size={18} />
            Add
          </button>
        </div>

        <div className="todo-toolbar">
          <div className="todo-filters" role="tablist">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                className="todo-filter"
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => dispatch(filterChanged(f.key))}
              >
                {f.label}
              </button>
            ))}
          </div>
          {todos.some((t) => t.done) && (
            <button
              className="todo-clear"
              onClick={() => dispatch(completedCleared())}
            >
              Clear completed
            </button>
          )}
        </div>

        {visible.length === 0 ? (
          <p className="todo-empty">{emptyMessage}</p>
        ) : (
          <ul className="todo-list">
            {visible.map((todo) => (
              <li key={todo.id} className="todo-item">
                <button
                  className="todo-check"
                  onClick={() => dispatch(todoToggled(todo.id))}
                  role="checkbox"
                  aria-checked={todo.done}
                  aria-label={`Mark "${todo.text}" as ${todo.done ? "not done" : "done"}`}
                >
                  {todo.done && <Check size={14} strokeWidth={3} />}
                </button>
                {editingId === todo.id ? (
                  <>
                    <div className="todo-edit-fields">
                      <input
                        className="todo-edit-input"
                        value={editDraft}
                        onChange={(e) => dispatch(editDraftChanged(e.target.value))}
                        onKeyDown={onEditKeyDown}
                        onFocus={(e) => e.target.select()}
                        aria-label={`Rename "${todo.text}"`}
                        autoFocus
                      />
                      <input
                        className="todo-edit-date"
                        type="date"
                        value={editDueDate}
                        onChange={(e) => dispatch(editDueDateChanged(e.target.value))}
                        onKeyDown={onEditKeyDown}
                        aria-label={`Due date for "${todo.text}"`}
                      />
                    </div>
                    <button
                      className="todo-save"
                      onClick={() => dispatch(editSaved())}
                      aria-label={`Save "${todo.text}"`}
                    >
                      <Check size={16} />
                    </button>
                    <button
                      className="todo-cancel"
                      onClick={() => dispatch(editCancelled())}
                      aria-label={`Cancel editing "${todo.text}"`}
                    >
                      <X size={16} />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="todo-body">
                      <span className={todo.done ? "todo-text is-done" : "todo-text"}>
                        {todo.text}
                      </span>
                      {todo.dueDate && (
                        <span
                          className={
                            isOverdue(todo, today) ? "todo-due is-overdue" : "todo-due"
                          }
                        >
                          {isOverdue(todo, today) && (
                            <span className="todo-overdue" role="img" aria-label="Overdue">
                              !
                            </span>
                          )}
                          Due {formatDueDate(todo.dueDate)}
                        </span>
                      )}
                    </div>
                    <button
                      className="todo-edit"
                      onClick={() => dispatch(editStarted(todo.id))}
                      aria-label={`Edit "${todo.text}"`}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      className="todo-delete"
                      onClick={() => dispatch(todoDeleted(todo.id))}
                      aria-label={`Delete "${todo.text}"`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}

        {lastDeleted && (
          <div className="todo-undo" role="status">
            <span className="todo-undo-text">{`Deleted "${lastDeleted.item.text}"`}</span>
            <button className="todo-undo-button" onClick={() => dispatch(todoRestored())}>
              Undo
            </button>
            <button
              className="todo-undo-dismiss"
              onClick={() => dispatch(undoDismissed())}
              aria-label="Dismiss"
            >
              <X size={16} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
