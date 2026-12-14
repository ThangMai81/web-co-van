/**
 * Đổi lỗi kỹ thuật thành câu tiếng Việt cho người dùng.
 * - TypeError: fetch không tới được máy chủ (mất mạng, máy chủ Render đang khởi động) → trình duyệt báo "Failed to fetch".
 * - SyntaxError: máy chủ trả trang lỗi HTML thay vì JSON (ví dụ 502) → "Unexpected token <".
 * Các lỗi còn lại là thông báo do chính back-end gửi (đã là tiếng Việt) nên giữ nguyên.
 */
export function friendlyError(err: unknown, fallback = "Có lỗi xảy ra, vui lòng thử lại.") {
  if (err instanceof TypeError) {
    return "Không kết nối được máy chủ. Vui lòng kiểm tra mạng hoặc thử lại sau ít phút.";
  }
  if (err instanceof SyntaxError) {
    return "Máy chủ đang bận. Vui lòng thử lại sau ít phút.";
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
