"use client";

import { useEffect, useRef } from "react";
import { formatNumber } from "@/lib/yearJourney";

const DURATION_MS = 1600;

/** Số đếm lên khi cuộn tới. HTML luôn có số cuối; máy bật giảm chuyển động thì số đứng yên. */
export function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const show = (current: number) => {
      el.textContent = formatNumber(current) + suffix;
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const progress = Math.min(1, (now - start) / DURATION_MS);
          show(Math.round(value * (1 - (1 - progress) ** 4)));
          if (progress < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      show(value);
    };
  }, [suffix, value]);

  const text = formatNumber(value) + suffix;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {text}
      </span>
    </>
  );
}
