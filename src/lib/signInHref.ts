/** Đường dẫn nội bộ an toàn để quay lại sau khi đăng nhập (chặn chuyển hướng ra trang ngoài như //evil.com). */
export function safeNextPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/";
  // Trình duyệt bỏ tab/xuống dòng và đổi "\\" thành "/" khi đọc URL: "/<tab>/evil.com" thành "//evil.com"
  // (trang ngoài). Chặn mọi ký tự điều khiển/khoảng trắng/gạch ngược và kiểm lại bằng chính bộ phân tích URL.
  if (/[\u0000-\u0020\u007f\\]/.test(value)) return "/";
  try {
    const base = "https://noi-bo.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return "/";
  } catch {
    return "/";
  }
  if (/^\/(sign-in|forgot-password|reset-password)(\/|$|\?|#)/.test(value)) return "/";
  return value;
}

/** Link tới trang đăng nhập, kèm trang cần quay lại (bỏ qua nếu là trang chủ hay trang đăng nhập). */
export function signInHref(returnTo?: string | null) {
  const next = safeNextPath(returnTo);
  return next === "/" ? "/sign-in" : `/sign-in?next=${encodeURIComponent(next)}`;
}

/**
 * Giữ ?next= khi đi qua lại giữa /sign-in và /forgot-password (vd. bấm "Quên mật khẩu?" rồi nhớ ra và quay lại):
 * đọc ?next= của trang hiện tại, gắn sang link đích. Chỉ gọi trên trình duyệt (ngoài trình duyệt trả link gốc).
 */
export function authHrefKeepingNext(path: "/sign-in" | "/forgot-password", search: string) {
  const next = safeNextPath(new URLSearchParams(search).get("next"));
  return next === "/" ? path : `${path}?next=${encodeURIComponent(next)}`;
}
