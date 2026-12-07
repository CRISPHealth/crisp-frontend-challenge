// Today as YYYY-MM-DD
export function today(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// Overdue = not done yet and the due date is before today
export function isOverdue(dueDate: string, completed: boolean, now = new Date()) {
  return !completed && dueDate !== '' && dueDate < today(now);
}

// Turns milliseconds into something readable like "2d 3h", "45m" or "12s"
export function formatDuration(ms: number | null) {
  if (ms === null) return '-';
  const seconds = Math.round(ms / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days) return hours ? `${days}d ${hours}h` : `${days}d`;
  if (hours) return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
  if (minutes) return `${minutes}m`;
  return `${seconds}s`;
}
