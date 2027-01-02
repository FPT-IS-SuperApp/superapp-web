import type { MiniApp, Version } from "./types";

// Toàn bộ dữ liệu trong file này là giả, khớp với dữ liệu mẫu của màn duyệt gói.
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
const days = (count: number) => hoursAgo(count * 24);

const version = (number: string, status: Version["status"], submittedBy: string, submittedAt: string, sizeKb: number, note = ""): Version =>
  ({ number, status, submittedBy, submittedAt, sizeKb, note });
const release = (published: Version, groups: string[], dayCount: number): Version =>
  ({ ...published, release: { groups, by: "Bùi Thanh Hà", at: days(dayCount) } });
const pending = (id: string, number: string, submittedBy: string, hours: number, sizeKb: number): Version =>
  ({ ...version(number, "pending", submittedBy, hoursAgo(hours), sizeKb), reviewId: `${id}-${number}` });

export const apps: MiniApp[] = [
  {
    code: "vn.fpt.demo.guest", name: "Đăng ký khách ra vào", icon: "guest", team: "Nền tảng", ownTeam: true,
    description: "Báo trước khách đến văn phòng và gửi mã vào cổng.",
    versions: [
      { ...version("9.9.9", "invalid", "Đỗ Gia Bảo", days(2), 388, "manifest.json ghi số 1.1.0, lệch với số đã nhập."), summary: "Lệch số phiên bản" },
      version("1.0.1", "approved", "Đỗ Gia Bảo", days(6), 384),
      release(version("1.0.0", "published", "Đỗ Gia Bảo", days(24), 371), ["office"], 23),
    ],
  },
  {
    code: "vn.fpt.demo.room", name: "Đặt phòng họp", icon: "room", team: "Nền tảng", ownTeam: true,
    description: "Xem phòng trống và đặt lịch họp.",
    versions: [
      pending("room", "1.1.0", "Đỗ Gia Bảo", 3, 356),
      release(version("1.0.2", "published", "Đỗ Gia Bảo", days(18), 349), ["office"], 17),
      version("1.0.1", "rejected", "Trần Minh Khôi", days(21), 349, "Không khai domain của dịch vụ lịch họp."),
    ],
  },
  {
    code: "vn.fpt.demo.leave", name: "Nghỉ phép", icon: "leave", team: "Nhân sự", ownTeam: false,
    description: "Gửi đơn nghỉ và xem số ngày phép còn lại.",
    versions: [
      pending("leave", "1.3.0", "Lê Thị Phương Thảo", 51, 428),
      version("1.2.5", "rejected", "Lê Thị Phương Thảo", days(9), 411, "Gửi dữ liệu nhân viên ra ngoài mà không khai domain."),
      release(version("1.2.4", "published", "Lê Thị Phương Thảo", days(13), 409), ["hr", "office"], 12),
      version("1.2.3", "withdrawn", "Lê Thị Phương Thảo", days(14), 409, "Đội tự rút để sửa lỗi chọn ngày."),
    ],
  },
  {
    code: "vn.fpt.demo.bus", name: "Đăng ký xe đưa đón nhân viên theo tuyến và ca làm việc", icon: "bus", team: "Hành chính", ownTeam: false,
    description: "Chọn tuyến và giữ chỗ xe đưa đón.",
    versions: [pending("bus", "2.4.1", "Phạm Quốc Huy", 26, 1240), release(version("2.4.0", "published", "Phạm Quốc Huy", days(20), 1236), ["office", "factory"], 19), release(version("2.3.0", "approved", "Phạm Quốc Huy", days(60), 1198), ["office"], 58)],
  },
  {
    code: "vn.fpt.demo.expense", name: "Hoàn ứng chi phí", icon: "expense", team: "Tài chính", ownTeam: false,
    description: "Gửi đề nghị hoàn ứng kèm ảnh hoá đơn.",
    versions: [pending("expense", "1.0.0", "Nguyễn Hoàng Anh", 5, 612)],
  },
  {
    code: "vn.fpt.demo.lunch", name: "Đặt cơm trưa", icon: "lunch", team: "Hành chính", ownTeam: false,
    description: "Chọn món và đăng ký suất ăn trưa.",
    versions: [pending("lunch", "3.0.2", "Vũ Khánh Linh", 0.6, 298), release(version("3.0.1", "published", "Vũ Khánh Linh", days(12), 297), ["office"], 11)],
  },
  {
    code: "vn.fpt.demo.payslip", name: "Phiếu lương", icon: "payslip", team: "Nhân sự", ownTeam: false,
    description: "Xem phiếu lương từng tháng.",
    versions: [{ ...version("0.9.0", "revoked", "Lê Thị Phương Thảo", days(40), 502, "Lộ số tài khoản trong nhật ký của mini-app."), revocation: { by: "Bùi Thanh Hà", at: hoursAgo(20) } }],
  },
];
