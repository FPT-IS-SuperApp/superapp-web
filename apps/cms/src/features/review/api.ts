import { respond } from "../../mockServer";
import { isMyTeam, me } from "../../session";
import { record } from "../logs/api";
import { decisions, reviews } from "./mock";
import type { Decision, Outcome, Review } from "./types";

const byWaiting = (a: Review, b: Review) => a.submittedAt.localeCompare(b.submittedAt);

const live = (review: Review): Review => ({ ...review, ownTeam: isMyTeam(review.team) });

export const listQueue = () => respond(reviews.map(live).sort(byWaiting), []);
export const listDecisions = () => respond([...decisions], []);

export function getReview(id: string) {
  const review = reviews.find((r) => r.id === id);
  return respond(review ? live(review) : null, null);
}

let hasNewReport = false;

/** Thêm ?mock=new-report vào địa chỉ màn duyệt để xem lúc có báo cáo mới. */
export async function getLatestReportId(id: string): Promise<string | null> {
  const review = reviews.find((r) => r.id === id);
  if (review && !hasNewReport && new URLSearchParams(location.search).get("mock") === "new-report") {
    hasNewReport = true;
    review.reportId = `${id}-r2`;
  }
  return respond(review?.reportId ?? null, null);
}

export async function submitDecision(review: Review, outcome: Outcome, reason: string): Promise<void> {
  await respond(null, null);
  const index = reviews.findIndex((r) => r.id === review.id);
  if (reviews[index]?.reportId !== review.reportId) throw new Error("Đã có báo cáo mới hơn");
  reviews.splice(index, 1);
  const { id, app, icon, version, team } = review;
  const decision: Decision = {
    id, app, icon, version, team, outcome, reason: reason.trim(), reviewer: me().name, at: new Date().toISOString(),
  };
  decisions.unshift(decision);
  record({ action: outcome, target: `${app} ${version}`, reason: decision.reason });
}

export const findDecision = (id: string) => decisions.find((d) => d.id === id);
