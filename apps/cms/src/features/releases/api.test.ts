import { beforeAll, expect, test, vi } from "vitest";
import { signIn } from "../../session";
import { getApp } from "../apps/api";
import { releasableVersion } from "../apps/rules";
import { publish, revoke } from "./api";

beforeAll(() => {
  vi.stubGlobal("location", { search: "" });
  signIn("khoi");
});

const GUEST = "vn.fpt.demo.guest";
const statusOf = async (number: string) => (await getApp(GUEST))?.versions.find((v) => v.number === number)?.status;

test("phát hành thay bản cũ, thu hồi rồi thì không phát hành lại được", async () => {
  expect(await publish(GUEST, "1.0.1", [], "1.0.0")).toMatchObject({ ok: false });
  expect(await publish(GUEST, "1.0.1", ["hr"], null)).toMatchObject({ ok: false });
  expect(await publish(GUEST, "9.9.9", ["hr"], "1.0.0")).toMatchObject({ ok: false });
  expect(await statusOf("1.0.0")).toBe("published");

  expect(await publish(GUEST, "1.0.1", ["hr"], "1.0.0")).toEqual({ ok: true });
  expect([await statusOf("1.0.1"), await statusOf("1.0.0")]).toEqual(["published", "approved"]);
  expect(releasableVersion((await getApp(GUEST))!)).toBeUndefined();

  expect(await revoke(GUEST, "1.0.1", "ngắn")).toMatchObject({ ok: false });
  expect(await revoke(GUEST, "1.0.1", "Lộ API key của đối tác")).toEqual({ ok: true });
  expect(await publish(GUEST, "1.0.1", ["hr"], null)).toMatchObject({ ok: false });
  expect(await publish(GUEST, "1.0.0", ["hr"], null)).toEqual({ ok: true });
});
