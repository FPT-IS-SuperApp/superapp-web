# superapp-web

Repo này sẽ gồm CMS React (`cms`), SDK TypeScript cho mini-app (`sdk`) và mini-app mẫu. Hiện chưa có code, khung repo nằm trong change `demo-local`.
Cần clone `superapp-backend` cạnh repo này, vì bản gốc nghiệp vụ nằm ở đó. Không thấy `../superapp-backend/specs/` thì dừng và báo người dùng, đừng đoán luật nghiệp vụ.

## Đọc gì khi nào

- Trước khi viết proposal hoặc đổi hành vi: đọc UC liên quan trong `../superapp-backend/specs/use-cases/`, R trong `../superapp-backend/specs/business-requirements/`, và luật trong `../superapp-backend/specs/entities/<context>.md`.
- Chưa biết story thuộc UC nào: tìm mã story trong frontmatter, `rg "S21\b" ../superapp-backend/specs/use-cases`. Trường `repos` của UC không có repo này thì dừng và báo người giao.
- Gặp mã QD, CH, RR, hoặc định chọn khác với cách đang làm: tìm trong `../superapp-backend/docs/decisions.md` và `../superapp-backend/docs/adr/README.md`.
- Gặp `[MÂU THUẪN: MT-n]` trong spec: hỏi người dùng, không tự chọn một bên. Bảng gom ở cuối `../superapp-backend/docs/decisions.md`.
- Đặt tên trong code hoặc trên màn hình: theo `../superapp-backend/specs/glossary.md`.
- Mở nhánh, mở PR, hoặc không chắc ai duyệt: đọc `../superapp-backend/docs/workflow.md`.
- Đưa bản mới lên, hoặc quay lại bản cũ: đọc `../superapp-backend/docs/shipping.md`.
- Cài máy từ đầu: đọc `../superapp-backend/docs/onboarding.md`.
- Thiết kế màn hình CMS, hàm SDK: xem hình ở `docs/diagrams.md`, lấy mẫu theo bảng ở `docs/README.md`.
- Vẽ hoặc sửa sơ đồ, kể cả trong `design.md`: đọc `../superapp-backend/specs/diagrams/README.md`. Chỉ dùng Mermaid trong `.md`.
- Viết báo cáo review, pentest, hiệu năng, đối chiếu spec: file HTML trong `docs/audit-report/`, đọc `README.md` ở đó.
- Gọi API: đọc `../superapp-backend/openapi/openapi.yaml`. Thiếu endpoint hoặc trường thì mở change ở backend, không tự đặt ra.
- Ẩn hoặc hiện nút theo vai trò: đọc `../superapp-backend/specs/actors-and-permissions.md`.
- Đóng gói mini-app hoặc sửa manifest: đọc `../superapp-backend/specs/mini-app-package.md`.
- Hiện báo cáo quét: đọc `../superapp-backend/specs/finding-codes.md`.
- Sửa SDK hoặc JS bridge: đọc mục 3 trong `openspec/changes/demo-local/design.md`.

## Kiến trúc và chỗ đặt code

Cây thư mục đề xuất nằm ở `openspec/changes/demo-local/design.md`, đang chờ Phúc chốt: `apps/cms`, `packages/sdk`, `miniapps/reimbursement`. Chưa chốt thì không tự dựng khung.

[MÂU THUẪN: MT-17. QD-64 đã chốt để mini-app mẫu ở repo thứ tư, còn `demo-local` đặt ở `miniapps/reimbursement` trong repo này.]

- Luật nghiệp vụ nằm ở API. Web chỉ dùng port ở rìa: gọi API, bridge, lưu trên máy. Component không gọi thẳng `fetch`, `window.SuperAppBridge` hay `sessionStorage`.
- CMS chia theo `features/`, mỗi màn hình một thư mục, giữ giao diện và lời gọi API của chính nó.
- Kiểu TypeScript của API sinh từ `openapi.yaml` của backend và được commit. Không viết tay, không sửa file sinh ra.
- CMS ẩn nút theo vai trò để dễ dùng, việc chặn thật ở API. Test ẩn nút không thay được test phân quyền ở backend.
- Màn hình duyệt lấy dữ liệu đã gom sẵn từ API, CMS không tự ghép từ nhiều endpoint.
- Mã nguồn trong gói và mọi chuỗi do gói hoặc AI đưa vào (tên, mô tả, lý do xin quyền, báo cáo) hiển thị dạng văn bản. Không dùng `dangerouslySetInnerHTML`, `innerHTML`, hoặc Markdown cho phép HTML.
- Mini-app chỉ chạy mã trong gói: không script viết thẳng trong HTML, không `eval`, không nạp script từ ngoài, dùng đường dẫn tương đối.
- SDK không có hàm nào trả token của app chủ cho mini-app (QD-62).

