import type { Role } from "./types";

const INSTRUCTOR_ROLES = ["FACULTY", "TA", "ADMIN"];
export const isInstructor = (user?: { role?: Role } | null) =>
  !!user?.role && INSTRUCTOR_ROLES.includes(user.role);

export const roleLabel = (role?: Role) => (isInstructor({ role }) ? "Instructor" : "Student");

/** Plain text from editor HTML (for previews and search). */
export const htmlToText = (html = "") =>
  html
    .replace(/<\/(p|div|li|h\d)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();

/** True when the editor HTML has no visible text (Quill leaves "<p><br></p>"). */
export const isBlankHtml = (html = "") => htmlToText(html).length === 0;

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

/** Short time for the post list: "3:14 PM" today, otherwise "11/27". */
export const formatListTime = (iso: string) => {
  const d = new Date(iso);
  const now = new Date();
  return d.toDateString() === now.toDateString()
    ? d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : `${d.getMonth() + 1}/${d.getDate()}`;
};

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const DAY = 24 * 60 * 60 * 1000;
/** Monday of the week containing d (local time). */
const mondayOf = (d: Date) => {
  const s = startOfDay(d);
  return new Date(s.getTime() - ((s.getDay() + 6) % 7) * DAY);
};
const md = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;

/**
 * Group (already newest-first) items into Today / Yesterday / Last Week /
 * "M/D - M/D" week buckets, preserving order.
 */
export function groupByDate<T extends { createdAt: string }>(items: T[], now = new Date()) {
  const today = startOfDay(now).getTime();
  const yesterday = today - DAY;
  const lastWeekStart = today - 7 * DAY;
  const groups: { label: string; items: T[] }[] = [];
  const push = (label: string, item: T) => {
    const g = groups.find((x) => x.label === label);
    if (g) g.items.push(item);
    else groups.push({ label, items: [item] });
  };
  for (const item of items) {
    const t = new Date(item.createdAt).getTime();
    if (t >= today) push("Today", item);
    else if (t >= yesterday) push("Yesterday", item);
    else if (t >= lastWeekStart) push("Last Week", item);
    else {
      const mon = mondayOf(new Date(t));
      const sun = new Date(mon.getTime() + 6 * DAY);
      push(`${md(mon)} - ${md(sun)}`, item);
    }
  }
  return groups;
}
