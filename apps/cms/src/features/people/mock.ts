import type { Collection, Person } from "./types";

// Toàn bộ người, nhóm và đội trong file này là giả.
const person = (id: string, name: string, roles: Person["roles"]): Person => ({ id, name, email: `${id}@example.vn`, roles });

export const people: Person[] = [
  person("khoi", "Trần Minh Khôi", ["admin", "reviewer"]),
  person("ha", "Bùi Thanh Hà", ["admin", "reviewer"]),
  person("giang", "Phan Quỳnh Giang", ["admin"]),
  person("chi", "Hoàng Mai Chi", ["reviewer"]),
  person("bao", "Đỗ Gia Bảo", ["developer"]),
  person("thao", "Lê Thị Phương Thảo", ["developer"]),
  person("huy", "Phạm Quốc Huy", ["developer"]),
  person("linh", "Vũ Khánh Linh", ["developer"]),
  person("anh", "Nguyễn Hoàng Anh", ["developer"]),
  person("an", "Ngô Đức An", []),
];

export const teams: Collection[] = [
  { id: "platform", name: "Nền tảng", memberIds: ["khoi", "bao"] },
  { id: "people", name: "Nhân sự", memberIds: ["thao"] },
  { id: "admin", name: "Hành chính", memberIds: ["huy", "linh"] },
  { id: "finance", name: "Tài chính", memberIds: ["anh"] },
];

export const groups: Collection[] = [
  { id: "office", name: "Khối văn phòng", memberIds: people.map((p) => p.id) },
  { id: "hr", name: "Nhân sự", memberIds: ["thao", "giang"] },
  { id: "accounting", name: "Kế toán", memberIds: ["anh", "ha"] },
  { id: "factory", name: "Nhà máy", memberIds: ["huy", "linh", "an"] },
  { id: "pilot", name: "Nhóm dùng thử", memberIds: ["khoi", "bao", "chi"] },
];
