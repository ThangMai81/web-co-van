let warmed = false;

/**
 * Đánh thức back-end (gói miễn phí ngủ khi vắng khách) ngay khi khách bắt đầu điền form,
 * để lúc bấm Gửi máy chủ đã sẵn sàng. Chỉ gọi GET /health một lần mỗi lượt tải trang; lỗi bỏ qua.
 */
export function warmUpApi() {
  if (warmed || typeof window === "undefined") return;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return;
  warmed = true;
  fetch(`${apiUrl}/health`, { method: "GET", cache: "no-store" }).catch(() => {});
}
