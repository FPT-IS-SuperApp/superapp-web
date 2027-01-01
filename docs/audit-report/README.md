# Báo cáo kiểm tra

Mỗi báo cáo một file HTML tự chứa, tên `YYYY-MM-DD-<loại>.html`, ví dụ `2027-04-10-pentest.html`. Cùng ngày có hai báo cáo cùng loại thì thêm phạm vi ở cuối: `2027-04-10-pentest-cms.html`.

| Loại | Nội dung ở repo này |
|---|---|
| `review` | Soát code hoặc kiến trúc rộng hơn một PR. Soát từng PR thì ghi ngay trên PR |
| `pentest` | Thử tấn công: CMS, SDK, mini-app mẫu |
| `hieu-nang` | Thời gian tải và phản hồi của CMS, so với nhóm PERF |
| `doi-chieu-spec` | So `openspec/specs/` với code đang chạy và AC trong UC |

## Cách viết

1. Chép [_template.html](_template.html) thành file mới, đổi tên theo mẫu trên.
2. Thay mọi chỗ trong `[ngoặc vuông]`. Giữ một khối kết quả đúng loại, xoá ba khối còn lại.
3. Mở bằng trình duyệt để xem. GitHub chỉ hiện mã nguồn của file HTML, nên người đọc tải file về rồi mở, hoặc mở từ bản clone. Cần PDF thì in từ trình duyệt.

## Luật

- Giữ đủ: commit hoặc tag được kiểm, môi trường, người làm, lệnh đã chạy, phần chưa kiểm được.
- Mỗi lỗi có mức (chặn, nặng, nhẹ), vị trí, hậu quả, cách sửa, và link issue hoặc PR sửa.
- Repo này public: không ghi cách khai thác của lỗi chưa sửa.
- Không chép bí mật, token hay dữ liệu cá nhân. Ảnh chụp màn hình cũng vậy.
- Không nạp script, font hay CSS từ ngoài. Ảnh nhúng thẳng vào file, để báo cáo mở được khi không có mạng.
- Nội dung lấy từ gói hoặc từ AI thì đổi `<`, `>` và `&` thành mã HTML trước khi dán.
- Báo cáo không phải nơi sửa yêu cầu. Lỗi cần đổi hành vi thì mở spec PR.
