# docs: thiết kế của web

Nghiệp vụ gốc ở `../superapp-backend/specs/`. Thư mục này chỉ giữ phần riêng của CMS, SDK và mini-app mẫu.

| Cần viết | Mẫu | Đặt ở |
|---|---|---|
| Thay đổi (proposal, spec, design, tasks) | `openspec/schemas/superapp/templates/`, skill `/openspec-propose` tự dùng | `openspec/changes/<tên>/` |
| Thiết kế một màn hình CMS | [màn hình](_templates/lld-cms-screen.md) | `docs/architecture/cms-<tên>.md` |
| Thiết kế một hàm SDK | [hàm SDK](_templates/lld-sdk-function.md) | `docs/architecture/sdk-<tên>.md` |
| Sơ đồ | `../superapp-backend/specs/diagrams/_template.md` | [diagrams.md](diagrams.md), hoặc ngay trong file dùng nó |
| Báo cáo review, pentest, hiệu năng, đối chiếu spec | [HTML](audit-report/_template.html) | [audit-report/](audit-report/README.md) |
| R, UC, AC, entity, ADR, kiến trúc hệ thống, chiến lược kiểm thử | Bảng ở `../superapp-backend/docs/README.md` | `superapp-backend` |

Chưa có nội dung thật thì không tạo file. Một thay đổi lẻ thì `design.md` của change là đủ. Mục nào của mẫu không dùng tới thì xoá.
