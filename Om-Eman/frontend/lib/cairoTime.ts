// Settings store UTC instants; the dashboard shows and edits Africa/Cairo
// wall-clock time (Q-D13A-16). Offsets come from Intl so Egypt's DST rules
// follow the runtime's tz database instead of a hard-coded offset.
const CAIRO_ZONE = "Africa/Cairo";
const LOCAL_INPUT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

const partsFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: CAIRO_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

const cairoParts = (instantMs: number): Record<string, number> => {
  const parts: Record<string, number> = {};
  for (const part of partsFormatter.formatToParts(new Date(instantMs))) {
    if (part.type !== "literal") parts[part.type] = Number(part.value);
  }
  return parts;
};

const cairoOffsetMs = (instantMs: number): number => {
  const p = cairoParts(instantMs);
  const asUtc = Date.UTC(p.year ?? 0, (p.month ?? 1) - 1, p.day ?? 1, p.hour, p.minute, p.second);
  return asUtc - Math.floor(instantMs / 1000) * 1000;
};

const pad = (value: number): string => String(value).padStart(2, "0");

export const utcToCairoLocalInput = (iso: string | null | undefined): string => {
  if (!iso) return "";
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) return "";
  const p = cairoParts(ms);
  return `${p.year}-${pad(p.month ?? 0)}-${pad(p.day ?? 0)}T${pad(p.hour ?? 0)}:${pad(p.minute ?? 0)}`;
};

export const cairoLocalInputToUtc = (local: string): string | null => {
  const match = LOCAL_INPUT_PATTERN.exec(local.trim());
  if (!match) return null;
  const [, y, mo, d, h, mi] = match.map(Number);
  const wall = Date.UTC(y ?? 0, (mo ?? 1) - 1, d ?? 1, h ?? 0, mi ?? 0, 0);
  if (Number.isNaN(wall)) return null;
  // Two-pass fixed point: first guess with the offset at the wall time, then
  // correct with the offset at the guessed instant (handles DST boundaries).
  const first = wall - cairoOffsetMs(wall);
  const result = wall - cairoOffsetMs(first);
  return new Date(result).toISOString();
};

export const formatCairoDateTime = (iso: string | null | undefined, locale: string): string => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    timeZone: CAIRO_ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};
