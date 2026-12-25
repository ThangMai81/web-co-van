"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { FACEBOOK_URL, YOUTUBE_URL } from "@/lib/social";

const DESKTOP_QUERY = "(min-width: 1024px)";
const subscribeDesktop = (onChange: () => void) => {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const isDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;
const notDesktop = () => false;

/**
 * Màn lớn: cột nút cố định góc phải dưới. Hero có `isolate` (ngữ cảnh xếp lớp riêng) nên nút `fixed` nằm trong hero
 * bị các mục phía dưới (nền xanh, thẻ lời chia sẻ) che khi cuộn → đưa ra <body> bằng portal. Server render (chưa biết
 * kích thước màn) vẫn để trong hero với cùng vị trí `lg:fixed …` nên không nhảy chỗ khi hydrate.
 */
function DesktopPortal({ children }: { children: ReactNode }) {
  const desktop = useSyncExternalStore(subscribeDesktop, isDesktop, notDesktop);
  return desktop ? createPortal(children, document.body) : children;
}

/**
 * Màn lớn: true khi form liên hệ đang nằm dưới cột nút, để nút không che mép form và nút gửi. Màn đủ rộng thì cột
 * nút nằm ngoài lề form nên vẫn hiện.
 */
function useCoversForm() {
  const [covers, setCovers] = useState(false);
  useEffect(() => {
    const form = document.querySelector("#lien-he form");
    if (!form || typeof IntersectionObserver === "undefined") return;
    // Chỉ xét dải màn hình có cột nút (phần dưới, trừ 100px cuối).
    const observer = new IntersectionObserver(
      ([entry]) =>
        setCovers(
          entry.isIntersecting &&
            isDesktop() &&
            entry.boundingClientRect.right > document.documentElement.clientWidth - 88,
        ),
      { rootMargin: "-60% 0px -100px 0px" },
    );
    observer.observe(form);
    return () => observer.disconnect();
  }, []);
  return covers;
}

export function FloatingContact({ motionActive }: { motionActive: boolean }) {
  const coversForm = useCoversForm();
  return (
    <DesktopPortal>
    {/* Điện thoại dọc màn thấp: hai nút nằm ngang phía trên chữ (hero chừa chỗ bằng phone-short:pt-…), xếp dọc thì đè tiêu đề.
        Điện thoại xoay ngang: chữ tiêu đề lấp kín chiều cao nên nút để góc trái trên sẽ che chữ → dời sang mép phải, dưới nút tạm dừng.
        Màn lớn: đặt cao hơn nút "Về đầu trang" (bottom-8, cao 48px) để không bị nút đó che. */}
    <nav aria-label="Mạng xã hội" className={`absolute left-6 top-[88px] z-40 flex flex-col items-center gap-4 md:top-[132px] lg:fixed lg:bottom-28 lg:left-auto lg:right-6 lg:top-auto phone-short:flex-row phone-landscape:left-auto phone-landscape:right-5 phone-landscape:top-[144px] phone-landscape:gap-3 transition-[opacity,visibility] duration-300 ${coversForm ? "lg:invisible lg:opacity-0" : ""}`}>
      <a
        href={FACEBOOK_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook Sunshine Center (mở trong thẻ mới)"
        className="group relative flex h-14 w-14 items-center justify-center"
      >
        <span className="absolute inset-0 rounded-full bg-[#1877F2]/60 [animation:ping_2.5s_ease-out_infinite]" style={{ animationPlayState: motionActive ? "running" : "paused" }} />
        <span className="absolute inset-0 rounded-full bg-[#1877F2]/40 [animation:ping_2.5s_ease-out_infinite] [animation-delay:1.25s]" style={{ animationPlayState: motionActive ? "running" : "paused" }} />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#1877F2] shadow-[-6px_10px_16px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-110">
          <FacebookIcon className="h-7 w-7 text-white" />
        </span>
      </a>

      <a
        href={YOUTUBE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Kênh YouTube Sunshine Center (mở trong thẻ mới)"
        className="group relative flex h-14 w-14 items-center justify-center"
      >
        <span className="absolute inset-0 rounded-full bg-[#FF0000]/50 [animation:ping_2.5s_ease-out_infinite]" style={{ animationPlayState: motionActive ? "running" : "paused" }} />
        <span className="absolute inset-0 rounded-full bg-[#FF0000]/30 [animation:ping_2.5s_ease-out_infinite] [animation-delay:1.25s]" style={{ animationPlayState: motionActive ? "running" : "paused" }} />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#FF0000] shadow-[-6px_10px_16px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-110">
          <YoutubeIcon className="h-7 w-7 text-white" />
        </span>
      </a>
    </nav>
    </DesktopPortal>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M13.5 21.5v-7.7h2.6l.4-3h-3V8.9c0-.87.25-1.46 1.5-1.46h1.6V4.76c-.28-.04-1.22-.12-2.32-.12-2.3 0-3.88 1.4-3.88 3.98v2.2H7.8v3h2.6v7.7h3.1Z" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.3 5 12 5 12 5s-6.3 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.7 19 12 19 12 19s6.3 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8Z"
        fill="currentColor"
      />
      <path d="M10 15.2 15.2 12 10 8.8v6.4Z" fill="#FF0000" />
    </svg>
  );
}
