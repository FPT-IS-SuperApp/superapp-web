// Bản gốc: superapp-backend/scripts/check-trace.mjs. Sửa ở đó rồi chép sang superapp-web và superapp-mobile.
// Kiểm mã R, UC, FR, AC nối được từ specs/ tới openspec/ và test. Luật: docs/workflow.md của superapp-backend.
//   node scripts/check-trace.mjs                 kiểm cả repo
//   node scripts/check-trace.mjs --change <tên>  mỗi AC của change có test, hoặc có lý do không test
//   node scripts/check-trace.mjs --pr <base>     code và spec không đi chung một PR (tiêu đề đọc từ PR_TITLE)
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const errors = [];
const warnings = [];

// NFC: cùng một chữ tiếng Việt có thể được lưu bằng hai chuỗi byte khác nhau.
const read = (path) => readFileSync(path, "utf8").normalize("NFC").replaceAll("\r\n", "\n");
const git = (...args) => execFileSync("git", ["-c", "core.quotePath=false", ...args], { encoding: "utf8" }).split("\n").filter(Boolean);
const repoFiles = () => git("ls-files", "-co", "--exclude-standard").filter((path) => existsSync(path));

const isTest = (path) => /(^|\/)(tests?|__tests__)\//.test(path);
const isDelta = (path) => /^openspec\/changes\/(?!archive\/).+\/specs\/.+\.md$/.test(path);
const isCode = (path) =>
  !/^(specs|docs|openspec|scripts)\//.test(path) && !path.endsWith(".md") && !/(^|\/)\./.test(path);

// "ac_04_3" trong tên hàm Python và "AC-04.3" là cùng một mã.
const acIds = (text) => [...text.matchAll(/(?<![a-z0-9])ac[-_](\d+)[._](\d+)(?!\d)/gi)].map((m) => `AC-${m[1]}.${m[2]}`);

function idsIn(text) {
  const rest = [...text.matchAll(/(?<![\w-])(FR-\d+\.\d+|UC-\d+|R\d{1,2})(?![\w])/g)].map((m) => m[1]);
  return [...rest, ...acIds(text)];
}

function findSpecs() {
  const candidates = [process.env.SUPERAPP_SPECS, "specs", "../superapp-backend/specs"];
  return candidates.find((path) => path && existsSync(path));
}

