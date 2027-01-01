# Spec Delta

## Purpose

Cho đội phát triển đăng ký mini-app, nộp gói và theo dõi từng phiên bản đang ở bước nào.

## ADDED Requirements

### Requirement: Đăng ký mini-app trên CMS
CMS MUST có biểu mẫu đăng ký gồm mã, tên, mô tả và biểu tượng, và hiện lỗi cạnh đúng trường sai (FR-3.2).

#### Scenario: Mã sai mẫu
- **WHEN** Bình nhập mã `vn-fpt` rồi gửi
- **THEN** trường mã hiện lỗi nêu luật đặt mã và các trường khác giữ nguyên nội dung

### Requirement: Tải gói lên
CMS MUST cho thành viên đội sở hữu chọn file `.zip`, nhập số phiên bản và gửi, rồi hiện "Đã nhận gói" mà không chờ kiểm xong (FR-3.3, FR-5.1).

#### Scenario: Gói được nhận
- **WHEN** Bình gửi gói hợp lệ với số 1.0.0
- **THEN** CMS báo đã nhận gói và danh sách có 1.0.0 ở "Đang kiểm tra"

#### Scenario: API từ chối gói
- **WHEN** API trả `version_pending` hoặc `package_too_large`
- **THEN** CMS hiện câu lỗi của API và giữ nguyên số phiên bản đã nhập

### Requirement: Theo dõi trạng thái phiên bản
CMS MUST liệt kê mọi phiên bản cùng trạng thái bằng tiếng Việt, và tự cập nhật khi có bản "Đang kiểm tra" mà không cần tải lại trang (FR-3.4, một phần).

#### Scenario: Kiểm xong trong lúc đang xem
- **WHEN** Bình đang mở danh sách và worker kiểm xong 1.0.0
- **THEN** trong 5 giây, 1.0.0 đổi sang trạng thái mới

### Requirement: Hiện lỗi của gói không hợp lệ
CMS MUST hiện từng lỗi của phiên bản "Không hợp lệ", gồm tên trường hoặc tên file và cách hiểu lỗi (FR-5.3, FR-7.6, một phần).

#### Scenario: Manifest lệch số phiên bản
- **WHEN** Bình mở phiên bản nhập 1.2.0 nhưng manifest ghi 1.1.9
- **THEN** trang hiện lỗi có cả hai số

### Requirement: Hiện lịch sử phiên bản
CMS MUST hiện lịch sử trạng thái của phiên bản gồm người làm, thời điểm và lý do (FR-3.4, FR-3.6, FR-7.6, một phần).

#### Scenario: Xem bản bị từ chối
- **WHEN** Bình mở phiên bản bị từ chối
- **THEN** trang hiện tên người duyệt, thời điểm và lý do từ chối
