"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import ProgramGalleryImageViewer from "@/components/programs/ProgramGalleryImageViewer";
import type { PhotoAlbum } from "@/lib/photoAlbums";

/**
 * Các album xếp hàng đều chiều cao, giữ nguyên tỉ lệ từng ảnh (không cắt mất người ở mép). Bấm ảnh để xem lớn
 * và chuyển qua lại trong cùng album.
 */
export function PhotoAlbums({ albums }: { albums: PhotoAlbum[] }) {
  const [active, setActive] = useState<{ album: number; index: number } | null>(null);
  // Khóa = vị trí ảnh trong album đang mở; đặt lại mỗi lần mở để trình xem trả focus về đúng ảnh.
  const triggerRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const originIndexRef = useRef<number | null>(null);
  const openAlbum = albums[active?.album ?? 0];
  const sources = openAlbum.photos.map((photo) => photo.src);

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
              <p className="mt-2 max-w-[60ch] text-blue/75">{album.note}</p>
            </div>
            <Link
              href={album.href}
              aria-label={`${album.linkLabel}: ${album.title}`}
              className="w-fit shrink-0 py-1 font-semibold text-blue underline decoration-yellow decoration-2 underline-offset-4 transition hover:decoration-blue"
            >
              {album.linkLabel}&nbsp;→
            </Link>
          </div>
          {/* Điện thoại: chiều cao hàng tính theo bề rộng màn hình để ảnh ngang (4:3 đến 2:1) luôn xếp đúng 2 ảnh một hàng. */}
          <ul className="flex flex-wrap gap-2 [--row:calc((100vw-3.75rem)/4)] sm:gap-3 sm:[--row:9rem] lg:[--row:13rem]">
            {album.photos.map((photo, index) => (
              <li
                key={photo.src}
                style={{ "--ratio": photo.ratio, aspectRatio: photo.ratio } as CSSProperties}
                className={`relative overflow-hidden rounded-xl bg-blue/10 sm:rounded-2xl ${
                  index === 0
                    ? "grow-[var(--ratio)] basis-full sm:basis-[calc(var(--ratio)*var(--row))]"
                    : "grow-[var(--ratio)] basis-[calc(var(--ratio)*var(--row))]"
                }`}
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
                    sizes={`(min-width: 1024px) 36rem, (min-width: 640px) 50vw, ${index === 0 || (index === album.photos.length - 1 && index % 2 === 1) ? "95vw" : "50vw"}`}
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </button>
              </li>
            ))}
            {/* Ô trống lấp phần còn lại của hàng cuối để ảnh cuối không bị kéo to. Điện thoại thì để ảnh lẻ cuối chiếm cả hàng. */}
            <li aria-hidden="true" className="hidden h-0 grow-[1000] basis-0 sm:block" />
          </ul>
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
