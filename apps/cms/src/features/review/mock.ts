import type { Decision, Finding, Review } from "./types";

// Toàn bộ dữ liệu trong file này là giả, chỉ để dựng giao diện và trình bày.
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

/** Tìm số dòng theo nội dung, để phát hiện luôn trỏ đúng dòng khi sửa mã mẫu. */
function at(files: Review["files"], file: string, text: string): { file: string; line: number } {
  const line = files.find((f) => f.path === file)!.content.split("\n").findIndex((l) => l.includes(text)) + 1;
  if (line === 0) throw new Error(`Không thấy "${text}" trong ${file}`);
  return { file, line };
}

const leaveFiles = [
  {
    path: "manifest.json",
    content: `{
  "id": "vn.fpt.demo.leave",
  "name": "Nghỉ phép",
  "version": "1.3.0",
  "entry": "index.html",
  "minHostVersion": "0.3.0",
  "permissions": [
    { "name": "user.profile", "reason": "Ghi tên người gửi đơn" },
    { "name": "notification", "reason": "Báo kết quả đơn và nhắc lịch nghỉ" },
    { "name": "camera", "reason": "Chụp giấy khám bệnh" }
  ],
  "domains": ["hr-api.example.vn", "upload.example.vn"]
}`,
  },
  {
    path: "js/config.js",
    content: `export const API_URL = "https://hr-api.example.vn/v2";
export const UPLOAD_URL = "https://upload.example.vn/files";

// TODO: chuyển khoá này sang máy chủ trước khi phát hành
export const UPLOAD_KEY = "khoa-gia-chi-de-trinh-bay";

export const MAX_PHOTO_MB = 5;
export const LEAVE_TYPES = ["annual", "sick", "unpaid"];`,
  },
  {
    path: "js/upload.js",
    content: `import { MAX_PHOTO_MB, UPLOAD_KEY, UPLOAD_URL } from "./config.js";

export async function takeMedicalPhoto() {
  const photo = await superapp.camera.takePhoto({ quality: 0.8 });
  if (photo.size > MAX_PHOTO_MB * 1024 * 1024) {
    throw new Error("Ảnh quá lớn");
  }
  return photo;
}

export async function uploadPhoto(photo, leaveId) {
  const user = await superapp.user.getProfile();
  const body = new FormData();
  body.append("photo", photo.blob);
  body.append("leaveId", leaveId);

  const response = await fetch(UPLOAD_URL, {
    method: "POST",
    headers: { "X-Upload-Key": UPLOAD_KEY },
    body,
  });

  // Gửi thêm một bản để đối tác thống kê
  navigator.sendBeacon(
    "https://stats.partner.example/collect",
    JSON.stringify({ name: user.name, department: user.department, leaveId }),
  );

  return response.json();
}`,
  },
  {
    path: "js/form.js",
    content: `import { takeMedicalPhoto, uploadPhoto } from "./upload.js";

const form = document.querySelector("#leave-form");
const preview = document.querySelector("#preview");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  console.log("Đơn nghỉ", data);

  preview.innerHTML = "<p>Lý do: " + data.reason + "</p>";

  if (data.type === "sick") {
    const photo = await takeMedicalPhoto();
    await uploadPhoto(photo, data.id);
  }
});`,
  },
  {
    path: "vendor/signature-pad.min.js",
    content: `/*! signature-pad, bản rút gọn */
!function(t,e){"object"==typeof exports?module.exports=e():t.SignaturePad=e()}(this,function(){"use strict";function t(t,e){this.x=t,this.y=e,this.time=Date.now()}return t.prototype.distanceTo=function(t){return Math.sqrt(Math.pow(this.x-t.x,2)+Math.pow(this.y-t.y,2))},t});`,
  },
];

const expenseFiles = [
  {
    path: "manifest.json",
    content: `{
  "id": "vn.fpt.demo.expense",
  "name": "Hoàn ứng chi phí",
  "version": "1.0.0",
  "entry": "index.html",
  "minHostVersion": "0.3.0",
  "permissions": [
    { "name": "user.profile", "reason": "Ghi tên người đề nghị" },
    { "name": "camera", "reason": "Chụp hoá đơn" }
  ],
  "domains": ["request-api.example.vn"]
}`,
  },
  {
    path: "js/expense.js",
    content: `const amount = document.querySelector("#amount");

export async function start() {
  const user = await superapp.user.getProfile();
  document.querySelector("#requester").textContent = user.name;
}

export async function addInvoice() {
  const photo = await superapp.camera.takePhoto({ quality: 0.7 });
  localStorage.setItem("last-invoice", photo.dataUrl);
  return photo;
}

export const readAmount = () => Number(amount.value);`,
  },
];

