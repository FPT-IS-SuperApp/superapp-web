# Demo chạy local: CMS, SDK và mini-app Hoàn ứng

## Why

Buổi họp thứ Tư 06/01/2027 cần một luồng chạy thật. Repo này hiện mới có README. Change này thêm phần người xem nhìn thấy nhiều nhất: CMS để nộp, duyệt, phát hành, thu hồi, cùng một mini-app thật chạy trong app Android.

## What Changes

- Thêm CMS React với đăng nhập mẫu, đăng ký mini-app, tải gói, duyệt, phát hành và thu hồi.
- Thêm SDK TypeScript với một hàm lấy thông tin người dùng, và bản gốc của giao thức JS bridge.
- Thêm mini-app Hoàn ứng bản rút gọn và lệnh đóng gói thành `.zip`.

## Giả định đã chốt

Bảng đầy đủ GD-1 đến GD-7 nằm ở change `demo-local` trong `superapp-backend`. Repo này phụ thuộc GD-1, GD-2 và GD-5, thêm một giả định riêng. Phúc đã chốt tất cả (QD-107):

| Mã | Giả định | Lệch so với tài liệu |
| --- | --- | --- |
| GD-8 | Mini-app Hoàn ứng chỉ lưu đơn trên máy người dùng, chưa gửi cho ai và chưa chụp hoá đơn. | FR-9.1, FR-2.5 |

## Không làm trong change này

- Nối API cho màn hình xem báo cáo AI, mã nguồn, so quyền với bản trước, xử lý phát hiện (FR-7.2, FR-7.8 đến FR-7.18).
- Nối API cho màn hình nhóm, đội, vai trò, nhật ký và thống kê.
- Hai nhóm màn hình trên vẫn hiện với dữ liệu giả (QD-110).
- Ẩn màn hình CMS theo vai trò, làm sau demo (QD-110).
- Gỡ phát hành, quay lại bản cũ, rút gói.
- Hàm camera, thông báo và token danh tính trong SDK.
- Mini-app Nghỉ phép và Duyệt đơn. Hai mini-app này vẫn thuộc phạm vi dự án.

## Capabilities

### New Capabilities

- `cms-auth`: chọn tài khoản mẫu và vào sẵn bằng quản trị viên.
- `cms-mini-apps`: đăng ký mini-app, tải gói, xem phiên bản.
- `cms-review`: danh sách chờ duyệt và quyết định.
- `cms-release`: phát hành cho nhóm và thu hồi.
- `sdk-bridge`: hàm SDK và giao thức gọi app chủ.
- `mini-app-reimbursement`: mini-app Hoàn ứng bản demo.

### Modified Capabilities

Không có.

## Impact

- Mini-app Hoàn ứng và lệnh đóng gói viết ở repo `superapp-miniapps` (QD-106).
- Phụ thuộc hợp đồng API trong `design.md` của change `demo-local` ở `superapp-backend`.
- `superapp-mobile` làm theo giao thức bridge viết ở `design.md` của change này.
