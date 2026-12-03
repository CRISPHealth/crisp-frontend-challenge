import './Metrics.css';
import { useSelector } from 'react-redux';

export default function Metrics() {
  const tasks = useSelector((state) => state.tasks.tasks);
  const completedTasks = tasks.filter((task) => task.completed);
  const openTasksCount = tasks.length - completedTasks.length;

  const durations = completedTasks
    .filter((task) => typeof task.createdAt === 'number' && typeof task.completedAt === 'number')
    .map((task) => task.completedAt - task.createdAt);

  const avgDurationSeconds =
    durations.length > 0
      ? (durations.reduce((sum, duration) => sum + duration, 0) / durations.length / 1000).toFixed(2)
      : null;

  return (
    <div className="metrics-list">
      <div className="metrics-row">
        <span>Tasks completed:</span>
        <span>{completedTasks.length}</span>
      </div>
      <div className="metrics-row">
        <span>Open tasks:</span>
        <span>{openTasksCount}</span>
      </div>
      <div className="metrics-row">
        <span>Avg. duration for completed task:</span>
        <span>{avgDurationSeconds !== null ? `${avgDurationSeconds}s` : 'N/A'}</span>
      </div>
    </div>
  );
}