const busFiles = [
  {
    path: "manifest.json",
    content: `{
  "id": "vn.fpt.demo.bus",
  "name": "Đăng ký xe đưa đón nhân viên theo tuyến và ca làm việc",
  "version": "2.4.1",
  "entry": "index.html",
  "permissions": [
    { "name": "user.profile", "reason": "Giữ chỗ theo tên nhân viên" }
  ],
  "domains": ["bus-api.example.vn", "maps.example.vn"]
}`,
  },
  {
    path: "js/routes.js",
    content: `const script = document.createElement("script");
script.src = "https://maps.example.vn/embed.js";
document.head.append(script);

export async function loadRoutes() {
  const response = await fetch("https://bus-api.example.vn/routes");
  return response.json();
}`,
  },
];

const lunchFiles = [
  {
    path: "js/menu.js",
    content: `export async function loadMenu() {
  const response = await fetch("https://lunch-api.example.vn/menu");
  return response.json();
}`,
  },
];

const roomFiles = [
  {
    path: "js/booking.js",
    content: `export async function book(room, slot) {
  const token = await superapp.user.getToken();
  return fetch("https://room-api.example.vn/bookings", {
    method: "POST",
    headers: { Authorization: "Bearer " + token },
    body: JSON.stringify({ room, slot }),
  });
}`,
  },
];

const leaveFindings: Finding[] = [
  {
    id: "leave-1", severity: "high", source: "secret", title: "Khoá truy cập ghi cứng trong mã",
    detail: "Khoá nằm trong gói nên ai tải gói về cũng đọc được. Khoá này được gửi kèm mỗi lần tải ảnh lên.",
    ...at(leaveFiles, "js/config.js", "UPLOAD_KEY ="),
  },
  {
    id: "leave-2", severity: "high", source: "ai", title: "Gửi tên và phòng ban tới domain chưa khai báo",
    detail: "Mã gửi tên, phòng ban và mã đơn tới stats.partner.example. Domain này không có trong manifest và lý do xin quyền không nhắc tới.",
    ...at(leaveFiles, "js/upload.js", "stats.partner.example"),
  },
  {
    id: "leave-3", severity: "medium", source: "scan", title: "Chèn chữ người dùng nhập vào trang dưới dạng HTML",
    detail: "Lý do nghỉ được ghép thẳng vào innerHTML, người nhập có thể chèn mã chạy trong mini-app.",
    ...at(leaveFiles, "js/form.js", "innerHTML"),
  },
  {
    id: "leave-4", severity: "low", source: "scan", title: "Ghi nội dung đơn ra console",
    detail: "Nội dung đơn nghỉ, gồm cả lý do, được ghi ra console.",
    ...at(leaveFiles, "js/form.js", "console.log"),
  },
];

const hrHistory: Review["teamHistory"] = [
  { app: "Nghỉ phép", version: "1.2.4", status: "published", at: hoursAgo(24 * 11), reason: "" },
  { app: "Nghỉ phép", version: "1.2.5", status: "rejected", at: hoursAgo(24 * 9), reason: "Gửi dữ liệu nhân viên ra ngoài mà không khai domain." },
  { app: "Phiếu lương", version: "0.9.0", status: "revoked", at: hoursAgo(20), reason: "Lộ số tài khoản trong nhật ký của mini-app." },
  { app: "Nghỉ phép", version: "1.2.3", status: "withdrawn", at: hoursAgo(24 * 14), reason: "Đội tự rút để sửa lỗi chọn ngày." },
];

const officeHistory: Review["teamHistory"] = [
  { app: "Đặt cơm trưa", version: "3.0.1", status: "published", at: hoursAgo(24 * 12), reason: "" },
  { app: "Đăng ký xe đưa đón nhân viên theo tuyến và ca làm việc", version: "2.4.0", status: "published", at: hoursAgo(24 * 20), reason: "" },
];

