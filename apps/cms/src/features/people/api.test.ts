import { beforeAll, expect, test, vi } from "vitest";
import { signIn } from "../../session";
import { listLogs } from "../logs/api";
import { createCollection, getPeople, removeCollection, renameCollection, setMember, setRole } from "./api";

beforeAll(() => {
  vi.stubGlobal("location", { search: "" });
  signIn("khoi");
});

test("không tự đổi vai trò hay đội của mình", async () => {
  expect(await setRole("khoi", "admin", false)).toMatchObject({ ok: false });
  expect(await setMember("team", "platform", "khoi", false)).toMatchObject({ ok: false });
  expect(await setMember("team", "finance", "khoi", true)).toMatchObject({ ok: false });
});

test("nhóm đang dùng và đội còn mini-app thì không xoá được, và báo tên mini-app", async () => {
  expect(await removeCollection("group", "hr")).toEqual({ ok: false, message: "Nhóm này đang dùng: Nghỉ phép." });
  expect(await removeCollection("team", "finance")).toEqual({ ok: false, message: "Đội này còn sở hữu: Hoàn ứng chi phí." });
  expect(await removeCollection("group", "pilot")).toEqual({ ok: true });
});

test("mỗi thay đổi thêm một dòng nhật ký có giá trị cũ và mới", async () => {
  const count = (await listLogs()).length;
  await createCollection("team", "Gamma");
  expect(await createCollection("team", " gamma ")).toMatchObject({ ok: false });
  const gamma = (await getPeople()).team.find((t) => t.name === "Gamma")!;
  await renameCollection("team", gamma.id, "Delta");
  await setRole("an", "reviewer", true);
  const logs = await listLogs();
  expect(logs).toHaveLength(count + 3);
  expect(logs[0]).toMatchObject({ who: "Trần Minh Khôi", target: "Ngô Đức An", before: "Người dùng", after: "Người duyệt" });
  expect(logs[1]).toMatchObject({ action: "rename", before: "Gamma", after: "Delta" });
});
