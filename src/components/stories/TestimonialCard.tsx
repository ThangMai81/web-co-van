"use client";

import { useId, useState, useSyncExternalStore } from "react";
import styles from "./Stories.module.css";
import { nameInitial } from "@/lib/nameInitial";
import { storyAnchorId } from "@/lib/storyAnchor";

type Testimonial = {
  _id: string;
  name: string;
  role?: string;
  quote?: string;
  story?: string;
};

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function TestimonialCard({
  testimonial,
  index,
}: {
  testimonial: Testimonial;
  index: number;
}) {
  const anchorId = storyAnchorId(testimonial._id);
  // Khách bấm lời kể này ở trang chủ (…/stories#cau-chuyen-…): mở sẵn câu chuyện, khỏi bấm "Đọc thêm" lần nữa.
  const linkedHere = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash === `#${anchorId}`,
    () => false,
  );
  const [toggled, setToggled] = useState<boolean | null>(null);
  const expanded = toggled ?? linkedHere;
  const storyId = useId();
  const hasMore = !!testimonial.story && testimonial.story.length > 0;

  return (
    <div
      id={anchorId}
      className={`${styles.card} scroll-mt-28 flex h-full flex-col rounded-2xl border border-white/10 p-6 sm:p-7 ${
        index % 3 === 1 ? "bg-white/[0.09]" : "bg-white/5"
      } hover:bg-white/8`}
    >
      <div className="mb-3 flex items-start justify-between">
        <span aria-hidden="true" className={`${styles.cardQuote} block font-display text-5xl leading-none text-yellow`}>“</span>
        <span aria-hidden="true" className="font-mono text-xs font-bold tracking-widest text-white/25">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <p className="mb-4 text-sm font-medium leading-relaxed text-white/85">
        {testimonial.quote}
      </p>

      {hasMore && (
        <div id={storyId} className={styles.storyPanel} data-open={expanded} aria-hidden={!expanded}>
          <div>
            <p className="mb-4 whitespace-pre-line border-t border-white/10 pt-4 text-sm leading-relaxed text-white/70">
              {testimonial.story}
            </p>
          </div>
        </div>
      )}

      {hasMore && (
        <button
          type="button"
          onClick={() => setToggled(!expanded)}
          aria-expanded={expanded}
          aria-controls={storyId}
          className="-mt-3 mb-2 self-start py-3 font-mono text-xs font-bold uppercase tracking-wider text-yellow hover:underline"
        >
          {expanded ? "Thu gọn" : "Đọc thêm"}
          <span className="sr-only">{` câu chuyện của ${testimonial.name}`}</span>
          {!expanded && <span aria-hidden="true"> →</span>}
        </button>
      )}

      <div className="mt-auto flex items-center gap-3 border-t border-white/10 pt-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow font-mono text-sm font-bold text-blue">
          {nameInitial(testimonial.name)}
        </div>
        <div>
          <div className="text-sm font-bold text-white">{testimonial.name}</div>
          {testimonial.role && (
            <div className="mt-0.5 font-mono text-[12px] font-bold uppercase tracking-wider text-yellow/70">
              {testimonial.role}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
