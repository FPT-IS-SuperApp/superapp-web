import { respond } from "../../mockServer";
import { me } from "../../session";
import { apps } from "../apps/mock";
import { record } from "../logs/api";
import { reviews } from "../review/mock";
import { groups, people, teams } from "./mock";
import { type Collection, type Kind, type Role, rolesText } from "./types";

const lists: Record<Kind, Collection[]> = { group: groups, team: teams };
export const kindLabel: Record<Kind, string> = { group: "Nhóm", team: "Đội" };
/** Tên đã có sẵn chữ "Nhóm" hay "Đội" thì không lặp lại. */
const titled = (kind: Kind, name: string) => (name.startsWith(kindLabel[kind]) ? name : `${kindLabel[kind]} ${name}`);

export type People = Awaited<ReturnType<typeof getPeople>>;
export const getPeople = () =>
  respond(structuredClone({ people, group: groups, team: teams }), { people: [], group: [], team: [] });

/** Máy chủ từ chối thì trả câu lỗi. Mất kết nối thì ném lỗi. */
export type Result = { ok: true } | { ok: false; message: string };
const reject = (message: string): Result => ({ ok: false, message });
const GONE = "Dữ liệu đã đổi. Tải lại trang rồi thử lại.";

function nameError(kind: Kind, name: string, exceptId?: string) {
  if (!name) return "Nhập tên.";
  return lists[kind].some((c) => c.id !== exceptId && c.name.toLowerCase() === name.toLowerCase()) ? `${titled(kind, name)} đã có rồi.` : "";
}

export async function createCollection(kind: Kind, rawName: string): Promise<Result> {
  await respond(null, null);
  const name = rawName.trim();
  const error = nameError(kind, name);
  if (error) return reject(error);
  lists[kind].push({ id: crypto.randomUUID(), name, memberIds: [] });
  record({ action: "create", target: titled(kind, name) });
  return { ok: true };
}

export async function renameCollection(kind: Kind, id: string, rawName: string): Promise<Result> {
  await respond(null, null);
  const name = rawName.trim();
  const item = lists[kind].find((c) => c.id === id);
  if (!item) return reject(GONE);
  const error = nameError(kind, name, id);
  if (error) return reject(error);
  const before = item.name;
  item.name = name;
  // Dữ liệu mẫu giữ tên đội ở mini-app, không giữ mã đội.
  if (kind === "team") for (const owned of [...apps, ...reviews]) if (owned.team === before) owned.team = name;
  record({ action: "rename", target: titled(kind, name), before, after: name });
  return { ok: true };
}

export async function removeCollection(kind: Kind, id: string): Promise<Result> {
  await respond(null, null);
  const item = lists[kind].find((c) => c.id === id);
  if (!item) return reject(GONE);
  const users = apps.filter((app) =>
    kind === "team" ? app.team === item.name : app.versions.some((v) => v.status === "published" && v.release?.groups.includes(id)));
  if (users.length > 0) {
    const names = users.map((app) => app.name).join(", ");
    return reject(kind === "team" ? `Đội này còn sở hữu: ${names}.` : `Nhóm này đang dùng: ${names}.`);
  }
  lists[kind].splice(lists[kind].indexOf(item), 1);
  record({ action: "remove", target: titled(kind, item.name) });
  return { ok: true };
}

export async function setMember(kind: Kind, id: string, personId: string, isMember: boolean): Promise<Result> {
  await respond(null, null);
  const item = lists[kind].find((c) => c.id === id);
  const person = people.find((p) => p.id === personId);
  if (!item || !person || item.memberIds.includes(personId) === isMember) return reject(GONE);
  if (kind === "team" && personId === me().id) return reject("Bạn không tự thêm hoặc bớt mình khỏi một đội được.");
  item.memberIds = isMember ? [...item.memberIds, personId] : item.memberIds.filter((m) => m !== personId);
  record({ action: "members", target: titled(kind, item.name), after: `${isMember ? "Thêm" : "Bớt"} ${person.name}` });
  return { ok: true };
}

export async function setRole(personId: string, role: Role, isOn: boolean): Promise<Result> {
  await respond(null, null);
  const person = people.find((p) => p.id === personId);
  if (!person || person.roles.includes(role) === isOn) return reject(GONE);
  if (personId === me().id) return reject("Bạn không tự đổi vai trò của mình được.");
  const before = rolesText(person.roles);
  person.roles = isOn ? [...person.roles, role] : person.roles.filter((r) => r !== role);
  record({ action: "roles", target: person.name, before, after: rolesText(person.roles) });
  return { ok: true };
}
