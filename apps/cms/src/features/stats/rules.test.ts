import { expect, test } from "vitest";
import { axisTop, type Stats, summarize } from "./rules";

const today = new Date(2027, 0, 6, 9);
const at = (day: number, hour = 8) => new Date(2027, 0, day, hour).toISOString();
const error = (id: string, code: string, version: string, time: string) => ({ id, code, version, at: time, type: "", message: "", detail: "" });
const stats: Stats = {
  opens: [
    { code: "a", version: "1.0.0", day: "2026-12-30", opens: 100 },
    { code: "a", version: "1.0.0", day: "2026-12-31", opens: 5 },
    { code: "a", version: "1.1.0", day: "2027-01-06", opens: 7 },
    { code: "b", version: "1.0.0", day: "2027-01-06", opens: 2 },
  ],
  errors: [error("cũ", "a", "1.0.0", new Date(2026, 11, 30, 23).toISOString()), error("sớm", "a", "1.1.0", at(5, 0)), error("mới", "b", "1.0.0", at(6))],
};

test("khoảng 7 ngày tính cả hôm nay, ngày không có lượt mở vẫn có mặt", () => {
  const result = summarize(stats, { code: "", version: "", days: 7 }, today);
  expect(result.byDay).toHaveLength(7);
  expect(result.byDay[0]).toEqual({ day: "2026-12-31", opens: 5 });
  expect(result.total).toBe(14);
  expect(result.errors.map((e) => e.id)).toEqual(["mới", "sớm"]);
});

test("lọc theo mini-app và phiên bản", () => {
  expect(summarize(stats, { code: "a", version: "", days: 30 }, today).total).toBe(112);
  const one = summarize(stats, { code: "a", version: "1.1.0", days: 30 }, today);
  expect(one.total).toBe(7);
  expect(one.errors.map((e) => e.id)).toEqual(["sớm"]);
});

test("đỉnh trục không thấp hơn cột cao nhất", () => {
  expect([0, 7, 10, 11, 99, 100, 350, 801].map(axisTop)).toEqual([10, 10, 10, 20, 100, 100, 400, 1000]);
});
