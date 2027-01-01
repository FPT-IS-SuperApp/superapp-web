# Màn hình CMS: <tên>

| | |
|---|---|
| Code | `features/<tên>/` |
| Spec | UC-.., FR-.. |
| Vai trò mở được | |
| Trạng thái | nháp, đã duyệt |
| Người viết, người duyệt | |

## 1. Việc của màn hình

Ai vào đây để làm xong việc gì. Không quá ba dòng. Thiết kế hình ở đâu thì dẫn link.

## 2. Dữ liệu và lời gọi API

Dẫn `operationId` trong `openapi.yaml` của backend. Thiếu endpoint thì mở change ở backend, không tự ghép từ nhiều endpoint.

| Lúc nào | operationId | Dùng để hiện gì |
|---|---|---|

## 3. Thành phần

| Thành phần | Nhận gì | Giữ trạng thái gì |
|---|---|---|

## 4. Các trạng thái của màn hình

| Trạng thái | Người dùng thấy gì | Làm gì được tiếp |
|---|---|---|
| Đang tải | | |
| Trống | | |
| Có dữ liệu | | |
| Lỗi mạng, lỗi máy chủ | | |
| Không đủ quyền (403), hết phiên (401) | | |
| Trang đã cũ, người khác vừa đổi (FR-3.17) | | |

## 5. Thao tác

| Nút | Hiện với ai, khi nào | operationId | Hỏi lại trước khi làm? | Lỗi thì giữ gì trên form |
|---|---|---|---|---|

Ẩn nút chỉ để dễ dùng. Việc chặn thật ở API.

## 6. Dữ liệu không tin được

Chuỗi nào do gói mini-app hoặc AI đưa vào, hiện ở đâu. Mọi chuỗi này hiện dạng văn bản.

## 7. Bàn phím và trình đọc màn hình

Thứ tự Tab, chỗ đặt con trỏ sau khi mở và đóng hộp thoại, chữ thay cho màu và biểu tượng.

## 8. Kiểm thử

Phần nào kiểm bằng component test, phần nào phải mở trình duyệt. AC và test đối chiếu bằng `check-trace`, không lập bảng ở đây.
