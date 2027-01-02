import type { VersionStatus } from "../../badges";
import { brokenVersion, publishedVersion, releasableVersion } from "../apps/rules";
import type { MiniApp, Version } from "../apps/types";
import type { ReleaseEvent } from "../releases/types";
import { highFindings } from "../review/rules";
import type { Decision, Outcome, Review, Severity } from "../review/types";

export type Task = { to: string; app: string; icon: string; version: string; team: string; status: VersionStatus; issue: string; isHigh: boolean };
export type Running = { to: string; app: string; version: string; next: { version: string; isApproved: boolean } | null };
export type Activity = { at: string; who: string; kind: "submitted" | ReleaseEvent["kind"] | Outcome; app: string; version: string; team: string };

export type Source = { apps: MiniApp[]; reviews: Review[]; decisions: Decision[]; releases: ReleaseEvent[] };
export type Overview = {
  counts: { pending: number; high: number; release: number; broken: number };
  tasks: Task[];
  running: Running[];
  activities: Activity[];
};

export type Viewer = { isDeveloperOnly: boolean; canReview: boolean; canRelease: boolean };

const MAX_TASKS = 6;
const MAX_RUNNING = 4;
const MAX_ACTIVITIES = 5;

function issueOf(review: Review) {
  const count = (severity: Severity) => review.findings.filter((f) => f.severity === severity).length;
  const [high, medium, low] = [count("high"), count("medium"), count("low")];
  const parts = [];
  if (high > 0) parts.push(`${high} Cao`);
  if (review.unreadFiles.length > 0) parts.push(`${review.unreadFiles.length} file AI chưa kiểm`);
  if (high === 0 && medium > 0) parts.push(`${medium} TB`);
  if (high === 0 && low > 0) parts.push(`${low} Thấp`);
  return parts.join(" · ") || "Không có phát hiện";
}

/** Đội phát triển chỉ xem phần của đội mình. Đường dẫn chỉ tới màn mà người xem được mở. */
export function buildOverview({ apps: allApps, reviews: allReviews, decisions, releases }: Source, viewer: Viewer): Overview {
  const { isDeveloperOnly, canReview, canRelease } = viewer;
  const apps = isDeveloperOnly ? allApps.filter((app) => app.ownTeam) : allApps;
  const reviews = isDeveloperOnly ? allReviews.filter((review) => review.ownTeam) : allReviews;
  const teams = new Set(apps.map((app) => app.team));

  const reviewTask = (review: Review): Task => ({
    to: canReview ? `/review/${review.id}` : `/apps/${review.code}`,
    app: review.app, icon: review.icon, version: review.version, team: review.team, status: "pending",
    issue: issueOf(review), isHigh: highFindings(review).length > 0,
  });
  // Người duyệt không xử lý được gói của đội mình (FR-7.7).
  const pending = reviews
    .filter((review) => !canReview || !review.ownTeam)
    .sort((a, b) => highFindings(b).length - highFindings(a).length || a.submittedAt.localeCompare(b.submittedAt))
    .map(reviewTask);

  const appTasks = (pick: typeof releasableVersion, base: string, issue: (version: Version) => string) =>
    apps.flatMap((app): Task[] => {
      const version = pick(app);
      return version
        ? [{ to: `${base}/${app.code}`, app: app.name, icon: app.icon, version: version.number, team: app.team, status: version.status, issue: issue(version), isHigh: false }]
        : [];
    });
  const release = appTasks(releasableVersion, canRelease ? "/releases" : "/apps", () => "Chờ phát hành");
  const broken = appTasks(brokenVersion, "/apps", (version) => version.summary ?? version.note);

  const running = apps.flatMap((app): Running[] => {
    const published = publishedVersion(app);
    if (!published) return [];
    const next = app.versions.find((v) => v.status === "pending") ?? releasableVersion(app);
    return [{ to: `${canRelease ? "/releases" : "/apps"}/${app.code}`, app: app.name, version: published.number, next: next ? { version: next.number, isApproved: next.status === "approved" } : null }];
  });

  const activities = [
    ...apps.flatMap((app) =>
      app.versions.map((v): Activity => ({ at: v.submittedAt, who: `Đội ${app.team}`, kind: "submitted", app: app.name, version: v.number, team: app.team })),
    ),
    ...decisions.map((d): Activity => ({ at: d.at, who: d.reviewer, kind: d.outcome, app: d.app, version: d.version, team: d.team })),
    ...releases,
  ];

  return {
    counts: { pending: reviews.length, high: reviews.filter((r) => highFindings(r).length > 0).length, release: release.length, broken: broken.length },
    tasks: [...pending.filter((t) => t.isHigh), ...release, ...broken, ...pending.filter((t) => !t.isHigh)].slice(0, MAX_TASKS),
    running: running.sort((a, b) => Number(b.next !== null) - Number(a.next !== null)).slice(0, MAX_RUNNING),
    activities: activities.filter((a) => teams.has(a.team)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, MAX_ACTIVITIES),
  };
}
