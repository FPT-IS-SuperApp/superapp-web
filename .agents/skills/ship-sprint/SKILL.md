---
name: ship-sprint
description: Chuẩn bị đưa bản mới lên cuối sprint. Kiểm điều kiện, soạn ghi chú phát hành và in lệnh để người giữ vai bấm.
disable-model-invocation: true
---

# Đưa bản mới lên cuối sprint

Đầu vào: số sprint, ví dụ `S02`, hoặc số bản khi sửa gấp, ví dụ `v0.2.1`.

Skill này chuẩn bị và kiểm. **Người giữ vai bấm tag, GitHub Release và triển khai.** In lệnh ra cho họ, không tự chạy.

Đọc `docs/shipping.md` của `superapp-backend` trước (ở web và mobile: `../superapp-backend/docs/shipping.md`). File đó giữ luật, cách đánh số, thứ tự và cách quay lại. Không đọc được thì dừng.

## 1. Kiểm điều kiện ở cả 3 repo

Chạy cho `superapp-backend`, `superapp-web`, `superapp-mobile` của org `FPT-IS-SuperApp`:

```
gh run list --repo FPT-IS-SuperApp/<repo> --branch main --limit 5
gh pr list --repo FPT-IS-SuperApp/<repo> --label needs-spec --state all
gh pr list --repo FPT-IS-SuperApp/<repo> --state open
git -C <đường dẫn repo> fetch --tags
```

PR gắn `needs-spec` thường đã gộp, nên phải tìm cả PR đã đóng. Kết quả rỗng thì chạy thêm `gh label list --repo FPT-IS-SuperApp/<repo> --search needs-spec`: nhãn chưa có trên repo thì ghi "chưa kiểm được".

Hỏi người giữ vai: trên sheet còn lỗi nghiêm trọng nào đang mở không? Agent không tự đọc được câu này.

Mỗi điều kiện trong `shipping.md` ghi đạt, chưa đạt hoặc chưa kiểm được. Còn một điều chưa đạt thì dừng và báo, không soạn lệnh. Chỉ đi tiếp khi người dùng nói người quản lý sprint đã quyết, và ghi điều đó vào ghi chú phát hành. Sửa gấp thì dùng điều kiện riêng ở mục "Sửa gấp giữa sprint" của `shipping.md`.

## 2. Soạn ghi chú phát hành

Lấy từ các change vừa archive trong sprint và `git log <tag trước>..origin/main` (chưa có tag nào thì `git log origin/main`). Theo các mục trong `shipping.md`. Migration thì ghi tên file và trả lời: code của bản trước có chạy được sau migration này không? Không rõ thì ghi là chưa rõ.

## 3. In lệnh theo đúng thứ tự

Theo thứ tự repo trong `shipping.md`. Mỗi lệnh một khối, kèm câu "xong khi thấy gì". Gồm cả lệnh quay lại tag trước, soạn sẵn trước khi bắt đầu.

## 4. Kiểm nhanh sau khi lên

In danh sách kiểm nhanh trong `shipping.md` để người giữ vai đánh dấu. Một dòng hỏng thì đưa ngay lệnh quay lại đã soạn ở bước 3.
