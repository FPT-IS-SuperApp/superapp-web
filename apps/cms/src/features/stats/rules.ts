export type DailyOpens = { code: string; version: string; day: string; opens: number };
export type ErrorEvent = { id: string; code: string; version: string; at: string; type: string; message: string; detail: string };
export type Stats = { opens: DailyOpens[]; errors: ErrorEvent[] };
/** `code` hoặc `version` rỗng là không lọc. `days` tính cả hôm nay. */
export type StatsFilter = { code: string; version: string; days: number };

/** Ngày theo giờ máy, dạng 2027-01-06. */
export function dayKey(date: Date) {
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** Các ngày gần nhất, cũ đứng trước, hôm nay đứng cuối. */
export const lastDays = (count: number, today: Date) =>
  Array.from({ length: count }, (_, i) => dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - count + 1 + i)));

export function summarize({ opens, errors }: Stats, { code, version, days }: StatsFilter, today = new Date()) {
  const range = lastDays(days, today);
  const matches = (item: { code: string; version: string }) => (!code || item.code === code) && (!version || item.version === version);
  const perDay = new Map(range.map((day) => [day, 0]));
  for (const item of opens) {
    const sum = perDay.get(item.day);
    if (sum !== undefined && matches(item)) perDay.set(item.day, sum + item.opens);
  }
  const byDay = [...perDay].map(([day, count]) => ({ day, opens: count }));
  return {
    byDay,
    total: byDay.reduce((sum, item) => sum + item.opens, 0),
    errors: errors
      .filter((error) => matches(error) && perDay.has(dayKey(new Date(error.at))))
      .sort((a, b) => b.at.localeCompare(a.at)),
  };
}

/** Đỉnh trục tròn số, chia đôi được: 10, 20, 40, 100... */
export function axisTop(highest: number) {
  const base = 10 ** Math.max(1, Math.floor(Math.log10(Math.max(1, highest))));
  return [1, 2, 4, 6, 8, 10].map((step) => step * base).find((top) => top >= highest)!;
}
