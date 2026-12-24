"use client";

import { useEffect } from "react";

const IDLE_DELAY_MS = 5000;

/** Cài public/sw.js (trang chờ khi máy chủ ngủ hoặc mất mạng). Đợi trang tải xong và rảnh để không giành mạng với ảnh. */
export function WaitPageWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const timer = window.setTimeout(() => {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {
        // Trình duyệt chặn: web vẫn chạy bình thường.
      });
    }, IDLE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
