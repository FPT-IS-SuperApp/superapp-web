import { expect, test } from "vitest";
import { apps } from "../apps/mock";
import { decisions, reviews } from "../review/mock";
import { buildOverview } from "./rules";

const source = { apps, reviews, decisions, releases: [] };

test("gói có mức Cao đứng trước, rồi tới bản chờ phát hành và bản lỗi", () => {
  const { tasks, counts } = buildOverview(source, { isDeveloperOnly: false, canReview: true, canRelease: true });
  expect(tasks.map((t) => `${t.app.slice(0, 8)} ${t.version}`)).toEqual([
    "Nghỉ phé 1.3.0", "Đăng ký  2.4.1", "Đăng ký  1.0.1", "Đăng ký  9.9.9", "Hoàn ứng 1.0.0", "Đặt cơm  3.0.2",
  ]);
  expect(counts).toEqual({ pending: 5, high: 2, release: 1, broken: 1 });
});

test("đội phát triển chỉ thấy phần của đội mình và không có đường vào màn duyệt", () => {
  const { tasks, activities, running } = buildOverview(source, { isDeveloperOnly: true, canReview: false, canRelease: false });
  expect(new Set([...tasks, ...activities].map((x) => x.team))).toEqual(new Set(["Nền tảng"]));
  expect(running).toHaveLength(2);
  expect(tasks.some((t) => t.to.startsWith("/review"))).toBe(false);
});
