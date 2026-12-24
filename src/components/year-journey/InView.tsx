"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Gắn data-seen khi khối vào màn hình lần đầu, để CSS chạy chuyển động một lần. */
export function InView({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // data-armed: có JS thì CSS mới giấu phần chưa tới lượt; không có JS thì mọi thứ hiện sẵn.
    el.dataset.armed = "";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.seen = "";
        observer.disconnect();
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
