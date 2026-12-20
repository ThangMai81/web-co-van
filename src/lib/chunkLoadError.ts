"use client";

import { useEffect } from "react";

const STORAGE_KEY = "sunshine-chunk-reload";
// Đã tải lại vì lỗi này trong khoảng này thì thôi, để không lặp tải lại mãi nếu lỗi do nguyên nhân khác.
const RELOAD_GUARD_MS = 60_000;

/** Lỗi tải file JS của trang (thường do vừa deploy bản mới: tab mở từ trước xin file cũ đã bị xóa). */
export function isChunkLoadError(error: unknown) {
  return (
    error instanceof Error &&
    (error.name === "ChunkLoadError" ||
      /Loading chunk|Failed to load chunk|Importing a module script failed|error loading dynamically imported module/i.test(
        error.message,
      ))
  );
}

/**
 * Dùng trong error.tsx: gặp lỗi tải file JS thì tải lại hẳn trang một lần để lấy bản mới.
 * "Thử lại" (unstable_retry) không chữa được lỗi này vì file cũ không còn trên máy chủ.
 */
export function useReloadOnChunkLoadError(error: unknown) {
  useEffect(() => {
    if (!isChunkLoadError(error)) return;
    try {
      const last = Number(window.sessionStorage.getItem(STORAGE_KEY) || 0);
      if (Date.now() - last < RELOAD_GUARD_MS) return;
      window.sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      // Không ghi được sessionStorage (chế độ riêng tư…): không tải lại để tránh vòng lặp.
      return;
    }
    window.location.reload();
  }, [error]);
}
