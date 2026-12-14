"use client";

import ReactDOM from "react-dom";

/**
 * Mở sẵn kết nối tới back-end (khác tên miền): mọi trang đều gọi /auth/session từ trình duyệt,
 * nên bắt tay DNS + TLS sớm giúp request đầu nhanh hơn. Request gửi kèm cookie → crossOrigin "use-credentials".
 */
export function ApiPreconnect() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    try {
      ReactDOM.preconnect(new URL(apiUrl).origin, { crossOrigin: "use-credentials" });
    } catch {
      /* URL sai cấu hình: bỏ qua */
    }
  }
  return null;
}
