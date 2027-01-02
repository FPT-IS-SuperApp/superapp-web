import type { VersionStatus } from "../../badges";

export type Version = {
  number: string;
  status: VersionStatus;
  submittedBy: string;
  submittedAt: string;
  sizeKb: number;
  /** Lý do từ chối, thu hồi, rút, hoặc lỗi của gói. */
  note: string;
  /** `note` viết gọn cho trang tổng quan. */
  summary?: string;
  /** Có khi bản từng được phát hành. `groups` là mã nhóm người dùng. */
  release?: { groups: string[]; by: string; at: string };
  revocation?: { by: string; at: string };
  /** Có khi gói đã vào danh sách chờ duyệt. */
  reviewId?: string;
};

export type MiniApp = {
  code: string;
  name: string;
  description: string;
  icon: string;
  team: string;
  ownTeam: boolean;
  /** Mới nhất đứng trước. */
  versions: Version[];
};
