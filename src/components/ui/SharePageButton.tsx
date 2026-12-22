"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";

/**
 * Gửi trang đang xem cho người khác. Điện thoại/máy tính bảng: mở bảng chia sẻ của máy (Zalo, Messenger, tin nhắn…).
 * Máy tính hoặc máy không có bảng chia sẻ: sao chép link.
 */
export function SharePageButton({ title, label = "Gửi trang này cho bạn bè" }: { title: string; label?: string }) {
  const [result, setResult] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function share() {
    // Bỏ ?query và #neo của người đang xem: người nhận mở đúng đầu trang.
    const url = window.location.origin + window.location.pathname;
    if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // Khách tự đóng bảng chia sẻ: không làm gì thêm. Lỗi khác thì chuyển sang sao chép link.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(url);
      setResult("copied");
      timer.current = window.setTimeout(() => setResult("idle"), 4000);
    } catch {
      setResult("failed");
    }
  }

  const Icon = result === "copied" ? Check : Share2;
  return (
    <div className="mt-8 text-center">
      <button
        type="button"
        onClick={share}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-blue/20 bg-white px-6 py-2.5 text-sm font-semibold text-blue transition-colors hover:border-blue/40 hover:bg-blue/5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
        {label}
      </button>
      <p role="status" className="mt-2 min-h-5 text-sm text-blue/70">
        {result === "copied" && "Đã sao chép link, bạn dán vào tin nhắn nhé."}
        {result === "failed" && "Chưa sao chép được. Bạn sao chép giúp địa chỉ trên thanh trình duyệt nhé."}
      </p>
    </div>
  );
}
