import type { VersionStatus } from "../../badges";

export type Severity = "high" | "medium" | "low";

export type Finding = {
  id: string;
  severity: Severity;
  /** secret: bí mật do công cụ quét tìm thấy, có bộ lựa chọn xử lý riêng (S67). */
  source: "secret" | "scan" | "ai";
  title: string;
  detail: string;
  file: string;
  line: number;
};

export type Mark = "false_positive" | "risk_accepted" | "real_secret";
export type Resolution = { mark: Mark; reason: string };
/** Phần người duyệt đang điền. `isLocked`: đã xác nhận bí mật thật, không đổi lại được (S67). */
export type Draft = { mark: Mark | null; reason: string; isLocked: boolean };

export type Change = {
  kind: "add" | "remove" | "change";
  group: "permission" | "domain";
  name: string;
  /** Lý do xin quyền. Domain không có lý do. */
  before?: string;
  after?: string;
};

export type PastVersion = {
  app: string;
  version: string;
  status: VersionStatus;
  at: string;
  reason: string;
};

export type Review = {
  id: string;
  /** Báo cáo mà mọi dấu và quyết định trên màn gắn vào. */
  reportId: string;
  app: string;
  icon: string;
  code: string;
  description: string;
  version: string;
  publishedVersion: string | null;
  team: string;
  ownTeam: boolean;
  submittedBy: string;
  submittedAt: string;
  sizeKb: number;
  changes: Change[];
  unchanged: string[];
  findings: Finding[];
  /** File AI chưa kiểm được, người duyệt phải tự đọc. */
  unreadFiles: string[];
  files: { path: string; content: string }[];
  teamHistory: PastVersion[];
};

export type Outcome = "approved" | "rejected" | "recheck";

export type Decision = {
  id: string;
  app: string;
  icon: string;
  version: string;
  team: string;
  outcome: Outcome;
  reviewer: string;
  at: string;
  reason: string;
};
