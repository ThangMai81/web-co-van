"use client";

import React, { useEffect, useRef, type ComponentPropsWithoutRef, type ElementType } from "react";

type Props<T extends ElementType = "div"> = {
  as?: T;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

export default function ProgramHighlightsRevealWrapper<T extends ElementType = "div">({
  as,
  children,
  ...rest
}: Props<T> & { children?: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const Tag = (as ?? "div") as ElementType;

  // HTML từ server luôn hiện đủ (xem ProgramHighlightsReveal.module.css): chỉ "lên dây" hiệu ứng khi JS đã chạy,
  // người dùng không giảm chuyển động và khối còn nằm dưới màn hình.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") return;
    // Đã nằm trong màn hình lúc tải (vd. mở thẳng #program-highlights): giữ nguyên, tránh chớp ẩn-hiện.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.dataset.highlights = "armed";
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          el.dataset.highlights = "shown";
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      delete el.dataset.highlights;
    };
  }, []);

  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  );
}
