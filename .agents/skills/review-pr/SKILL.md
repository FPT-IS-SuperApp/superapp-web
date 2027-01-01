---
name: review-pr
description: Soát một pull request của Super App theo luật review của nhóm. Dùng khi được nhờ review PR, soát spec PR, soát code PR, hoặc tự kiểm nhánh trước khi mở PR.
---

# Soát PR

Đầu vào: số PR, hoặc không có gì thì soát nhánh hiện tại so với `origin/main`. Skill này chỉ đọc và báo. Chỉ gửi bình luận lên GitHub khi người dùng yêu cầu.

`<be>` là thư mục `superapp-backend`: chính repo này nếu có `specs/`, nếu không thì `../superapp-backend`. Năm luật review nằm ở `<be>/docs/workflow.md`, mục "Luật review".

## 1. Lấy thông tin PR

```
gh pr view <số> --json title,baseRefName,headRefName,labels,body,url
git fetch origin
```

Cần đứng ở nhánh của PR. Working tree sạch thì chạy `gh pr checkout <số>`. Có thay đổi chưa commit thì dừng và hỏi người dùng.

Base là `origin/<baseRefName>`. Liệt kê file: `git diff --name-only <base>...HEAD`.

## 2. Xác định loại

| Loại | Dấu hiệu | Gọi vai |
|---|---|---|
| code | Có file code theo định nghĩa của `scripts/check-trace.mjs` | `code-reviewer` |
| archive | Không có code, có file mới trong `openspec/changes/archive/` | Không gọi, chỉ chạy lệnh kiểm |
| spec | Không có code, đổi `specs/` hoặc `openspec/changes/` | `spec-reviewer` |
| khác | Chỉ có `docs/`, cấu hình, công cụ | Không gọi, chỉ chạy lệnh kiểm |

Loại nào cũng vậy: diff đụng một dòng trong bảng "Vùng nhạy cảm" của `.agents/roles/security-reviewer.md` thì gọi thêm `security-reviewer`. Ví dụ: spec PR đổi phân quyền, PR chỉ sửa `.github/` hoặc `.railway/`.

## 3. Chạy lệnh kiểm

```
npx -y @fission-ai/openspec@2.5.0 validate --all --strict
node scripts/check-trace.mjs
node scripts/check-trace.mjs --pr <base>
node scripts/check-trace.mjs --change <tên change>
```

Đặt biến môi trường `PR_TITLE` bằng tiêu đề PR trước lệnh `--pr` (PowerShell: `$env:PR_TITLE = "feat(UC-04): ..."`). Lệnh `--change` chỉ chạy cho code PR có change. Ở web và mobile, CI không có `specs/`, nên lần chạy này là lần duy nhất mã được đối chiếu đủ: thấy dòng "CHƯA KIỂM được mã" thì ghi vào kết luận.

Code PR thì chạy thêm các lệnh ở mục kiểm tra trong `AGENTS.md`.

## 4. Gọi vai

Gọi mỗi vai ở bước 2 như một sub-agent riêng (Claude Code: `spec-reviewer`; Codex: `spec_reviewer`). Chỉ đưa: loại PR, base, tên change, mã UC. Không đưa ý kiến của bạn.

Không tìm thấy vai thì tự đọc `.agents/roles/<vai>.md` và làm theo, rồi ghi "soát trong cùng context, không độc lập" vào kết luận. Với Codex, vai không hiện thường vì dự án chưa được đánh dấu tin cậy.

Mở lại từng vị trí mà vai báo lỗi. Lỗi không có thật thì bỏ và ghi lý do.

## 5. Trả kết quả

1. Một dòng kết luận: đạt hoặc chưa đạt, loại PR, số lỗi chặn và nặng.
2. Bảng AC sang test, chỉ với code PR: AC, file và tên test, có kiểm phần Then không.
3. Bảng lỗi có vị trí `file:dòng`, nặng trước.
4. Bảng năm luật review: đạt, chưa đạt, không áp dụng, hoặc chưa kiểm được kèm lý do. Đủ năm dòng.
5. Lệnh nào chưa chạy được và vì sao.

Còn lỗi chặn hoặc nặng thì kết luận là chưa đạt. Người duyệt PR vẫn là người, kết quả này chỉ để họ đọc nhanh hơn.
