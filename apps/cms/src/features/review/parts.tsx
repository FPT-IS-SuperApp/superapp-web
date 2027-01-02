import { CircleCheck, CircleX, type LucideIcon, RotateCw } from "lucide-react";
import { Badge, bad, neutral, ok } from "../../badges";
import type { Mark, Outcome, Severity } from "./types";

const outcomes: Record<Outcome, { label: string; tone: string; icon: LucideIcon }> = {
  approved: { label: "Đã duyệt", tone: ok, icon: CircleCheck },
  rejected: { label: "Đã từ chối", tone: bad, icon: CircleX },
  recheck: { label: "Kiểm lại", tone: neutral, icon: RotateCw },
};

export const OutcomeBadge = ({ outcome }: { outcome: Outcome }) => <Badge {...outcomes[outcome]} />;

export const severityLabel: Record<Severity, string> = { high: "Cao", medium: "Trung bình", low: "Thấp" };
export const markLabel: Record<Mark, string> = {
  false_positive: "Báo nhầm",
  risk_accepted: "Chấp nhận rủi ro",
  real_secret: "Bí mật thật",
};
