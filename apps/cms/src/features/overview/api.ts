import { can, isDeveloperOnly } from "../../session";
import { listApps } from "../apps/api";
import { listReleaseEvents } from "../releases/api";
import { listDecisions, listQueue } from "../review/api";
import { buildOverview } from "./rules";

export async function getOverview() {
  const [apps, reviews, decisions, releases] = await Promise.all([listApps(), listQueue(), listDecisions(), listReleaseEvents()]);
  return buildOverview({ apps, reviews, decisions, releases }, { isDeveloperOnly: isDeveloperOnly(), canReview: can("reviewer"), canRelease: can("admin") });
}
