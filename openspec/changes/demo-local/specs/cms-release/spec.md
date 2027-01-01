# Spec Delta

## Purpose

Cho quản trị viên đưa phiên bản đã duyệt tới nhóm người dùng và cấm phiên bản có lỗi.

## ADDED Requirements

### Requirement: Phát hành trên CMS
CMS MUST cho quản trị viên chọn một hoặc nhiều nhóm rồi phát hành phiên bản "Đã duyệt" (FR-3.5).

#### Scenario: Chưa chọn nhóm
- **WHEN** Dung mở hộp phát hành mà chưa chọn nhóm nào
- **THEN** nút phát hành chưa bấm được

#### Scenario: Phát hành thành công
- **WHEN** Dung chọn nhóm Kinh doanh và phát hành
- **THEN** phiên bản hiện "Đang phát hành" kèm tên nhóm

### Requirement: Báo trước khi thay bản đang phát hành
Khi mini-app đã có bản đang phát hành, CMS MUST nói rõ số phiên bản sẽ bị thay trước khi quản trị viên xác nhận (FR-3.20).

#### Scenario: Thay 1.0.0 bằng 1.1.0
- **WHEN** Dung mở hộp phát hành 1.1.0 trong lúc 1.0.0 đang phát hành
- **THEN** hộp ghi 1.0.0 sẽ ngừng phát hành

### Requirement: Thu hồi trên CMS
CMS MUST cho quản trị viên thu hồi phiên bản "Đang phát hành" hoặc "Đã duyệt", bắt buộc lý do ít nhất 10 ký tự không tính khoảng trắng, và nói rõ thu hồi là vĩnh viễn (FR-3.6, FR-3.10).

#### Scenario: Xác nhận thu hồi
- **WHEN** Dung nhập lý do hợp lệ và xác nhận
- **THEN** phiên bản hiện "Đã thu hồi" kèm lý do, và không còn nút phát hành
