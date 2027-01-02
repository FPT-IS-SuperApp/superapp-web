import { respond } from "../../mockServer";
import { me } from "../../session";
import { apps } from "../apps/mock";
import { decisions } from "../review/mock";

export type LogAction = keyof typeof actionLabel;
export type LogEntry = { id: number; at: string; who: string; action: LogAction; target: string; before?: string; after?: string; reason?: string };

export const actionLabel = {
  register: "Đăng ký mini-app", upload: "Tải gói", approved: "Duyệt", rejected: "Từ chối", recheck: "Yêu cầu kiểm lại",
  published: "Phát hành", revoked: "Thu hồi", create: "Tạo", rename: "Đổi tên", remove: "Xoá", members: "Đổi thành viên", roles: "Đổi vai trò",
} as const;

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

/** Các dòng có sẵn lấy từ dữ liệu mẫu của những màn khác, để nhật ký luôn khớp với chúng. */
function seed(): Omit<LogEntry, "id">[] {
  return [
    ...apps.flatMap((app) =>
      app.versions.flatMap((v): Omit<LogEntry, "id">[] => {
        const target = `${app.name} ${v.number}`;
        return [
          { at: v.submittedAt, who: v.submittedBy, action: "upload", target },
          ...(v.release ? [{ at: v.release.at, who: v.release.by, action: "published" as const, target }] : []),
          ...(v.revocation ? [{ at: v.revocation.at, who: v.revocation.by, action: "revoked" as const, target, reason: v.note }] : []),
        ];
      }),
    ),
    ...decisions.map((d) => ({ at: d.at, who: d.reviewer, action: d.outcome, target: `${d.app} ${d.version}`, reason: d.reason })),
    { at: daysAgo(3), who: "Bùi Thanh Hà", action: "roles", target: "Hoàng Mai Chi", before: "Người dùng", after: "Người duyệt" },
    { at: daysAgo(4), who: "Phan Quỳnh Giang", action: "members", target: "Nhóm dùng thử", after: "Thêm Hoàng Mai Chi" },
    { at: daysAgo(4.1), who: "Phan Quỳnh Giang", action: "create", target: "Nhóm dùng thử" },
    { at: daysAgo(33), who: "Bùi Thanh Hà", action: "rename", target: "Đội Hành chính", before: "Hành chính văn phòng", after: "Hành chính" },
  ];
}

const entries: LogEntry[] = seed().sort((a, b) => a.at.localeCompare(b.at)).map((entry, id) => ({ ...entry, id }));

/** Nhật ký chỉ thêm. Không có hàm sửa hay xoá (FR-3.8). */
export function record(entry: Omit<LogEntry, "id" | "at" | "who">) {
  entries.push({ ...entry, id: entries.length, at: new Date().toISOString(), who: me().name });
}

export const listLogs = () => respond([...entries].reverse(), []);
