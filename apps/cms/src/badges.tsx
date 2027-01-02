import {
  Ban, Bus, CalendarDays, CircleCheck, CircleSlash, CircleX, Clock, DoorOpen, IdCard, LoaderCircle, type LucideIcon, Package,
  Radio, ReceiptText, TriangleAlert, Undo2, UtensilsCrossed, Wallet,
} from "lucide-react";

export type VersionStatus =
  | "checking"
  | "check_failed"
  | "invalid"
  | "pending"
  | "withdrawn"
  | "rejected"
  | "approved"
  | "published"
  | "revoked";

const appIcons: Record<string, { icon: LucideIcon; tile: string }> = {
  leave: { icon: CalendarDays, tile: "bg-[#cfe3d4]" },
  bus: { icon: Bus, tile: "bg-[#f0ddb5]" },
  expense: { icon: ReceiptText, tile: "bg-[#cddfe6]" },
  room: { icon: DoorOpen, tile: "bg-[#e3d6e4]" },
  lunch: { icon: UtensilsCrossed, tile: "bg-[#f0d3c6]" },
  guest: { icon: IdCard, tile: "bg-[#dfe2c4]" },
  payslip: { icon: Wallet, tile: "bg-[#d5d9ec]" },
};

/** `name` là tên biểu tượng mẫu, hoặc địa chỉ ảnh đội phát triển đã tải lên. */
export function AppIcon({ name, isLarge = false }: { name: string; isLarge?: boolean }) {
  const size = isLarge ? "size-14" : "size-9";
  if (name.includes("/")) return <img src={name} alt="" className={`${size} shrink-0 rounded-lg object-cover`} />;
  const { icon: Icon, tile } = appIcons[name] ?? { icon: Package, tile: "bg-container" };
  return (
    <span aria-hidden className={`grid ${size} shrink-0 place-items-center rounded-lg ${tile}`}>
      <Icon className={isLarge ? "size-7" : "size-5"} />
    </span>
  );
}

export const neutral = "bg-container text-ink";
export const warn = "bg-warn text-on-warn";
export const ok = "bg-ok text-on-ok";
export const bad = "bg-bad text-on-bad";

export const statuses: Record<VersionStatus, { label: string; tone: string; icon: LucideIcon }> = {
  checking: { label: "Đang kiểm tra", tone: neutral, icon: LoaderCircle },
  withdrawn: { label: "Đã rút", tone: neutral, icon: Undo2 },
  pending: { label: "Chờ duyệt", tone: warn, icon: Clock },
  check_failed: { label: "Kiểm tra lỗi", tone: warn, icon: TriangleAlert },
  approved: { label: "Đã duyệt", tone: ok, icon: CircleCheck },
  published: { label: "Đang phát hành", tone: ok, icon: Radio },
  invalid: { label: "Không hợp lệ", tone: bad, icon: CircleSlash },
  rejected: { label: "Bị từ chối", tone: bad, icon: CircleX },
  revoked: { label: "Đã thu hồi", tone: bad, icon: Ban },
};

export function Badge({ label, tone, icon: Icon }: { label: string; tone: string; icon: LucideIcon }) {
  return (
    <span className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-semibold whitespace-nowrap ${tone}`}>
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}

export const StatusBadge = ({ status }: { status: VersionStatus }) => <Badge {...statuses[status]} />;
