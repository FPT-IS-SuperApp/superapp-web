import type { Draft, Finding, Mark, Resolution, Review } from "./types";

/** Luật chặn thật nằm ở API. Ở đây chỉ để giao diện báo trước còn thiếu gì. */
export const MIN_REASON = 10;

export const reasonLength = (reason: string) => reason.replace(/\s/g, "").length;
export const isReasonValid = (reason: string) => reasonLength(reason) >= MIN_REASON;

export const marksFor = (finding: Finding): Mark[] =>
  finding.source === "secret" ? ["false_positive", "real_secret"] : ["false_positive", "risk_accepted"];

export type Resolutions = Record<string, Resolution>;

export const highFindings = (review: Review) => review.findings.filter((f) => f.severity === "high");

export const hasRealSecret = (resolutions: Resolutions) =>
  Object.values(resolutions).some((r) => r.mark === "real_secret");

/** Một phát hiện chỉ tính là xử lý xong khi có dấu, đủ lý do, và bí mật thật thì đã xác nhận. */
export function resolutionsFrom(drafts: Record<string, Draft>): Resolutions {
  const done: Resolutions = {};
  for (const [id, { mark, reason, isLocked }] of Object.entries(drafts)) {
    if (mark && isReasonValid(reason) && (mark !== "real_secret" || isLocked)) done[id] = { mark, reason: reason.trim() };
  }
  return done;
}

/** Những việc còn thiếu trước khi được duyệt. Rỗng là duyệt được, trừ khi có bí mật thật. */
export function approvalBlockers(review: Review, resolutions: Resolutions, readFiles: string[]): string[] {
  const open = highFindings(review).filter((f) => !resolutions[f.id]);
  const secrets = open.filter((f) => f.source === "secret").length;
  const others = open.length - secrets;
  const unread = review.unreadFiles.filter((file) => !readFiles.includes(file)).length;

  const blockers: string[] = [];
  if (secrets > 0) blockers.push(`${secrets} bí mật chưa xử lý`);
  if (others > 0) blockers.push(`${others} phát hiện mức Cao chưa xử lý`);
  if (unread > 0) blockers.push(`${unread} file AI chưa kiểm chưa xác nhận`);
  return blockers;
}

/** Gói có phát hiện mức Cao hoặc có phần AI chưa kiểm thì duyệt phải kèm lý do (S45). */
export const approvalNeedsReason = (review: Review) =>
  highFindings(review).length > 0 || review.unreadFiles.length > 0;
