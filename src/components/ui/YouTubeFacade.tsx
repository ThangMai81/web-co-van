"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/**
 * Trình phát YouTube "mặt tiền": ban đầu chỉ là ảnh bìa của video + nút Phát. Trình phát YouTube (~1 MB JS,
 * nhiều kết nối tới Google) chỉ được tải khi khách bấm Phát — trước đây iframe tự tải khi cuộn tới, kể cả với
 * người không xem.
 * - Ảnh bìa: hqdefault (luôn có cho mọi video) là ảnh 4:3 có viền đen trên/dưới; object-cover trong khung 16:9
 *   cắt vừa đúng hai dải viền đó.
 * - Bấm Phát: thay bằng iframe youtube-nocookie tự phát và đưa focus vào trình phát (nút vừa bấm đã bị gỡ, không
 *   để focus rơi về đầu trang).
 */
export default function YouTubeFacade({
  videoId,
  title,
  playLabel,
  className = "",
}: {
  videoId: string;
  /** Tiêu đề iframe (máy đọc màn hình đọc khi vào trình phát). */
  title: string;
  /** Nhãn nút Phát, vd. "Phát video chương trình …". */
  playLabel: string;
  className?: string;
}) {
  const [active, setActive] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (active) frameRef.current?.focus({ preventScroll: true });
  }, [active]);

  return (
    <div className={`relative aspect-video w-full overflow-hidden bg-black ${className}`}>
      {active ? (
        <iframe
          ref={frameRef}
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setActive(true)}
          aria-label={playLabel}
          className="group absolute inset-0 grid place-items-center focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-yellow"
        >
          <Image
            src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt=""
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-blue/70 via-blue/10 to-transparent" />
          <span
            aria-hidden="true"
            className="relative grid h-16 w-16 place-items-center rounded-full bg-yellow text-blue shadow-2xl transition-transform duration-300 group-hover:scale-110 md:h-20 md:w-20"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" className="ml-1">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
