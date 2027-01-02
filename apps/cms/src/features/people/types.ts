export type Role = "admin" | "reviewer" | "developer";
export type Person = { id: string; name: string; email: string; roles: Role[] };
export type Collection = { id: string; name: string; memberIds: string[] };
export type Kind = "group" | "team";

export const roleLabel: Record<Role, string> = { admin: "Quản trị viên", reviewer: "Người duyệt", developer: "Đội phát triển" };
export const rolesText = (roles: Role[]) => roles.map((role) => roleLabel[role]).join(", ") || "Người dùng";
