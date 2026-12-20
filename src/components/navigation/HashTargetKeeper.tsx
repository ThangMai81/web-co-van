"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Giữ vị trí tối đa bấy lâu sau khi vào trang (API ngủ trên Render có thể trả danh sách chậm). */
const KEEP_MS = 8000;

/**
 * Vào trang bằng link có #mục (vd. /?hoi-ve=…#lien-he từ trang khóa học): trình duyệt/Next cuộn tới mục
 * ngay, nhưng các phần phía trên còn cao thêm sau đó (vd. thư viện video trang chủ tải danh sách ở trình duyệt,
 * từ ~490px thành ~1.340px) nên form bị đẩy xuống dưới màn hình. Trong vài giây đầu, hễ trang đổi chiều cao
 * thì cuộn lại tới mục; dừng ngay khi người dùng tự cuộn, chạm hay bấm phím.
 */
export function HashTargetKeeper() {
  const pathname = usePathname();

  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id || typeof ResizeObserver === "undefined") return;

    let done = false;
    let timer = 0;
    const observer = new ResizeObserver(() => {
      const target = document.getElementById(id);
      if (done || !target) return;
      const top = target.getBoundingClientRect().top;
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      // Chỉ chỉnh khi đã lệch rõ (tránh giật vì vài px); "instant" để không đè hiệu ứng cuộn mượt của trang.
      if (Math.abs(top - margin) > 24) target.scrollIntoView({ block: "start", behavior: "instant" });
    });
    const stop = () => {
      if (done) return;
      done = true;
      observer.disconnect();
      window.clearTimeout(timer);
      for (const type of USER_INPUT) window.removeEventListener(type, stop);
    };

    observer.observe(document.body);
    timer = window.setTimeout(stop, KEEP_MS);
    for (const type of USER_INPUT) window.addEventListener(type, stop, { passive: true });
    return stop;
  }, [pathname]);

  return null;
}

const USER_INPUT = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
