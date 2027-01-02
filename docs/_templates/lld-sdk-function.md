# Hàm SDK: `<nhóm>.<tên>`

| | |
|---|---|
| Spec | UC-.., FR-2... |
| Change cùng tên ở `superapp-mobile` | |
| Phiên bản giao thức | |
| Trạng thái | nháp, đã duyệt |
| Người viết, người duyệt | web: , mobile: |

Repo này giữ bản gốc giao thức bridge. Thêm hoặc đổi hàm thì người làm mobile phải duyệt.

## 1. Đội phát triển dùng để làm gì

Một câu, rồi một ví dụ gọi hàm bằng TypeScript.

## 2. Kiểu dữ liệu

| Tham số | Kiểu | Bắt buộc | Giới hạn |
|---|---|---|---|

| Trả về | Kiểu | Ghi chú |
|---|---|---|

## 3. Quyền

Tên quyền trong manifest, có hiện hộp hỏi không, có cần quyền của Android không.

## 4. Thông điệp qua bridge

Một ví dụ gửi, một ví dụ trả thành công. Dùng đúng khung chung của giao thức, không thêm trường ở lớp ngoài. Không gửi mã mini-app.

## 5. Mã lỗi

Chỉ ghi mã riêng của hàm này. Mã chung dẫn bảng của giao thức.

| Mã | Khi nào | Đội phát triển nên làm gì |
|---|---|---|

## 6. Tương thích

- App chủ cũ chưa có hàm này: trả `unsupported_method`. Mini-app cần hàm này thì đặt `minHostVersion` bao nhiêu?
- Có đổi hàm đang dùng không? Có thì mini-app đã phát hành còn chạy được không?

## 7. Dữ liệu nhạy cảm

Trả ra dữ liệu cá nhân nào. Không hàm nào trả token của app chủ (QD-62).

## 8. Kiểm thử

Phần kiểm với bridge giả, phần phải thử trên máy Android thật cùng mobile.
