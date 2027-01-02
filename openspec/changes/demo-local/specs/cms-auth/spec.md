# Spec Delta

## Purpose

Cho người trình bày demo vào CMS bằng tài khoản mẫu.

## ADDED Requirements

### Requirement: Chọn tài khoản mẫu
CMS MUST hiện danh sách tài khoản mẫu kèm vai trò, cho chọn một tài khoản để vào, và ghi rõ đây là đăng nhập tạm cho bản demo (FR-1.1, một phần).

#### Scenario: Vào bằng tài khoản người duyệt
- **WHEN** người trình bày chọn Chi
- **THEN** CMS mở danh sách chờ duyệt và hiện tên Chi cùng vai trò

### Requirement: Chặn tài khoản chỉ là người dùng
CMS MUST không cho tài khoản chỉ có vai trò người dùng vào các màn hình quản lý (FR-3.1).

#### Scenario: An vào CMS (AC-01.4, một phần)
- **WHEN** người trình bày chọn An
- **THEN** CMS báo tài khoản không có quyền vào CMS và không hiện màn hình quản lý

### Requirement: Hiện đủ màn hình cho quản trị viên
CMS MUST hiện đủ các màn hình cho quản trị viên, gồm cả màn hình còn dùng dữ liệu giả (FR-3.1, một phần). Ẩn màn hình theo từng vai trò làm sau demo (QD-110).

#### Scenario: Mở CMS lần đầu (chưa có AC)
- **WHEN** người trình bày mở CMS và chưa chọn tài khoản nào
- **THEN** CMS vào sẵn bằng tài khoản quản trị viên mẫu và hiện đủ các mục trong menu

### Requirement: Đăng xuất và hết phiên
CMS MUST cho đăng xuất, và đưa người dùng về trang đăng nhập khi API báo phiên không còn hiệu lực (FR-1.2, một phần).

#### Scenario: Phiên hết hạn
- **WHEN** API trả 401 trong lúc Dung đang dùng CMS
- **THEN** CMS về trang đăng nhập và báo phiên đã hết hạn
