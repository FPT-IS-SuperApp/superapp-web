import { people, teams } from "./features/people/mock";
import type { Person, Role } from "./features/people/types";

// shortcut: phiên giả, chỉ nhớ ai đang dùng. Thay bằng phiên Keycloak (OpenID Connect) ở task 2.1.
const KEY = "cms.account";
// shortcut: chưa chọn tài khoản thì vào sẵn bằng quản trị viên mẫu. Bỏ khi nối đăng nhập thật.
let userId: string | null = globalThis.localStorage?.getItem(KEY) ?? "khoi";

export const currentUser = (): Person | null => people.find((p) => p.id === userId) ?? null;

/** Dùng ở nơi chắc chắn đã đăng nhập. */
export function me(): Person {
  const user = currentUser();
  if (!user) throw new Error("Chưa đăng nhập");
  return user;
}

export function signIn(id: string) {
  userId = id;
  globalThis.localStorage?.setItem(KEY, id);
}
export function signOut() {
  userId = null;
  globalThis.localStorage?.removeItem(KEY);
}

export const can = (...roles: Role[]) => roles.some((role) => currentUser()?.roles.includes(role));
/** Chỉ có vai trò đội phát triển thì chỉ thấy mini-app của đội mình. */
export const isDeveloperOnly = () => !can("admin", "reviewer");
export const myTeams = () => teams.filter((team) => userId !== null && team.memberIds.includes(userId)).map((team) => team.name);
export const isMyTeam = (team: string) => myTeams().includes(team);
