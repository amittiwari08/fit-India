// Local-date helpers — avoid UTC shift bugs from toISOString()
export const localDayKey = (d: Date = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

// Normalize an entry's stored date string ("YYYY-MM-DD" or ISO) to a local day key
export const entryDayKey = (raw?: string) => {
  if (!raw) return "";
  // Pure date "YYYY-MM-DD" — use as-is (already local-intent)
  const pure = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (pure) return raw;
  // Full ISO timestamp — parse and convert to LOCAL day
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  return localDayKey(d);
};

export const todayKey = () => localDayKey(new Date());