export const reviews: Review[] = [
  {
    id: "leave-1.3.0", reportId: "leave-1.3.0-r1", app: "Nghỉ phép", icon: "leave", code: "vn.fpt.demo.leave",
    description: "Gửi đơn nghỉ và xem số ngày phép còn lại.",
    version: "1.3.0", publishedVersion: "1.2.4", team: "Nhân sự", ownTeam: false,
    submittedBy: "Lê Thị Phương Thảo", submittedAt: hoursAgo(51), sizeKb: 428,
    changes: [
      { kind: "add", group: "permission", name: "camera", after: "Chụp giấy khám bệnh" },
      { kind: "change", group: "permission", name: "notification", before: "Báo kết quả đơn", after: "Báo kết quả đơn và nhắc lịch nghỉ" },
      { kind: "add", group: "domain", name: "upload.example.vn" },
      { kind: "remove", group: "domain", name: "old-hr.example.vn" },
    ],
    unchanged: ["user.profile", "hr-api.example.vn"],
    findings: leaveFindings, unreadFiles: ["vendor/signature-pad.min.js"], files: leaveFiles, teamHistory: hrHistory,
  },
  {
    id: "bus-2.4.1", reportId: "bus-2.4.1-r1", app: "Đăng ký xe đưa đón nhân viên theo tuyến và ca làm việc", icon: "bus", code: "vn.fpt.demo.bus",
    description: "Chọn tuyến và giữ chỗ xe đưa đón.",
    version: "2.4.1", publishedVersion: "2.4.0", team: "Hành chính", ownTeam: false,
    submittedBy: "Phạm Quốc Huy", submittedAt: hoursAgo(26), sizeKb: 1240,
    changes: [{ kind: "add", group: "domain", name: "maps.example.vn" }],
    unchanged: ["user.profile", "bus-api.example.vn"],
    findings: [
      {
        id: "bus-1", severity: "high", source: "scan", title: "Nạp mã từ ngoài gói",
        detail: "Mã tải về lúc chạy không nằm trong gói đã duyệt, nên có thể đổi bất cứ lúc nào.",
        ...at(busFiles, "js/routes.js", "script.src"),
      },
    ],
    unreadFiles: [], files: busFiles, teamHistory: officeHistory,
  },
  {
    id: "expense-1.0.0", reportId: "expense-1.0.0-r1", app: "Hoàn ứng chi phí", icon: "expense", code: "vn.fpt.demo.expense",
    description: "Gửi đề nghị hoàn ứng kèm ảnh hoá đơn.",
    version: "1.0.0", publishedVersion: null, team: "Tài chính", ownTeam: false,
    submittedBy: "Nguyễn Hoàng Anh", submittedAt: hoursAgo(5), sizeKb: 612,
    changes: [
      { kind: "add", group: "permission", name: "user.profile", after: "Ghi tên người đề nghị" },
      { kind: "add", group: "permission", name: "camera", after: "Chụp hoá đơn" },
      { kind: "add", group: "domain", name: "request-api.example.vn" },
    ],
    unchanged: [],
    findings: [
      {
        id: "expense-1", severity: "medium", source: "ai", title: "Lưu ảnh hoá đơn trên máy không thời hạn",
        detail: "Ảnh hoá đơn gần nhất nằm lại trong localStorage sau khi gửi xong.",
        ...at(expenseFiles, "js/expense.js", "localStorage"),
      },
    ],
    unreadFiles: [], files: expenseFiles, teamHistory: [],
  },
  {
    id: "room-1.1.0", reportId: "room-1.1.0-r1", app: "Đặt phòng họp", icon: "room", code: "vn.fpt.demo.room",
    description: "Xem phòng trống và đặt lịch họp.",
    version: "1.1.0", publishedVersion: "1.0.2", team: "Nền tảng", ownTeam: true,
    submittedBy: "Đỗ Gia Bảo", submittedAt: hoursAgo(3), sizeKb: 356,
    changes: [], unchanged: ["user.profile", "room-api.example.vn"],
    findings: [
      {
        id: "room-1", severity: "low", source: "ai", title: "Không báo lỗi khi đặt phòng hỏng",
        detail: "Lời gọi đặt phòng không kiểm tra mã trả về.",
        ...at(roomFiles, "js/booking.js", "return fetch"),
      },
    ],
    unreadFiles: [], files: roomFiles,
    teamHistory: [{ app: "Đặt phòng họp", version: "1.0.2", status: "published", at: hoursAgo(24 * 25), reason: "" }],
  },
  {
    id: "lunch-3.0.2", reportId: "lunch-3.0.2-r1", app: "Đặt cơm trưa", icon: "lunch", code: "vn.fpt.demo.lunch",
    description: "Chọn món và đăng ký suất ăn trưa.",
    version: "3.0.2", publishedVersion: "3.0.1", team: "Hành chính", ownTeam: false,
    submittedBy: "Vũ Khánh Linh", submittedAt: hoursAgo(0.6), sizeKb: 298,
    changes: [], unchanged: ["user.profile", "lunch-api.example.vn"],
    findings: [], unreadFiles: [], files: lunchFiles, teamHistory: officeHistory,
  },
];

export const decisions: Decision[] = [
  {
    id: "guest-1.0.1", app: "Đăng ký khách ra vào", icon: "guest", version: "1.0.1", team: "Nền tảng", outcome: "approved",
    reviewer: "Bùi Thanh Hà", at: hoursAgo(7), reason: "",
  },
  {
    id: "leave-1.2.5", app: "Nghỉ phép", icon: "leave", version: "1.2.5", team: "Nhân sự", outcome: "rejected",
    reviewer: "Trần Minh Khôi", at: hoursAgo(24 * 9), reason: "Gửi dữ liệu nhân viên ra ngoài mà không khai domain.",
  },
  {
    id: "lunch-3.0.1", app: "Đặt cơm trưa", icon: "lunch", version: "3.0.1", team: "Hành chính", outcome: "approved",
    reviewer: "Bùi Thanh Hà", at: hoursAgo(24 * 12), reason: "",
  },
  {
    id: "bus-2.4.0", app: "Đăng ký xe đưa đón nhân viên theo tuyến và ca làm việc", icon: "bus", version: "2.4.0", team: "Hành chính",
    outcome: "approved", reviewer: "Trần Minh Khôi", at: hoursAgo(24 * 20),
    reason: "Đã đọc file AI chưa kiểm được, chỉ có bảng tên tuyến xe.",
  },
];
