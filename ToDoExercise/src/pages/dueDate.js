const pad = (n) => String(n).padStart(2, "0");

// Local calendar date as "YYYY-MM-DD" (the format a date input uses)
export function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const todayString = () => toDateString(new Date());

// Due dates are dates without a time. An open item becomes overdue once its
// due date is before today, so it is not overdue on the due date itself.
export function isOverdue(todo, today = todayString()) {
  return Boolean(todo.dueDate) && !todo.done && todo.dueDate < today;
}

// "2026-12-05" -> "Dec 5" (the year is added when it isn't the current year)
export function formatDueDate(dueDate, locale) {
  const [year, month, day] = dueDate.split("-").map(Number);
  const options = { month: "short", day: "numeric" };
  if (year !== new Date().getFullYear()) options.year = "numeric";
  return new Date(year, month - 1, day).toLocaleDateString(locale, options);
}
