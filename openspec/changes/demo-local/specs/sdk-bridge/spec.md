# Spec Delta

## Purpose

Cho mini-app một cách duy nhất để gọi tính năng của app chủ, với mã lỗi rõ ràng và không lộ token đăng nhập.

## ADDED Requirements

### Requirement: Lấy thông tin người dùng
SDK MUST có hàm lấy thông tin người dùng, trả mã, tên hiển thị và nhóm. Kết quả không chứa token đăng nhập (FR-2.4, SEC-6).

#### Scenario: Người dùng đồng ý (AC-03.3)
- **WHEN** mini-app gọi hàm và An đồng ý
- **THEN** mini-app nhận mã, tên hiển thị và nhóm của An, không có token

### Requirement: Trả lỗi có mã
Khi app chủ từ chối lời gọi, SDK MUST trả lỗi có mã thuộc danh sách trong tài liệu giao thức để mini-app xử lý tiếp (FR-2.2, FR-2.13, FR-2.14, FR-2.18).

#### Scenario: Người dùng từ chối
- **WHEN** An từ chối quyền `user.profile`
- **THEN** mini-app nhận lỗi có mã `permission_denied` và vẫn chạy

### Requirement: Ghép đúng lời gọi với kết quả
SDK MUST ghép mỗi kết quả với đúng lời gọi theo mã lời gọi, và bỏ qua thông điệp có mã lạ hoặc sai mẫu (FR-2.1, một phần).

#### Scenario: Hai kết quả về ngược thứ tự
- **WHEN** mini-app gọi hai lần và kết quả của lần sau về trước
- **THEN** mỗi lời gọi nhận đúng kết quả của mình

### Requirement: Chạy ngoài app chủ
Khi không có app chủ, SDK MUST trả ngay lỗi `host_unavailable` thay vì chờ mãi (FR-2.1, một phần).

#### Scenario: Mở mini-app bằng trình duyệt thường
- **WHEN** lập trình viên mở mini-app bằng Chrome và mini-app gọi hàm SDK
- **THEN** lời gọi trả lỗi `host_unavailable`
