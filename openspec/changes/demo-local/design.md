# Thiết kế: demo local, phần web

## Context

Repo mới có CMS chạy dữ liệu giả ở `apps/cms`. SDK và bản gốc giao thức JS bridge nằm ở repo này. Ba mini-app nằm ở `superapp-miniapps` (QD-106).

## Goals / Non-Goals

**Goals**

- CMS chạy bằng một lệnh, nối vào API ở `localhost:8000`.
- Giao thức bridge đủ rõ để phần mobile làm song song.
- Một lệnh tạo ra gói `.zip` nộp được ngay.

**Non-Goals**

- Dựng hệ thiết kế đầy đủ. CMS dùng màu và chữ trong `design-system.md`.

## Decisions

### 1. Cấu trúc thư mục

| Thư mục | Nội dung |
| --- | --- |
| `apps/cms` | CMS, React, TypeScript, Vite |
| `packages/sdk` | SDK và kiểu dữ liệu của bridge |

Dùng pnpm workspaces (QD-109), không thêm công cụ quản lý monorepo.

Mini-app Hoàn ứng nằm ở `apps/reimbursement` trong repo `superapp-miniapps`. Repo đó cài SDK từ file do `pnpm pack` tạo ra, chưa đưa SDK lên npm.

### 2. CMS gọi API

Vite chuyển tiếp `/api` sang `http://localhost:8000`, nên backend không phải mở CORS. Kiểu TypeScript sinh từ `openapi/openapi.yaml` của backend và được commit, để CMS báo lỗi khi biên dịch nếu API đổi.

Token giữ trong `sessionStorage`. Đóng tab là mất phiên, đủ dùng cho demo. Nhờ vậy mở hai tab với hai vai trò khác nhau được.

### 3. Giao thức JS bridge, phiên bản 1

App chủ đưa vào trang một đối tượng `window.SuperAppBridge` có `postMessage(text)` và sự kiện `message`. Mỗi thông điệp là một chuỗi JSON.

Mini-app gửi:

    { "v": 1, "id": "<mã lời gọi>", "method": "user.getProfile", "params": {} }

App chủ trả lời thành công:

    { "v": 1, "id": "<mã lời gọi>", "ok": true, "result": { "id": "...", "displayName": "An", "groups": ["Kinh doanh"] } }

App chủ trả lỗi:

    { "v": 1, "id": "<mã lời gọi>", "ok": false, "error": { "code": "permission_denied", "message": "..." } }

| Mã lỗi | Khi nào | Nguồn |
| --- | --- | --- |
| `permission_not_declared` | Quyền không có trong phiên bản đang chạy | FR-2.2 |
| `permission_denied` | Người dùng đã từ chối | FR-2.14 |
| `permission_no_choice` | Người dùng đóng hộp hỏi mà không chọn | FR-2.13 |
| `consent_not_saved` | Đồng ý nhưng không lưu được lên máy chủ | FR-2.18 |
| `not_foreground` | App đang ở nền | FR-2.21 |
| `unsupported_method` | App chủ không có hàm này | Đề xuất |
| `invalid_request` | Thông điệp sai mẫu | Đề xuất |
| `host_unavailable` | Mini-app không chạy trong app chủ. SDK tự trả, không qua bridge | Đề xuất |

App chủ tự biết mini-app nào đang gọi, nên thông điệp không có mã mini-app. SDK không đặt giới hạn thời gian chờ, vì người dùng có thể đang đọc hộp hỏi quyền.

### 4. Mini-app Hoàn ứng

Viết bằng TypeScript, không dùng framework. App chủ chặn mã ngoài gói và mã tạo từ chuỗi, nên bản build không có script viết thẳng trong HTML, không dùng `eval` và dùng đường dẫn tương đối.

Mã là `vn.fpt.demo.reimbursement`, tên là "Hoàn ứng chi phí", khai quyền `user.profile` với lý do "Ghi tên người gửi đơn" và không khai domain nào.

Lệnh `pnpm run pack` build, chép `manifest.json` vào gốc rồi nén thành `.zip`. Lệnh kiểm manifest theo schema của backend trước khi nén.

## Risks / Trade-offs

- Người xem tưởng đơn đã được gửi đi: màn hình mini-app ghi rõ "Bản demo, đơn chỉ lưu trên máy này".
- Người xem tưởng hệ thống không có mật khẩu: trang đăng nhập ghi rõ "Đăng nhập tạm cho bản demo".
- Đơn lưu trên máy mất khi An đăng xuất, vì app xoá dữ liệu mini-app theo FR-1.17: khi trình bày, không đăng xuất An giữa chừng.

## Open Questions

Không còn. GD-8 đã chốt: demo không gửi đơn lên máy chủ (QD-107).
