export const currentTime = () => Date.now();

const long = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export const formatIst = (ms: number) => long.format(ms);

const IST = 5.5 * 3600_000;

/** Value for <input type="datetime-local">, always in Indian time. */
export const toIstInput = (ms: number) => new Date(ms + IST).toISOString().slice(0, 16);

export const fromIstInput = (value: string) =>
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? Date.parse(`${value}:00+05:30`) : NaN;

export function formatClock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

export function formatWait(ms: number) {
  const days = Math.floor(ms / 86400_000);
  return days > 0 ? `${days}d ${formatClock(ms % 86400_000)}` : formatClock(ms);
}

/** The month in India now, such as 2026-12. */
export const thisMonth = () => toIstInput(currentTime()).slice(0, 7);

export const isMonth = (value: string) => /^20\d{2}-(0[1-9]|1[0-2])$/.test(value);

const monthYear = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", month: "long", year: "numeric" });

/** 2026-12 becomes December 2026. */
export const monthName = (month: string) => monthYear.format(new Date(`${month}-01T00:00:00Z`));

export const MAX_PDF_MB = 20;

export const fileSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
