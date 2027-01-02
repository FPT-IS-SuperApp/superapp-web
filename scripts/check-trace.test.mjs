// Bản gốc: superapp-backend/scripts/check-trace.test.mjs. Sửa ở đó rồi chép sang superapp-web và superapp-mobile.
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("./check-trace.mjs", import.meta.url));

const UC04 = `---
id: UC-04
context: catalog
requirements: [R3]
---
| Mã | Given |
|---|---|
| AC-04.1 | a |
| AC-04.3 | b |
`;

const GOOD = {
  "specs/README.md": "Mã đã bỏ: UC-13\n\nUC-13 đã gộp vào UC-04.\n",
  "specs/business-requirements/R3-cms.md": "---\nid: R3\n---\n| Mã | Yêu cầu |\n|---|---|\n| FR-3.3 | x, AC-04.1 |\n",
  "specs/business-requirements/_template.md": "---\nid: R99\n---\nFR-99.1\n",
  "specs/use-cases/catalog/UC-04-nop-goi.md": UC04,
  "specs/entities/catalog.md": "# catalog\n",
  "openspec/changes/uc-04-nop-goi/proposal.md": "Truy vết: UC-04 | R3 | FR-3.3\n",
  "openspec/changes/uc-04-nop-goi/specs/catalog/spec.md": "#### Scenario: Trùng mã (AC-04.1)\n#### Scenario: Gói lạ (chưa có AC)\n",
  "openspec/changes/uc-04-nop-goi/tasks.md": "- [ ] 1.1 Viết API\n",
  "tests/test_uc_04.py": "def test_ac_04_1_trung_ma(): ...\n",
  ".agents/skills/review-pr/SKILL.md": "giống\n",
  ".claude/skills/review-pr/SKILL.md": "giống\n",
  ".agents/roles/spec-reviewer.md": "vai\n",
  ".claude/agents/spec-reviewer.md": "vỏ\n",
  ".codex/agents/spec_reviewer.toml": "vỏ\n",
  "AGENTS.md": "a\n",
  "CLAUDE.md": "@AGENTS.md\n",
};

function repo(t, changes = {}) {
  const parent = mkdtempSync(join(tmpdir(), "trace-"));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  const root = join(parent, "repo");
  mkdirSync(root);
  git(root, "init", "-q", "-b", "main");
  write(root, { ...GOOD, ...changes });
  return root;
}

function write(root, files) {
  for (const [path, text] of Object.entries(files)) {
    if (text === null) {
      rmSync(join(root, path), { recursive: true, force: true });
      continue;
    }
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
}

function git(root, ...args) {
  return execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: root, stdio: "pipe" });
}

function commit(root) {
  git(root, "add", "-A");
  git(root, "commit", "-q", "-m", "x");
}

function run(root, args = [], env = {}) {
  const { SUPERAPP_SPECS, PR_TITLE, ...clean } = process.env;
  return new Promise((done) => {
    execFile(process.execPath, [SCRIPT, ...args], { cwd: root, env: { ...clean, ...env } }, (error, stdout, stderr) =>
      done({ code: error?.code ?? 0, out: stdout + stderr }),
    );
  });
}

async function fails(t, changes, pattern, args) {
  const r = await run(repo(t, changes), args);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, pattern);
}

