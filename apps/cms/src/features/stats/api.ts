import { listApps } from "../apps/api";
import { apps } from "../apps/mock";
import { type ErrorEvent, lastDays, type Stats } from "./rules";

const perDay: Record<string, number> = {
  "vn.fpt.demo.guest": 34, "vn.fpt.demo.room": 118, "vn.fpt.demo.leave": 62, "vn.fpt.demo.bus": 205, "vn.fpt.demo.lunch": 286,
};
const DAYS = 30;

/** Số giả nhưng không đổi giữa các lần tải. Cuối tuần thấp, hôm nay mới được nửa ngày. */
function seedOpens(): Stats["opens"] {
  const days = lastDays(DAYS, new Date());
  return apps.flatMap((app, appIndex) => {
    const releases = app.versions.flatMap(({ number, release }) => (release ? [{ number, from: release.at.slice(0, 10) }] : []));
    return days.flatMap((day, i) => {
      // `versions` xếp mới trước, nên bản khớp đầu tiên là bản đang chạy ngày đó.
      const running = releases.find(({ from }) => from <= day);
      if (!running) return [];
      const weekday = new Date(`${day}T12:00`).getDay();
      const level = weekday === 0 || weekday === 6 ? 0.12 : 0.85 + ((i * 7 + appIndex * 5) % 11) / 30;
      const part = i === DAYS - 1 ? 0.5 : 1;
      return [{ code: app.code, version: running.number, day, opens: Math.round((perDay[app.code] ?? 0) * level * part) }];
    });
  });
}

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
const failure = (app: string, version: string, hours: number, type: string, message: string, detail: string): ErrorEvent =>
  ({ id: `${app}-${hours}`, code: `vn.fpt.demo.${app}`, version, at: hoursAgo(hours), type, message, detail });

const errors: ErrorEvent[] = [
  failure("bus", "2.4.0", 0.4, "Lỗi JavaScript", "Cannot read properties of undefined (reading 'seats')", "TypeError: Cannot read properties of undefined (reading 'seats')\n    at renderRoute (assets/route.js:88:21)\n    at assets/route.js:41:5"),
  failure("room", "1.0.2", 5, "Lỗi JS bridge", "Mini-app gọi camera nhưng chưa khai quyền", "Tính năng: camera\nMã lỗi: chưa khai quyền"),
  failure("lunch", "3.0.1", 20, "Lỗi JavaScript", "Failed to fetch", "TypeError: Failed to fetch\n    at loadMenu (assets/menu.js:17:9)"),
  failure("bus", "2.4.0", 28, "Lỗi JavaScript", "Cannot read properties of undefined (reading 'seats')", "TypeError: Cannot read properties of undefined (reading 'seats')\n    at renderRoute (assets/route.js:88:21)\n    at assets/route.js:41:5"),
  failure("leave", "1.2.4", 54, "Lỗi JavaScript", "Invalid time value", "RangeError: Invalid time value\n    at Date.toISOString (<anonymous>)\n    at submitLeave (assets/form.js:63:14)"),
  failure("guest", "1.0.0", 75, "Lỗi tải gói", "Gói tải về không đủ", "Nhận 212 KB trên 371 KB. App chủ đã xoá phần tải dở."),
  failure("lunch", "3.0.1", 130, "Lỗi tải gói", "Hết thời gian chờ khi tải gói", "Quá 30 giây không nhận được dữ liệu."),
  failure("room", "1.0.2", 216, "Lỗi JavaScript", "rooms.map is not a function", "TypeError: rooms.map is not a function\n    at drawRooms (assets/rooms.js:29:9)"),
  failure("bus", "2.3.0", 500, "Lỗi JavaScript", "Maximum call stack size exceeded", "RangeError: Maximum call stack size exceeded\n    at findStop (assets/stops.js:12:3)"),
];

const stats: Stats = { opens: seedOpens(), errors };

export type StatsData = Awaited<ReturnType<typeof getStats>>;

/** Quản trị viên xem mọi mini-app, đội phát triển chỉ xem của đội mình (FR-4.4). Không lưu ai đã mở (FR-4.5). */
export async function getStats() {
  const visible = await listApps();
  const isVisible = ({ code }: { code: string }) => visible.some((app) => app.code === code);
  return {
    apps: visible.map(({ code, name, versions }) => ({ code, name, versions: versions.filter((v) => v.release).map((v) => v.number) })),
    opens: stats.opens.filter(isVisible),
    errors: stats.errors.filter(isVisible),
  };
}
