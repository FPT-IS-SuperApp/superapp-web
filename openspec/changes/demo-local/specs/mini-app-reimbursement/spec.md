# Spec Delta

## Purpose

Mini-app Hoàn ứng bản rút gọn, dùng để chứng minh một mini-app thật chạy được trong app chủ và gọi được SDK.

## ADDED Requirements

### Requirement: Hiện tên người gửi
Khi mở, mini-app MUST xin thông tin người dùng qua SDK và hiện tên người gửi. Không được đồng ý thì vẫn nhập đơn được (FR-2.4, FR-2.7, một phần).

#### Scenario: Đồng ý
- **WHEN** An đồng ý cho xem thông tin
- **THEN** mini-app hiện người gửi là An

#### Scenario: Từ chối
- **WHEN** An từ chối
- **THEN** mini-app ghi chưa có tên người gửi và biểu mẫu vẫn dùng được

### Requirement: Nhập đơn hoàn ứng
Mini-app MUST cho nhập ngày hoá đơn, số tiền và lý do. Ngày không được sau hôm nay, số tiền là số nguyên lớn hơn 0 (FR-9.1, FR-9.11, một phần: chưa có ảnh hoá đơn).

#### Scenario: Số tiền sai
- **WHEN** An nhập số tiền là 0 rồi lưu
- **THEN** mini-app báo lỗi ở trường số tiền và không lưu đơn

#### Scenario: Ngày trong tương lai
- **WHEN** An chọn ngày hoá đơn là ngày mai rồi lưu
- **THEN** mini-app báo lỗi ở trường ngày và không lưu đơn

### Requirement: Lưu đơn trên máy
Mini-app MUST lưu đơn trong vùng dữ liệu của mình trên máy, hiện danh sách đơn đã lưu, và ghi rõ đơn chưa được gửi cho ai (GD-8, thay tạm cho phần máy chủ của FR-9.1).

#### Scenario: Đóng rồi mở lại
- **WHEN** An lưu một đơn, đóng mini-app rồi mở lại
- **THEN** đơn vẫn có trong danh sách, kèm câu nói rõ đơn chỉ lưu trên máy này

### Requirement: Gói đạt kiểm tra
Lệnh đóng gói MUST tạo một file `.zip` có `manifest.json` ở gốc, không có script viết thẳng trong HTML và không tạo mã từ chuỗi (FR-1.19, FR-5.3).

#### Scenario: Nộp gói vừa tạo
- **WHEN** Bình nộp file vừa đóng gói với đúng số phiên bản trong manifest
- **THEN** phiên bản sang "Chờ duyệt"
