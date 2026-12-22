"use client";

import { useRouter } from "next/navigation";

/**
 * Trang trước có thuộc site này không?
 * - `history.length > 1` không đủ: khách đến từ Google/Facebook/Zalo cũng có lịch sử, bấm "Quay lại" sẽ rời site.
 * - Navigation API (Chrome/Edge/Safari mới) chỉ liệt kê các mục cùng nguồn → có mục đứng trước là đi lùi an toàn.
 * - Trình duyệt chưa hỗ trợ: dựa vào document.referrer cùng nguồn.
 */
function previousEntryIsInSite() {
  const nav = (window as unknown as { navigation?: { currentEntry?: { index: number } | null } }).navigation;
  if (nav?.currentEntry) return nav.currentEntry.index > 0;
  return window.history.length > 1 && document.referrer.startsWith(`${window.location.origin}/`);
}

export function BackButton({
  variant = "default",
  fallbackHref = "/",
}: {
  variant?: "default" | "light";
  /** Nơi đến khi không có trang trước trong site (vd mở link từ Zalo): cấp cha trong breadcrumb. */
  fallbackHref?: string;
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        if (previousEntryIsInSite()) window.history.back();
        else router.push(fallbackHref);
      }}
      className={`group ml-auto inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border px-3 py-2.5 sm:px-4 font-mono text-[12px] font-bold uppercase tracking-wider shadow-md backdrop-blur transition hover:-translate-x-1 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 ${
        variant === "light"
          ? "border-yellow bg-yellow text-blue hover:bg-white focus-visible:ring-white focus-visible:ring-offset-blue"
          : "border-blue bg-blue text-white hover:border-yellow hover:bg-yellow hover:text-blue focus-visible:ring-yellow focus-visible:ring-offset-white"
      }`}
      aria-label="Quay lại trang trước"
    >
      <span aria-hidden="true" className="text-base leading-none transition-transform group-hover:-translate-x-0.5">←</span>
      <span className="hidden sm:inline">Quay lại</span>
    </button>
  );
}
