export function formatDueDate(isoString) {
  if (!isoString) return 'No due date';
  const date = new Date(isoString);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (isToday) return `Today, ${timeStr}`;

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (date.toDateString() === tomorrow.toDateString()) return `Tomorrow, ${timeStr}`;

  return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${timeStr}`;
}

export function isOverdue(task) {
  if (!task.dueDate || task.completed || task.deletedAt) return false;
  return new Date(task.dueDate).getTime() < Date.now();
}

export function isDueToday(task) {
  if (!task.dueDate || task.deletedAt) return false;
  return new Date(task.dueDate).toDateString() === new Date().toDateString();
}
