import { respond } from "../../mockServer";
import { me } from "../../session";
import { live } from "../apps/api";
import { apps } from "../apps/mock";
import { publishedVersion } from "../apps/rules";
import type { Version } from "../apps/types";
import { record } from "../logs/api";
import { groups } from "../people/mock";
import { isReasonValid } from "../review/rules";
import type { Group, ReleaseEvent } from "./types";

// Dữ liệu giả, khớp với mini-app mẫu.
const events: ReleaseEvent[] = [
  { at: new Date(Date.now() - 20 * 3_600_000).toISOString(), who: "Bùi Thanh Hà", kind: "revoked", app: "Phiếu lương", version: "0.9.0", team: "Nhân sự" },
];

export const listGroups = () => respond(groups.map(({ id, name, memberIds }): Group => ({ id, name, people: memberIds.length })), []);
export const listReleaseEvents = () => respond([...events], []);

/** Máy chủ từ chối thì trả câu lỗi. Mất kết nối thì ném lỗi. */
type Result = { ok: true } | { ok: false; message: string };
const STALE = "Dữ liệu đã đổi từ lúc bạn mở trang. Tải lại để xem bản mới nhất.";

function save(code: string, number: string, kind: ReleaseEvent["kind"], detail: { after?: string; reason?: string }, change: (version: Version) => Version) {
  const app = apps.find((a) => a.code === code);
  if (!app) return;
  app.versions = live(app).versions.map(change);
  events.unshift({ at: new Date().toISOString(), who: me().name, kind, app: app.name, version: number, team: app.team });
  record({ action: kind, target: `${app.name} ${number}`, ...detail });
}

/** `replaces` là bản đang phát hành lúc mở trang, để không đè lên thao tác của quản trị viên khác (FR-3.17). */
export async function publish(code: string, number: string, groupIds: string[], replaces: string | null): Promise<Result> {
  await respond(null, null);
  const app = apps.find((a) => a.code === code);
  const versions = app ? live(app).versions : [];
  if (!app || (publishedVersion(live(app))?.number ?? null) !== replaces) return { ok: false, message: STALE };
  if (versions.find((v) => v.number === number)?.status !== "approved") return { ok: false, message: STALE };
  if (groupIds.length === 0) return { ok: false, message: "Chọn ít nhất một nhóm." };
  const release = { groups: groupIds, by: me().name, at: new Date().toISOString() };
  // Bản cũ về "Đã duyệt" trong cùng thao tác (FR-3.20).
  save(code, number, "published", { after: groups.filter((g) => groupIds.includes(g.id)).map((g) => g.name).join(", ") }, (v) =>
    v.number === number ? { ...v, status: "published", release } : v.status === "published" ? { ...v, status: "approved" } : v);
  return { ok: true };
}

/** Thu hồi chỉ xét trạng thái của phiên bản (FR-3.17). */
export async function revoke(code: string, number: string, reason: string): Promise<Result> {
  await respond(null, null);
  const app = apps.find((a) => a.code === code);
  const status = app && live(app).versions.find((v) => v.number === number)?.status;
  if (status !== "published" && status !== "approved") return { ok: false, message: STALE };
  if (!isReasonValid(reason)) return { ok: false, message: "Thu hồi phải có lý do." };
  save(code, number, "revoked", { reason: reason.trim() }, (v) =>
    v.number === number ? { ...v, status: "revoked", note: reason.trim(), revocation: { by: me().name, at: new Date().toISOString() } } : v);
  return { ok: true };
}
