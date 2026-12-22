// Formatting helpers used across the UI.

export function formatRupees(n) {
  const value = Math.round(Number(n) || 0);
  return '₹' + value.toLocaleString('en-IN');
}

// Converts minutes since midnight into "9:05 AM" style text.
export function formatClock(totalMinutes) {
  const mins = Math.floor(totalMinutes) % (24 * 60);
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function weekdayFor(day) {
  return WEEKDAYS[(day - 1) % 7];
}
