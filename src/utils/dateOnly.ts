// The API sends project dates as "YYYY-MM-DD" (optionally followed by a time).
// new Date("2026-10-12") is parsed as UTC midnight, which is the previous day in
// timezones behind UTC, so build the date from its parts in local time instead.
export function parseDateOnly(value: string | Date): Date {
  if (value instanceof Date) {
    return value;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }

  return new Date(value);
}
