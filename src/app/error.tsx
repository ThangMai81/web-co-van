"use client";

import type { ErrorInfo } from "next/error";
import DetailRouteUnavailable from "@/components/ui/DetailRouteUnavailable";

// Lưới an toàn cho mọi trang: lỗi khi hiển thị không còn ra trang lỗi mặc định (tiếng Anh, trắng trơn),
// mà hiện màn hình tiếng Việt có tự thử lại (back-end Render có thể đang khởi động) và nút về trang chủ.
export default function RouteError({ unstable_retry }: ErrorInfo) {
  return <DetailRouteUnavailable onRetry={unstable_retry} />;
}
