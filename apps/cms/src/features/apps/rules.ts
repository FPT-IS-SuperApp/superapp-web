import type { VersionStatus } from "../../badges";
import type { MiniApp, Version } from "./types";

/** Luật chặn thật nằm ở API. Ở đây để báo sớm, trước khi tải file lên. */
export const MAX_PACKAGE_BYTES = 20 * 1024 * 1024;
export const MAX_ICON_BYTES = 1024 * 1024;
const MAX_CODE = 63;

/** Trả về câu lỗi, hoặc chuỗi rỗng khi mã hợp lệ (FR-3.2). */
export function codeError(code: string): string {
  if (!code) return "Nhập mã mini-app.";
  if (code.length > MAX_CODE) return `Mã tối đa ${MAX_CODE} ký tự, hiện có ${code.length}.`;
  if (/[^a-z0-9.]/.test(code)) return "Mã chỉ gồm chữ thường không dấu, số và dấu chấm.";
  if (!/^[a-z]/.test(code)) return "Mã phải bắt đầu bằng chữ.";
  if (code.includes("..")) return "Mã không có hai dấu chấm liền nhau.";
  if (code.endsWith(".")) return "Mã không kết thúc bằng dấu chấm.";
  return "";
}

export function compare(a: string, b: string): number {
  const [x, y] = [a.split(".").map(Number), b.split(".").map(Number)];
  const i = x.findIndex((part, index) => part !== y[index]);
  return i < 0 ? 0 : x[i]! - y[i]!;
}

const wasApproved: VersionStatus[] = ["approved", "published", "revoked"];
const isWaiting: VersionStatus[] = ["checking", "check_failed", "pending"];

export const highestApproved = (versions: Version[]): string | null =>
  versions.filter((v) => wasApproved.includes(v.status)).map((v) => v.number).sort(compare).at(-1) ?? null;

/** Mỗi mini-app chỉ có một bản chờ (FR-3.12). */
export const waitingVersion = (versions: Version[]) => versions.find((v) => isWaiting.includes(v.status));

/** Số mới phải đủ ba phần, chưa từng dùng và lớn hơn mọi bản từng được duyệt (FR-3.19). */
export function versionError(number: string, versions: Version[]): string {
  if (!number) return "Nhập số phiên bản.";
  if (!/^(0|[1-9]\d*)(\.(0|[1-9]\d*)){2}$/.test(number)) return "Số phiên bản gồm ba số, ví dụ 1.2.0.";
  if (versions.some((v) => v.number === number)) return `Số ${number} đã dùng rồi. Chọn số khác.`;
  const highest = highestApproved(versions);
  if (highest && compare(number, highest) < 0) return `Phải lớn hơn ${highest}, bản cao nhất từng được duyệt.`;
  return "";
}

export function packageError(file: File | null): string {
  if (!file) return "Chọn gói .zip.";
  if (!file.name.toLowerCase().endsWith(".zip")) return "Gói phải là file .zip.";
  if (file.size === 0) return "File này rỗng.";
  if (file.size > MAX_PACKAGE_BYTES) return "Gói quá 20 MB. Giảm dung lượng rồi chọn lại.";
  return "";
}

export function iconError(file: File | null): string {
  if (!file) return "Chọn ảnh biểu tượng.";
  if (file.type !== "image/png" && file.type !== "image/jpeg") return "Biểu tượng phải là ảnh PNG hoặc JPEG.";
  if (file.size > MAX_ICON_BYTES) return "Ảnh quá 1 MB. Chọn ảnh nhỏ hơn.";
  return "";
}

export const publishedVersion = (app: MiniApp) => app.versions.find((v) => v.status === "published");

/** Bản đã duyệt đang chờ phát hành. Bản cũ bị bản mới thay cũng là "Đã duyệt" nhưng không phải việc đang chờ. */
export function releasableVersion(app: MiniApp) {
  const published = publishedVersion(app);
  return app.versions.find((v) => v.status === "approved" && (!published || compare(v.number, published.number) > 0));
}

/** Bản mới nhất bị hỏng. Đã nộp bản khác đè lên thì không cần xem nữa. */
export const brokenVersion = ({ versions: [latest] }: MiniApp) =>
  latest?.status === "check_failed" || latest?.status === "invalid" ? latest : undefined;
