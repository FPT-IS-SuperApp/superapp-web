import { respond } from "../../mockServer";
import { isDeveloperOnly, isMyTeam, can, me, myTeams } from "../../session";
import { record } from "../logs/api";
import { findDecision } from "../review/api";
import { apps } from "./mock";
import { codeError, iconError, packageError, versionError, waitingVersion } from "./rules";
import type { MiniApp, Version } from "./types";

const afterDecision = { approved: "approved", rejected: "rejected", recheck: "checking" } as const;

/** Quyết định ở màn duyệt gói phải hiện ngay ở đây, như khi cùng một máy chủ. */
function current(version: Version): Version {
  const decision = version.reviewId && findDecision(version.reviewId);
  if (!decision) return version;
  const { reviewId: _, ...rest } = version;
  return { ...rest, status: afterDecision[decision.outcome], note: decision.reason };
}
export const live = (app: MiniApp): MiniApp => ({ ...app, ownTeam: isMyTeam(app.team), versions: app.versions.map(current) });
/** Đội phát triển chỉ xem được mini-app của đội mình (FR-7.6). */
const isVisible = (app: MiniApp) => !isDeveloperOnly() || isMyTeam(app.team);
const find = (code: string) => {
  const app = apps.find((a) => a.code === code);
  return app && isVisible(app) ? live(app) : null;
};

export const listApps = () => respond(apps.filter(isVisible).map(live), []);
export const getApp = (code: string) => respond(find(code), null);

/** Máy chủ từ chối thì trả lỗi kèm tên trường. Mất kết nối thì ném lỗi. */
export type Rejected<Field> = { ok: false; field: Field; message: string };

export type NewApp = { code: string; name: string; description: string; icon: File };

export async function registerApp({ code, name, description, icon }: NewApp): Promise<{ ok: true } | Rejected<"code" | "icon">> {
  await respond(null, null);
  const [team] = myTeams();
  if (!can("developer") || !team) return { ok: false, field: "code", message: "Chỉ thành viên đội phát triển đăng ký được mini-app." };
  const wrongCode = codeError(code) || (apps.some((a) => a.code === code) ? `Mã ${code} đã có mini-app khác dùng.` : "");
  if (wrongCode) return { ok: false, field: "code", message: wrongCode };
  const wrongIcon = iconError(icon);
  if (wrongIcon) return { ok: false, field: "icon", message: wrongIcon };
  apps.unshift({ code, name, description, icon: URL.createObjectURL(icon), team, ownTeam: true, versions: [] });
  record({ action: "register", target: name });
  return { ok: true };
}

export async function uploadPackage(code: string, number: string, file: File): Promise<{ ok: true } | Rejected<"number" | "file">> {
  await respond(null, null);
  const app = apps.find((a) => a.code === code);
  if (!app || !can("developer") || !isMyTeam(app.team)) return { ok: false, field: "file", message: "Chỉ đội sở hữu tải được gói cho mini-app này." };
  const { versions } = live(app);
  const waiting = waitingVersion(versions);
  if (waiting) return { ok: false, field: "number", message: `Bản ${waiting.number} đang chờ, chưa nhận gói mới.` };
  const wrongNumber = versionError(number, versions);
  if (wrongNumber) return { ok: false, field: "number", message: wrongNumber };
  const wrongFile = packageError(file);
  if (wrongFile) return { ok: false, field: "file", message: wrongFile };
  app.versions.unshift({ number, status: "checking", submittedBy: me().name, submittedAt: new Date().toISOString(), sizeKb: Math.ceil(file.size / 1024), note: "" });
  record({ action: "upload", target: `${app.name} ${number}` });
  return { ok: true };
}
