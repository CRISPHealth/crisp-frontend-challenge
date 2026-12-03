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
    <div>
      <div>Tasks completed: {completedTasks.length}</div>
      <div>Open tasks: {openTasksCount}</div>
      <div>
        Avg. duration for completed task:{' '}
        {avgDurationSeconds !== null ? `${avgDurationSeconds}s` : 'N/A'}
      </div>
    </div>
  );
}
