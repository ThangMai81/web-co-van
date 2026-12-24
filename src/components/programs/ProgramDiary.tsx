"use client";

import { phoneDensityCap } from "@/lib/imageSizes";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { ProgramDiary as Diary } from "@/lib/programDiaries";
import { PROGRAM_DIARY_CARDS, PROGRAM_DIARY_SLUGS, type ProgramDiarySlug } from "@/lib/programDiarySlugs";
import ProgramGalleryImageViewer from "./ProgramGalleryImageViewer";

/** "Nhật ký hành trình": các chặng của một chuyến đi đã diễn ra, kèm ảnh thật và vài con số tổng hợp. */
export default function ProgramDiary({ diary, slug }: { diary: Diary; slug: ProgramDiarySlug }) {
  // Mọi ảnh của các chặng xếp thành một dãy để trình xem ảnh lớn chuyển qua lại được giữa các chặng.
  const allImages = diary.chapters.flatMap((chapter) => chapter.images);
  const sources = allImages.map((image) => image.src);
  const captions = allImages.map((image) => image.alt);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const originIndexRef = useRef<number | null>(null);
  let runningIndex = 0;

  return (
    <div className="mx-auto max-w-4xl">
      <h2
        id="program-diary-heading"
        className="flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-blue/70"
      >
        <span aria-hidden="true" className="block h-px w-8 bg-yellow" />
        Nhật ký hành trình
      </h2>
      <p className="mt-4 max-w-[60ch] font-editorial text-xl font-semibold leading-snug text-blue md:text-2xl">
        {diary.intro}
      </p>

      {diary.stats.length > 0 && (
        <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {diary.stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col rounded-2xl bg-white px-4 py-5 shadow-[0_20px_40px_-32px_rgb(20_40_80/0.5)] ring-1 ring-blue/5"
            >
              <dt className="order-last mt-1 text-sm leading-snug text-blue/75">{stat.label}</dt>
              <dd className="font-display text-2xl font-bold text-blue md:text-3xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <ol className="relative mt-12 space-y-12 border-l-2 border-yellow/60 pl-6 md:pl-10">
        {diary.chapters.map((chapter) => (
          <li key={chapter.title} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[calc(1.5rem+7px)] top-1 h-3 w-3 rounded-full bg-yellow ring-4 ring-cream md:-left-[calc(2.5rem+7px)]"
            />
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#8a6300]">{chapter.label}</p>
            <h3 className="mt-1 font-display text-2xl font-bold text-blue md:text-3xl">{chapter.title}</h3>
            <p className="mt-3 max-w-[62ch] leading-relaxed text-blue/80">{chapter.text}</p>
            {chapter.images.length > 0 && (
              <div className={`mt-5 grid gap-3 ${chapter.images.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {chapter.images.map((image, index) => {
                  const imageIndex = runningIndex++;
                  // Số ảnh lẻ: ảnh đầu trải hết chiều ngang, các ảnh sau xếp hai cột.
                  const wide = chapter.images.length === 1 || (chapter.images.length % 2 === 1 && index === 0);
                  return (
                    <figure
                      key={image.src}
                      className={`relative aspect-[2/1] overflow-hidden rounded-2xl bg-blue/10 shadow-md shadow-blue/10 ${wide ? "sm:col-span-2" : ""}`}
                    >
                      <button
                        type="button"
                        ref={(node) => {
                          if (node) triggerRefs.current.set(imageIndex, node);
                          else triggerRefs.current.delete(imageIndex);
                        }}
                        onClick={() => {
                          originIndexRef.current = imageIndex;
                          setActiveIndex(imageIndex);
                        }}
                        aria-label={`Phóng to ảnh: ${image.alt}`}
                        className="group absolute inset-0 cursor-zoom-in focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-yellow"
                      >
                        <Image
                          src={image.src}
                          alt={image.alt}
                          fill
                          sizes={phoneDensityCap(82, wide ? "(min-width: 896px) 768px, calc(100vw - 4rem)" : "(min-width: 896px) 23.5rem, (min-width: 640px) 45vw, 90vw")}
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                        />
                      </button>
                    </figure>
                  );
                })}
              </div>
            )}
            {chapter.album && (
              <Link
                href={`/gallery#${chapter.album.id}`}
                className="mt-4 inline-block py-1.5 font-semibold text-blue underline decoration-yellow decoration-2 underline-offset-4 transition hover:decoration-blue focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-blue"
              >
                {chapter.album.label}&nbsp;→
              </Link>
            )}
          </li>
        ))}
      </ol>

      <p className="mt-10 pl-6 md:pl-10">
        <Link
          href={`/gallery#${PROGRAM_DIARY_CARDS[slug].albumId}`}
          className="inline-block py-1.5 font-semibold text-blue underline decoration-yellow decoration-2 underline-offset-4 transition hover:decoration-blue focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-blue"
        >
          Xem thêm ảnh của chuyến này trong thư viện&nbsp;→
        </Link>
      </p>

      <nav aria-labelledby="other-diaries-heading" className="mt-14 border-t border-blue/10 pt-8">
        <h3 id="other-diaries-heading" className="font-display text-xl font-bold text-blue md:text-2xl">
          Xem tiếp nhật ký khác
        </h3>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {PROGRAM_DIARY_SLUGS.filter((other) => other !== slug).map((other) => (
            <li key={other}>
              <Link
                href={`/programs/${other}#program-diary`}
                className="group block rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-blue"
              >
                <span className="relative block aspect-[2/1] overflow-hidden rounded-2xl bg-blue/10">
                  <Image
                    src={PROGRAM_DIARY_CARDS[other].image}
                    alt=""
                    fill
                    sizes={phoneDensityCap(89, "(min-width: 896px) 27rem, (min-width: 640px) 45vw, 90vw")}
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </span>
                <span className="mt-3 block font-semibold text-blue underline decoration-yellow decoration-2 underline-offset-4">
                  {PROGRAM_DIARY_CARDS[other].label}&nbsp;→
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <ProgramGalleryImageViewer
        programTitle="Nhật ký hành trình"
        images={sources}
        originalImages={sources}
        placeholderImages={sources.map(() => false)}
        captions={captions}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onSelect={(index) => setActiveIndex(index)}
        triggerRefs={triggerRefs}
        originIndexRef={originIndexRef}
      />
    </div>
  );
}
