# Design

## Context

<!-- Hiện trạng và ràng buộc không đổi được. Không nhắc lại lý do đã có ở proposal.md. -->

## Goals / Non-Goals

**Goals**

-

**Non-Goals**

-

## Module, lớp và port bị đụng

| Module hoặc tính năng | Lớp | Đổi gì |
|---|---|---|

## Luồng chính

<!-- Một sequence diagram cho luồng đụng từ hai thành phần trở lên. Luồng đã có ở specs/diagrams/sequences.md của superapp-backend thì dẫn link, không vẽ lại. Một thành phần thì xoá mục này. -->

```mermaid
sequenceDiagram
  actor user as Người dùng
  participant api as API
  participant db as PostgreSQL
  user->>api: việc người dùng làm
  api->>db: ghi gì
  api-->>user: trả gì
```

## Hợp đồng API

<!-- Ghi ở đây trong spec PR, openapi.yaml đổi trong code PR. Không đổi API thì ghi "Không đổi". -->

| Method và đường dẫn | operationId | Ai được gọi | Thành công | Mã lỗi |
|---|---|---|---|---|

## Dữ liệu và migration

<!-- Bảng, cột, ràng buộc. Code của bản trước có chạy được sau migration này không? Không đổi thì ghi "Không đổi". -->

## Decisions

| Quyết định | Phương án đã bỏ, vì sao | Ai đề xuất (người hay AI) | Ai chốt |
|---|---|---|---|

<!-- Quyết định dùng lại ở nhiều change thì viết ADR từ docs/_templates/adr.md của superapp-backend, rồi dẫn mã ở đây. -->

## Risks / Trade-offs

- **<Rủi ro>:** <cách giảm, hoặc vì sao chấp nhận>

## Quay lại bản cũ

<!-- Hỏng sau khi gộp thì làm gì, dữ liệu đã ghi xử lý thế nào. -->
