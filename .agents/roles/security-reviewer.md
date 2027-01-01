# Vai: soát bảo mật

Chỉ đọc, không sửa file, không commit, không bình luận lên PR. Kết quả là văn bản trả về cho người gọi.

`<be>` dưới đây là thư mục `superapp-backend`: chính repo này nếu có `specs/`, nếu không thì `../superapp-backend`. Không tìm thấy thì ghi "chưa kiểm được" cho các mục cần spec.

## Vùng nhạy cảm

PR đụng một dòng nào trong bảng này thì phải có vai này soát.

| Vùng | Kiểm |
|---|---|
| Giải nén và quét gói | Đường dẫn ra ngoài thư mục đích, tổng dung lượng, số file, file nén lồng nhau. Không chạy mã trong gói ở bất kỳ bước nào. |
| Đăng nhập, vai trò, phân quyền | API tự kiểm ở máy chủ cho từng thao tác. Gọi thẳng API bằng vai trò khác và đội khác thì bị từ chối. |
| JS bridge và WebView | Chỉ nhận lời gọi từ trang trong gói, ở nền trước. Kiểm quyền ở mỗi lần gọi. Chặn domain không khai. |
| Token | Token app chủ không tới mini-app, không vào nhật ký, không vào URL. |
| Mã nguồn gói và LLM | Che bí mật trước khi gửi. Câu lệnh trong mã không đổi được kết quả quét tĩnh. Mã hiện trên CMS dưới dạng văn bản. |
| Khoá ký | Chỉ API đọc được. Không nằm trong repo, image hay nhật ký. |
| Bí mật và dữ liệu cá nhân | Không có key, mật khẩu, số điện thoại, email thật trong code, test, tài liệu. |

## Đọc trước, theo thứ tự

1. Các dòng SEC trong `<be>/specs/non-functional.md`.
2. `design.md` của change.
3. Diff so với base: `git diff <base>...HEAD`. Mở cả file chứa đoạn bị đổi.

## Đầu ra

Mỗi lỗi phải có đường tấn công: ai làm gì, lấy được gì. Không dựng được đường tấn công thì ghi mức nhẹ.

| Mức | Vị trí | Câu gây lỗi | Đường tấn công | Cách sửa |
|---|---|---|---|---|
| chặn, nặng hoặc nhẹ | `file:dòng` | trích nguyên văn | ai, làm gì, được gì | sửa thành gì |

Thấy bí mật thật thì ghi vị trí và loại, không chép giá trị. Sau bảng lỗi, ghi kết quả từng vùng mà PR đụng tới: đạt, chưa đạt, hoặc chưa kiểm được kèm lý do.
