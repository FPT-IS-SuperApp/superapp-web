# Sơ đồ của web

Chỉ vẽ phần bên trong CMS và SDK. Luồng đi qua nhiều phần của hệ thống có ở `../superapp-backend/specs/diagrams/sequences.md`. Luật vẽ ở `../superapp-backend/specs/diagrams/README.md`.

**Các hình dưới là thiết kế, chưa có code.** Nguồn: kiến trúc v0.2 mục 5.2 và 5.3, `AGENTS.md`.

## Các phần và chiều gọi

```mermaid
flowchart TD
  subgraph cms["CMS"]
    screens["features: mini-apps, review,<br>release, groups, teams, usage"] --> client["Lời gọi API<br>của từng feature"]
    client --> types["Kiểu sinh từ<br>openapi.yaml"]
    screens --> session["Phiên đăng nhập"]
  end
  subgraph pkg["Gói .zip của mini-app"]
    mini["Mini-app mẫu"] --> sdk["SDK"]
  end
  client -->|"HTTPS"| api["API<br>superapp-backend"]
  sdk -->|"JS bridge"| host["App chủ<br>superapp-mobile"]
  classDef ours fill:#e6f5e9,stroke:#222,color:#111
  classDef other fill:#fff,stroke:#222,color:#111
  class screens,client,types,session,mini,sdk ours
  class api,host other
```

Ô xanh là phần của repo này. CMS và SDK không gọi nhau. Mini-app không gọi thẳng bridge, chỉ qua SDK.

> [MÂU THUẪN: MT-17. QD-64 để mini-app mẫu ở repo thứ tư, `demo-local` đặt trong repo này.]

## Màn hình CMS theo vai trò

```mermaid
flowchart LR
  dev["Đội phát triển"]
  reviewer["Người duyệt"]
  admin["Quản trị viên"]
  apps["mini-apps<br>đăng ký, nộp gói, phiên bản"]
  review["review<br>hàng chờ, báo cáo, quyết định"]
  release["release<br>phát hành, gỡ, thu hồi"]
  groups["groups<br>nhóm người dùng"]
  teams["teams<br>đội phát triển"]
  usage["usage<br>lượt mở và lỗi"]
  dev -->|"đội mình"| apps
  dev -->|"đội mình"| usage
  reviewer -->|"chỉ xem"| apps
  reviewer --> review
  admin -->|"xem, chạy lại<br>bản Kiểm tra lỗi"| apps
  admin --> release
  admin --> groups
  admin --> teams
  admin --> usage
```

Rút gọn từ ma trận quyền trong `../superapp-backend/specs/actors-and-permissions.md`, chi tiết theo bảng đó. Một người có nhiều vai trò thì thấy gộp các màn hình. Tài khoản chỉ có vai trò người dùng không vào được CMS.

Ba việc của quản trị viên chưa có thư mục trong kiến trúc v0.2: đổi vai trò (FR-3.22), gán phòng (FR-3.27), xem nhật ký (FR-3.8). Chốt chỗ đặt khi viết proposal của chúng.

## Một lời gọi trong SDK

```mermaid
sequenceDiagram
  participant mini as Mini-app
  participant sdk as SDK
  participant host as App chủ
  mini->>sdk: Gọi hàm, nhận Promise
  alt Không chạy trong app chủ
    sdk-->>mini: Lỗi host_unavailable
  else Có bridge
    sdk->>sdk: Tạo mã lời gọi, ghi vào danh sách đang chờ
    sdk->>host: postMessage: v, id, method, params
    Note over sdk,host: Không đặt giờ chờ,<br>người dùng có thể đang đọc hộp hỏi quyền
    host-->>sdk: message: cùng id, ok, result hoặc error
    sdk->>sdk: Tìm lời gọi theo id, bỏ khỏi danh sách chờ
    alt ok là true
      sdk-->>mini: Trả result
    else ok là false
      sdk-->>mini: Ném lỗi có code
    end
  end
```

Theo giao thức phiên bản 1 ở mục 3 của `openspec/changes/demo-local/design.md`. Danh sách đang chờ là đề xuất, chưa duyệt.
