import { expect, test } from "vitest";
import { approvalBlockers, approvalNeedsReason, hasRealSecret, isReasonValid, marksFor, resolutionsFrom } from "./rules";
import type { Finding, Review } from "./types";

const finding = (id: string, over: Partial<Finding> = {}): Finding => ({
  id, severity: "high", source: "ai", title: "", detail: "", file: "a.js", line: 1, ...over,
});
const review = (over: Partial<Review>) => ({ findings: [], unreadFiles: [], ...over }) as unknown as Review;

test("lý do cần 10 ký tự, không tính khoảng trắng", () => {
  expect(isReasonValid("a b c d e f g h i")).toBe(false);
  expect(isReasonValid("0123456789")).toBe(true);
});

test("gói sạch duyệt được ngay và không cần lý do", () => {
  const clean = review({ findings: [finding("1", { severity: "medium" })] });
  expect(approvalBlockers(clean, {}, [])).toEqual([]);
  expect(approvalNeedsReason(clean)).toBe(false);
});

test("phải xử lý hết mức Cao và đọc hết file AI chưa kiểm", () => {
  const r = review({ findings: [finding("1"), finding("2")], unreadFiles: ["x.js"] });
  const done = { mark: "false_positive", reason: "đã kiểm tra kỹ" } as const;
  expect(approvalBlockers(r, { "1": done }, [])).toHaveLength(2);
  expect(approvalBlockers(r, { "1": done, "2": done }, ["x.js"])).toEqual([]);
  expect(approvalNeedsReason(r)).toBe(true);
});

test("nói rõ còn thiếu bí mật, phát hiện Cao hay file chưa đọc", () => {
  const r = review({ findings: [finding("1", { source: "secret" }), finding("2")], unreadFiles: ["x.js"] });
  expect(approvalBlockers(r, {}, [])).toEqual(["1 bí mật chưa xử lý", "1 phát hiện mức Cao chưa xử lý", "1 file AI chưa kiểm chưa xác nhận"]);
});

test("bí mật thật chỉ tính khi đã xác nhận", () => {
  const draft = { mark: "real_secret", reason: "khoá đang dùng thật", isLocked: false } as const;
  expect(marksFor(finding("1", { source: "secret" }))).toEqual(["false_positive", "real_secret"]);
  expect(resolutionsFrom({ "1": draft })).toEqual({});
  expect(hasRealSecret(resolutionsFrom({ "1": { ...draft, isLocked: true } }))).toBe(true);
});

test("có dấu mà thiếu lý do thì chưa xong", () => {
  expect(resolutionsFrom({ "1": { mark: "false_positive", reason: "ngắn", isLocked: false } })).toEqual({});
  expect(resolutionsFrom({ "1": { mark: null, reason: "đã kiểm tra kỹ rồi", isLocked: false } })).toEqual({});
});
