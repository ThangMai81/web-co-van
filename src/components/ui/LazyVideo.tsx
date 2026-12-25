"use client";

import { useEffect, useRef, useState, type ComponentProps, type RefObject } from "react";
import { isPhoneScreen, videoSrcForScreen } from "@/lib/phoneVideo";

/** Cách màn hình chừng này thì bắt đầu tải ảnh bìa và thông tin video. */
const NEAR_MARGIN = "600px 0px";
const posterUrl = (src: string, width: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;

type LazyVideoProps = Omit<ComponentProps<"video">, "ref" | "preload" | "poster" | "src"> & {
  /** Phim trong /public/videos; điện thoại tự dùng bản "-540.mp4" (xem lib/phoneVideo.ts). */
  src: string;
  /** Ảnh trong /public/images; tự đổi sang bản WebP đúng cỡ. */
  poster?: string;
  videoRef?: RefObject<HTMLVideoElement | null>;
};

/**
 * Thẻ <video> nằm dưới màn hình đầu: chỉ tải ảnh bìa và thông tin video khi khách cuộn gần tới. Trước đây chúng tải ngay lúc
 * mở trang (ảnh bìa gốc 40–290 KB), tranh đường truyền với ảnh đầu trang và phông chữ.
 */
export function LazyVideo({ src, poster, videoRef, children, ...props }: LazyVideoProps) {
  const ownRef = useRef<HTMLVideoElement>(null);
  const ref = videoRef ?? ownRef;
  const [near, setNear] = useState(false);
  const [phone, setPhone] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setPhone(isPhoneScreen());
        setNear(true);
      },
      { rootMargin: NEAR_MARGIN },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [ref]);

  const small = poster && posterUrl(poster, 828);
  const large = poster && posterUrl(poster, 1200);
  return (
    <video
      {...props}
      ref={ref}
      src={near ? videoSrcForScreen(src) : src}
      preload={near ? "metadata" : "none"}
      poster={near ? (phone ? small : large) : undefined}
      // Để scripts/warm-images.mjs thấy hai bản ảnh bìa trong HTML và tạo sẵn lúc build.
      data-posters={poster ? `${small} ${large}` : undefined}
    >
      {children}
    </video>
  );
}
