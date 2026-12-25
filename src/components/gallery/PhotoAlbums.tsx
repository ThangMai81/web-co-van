"use client";

import { phoneDensityCap } from "@/lib/imageSizes";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import ProgramGalleryImageViewer from "@/components/programs/ProgramGalleryImageViewer";
import { justifyRows } from "@/lib/justifyRows";
import type { PhotoAlbum } from "@/lib/photoAlbums";

// Khoảng cách ảnh từ 640px, khớp sm:gap-3 bên dưới.
const GAP = "0.75rem";
// Album dài chỉ mở sẵn 7 ảnh đầu (điện thoại: 1 ảnh lớn và 3 hàng đôi), bấm nút mới tải phần còn lại.
const PREVIEW_COUNT = 7;
const COLLAPSE_FROM = 11;
const isLong = (album: PhotoAlbum) => album.photos.length >= COLLAPSE_FROM;

/**
 * Các album xếp hàng đều chiều cao, giữ nguyên tỉ lệ từng ảnh (không cắt mất người ở mép). Bấm ảnh để xem lớn
 * và chuyển qua lại trong cùng album.
 */
export function PhotoAlbums({ albums }: { albums: PhotoAlbum[] }) {
  const [active, setActive] = useState<{ album: number; index: number } | null>(null);
  // Khóa = vị trí ảnh trong album đang mở; đặt lại mỗi lần mở để trình xem trả focus về đúng ảnh.
  const triggerRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const originIndexRef = useRef<number | null>(null);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());
  const openAlbum = albums[active?.album ?? 0];
  const sources = openAlbum.photos.map((photo) => photo.src);
  const widths = useMemo(
    () =>
      albums.map((album) => {
        const ratios = album.photos.map((photo) => photo.ratio);
        // Xếp riêng phần mở sẵn và phần còn lại: hàng nào cũng kín, và mở thêm thì các ảnh đầu không đổi chỗ.
        const parts = isLong(album) ? [ratios.slice(0, PREVIEW_COUNT), ratios.slice(PREVIEW_COUNT)] : [ratios];
        const rows = (target: number) => parts.flatMap((part) => justifyRows(part, target, GAP));
        return { tablet: rows(3.9), desktop: rows(5.6) };
      }),
    [albums],
  );

  return (
    <>
      {albums.map((album, albumIndex) => (
        <section
          key={album.id}
          id={album.id}
          aria-labelledby={`${album.id}-heading`}
          className="scroll-mt-24 border-t border-blue/10 py-12 first:border-t-0 md:py-16"
        >
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 id={`${album.id}-heading`} className="font-display text-2xl font-bold text-blue md:text-4xl">
                {album.title}
              </h2>
              <p className="mt-2 max-w-[60ch] text-pretty text-blue/75">{album.note}</p>
            </div>
            <Link
              href={album.href}
              aria-label={`${album.linkLabel}: ${album.title}`}
              className="w-fit shrink-0 py-1 font-semibold text-blue underline decoration-yellow decoration-2 underline-offset-4 transition hover:decoration-blue"
            >
              {album.linkLabel}&nbsp;→
            </Link>
          </div>
          {/* Điện thoại: chiều cao hàng tính theo bề rộng màn hình để ảnh ngang (4:3 đến 2:1) luôn xếp đúng 2 ảnh một hàng, ảnh lẻ cuối chiếm cả hàng. */}
          <ul className="flex flex-wrap gap-2 [--row:calc((100vw-3.75rem)/4)] sm:gap-3">
            {album.photos.map((photo, index) => (
              <li
                key={photo.src}
                style={
                  {
                    "--ratio": photo.ratio,
                    "--tablet": widths[albumIndex].tablet[index].width,
                    "--desktop": widths[albumIndex].desktop[index].width,
                    aspectRatio: photo.ratio,
                  } as CSSProperties
                }
                className={`relative grow-[var(--ratio)] overflow-hidden rounded-xl bg-blue/10 sm:basis-[var(--tablet)] sm:rounded-2xl lg:basis-[var(--desktop)] ${
                  index === 0 ? "basis-full" : "basis-[min(var(--ratio)*var(--row),50%-0.3rem)]"
                } ${isLong(album) && index >= PREVIEW_COUNT && !expanded.has(album.id) ? "hidden" : ""}`}
              >
                <button
                  type="button"
                  onClick={(event) => {
                    triggerRefs.current = new Map([[index, event.currentTarget]]);
                    originIndexRef.current = index;
                    setActive({ album: albumIndex, index });
                  }}
                  aria-label={`Phóng to ảnh: ${photo.alt}`}
                  className="group absolute inset-0 cursor-zoom-in focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-yellow"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    // Đúng phần bề ngang ảnh chiếm trong hàng (khung trang tối đa 90rem) để không tải ảnh to gấp đôi cần thiết.
                    // Điện thoại: đo thật là 88% và 42–45% bề ngang màn hình; khai 43,5vw thì máy 390px @3x vừa đúng cỡ 512.
                    sizes={phoneDensityCap(index === 0 || (index === album.photos.length - 1 && index % 2 === 1) ? 88 : 43.5, [
                      `(min-width: 1440px) ${Math.ceil(widths[albumIndex].desktop[index].share * 87)}rem`,
                      `(min-width: 1024px) ${Math.ceil(widths[albumIndex].desktop[index].share * 96)}vw`,
                      `(min-width: 640px) ${Math.ceil(widths[albumIndex].tablet[index].share * 96)}vw`,
                      index === 0 || (index === album.photos.length - 1 && index % 2 === 1) ? "88vw" : "43.5vw",
                    ].join(", "))}
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </button>
              </li>
            ))}
          </ul>
          {isLong(album) && !expanded.has(album.id) && (
            <button
              type="button"
              aria-label={`Xem thêm ${album.photos.length - PREVIEW_COUNT} ảnh: ${album.title}`}
              onClick={(event) => {
                const section = event.currentTarget.closest("section");
                flushSync(() => setExpanded((current) => new Set(current).add(album.id)));
                // Nút vừa biến mất: đưa focus tới ảnh đầu tiên mới hiện.
                section?.querySelectorAll<HTMLButtonElement>("li > button")[PREVIEW_COUNT]?.focus({ preventScroll: true });
              }}
              className="mt-5 inline-flex min-h-11 items-center rounded-full border border-blue/30 px-5 font-semibold text-blue transition-colors hover:border-blue hover:bg-blue hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              Xem thêm {album.photos.length - PREVIEW_COUNT} ảnh
            </button>
          )}
        </section>
      ))}

      <ProgramGalleryImageViewer
        programTitle={openAlbum.title}
        images={sources}
        originalImages={sources}
        placeholderImages={sources.map(() => false)}
        captions={openAlbum.photos.map((photo) => photo.alt)}
        activeIndex={active?.index ?? null}
        onClose={() => setActive(null)}
        onSelect={(index) => setActive((current) => (current ? { ...current, index } : current))}
        triggerRefs={triggerRefs}
        originIndexRef={originIndexRef}
      />
    </>
  );
}
