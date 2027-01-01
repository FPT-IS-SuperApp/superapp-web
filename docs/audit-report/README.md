# Báo cáo kiểm tra

Mỗi báo cáo một file, tên `YYYY-MM-DD-<loại>.md`, ví dụ `2027-04-10-pentest.md`. Cùng ngày có hai báo cáo cùng loại thì thêm phạm vi ở cuối: `2027-04-10-pentest-bridge.md`.

| Loại | Nội dung |
|---|---|
| `review` | Soát code hoặc kiến trúc rộng hơn một PR. Soát từng PR thì ghi ngay trên PR |
| `pentest` | Thử tấn công CMS, SDK, mini-app mẫu |
| `hieu-nang` | Đo thời gian tải và phản hồi, so với NFR nhóm PERF |
| `doi-chieu-spec` | So `openspec/specs/` với code đang chạy và AC trong UC |

Đầu mỗi báo cáo ghi: commit hoặc tag được kiểm, môi trường, người làm, lệnh đã chạy. Mỗi lỗi ghi mức (chặn, nặng, nhẹ), vị trí, hậu quả, cách sửa, và link issue hoặc PR sửa.

Repo này đọc được từ ngoài nhóm thì không ghi cách khai thác chi tiết của lỗi chưa sửa. Không chép bí mật hay dữ liệu cá nhân vào báo cáo.
