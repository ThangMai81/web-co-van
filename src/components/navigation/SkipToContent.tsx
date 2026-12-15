"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Link "Bỏ qua tới nội dung chính": chỉ hiện khi dùng phím Tab, giúp người dùng bàn phím
 * và máy đọc màn hình nhảy qua thanh menu tới tiêu đề chính (h1) của trang.
 */
export function SkipToContent() {
  const pathname = usePathname();

  // Không trang nào đặt sẵn id="noi-dung": gắn nó vào h1 đầu tiên sau mỗi lần đổi trang, để link là
  // một liên kết nội trang hợp lệ (trình duyệt/máy đọc màn hình hiểu đích đến, kể cả khi không qua onClick).
  useEffect(() => {
    if (document.getElementById("noi-dung")) return;
    document.querySelector("h1")?.setAttribute("id", "noi-dung");
  }, [pathname]);

  return (
    <a
      href="#noi-dung"
      onClick={(event) => {
        // Tìm lần lượt theo thứ tự ưu tiên (querySelector với danh sách sẽ lấy phần tử đứng trước trong trang).
        const target = ["#noi-dung", "h1", "main"]
          .map((selector) => document.querySelector<HTMLElement>(selector))
          .find((element): element is HTMLElement => element !== null);
        if (!target) return;
        event.preventDefault();
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      }}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-yellow focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-blue focus:shadow-lg focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue"
    >
      Bỏ qua tới nội dung chính
    </a>
  );
}
