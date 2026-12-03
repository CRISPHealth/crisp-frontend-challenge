import './Metrics.css';
import { useState } from 'react';
import { useSelector } from 'react-redux';

export default function Metrics() {
  const [selectedCategory, setSelectedCategory] = useState('');
  const tasks = useSelector((state) => state.tasks.tasks);
  const categories = useSelector((state) => state.tasks.categories);

  const filteredTasks = selectedCategory
    ? tasks.filter((task) => task.category === selectedCategory)
    : tasks;

  const completedTasks = filteredTasks.filter((task) => task.completed);
  const openTasksCount = filteredTasks.length - completedTasks.length;
  const todayStr = new Date().toLocaleDateString('en-CA');
  const pastDueCount = filteredTasks.filter(
    (task) => task.dueDate && task.dueDate < todayStr
  ).length;

  const durations = completedTasks
    .filter((task) => typeof task.createdAt === 'number' && typeof task.completedAt === 'number')
    .map((task) => task.completedAt - task.createdAt);

  const avgDurationSeconds =
    durations.length > 0
      ? (durations.reduce((sum, duration) => sum + duration, 0) / durations.length / 1000).toFixed(2)
      : null;

  return (
    <div className="metrics-list">
      <div className="metrics-filter">
        <label htmlFor="metrics-category">Category:</label>
        <select
          id="metrics-category"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>
      <div className="metrics-row">
        <span>Tasks completed:</span>
        <span>{completedTasks.length}</span>
      </div>
      <div className="metrics-row">
        <span>Open tasks:</span>
        <span>{openTasksCount}</span>
      </div>
      <div className="metrics-row">
        <span>Tasks past due:</span>
        <span>{pastDueCount}</span>
      </div>
      <div className="metrics-row">
        <span>Avg. duration for completed task:</span>
        <span>{avgDurationSeconds !== null ? `${avgDurationSeconds}s` : 'N/A'}</span>
      </div>
    </div>
  );
}
