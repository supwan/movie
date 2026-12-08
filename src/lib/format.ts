export function formatDate(value: string | Date, opts: { year?: boolean } = {}) {
  const date = typeof value === "string" ? new Date(`${value}T00:00:00Z`) : value;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(opts.year !== false && { year: "numeric" }),
    timeZone: "UTC",
  });
}

export function timeAgo(date: Date, now = Date.now()) {
  const s = Math.round((now - date.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return formatDate(date, { year: new Date(now).getUTCFullYear() !== date.getUTCFullYear() });
}