// Mỗi ca chờ git và node con, nên chạy song song.
describe("check-trace", { concurrency: 8 }, () => {
  test("repo đúng thì đạt, không cảnh báo", async (t) => {
    const r = await run(repo(t));
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /0 lỗi, 0 cảnh báo/);
  });

  test("mã được dẫn mà không có định nghĩa", async (t) => {
    await fails(t, { "openspec/changes/uc-04-nop-goi/proposal.md": "FR-3.99\n" }, /proposal\.md:1.*FR-3\.99/);
    await fails(t, { "tests/test_uc_04.py": "def test_ac_04_9_x(): ...\n" }, /test_uc_04\.py:1.*AC-04\.9/);
    await fails(t, { "specs/glossary.md": "xem UC-77 và R42\n" }, /UC-77[\s\S]*R42/);
  });

  test("mã định nghĩa hai lần", async (t) => {
    await fails(t, { "specs/use-cases/catalog/UC-04-nop-goi.md": UC04 + "| AC-04.1 | lặp |\n" }, /AC-04\.1.*2 lần/);
    await fails(t, { "specs/use-cases/catalog/UC-04-ban-sao.md": UC04.replaceAll("AC-04.", "AC-05.") }, /UC-04.*2 lần/);
  });

  test("UC thiếu R, thiếu AC hoặc context không có file entity", async (t) => {
    const path = "specs/use-cases/catalog/UC-04-nop-goi.md";
    await fails(t, { [path]: UC04.replace("[R3]", "[]") }, /UC-04 không có R/);
    await fails(t, { [path]: "---\nid: UC-04\ncontext: catalog\nrequirements: [R3]\n---\n", "tests/test_uc_04.py": "", "openspec/changes/uc-04-nop-goi/specs/catalog/spec.md": "", "specs/business-requirements/R3-cms.md": "---\nid: R3\n---\n| FR-3.3 | x |\n" }, /UC-04 không có AC/);
    await fails(t, { "specs/entities/catalog.md": null }, /catalog.*entities/);
  });

  test("AGENTS.md cộng CLAUDE.md tối đa 200 dòng", async (t) => {
    assert.equal((await run(repo(t, { "AGENTS.md": "a\n".repeat(199) }))).code, 0);
    await fails(t, { "AGENTS.md": "a\n".repeat(200) }, /201 dòng/);
  });

  test("hai bản SKILL.md lệch nhau, hoặc vai thiếu vỏ", async (t) => {
    await fails(t, { ".claude/skills/review-pr/SKILL.md": "khác\n" }, /review-pr/);
    await fails(t, { ".claude/skills/review-pr/SKILL.md": null }, /review-pr/);
    await fails(t, { ".codex/agents/spec_reviewer.toml": null }, /spec_reviewer\.toml/);
  });

  test("spec còn chú thích của mẫu", async (t) => {
    await fails(t, { "openspec/changes/uc-04-nop-goi/specs/catalog/spec.md": "## Purpose\n<!-- điền vào đây -->\n" }, /spec\.md còn chú thích/);
  });

  test("kịch bản thiếu mã AC chỉ là cảnh báo", async (t) => {
    const r = await run(repo(t, { "openspec/changes/uc-04-nop-goi/specs/catalog/spec.md": "#### Scenario: A\n#### Scenario: B (AC-04.1)\n" }));
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /0 lỗi, 1 cảnh báo/);
  });

  test("không thấy specs/ thì nói rõ là chưa kiểm được", async (t) => {
    const r = await run(repo(t, { specs: null }));
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /CHƯA KIỂM được mã, không tìm thấy specs\//);
  });

  test("SUPERAPP_SPECS trỏ tới specs/ của repo khác", async (t) => {
    const backend = repo(t);
    const web = repo(t, { specs: null, "openspec/changes/uc-04-nop-goi/proposal.md": "FR-3.99\n" });
    const r = await run(web, [], { SUPERAPP_SPECS: join(backend, "specs") });
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /FR-3\.99/);
  });

  test("--change: mỗi AC có test hoặc có lý do không test", async (t) => {
    const args = ["--change", "uc-04-nop-goi"];
    const spec = "openspec/changes/uc-04-nop-goi/specs/catalog/spec.md";
    assert.equal((await run(repo(t), args)).code, 0);
    await fails(t, { [spec]: "#### Scenario: Số cũ (AC-04.3)\n" }, /AC-04\.3/, args);
    const tasks = "openspec/changes/uc-04-nop-goi/tasks.md";
    const waived = { [spec]: "#### Scenario: Số cũ (AC-04.3)\n", [tasks]: "- Không test AC-04.3: cần máy thật\n" };
    assert.equal((await run(repo(t, waived), args)).code, 0);
    await fails(t, { ...waived, [tasks]: "- Không test AC-04.3:\n" }, /AC-04\.3/, args);
    await fails(t, {}, /khong-co/, ["--change", "khong-co"]);
  });

  test("--pr: code không đi chung với spec", async (t) => {
    const root = repo(t);
    commit(root);
    const pr = async (files, title = "feat(UC-04): nộp gói") => {
      git(root, "switch", "-q", "-C", "nhanh", "main");
      write(root, files);
      commit(root);
      return run(root, ["--pr", "main"], title === null ? {} : { PR_TITLE: title });
    };
    const code = { "app/catalog/domain/version.py": "x = 1\n" };
    const change = "openspec/changes/uc-04-nop-goi";

    assert.equal((await pr({ ...code, [`${change}/tasks.md`]: "- [x] 1.1\n", [`${change}/design.md`]: "d\n" })).code, 0);
    assert.equal((await pr({ "specs/glossary.md": "từ mới\n", "scripts/x.mjs": "1\n", ".github/a.yml": "a\n" }, "spec(UC-04): x")).code, 0);
    for (const path of ["specs/glossary.md", `${change}/proposal.md`, `${change}/specs/catalog/spec.md`, "openspec/specs/catalog/spec.md"]) {
      const r = await pr({ ...code, [path]: "đổi\n" });
      assert.equal(r.code, 1, path);
      assert.ok(r.out.includes(path), r.out);
    }

    assert.equal((await pr(code, "chore: nâng thư viện")).code, 0);
    assert.equal((await pr(code, "feat: nộp gói")).code, 1);
    assert.equal((await pr(code, "fix(api): lỗi")).code, 1);
    assert.match((await pr(code, null)).out, /CHƯA KIỂM tiêu đề/);
  });

  test("--pr: base không tồn tại thì báo lỗi, không coi là đạt", async (t) => {
    const root = repo(t);
    commit(root);
    assert.notEqual((await run(root, ["--pr", "khong-co"], { PR_TITLE: "chore: x" })).code, 0);
  });
});
