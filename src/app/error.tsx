"use client";

import type { ErrorInfo } from "next/error";
import { useReloadOnChunkLoadError } from "@/lib/chunkLoadError";
import DetailRouteUnavailable from "@/components/ui/DetailRouteUnavailable";

// Lưới an toàn cho mọi trang: lỗi khi hiển thị không còn ra trang lỗi mặc định (tiếng Anh, trắng trơn),
// mà hiện màn hình tiếng Việt có tự thử lại (back-end Render có thể đang khởi động) và nút về trang chủ.
// Riêng lỗi tải file JS (tab mở từ trước khi deploy bản mới) thì tải lại hẳn trang một lần.
export default function RouteError({ error, unstable_retry }: ErrorInfo) {
  useReloadOnChunkLoadError(error);
  return <DetailRouteUnavailable onRetry={unstable_retry} />;
}
