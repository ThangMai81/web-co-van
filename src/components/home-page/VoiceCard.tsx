"use client";

import { phoneDensityCap } from "@/lib/imageSizes";
import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDown, Quote } from "@/lib/icons";

type VoiceCardProps = {
  quote: string;
  who: string;
  image?: string;
  imagePosition?: string;
};

export function VoiceCard({
  quote,
  who,
  image,
  imagePosition = "center",
}: VoiceCardProps) {
  const [expanded, setExpanded] = useState(false);
  // Đoán sẵn từ độ dài để HTML server đã có nút "Đọc thêm" (6 dòng ở thẻ rộng nhất chứa < ~600 ký tự):
  // trước đây nút chỉ hiện sau khi đo nên mục "Từ những người đã đi cùng" cao thêm ~69px lúc tải. Effect dưới vẫn đo lại.
  const [canExpand, setCanExpand] = useState(() => quote.length > 600);
  const quoteId = useId();
  const textRef = useRef<HTMLParagraphElement>(null);

  // Chỉ hiện nút "Đọc thêm" khi nội dung thật sự bị cắt bớt.
  // Đo lại khi đổi kích thước màn hình vì số dòng thay đổi theo chiều rộng.
  useEffect(() => {
    const el = textRef.current;
    if (!el || expanded) return;

    const check = () => setCanExpand(el.scrollHeight > el.clientHeight + 1);
    check();

    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded, quote]);

  const toggleExpanded = () => setExpanded((prev) => !prev);

  return (
    <article className="group overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-2xl shadow-black/20 transition-colors duration-300 hover:border-yellow/50 hover:bg-white/[0.08]">
      {image && (
        <div className="relative aspect-[4/3] w-full">
          <Image
            src={image}
            alt={`Ảnh của ${who}`}
            fill
            sizes={phoneDensityCap(89, "(min-width: 1440px) 616px, (min-width: 768px) 48vw, calc(100vw - 3rem)")}
            className="object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-105"
            style={{ objectPosition: imagePosition }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-blue/90 via-blue/10 to-transparent" />
          <div className="absolute inset-x-5 bottom-4">
            <div className="font-mono text-[12px] font-bold uppercase tracking-widest text-yellow">
              Người chia sẻ
            </div>
            <div className="font-display text-xl font-bold text-white">
              {who}
            </div>
          </div>
        </div>
      )}

      <div className="p-7">
        <Quote size={24} className="mb-3 text-yellow" />

        {/* Nội dung vẫn nằm đủ trong HTML, chỉ bị CSS che bớt khi thu gọn,
            nên người dùng đọc màn hình và Google vẫn đọc được toàn bộ */}
        <p
          ref={textRef}
          id={quoteId}
          className={`font-medium italic leading-relaxed text-white/90 ${
            expanded ? "" : "line-clamp-6"
          }`}
        >
          {quote}
        </p>

        {canExpand && (
          <button
            type="button"
            onClick={toggleExpanded}
            aria-expanded={expanded}
            aria-controls={quoteId}
            className="-mb-2 mt-2 inline-flex items-center gap-1.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-yellow hover:underline"
          >
            {expanded ? "Thu gọn" : "Đọc thêm"}
            <span className="sr-only">{` câu chuyện của ${who.split(" - ")[0]}`}</span>
            <ChevronDown
              size={14}
              className={`transition-transform duration-200 ${
                expanded ? "rotate-180" : ""
              }`}
            />
          </button>
        )}

        {!image && (
          <div className="mt-5 font-mono text-xs font-bold text-yellow">
            {who}
          </div>
        )}
      </div>
    </article>
  );
}
