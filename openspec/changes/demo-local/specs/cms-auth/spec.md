# Spec Delta

## Purpose

Cho người trình bày demo vào CMS bằng tài khoản mẫu và chỉ thấy việc của vai trò đó.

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

### Requirement: Hiện màn hình theo vai trò
CMS MUST chỉ hiện các mục và nút mà vai trò đang đăng nhập được dùng. Việc chặn thật vẫn nằm ở API (FR-3.1).

#### Scenario: Đội phát triển không thấy nút duyệt
- **WHEN** Bình mở một phiên bản "Chờ duyệt"
- **THEN** trang không có nút phê duyệt, từ chối, phát hành hay thu hồi

### Requirement: Đăng xuất và hết phiên
CMS MUST cho đăng xuất, và đưa người dùng về trang đăng nhập khi API báo phiên không còn hiệu lực (FR-1.2, một phần).

#### Scenario: Phiên hết hạn
- **WHEN** API trả 401 trong lúc Dung đang dùng CMS
- **THEN** CMS về trang đăng nhập và báo phiên đã hết hạn
