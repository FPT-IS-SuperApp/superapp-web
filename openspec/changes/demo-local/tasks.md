# Tasks

Chưa bắt đầu việc nào cho tới khi Phúc chốt các giả định trong `proposal.md`.

## 1. Khung repo

- [ ] 1.1 Tạo npm workspaces với ba gói `cms`, `sdk`, `reimbursement`; `npm ci` chạy được từ máy sạch
- [ ] 1.2 Đặt `eslint`, `tsc`, `vitest` ở gốc; ba lệnh chạy đạt trên khung trống
- [ ] 1.3 Sinh kiểu TypeScript từ `openapi.yaml` của backend; `tsc` đạt khi CMS dùng các kiểu này

## 2. SDK và mini-app

- [ ] 2.1 Viết SDK theo giao thức trong `design.md`; test đủ kịch bản của spec `sdk-bridge`
- [ ] 2.2 Viết tài liệu SDK ngắn, có ví dụ gọi và ví dụ xử lý khi bị từ chối; chạy thử đúng ví dụ đó
- [ ] 2.3 Viết mini-app Hoàn ứng; test kiểm dữ liệu nhập và trường hợp bị từ chối quyền
- [ ] 2.4 Viết `npm run pack`; worker của backend nhận gói tạo ra là hợp lệ
- [ ] 2.5 Tạo thêm một gói cố ý sai số phiên bản để trình bày bước "Không hợp lệ"; worker báo đúng lỗi

## 3. CMS

- [ ] 3.1 Làm trang đăng nhập và khung theo vai trò; test đủ kịch bản của spec `cms-auth`
- [ ] 3.2 Làm đăng ký, tải gói, danh sách và chi tiết phiên bản; test đủ kịch bản của spec `cms-mini-apps`
- [ ] 3.3 Làm màn hình duyệt; test đủ kịch bản của spec `cms-review`
- [ ] 3.4 Làm hộp phát hành và thu hồi; test đủ kịch bản của spec `cms-release`

## 4. Kiểm tra chung

- [ ] 4.1 Chạy Playwright qua CMS với backend thật: nộp gói sai, nộp gói đúng, duyệt, phát hành, thu hồi
- [ ] 4.2 `eslint`, `tsc` và `vitest` đều đạt; `README.md` có đúng các lệnh đã chạy
