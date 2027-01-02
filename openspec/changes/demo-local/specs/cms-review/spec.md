# Spec Delta

## Purpose

Cho người duyệt xem thông tin của gói đang chờ và ra quyết định.

## ADDED Requirements

### Requirement: Màn hình chờ duyệt
CMS MUST hiện cho người duyệt danh sách phiên bản đang chờ, gồm tên mini-app, đội, số phiên bản, người tải và thời điểm tải (FR-7.1, một phần).

#### Scenario: Không có gì chờ
- **WHEN** không có phiên bản nào "Chờ duyệt"
- **THEN** trang ghi không có gói nào đang chờ

### Requirement: Thông tin để duyệt
CMS MUST hiện tên, mô tả, biểu tượng lưu trong CMS, tên đội, quyền kèm lý do, domain, dung lượng và danh sách file. Mọi nội dung lấy từ gói hiện dưới dạng văn bản (FR-7.17, SEC-4, một phần).

#### Scenario: Lý do xin quyền có thẻ HTML
- **WHEN** manifest ghi lý do là `<b>Ghi tên</b>`
- **THEN** trang hiện đúng chuỗi đó, không in đậm

#### Scenario: Nói rõ phần chưa kiểm
- **WHEN** Chi mở một phiên bản chờ duyệt
- **THEN** trang ghi rõ bản demo chưa quét mã nguồn và chưa có báo cáo AI

### Requirement: Ra quyết định
CMS MUST có nút phê duyệt và từ chối, và chỉ gửi từ chối khi lý do có ít nhất 10 ký tự không tính khoảng trắng (FR-7.3, một phần).

#### Scenario: Từ chối thiếu lý do
- **WHEN** Chi bấm từ chối với lý do trống
- **THEN** CMS yêu cầu nhập lý do và không gọi API

### Requirement: Báo khi trang đã cũ
Khi API báo trạng thái đã đổi, CMS MUST nói phiên bản đã được xử lý và tải lại dữ liệu (FR-3.17, một phần).

#### Scenario: Người khác đã từ chối trước (AC-06.10)
- **WHEN** Chi phê duyệt phiên bản vừa bị người khác từ chối
- **THEN** CMS báo phiên bản đã được xử lý và hiện "Bị từ chối"
