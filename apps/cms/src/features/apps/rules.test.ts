import { expect, test } from "vitest";
import { codeError, highestApproved, packageError, versionError, waitingVersion } from "./rules";
import type { Version } from "./types";

const version = (number: string, status: Version["status"]) => ({ number, status }) as Version;

test("AC-04.12: sáu mã sai đều bị từ chối, mã đúng thì qua", () => {
  for (const code of ["1vn.fpt", "vn..fpt", "vn.fpt.", "vn-fpt", "VN.fpt", "a".repeat(64), ""]) expect(codeError(code), code).not.toBe("");
  for (const code of ["vn.fpt.demo.leave", "a".repeat(63)]) expect(codeError(code), code).toBe("");
});

test("AC-04.3: số đã dùng, số nhỏ hơn và số sai dạng bị từ chối, 1.10.0 được nhận", () => {
  const versions = [version("9.9.9", "invalid"), version("1.9.0", "approved"), version("1.2.0", "revoked")];
  for (const number of ["9.9.9", "1.8.0", "1.10", "1.010.0", "1.10.0-beta", ""]) expect(versionError(number, versions), number).not.toBe("");
  expect(versionError("1.10.0", versions)).toBe("");
  expect(highestApproved(versions)).toBe("1.9.0");
});

test("AC-04.4: bản chờ chặn gói mới, bản đã có quyết định thì không", () => {
  expect(waitingVersion([version("1.3.0", "check_failed"), version("1.2.0", "published")])?.number).toBe("1.3.0");
  expect(waitingVersion([version("1.3.0", "rejected"), version("1.2.0", "withdrawn")])).toBeUndefined();
});

test("AC-04.6: gói quá 20 MB hoặc không phải zip bị từ chối", () => {
  const file = (name: string, size: number) => ({ name, size }) as File;
  expect(packageError(file("a.zip", 21 * 1024 * 1024))).not.toBe("");
  expect(packageError(file("a.rar", 10))).not.toBe("");
  expect(packageError(file("A.ZIP", 20 * 1024 * 1024))).toBe("");
});
