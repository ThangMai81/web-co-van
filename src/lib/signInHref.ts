/** Đường dẫn nội bộ an toàn để quay lại sau khi đăng nhập (chặn chuyển hướng ra trang ngoài như //evil.com). */
export function safeNextPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/";
  if (/^\/(sign-in|forgot-password|reset-password)(\/|$|\?|#)/.test(value)) return "/";
  return value;
}

/** Link tới trang đăng nhập, kèm trang cần quay lại (bỏ qua nếu là trang chủ hay trang đăng nhập). */
export function signInHref(returnTo?: string | null) {
  const next = safeNextPath(returnTo);
  return next === "/" ? "/sign-in" : `/sign-in?next=${encodeURIComponent(next)}`;
}
