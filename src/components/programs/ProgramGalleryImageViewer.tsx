"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { programImageCaption } from "@/lib/programImageCaptions";
import { useSwipe } from "@/lib/useSwipe";

type ProgramGalleryImageViewerProps = {
  programTitle: string;
  images: string[];
  originalImages: string[];
  placeholderImages: boolean[];
  activeIndex: number | null;
  onClose: () => void;
  onSelect: (index: number) => void;
  triggerRefs: { current: Map<number, HTMLButtonElement> };
  originIndexRef: { current: number | null };
  /** Mô tả riêng cho từng ảnh (cùng thứ tự với images); bỏ trống thì tra theo tên file. */
  captions?: string[];
};

/**
 * Bản WebP nén sẵn lúc build (scripts/warm-images.mjs) thay cho JPEG gốc: nhẹ hơn mà vẫn đủ nét cho khung xem.
 * Ảnh ngoài /images giữ nguyên. "Ảnh gốc" ở trên vẫn mở file gốc.
 */
const viewerSrc = (src: string) =>
  src.startsWith("/images/")
    ? `/_next/image?url=${encodeURIComponent(src)}&w=${window.innerWidth > 1024 ? 1920 : 1200}&q=75`
    : src;

export default function ProgramGalleryImageViewer({
  programTitle,
  images,
  originalImages,
  placeholderImages,
  activeIndex,
  onClose,
  onSelect,
  triggerRefs,
  originIndexRef,
  captions,
}: ProgramGalleryImageViewerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const instructionsId = useId();
  const onCloseRef = useRef(onClose);
  const isOpen = activeIndex !== null;
  const imageSrc = activeIndex === null ? null : images[activeIndex];
  const isDemoPlaceholder =
    activeIndex !== null && placeholderImages[activeIndex] === true;
  const caption =
    activeIndex === null || isDemoPlaceholder
      ? undefined
      : captions?.[activeIndex] || programImageCaption(imageSrc) || undefined;
  const imageLabel =
    activeIndex === null
      ? ""
      : caption ||
        `${programTitle} — ${isDemoPlaceholder ? "ảnh minh họa" : "ảnh"} ${activeIndex + 1}`;
  const [failedImageSrc, setFailedImageSrc] = useState<string | null>(null);
  // Bản nén lỗi thì thử file gốc; file gốc cũng lỗi mới báo.
  const [failedViewerSrc, setFailedViewerSrc] = useState<string | null>(null);
  const imageFailed = imageSrc !== null && failedImageSrc === imageSrc;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const dialog = dialogRef.current;
    if (!dialog || typeof dialog.showModal !== "function") {
      onCloseRef.current();
      return;
    }

    const body = document.body;
    const root = document.documentElement;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const bodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      paddingRight: body.style.paddingRight,
    };
    const rootStyles = {
      overflow: root.style.overflow,
      scrollBehavior: root.style.scrollBehavior,
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = `-${scrollX}px`;
    body.style.right = "auto";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";

    const scrollbarWidth = Math.max(0, window.innerWidth - root.clientWidth);
    if (scrollbarWidth > 0) {
      const currentPadding =
        Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    }

    const restorePage = () => {
      body.style.position = bodyStyles.position;
      body.style.top = bodyStyles.top;
      body.style.left = bodyStyles.left;
      body.style.right = bodyStyles.right;
      body.style.width = bodyStyles.width;
      body.style.overflow = bodyStyles.overflow;
      body.style.paddingRight = bodyStyles.paddingRight;
      root.style.overflow = rootStyles.overflow;
      root.style.scrollBehavior = "auto";
      window.scrollTo(scrollX, scrollY);
      root.style.scrollBehavior = rootStyles.scrollBehavior;

      const originIndex = originIndexRef.current;
      if (originIndex !== null) {
        triggerRefs.current.get(originIndex)?.focus({ preventScroll: true });
      }
      originIndexRef.current = null;
    };

    try {
      dialog.showModal();
    } catch {
      restorePage();
      onCloseRef.current();
      return;
    }

    closeButtonRef.current?.focus({ preventScroll: true });

    return () => {
      if (dialog.open) dialog.close();
      restorePage();
    };
  }, [isOpen, originIndexRef, triggerRefs]);

  const handleDialogKeyDown = (event: ReactKeyboardEvent<HTMLDialogElement>) => {
    if (activeIndex === null) return;

    if (event.key === "ArrowLeft" && activeIndex > 0) {
      event.preventDefault();
      onSelect(activeIndex - 1);
    } else if (event.key === "ArrowRight" && activeIndex < images.length - 1) {
      event.preventDefault();
      onSelect(activeIndex + 1);
    }
  };

  // Tải sẵn ảnh kế tiếp: vuốt hoặc bấm "Ảnh tiếp" là thấy ngay. Bật tiết kiệm dữ liệu thì thôi.
  const nextSrc = activeIndex === null ? undefined : images[activeIndex + 1];
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!nextSrc || connection?.saveData) return;
    const preload = new window.Image();
    preload.src = viewerSrc(nextSrc);
  }, [nextSrc]);

  const swipe = useSwipe((direction) => {
    if (activeIndex === null) return;
    const target = activeIndex + direction;
    if (target >= 0 && target < images.length) onSelect(target);
  });

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={instructionsId}
      className="max-h-none max-w-none border-0 bg-blue p-0 text-white"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        // Chỉ 100dvh: thêm minHeight 100vh sẽ thắng khi thanh địa chỉ điện thoại đang hiện (100vh cao hơn phần nhìn
        // thấy) và đẩy hàng nút "Ảnh trước/Ảnh tiếp" ở đáy xuống dưới thanh công cụ của trình duyệt.
        height: "100dvh",
        margin: 0,
        overflow: "hidden",
        backgroundColor: "rgba(9, 24, 45, 0.97)",
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={handleDialogKeyDown}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {activeIndex !== null && imageSrc && (
        /* Điện thoại xoay ngang (phone-landscape): một dòng tiêu đề, nút Trước/Tiếp nằm hai góc cạnh ảnh để ảnh được to nhất. */
        <div className="relative flex h-full min-h-0 w-full flex-col gap-3 p-3 sm:gap-4 sm:p-5 phone-landscape:gap-2 phone-landscape:p-2">
          <div className="flex shrink-0 items-start justify-between gap-3 phone-landscape:items-center">
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-sm font-bold sm:text-base">
                {programTitle} — {isDemoPlaceholder ? "ảnh minh họa" : "ảnh"} {activeIndex + 1} / {images.length}
              </h2>
              <p id={instructionsId} className="mt-1 text-xs leading-relaxed text-white/75 phone-landscape:hidden">
                <span className="pointer-coarse:hidden">
                  {images.length > 1
                    ? "Dùng phím mũi tên để duyệt ảnh, Escape để đóng; ảnh gốc luôn có thể mở riêng."
                    : "Nhấn Escape để đóng; ảnh gốc luôn có thể mở riêng."}
                </span>
                <span className="hidden pointer-coarse:inline">
                  {images.length > 1
                    ? "Vuốt sang trái hoặc phải để xem ảnh khác."
                    : "Mở ảnh gốc để phóng to."}
                </span>
              </p>
            </div>
            <a
              href={originalImages[activeIndex] ?? images[activeIndex]}
              target="_blank"
              rel="noreferrer"
              aria-label={`Mở ảnh gốc ${activeIndex + 1} của chương trình ${programTitle} trong thẻ mới`}
              className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-white/25 px-3 text-sm font-semibold text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-yellow"
            >
              Ảnh gốc
            </a>
            <button
              ref={closeButtonRef}
              type="button"
              className="min-h-11 shrink-0 rounded-lg border border-white/30 px-3 text-sm font-semibold text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-yellow"
              onClick={onClose}
            >
              Đóng
            </button>
          </div>

          <div
            className="relative min-h-0 flex-1 touch-pan-y touch-pinch-zoom overflow-hidden rounded-xl bg-white/5"
            {...swipe}
          >
            {!imageFailed && (
              <Image
                src={failedViewerSrc === imageSrc ? imageSrc : viewerSrc(imageSrc)}
                alt={imageLabel}
                fill
                unoptimized
                sizes="100vw"
                className="object-contain"
                onError={() => {
                  if (failedViewerSrc === imageSrc || viewerSrc(imageSrc) === imageSrc) setFailedImageSrc(imageSrc);
                  else setFailedViewerSrc(imageSrc);
                }}
              />
            )}
            {imageFailed && (
              <p role="alert" className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm">
                Không thể hiển thị ảnh. Bạn vẫn có thể mở ảnh gốc ở trên.
              </p>
            )}
          </div>

          {/* Giữ chỗ hai dòng trên điện thoại để ảnh không nhảy cỡ khi lời mô tả dài ngắn khác nhau.
              Đã là alt của ảnh nên ẩn với máy đọc màn hình. */}
          {caption && (
            <p
              aria-hidden="true"
              className="mx-auto flex min-h-10 max-w-[70ch] shrink-0 items-center text-balance text-center text-sm leading-5 text-white/90 sm:min-h-6 sm:text-base sm:leading-6 phone-landscape:hidden"
            >
              {caption}
            </p>
          )}

          <div
            className={`flex shrink-0 items-center gap-3 phone-landscape:pointer-events-none phone-landscape:absolute phone-landscape:inset-x-4 phone-landscape:bottom-4 ${
              images.length > 1 ? "justify-between" : "justify-center"
            }`}
          >
            {/* aria-disabled thay cho disabled: bấm "Ảnh tiếp" bằng bàn phím tới ảnh cuối thì nút vẫn giữ focus
                (disabled làm focus rơi khỏi nút, Tab tiếp theo bắt đầu lại từ đầu hộp thoại). */}
            {images.length > 1 && (
              <button
                type="button"
                aria-disabled={activeIndex === 0 || undefined}
                aria-label={activeIndex === 0 ? "Ảnh trước (đang ở ảnh đầu tiên)" : `Ảnh trước: ảnh ${activeIndex} trên ${images.length}`}
                onClick={() => {
                  if (activeIndex > 0) onSelect(activeIndex - 1);
                }}
                className="min-h-11 rounded-lg border border-white/25 px-4 phone-landscape:pointer-events-auto phone-landscape:bg-blue/80 text-sm font-semibold text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-yellow aria-disabled:cursor-not-allowed aria-disabled:opacity-45"
              >
                Ảnh trước
              </button>
            )}
            {/* aria-label trên span thường không được máy đọc màn hình đọc khi vùng live đổi: đọc chữ ẩn thay vào. */}
            <span aria-live="polite" aria-atomic="true" className="text-sm font-semibold text-white/75 phone-landscape:opacity-0">
              <span aria-hidden="true">
                {activeIndex + 1} / {images.length}
              </span>
              <span className="sr-only">
                Ảnh {activeIndex + 1} trên {images.length}
              </span>
            </span>
            {images.length > 1 && (
              <button
                type="button"
                aria-disabled={activeIndex === images.length - 1 || undefined}
                aria-label={activeIndex === images.length - 1 ? "Ảnh tiếp (đang ở ảnh cuối cùng)" : `Ảnh tiếp: ảnh ${activeIndex + 2} trên ${images.length}`}
                onClick={() => {
                  if (activeIndex < images.length - 1) onSelect(activeIndex + 1);
                }}
                className="min-h-11 rounded-lg border border-white/25 px-4 phone-landscape:pointer-events-auto phone-landscape:bg-blue/80 text-sm font-semibold text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-yellow aria-disabled:cursor-not-allowed aria-disabled:opacity-45"
              >
                Ảnh tiếp
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