/** Đọc mọi định nghĩa: R và UC ở frontmatter, FR và AC ở cột đầu của bảng. */
function loadSpecs(dir) {
  const files = readdirSync(dir, { recursive: true })
    .map((path) => path.replaceAll("\\", "/"))
    .filter((path) => path.endsWith(".md") && !path.split("/").some((part) => part.startsWith("_")));
  const defined = new Map();
  const define = (id, path) => defined.set(id, [...(defined.get(id) ?? []), path]);
  const useCases = [];

  for (const path of files) {
    const [, folder] = path.match(/^(business-requirements|use-cases)\//) ?? [];
    if (!folder) continue;
    const text = read(`${dir}/${path}`);
    const header = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
    const field = (name) => header.match(new RegExp(`^${name}:[ \\t]*(.*)$`, "m"))?.[1].trim() ?? "";
    if (!field("id")) continue;
    define(field("id"), path);
    const rows = [...text.matchAll(folder === "use-cases" ? /^\|\s*(AC-\d+\.\d+)\s*\|/gm : /^\|\s*(FR-\d+\.\d+)\s*\|/gm)];
    for (const row of rows) define(row[1], path);
    if (folder === "use-cases") {
      useCases.push({ id: field("id"), context: field("context"), hasR: /R\d/.test(field("requirements")), hasAc: rows.length > 0 });
    }
  }

  const readme = `${dir}/README.md`;
  const retired = new Set(existsSync(readme) ? idsIn(read(readme).match(/^Mã đã bỏ:.*$/m)?.[0] ?? "") : []);
  const isKnown = (id) => defined.has(id) || retired.has(id) || retired.has(id.replace(/^AC-(\d+)\..*/, "UC-$1"));
  return { files, defined, useCases, isKnown };
}

function checkRepo() {
  const files = repoFiles();
  const dir = findSpecs();

  if (!dir) {
    console.log("CHƯA KIỂM được mã, không tìm thấy specs/. Clone superapp-backend cạnh repo này, hoặc đặt SUPERAPP_SPECS.");
  } else {
    const specs = loadSpecs(dir);
    const citing = files.filter((path) => path.startsWith("openspec/") || isTest(path));
    if (resolve(dir) === resolve("specs")) {
      citing.push(...specs.files.map((path) => `specs/${path}`));
      for (const [id, paths] of specs.defined) {
        if (paths.length > 1) errors.push(`${id} được định nghĩa ${paths.length} lần: ${paths.join(", ")}`);
      }
      for (const uc of specs.useCases) {
        if (!uc.hasR) errors.push(`${uc.id} không có R trong "requirements"`);
        if (!uc.hasAc) errors.push(`${uc.id} không có AC nào`);
        if (!existsSync(`specs/entities/${uc.context}.md`)) errors.push(`${uc.id}: context "${uc.context}" không có file specs/entities/${uc.context}.md`);
      }
    }
    for (const path of citing) {
      read(path).split("\n").forEach((line, i) => {
        for (const id of new Set(idsIn(line))) {
          if (!specs.isKnown(id)) errors.push(`${path}:${i + 1} dẫn ${id}, mã này không có định nghĩa trong specs/`);
        }
      });
    }
  }

  const lines = ["AGENTS.md", "CLAUDE.md"].filter((path) => existsSync(path)).map((path) => read(path).trimEnd().split("\n").length);
  const total = lines.reduce((a, b) => a + b, 0);
  if (total > 200) errors.push(`AGENTS.md cộng CLAUDE.md có ${total} dòng, tối đa 200`);

  for (const skill of ["review-pr", "ship-sprint"]) {
    const [a, b] = [".agents", ".claude"].map((root) => `${root}/skills/${skill}/SKILL.md`).map((path) => (existsSync(path) ? read(path) : null));
    if (a !== b) errors.push(`SKILL.md của ${skill} ở .agents và .claude khác nhau`);
  }
  for (const path of files.filter((path) => /^\.agents\/roles\/[^/]+\.md$/.test(path))) {
    const role = path.slice(".agents/roles/".length, -".md".length);
    for (const shell of [`.claude/agents/${role}.md`, `.codex/agents/${role.replaceAll("-", "_")}.toml`]) {
      if (!existsSync(shell)) errors.push(`Vai ${role} thiếu ${shell}`);
    }
  }

  for (const path of files.filter((path) => isDelta(path) || /^openspec\/specs\/.+\.md$/.test(path))) {
    // Archive chép nguyên chú thích của mẫu vào spec chính thức, và bỏ phần Purpose có chú thích mà không báo lỗi.
    if (read(path).includes("<!--")) errors.push(`${path} còn chú thích <!-- --> của mẫu, xoá trước khi archive`);
    read(path).split("\n").forEach((line, i) => {
      if (line.startsWith("#### Scenario:") && !acIds(line).length && !line.includes("(chưa có AC)")) {
        warnings.push(`${path}:${i + 1} kịch bản chưa ghi mã AC hoặc "(chưa có AC)"`);
      }
    });
  }
}

function checkChange(name) {
  const root = `openspec/changes/${name}`;
  if (!name || !existsSync(root)) return errors.push(`Không có change "${name}" trong openspec/changes/`);
  const files = repoFiles();
  const wanted = new Set(files.filter((path) => isDelta(path) && path.startsWith(`${root}/`)).flatMap((path) => acIds(read(path))));
  const tested = new Set(files.filter(isTest).flatMap((path) => acIds(read(path))));
  const tasks = existsSync(`${root}/tasks.md`) ? read(`${root}/tasks.md`) : "";
  const waived = new Set([...tasks.matchAll(/Không test (AC-\d+\.\d+):[ \t]*\S/g)].map((m) => m[1]));
  for (const id of wanted) {
    if (!tested.has(id) && !waived.has(id)) errors.push(`${id} chưa có test, và ${root}/tasks.md chưa có dòng "Không test ${id}: <lý do>"`);
  }
  console.log(`${name}: ${wanted.size} AC trong spec delta`);
}

function checkPr(base) {
  if (!base) return errors.push("Thiếu base, ví dụ: --pr origin/main");
  const changed = git("diff", "--name-only", "--no-renames", `${base}...HEAD`);
  if (changed.some(isCode)) {
    const specs = changed.filter((path) => /^(specs|openspec\/specs)\//.test(path) || isDelta(path) || /^openspec\/changes\/.+\/proposal\.md$/.test(path));
    for (const path of specs) errors.push(`PR có code nên không được đổi ${path}. Tách sang spec PR`);
  }
  const title = process.env.PR_TITLE;
  if (title === undefined) console.log("CHƯA KIỂM tiêu đề, biến PR_TITLE chưa đặt");
  else if (/^(feat|fix)\b/i.test(title) && !/UC-\d+/.test(title)) errors.push(`Tiêu đề PR thiếu mã UC, ví dụ "feat(UC-04): ...": ${title}`);
}

const [mode, value] = process.argv.slice(2);
if (mode === undefined) checkRepo();
else if (mode === "--change") checkChange(value);
else if (mode === "--pr") checkPr(value);
else errors.push(`Không hiểu tham số ${mode}`);

for (const text of warnings) console.log(`CẢNH BÁO ${text}`);
for (const text of errors) console.log(`LỖI ${text}`);
console.log(`check-trace: ${errors.length} lỗi, ${warnings.length} cảnh báo`);
process.exitCode = errors.length ? 1 : 0;
