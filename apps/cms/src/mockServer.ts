// shortcut: dữ liệu mẫu trong bộ nhớ, tải lại trang là mất. Thay thân các hàm trong api.ts của từng màn khi có specs/openapi.yaml.
// Thêm ?mock=slow, empty hoặc error vào địa chỉ để xem các trạng thái đó.
export async function respond<T>(data: T, empty: T): Promise<T> {
  const mode = new URLSearchParams(location.search).get("mock");
  if (mode === "slow") await new Promise(() => {});
  await new Promise((resolve) => setTimeout(resolve, 150));
  if (mode === "error") throw new Error("Máy chủ không trả lời");
  return mode === "empty" ? empty : data;
}