### JS bridge

Giao thức có bản gốc ở repo này. Đổi tên hàm, tham số, mã lỗi hoặc mẫu thông điệp là đụng `superapp-mobile`: mở change cùng tên ở cả hai repo. Thông điệp không mang mã mini-app, vì app chủ không tin mã do JavaScript khai.

### Skill giao diện

| Việc | Skill |
|---|---|
| Chọn hướng, dựng màn hình mới | `design-taste-frontend` (taste). CMS là công cụ làm việc, chọn loại `dashboard` |
| Soát và sửa màn hình đã có | `impeccable` |

- `PRODUCT.md` và `DESIGN.md` chưa có, tạo sau khi YC-07 xong. Skill nhắc tạo thì bỏ qua và nói với người dùng.
- Không chạy `impeccable hooks on`. Không sửa file trong hai thư mục skill này, lần cập nhật sau sẽ ghi đè.

## Đường đi của một thay đổi

| Loại việc | Spec PR và change | Tiêu đề code PR |
|---|---|---|
| Hành vi mới hoặc đổi | Có. Nhánh `spec/UC-xx-<tên>`, rồi `feat/UC-xx-<tên>` từ `main` sau khi spec PR đã gộp | `feat(UC-04): ...` |
| Sửa bug cho đúng spec đang có | Không. Test tái hiện bug, tên test ghi mã AC | `fix(UC-04): ...` |
| Refactor, công cụ, tài liệu, bug kỹ thuật không thuộc UC nào | Không | `refactor: ...`, `chore: ...`, `docs: ...` |
| Sửa gấp có đổi hành vi | Code trước, gắn nhãn `needs-spec`, spec PR trong 24 giờ | `fix(UC-04): ...` |

- Tạo change bằng `/openspec-propose`, làm bằng `/openspec-apply-change`, xong thì `/openspec-archive-change` (Codex: `$openspec-...`). Tên change viết thường, không dấu: `uc-04-nop-goi-zip`.
- Code PR chỉ sửa `tasks.md` và `design.md` trong thư mục change. Cần đổi spec thì dừng, mở spec PR.
- Mỗi AC có ít nhất một test. AC không có test thì `tasks.md` ghi `Không test AC-04.3: <lý do>`.
- Nội dung AC chỉ viết đầy đủ ở UC. Nơi khác dẫn mã.

## Test

- Một file cho mỗi UC: `<gói>/tests/use-cases/<context>/uc-04-nop-goi.test.ts`. `<context>` lấy từ frontmatter của UC.
- Tên test có mã AC: `describe("UC-04 Nộp gói")`, `it("AC-04.3 ...")`.
- Test kỹ thuật không thuộc UC nào vẫn nằm trong `<gói>/tests/`, ngoài `use-cases/`. `check-trace.mjs` chỉ tìm mã AC trong thư mục `tests/`, nên test đặt cạnh component không được tính.
- Không tạo file test rỗng.

## Kiểm tra trước khi báo xong

```powershell
# eslint, tsc, vitest: có sau change demo-local việc 1.1, 1.2. Lúc đó ghi lệnh thật vào đây.
npx -y @fission-ai/openspec@2.5.0 validate --all --strict
node scripts/check-trace.mjs
node --test scripts/*.test.mjs
```

Code PR có change thì thêm `node scripts/check-trace.mjs --change <tên>`. Trước khi mở PR, chạy skill `review-pr`.

- CI của repo này không có `specs/`, nên mã chỉ được đối chiếu đủ khi chạy trên máy có `../superapp-backend`. Thấy "CHƯA KIỂM được mã" thì chưa xong.
- `scripts/check-trace.mjs`, `.github/workflows/spec-check.yml`, `.agents/roles/`, `openspec/schemas/superapp/`, `docs/audit-report/_template.html`, skill `review-pr` và `ship-sprint` có bản gốc ở `superapp-backend`. Sửa ở đó rồi chép sang.

## graphify

Cần hiểu quan hệ giữa nhiều file thì chạy `graphify query "<câu hỏi>"` trước khi đọc từng file. Đồ thị cũ thì chạy `graphify update .`. Máy không có lệnh `graphify` thì tìm bằng cách thường.

## Ranh giới

- Mọi biến `VITE_*` nằm trong bundle mà ai cũng đọc được: không đặt bí mật vào đó. Không commit `.env`, token, số điện thoại hay email thật, kể cả trong test và dữ liệu mẫu.
- Hỏi người dùng trước khi: push, mở hoặc gộp PR, gắn tag, tạo GitHub Release, triển khai, thêm thư viện mới.
- Sửa `openspec/specs/` chỉ qua `/openspec-archive-change`.
