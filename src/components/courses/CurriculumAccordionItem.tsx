"use client";

import { useRef, useLayoutEffect, type ReactNode } from "react";

export default function CurriculumAccordionItem({
  headingId,
  regionId,
  isOpen,
  onToggle,
  summary,
  children,
  isEntryPending,
}: {
  headingId: string;
  regionId: string;
  isOpen: boolean;
  onToggle: () => void;
  summary: ReactNode;
  children: ReactNode;
  isEntryPending?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number | null>(null);
  const isOpenRef = useRef(isOpen);

  // Callback rAF/transitionend của effect dưới đọc trạng thái mở mới nhất. Gán sau commit,
  // đặt TRƯỚC effect chính để trong cùng lần commit giá trị đã mới khi effect chính chạy.
  useLayoutEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    let reducedMotion = false;
    try {
      reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      reducedMotion = true;
    }

    if (reducedMotion || isEntryPending) {
      panel.style.height = isOpen ? "auto" : "0px";
      panel.style.overflow = isOpen ? "visible" : "hidden";
      panel.style.visibility = isOpen ? "visible" : "hidden";
      return;
    }

    if (isOpen) {
      panel.style.visibility = "visible";
      panel.style.overflow = "hidden";
      const startHeight = panel.offsetHeight;
      const targetHeight = (() => {
        panel.style.height = "auto";
        const h = panel.scrollHeight;
        panel.style.height = `${startHeight}px`;
        // Chốt chiều cao bắt đầu (px). Thiếu bước này transition tính từ "auto" (lúc đo) nên
        // không chạy, transitionend không tới và panel kẹt ở chiều cao px + overflow hidden.
        void panel.offsetHeight;
        return h;
      })();

      if (targetHeight === startHeight) {
        // Đã đủ cao (vd. vừa xong hiệu ứng vào trang): không có gì để animate → trạng thái mở cuối.
        panel.style.height = "auto";
        panel.style.overflow = "visible";
        panel.style.transition = "";
        return;
      }

      animFrameRef.current = requestAnimationFrame(() => {
        animFrameRef.current = null;
        panel.style.transition = "height 280ms cubic-bezier(0.22, 1, 0.36, 1)";
        panel.style.height = `${targetHeight}px`;
        const onEnd = (event: TransitionEvent) => {
          if (event.target !== panel || event.propertyName !== "height") return;
          panel.removeEventListener("transitionend", onEnd);
          if (isOpenRef.current) {
            panel.style.height = "auto";
            panel.style.overflow = "visible";
            panel.style.transition = "";
          }
        };
        panel.addEventListener("transitionend", onEnd);
      });
    } else {
      const currentHeight = panel.scrollHeight;
      panel.style.overflow = "hidden";
      panel.style.height = `${currentHeight}px`;
      panel.style.transition = "";
      void panel.offsetHeight; // chốt chiều cao px trước khi animate về 0 (khi đang mở ở "auto")

      animFrameRef.current = requestAnimationFrame(() => {
        animFrameRef.current = null;
        panel.style.transition = "height 220ms cubic-bezier(0.4, 0, 0.2, 1), visibility 220ms";
        panel.style.height = "0px";
        panel.style.visibility = "hidden";
        const onEnd = (event: TransitionEvent) => {
          if (event.target !== panel || event.propertyName !== "height") return;
          panel.removeEventListener("transitionend", onEnd);
          if (!isOpenRef.current) panel.style.transition = "";
        };
        panel.addEventListener("transitionend", onEnd);
      });
    }

    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [isOpen, isEntryPending]);

  return (
    <div>
      {/* h3 dưới h2 "Nội dung chương trình" (preflight đưa cỡ/đậm chữ về inherit nên giao diện không đổi):
          máy đọc màn hình nhảy qua từng chương bằng phím heading, đúng mẫu accordion. */}
      <h3>
        <button
          id={headingId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={regionId}
          onClick={onToggle}
          className="relative flex w-full cursor-pointer items-center justify-between bg-blue/5 py-3 pl-5 pr-12 text-left font-bold text-blue focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue"
        >
          {summary}
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              right: "1.25rem",
              top: "50%",
              width: "0.5rem",
              height: "0.5rem",
              borderRight: "2px solid currentColor",
              borderBottom: "2px solid currentColor",
              transform: `translateY(-50%) rotate(${isOpen ? "225deg" : "45deg"})`,
              transition: "transform 180ms ease",
              display: "inline-block",
              pointerEvents: "none",
            }}
          />
        </button>
      </h3>

      <div
        ref={panelRef}
        id={regionId}
        role="region"
        aria-labelledby={headingId}
        style={{
          height: isOpen ? "auto" : "0px",
          overflow: isOpen ? "visible" : "hidden",
          visibility: isOpen ? "visible" : "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}
